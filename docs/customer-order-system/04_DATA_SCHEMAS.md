# 04. Cấu Trúc Dữ Liệu (TypeScript Interfaces, JSON 7 Vị & Pseudocode)

Tài liệu chuẩn hóa toàn bộ Data Schema cho **Sprint 0 – Sprint 5** của dự án `Vite + React + TypeScript`, hỗ trợ trực tiếp **Vector 7 mùi vị thực tế (`0.0 – 1.0`)**, **6 Bàn (Bàn Vuông $\rightarrow$ Bàn Tròn)**, **5 Cấp Tủ Lạnh**, **MèoReview** và **Voucher Khung Giờ Vàng**.

---

## 1. TypeScript Interfaces (`src/types/game.ts`)

```ts
export type CustomerTier = 'REGULAR' | 'CULINARY_VIP' | 'MEDICAL_VIP';
export type MedicalCondition = 'cough' | 'stomach' | 'hypertension' | 'diabetes';
export type TableUpgradeTier = 'SQUARE_1' | 'DOUBLE_2' | 'ROUND_4';

/** Vector 7 mùi vị thực tế của món ăn (thang 0.0 -> 1.0) */
export interface FlavorVector {
  sweet: number;      // Ngọt
  sour: number;       // Chua
  salty: number;      // Mặn
  bitter: number;     // Đắng (vị nền tự nhiên từ nguyên liệu)
  umami: number;      // Ngọt thịt / Đậm đà
  spicy: number;      // Cay
  astringent: number; // Chát (vị nền tự nhiên từ nguyên liệu)
}

/** 5 chiều vị có thể nêm chủ động bằng Hũ Gia Vị */
export type ActiveFlavorKey = 'salty' | 'sweet' | 'sour' | 'umami' | 'spicy';

export type SeasoningJarId =
  | 'salt'       // Muối
  | 'sugar'      // Đường
  | 'lime'       // Chanh / Me
  | 'chili'      // Ớt / Tiêu
  | 'fish_sauce' // Nước mắm / Hạt nêm (tăng kép umami + salty)
  | 'water';     // Gáo nước lọc cứu món (x0.85 toàn bộ vị, 1 lần/nồi)

export interface RecipeIngredientReq {
  ingredientId: string;
  targetGrams: number;      // VD: 200g
  requiresSlicing: boolean; // true chỉ cho 1–2 nguyên liệu chính
}

export interface Recipe {
  id: string;
  name: string;
  rarity: 1 | 2 | 3 | 4 | 5;
  category: 'COMMON' | 'SPECIALTY' | 'MEDICAL_ONLY';
  medicalTags: MedicalCondition[];
  weatherTags: ('hot' | 'cold' | 'rainy' | 'cloudy')[];
  basePrice: number; // Cá gốc
  ingredients: RecipeIngredientReq[];
  flavor: FlavorVector; // Vector 7 vị chuẩn của món (0.0 .. 1.0)
  unlockMethod: 'STARTER' | 'SHOP_FISH' | 'GACHA' | 'BOND_LV3' | 'MEDICAL_CERT';
  unlockCostFish?: number;
}

export interface CustomerDef {
  id: string;
  name: string;
  lottiePath: string; // VD: 'customer/man_senior_tra.json'
  tier: CustomerTier;
  priceMultiplier: number;      // 1.0 | 1.8..2.5 | 2.5..3.5
  flavorTolerance: number;      // Sai số Vùng Xanh trên thang 0..1 (VD: 0.06 | 0.045 | 0.035)
  sliceTolerancePct: number;    // 0.15 | 0.12 | 0.10
  preferredFlavorShift: Partial<Record<ActiveFlavorKey, number>>; // Dịch Vùng Xanh theo gu khách
  favoriteRecipes: string[];
  starterUnlocked?: boolean;
  buyCostFish?: number;
  requiredCozyScore?: number;
  requiredDecorId?: string;
  condition?: MedicalCondition;
  requiredMedicalSkill?: MedicalCondition;
  bellDropChance: number;
}

export interface DiningTableState {
  tableIndex: number; // 0..5 (tối đa 6 bàn)
  isVipTable: boolean;
  unlocked: boolean;
  tier: TableUpgradeTier; // SQUARE_1 (1 chỗ) | DOUBLE_2 (2 chỗ) | ROUND_4 (3–4 chỗ)
}

export interface ActiveOrder {
  orderId: string;
  tableIndex: number;
  seatSubIndex: number; // 0..3 trên cùng 1 bàn
  customerId: string;
  recipeId: string;
  targetFlavor: FlavorVector;
  activeBars: ActiveFlavorKey[]; // Tối đa 3–4 thanh hiển thị trên màn Nồi
  flavorTolerance: number;
  strikesLeft: number; // Bắt đầu = 2 (Kiên nhẫn Cozy)
}

export interface CustomerReview {
  id: string;
  customerId: string;
  recipeId: string;
  stars: 1 | 2 | 3 | 4 | 5;
  comment: string;
  createdAt: number;
}

export interface VoucherItem {
  id: string;
  slot: 'MORNING_MARKET' | 'LUNCH_SHOP' | 'DINNER_SPECIAL';
  discountPct: number; // 0.15 .. 0.25
  expiresAt: number;
}
```

