# 02. Thuật Toán Lựa Chọn Khách Hàng & Lựa Chọn Món Ăn

Tài liệu này mô tả chính xác 3 bước máy tính xử lý mỗi khi có ghế trống lúc quán đang **Mở cửa (`isShopOpen === true`)**.

---

## Bước A: Thuật Toán Chọn Khách Vào Ghế (Anti-Pool Dilution)

Giả sử quầy hiện có $S \in \{2, 3, 4\}$ ghế:
* **Ghế 2 (Cố định):** **Ghế VIP / Đặc trị (`VIP_SLOT`)** — chỉ nhận `CULINARY_VIP` và `MEDICAL_VIP`.
* **Ghế 1, 3, 4:** **Ghế Thường (`REGULAR_SLOT`)** — nhận `REGULAR` (nếu hết khách thường hoặc đang có Sự kiện có thể tràn `CULINARY_VIP`).

### 1. Lọc Pool Khách Hợp Lệ (Eligibility Filter)
Trước khi roll, hệ thống lọc danh sách khách đủ điều kiện:
* **Pool `REGULAR`:** Mọi khách `tier === 'REGULAR'` có `id ∈ unlockedCustomers` và **chưa ngồi** ở ghế khác.
* **Pool `CULINARY_VIP`:** Mọi khách `tier === 'CULINARY_VIP'` đã thỏa điều kiện `Độ Ấm Cúng / Nội thất / Công thức` và **chưa ngồi**.
* **Pool `MEDICAL_VIP`:** Mọi khách `tier === 'MEDICAL_VIP'` có **`customer.requiredSkill ∈ unlockedMedicalSkills`** và **chưa ngồi**.
  > **Chặn cứng:** Nếu `unlockedMedicalSkills` không chứa `diabetes`, thì `man_senior_tra` (Cụ Ông Đường Phèn) có trọng số = `0` (tuyệt đối không xuất hiện).

### 2. Tính Trọng Số Xuất Hiện ở Ghế VIP (`VIP_SLOT`)
Khi Ghế VIP trống và quán đang Mở cửa:
1. **Kiểm tra Bảo hiểm (First-Visit / Pity):**
   - Nếu người chơi vừa mở 1 Kỹ năng Bệnh lý mới mà chưa phục vụ vị khách đó lần nào $\rightarrow$ **Ép 100%** chọn vị khách Bệnh lý đó.
   - Nếu `vipPityCount >= 4` (đã 4 lượt khách thường liên tiếp không có VIP) $\rightarrow$ **Ép 100%** xuất hiện 1 khách từ `CULINARY_VIP ∪ MEDICAL_VIP`.
2. **Roll Phân Nhánh (Sequential Roll — Chống loãng pool):**
   - Nếu cả `CULINARY_VIP` và `MEDICAL_VIP` đều có khách mở khóa:
     - **Mặc định:** `55%` chọn nhánh `MEDICAL_VIP` *(ưu tiên thưởng cho công sức học kỹ năng bệnh lý)*, `45%` chọn nhánh `CULINARY_VIP`.
     - **Khi đặt Bảng Lure tại quầy:**
       - Đặt Bảng *"Thực đơn Đặc trị Y tế"* $\rightarrow$ tăng nhánh `MEDICAL_VIP` lên **`80%`**.
       - Đặt Bảng *"Đặc sản Hoàng Gia"* $\rightarrow$ tăng nhánh `CULINARY_VIP` lên **`80%`**.
   - Nếu người chơi **chưa mở bất kỳ Kỹ năng Bệnh lý nào** (`MEDICAL_VIP` rỗng) $\rightarrow$ `100%` roll trong `CULINARY_VIP` (hoặc rơi về `REGULAR` nếu đầu game chưa mở VIP nào).

---

## Bước B: Thuật Toán Khách Chọn Món Từ Thực Đơn Đang Có (`ownedRecipes`)

Sau khi chọn được vị khách `C`, hệ thống chọn món `R` mà khách sẽ gọi theo **quy tắc không bao giờ kẹt đơn (`Zero Uncookable Order`)**:

### 1. Tập Món Ứng Viên (`candidateRecipes`) theo Tầng Khách

