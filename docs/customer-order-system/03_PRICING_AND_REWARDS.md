# 03. Công Thức Định Giá Món Ăn, Hệ Số Khách Bệnh Lý & Phần Thưởng

Tài liệu này quy định bảng giá bán và công thức thưởng `Cá` / `Chuông` / `EXP`, đảm bảo **mở khóa Kỹ năng Bệnh lý mang lại biên lợi nhuận cao rõ rệt** so với phục vụ khách thường.

---

## 1. Công Thức Tính Tiền Bán Món (`FinalCá`)

$$\text{FinalCá} = \text{round}\Big(\text{BasePrice}(R) \times M_{\text{tier}}(C) \times M_{\text{star}}(R) \times M_{\text{eval}} \times (1 + B_{\text{total}})\Big)$$

### Giải thích từng tham số:
1. **`BasePrice(R)` — Giá gốc món ăn:**
   - **Món phổ thông (`1★–3★` mua bằng Cá):** `30 – 55 Cá` (VD: *Canh Rau Củ*: `35 Cá`, *Thịt Kho*: `45 Cá`, *Cá Hấp Gừng*: `50 Cá`).
   - **Món đặc sản (`4★–5★` Gacha / Bond VIP):** `65 – 95 Cá` (VD: *Tôm Hấp Bia*: `70 Cá`, *Cá Hồi Sốt Cam*: `85 Cá`).
   - **Món Đặc Trị Bệnh Lý (`medicalTag`):** **`75 – 110 Cá`** *(giá gốc bản thân món đặc trị đã cao hơn món phổ thông do đòi hỏi nguyên liệu tươi & kiến thức chế biến chuẩn)*.
2. **`M_tier(C)` — Hệ số theo Tầng Khách Hàng:**
   - `REGULAR` (Khách Thường): **`1.0x`**
   - `CULINARY_VIP` (Khách VIP Ẩm thực): **`1.8x – 2.5x`**
   - `MEDICAL_VIP` (Khách Bệnh Lý): **`2.5x – 3.5x`** *(cao nhất game)*
3. **`M_star(R)` — Hệ số Sao Thông Thạo công thức (`1★–5★`):**
   - `1★`: `1.00x` • `2★`: `1.15x` • `3★`: `1.30x` • `4★`: `1.50x` • `5★`: `1.75x`
4. **`M_eval` — Hệ số Đánh giá 3 Tầng (Cắt & Ướp):**
   - **💖 Hoàn Hảo (`PERFECT`):** **`1.50x`** (`100%` tiền gốc + `+50% Tip Cá`)
   - **🟢 Đạt Chuẩn (`GOOD`):** **`1.00x`** (`100%` tiền gốc, `0 Tip`)
   - **🚨 Chưa Đạt (`FAIL`):** **`0.00x`** (`0 Cá`, trừ 1 tim kiên nhẫn)
5. **`B_total` — Tổng % Buff cộng dồn (Additive):**
   - Buff Tin tức Hàng ngày (`bonus_ingredient`): `+30%`
   - Buff Thời tiết / Kỹ năng *Bậc Thầy Món Mát*: `+15%` đến `+30%`
   - Buff *Cửa hàng Bếp* (Own-for-Passive-Bonus, VD: `Tạp dề Hoàng Gia`): `+5%` đến `+25%`
   - Buff *Chúc Phúc của Mèo* (từ VIP): `+20%` đến `+30%`

---

## 2. Bảng So Sánh Doanh Thu Thực Tế (Ví dụ tính ở món `1★`, chưa tính Buff ngoài)

