#!/usr/bin/env python3
"""
sim_economy.py - Mo phong vong choi Bep Meo Diu Dang de can bang so lieu.

Cach dung (tu thu muc river):
  python tools/sim_economy.py                  # chay 3 bot voi config mac dinh, in bao cao + diem can
  python tools/sim_economy.py --starter        # kiem tra qua starter 4 nguyen lieu -> du 7 mon khong
  python tools/sim_economy.py --tables         # A/B: them 1 cho ngoi thi duoc them bao nhieu khach
  python tools/sim_economy.py --tune 150       # tu dong do bien (random + hill climbing)
  python tools/sim_economy.py --config tools/sim_best.json   # chay voi config da luu

Mo phong la MO HINH RUT GON cua game (khong chay code game). Dung de tim huong chinh so,
sau do moi dua so vao HotemberL va kiem lai bang check.py.
"""
import argparse, collections, copy, dataclasses, json, math, random, statistics, sys
from dataclasses import dataclass, field
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "HotemberL" / "data"
FRESH_CATS = {"Thá»‹t", "Háº£i sáº£n", "Rau cá»§", "TrÃ¡i cÃ¢y", "Sá»¯a & Trá»©ng"}

# --------------------------------------------------------------------------- config
@dataclass
class Cfg:
    # --- gia ca
    pricing_mode: str = "pure"        # "legacy" (kep 15-150, san theo sao) | "pure" (ty gia duy nhat)
    vnd_per_fish: float = 1100.0      # 1 Ca = ? VND (chi dung o mode pure)
    markup: float = 2.3               # he so loi nhuan tren gia von (mode pure)
    labor: float = 12.0               # cong bep (Ca)
    price_floor: float = 5.0
    bonus_cap: float = 0.6            # tran tong he so thuong (cap, level, sao...)
    tip_prob: float = 0.27
    tip_rate: float = 0.15
    # --- ca choi: hang 1..5 (X giay, Y khach, tien tham chieu Z de tinh no)
    tier_X: list = field(default_factory=lambda: [165, 230, 300, 375, 450])
    tier_Y: list = field(default_factory=lambda: [7, 10, 13, 18, 24])
    tier_Z_ref: list = field(default_factory=lambda: [26, 28, 30, 33, 36])
    tier_lv: list = field(default_factory=lambda: [1, 3, 6, 10, 16])
    arrival_span: float = 0.86        # khach vao trong 86% thoi gian ca
    counter_cap: int = 2
    counter_wait: float = 20.0        # cho o quay (khach thuong)
    patience_seated: dict = field(default_factory=lambda: {1: 75, 2: 75, 3: 105, 4: 120, 5: 120})
    patience_mul: float = 1.35        # hang 1 (patienceMul)
    seated_mult: float = 1.0          # nhan them cho khach ngoi ban
    # --- chuong
    bell_ratio: float = 0.53          # bell_max = ceil(Y*ratio)
    bell_cd: float = 6.0
    lucky_windows: int = 1
    lucky_reward_fish: float = 15.0
    lucky_reward_bell: float = 0.0
    # --- chuong don dap (frenzy)
    frenzy_from_shift: int = 3
    frenzy_k: list = field(default_factory=lambda: [3, 4, 5, 6, 7])
    frenzy_wait: float = 45.0
    frenzy_pay_mul: float = 0.82
    frenzy_bonus_fish: float = 22.0   # thuong mot lan neu phuc vu du nhanh
    # --- danh gia / uy tin
    rep_lost_seated: float = -8.0
    rep_lost_counter: float = -3.0
    rep_lost_outside: float = -2.0
    rep_turned_away: float = -1.0
    rep_perfect: float = 1.0
    rep_good: float = 0.5
    # --- no
    debt_period: int = 5
    debt_ratio: float = 0.25          # installment = ratio * period * Y*Zref
    debt_installments: int = 12
    # --- kho & nguyen lieu
    start_seats: int = 4
    start_cash: float = 260.0
    fridge_caps: list = field(default_factory=lambda: [2500, 4500, 7500, 11500, 17000])
    fridge_costs: list = field(default_factory=lambda: [0, 350, 800, 1600, 3000])
    seat_costs: list = field(default_factory=lambda: [160, 300, 470, 700, 1020, 1420, 1960, 2700])
    seat_max: int = 12
    spoil_shifts: int = 4             # nguyen lieu tuoi hong sau N ca (0 = tat)
    spoil_refund: float = 0.0
    unlock_ing_cost: float = 40.0
    gacha_price: float = 180.0
    gacha_pity: int = 10
    pack_g: int = 500
    black_market_mul: float = 1.4     # cho chui: gia 140% cho thuong, mua ngay giua ca
    black_market_pack_g: int = 250    # mua le 250g chua chay
    market_run_sec: float = 32.0      # thoi gian chay di cho 3D giua ca (real-time)
    # --- nau
    base_cook_T: dict = field(default_factory=lambda: {1: 16, 2: 18, 3: 22, 4: 26, 5: 30})
    skill_T_cut_per_lv: float = 0.01
    # --- menu
    menu_slots: list = field(default_factory=lambda: [3, 4, 5, 6, 7])
    # --- xp
    xp_serve: float = 6.0
    xp_perfect: float = 12.0

