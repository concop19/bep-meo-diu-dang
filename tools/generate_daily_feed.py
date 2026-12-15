#!/usr/bin/env python3
"""T4.1 Automated Daily News generator for Bếp Mèo Dịu Dàng.

Reads HotemberL/data/ingredients.json and HotemberL/data/dishes.json
(plus HotemberL/data/dish_ingredients.json when available), deterministically
selects a nutritious low-GI daily bonus ingredient for the UTC+7 date (or
--date YYYY-MM-DD), and outputs:
  - HotemberL/daily_feed.json
  - HotemberL/news/<YYYY-MM-DD>.html
"""
from __future__ import annotations

import argparse
from datetime import date, datetime, timedelta, timezone
import hashlib
import html
import json
from pathlib import Path
import random
import re
import sys
import unicodedata
from typing import Any

VN_TZ = timezone(timedelta(hours=7))

# Canonical slug overrides matching HotemberL/build.py so bonus_ingredient
# aligns with the in-game catalog and save files.
CANONICAL_SLUGS: dict[int, tuple[str, str]] = {
    611: ("ca_tuoi", "Cá tươi (Cá lóc)"),
    25: ("rau_cu", "Rau củ (Bông cải)"),
    2661: ("rau_cai", "Rau cải ngọt"),
    71: ("dau_phu", "Đậu phụ (Đậu hũ)"),
}

EXCLUDED_CATEGORIES = {"Gia vị", "Dầu & Mỡ", "Đồ uống", "Đã chế biến"}
EXCLUDED_TYPES = {"processed_food", "spice_herb", "oil_fat"}

CATEGORY_EMOJI: dict[str, str] = {
    "Rau củ": "🥬",
    "Hải sản": "🐟",
    "Thịt": "🥩",
    "Đậu & Hạt": "🫘",
    "Trái cây": "🍌",
    "Sữa & Trứng": "🥚",
    "Ngũ cốc & Tinh bột": "🌾",
}


def slugify(text: str) -> str:
    s = (text or "").lower().replace("đ", "d")
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", "_", s).strip("_")


def format_display_name(raw_name: str, fallback: str) -> str:
    cleaned = (raw_name or "").strip()
    if not cleaned:
        return fallback
    return cleaned[0].upper() + cleaned[1:]


def resolve_date(date_arg: str | None) -> date:
    if not date_arg:
        return datetime.now(VN_TZ).date()
    try:
        return datetime.strptime(date_arg.strip(), "%Y-%m-%d").date()
    except ValueError as exc:
        raise SystemExit(f"Invalid --date '{date_arg}': expected YYYY-MM-DD") from exc


def load_json_data(path: Path) -> list[dict[str, Any]]:
    payload = json.loads(path.read_text(encoding="utf-8-sig"))
    if isinstance(payload, dict) and isinstance(payload.get("data"), list):
        return payload["data"]
    if isinstance(payload, list):
        return payload
    raise ValueError(f"Unexpected JSON structure in {path}")


def build_slug_map(raw_ingredients: list[dict[str, Any]]) -> dict[int, tuple[str, str]]:
    """Assign exact game slugs in ingredients.json order (mirrors build.py)."""
    used_slugs: set[str] = set()
    id_to_meta: dict[int, tuple[str, str]] = {}
    for ing in raw_ingredients:
        nid = int(ing["id"])
        if nid in CANONICAL_SLUGS:
            slug, canonical_name = CANONICAL_SLUGS[nid]
            display_name = format_display_name(ing.get("name") or canonical_name, slug)
        else:
            base = slugify(ing.get("name") or "") or f"nl_{nid}"
            slug = base
            suffix = 2
            while slug in used_slugs:
                slug = f"{base}_{suffix}"
                suffix += 1
            display_name = format_display_name(ing.get("name") or "", slug)
        used_slugs.add(slug)
        id_to_meta[nid] = (slug, display_name)
    return id_to_meta


def index_matching_dishes(
    raw_ingredients: list[dict[str, Any]],
    raw_dishes: list[dict[str, Any]],
    dish_ingredients_path: Path,
) -> tuple[dict[str, dict[str, Any]], dict[int, list[str]], dict[int, set[str]]]:
    """Return (valid_dishes_by_id, main_dish_ids_by_ing, all_dish_ids_by_ing)."""
    valid_dishes: dict[str, dict[str, Any]] = {}
    for d in raw_dishes:
        if d.get("is_unreasonable", 0) != 0:
            continue
        title = (d.get("title") or "").strip()
        if not title:
            continue
        valid_dishes[str(d["id"])] = d

    main_map: dict[int, set[str]] = {}
    all_map: dict[int, set[str]] = {}

    if dish_ingredients_path.exists():
        raw_di = load_json_data(dish_ingredients_path)
        for row in raw_di:
            rid = str(row.get("recipe_id") or "")
            if rid not in valid_dishes:
                continue
            try:
                iid = int(row["ingredient_id"])
            except (KeyError, TypeError, ValueError):
                continue
            all_map.setdefault(iid, set()).add(rid)
            if row.get("is_main", 0) == 1:
                main_map.setdefault(iid, set()).add(rid)

    # Supplement / fallback via title & description text match from dishes.json
    dish_text_cache: list[tuple[str, str]] = [
        (
            rid,
            f" {(d.get('title') or '').lower()} {(d.get('description') or '').lower()} ",
        )
        for rid, d in valid_dishes.items()
    ]
    for ing in raw_ingredients:
        iid = int(ing["id"])
        if len(main_map.get(iid, ())) >= 3:
            continue
        name_low = (ing.get("name") or "").strip().lower()
        if len(name_low) < 3:
            continue
        pattern = re.compile(rf"(?<!\w){re.escape(name_low)}(?!\w)")
        for rid, blob in dish_text_cache:
            if pattern.search(blob):
                all_map.setdefault(iid, set()).add(rid)
                if name_low in (valid_dishes[rid].get("title") or "").lower():
                    main_map.setdefault(iid, set()).add(rid)

    def dish_rank(rid: str) -> tuple[float, float, float, str]:
        d = valid_dishes[rid]
        health_avg = (
            float(d.get("gl_safety_score") or 0.0)
            + float(d.get("cardio_safety_score") or 0.0)
            + float(d.get("sodium_safety_score") or 0.0)
        ) / 3.0
        fam = float(d.get("familiarity_score") or 0.0)
        return (-health_avg, -fam, float(d.get("cook_time_minutes") or 60), rid)

    ranked_main: dict[int, list[str]] = {}
    for iid, rids in main_map.items():
        ranked_main[iid] = sorted(rids, key=dish_rank)
    return valid_dishes, ranked_main, all_map