| Tầng Khách | Công thức lọc tập `candidateRecipes` |
| :--- | :--- |
| **`REGULAR`** *(Khách Thường)* | `ownedRecipes.filter(r => r.category !== 'MEDICAL_ONLY' && r.rarity <= 3)`<br>*(Fallback: nếu chỉ có món khác thì lấy toàn bộ `ownedRecipes`)* |
| **`CULINARY_VIP`** *(VIP Ẩm thực)* | Ưu tiên 1: `ownedRecipes.filter(r => r.rarity >= 4 \|\| C.favoriteRecipes.includes(r.id))`<br>Ưu tiên 2 *(nếu ưu tiên 1 rỗng)*: lấy top 3 món có `basePrice` cao nhất trong `ownedRecipes`. |
| **`MEDICAL_VIP`** *(Khách Bệnh Lý)* | **Lọc cứng:** `ownedRecipes.filter(r => r.medicalTags.includes(C.condition))`<br>*(Vì mở Chứng chỉ luôn tặng sẵn 2 món mang `C.condition`, tập này **luôn có ≥ 2 món**, không bao giờ rỗng!)* |

### 2. Tính Trọng Số Chọn Món Trong `candidateRecipes`
Mỗi món `r` trong `candidateRecipes` được gán trọng số `W(r)` để tạo cảm giác khách có cá tính riêng:

$$W(r) = 100 + B_{\text{favorite}} + B_{\text{weather}} + B_{\text{dailyNews}} + B_{\text{fridge}} - P_{\text{recent}}$$

Trong đó:
* **`B_favorite = +60`:** Nếu `r.id` nằm trong danh sách **Món tủ** của vị khách `C`.
* **`B_weather = +30`:** Nếu món hợp thời tiết trên `Trang chủ` (VD: trời `28°C` nắng nóng ưu tiên món *Mát lành*; trời lạnh ưu tiên *Cháo / Hầm / Gừng*).
* **`B_dailyNews = +45`:** Nếu món chứa nguyên liệu `bonus_ingredient` của **Bản tin Dinh dưỡng Hôm nay** (giúp người chơi tận dụng Buff `+30% Tip Cá`).
* **`B_fridge = +25`:** Nếu trong `Tủ lạnh của tôi` đang có sẵn đủ gram nguyên liệu chính của món `r` (tạo sự thuận tiện nhưng vẫn giữ xác suất gọi món thiếu đồ để kích thích người chơi chơi `Mèo Qua Đường` đi chợ!).
* **`P_recent = -70`:** Nếu 2 lượt khách gần nhất vừa gọi đúng món `r` (chống lặp nhàm chán).

> **Kết quả:** Hệ thống chọn ngẫu nhiên theo tỷ lệ trọng số `W(r)` $\rightarrow$ ra món ăn `R` hiển thị trong Bong bóng gọi món của khách!

---

## Bước C: Sinh Yêu Cầu Chế Biến (Cắt Gram & Ướp Vùng Xanh)

Khi người chơi bấm `Vào chế biến` món `R` cho khách `C`:

1. **Yêu cầu Bước 1 — Thớt Cắt (1–2 nguyên liệu chính):**
   * Lấy khối lượng chuẩn của công thức: `targetGrams` (VD: `200g`).
   * Dung sai (`tolerance`) tùy tầng khách + Kỹ năng *Bàn Tay Vàng*:
     * `REGULAR`: `±15%` (VD: `170g – 230g` là Đạt, `185g – 215g` là Hoàn Hảo).
     * `CULINARY_VIP`: `±12%`.
     * `MEDICAL_VIP`: `±10%` (khẩu phần chuẩn dinh dưỡng y tế, nhưng hiển thị vạch xanh rõ ràng trên thước đo).
   * Kỹ năng *Bàn Tay Vàng (Lv 1–5)* cộng thêm `+2%` đến `+10%` độ rộng vùng tâm.

2. **Yêu cầu Bước 2 — Nồi Ướp (Khẩu vị Vùng Xanh):**
   * Mỗi công thức `R` có bộ vị chuẩn `{ salty, sweet, sour, spicy }` (thang `0–100`).
   * Vị khách `C` điều chỉnh nhẹ theo khẩu vị cá nhân (hoặc đặc trưng bệnh lý):
     * VD: `man_senior_tra` (*Đái tháo đường*) $\rightarrow$ Vùng Xanh `sweet` luôn nằm ở mức thấp **`5–20`** (ít đường); `woman_senior_mai` (*Cao huyết áp*) $\rightarrow$ Vùng Xanh `salty` nằm ở **`10–25`** (ít muối).
   * **Lưu ý UX Cozy:** Trên màn hình Nồi Ướp, **Vùng Xanh luôn được tô sáng trực tiếp trên thanh vị**, người chơi chỉ cần bấm `+ / -` các hũ gia vị sao cho kim rơi vào vùng xanh — không bao giờ bắt người chơi tự đoán mò!
