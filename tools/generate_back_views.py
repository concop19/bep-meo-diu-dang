"""
Generate 18 Back-View Lottie JSON animations (customer/back/*.json) directly from customer/*.json.

Rules derived from inspecting all 18 Lottie shape hierarchies:
- Preserves exact canvas size, framerate, loop length, fur colors, coat markings, ears,
  hair accessories (bows, hair clips, headphones, grandma hair bun), clothing & tail animations.
- Removes front-facing facial details (inner pink ears, eyes, pupils, nose, mouth, whiskers,
  glasses, blush cheeks, cream muzzle, beard/face mask) and front chest/belly props (buttons,
  ties, held books/teddy/cups/sewing cloth/cheek paws).
- Moves the animated tail in front of the torso (right below the head) so it wags visibly
  from behind when guests walk up from the door or sit on bottom dining chairs!
"""
import copy
import json
from pathlib import Path

SRC_DIR = Path(r"d:\work_space\river\customer")
OUT_DIR = SRC_DIR / "back"
OUT_DIR.mkdir(parents=True, exist_ok=True)

PINK_INNER_EARS = {"#f1ab9b", "#f4ae9d", "#f2ac9c", "#f5af9d"}
MUZZLE_CREAMS = {"#fff1db", "#fff0db", "#fffcfc", "#e7b887", "#92705c", "#fff6ec", "#fff7ec"}


def group_fill_hex(gr):
    for x in gr.get("it", []):
        if x.get("ty") == "fl":
            k = x.get("c", {}).get("k")
            if isinstance(k, list) and len(k) >= 3:
                return f"#{int(round(k[0]*255)):02x}{int(round(k[1]*255)):02x}{int(round(k[2]*255)):02x}"
    return None


def group_has_stroke_only(gr):
    has_fl = any(x.get("ty") == "fl" for x in gr.get("it", []))
    has_st = any(x.get("ty") == "st" for x in gr.get("it", []))
    # In these Lottie exports, stroke-only paths have a black fill with opacity 0 or only st
    for x in gr.get("it", []):
        if x.get("ty") == "fl":
            op = x.get("o", {}).get("k", 100)
            if op == 0:
                has_fl = False
    return has_st and not has_fl


def group_ellipse_info(gr):
    for x in gr.get("it", []):
        if x.get("ty") == "el":
            s = x.get("s", {}).get("k", [0, 0])
            p = x.get("p", {}).get("k", [0, 0])
            if isinstance(s, list) and isinstance(p, list):
                return s[0], s[1], p[0], p[1]
    return None


def is_head_top_accessory(stem, idx, gr):
    nm = (gr.get("nm") or "").lower()
    if "hair clip" in nm:
        return True
    if stem == "boy_youth_beat" and idx in (0, 1, 2):
        # Mint headphone earcups & band
        return True
    if stem in ("girl_child_no", "girl_toddler_sua") and idx in (0, 1, 2):
        # Hair bow
        return True
    return False


def transform_head_items(stem, items):
    grs = [(i, it) for i, it in enumerate(items) if it.get("ty") == "gr"]
    non_grs = [it for it in items if it.get("ty") != "gr"]
    n = len(grs)
    # Find eye index boundary (everything <= max_eye_idx is front face unless top accessory)
    eye_indices = [k for k, (_, g) in enumerate(grs) if "eye" in (g.get("nm") or "").lower()]
    max_eye_k = max(eye_indices) if eye_indices else -1

    kept = []
    for k, (_, gr) in enumerate(grs):
        fl = group_fill_hex(gr)
        # Always keep outer ears (last 2) and main head silhouette (n - 5)
        if k in (n - 1, n - 2, n - 5):
            kept.append(gr)
            continue
        # Drop inner pink ears (n - 3, n - 4)
        if k in (n - 3, n - 4) and fl in PINK_INNER_EARS:
            continue
        # Keep top accessories (headphones, bows, hair clips)
        if is_head_top_accessory(stem, k, gr):
            kept.append(gr)
            continue
        # Drop everything at or above eyes (whiskers, mouth, nose, glasses, eyes, eyebrows, beard)
        if k <= max_eye_k:
            continue
        # Below eyes and above main head: keep coat markings/stripes/hair bun, drop cheeks & muzzle!
        if fl in ("#f0a69f", "#f6a49a", "#f1a69b", "#bb91b6", "#bc91b6", "#bc92b6"):
            continue
        if stem == "brother" and k in (13, 14, 15):
            continue
        if stem == "boy_youth_beat" and k in (14, 15):
            continue
        if fl in MUZZLE_CREAMS:
            # Special case: grandma hair bun (#fffcfa) is kept; muzzle (#fffcfc/#fff1db) dropped
            continue
        # Drop stray stroke-only mouth/eyebrow marks below eyes (e.g., tabby_girl [16], woman_senior_mai [13])
        if group_has_stroke_only(gr) or fl == "#000000":
            continue
        if stem == "woman_senior_mai" and k == 13:
            # white muzzle highlight
            continue
        kept.append(gr)

    return kept + non_grs


def is_front_torso_detail(gr):
    nm = (gr.get("nm") or "").lower()
    if any(w in nm for w in ("tie", "button", "collar", "pocket", "badge")):
        return True
    # Drop tiny front buttons / collar dots (ellipses <= 16px wide on chest area y=280..410)
    el = group_ellipse_info(gr)
    if el:
        w, h, px, py = el
        if max(w, h) <= 18 and 270 <= py <= 425:
            return True
    return False


def make_back_view(stem, data):
    out = copy.deepcopy(data)
    root = out["layers"][0]
    shapes = root["shapes"]

    head_idx = next(i for i, s in enumerate(shapes) if s.get("nm") in ("head", "Head / expression"))
    tail_idx = next(i for i, s in enumerate(shapes) if "tail" in (s.get("nm") or "").lower())

    head = shapes[head_idx]
    head["it"] = transform_head_items(stem, head["it"])

    tail = shapes[tail_idx]

    # Body items are between head_idx+1 and tail_idx-1 (drop small front chest buttons/ties)
    body = []
    for s in shapes[head_idx + 1 : tail_idx]:
        if s.get("ty") == "gr" and is_front_torso_detail(s):
            continue
        body.append(s)

    # Keep non-group transforms at end of shapes if any
    trailing = [s for s in shapes[tail_idx + 1 :]]

    # Subtle cute back-view order: head on top, then wagging tail in front of torso, then body!
    # Also keep music note floating above Beat's head if present
    floaters = []
    for s in shapes[:head_idx]:
        nm = (s.get("nm") or "").lower()
        if "music note" in nm or "pinwheel" in nm:
            floaters.append(s)

    root["shapes"] = floaters + [head, tail] + body + trailing
    return out


def main():
    count = 0
    for p in sorted(SRC_DIR.glob("*.json")):
        data = json.loads(p.read_text(encoding="utf-8-sig"))
        back = make_back_view(p.stem, data)
        dest = OUT_DIR / p.name
        dest.write_text(json.dumps(back, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        count += 1
    print(f"Generated {count} Back-View Lottie JSONs in {OUT_DIR}")


if __name__ == "__main__":
    main()