def is_in_season(ing: dict[str, Any], target_date: date) -> bool:
    raw = ing.get("seasonal_availability")
    if not raw:
        return True
    try:
        seasons = json.loads(raw) if isinstance(raw, str) else raw
    except (TypeError, ValueError):
        return True
    month = target_date.month
    if month in (3, 4, 5):
        key = "spring"
    elif month in (6, 7, 8):
        key = "summer"
    elif month in (9, 10, 11):
        key = "autumn"
    else:
        key = "winter"
    return bool(seasons.get(key, True))


def select_daily_ingredient(
    raw_ingredients: list[dict[str, Any]],
    ranked_main_dishes: dict[int, list[str]],
    target_date: date,
) -> dict[str, Any]:
    """Deterministically pick a high-health, low-GI ingredient with matching dishes."""
    candidates: list[dict[str, Any]] = []
    for ing in raw_ingredients:
        iid = int(ing["id"])
        cat = ing.get("category") or ""
        ing_type = ing.get("ingredient_type") or ""
        if cat in EXCLUDED_CATEGORIES or ing_type in EXCLUDED_TYPES:
            continue
        hbs = float(ing.get("health_benefit_score") or 0.0)
        gi = float(ing["glycemic_index"]) if ing.get("glycemic_index") is not None else 99.0
        sodium = float(ing.get("sodium_density") or 0.0)
        dishes = ranked_main_dishes.get(iid, [])
        if hbs >= 0.25 and gi <= 55.0 and sodium <= 350.0 and len(dishes) >= 3:
            candidates.append(ing)

    if not candidates:
        # Relaxed fallback if dataset thresholds change
        candidates = [
            ing
            for ing in raw_ingredients
            if (ing.get("category") or "") not in EXCLUDED_CATEGORIES
            and float(ing.get("glycemic_index") or 0.0) <= 55.0
            and len(ranked_main_dishes.get(int(ing["id"]), [])) >= 1
        ]
    if not candidates:
        candidates = list(raw_ingredients)

    # Prefer in-season candidates when enough exist
    seasonal = [ing for ing in candidates if is_in_season(ing, target_date)]
    pool = seasonal if len(seasonal) >= 12 else candidates

    # Canonical deterministic sort before cycle-shuffled rotation so consecutive
    # days never repeat an ingredient within a full rotation cycle.
    pool.sort(
        key=lambda x: (
            -round(float(x.get("health_benefit_score") or 0.0), 4),
            round(float(x.get("glycemic_index") or 0.0), 2),
            int(x["id"]),
        )
    )

    ordinal = target_date.toordinal()
    cycle = ordinal // len(pool)
    slot = ordinal % len(pool)
    seed_int = int(hashlib.sha256(f"bep-meo-daily-cycle:{cycle}".encode("utf-8")).hexdigest()[:16], 16)
    shuffled = list(pool)
    random.Random(seed_int).shuffle(shuffled)
    return shuffled[slot]


def thermal_label(ing: dict[str, Any]) -> tuple[str, str]:
    cool = float(ing.get("cooling_score") or 0.5)
    warm = float(ing.get("warming_score") or 0.5)
    if cool >= 0.65:
        return "Tính mát", "giúp thanh nhiệt, dễ chịu cho những ngày oi bức hoặc thực khách thích vị thanh đạm"
    if warm >= 0.65:
        return "Tính ấm", "giúp làm ấm bụng, kích thích tiêu hóa và phù hợp cho những bữa cơm ngày dịu mát"
    return "Tính bình (trung tính)", "dễ hài hòa với nhiều loại nguyên liệu khác, phù hợp với hầu hết thể trạng thực khách"


def gi_label(gi: float) -> tuple[str, str]:
    if gi <= 0.1:
        return "GI = 0 (Không làm tăng đường huyết)", "không chứa tinh bột nhanh, rất thân thiện với thực khách cần kiểm soát đường huyết"
    if gi <= 35:
        return f"GI rất thấp ({gi:.0f})", "giải phóng năng lượng êm dịu, hạn chế tăng đường huyết đột ngột sau bữa ăn"
    return f"GI thấp ({gi:.0f})", "nằm gọn trong ngưỡng an toàn (GI ≤ 55), giúp no bền và ổn định đường huyết"