| Tình huống phục vụ | Món khách gọi | Giá gốc (`BasePrice`) | Hệ số Khách (`M_tier`) | Đạt Chuẩn (`1.0x`) | Hoàn Hảo (`1.5x`) | Lãi ròng ước tính *(sau trừ vốn nguyên liệu ~15–30 Cá/phần)* |
| :--- | :--- | :-: | :-: | :-: | :-: | :--- |
| **Khách Thường** (`kitten`) | Canh Rau Củ | `35 Cá` | `1.0x` | **`35 Cá`** | **`53 Cá`** | `~20 – 38 Cá` (nhẹ nhàng, quay vòng nhanh) |
| **Khách Thường** (`brother`) | Mực Xào Nấm | `55 Cá` | `1.0x` | **`55 Cá`** | **`83 Cá`** | `~35 – 63 Cá` |
| **VIP Ẩm thực** (`woman_adult_la`) | Cá Hồi Sốt Cam (`4★`) | `85 Cá` | `2.0x` | **`170 Cá`** | **`255 Cá`** | `~140 – 225 Cá` + `20%` rơi `1 Chuông` |
| **VIP Ẩm thực** (`father`) | Bò Hầm Rượu Vang (`5★`) | `95 Cá` | `2.5x` | **`238 Cá`** | **`356 Cá`** | `~205 – 325 Cá` + `25%` rơi `1 Chuông` |
| **Khách Bệnh Lý** (`grandpa` — Ho) | Lê Chưng Đường Phèn | `75 Cá` | **`2.5x`** | **`188 Cá`** | **`281 Cá`** | `~165 – 260 Cá` + `30%` rơi `1 Chuông` + **`2x EXP`** |
| **Khách Bệnh Lý** (`man_senior_tra` — Tiểu đường) | Cá Hấp Gừng Gạo Lứt | `100 Cá` | **`3.5x`** | **`350 Cá`** | **`525 Cá`** | **`~320 – 495 Cá`** + `40%` rơi `1–2 Chuông` + **`2x EXP`** |

> **Ý nghĩa Cân bằng Kinh tế:**
> * Đầu game (chưa mở Kỹ năng Bệnh lý), người chơi kiếm `35–80 Cá/món` đủ đi chợ mua sỉ (`50–150 Cá/lô 500g–1kg`), mua thêm khách thường và trang trí cơ bản.
> * Giai đoạn giữa & cuối game, chi phí nâng Kỹ năng Đầu bếp (`500 – 2,000 Cá`), quay Gacha (`1,350 Cá / 10 lượt`) và đồ bếp cao cấp tăng mạnh $\rightarrow$ **Mở khóa Chứng chỉ Bệnh lý** trở thành bước nhảy vọt doanh thu (gấp `4x–6x` khách thường!), khiến Tab Bác Sĩ Mèo cực kỳ đáng chơi!

---

## 3. Bảng Thưởng Phụ (`Chuông`, `EXP Mèo`, `Bond`)

| Tầng Khách | Đánh giá `Đạt Chuẩn` | Đánh giá `Hoàn Hảo` |
| :--- | :--- | :--- |
| **`REGULAR`** | `+10 EXP Mèo`, `+10 Bond` | `+20 EXP Mèo`, `+20 Bond` |
| **`CULINARY_VIP`** | `+15 EXP Mèo`, `+15 Bond` | `+30 EXP Mèo`, `+30 Bond`, `20%–25%` rơi `1 Chuông`, kích hoạt **Chúc Phúc Mèo** |
| **`MEDICAL_VIP`** | `+20 EXP Mèo`, `+20 Bond` | **`+40 EXP Mèo`**, `+35 Bond`, **`30%–40%` rơi `1–2 Chuông`**, **`15%` rơi `1 Vé Bí Kíp`** |

---

## 4. Tương Tác Với Voucher Khung Giờ Vàng
* **Voucher Chợ Sáng (`-15%` đến `-25%` giá mua sỉ nguyên liệu)** giúp giảm vốn đầu vào khi mua nguyên liệu nấu cho Khách Bệnh Lý (VD: cá hồi, nấm, lê, thịt nạc) $\rightarrow$ biên lợi nhuận trên mỗi đơn Khách Bệnh Lý càng cao hơn.
* **Không giảm giá bán cho khách:** Voucher chỉ giảm chi phí *người chơi bỏ ra mua hàng*, không làm giảm số `Cá` khách trả.