---

## 2. Cấu Hình 5 Hũ Gia Vị & Quy Đổi Thang Hiển Thị (`src/config/seasoning.ts`)

```ts
/** Giá trị 0.50 trong JSON tương ứng 100% thanh hiển thị để dễ quan sát */
export const FLAVOR_DISPLAY_MAX = 0.5;

/** Tỷ lệ vị nền tự nhiên do Bước 1 (Cắt nguyên liệu) đóng góp sẵn vào nồi */
export const BASE_INGREDIENT_CONTRIBUTION = 0.65;

export interface SeasoningDeltaConfig {
  id: Exclude<SeasoningJarId, 'water'>;
  label: string;
  tapDelta: Partial<Record<ActiveFlavorKey, number>>;        // Chạm nhanh (1 nhúm)
  holdPerSecDelta: Partial<Record<ActiveFlavorKey, number>>; // Nhấn giữ (mỗi giây)
}

export const SEASONING_JARS: SeasoningDeltaConfig[] = [
  { id: 'salt',       label: 'Muối',      tapDelta: { salty: 0.025 }, holdPerSecDelta: { salty: 0.10 } },
  { id: 'sugar',      label: 'Đường',     tapDelta: { sweet: 0.025 }, holdPerSecDelta: { sweet: 0.10 } },
  { id: 'lime',       label: 'Chanh/Me',  tapDelta: { sour: 0.020 },  holdPerSecDelta: { sour: 0.08 } },
  { id: 'chili',      label: 'Ớt/Tiêu',   tapDelta: { spicy: 0.020 }, holdPerSecDelta: { spicy: 0.08 } },
  {
    id: 'fish_sauce',
    label: 'Nước mắm',
    // Đúng thực tế ẩm thực Việt: rưới nước mắm tăng mạnh Umami + tăng nhẹ Mặn
    tapDelta: { umami: 0.040, salty: 0.015 },
    holdPerSecDelta: { umami: 0.14, salty: 0.05 }
  }
];

export const WATER_RESCUE_MULTIPLIER = 0.85; // Rót 1 gáo nước lọc loãng vị đi 15%
```

---

## 3. Mẫu JSON Dữ Liệu Thực Tế (`recipes.json` & `customers.json`)

### Ví dụ `recipes.json` dùng đúng cấu trúc 7 vị của bạn
```json
[
  {
    "id": "rec_ca_hap_gao_lut",
    "name": "Cá Hấp Gừng Gạo Lứt (GI Thấp)",
    "rarity": 4,
    "category": "MEDICAL_ONLY",
    "medicalTags": ["diabetes"],
    "weatherTags": ["hot", "rainy", "cold"],
    "basePrice": 100,
    "ingredients": [
      { "ingredientId": "ing_fish", "targetGrams": 200, "requiresSlicing": true },
      { "ingredientId": "ing_ginger", "targetGrams": 20, "requiresSlicing": false }
    ],
    "flavor": {
      "sweet": 0.1272,
      "sour": 0.0408,
      "salty": 0.0,
      "bitter": 0.0218,
      "umami": 0.3401,
      "spicy": 0.0136,
      "astringent": 0.0102
    },
    "unlockMethod": "MEDICAL_CERT"
  }
]
```