def pick_featured_dishes(
    ing_id: int,
    valid_dishes: dict[str, dict[str, Any]],
    ranked_main_dishes: dict[int, list[str]],
    limit: int = 3,
) -> list[dict[str, Any]]:
    chosen: list[dict[str, Any]] = []
    seen_titles: set[str] = set()
    for rid in ranked_main_dishes.get(ing_id, []):
        d = valid_dishes[rid]
        norm_title = (d.get("title") or "").strip().lower()
        if not norm_title or norm_title in seen_titles:
            continue
        seen_titles.add(norm_title)
        chosen.append(d)
        if len(chosen) >= limit:
            break
    return chosen


def clean_dish_desc(desc: str, title: str) -> str:
    text = (desc or "").strip()
    text = re.sub(r"#\S+", "", text)
    text = re.sub(r"Cách làm món .*? của nhà mình\s*;?\)\s*", "", text, flags=re.IGNORECASE)
    text = re.sub(r"\s+", " ", text).strip()
    if len(text) < 18:
        return f"Món {title} đậm đà hương vị bếp nhà, dễ kết hợp trong thực đơn hàng ngày của Bếp Mèo."
    if len(text) > 150:
        text = text[:147].rstrip(" ,;.") + "..."
    return text


def build_article_and_quiz(
    ing: dict[str, Any],
    slug: str,
    bonus_name: str,
    featured_dishes: list[dict[str, Any]],
    valid_dishes: dict[str, dict[str, Any]],
    all_dish_ids_for_ing: set[str],
    target_date: date,
) -> dict[str, Any]:
    date_str = target_date.isoformat()
    rng_seed = int(hashlib.sha256(f"bep-meo-article:{date_str}:{slug}".encode("utf-8")).hexdigest()[:16], 16)
    rng = random.Random(rng_seed)

    gi = float(ing.get("glycemic_index") or 0.0)
    kcal = float(ing.get("energy_density") or 0.0)
    protein = float(ing.get("protein") or 0.0)
    fiber = float(ing.get("fiber_g") or 0.0)
    kali = float(ing.get("kali") or 0.0)
    sodium = float(ing.get("sodium_density") or 0.0)
    purine = float(ing.get("purine_mg") or 0.0)
    hbs = float(ing.get("health_benefit_score") or 0.0)
    category = ing.get("category") or "Thực phẩm tươi"
    emoji = CATEGORY_EMOJI.get(category, "🥗")
    gi_badge, gi_note = gi_label(gi)
    therm_name, therm_note = thermal_label(ing)

    # Headline variants
    if gi <= 0.1 and protein >= 12:
        title_templates = [
            f"Bác Sĩ Mèo gợi ý: {bonus_name} giàu đạm, GI = 0 cho bữa cơm thanh lành",
            f"Bản tin Bếp Mèo: Khám phá {bonus_name} — nguồn đạm lành mạnh hôm nay",
            f"Sổ tay Bác Sĩ Mèo: Vì sao {bonus_name} giúp thực khách khỏe khoắn mỗi ngày?",
        ]
    elif fiber >= 2.5:
        title_templates = [
            f"Bác Sĩ Mèo gợi ý: {bonus_name} giàu chất xơ, GI thấp tốt cho đường huyết",
            f"Bản tin Bếp Mèo: {bonus_name} thanh lành — bí quyết tiêu hóa nhẹ nhàng",
            f"Sổ tay Bác Sĩ Mèo: Thêm {bonus_name} vào mâm cơm để cân bằng dinh dưỡng",
        ]
    else:
        title_templates = [
            f"Bác Sĩ Mèo gợi ý: {bonus_name} tươi ngon, GI thấp tốt cho sức khỏe",
            f"Bản tin Bếp Mèo: Nguyên liệu vàng hôm nay — {bonus_name}",
            f"Sổ tay Bác Sĩ Mèo: Lợi ích bất ngờ từ {bonus_name} trong gian bếp nhỏ",
        ]
    title = rng.choice(title_templates)

    # Highlight trait for summary & tips
    highlights: list[str] = []
    if gi <= 0.1:
        highlights.append("chỉ số đường huyết GI = 0")
    else:
        highlights.append(f"chỉ số đường huyết thấp (GI {gi:.0f})")
    if protein >= 12:
        highlights.append(f"giàu chất đạm ({protein:.1f}g/100g)")
    if fiber >= 2.0:
        highlights.append(f"giàu chất xơ ({fiber:.1f}g/100g)")
    if kali >= 250 and sodium <= 120:
        highlights.append(f"giàu Kali ({kali:.0f}mg) và ít Natri ({sodium:.0f}mg)")
    elif sodium <= 80:
        highlights.append(f"hàm lượng Natri rất thấp ({sodium:.0f}mg/100g)")

    highlight_text = ", ".join(highlights[:2])
    summary = (
        f"Hôm nay Bác Sĩ Mèo chọn {bonus_name} với {highlight_text}. "
        f"Phục vụ các món dùng {bonus_name} để nhận +30% Tip Cá trong 24 giờ!"
    )

    # Warm Dr. Cat nutrition paragraphs
    p1 = (
        f"Chào các đầu bếp nhỏ của Bếp Mèo Dịu Dàng! Sáng nay ghé chợ sớm, Bác Sĩ Mèo chọn ngay "
        f"<strong>{html.escape(bonus_name)}</strong> (nhóm {html.escape(category)}) làm nguyên liệu vàng trong ngày. "
        f"Với <strong>{html.escape(gi_badge)}</strong>, nguyên liệu này {gi_note}."
    )

    nutrient_bits: list[str] = [f"cung cấp khoảng <strong>{kcal:.0f} kcal</strong>"]
    if protein >= 10:
        nutrient_bits.append(f"bổ sung <strong>{protein:.1f}g chất đạm</strong> giúp duy trì cơ bắp và no lâu")
    elif protein >= 2:
        nutrient_bits.append(f"có <strong>{protein:.1f}g đạm thực vật</strong> nhẹ bụng")
    if fiber >= 1.5:
        nutrient_bits.append(f"chứa <strong>{fiber:.1f}g chất xơ</strong> hỗ trợ tiêu hóa và làm chậm hấp thu đường")
    if kali >= 200:
        nutrient_bits.append(f"giàu <strong>{kali:.0f}mg Kali</strong> kết hợp lượng Natri chỉ <strong>{sodium:.0f}mg</strong>, rất có lợi cho tim mạch và huyết áp")
    else:
        nutrient_bits.append(f"lượng Natri tự nhiên chỉ khoảng <strong>{sodium:.0f}mg</strong>, dễ cân chỉnh vị thanh đạm")

    p2 = (
        f"Về thành phần dưỡng chất, 100g {html.escape(bonus_name)} "
        + ", ".join(nutrient_bits[:3])
        + f". Theo cân bằng âm dương bữa ăn, nguyên liệu này mang <strong>{therm_name.lower()}</strong>, {therm_note}."
    )

    cooking_note = (
        f"Khi đứng bếp chế biến <strong>{html.escape(bonus_name)}</strong>, Bác Sĩ Mèo khuyên cháu ưu tiên "
        f"cách nấu <em>hấp, luộc, nấu canh hoặc xào nhanh ít dầu</em> và nêm nhạt vừa miệng để giữ trọn vi chất."
    )
    if purine >= 140:
        cooking_note += (
            f" Lưu ý nhỏ cho khách VIP bệnh Gút: {html.escape(bonus_name)} có khoảng {purine:.0f}mg purine/100g, "
            f"nên chia khẩu phần vừa phải và ăn kèm nhiều rau xanh, uống đủ nước nhé!"
        )
    elif sodium <= 80:
        cooking_note += (
            f" Nhờ lượng Natri tự nhiên thấp, món từ {html.escape(bonus_name)} cực kỳ ghi điểm với thực khách "
            f"cao huyết áp hoặc đang ăn nhạt."
        )
    else:
        cooking_note += (
            f" Kết hợp thêm rau thơm và gia vị tự nhiên sẽ giúp món ăn dậy mùi thơm mà không cần thêm nhiều muối đường."
        )

    # Build 1 factually grounded Mini-Quiz (3 options, 0-based correctIndex)
    quiz = build_quiz(
        ing=ing,
        bonus_name=bonus_name,
        featured_dishes=featured_dishes,
        valid_dishes=valid_dishes,
        all_dish_ids_for_ing=all_dish_ids_for_ing,
        rng=rng,
    )

    return {
        "date": date_str,
        "date_vn": target_date.strftime("%d/%m/%Y"),
        "title": title,
        "summary": summary,
        "bonus_ingredient": slug,
        "bonus_name": bonus_name,
        "bonus_tip_pct": 30,
        "bonus_duration_hours": 24,
        "article_url": f"news/{date_str}.html",
        "quiz": quiz,
        "_article": {
            "emoji": emoji,
            "category": category,
            "gi": gi,
            "gi_badge": gi_badge,
            "kcal": kcal,
            "protein": protein,
            "fiber": fiber,
            "kali": kali,
            "sodium": sodium,
            "hbs": hbs,
            "therm_name": therm_name,
            "paragraphs": [p1, p2, cooking_note],
            "featured_dishes": featured_dishes,
        },
    }