@dataclass
class Bot:
    name: str
    speed: float          # nhan thoi gian nau
    p_perfect: float
    p_fail: float
    react: float          # giay phan ung khi nhan khach vao ban
    restock: float        # ty le du tru so voi nhu cau
    forget: float         # xac suat quen di cho
    bell_use: float
    lucky_hit: float
    edf: bool             # uu tien khach sap het kien nhan
    reserve: float        # giu tien cho no (0-1)
    buy_rate: float       # xac suat quyet dinh mua nang cap khi du tien
    bm_use: float         # xac suat chiu mua cho chui 140% khi thieu do giua ca
    mid_market: float     # xac suat chay di cho 3D giua ca khi khach ngoi ban con du gio
    early_close: float    # xac suat dong cua som khi sap het do de khong bi tru uy tin

BOTS = [
    Bot("casual",    1.45, 0.25, 0.12, 5.0, 0.60, 0.25, 0.45, 0.25, False, 0.5, 0.50, 0.25, 0.20, 0.20),
    Bot("average",   1.00, 0.45, 0.05, 2.5, 1.00, 0.05, 0.75, 0.65, True,  0.9, 0.85, 0.85, 0.70, 0.75),
    Bot("optimizer", 0.72, 0.72, 0.02, 1.0, 1.25, 0.00, 1.00, 1.00, True,  1.0, 1.00, 1.00, 0.95, 0.95),
]

# --------------------------------------------------------------------------- data
_DB = {}
def load_db():
    if _DB: return _DB
    rj = lambda n: json.loads((DATA / n).read_text(encoding="utf-8-sig"))["data"]
    ing = {x["id"]: x for x in rj("ingredients.json")}
    dishes = rj("dishes.json")
    di = collections.defaultdict(list)
    for r in rj("dish_ingredients.json"):
        di[str(r["recipe_id"])].append(r)
    out = []
    for x in dishes:
        fam = x.get("familiarity_level") or "daily_comfort"
        cl = int(x.get("cost_level") or 1)
        if fam == "regional_delicacy" or (fam == "popular_specialty" and cl >= 3): st = 5
        elif fam == "popular_specialty": st = 4
        elif cl >= 3: st = 3
        elif cl == 2: st = 2
        else: st = 1
        rows = [r for r in di.get(str(x["id"]), []) if r.get("is_main")]
        rows.sort(key=lambda r: -(r.get("quantity_g") or 0))
        rows = rows[: (4 if st >= 4 else 3)]
        if not rows: continue
        serv = max(1.0, float(x.get("est_servings") or 1))
        req = {}
        for r in rows:
            g = max(40, min(250, round((r.get("quantity_g") or 100) / serv / 10) * 10))
            req[r["ingredient_id"]] = req.get(r["ingredient_id"], 0) + g
        out.append({"id": str(x["id"]), "stars": st, "req": req})
    _DB.update(ing=ing, dishes=out)
    return _DB

def ing_price_per_g(cfg, iid):
    ing = load_db()["ing"][iid]
    pkg = ing.get("price_per_kg") or 60000
    if cfg.pricing_mode == "legacy":
        pack = max(15, min(150, int(round((pkg / 2000.0) / 5.0)) * 5))
        return pack / 500.0
    return pkg / 1000.0 / cfg.vnd_per_fish

LEG = {1: (2.2, 15, 45), 2: (2.4, 20, 60), 3: (2.7, 25, 80), 4: (3.1, 45, 130), 5: (3.5, 55, 165)}
def dish_price(cfg, d):
    cogs = sum(ing_price_per_g(cfg, i) * g for i, g in d["req"].items())
    if cfg.pricing_mode == "legacy":
        m, lab, fl = LEG[d["stars"]]
        return max(fl, round(cogs * m + lab)), cogs
    return max(cfg.price_floor, round(cogs * cfg.markup + cfg.labor)), cogs

# --------------------------------------------------------------------------- state
class S:  # trang thai nguoi choi
    pass

def new_state(cfg, rng):
    db = load_db()
    s = S()
    s.cash = cfg.start_cash; s.bell = 0.0
    s.rep = 100.0; s.level = 1; s.xp = 0.0
    s.fridge_tier = 0
    s.seats = cfg.start_seats
    s.shift_no = 0
    s.debt_paid = 0; s.debt_missed = 0; s.debt_carry = 0.0; s.installments_done = 0
    s.debuff = 0
    s.draws = 0
    # starter: 4 nguyen lieu ngau nhien (giong hop khoi nghiep), phai du >=7 mon (thu lai)
    s.unlocked, s.owned = starter_roll(cfg, rng, 4, 14)
    s.lots = collections.defaultdict(list)   # ing -> [[grams, age]]
    for i in s.unlocked:
        s.lots[i].append([300, 0])
    s.log = []
    s.first_buy_shift = None
    s.tier_shift = {}
    s.last_lost_noseat = 0
    s.total_waste = 0.0
    s.rep_zero = False
    s.bankrupt = False
    return s

def cookable_dishes(cfg, unlocked, max_stars=2):
    db = load_db()
    return [d for d in db["dishes"] if d["stars"] <= max_stars and all(i in unlocked for i in d["req"])]