### Ví dụ `customers.json` (3 tầng đại diện)
```json
[
  {
    "id": "cust_kitten",
    "name": "Mèo Con Yếm Xanh",
    "lottiePath": "customer/kitten.json",
    "tier": "REGULAR",
    "priceMultiplier": 1.0,
    "flavorTolerance": 0.06,
    "sliceTolerancePct": 0.15,
    "preferredFlavorShift": { "sweet": 0.02, "spicy": -0.05 },
    "favoriteRecipes": ["rec_canh_rau_cu"],
    "starterUnlocked": true,
    "bellDropChance": 0
  },
  {
    "id": "cust_father",
    "name": "Quý Ông Vest Đỏ",
    "lottiePath": "customer/father.json",
    "tier": "CULINARY_VIP",
    "priceMultiplier": 2.5,
    "flavorTolerance": 0.045,
    "sliceTolerancePct": 0.12,
    "preferredFlavorShift": { "umami": 0.03, "salty": 0.02 },
    "favoriteRecipes": ["rec_bo_ham_vang"],
    "requiredCozyScore": 500,
    "requiredDecorId": "decor_royal_apron",
    "bellDropChance": 0.25
  },
  {
    "id": "cust_senior_tra",
    "name": "Cụ Ông Đường Phèn",
    "lottiePath": "customer/man_senior_tra.json",
    "tier": "MEDICAL_VIP",
    "priceMultiplier": 3.5,
    "flavorTolerance": 0.035,
    "sliceTolerancePct": 0.10,
    "preferredFlavorShift": { "sweet": -0.05, "salty": -0.02 },
    "favoriteRecipes": ["rec_ca_hap_gao_lut", "rec_uc_ga_bong_cai"],
    "condition": "diabetes",
    "requiredMedicalSkill": "diabetes",
    "bellDropChance": 0.40
  }
]
```

---

## 4. Pseudocode Engine Chọn Món, Rắc Gia Vị & Chấm Điểm (`cookingEngine.ts`)

```ts
const ACTIVE_KEYS: ActiveFlavorKey[] = ['umami', 'salty', 'sweet', 'sour', 'spicy'];

/** Chọn tối đa 3–4 thanh vị quan trọng nhất để hiển thị trên màn hình Nồi */
export function selectActiveFlavorBars(
  target: FlavorVector,
  customer: CustomerDef
): ActiveFlavorKey[] {
  const scored = ACTIVE_KEYS.map(k => ({
    key: k,
    score: target[k] + (customer.preferredFlavorShift[k] ? 0.15 : 0)
  })).sort((a, b) => b.score - a.score);

  // Luôn giữ ít nhất 3 thanh nổi bật nhất (thêm thanh thứ 4 nếu có ràng buộc bệnh lý như salty/sweet)
  const top = scored.slice(0, 3).map(x => x.key);
  if (customer.condition === 'hypertension' && !top.includes('salty')) top.push('salty');
  if (customer.condition === 'diabetes' && !top.includes('sweet')) top.push('sweet');
  return top;
}

/** Khởi tạo vị trong nồi sau Bước 1 (Cắt nguyên liệu) */
export function initPotFlavorFromSlice(
  recipe: Recipe,
  sliceAccuracyRatio: number // 0.8 .. 1.2 (1.0 = cắt chuẩn tâm)
): FlavorVector {
  const f = recipe.flavor;
  const scale = BASE_INGREDIENT_CONTRIBUTION * Math.min(1.15, Math.max(0.75, sliceAccuracyRatio));
  return {
    sweet: +(f.sweet * scale).toFixed(4),
    sour: +(f.sour * scale).toFixed(4),
    salty: +(f.salty * scale).toFixed(4),
    umami: +(f.umami * scale).toFixed(4),
    spicy: +(f.spicy * scale).toFixed(4),
    // Vị đắng & chát đến tự nhiên từ nguyên liệu vừa cắt
    bitter: +(f.bitter * sliceAccuracyRatio).toFixed(4),
    astringent: +(f.astringent * sliceAccuracyRatio).toFixed(4)
  };
}

/** Chấm điểm 3 tầng dựa trên độ lệch Vector trên các thanh đang hiển thị */
export function evaluateSeasoning(
  cooked: FlavorVector,
  target: FlavorVector,
  activeBars: ActiveFlavorKey[],
  tolerance: number,
  usedWaterRescue: boolean
): { tier: 'PERFECT' | 'GOOD' | 'FAIL'; evalMult: number } {
  let outOfGreen = 0;
  let hitRedZone = false;

  for (const key of activeBars) {
    const diff = Math.abs(cooked[key] - target[key]);
    if (diff > tolerance * 2.2) {
      hitRedZone = true; // Quá mặn / quá ngọt / quá cay
    } else if (diff > tolerance) {
      outOfGreen++;
    }
  }

  if (hitRedZone || outOfGreen >= 2) {
    return { tier: 'FAIL', evalMult: 0 };
  }
  if (outOfGreen === 0) {
    // Dùng gáo nước cứu món vẫn đạt Hoàn Hảo nhưng giảm nhẹ 10% tip
    return { tier: 'PERFECT', evalMult: usedWaterRescue ? 1.4 : 1.5 };
  }
  return { tier: 'GOOD', evalMult: 1.0 };
}
```