def build_quiz(
    ing: dict[str, Any],
    bonus_name: str,
    featured_dishes: list[dict[str, Any]],
    valid_dishes: dict[str, dict[str, Any]],
    all_dish_ids_for_ing: set[str],
    rng: random.Random,
) -> dict[str, Any]:
    gi = float(ing.get("glycemic_index") or 0.0)
    protein = float(ing.get("protein") or 0.0)
    fiber = float(ing.get("fiber_g") or 0.0)
    kali = float(ing.get("kali") or 0.0)
    sodium = float(ing.get("sodium_density") or 0.0)

    templates: list[str] = ["gi_level", "cooking_tip"]
    if featured_dishes:
        templates.append("dish_match")
        templates.append("dish_match")  # Slightly favor playable recipe trivia
    if fiber >= 2.0 or protein >= 12.0 or (kali >= 250 and sodium <= 120):
        templates.append("top_benefit")

    chosen_kind = rng.choice(templates)

    if chosen_kind == "dish_match" and featured_dishes:
        correct_dish = featured_dishes[0]["title"].strip()
        # Pick 2 distractors guaranteed NOT to use this ingredient
        ing_name_low = (ing.get("name") or "").strip().lower()
        distractor_pool = [
            d["title"].strip()
            for rid, d in sorted(valid_dishes.items())
            if rid not in all_dish_ids_for_ing
            and ing_name_low not in (d.get("title") or "").lower()
            and float(d.get("familiarity_score") or 0.0) >= 0.75
            and 6 <= len((d.get("title") or "").strip()) <= 42
        ]
        if len(distractor_pool) >= 2:
            distractors = rng.sample(distractor_pool, 2)
            question = f"Món nào sau đây trong Bếp Mèo sử dụng {bonus_name} làm nguyên liệu nổi bật?"
            explanation = (
                f"Chính xác! \"{correct_dish}\" dùng {bonus_name} — phục vụ món này hôm nay "
                f"sẽ kích hoạt +30% Tip Cá trong 24 giờ."
            )
            return shuffle_quiz(question, correct_dish, distractors, explanation, rng)

    if chosen_kind == "top_benefit":
        if protein >= 12.0 and gi <= 0.1:
            correct = f"Giàu chất đạm ({protein:.1f}g/100g) và GI = 0 không làm tăng đường huyết"
            distractors = [
                "Chứa rất nhiều đường tinh luyện gây tăng đường huyết nhanh",
                "Không có chất đạm nhưng chứa cực nhiều chất béo bão hòa",
            ]
            explanation = (
                f"Tuyệt vời! 100g {bonus_name} cung cấp khoảng {protein:.1f}g đạm và có GI = 0, "
                f"giúp thực khách no lâu mà vẫn giữ đường huyết ổn định."
            )
        elif fiber >= 2.0:
            correct = f"Giàu chất xơ ({fiber:.1f}g/100g) và chỉ số đường huyết thấp (GI {gi:.0f})"
            distractors = [
                "Chỉ số đường huyết rất cao (GI > 80) dễ gây tăng đường đột ngột",
                "Hoàn toàn không có chất xơ và chứa rất nhiều muối Natri",
            ]
            explanation = (
                f"Chuẩn xác! {bonus_name} có {fiber:.1f}g chất xơ/100g cùng GI {gi:.0f} (≤ 55), "
                f"rất tốt cho tiêu hóa và kiểm soát đường huyết."
            )
        else:
            correct = f"Giàu Kali ({kali:.0f}mg/100g) và ít Natri ({sodium:.0f}mg), thân thiện với huyết áp"
            distractors = [
                "Hàm lượng muối Natri cực cao, không phù hợp người ăn nhạt",
                "Chỉ số đường huyết GI > 85 dễ gây buồn ngủ sau bữa ăn",
            ]
            explanation = (
                f"Đúng rồi! {bonus_name} cung cấp khoảng {kali:.0f}mg Kali nhưng chỉ có {sodium:.0f}mg Natri/100g, "
                f"hỗ trợ cân bằng điện giải và tốt cho tim mạch."
            )
        question = f"Theo Bác Sĩ Mèo, điểm cộng dinh dưỡng nổi bật của {bonus_name} là gì?"
        return shuffle_quiz(question, correct, distractors, explanation, rng)

    if chosen_kind == "gi_level":
        if gi <= 0.1:
            correct = "GI = 0 (nhóm không làm tăng đường huyết)"
            distractors = [
                "GI trung bình (56 – 69)",
                "GI cao (từ 70 trở lên)",
            ]
            explanation = (
                f"Đúng rồi! {bonus_name} có GI = 0 vì hầu như không chứa tinh bột nhanh, "
                f"rất an toàn cho thực khách cần ổn định đường huyết."
            )
        else:
            correct = f"GI thấp (GI = {gi:.0f}, an toàn ở mức ≤ 55)"
            distractors = [
                "GI trung bình (56 – 69)",
                "GI cao (từ 70 trở lên)",
            ]
            explanation = (
                f"Chính xác! {bonus_name} có chỉ số GI = {gi:.0f} (≤ 55), thuộc nhóm đường huyết thấp "
                f"giúp cung cấp năng lượng bền bỉ."
            )
        question = f"Chỉ số Đường huyết (GI) của {bonus_name} thuộc nhóm nào?"
        return shuffle_quiz(question, correct, distractors, explanation, rng)

    # Default: cooking_tip
    question = f"Cách chế biến {bonus_name} nào được Bác Sĩ Mèo khuyên dùng để giữ trọn dưỡng chất?"
    correct = "Hấp, luộc, nấu canh hoặc xào nhanh ít dầu và nêm nhạt vừa miệng"
    distractors = [
        "Chiên ngập dầu ở lửa lớn thật lâu rồi tẩm thêm thật nhiều muối",
        "Kho thật mặn cùng nhiều đường tinh luyện để ăn cho đậm vị",
    ]
    explanation = (
        f"Rất chuẩn! Hấp, luộc, nấu canh hoặc xào nhanh ít dầu giúp {bonus_name} giữ trọn vitamin, "
        f"khoáng chất và bảo vệ tim mạch cho thực khách."
    )
    return shuffle_quiz(question, correct, distractors, explanation, rng)