def starter_roll(cfg, rng, n_ing=4, n_dish=14, tries=300):
    db = load_db()
    cnt = collections.Counter(i for d in db["dishes"] if d["stars"] <= 2 for i in d["req"])
    pool = [i for i, c in cnt.items() if c >= 8]
    best = None
    for _ in range(tries):
        pick = set(rng.sample(pool, n_ing))
        ds = cookable_dishes(cfg, pick, 2)
        if best is None or len(ds) > len(best[1]): best = (pick, ds)
        if len(ds) >= n_dish: break
    pick, ds = best
    rng.shuffle(ds)
    return set(pick), ds[:n_dish]

def starter_check(cfg, n=1000, seed=1):
    """Ti le quay ngau nhien (1 lan, khong thu lai) ra >=7 mon va ti le sau khi thu lai toi da 40 lan."""
    rng = random.Random(seed)
    db = load_db()
    cnt = collections.Counter(i for d in db["dishes"] if d["stars"] <= 2 for i in d["req"])
    pool = [i for i, c in cnt.items() if c >= 1]
    one = 0; retry = 0; tries_used = []; dist = collections.Counter()
    for _ in range(n):
        pick = set(rng.sample(pool, 4)); k = len(cookable_dishes(cfg, pick, 2)); dist[min(k, 10)] += 1
        one += k >= 7
        t = 1; ok = k >= 7
        while not ok and t < 40:
            t += 1; pick = set(rng.sample(pool, 4)); ok = len(cookable_dishes(cfg, pick, 2)) >= 7
        retry += ok; tries_used.append(t)
    return {"pool_size": len(pool), "one_roll_ge7": one / n, "retry40_ge7": retry / n,
            "avg_tries": sum(tries_used) / n, "dist_dishes(10=10+)": dict(sorted(dist.items()))}

def tier_of(cfg, level):
    t = 0
    for i, lv in enumerate(cfg.tier_lv):
        if level >= lv: t = i
    return t

def xp_need(level):
    if level < 6: return 50 + 25 * level
    if level < 16: return min(500, 200 + 30 * (level - 6))
    return 600

def fridge_used(s): return sum(l[0] for lots in s.lots.values() for l in lots)
def stock(s, i): return sum(l[0] for l in s.lots.get(i, []))
def consume(s, i, g):
    left = g
    for lot in sorted(s.lots[i], key=lambda l: -l[1]):  # dung do cu truoc
        take = min(lot[0], left); lot[0] -= take; left -= take
        if left <= 0: break
    s.lots[i] = [l for l in s.lots[i] if l[0] > 0]

# --------------------------------------------------------------------------- mot ca choi
def build_menu(cfg, s, bot, rng, tier, max_stars):
    avail = [d for d in s.owned if all(i in s.unlocked for i in d["req"])]
    def feas(d): return min(stock(s, i) / g for i, g in d["req"].items())
    avail.sort(key=lambda d: (-min(feas(d), 3), -d["stars"], d["id"]))
    return avail[: cfg.menu_slots[tier]]

def restock(cfg, s, bot, menu, Y, rng):
    """Bot mua nguyen lieu cho menu truoc ca. Tra ve (so lan chi tieu, thieu hut)."""
    if not menu: return 0.0
    if rng.random() < bot.forget: return 0.0
    cap = cfg.fridge_caps[s.fridge_tier]
    demand = max(2.2, (Y / len(menu)) * 1.45) * bot.restock
    need = collections.Counter()
    for d in menu:
        for i, g in d["req"].items(): need[i] += g * demand
    spent = 0.0
    reserve = reserve_cash(cfg, s, bot)
    for i, g in sorted(need.items(), key=lambda kv: -kv[1]):
        deficit = g - stock(s, i)
        if deficit <= 0: continue
        packs = math.ceil(deficit / cfg.pack_g)
        for _ in range(packs):
            cost = ing_price_per_g(cfg, i) * cfg.pack_g
            if fridge_used(s) + cfg.pack_g > cap: return spent
            if s.cash - cost < reserve * 0.5 and s.cash - cost < 0: return spent
            if s.cash < cost: return spent
            s.cash -= cost; spent += cost
            s.lots[i].append([cfg.pack_g, 0])
    s.rep_zero = False
    s.bankrupt = False
    return spent

def installment(cfg, s):
    t = tier_of(cfg, s.level)
    return cfg.debt_ratio * cfg.debt_period * cfg.tier_Y[t] * cfg.tier_Z_ref[t]

def reserve_cash(cfg, s, bot):
    if s.installments_done >= cfg.debt_installments: return 0.0
    since = s.shift_no % cfg.debt_period
    return bot.reserve * installment(cfg, s) * (since + 1) / cfg.debt_period