def shuffle_quiz(
    question: str,
    correct: str,
    distractors: list[str],
    explanation: str,
    rng: random.Random,
) -> dict[str, Any]:
    options = [correct, distractors[0], distractors[1]]
    rng.shuffle(options)
    return {
        "question": question,
        "options": options,
        "correctIndex": options.index(correct),
        "explanation": explanation,
    }


def render_news_html(feed: dict[str, Any]) -> str:
    art = feed["_article"]
    quiz = feed["quiz"]
    esc = html.escape

    dish_cards_html = ""
    for d in art["featured_dishes"]:
        d_title = esc(d.get("title") or "")
        d_desc = esc(clean_dish_desc(d.get("description") or "", d.get("title") or ""))
        cook_min = int(d.get("cook_time_minutes") or 20)
        kcal_srv = float(d.get("energy_per_serving") or 0.0)
        prot_srv = float(d.get("protein_per_serving") or 0.0)
        fiber_srv = float(d.get("fiber_per_serving") or 0.0)
        dish_cards_html += f"""      <article class="dish-card">
        <div class="dish-top">
          <h3>{d_title}</h3>
          <span class="pill">⏱ {cook_min} phút</span>
        </div>
        <p>{d_desc}</p>
        <div class="dish-meta">
          <span>🔥 {kcal_srv:.0f} kcal/phần</span>
          <span>💪 Đạm {prot_srv:.1f}g</span>
          <span>🌿 Xơ {fiber_srv:.1f}g</span>
        </div>
      </article>\n"""

    quiz_buttons_html = ""
    for idx, opt in enumerate(quiz["options"]):
        label = ["A", "B", "C"][idx]
        quiz_buttons_html += (
            f'      <button type="button" class="quiz-opt" data-idx="{idx}">'
            f'<span class="opt-key">{label}</span><span>{esc(opt)}</span></button>\n'
        )

    paragraphs_html = "\n".join(f"      <p>{p}</p>" for p in art["paragraphs"])
    quiz_json = json.dumps(
        {
            "correctIndex": quiz["correctIndex"],
            "explanation": quiz["explanation"],
        },
        ensure_ascii=False,
    ).replace("</", r"<\/")

    return f"""<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#fff9ee">
  <title>{esc(feed['title'])} · Bếp Mèo Dịu Dàng</title>
  <style>
    :root {{
      --paper: #fff9ee;
      --paper-warm: #fff0ce;
      --ink: #513221;
      --ink-soft: #7f5d44;
      --terra: #ae4e2b;
      --terra-dark: #893c20;
      --border: #e5cba5;
      --leaf: #52754b;
      --leaf-bg: #edf5e8;
    }}
    * {{ box-sizing: border-box; }}
    body {{
      margin: 0;
      min-height: 100dvh;
      background: radial-gradient(ellipse at 50% 0%, #fff9e9, #f2e2ca);
      color: var(--ink);
      font: 15px/1.6 "Segoe UI", system-ui, -apple-system, sans-serif;
      padding: 16px 14px 40px;
    }}
    .wrap {{
      max-width: 640px;
      margin: 0 auto;
    }}
    .topbar {{
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 14px;
    }}
    .brand {{
      font-family: Cambria, Georgia, serif;
      font-weight: 700;
      font-size: 1.05rem;
      color: var(--terra);
      text-decoration: none;
    }}
    .date-badge {{
      font-size: 0.82rem;
      font-weight: 700;
      color: var(--ink-soft);
      background: var(--paper);
      border: 1px solid var(--border);
      border-radius: 999px;
      padding: 4px 12px;
    }}
    .card {{
      background: var(--paper);
      border: 1px solid var(--border);
      border-radius: 20px;
      padding: 18px;
      margin-bottom: 14px;
      box-shadow: 0 3px 0 #d1a5734a, 0 8px 20px #7a4a2114;
    }}
    .hero {{
      display: flex;
      gap: 14px;
      align-items: flex-start;
    }}
    .dr-cat {{
      flex: none;
      width: 66px;
      height: 66px;
      border-radius: 18px;
      background: linear-gradient(155deg, #fff2d6, #f7d9ab);
      border: 1px solid var(--border);
      display: grid;
      place-items: center;
    }}
    .kicker {{
      display: inline-block;
      font-size: 0.75rem;
      font-weight: 750;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--terra);
      margin-bottom: 4px;
    }}
    h1, h2, h3 {{
      font-family: Cambria, Georgia, serif;
      line-height: 1.25;
      margin: 0;
    }}
    h1 {{ font-size: 1.42rem; color: var(--ink); }}
    h2 {{ font-size: 1.15rem; margin-bottom: 10px; color: var(--ink); }}
    h3 {{ font-size: 1.02rem; color: var(--ink); }}
    p {{ margin: 8px 0; }}
    .buff-banner {{
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      background: linear-gradient(135deg, #fff0ce, #fce1b5);
      border: 1px solid #e2b982;
      border-radius: 16px;
      padding: 12px 14px;
      margin-top: 14px;
    }}
    .buff-banner strong {{
      display: block;
      color: var(--terra-dark);
      font-size: 0.98rem;
    }}
    .buff-banner span {{
      font-size: 0.85rem;
      color: var(--ink-soft);
    }}
    .buff-pill {{
      flex: none;
      background: linear-gradient(#cf7746, var(--terra));
      color: #fff;
      font-weight: 700;
      font-size: 0.84rem;
      padding: 7px 12px;
      border-radius: 999px;
      box-shadow: 0 3px 0 var(--terra-dark);
      white-space: nowrap;
    }}
    .metrics {{
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin-top: 10px;
    }}
    .metric {{
      background: #fffdf7;
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 10px 8px;
      text-align: center;
    }}
    .metric b {{
      display: block;
      font-size: 1.05rem;
      color: var(--terra);
    }}
    .metric small {{
      display: block;
      font-size: 0.76rem;
      color: var(--ink-soft);
    }}
    .tags {{
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 10px;
    }}
    .tag {{
      font-size: 0.78rem;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 999px;
      background: var(--leaf-bg);
      color: var(--leaf);
      border: 1px solid #cbe0c1;
    }}
    .tag.warm {{
      background: var(--paper-warm);
      color: var(--ink);
      border-color: var(--border);
    }}
    .dish-card {{
      background: #fffdf8;
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 12px 14px;
      margin-top: 10px;
    }}
    .dish-top {{
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
    }}
    .pill {{
      font-size: 0.78rem;
      font-weight: 650;
      color: var(--ink-soft);
      background: var(--paper-warm);
      border-radius: 999px;
      padding: 2px 9px;
      white-space: nowrap;
    }}
    .dish-meta {{
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 6px;
      font-size: 0.8rem;
      color: var(--ink-soft);
      font-weight: 600;
    }}
    .quiz-q {{
      font-weight: 700;
      margin-bottom: 10px;
    }}
    .quiz-opt {{
      width: 100%;
      display: flex;
      align-items: center;
      gap: 10px;
      text-align: left;
      font: inherit;
      color: var(--ink);
      background: #fffdf8;
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 10px 12px;
      margin-top: 8px;
      cursor: pointer;
      transition: background 0.16s, border-color 0.16s, transform 0.12s;
    }}
    .quiz-opt:hover {{ background: #fdf0d5; }}
    .quiz-opt:active {{ transform: scale(0.985); }}
    .opt-key {{
      flex: none;
      width: 26px;
      height: 26px;
      border-radius: 50%;
      background: var(--paper-warm);
      border: 1px solid var(--border);
      display: grid;
      place-items: center;
      font-weight: 750;
      font-size: 0.82rem;
      color: var(--terra);
    }}
    .quiz-opt.correct {{
      background: var(--leaf-bg);
      border-color: var(--leaf);
      color: #294624;
    }}
    .quiz-opt.wrong {{
      background: #fcebe6;
      border-color: var(--terra);
      color: var(--terra-dark);
    }}
    .quiz-feedback {{
      margin-top: 12px;
      padding: 11px 13px;
      border-radius: 14px;
      background: var(--paper-warm);
      border: 1px solid var(--border);
      font-size: 0.9rem;
      display: none;
    }}
    .quiz-feedback.show {{ display: block; }}
    .footer-cta {{
      text-align: center;
      margin-top: 16px;
    }}
    .back-btn {{
      display: inline-block;
      background: linear-gradient(#cf7746, var(--terra));
      color: #fff;
      text-decoration: none;
      font-weight: 700;
      padding: 11px 22px;
      border-radius: 16px;
      box-shadow: 0 4px 0 var(--terra-dark), 0 6px 12px #91502533;
    }}
    .foot-note {{
      text-align: center;
      font-size: 0.78rem;
      color: var(--ink-soft);
      margin-top: 14px;
    }}
    @media (max-width: 440px) {{
      .hero {{ flex-direction: column; }}
      .buff-banner {{ flex-direction: column; align-items: flex-start; }}
      .metrics {{ grid-template-columns: repeat(2, 1fr); }}
    }}
  </style>
</head>
<body>
  <main class="wrap">
    <nav class="topbar">
      <a class="brand" href="../index.html">🐾 Bếp Mèo Dịu Dàng</a>
      <span class="date-badge">📅 {esc(feed['date_vn'])}</span>
    </nav>

    <section class="card">
      <div class="hero">
        <div class="dr-cat" aria-hidden="true">
          <svg viewBox="0 0 64 64" width="52" height="52">
            <circle cx="32" cy="35" r="21" fill="#f7c88a" stroke="#513221" stroke-width="2.4"/>
            <path d="M15 24 L13 10 L25 18 Z" fill="#f7c88a" stroke="#513221" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M49 24 L51 10 L39 18 Z" fill="#f7c88a" stroke="#513221" stroke-width="2.4" stroke-linejoin="round"/>
            <circle cx="24" cy="34" r="5" fill="#fff9ee" stroke="#513221" stroke-width="2"/>
            <circle cx="40" cy="34" r="5" fill="#fff9ee" stroke="#513221" stroke-width="2"/>
            <line x1="29" y1="34" x2="35" y2="34" stroke="#513221" stroke-width="2"/>
            <circle cx="24" cy="34" r="2" fill="#513221"/>
            <circle cx="40" cy="34" r="2" fill="#513221"/>
            <path d="M29 42 Q32 45 35 42" fill="none" stroke="#513221" stroke-width="2" stroke-linecap="round"/>
            <rect x="26" y="13" width="12" height="7" rx="2" fill="#fff9ee" stroke="#513221" stroke-width="1.8"/>
            <path d="M32 14.5 V18.5 M30 16.5 H34" stroke="#ae4e2b" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </div>
        <div>
          <span class="kicker">Bản Tin Dinh Dưỡng · Bác Sĩ Mèo</span>
          <h1>{esc(feed['title'])}</h1>
        </div>
      </div>

      <div class="buff-banner">
        <div>
          <strong>{art['emoji']} Nguyên liệu vàng hôm nay: {esc(feed['bonus_name'])}</strong>
          <span>Mã nguyên liệu: <code>{esc(feed['bonus_ingredient'])}</code> · Áp dụng 24 giờ</span>
        </div>
        <span class="buff-pill">+30% Tip Cá 🐟</span>
      </div>
    </section>

    <section class="card">
      <h2>🩺 Góc Dinh Dưỡng Bác Sĩ Mèo</h2>
      <div class="tags">
        <span class="tag">✓ {esc(art['gi_badge'])}</span>
        <span class="tag warm">{esc(art['therm_name'])}</span>
        <span class="tag warm">{art['emoji']} {esc(art['category'])}</span>
      </div>
{paragraphs_html}
      <div class="metrics" aria-label="Giá trị dinh dưỡng trên 100g">
        <div class="metric"><b>{art['gi']:.0f}</b><small>Chỉ số GI</small></div>
        <div class="metric"><b>{art['kcal']:.0f} kcal</b><small>Năng lượng / 100g</small></div>
        <div class="metric"><b>{art['protein']:.1f}g</b><small>Chất đạm</small></div>
        <div class="metric"><b>{art['fiber']:.1f}g</b><small>Chất xơ</small></div>
        <div class="metric"><b>{art['kali']:.0f}mg</b><small>Kali</small></div>
        <div class="metric"><b>{art['sodium']:.0f}mg</b><small>Natri</small></div>
      </div>
    </section>

    <section class="card">
      <h2>🍲 Món Ngon Gợi Ý Dùng {esc(feed['bonus_name'])}</h2>
{dish_cards_html if dish_cards_html else '      <p>Ghé Gian Bếp và thử sáng tạo món thanh đạm với nguyên liệu hôm nay nhé!</p>'}
    </section>

    <section class="card" id="quiz-card">
      <h2>🎯 Mini-Quiz Hôm Nay (+20 Cá · +1 Vé Bí Kíp)</h2>
      <p class="quiz-q">{esc(quiz['question'])}</p>
{quiz_buttons_html}
      <div class="quiz-feedback" id="quiz-feedback" role="status"></div>
    </section>

    <div class="footer-cta">
      <a class="back-btn" href="../index.html#daily">Quay lại Bếp Mèo nhận thưởng 🐾</a>
    </div>
    <p class="foot-note">Bản tin tự động cập nhật mỗi sáng 06:00 (UTC+7) · Học Viện Dinh Dưỡng Bác Sĩ Mèo</p>
  </main>

  <script>
    (function () {{
      var data = {quiz_json};
      var buttons = document.querySelectorAll('.quiz-opt');
      var fb = document.getElementById('quiz-feedback');
      buttons.forEach(function (btn) {{
        btn.addEventListener('click', function () {{
          var idx = Number(btn.getAttribute('data-idx'));
          buttons.forEach(function (b) {{
            b.classList.remove('correct', 'wrong');
          }});
          if (idx === data.correctIndex) {{
            btn.classList.add('correct');
            fb.innerHTML = '<strong>🎉 Chính xác!</strong> ' + data.explanation;
          }} else {{
            btn.classList.add('wrong');
            fb.innerHTML = '<strong>🐾 Suýt đúng rồi!</strong> Thử chọn lại đáp án khác cùng Bác Sĩ Mèo nhé.';
          }}
          fb.classList.add('show');
        }});
      }});
    }})();
  </script>
</body>
</html>
"""


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Generate daily_feed.json and news HTML for Bếp Mèo Dịu Dàng."
    )
    parser.add_argument(
        "--date",
        help="Target date in YYYY-MM-DD (defaults to current UTC+7 date).",
        default=None,
    )
    args = parser.parse_args(argv)

    repo_root = Path(__file__).resolve().parent.parent
    hotember_dir = repo_root / "HotemberL"
    data_dir = hotember_dir / "data"
    ingredients_path = data_dir / "ingredients.json"
    dishes_path = data_dir / "dishes.json"
    dish_ingredients_path = data_dir / "dish_ingredients.json"

    target_date = resolve_date(args.date)
    raw_ingredients = load_json_data(ingredients_path)
    raw_dishes = load_json_data(dishes_path)

    slug_map = build_slug_map(raw_ingredients)
    valid_dishes, ranked_main_dishes, all_dish_map = index_matching_dishes(
        raw_ingredients, raw_dishes, dish_ingredients_path
    )

    chosen_ing = select_daily_ingredient(raw_ingredients, ranked_main_dishes, target_date)
    chosen_id = int(chosen_ing["id"])
    slug, bonus_name = slug_map[chosen_id]
    featured_dishes = pick_featured_dishes(chosen_id, valid_dishes, ranked_main_dishes, limit=3)

    full_payload = build_article_and_quiz(
        ing=chosen_ing,
        slug=slug,
        bonus_name=bonus_name,
        featured_dishes=featured_dishes,
        valid_dishes=valid_dishes,
        all_dish_ids_for_ing=all_dish_map.get(chosen_id, set()),
        target_date=target_date,
    )

    # Compact UTF-8 JSON for HotemberL/daily_feed.json
    daily_feed = {
        "date": full_payload["date"],
        "title": full_payload["title"],
        "summary": full_payload["summary"],
        "bonus_ingredient": full_payload["bonus_ingredient"],
        "bonus_name": full_payload["bonus_name"],
        "bonus_tip_pct": full_payload["bonus_tip_pct"],
        "bonus_duration_hours": full_payload["bonus_duration_hours"],
        "article_url": full_payload["article_url"],
        "quiz": full_payload["quiz"],
    }

    feed_path = hotember_dir / "daily_feed.json"
    feed_path.write_text(
        json.dumps(daily_feed, ensure_ascii=False, separators=(",", ":")) + "\n",
        encoding="utf-8",
    )

    news_dir = hotember_dir / "news"
    news_dir.mkdir(parents=True, exist_ok=True)
    news_html_path = news_dir / f"{full_payload['date']}.html"
    news_html_path.write_text(render_news_html(full_payload), encoding="utf-8")

    print(
        f"[daily-news] Generated {feed_path.relative_to(repo_root)} and "
        f"{news_html_path.relative_to(repo_root)} "
        f"(date={daily_feed['date']}, bonus={daily_feed['bonus_ingredient']} / {daily_feed['bonus_name']})"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