def run_shift(cfg, s, bot, rng):
    s.shift_no += 1
    tier = tier_of(cfg, s.level)
    s.tier_shift.setdefault(tier, s.shift_no)
    X = cfg.tier_X[tier]; Y = cfg.tier_Y[tier]
    max_stars = 2 if tier <= 1 else (3 if tier == 2 else (4 if tier == 3 else 5))
    menu = build_menu(cfg, s, bot, rng, tier, max_stars)
    spent = restock(cfg, s, bot, menu, Y, rng)
    menu = build_menu(cfg, s, bot, rng, tier, max_stars)
    m = collections.Counter(); m["spent_restock"] = spent
    # track if restock was blocked by fridge capacity
    if spent == 0 and any(stock(s, i) < g for d in menu for i, g in d["req"].items()):
        if fridge_used(s) + cfg.pack_g > cfg.fridge_caps[s.fridge_tier]:
            m["fridge_blocked"] = 1
    if not menu:
        m["no_menu"] = 1; return m, 0.0

    # --- len lich khach den
    use_frenzy = s.shift_no >= cfg.frenzy_from_shift and rng.random() < 0.35
    k = min(cfg.frenzy_k[tier], Y - 1) if use_frenzy else 0
    normal = Y - (k // 2)
    span = X * cfg.arrival_span
    arr = sorted([(i + rng.uniform(0.1, 0.9)) * span / normal for i in range(normal)])
    arr_list = [(t, False) for t in arr]
    t_fr = rng.uniform(0.3 * X, 0.65 * X) if k else None
    if k:
        arr_list += [(t_fr + rng.uniform(0, 7), True) for _ in range(k)]
    arr_list.sort()
    rep_mul = 1.2 if s.rep >= 90 else 1.0 if s.rep >= 75 else 0.85 if s.rep >= 50 else 0.7
    if s.debuff > 0: rep_mul = min(rep_mul, 0.7)
    if rep_mul < 1.0:  # it khach hon -> bo bot khach thuong
        arr_list = [a for a in arr_list if a[1] or rng.random() < rep_mul]
    lucky = [rng.uniform(0.15 * X, 0.8 * X) for _ in range(cfg.lucky_windows)]
    bell_max = math.ceil(Y * cfg.bell_ratio)
    bells = 0; last_bell = -99
    weights = [1.0] * len(menu)
    guests = []; idx = 0; t = 0.0
    seated = []; counter = []; outside = []
    chef_free_at = 0.0; cooking = None; market_trip = None; door_open = True
    frenzy_served = 0; frenzy_total = k
    base_patience = cfg.patience_seated[tier + 1] * (cfg.patience_mul if tier == 0 else 1.0) * cfg.seated_mult
    idle = 0.0; max_wait_q = 0
    end_t = X + 150
    dt = 1.0
    income = 0.0
    while t < end_t:
        # hoan thanh chuyen di cho 3D giua ca
        if market_trip is not None and t >= market_trip[0]:
            for i in market_trip[1]:
                s.lots[i].append([cfg.pack_g, 0])
            market_trip = None
        # den (chi don khach moi khi cua dang mo)
        while door_open and idx < len(arr_list) and arr_list[idx][0] <= t:
            _, fr = arr_list[idx]; idx += 1
            dish = rng.choices(menu, weights)[0]
            g = {"dish": dish, "fr": fr, "t0": t, "seat": False}
            if fr:
                g["deadline"] = t + cfg.frenzy_wait; outside.append(g)
            elif len(counter) < cfg.counter_cap:
                g["deadline"] = t + cfg.counter_wait; counter.append(g)
            else:
                m["turned_away"] += 1; s.rep += cfg.rep_turned_away; continue
            m["arrived"] += 1
        # chuong
        if door_open and t < X and bells < bell_max and not counter and not outside and idx < len(arr_list) \
                and t - last_bell >= cfg.bell_cd and rng.random() < 0.15 * bot.bell_use:
            in_lucky = any(l <= t <= l + 3 for l in lucky)
            if not in_lucky or rng.random() > bot.lucky_hit:
                bells += 1
            else:
                s.cash += cfg.lucky_reward_fish; s.bell += cfg.lucky_reward_bell; m["lucky"] += 1
                income += cfg.lucky_reward_fish
                lucky = [l for l in lucky if not (l <= t <= l + 3)]
            last_bell = t; m["bell_rings"] += 1
            # keo khach ke tiep ve ngay
            if idx < len(arr_list) and not arr_list[idx][1]:
                arr_list[idx] = (t, False); arr_list.sort(); 
        # nhan vao ban (khong nhan khi dang chay di cho)
        if market_trip is None:
            for grp in (outside, counter):
                for g in list(grp):
                    if len(seated) >= s.seats: break
                    if t - g["t0"] < bot.react: continue
                    grp.remove(g); g["seat"] = True; g["deadline"] = t + base_patience; seated.append(g)
        # roi di
        for grp, pen, key in ((outside, cfg.rep_lost_outside, "lost_outside"),
                              (counter, cfg.rep_lost_counter, "lost_counter")):
            for g in list(grp):
                if t > g["deadline"]:
                    grp.remove(g); m[key] += 1; s.rep += pen
                    if len(seated) >= s.seats: m["lost_noseat"] += 1
        for g in list(seated):
            if cooking is not None and g is cooking[0]: continue
            if t > g["deadline"]:
                seated.remove(g); m["lost_seated"] += 1; s.rep += cfg.rep_lost_seated
        # dau bep
        if market_trip is not None:
            pass
        elif cooking is None:
            cand = [g for g in seated]
            if cand:
                g = (min(cand, key=lambda g: g["deadline"]) if bot.edf else min(cand, key=lambda g: g["t0"]))
                d = g["dish"]
                if not all(stock(s, i) >= q for i, q in d["req"].items()):
                    # 1. Thu chay di cho 3D giua ca (100% gia) neu tat ca khach ngoi ban con du thoi gian
                    min_left = min(x["deadline"] - t for x in seated)
                    need_ings = [i for i, q in d["req"].items() if stock(s, i) < q]
                    cap = cfg.fridge_caps[s.fridge_tier]
                    if min_left > cfg.market_run_sec + 22 and rng.random() < bot.mid_market:
                        bought = []; spent_m = 0.0; used_m = fridge_used(s)
                        # mua mon dang thieu + tranh thu mua them mon thieu tren menu
                        extra_ings = list(dict.fromkeys(need_ings + [ii for md in menu for ii, qq in md["req"].items() if stock(s, ii) < qq]))
                        for ii in extra_ings:
                            cost = ing_price_per_g(cfg, ii) * cfg.pack_g
                            if s.cash - spent_m >= cost and used_m + cfg.pack_g <= cap:
                                spent_m += cost; used_m += cfg.pack_g; bought.append(ii)
                        if all(ii in bought for ii in need_ings):
                            s.cash -= spent_m; m["spent_restock"] += spent_m
                            m["mid_markets"] += 1
                            market_trip = (t + cfg.market_run_sec, bought)
                    # 2. Neu khong di cho duoc -> mua gap cho chui (140%, 250g)
                    if market_trip is None and rng.random() < bot.bm_use:
                        for i, q in d["req"].items():
                            while stock(s, i) < q:
                                pk = cfg.black_market_pack_g
                                cost = ing_price_per_g(cfg, i) * pk * cfg.black_market_mul
                                if s.cash < cost or fridge_used(s) + pk > cap:
                                    break
                                s.cash -= cost; s.lots[i].append([pk, 0])
                                m["bm_buys"] += 1; m["bm_spent"] += cost
                if market_trip is None:
                    if all(stock(s, i) >= q for i, q in d["req"].items()):
                        for i, q in d["req"].items(): consume(s, i, q)
                        T = cfg.base_cook_T[d["stars"]] * bot.speed * (1 - min(0.25, cfg.skill_T_cut_per_lv * s.level))
                        cooking = (g, t + T * rng.uniform(0.85, 1.15))
                    else:
                        seated.remove(g); m["stockout"] += 1; s.rep += cfg.rep_lost_seated * 0.5
                        # 3. Het do -> chu dong dong cua som de chi phuc vu khach con lai, khong nhan them
                        if door_open and rng.random() < bot.early_close:
                            door_open = False; counter.clear(); m["early_closes"] += 1
            elif t < X and door_open:
                idle += dt
                # Neu >50% mon tren menu het do va khong du tien mua cho chui -> dong cua som
                cookable_now = sum(1 for md in menu if all(stock(s, i) >= q for i, q in md["req"].items()))
                if cookable_now <= len(menu) // 2 and rng.random() < bot.early_close * 0.35:
                    door_open = False; counter.clear(); m["early_closes"] += 1
        else:
            g, done = cooking
            g["deadline"] += 0.5 * dt   # nau thi kien nhan troi cham
            if t >= done:
                d = g["dish"]
                price, _ = dish_price(cfg, d)
                pp = max(0.05, bot.p_perfect - 0.05 * (d["stars"] - 1))
                pf = bot.p_fail + 0.03 * (d["stars"] - 1)
                r = rng.random()
                grade = 0 if r < pf else (2 if r < pf + pp else 1)
                pay_scale = (0.0, 0.8, 1.0)[grade]
                bonus = min(cfg.bonus_cap, 0.01 * s.level)
                fish = price * pay_scale * (1 + bonus)
                if g["fr"]: fish *= cfg.frenzy_pay_mul
                elif grade and rng.random() < cfg.tip_prob: fish += price * cfg.tip_rate * (1.3 if grade == 2 else 1.0)
                s.cash += fish; income += fish
                if g["fr"]: frenzy_served += 1
                m["served"] += 1; m["perfect"] += grade == 2; m["failed"] += grade == 0
                s.rep += (cfg.rep_perfect if grade == 2 else cfg.rep_good if grade == 1 else cfg.rep_lost_counter)
                s.xp += cfg.xp_perfect if grade == 2 else cfg.xp_serve
                seated = [x for x in seated if x is not g]; cooking = None
        s.rep = max(0, min(100, s.rep))
        max_wait_q = max(max_wait_q, len(counter) + len(outside))
        t += dt
        if (not door_open or t >= X) and not seated and not counter and not outside and cooking is None and market_trip is None: break
        if t >= X:  # het gio: khach o quay/ngoai quan bo di, chi con khach da ngoi
            counter.clear(); outside.clear()
    for g in seated: m["lost_seated"] += 1; s.rep += cfg.rep_lost_seated
    if k and frenzy_served >= max(1, int(0.7 * frenzy_total)):
        s.cash += cfg.frenzy_bonus_fish; income += cfg.frenzy_bonus_fish; m["frenzy_bonus"] += 1
    if k: m["frenzy_shifts"] += 1
    m["income"] = income; m["idle"] = idle; m["X"] = X; m["Y"] = Y; m["peak_wait"] = max_wait_q
    m["tier"] = tier; m["menu"] = len(menu)
    return m, income

def end_of_shift(cfg, s, bot, m, rng):
    # xp & level
    while s.xp >= xp_need(s.level):
        s.xp -= xp_need(s.level); s.level += 1
    # hong nguyen lieu
    waste = 0.0
    for i, lots in list(s.lots.items()):
        cat = load_db()["ing"][i].get("category")
        for lot in lots: lot[1] += 1
        if cfg.spoil_shifts and cat in FRESH_CATS:
            keep = []
            for lot in lots:
                if lot[1] > cfg.spoil_shifts:
                    waste += lot[0] * ing_price_per_g(cfg, i) * (1 - cfg.spoil_refund)
                else: keep.append(lot)
            s.lots[i] = keep
    s.total_waste += waste; m["waste"] = waste
    if s.debuff > 0: s.debuff -= 1
    # no
    if s.shift_no % cfg.debt_period == 0 and s.installments_done < cfg.debt_installments:
        due = installment(cfg, s) + s.debt_carry
        if s.cash >= due:
            s.cash -= due; s.debt_carry = 0; s.debt_paid += 1; m["debt_ok"] = 1
        else:
            pay = max(0.0, s.cash); s.cash -= pay; s.debt_carry = due - pay
            s.debt_missed += 1; s.rep = max(0, s.rep - 10); s.debuff = 2; m["debt_miss"] = 1
        s.installments_done += 1
    # mua nang cap
    if s.rep <= 0: s.rep_zero = True
    if s.debt_missed >= 3 or s.rep <= 0: s.bankrupt = True
    spend_upgrades(cfg, s, bot, m, rng)

def spend_upgrades(cfg, s, bot, m, rng):
    reserve = reserve_cash(cfg, s, bot) + 20
    tier = tier_of(cfg, s.level)
    max_stars = 2 if tier <= 1 else (3 if tier == 2 else (4 if tier == 3 else 5))
    bought = 0
    for _ in range(4):
        if rng.random() > bot.buy_rate: break
        opts = []
        seat_i = s.seats - cfg.start_seats
        if seat_i < len(cfg.seat_costs) and s.seats < cfg.seat_max:
            need = 2 if m["lost_noseat"] or m["peak_wait"] >= s.seats else 0.6
            opts.append((need, cfg.seat_costs[seat_i], "seat"))
        if s.fridge_tier + 1 < len(cfg.fridge_caps):
            full = m["fridge_blocked"] > 0 or fridge_used(s) > 0.7 * cfg.fridge_caps[s.fridge_tier]
            opts.append((1.6 if full else 0.4, cfg.fridge_costs[s.fridge_tier + 1], "fridge"))
        locked = {i for d in s.owned for i in d["req"] if i not in s.unlocked}
        if locked:
            opts.append((1.2, cfg.unlock_ing_cost, "unlock"))
        opts.append((0.9 if len(s.owned) < 30 else 0.3, cfg.gacha_price, "gacha"))
        opts = [o for o in opts if s.cash - o[1] >= reserve]
        if not opts: break
        opts.sort(key=lambda o: -o[0] / (1 + o[1] / 400.0))
        _, cost, kind = opts[0]
        s.cash -= cost; bought += 1
        if s.first_buy_shift is None: s.first_buy_shift = s.shift_no
        m["buy_" + kind] += 1; m["spend_" + kind] += cost
        if kind == "seat": s.seats += 1
        elif kind == "fridge": s.fridge_tier += 1
        elif kind == "unlock":
            i = min(locked, key=lambda x: ing_price_per_g(cfg, x)); s.unlocked.add(i)
        else:
            s.draws += 1
            pool = [d for d in load_db()["dishes"] if d["stars"] <= max_stars and d not in s.owned]
            guar = s.draws % cfg.gacha_pity == 0
            if pool:
                if guar:
                    hi = [d for d in pool if d["stars"] >= min(max_stars, 4)] or pool
                    s.owned.append(rng.choice(hi))
                else:
                    s.owned.append(rng.choice(pool))
            # nguyen lieu moi thuong chua mo -> bot se mo o vong sau
    m["bought"] = bought

# --------------------------------------------------------------------------- chay nhieu ca
def play(cfg, bot, seed, n_shifts=40):
    rng = random.Random(seed)
    s = new_state(cfg, rng)
    rows = []
    for _ in range(n_shifts):
        m, inc = run_shift(cfg, s, bot, rng)
        end_of_shift(cfg, s, bot, m, rng)
        m["cash"] = s.cash; m["rep"] = s.rep; m["level"] = s.level; m["seats"] = s.seats
        m["owned"] = len(s.owned); m["shift"] = s.shift_no
        rows.append(m)
    s.rep_zero = False
    s.bankrupt = False
    return s, rows

def summarize(cfg, bot, seeds=12, n_shifts=40, base_seed=100):
    agg = collections.defaultdict(list)
    for sd in range(seeds):
        s, rows = play(cfg, bot, base_seed + sd, n_shifts)
        inc = [r["income"] for r in rows]
        served = sum(r["served"] for r in rows)
        lost = sum(r["lost_seated"] + r["lost_counter"] + r["lost_outside"] + r["turned_away"] + r["stockout"] for r in rows)
        arrived = sum(r["arrived"] for r in rows)
        X_tot = sum(r["X"] for r in rows)
        agg["income_early"].append(statistics.mean(inc[2:7]))
        agg["income_late"].append(statistics.mean(inc[-8:]))
        agg["chef_idle"].append(sum(r["idle"] for r in rows) / max(1, X_tot))
        agg["lost_pct"].append(lost / max(1, lost + served))
        agg["noseat_pct"].append(sum(r["lost_noseat"] for r in rows) / max(1, lost + served))
        agg["stockout_pct"].append(sum(1 for r in rows if r["stockout"]) / len(rows))
        agg["debt_missed"].append(s.debt_missed)
        agg["first_buy"].append(s.first_buy_shift or n_shifts)
        agg["tier2_shift"].append(s.tier_shift.get(1, n_shifts + 1))
        agg["tier3_shift"].append(s.tier_shift.get(2, n_shifts + 1))
        agg["cash_end"].append(s.cash)
        agg["cash_peak_idle"].append(max(r["cash"] for r in rows))
        agg["rep_end"].append(s.rep)
        agg["waste_pct"].append(s.total_waste / max(1.0, sum(r["spent_restock"] for r in rows)))
        agg["perfect_pct"].append(sum(r["perfect"] for r in rows) / max(1, served))
        agg["no_menu_shifts"].append(sum(r["no_menu"] for r in rows))
        fr = [r["income"] for r in rows if r["frenzy_shifts"]]; nf = [r["income"] for r in rows if not r["frenzy_shifts"] and r["shift"] > 3]
        nf_mean = statistics.mean(nf) if nf else 0.0
        agg["frenzy_uplift"].append((statistics.mean(fr) / nf_mean - 1) if fr and nf_mean > 0 else 0.0)
        agg["inflation"].append(agg["income_late"][-1] / max(1.0, agg["income_early"][-1]))
        agg["seats_end"].append(s.seats)
        agg["avg_income"].append(statistics.mean(inc))
        agg["avg_menu"].append(statistics.mean(r["menu"] for r in rows))
        agg["bm_buys"].append(sum(r["bm_buys"] for r in rows) / len(rows))
        agg["mid_mkts"].append(sum(r["mid_markets"] for r in rows) / len(rows))
        agg["early_cls"].append(sum(r["early_closes"] for r in rows) / len(rows))
    return {k: statistics.mean(v) for k, v in agg.items()}

# --------------------------------------------------------------------------- diem "muot & hay"
# (min, max, trong_so): ngoai khoang bi phat theo do lech tuong doi
TARGETS = {
    "average": {
        "chef_idle": (0.12, 0.35, 2.0), "lost_pct": (0.03, 0.14, 3.0), "debt_missed": (0, 0.3, 4.0),
        "first_buy": (1, 4, 2.0), "tier2_shift": (5, 10, 1.5), "tier3_shift": (14, 26, 1.0),
        "inflation": (1.3, 3.0, 3.0), "stockout_pct": (0.0, 0.12, 2.0), "waste_pct": (0.0, 0.20, 1.0),
        "frenzy_uplift": (0.03, 0.15, 1.0), "no_menu_shifts": (0, 0.2, 3.0), "rep_end": (70, 100, 1.0),
    },
    "casual": {
        "lost_pct": (0.08, 0.30, 2.0), "debt_missed": (0, 1.5, 3.0), "no_menu_shifts": (0, 1.0, 2.0),
        "first_buy": (1, 7, 1.0), "inflation": (1.0, 3.0, 1.0),
    },
    "optimizer": {
        "lost_pct": (0.0, 0.08, 1.5), "chef_idle": (0.05, 0.30, 1.0), "inflation": (1.3, 4.5, 1.0),
        "debt_missed": (0, 0.0, 3.0), "cash_end": (0, 25000, 1.0),
    },
}

def score(results):
    total = 0.0; viol = []
    for bot, tg in TARGETS.items():
        for k, (lo, hi, w) in tg.items():
            v = results[bot].get(k, 0.0)
            span = max(1e-6, hi - lo, abs(hi) * 0.5, 0.05)
            d = (lo - v) / span if v < lo else (v - hi) / span if v > hi else 0.0
            if d > 0: total += w * d; viol.append((w * d, bot, k, v, lo, hi))
    viol.sort(reverse=True)
    return total, viol

def evaluate(cfg, seeds=10, n_shifts=40):
    return {b.name: summarize(cfg, b, seeds, n_shifts) for b in BOTS}

def report(cfg, res):
    lines = []
    keys = ["avg_income", "income_early", "income_late", "inflation", "chef_idle", "lost_pct", "noseat_pct", "stockout_pct",
            "bm_buys", "mid_mkts", "early_cls", "waste_pct", "perfect_pct", "debt_missed", "first_buy", "tier2_shift", "tier3_shift", "seats_end", "avg_menu",
            "frenzy_uplift", "rep_end", "cash_end"]
    lines.append("%-15s" % "metric" + "".join("%12s" % b for b in res))
    for k in keys:
        lines.append("%-15s" % k + "".join("%12.2f" % res[b].get(k, 0) for b in res))
    sc, viol = score(res)
    lines.append(f"\nDIEM LECH (cang thap cang muot) = {sc:.2f}")
    lines.append("CAN / MA SAT (xep theo muc nghiem trong):")
    for pen, bot, k, v, lo, hi in viol[:10]:
        lines.append(f"  - [{bot}] {k} = {v:.2f}  (muc tieu {lo}..{hi})  phat {pen:.2f}")
    if not viol: lines.append("  (khong co - da vao khoang muc tieu)")
    return "\n".join(lines), sc

# --------------------------------------------------------------------------- A/B so ban
def table_value(cfg, seeds=12):
    out = {}
    bot = BOTS[1]
    for seats in (2, 3, 4, 5, 6):
        c = copy.deepcopy(cfg); c.start_seats = seats; c.seat_costs = [10**9] * 8  # khoa nang cap
        c.start_cash = 5000
        a = summarize(c, bot, seeds, 12)
        out[seats] = {"avg_income": a["avg_income"], "lost_pct": a["lost_pct"], "noseat_pct": a["noseat_pct"]}
    return out

# --------------------------------------------------------------------------- tune
TUNE_SPACE = {
    "vnd_per_fish": (800, 3000, "log"), "markup": (1.8, 3.2, "lin"), "labor": (3, 15, "lin"),
    "debt_ratio": (0.10, 0.45, "lin"), "counter_wait": (12, 30, "lin"), "frenzy_pay_mul": (0.5, 0.9, "lin"),
    "bell_ratio": (0.35, 0.8, "lin"), "gacha_price": (150, 450, "lin"), "unlock_ing_cost": (10, 60, "lin"),
    "seated_mult": (1.0, 1.8, "lin"), "spoil_shifts": (2, 5, "int"), "tip_prob": (0.1, 0.4, "lin"),
    "arrival_span": (0.7, 0.95, "lin"), "frenzy_bonus_fish": (0, 40, "lin"), "start_cash": (100, 350, "lin"),
    "bonus_cap": (0.2, 0.6, "lin"),
}
LIST_SCALES = {"tier_Y": (0.95, 1.35), "tier_X": (0.8, 1.2), "seat_costs": (0.5, 1.5), "fridge_costs": (0.5, 1.5)}

def mutate(cfg, rng, strength=0.25):
    c = copy.deepcopy(cfg)
    for k, (lo, hi, kind) in TUNE_SPACE.items():
        if rng.random() > 0.3: continue
        v = getattr(c, k)
        if kind == "log": nv = v * math.exp(rng.gauss(0, strength))
        elif kind == "int": nv = v + rng.choice([-1, 1])
        else: nv = v + rng.gauss(0, strength * (hi - lo) * 0.5)
        nv = min(hi, max(lo, nv))
        setattr(c, k, int(round(nv)) if kind == "int" else nv)
    for k, (lo, hi) in LIST_SCALES.items():
        if rng.random() < 0.25:
            f = min(hi, max(lo, math.exp(rng.gauss(0, strength))))
            setattr(c, k, [max(2, round(x * f)) if k in ("tier_Y",) else round(x * f) for x in getattr(c, k)])
    return c

def tune(cfg, iters, seeds=8, seed=7):
    rng = random.Random(seed)
    best = cfg; best_s, _ = score(evaluate(best, seeds))
    print(f"[tune] diem ban dau {best_s:.2f}")
    for it in range(1, iters + 1):
        cand = mutate(best, rng, 0.35 if it < iters / 2 else 0.18)
        sc, _ = score(evaluate(cand, seeds))
        if sc < best_s:
            best, best_s = cand, sc
            print(f"[tune] iter {it}: diem {sc:.2f}")
    return best, best_s

# --------------------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--config"); ap.add_argument("--tune", type=int, default=0)
    ap.add_argument("--starter", action="store_true"); ap.add_argument("--tables", action="store_true")
    ap.add_argument("--seeds", type=int, default=10); ap.add_argument("--legacy", action="store_true")
    ap.add_argument("--out", default=str(ROOT / "tools" / "sim_best.json"))
    a = ap.parse_args()
    cfg = Cfg()
    if a.config:
        for k, v in json.loads(Path(a.config).read_text(encoding="utf-8")).items():
            if k in ("patience_seated", "base_cook_T") and isinstance(v, dict):
                v = {int(kk): vv for kk, vv in v.items()}
            setattr(cfg, k, v)
    if a.legacy: cfg.pricing_mode = "legacy"
    if a.starter:
        print(json.dumps(starter_check(cfg), indent=2, ensure_ascii=False)); return
    if a.tables:
        print(json.dumps(table_value(cfg), indent=2)); return
    if a.tune:
        cfg, sc = tune(cfg, a.tune, max(6, a.seeds - 2))
        Path(a.out).write_text(json.dumps(dataclasses.asdict(cfg), indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"[tune] luu {a.out}")
    res = evaluate(cfg, a.seeds)
    txt, sc = report(cfg, res)
    print(txt)

if __name__ == "__main__":
    main()

