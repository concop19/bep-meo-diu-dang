# Kế hoạch Tổng thể Game: Bếp Mèo Dịu Dàng (Cozy Cat Kitchen & Diner)

> **Định hướng cốt lõi (100% Game, không còn App Tiện ích):** Loại bỏ hoàn toàn khái niệm *Thành viên gia đình / Lập thực đơn gia đình (`Hôm nay`, `bố`, `Mqny Le`, `bé an`, BMI, tiền chợ)*. Toàn bộ giao diện xoay quanh **Quầy Bếp Phục Vụ Thực Khách**: Khách hàng có sẵn + mua/mở khóa thêm Khách mới & Khách VIP $\rightarrow$ Mua sỉ nguyên liệu vào Tủ lạnh (gram) $\rightarrow$ Cắt trên thớt $\rightarrow$ Ướp gia vị $\rightarrow$ Phục vụ & Nhận `Cá`/`Chuông` $\rightarrow$ Mua Công thức / Gacha / Trang trí / Tiến hóa Mèo. Phần **Bệnh lý** nằm riêng ở **Tab Bác Sĩ Mèo** (thi Chứng chỉ 30 câu để mở khóa nhóm Khách VIP Bệnh lý).

---

## 1. Tầm nhìn & Vòng lặp Cốt lõi (Core Gameplay Loop)

```
[1. HÀNH TRÌNH ĐI CHỢ (Mèo Đầu Bếp Qua Đường) & MUA SỈ]
   (Mèo vượt đường/cầu/sông 3D Crossy Road tới Chợ, nhặt Cá & phiếu giảm giá ->
    Mua sỉ 500g, 1kg... bằng Cá -> lưu số gram vào Tủ lạnh)
          │
          ▼
[2. ĐÓN THỰC KHÁCH TẠI QUẦY]
   (Khách có sẵn / Khách mua thêm / Khách VIP tự gọi món & yêu cầu Khẩu vị)
          │
          ▼
[3. CẮT NGUYÊN LIỆU TRÊN THỚT (Slicing)]
   (Cắt 1–2 nguyên liệu chính từ khối lớn sao cho đạt đúng khoảng gram: VD 200g ± 20g;
    phần dư tự động cất lại vào Tủ lạnh)
          │
          ▼
[4. ƯỚP GIA VỊ & NẤU TẠI NỒI (Seasoning)]
   (Gia giảm tỷ lệ Muối, Đường, Nước mắm, Chanh/Me, Tiêu... để khớp thanh Khẩu vị của khách)
          │
          ▼
[5. PHỤC VỤ & NHẬN THƯỞNG 3 TẦNG]
   (Nhận Cá + Chuông + Tim Thân Thiết + EXP Mèo + Vé Quay Bí Kíp)
          │
          ▼
[6. NÂNG CẤP & MỞ KHÓA]
   • Mua / Mở khóa thêm Khách hàng mới & Khách VIP
   • Mua / Quay Gacha Công thức mới & Nâng sao (1★–5★)
   • Mua Đồ dùng bếp & Nội thất trang trí (tăng Độ Ấm Cúng)
   • Cho Mèo ăn Cá / Đồ lẻ để Tiến hóa & Nâng Kỹ năng Đầu bếp
          │
          └──────► Quay lại [1] với Thực khách hiếm & Đơn hàng giá trị cao hơn
```

### Quy tắc Hành trình Đi Chợ (`Mèo đầu bếp qua đường.html`)

* **Gameplay thực tế:** Sử dụng trực tiếp mini-game 3D **Ghibli Crossy Road** (`Mèo đầu bếp qua đường.html` — Babylon.js + D-pad ▲ ◀ ▼ ▶) làm chặng đường từ **Nhà (Gian Bếp)** tới **Chợ Mua Sỉ**.
* **Mục tiêu chặng đường (Cozy Distance):** Thay vì chạy vô tận, Mèo chỉ cần vượt qua **15–25 hàng** (đường xe, cầu/sông, đồng cỏ) là tới cổng Chợ.
* **Thưởng trên đường:** Nhặt `Cá` rơi trên cầu/đường và **Phiếu Giảm Giá Chợ (-10% đến -20% giá mua sỉ)** trong lượt đi chợ đó.
* **Chống ức chế (Cozy Fallback):** Nếu lỡ va xe/rơi sông, không mất tiền đang có; người chơi có thể **Chơi lại ngay** hoặc chọn **Đi thẳng tới Chợ** (không nhận thưởng dọc đường). Đạt **Mèo Đầu Bếp Cấp 2** mở thêm tùy chọn *Đi nhanh tới Chợ* khi đang vội.

### Quy tắc Kho Tủ Lạnh (`Tủ lạnh của tôi` theo Gram) & Nâng Cấp Dung Tích

* **Mua sỉ – Dùng dần:** Mua nguyên liệu theo lô lớn (`500g`, `1,000g`), dùng bao nhiêu cắt bấy nhiêu, phần còn lại tự động giữ nguyên số gram trong `Tủ lạnh của tôi`.
* **Nâng cấp Tủ Lạnh tăng Dung Tích Lưu Trữ (mua tại `Cửa hàng Bếp`):**
  * **Cấp 1 — Tủ Lạnh Kem Cơ Bản (Khởi đầu):** Dung tích **`3,000g` (`3 kg`)**.
  * **Cấp 2 — Tủ Lạnh Gỗ Sồi (`400 Cá`):** Dung tích **`6,000g` (`6 kg`)**.
  * **Cấp 3 — Tủ Lạnh Trắng Cổ Điển (`900 Cá`):** Dung tích **`10,000g` (`10 kg`)**.
  * **Cấp 4 — Tủ Lạnh Xanh Bơ (`15 Chuông`):** Dung tích **`16,000g` (`16 kg`)** + `+5% Cá` món dùng đồ tủ lạnh + Mở khóa VIP *Quý Cô Lá Xanh*.
  * **Cấp 5 — Tủ Lạnh Hai Cánh Hoàng Gia (`30 Chuông`):** Dung tích **`25,000g` (`25 kg`)** + tăng `Độ Ấm Cúng`.
  * *Quy tắc hiển thị & chống kẹt:* Thanh dung tích (`Đang dùng / Tối đa`, VD `2,400g / 3,000g`) hiển thị ở `Tủ lạnh` và `Chợ Mua Sỉ` (chặn mua vượt sức chứa và gợi ý nâng cấp tủ). Quà tặng nguyên liệu từ Bond Lv 5 / Chuỗi 7 ngày vẫn được nhận vượt tạm (`overflow`) để không bị mất quà. Dung tích tính theo tủ cấp cao nhất bạn sở hữu, còn màu/skin tủ trên `Trang chủ` được chọn tự do.
* **Xử lý phần lẻ (Leftover Scraps):** Mua thêm cùng loại sẽ **tự động cộng dồn** (VD: `45g + 1,000g = 1,045g`). Có nút **"Cho Mèo ăn phần lẻ"** (với phần dư `< 50g`) để chuyển thành **EXP Mèo**.
* **Chống kẹt game (Anti-Soft-Lock):** Có **2 nguyên liệu vườn nhà miễn phí** (rau cải, trứng) luôn sẵn có; nếu ví về `0 Cá` và tủ trống, Mèo được **ứng trước `100 Cá`** + `Hũ tiền Tip` tích lũy **`+6 Cá/giờ`** (tối đa 8h = `48 Cá`).

---

## 2. Hệ thống Thực khách (Có sẵn & Mua/Mở khóa thêm)

### 2.1. Phân loại Thực khách

1. **Khách Hàng Có Sẵn (Starter Customers):**
   - Người chơi bắt đầu game với **3–5 vị khách cơ bản** (VD: *Mèo Mướp*, *Mèo Tam Thể*, *Cụ Mèo Kính Lão*).
   - **Yêu cầu:** Gọi các món cơ bản trong thực đơn kèm 1–2 tag khẩu vị (*Ngọt thịt*, *Chua thanh*, *Đậm đà*, *Cay nhẹ*).
2. **Khách Hàng Mua / Mở Khóa Thêm (Unlockable Regulars):**
   - Trong `Sổ Thực Khách`, người chơi có thể **mua hoặc mở khóa thêm nhiều khách hàng mới** bằng `Cá` / `Chuông` hoặc khi đạt mốc **Số Công thức sở hữu** / **Độ Ấm Cúng Bếp**.
   - Khách mới có đơn hàng giá trị `Cá` cao hơn và mang theo câu chuyện riêng.
3. **Khách VIP & Khách Đặc Biệt (VIP / Special Customers):**
   - **VIP Bếp & Trang trí:** Mở khóa khi đạt mốc **Độ Ấm Cúng**, sở hữu **Nội thất/Dụng cụ cao cấp** (`Bộ Nồi Gang Cam`, `Tủ Lạnh Xanh Bơ`, `Tạp dề Hoàng Gia`), hoặc sưu tầm đủ búp bê từ **Máy Quay Bí Kíp (Gacha)**.
   - **VIP Bệnh Lý (Mở khóa qua Chứng chỉ Bác Sĩ Mèo):**
     - Chỉ xuất hiện sau khi người chơi vượt qua **Bài Test Chứng chỉ (~30 câu chia 3 chặng 10 câu)** của bệnh đó tại **Tab Bác Sĩ Mèo**.
     - **Không làm rối gameplay nấu ăn:** Khi tới quầy, vị khách này **đã tự gọi thẳng món ăn phù hợp với bệnh của họ** (VD: khách bị ho tự gọi *Lê chưng đường phèn*; khách tiểu đường tự gọi *Cá hấp gừng*). Người chơi chỉ cần kiểm tra Tủ lạnh, cắt & ướp bình thường như khách thường.
     - Ngay khi nhận Chứng chỉ, hệ thống tặng sẵn **1–2 công thức cơ bản** của nhóm bệnh đó để tránh kẹt đơn.
   - **Giá trị:** Tiền tip gấp **3x–5x** khách thường, có tỷ lệ rơi `Chuông` và mở khóa **Công thức Bí truyền**.

### 2.2. Chống Loãng Pool Khách (Anti-Pool Dilution)

1. **Ghế VIP Dành Riêng (Dedicated VIP Slot):** Trong 2–4 ghế tại quầy, luôn dành **1 ghế cố định** cho Khách VIP; các ghế còn lại cho khách thường.
2. **Bảng Thu hút tại Quầy (Counter Lure):** Đặt bảng chủ đề (VD: *"Hôm nay có Hải sản tươi"*, *"Món Đặc sản"*) để roll 35% ra đúng nhóm VIP chủ đề trước khi roll khách thường.
3. **VIP Pity:** Mỗi lượt khách thường đến quầy mà không có VIP sẽ tăng nhẹ xác suất VIP cho lượt kế tiếp.

### 2.3. Kiên Nhẫn Cozy & Đánh giá 3 Tầng

* **Kiên nhẫn Cozy (Không đếm ngược theo giây):** Khách ngồi chờ **không bị trừ thời gian thực** để người chơi thoải mái cắt nguyên liệu và ướp gia vị. Kiên nhẫn tính theo **2 lần cảnh báo (2-Strike Mood Meter)**: Sai lần 1 $\rightarrow$ Mèo nhắc nhẹ để chỉnh lại; Sai lần 2 $\rightarrow$ khách lịch sự rời quầy.
* **3 Mức Đánh giá:**
  1. **💖 Hoàn Hảo (Pink):** Cắt đúng khoảng gram + Ướp khớp thanh Khẩu vị $\rightarrow$ **`100% Cá gốc` + `+50% Tip Cá` + `2x Điểm Thân Thiết`** + tỷ lệ rơi `Chuông` / `Vé Bí Kíp`. Với VIP kích hoạt **Chúc Phúc của Mèo** (`+20% Cá` trong 3 lượt tới).
  2. **🟢 Đạt Chuẩn (Green):** Đúng món, gram hơi lệch nhẹ hoặc vị chưa khớp hoàn toàn $\rightarrow$ **`100% Cá gốc` + `1x Điểm Thân Thiết`** (`0 Tip`).
  3. **🚨 Chưa Đạt (Red):** Sai món, cắt lệch quá xa hoặc ướp quá mặn/ngọt $\rightarrow$ **`0 Cá`** + `-1 Điểm Kiên Nhẫn`.

### 2.4. Độ Thân Thiết (Bond Lv 1–5)

- **Lv 1–2:** Mở khóa tiểu sử và gợi ý khẩu vị ưa thích trong **Sổ Thực Khách**.
- **Lv 3:** Tặng **1 Công thức món ăn đặc trưng** của vị khách đó.
- **Lv 5 (Tri kỷ):** Khách ghé tặng **Gói nguyên liệu miễn phí** (tự cộng gram vào tủ lạnh) + **Huy hiệu trang trí**.

---

## 3. Cơ chế Nấu Ăn (Cắt & Ướp), Công thức & Gacha

### 3.1. Quy trình Nấu Ăn 2 Bước (Ít UI – Giàu Tương Tác)

Toàn bộ game dùng chung **2 màn hình chế biến chuẩn** cho cả 400 nguyên liệu:

1. **Bước 1 — Màn hình Thớt (Cắt đúng tỷ lệ Gram):**
   - Áp dụng cho **1–2 nguyên liệu chính** của món (thịt, cá, củ quả lớn).
   - Kéo vạch dao trên khối nguyên liệu SVG để cắt ra phần trọng lượng mục tiêu (VD: `200g ± 20g` từ khối `1,000g`).
   - Cắt trúng vùng tâm (`190g–210g`) được cộng điểm **Hoàn Hảo**; phần dư (`800g`) tự động trả về `Tủ lạnh của tôi`.
2. **Bước 2 — Màn hình Nồi Rắc Gia Vị (Hold & Tap trên Vector 7 Vị):**
   - Nguyên liệu vừa cắt ở Bước 1 tự đóng góp sẵn **~65% vị nền** (bao gồm 100% vị tự nhiên `bitter` Đắng & `astringent` Chát).
   - Màn hình hiển thị tối đa **3–4 thanh vị quan trọng nhất** của món (scale `0.00–0.50` thành `0–100%`) kèm **Vùng Xanh** của khách.
   - Bỏ nút `-`; dùng **5 Hũ Gia Vị** (`Muối`, `Đường`, `Chanh/Me`, `Ớt/Tiêu`, và `Nước mắm` tăng kép `umami + salty`): **Nhấn giữ (Hold)** để nghiêng hũ rót liên tục, **Chạm nhanh (Tap)** để rắc 1 nhúm nhỏ tinh chỉnh, kèm **1 Gáo Nước Lọc** (làm loãng `× 0.85` để cứu món nếu lỡ quá tay).
   - *(Tùy chọn 3★ Mastery)*: Đạt **3★ Thông thạo** cho phép bật **Cắt & Ướp Tự Động**.

### 3.2. Ba con đường Mở khóa Công thức & Nâng Sao (1★–5★)

1. **Mua trực tiếp (`Sổ Tay Công Thức`):** Dùng `Cá` (`200–800 Cá`) để mua món cơ bản.
2. **Quay Gacha (`Máy Quay Bí Kíp`):** Quay ra công thức **3★–5★** (Đặc sản / Món Hoàng Gia).
3. **Thưởng Thân Thiết / Chứng chỉ:** Đạt Bond Lv 3 với VIP hoặc nhận Chứng chỉ Bác Sĩ Mèo.

**Nâng cấp Sao Thông Thạo (`10 / 20 / 40 / 80` Mảnh mỗi cấp):**

- **1★–2★:** Tăng `+10%` đến `+25%` `Cá` khi bán món.
- **3★:** Mở khóa **Nấu Tự Động (Cắt & Ướp nhanh)** cho món đó.
- **4★–5★:** Viền thẻ mạ vàng, tăng tỷ lệ ra **Hoàn Hảo** và mở biến thể cao cấp.

### 3.3. Thông số Gacha, Pity & Đổi Mảnh

| Hạng mục                         | Thông số chi tiết                                                                                                                                                                           |
| :--------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Giá quay**                | • **Hộp Thường:** `150 Cá`/lượt (`1,350 Cá` / 10 lượt)• **Máy Quay Bí Kíp Cao Cấp:** `5 Chuông` hoặc `1 Vé Bí Kíp`/lượt (`45 Chuông` / 10 lượt) |
| **Tỷ lệ cơ bản**         | **3★:** `75%` • **4★ (Đặc sản):** `20%` • **5★ (Bí truyền):** `5%`                                                                                           |
| **Bảo hiểm (Pity)**        | Chắc chắn ra **4★+** mỗi **10 lượt** • Chắc chắn ra **5★** mỗi **30 lượt** (bảo lưu vĩnh viễn)                                                        |
| **Quay trùng**              | Trùng **3★ / 4★ / 5★** $\rightarrow$ **`10 / 20 / 40` Mảnh** + **`2–5 Gia Vị Vạn Năng`** (5★ đổi 100% thành Gia Vị Vạn Năng)                           |
| **Đổi Gia Vị Vạn Năng** | `30 Gia Vị` = đổi 1 món **4★** còn thiếu • `60 Gia Vị` = đổi 1 món **5★** còn thiếu                                                                             |

---

## 4. Kinh tế (`Cá` & `Chuông`), Tiến hóa Mèo & Trang trí Nhà

### 4.1. Trạng thái Khởi đầu

- **Tài sản khởi đầu:** `300 Cá`, `5 Chuông`, `1 Vé Bí Kíp`, kèm sẵn **`500g Cá` + `500g Rau củ`** trong tủ lạnh.
- **3 Công thức Khởi đầu miễn phí:** *Cá Hấp Gừng*, *Canh Rau Củ Thanh Mát*, *Thịt Kho Gia Đình*.

### 4.2. Cân bằng Nguồn Kiếm (Faucets) & Nguồn Tiêu (Sinks)

| Tiền tệ                           | Nguồn kiếm (Faucets)                                                                                                                                                                                                                                            | Nguồn tiêu (Sinks)                                                                                                                                                                                                                                                                                                                                           |
| :---------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Cá** *(Tiền mềm)*      | • Phục vụ khách (`+25–80 cá`/món, `+50% Tip` nếu Hoàn Hảo)• **Đọc Bản tin Hàng ngày (`+20 cá`) + Mini-Quiz (`+20 cá`)**• **Buff Món Theo Tin Tức 24h (`+30% Tip Cá`)**• Hũ tiền Tip (`+6 cá/giờ`, tối đa 8h) | • **Đi chợ mua sỉ nguyên liệu** (`50–200 cá`/lô 500g–1kg)• **Mua/Mở khóa Khách hàng mới**• Mua công thức cơ bản (`200–800 cá`)• Mua `Tạp dề & Mũ` (`300–450 cá`), `Đồ dùng bếp` (`600–1,200 cá`)• Cho Mèo ăn (`50 cá`/lần) & Nâng Kỹ năng• Quay Gacha Hộp Thường (`150 cá`/lượt) |
| **Chuông** *(Tiền hiếm)* | • **Chuỗi Điểm Danh 7 Ngày** (`+5 Chuông` + `1 Vé Cao Cấp` ở ngày 7)• Rơi từ **Khách VIP Hoàn Hảo**• Hoàn thành **Chứng chỉ Bệnh lý** (`+10 chuông`) & Nhiệm vụ tuần                                           | • Đồ cao cấp (`Tủ Lạnh Xanh Bơ: 15`, `Tạp dề Hoàng Gia: 25`)• Mở Ghế thứ 4 tại Quầy (`20 chuông`) & Khách VIP đặc biệt• Quay Gacha Bí Kíp (`5 chuông`/lượt)• Đổi lại (Reroll) Kỹ năng Mèo                                                                                                                            |

### 4.3. Tiến hóa Mèo, Số Ghế Quầy & Kỹ năng Đầu bếp

* **3 Cấp Tiến hóa Mèo & Số Ghế Quầy:**
  * **Cấp 1 — Mèo Phụ Bếp (Lv 1–5 | `50–150 EXP/cấp`):** Quầy có **2 ghế** (1 Khách thường + 1 Ghế VIP), mở 1 ô Kỹ năng.
  * **Cấp 2 — Mèo Đầu Bếp (Lv 6–15 | `200–500 EXP/cấp`):** Mở **Ghế thứ 3**, mở ô Kỹ năng thứ 2, `+15%` tốc độ & `+10% Cá` toàn bộ món.
  * **Cấp 3 — Mèo Bếp Trưởng (Lv 16+ | mốc tích lũy `5,000 EXP`):** Mở **Kỹ năng Hợp lực** (nhân đôi hiệu ứng kỹ năng phụ) và trang phục Bếp Trưởng. *(Ghế thứ 4 mở bằng `20 Chuông` hoặc Lv 16).*
* **Quy đổi EXP:** Phục vụ 1 món = `+10 EXP` (`+20 EXP` nếu Hoàn Hảo); cho Mèo ăn `10 Cá = +5 EXP` (hoặc ăn phần nguyên liệu lẻ `<50g`).
* **4 Nhánh Kỹ năng Đầu bếp (Lv 1–5, giá `100 / 250 / 500 / 1,000 / 2,000 Cá`):**
  1. *Bậc Thầy Món Mát:* `+15%` đến `+30% Cá` khi phục vụ món hợp thời tiết.
  2. *Phù Thủy Tủ Lạnh:* `+15% Cá` khi dùng nguyên liệu có sẵn trong tủ lạnh.
  3. *Bàn Tay Vàng (Cắt Chuẩn):* Nới rộng vùng tâm khi cắt trên thớt, giảm hao hụt nguyên liệu.
  4. *Bậc Thầy Gia Vị:* Mở rộng vùng xanh (Sweet Spot) khi ướp gia vị, tăng thưởng Tip.

### 4.4. Trang trí Nhà & Bếp (`Cửa hàng Bếp`)

Áp dụng quy tắc **"Sở hữu = Nhận Buff vĩnh viễn" (Own-for-Passive-Bonus)**: Mua `Tạp dề & Mũ`, `Đồ dùng bếp`, `Nội thất` là nhận ngay chỉ số cộng dồn (tăng **Độ Ấm Cúng**, tăng `% Tip Cá`), còn bày trí trên `Trang chủ` hoàn toàn tự do theo gu thẩm mỹ.

---

## 5. Rà soát & Chuyển đổi UI từ App Tiện ích sang 100% Game

### 5.1. Bản đồ 5 Tab Bottom Nav (Thuần Game)

1. **`Trang chủ` (Gian Bếp & Quầy Phục Vụ):** Chứa Quầy 2–4 ghế, Hũ Tip, Bảng Lure VIP, Banner Bản tin ngày; chạm Mèo/Kệ sách/Tủ lạnh/Cửa hàng để mở các màn hình chức năng. Bấm `Đi Chợ` sẽ chạy **`Mèo đầu bếp qua đường.html`** rồi vào `Chợ Mua Sỉ`.
2. **`Đơn Hàng` *(sửa từ `Hôm nay`)*:** Carousel các **Khách hàng đang ngồi quầy** + danh sách món khách gọi + nút `Cắt & Nấu` (bỏ hoàn toàn `bố / Mqny Le / bé an`, `~339k`, `950 kcal`).
3. **`Thực Khách` *(sửa từ `Hồ sơ`)*:** `Sổ Thực Khách` (xem khách có sẵn, **mua/mở khóa khách mới**, xem Bond `Lv 1–5`, khẩu vị ưa thích) + tab chuyển sang `Đầu Bếp Mèo` (Tiến hóa, Kỹ năng, Đổi ngoại hình).
4. **`Bác Sĩ Mèo` *(hoặc nằm trong `Lịch sử` / `Trang chủ`)*:** Tab độc lập chứa Giới thiệu bệnh lý + Mini-game + **Bài Test Chứng chỉ 30 câu (3 chặng)** để mở khóa VIP Bệnh lý.
5. **`Lịch sử` & `Cài đặt`:** `Nhật ký Quầy` (lịch sử phục vụ, đánh giá, `Cá`/`Chuông` kiếm được) và cài đặt âm thanh / thông báo `WorkManager`.

### 5.2. Danh sách các Màn hình Cũ trong `UI_SCREENS.md` cần Edit lại

| Màn hình cũ trong `UI_SCREENS.md` | Trạng thái                 | Hướng Edit sang Game                                                                                                                                                                                                          |
| :------------------------------------- | :--------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Bữa hôm nay`                      | **Cần Edit mạnh**    | Bỏ `bố, Mqny Le, bé an`, bỏ `~339k / 950 kcal / Tổng hợp nguyên liệu`. Đổi thành **Quầy Đơn Hàng Khách** (carousel khách đang chờ + món gọi + nút nấu).                                        |
| `Hồ sơ Gia đình`                 | **Cần Edit mạnh**    | Bỏ `Cân nặng, Chiều cao, BMI, Nữ, Ăn mặn`. Đổi thành **Sổ Thực Khách** (lướt chọn khách có sẵn, nút `+ Mua khách mới`, hiển thị Khẩu vị & Bond Lv 1–5).                                    |
| `Chi tiết Hồ sơ`                  | **Cần Edit mạnh**    | Giữ Mèo đứng bục gỗ + `Đổi ngoại hình`; đổi 5 nút bên phải (`Chỉ số cơ thể, Bệnh nền...`) thành: **Tiến hóa Mèo, Kỹ năng Đầu bếp, Sổ Công Thức, Chứng chỉ Bác Sĩ, Thành tựu**. |
| `My fridge` & `Fruits Drawer`      | **Edit nhẹ**          | Hiển thị **số gram tồn kho** (`800g`) trên từng ngăn/item, thêm nút vào **Chợ Mua Sỉ**.                                                                                                               |
| `Pick ingredients`                   | **Edit nhẹ**          | Chuyển thành **Chợ Mua Sỉ Nguyên Liệu** (mua `500g / 1kg` bằng `Cá`).                                                                                                                                         |
| `Good picks for today`               | **Edit nhẹ**          | Bỏ `~103k/serving`, `99% match` kiểu utility; thay bằng `Giá bán Cá`, `Số sao 1★–5★`, `Khớp khẩu vị khách`, nút **`Vào Thớt Cắt & Nấu`**.                                                  |
| `Góc kiến thức` (Chặng 2/4 BMI)  | **Loại bỏ / Chỉnh** | Bỏ bảng tính `BMI / Kcal cá nhân` của người dùng; giữ phần kiến thức bệnh lý + thêm **Bài Test 30 câu** lấy Chứng chỉ.                                                                             |

### 5.3. Các Màn hình Mới & Tích hợp Cần Thiết kế

1. **`Mèo đầu bếp qua đường.html` (Tích hợp sẵn — Hành trình Nhà $\rightarrow$ Chợ):** Chỉnh đích đến tại hàng `15–25`, thêm vật phẩm `Cá` / `Phiếu giảm giá` trên đường và nút chuyển thẳng sang `Chợ Mua Sỉ` khi qua cầu thành công.
2. `Chợ Nguyên Liệu (Mua sỉ theo gram/kg)` (mở sau khi Mèo đi qua cầu tới Chợ).
3. `Màn hình Thớt (Cắt tỷ lệ Gram)` — dùng chung cho 400 nguyên liệu.
4. `Màn hình Nồi/Bát (Ướp gia vị & Nấu)` — dùng chung cho mọi món.
5. `Sổ Tay Công Thức & Máy Quay Bí Kíp (Gacha)`.
6. `Bản tin Hàng ngày + Mini-Quiz (Chuỗi 7 ngày)`.
7. `Bài Test Chứng chỉ Bệnh lý (30 câu chia 3 chặng)`.
8. `Nhật ký Quầy (`Lịch sử`)` & `Cài đặt`.

---

## 6. Kiến trúc Kỹ thuật (`400 SVG + JSON + localStorage` & `Android Native + GitHub Actions`)

### 6.1. Dữ liệu Nguyên liệu & Save Game

1. **File JSON tĩnh (`ingredients.json` trong source code):** Lưu ~400 nguyên liệu (`id`, `name`, `category`, `taste_tags`, `base_price`, `svg_path`/`svg_markup`). **Không** lưu 400 SVG vào `localStorage` để tránh tràn giới hạn `5 MB` (`QuotaExceededError`).
2. **`localStorage` / `SharedPreferences` chỉ lưu Save State (< 50 KB):** Lưu `currencies`, `fridgeGrams`, `cat`, `recipes`, `unlockedCustomers`, `certificates`, `dailyStreak`, `customersBond`.
3. **Kỹ thuật `SVG clipPath` cho Cơ chế Cắt:** Vẽ **1 SVG nguyên khối** cho mỗi nguyên liệu, dùng `<clipPath>` / CSS `clip-path` cắt đôi theo tọa độ kéo dao để hiển thị chính xác số gram.
4. **Tích hợp `Mèo đầu bếp qua đường.html` (Babylon.js + Cannon.js):**
   - Nhúng chạy trong `WebView` (Android Native) hoặc modal/route riêng khi bấm `Đi Chợ`.
   - Giao tiếp qua **JS Bridge (`window.AndroidBridge` / `postMessage`)**: khi Mèo tới cổng Chợ, truyền `{ collectedFish, marketDiscount }` về Save State rồi mở màn hình `Chợ Mua Sỉ`.

### 6.2. Bản tin Hàng ngày & Giữ chân (Android Native + GitHub Actions)

- **GitHub Actions (Cron 06:00 sáng VN):** Tổng hợp tin dinh dưỡng đẩy lên **GitHub Pages** cặp `daily_feed.json` (chứa `title`, `bonus_ingredient`, `article_url`, `quiz`) + `YYYY-MM-DD.html`.
- **Android Native (`WorkManager`):** Fetch `daily_feed.json` buổi sáng, bắn **Local Push Notification** Bác Sĩ Mèo.
- **Vòng lặp Daily Retention:** Đọc tin (`+20 Cá`) $\rightarrow$ Mini-Quiz (`+20 Cá + 1 Vé Bí Kíp`) $\rightarrow$ Buff 24h (`+30% Tip Cá` cho món chứa `bonus_ingredient`) $\rightarrow$ **Săn Voucher Khung Giờ Vàng** $\rightarrow$ **Chuỗi 7 Ngày** (`+5 Chuông + 1 Vé Cao Cấp` ở ngày 7).
- **Cơ chế Săn Voucher Khung Giờ Vàng (Golden Hour Vouchers):** Đăng nhập đúng 3 khung giờ bữa ăn trong ngày để thu thập Voucher cất vào **Túi Voucher** (hạn dùng 24h–72h):
  - **Chợ Sáng (`07:00 – 09:00`):** Voucher giảm `15%–25%` tại `Chợ Mua Sỉ` (mua nguyên liệu bằng `Cá`).
  - **Cơm Trưa (`11:30 – 13:30`):** Voucher giảm `15%–20%` tại `Cửa Hàng Bếp` / `Sổ Công Thức`.
  - **Bữa Tối (`18:00 – 21:00`):** Voucher giảm giá lượt `Quay Gacha` hoặc ưu đãi gói tại Cửa hàng Nạp tiền thật (`VietQR / PayPal`).
  - *(Chống chỉnh giờ máy: Giai đoạn có Backend Cloudflare Workers sẽ xác thực khung giờ & áp mã bằng giờ chuẩn của Server).*

---

## 7. Lộ trình Triển khai (5 Phases)

- **Phase 1 — Chuyển đổi UI sang 100% Game & Kinh tế:** Edit lại `Bữa hôm nay`, `Hồ sơ Gia đình`, `Chi tiết Hồ sơ` thành màn hình Game; xây dựng `ingredients.json` (400 SVG) + save state; thiết lập `300 Cá / 5 Chuông`, 3 món khởi đầu, `Chợ Mua Sỉ` và `Cửa hàng Bếp`.
- **Phase 2 — Hành trình Đi Chợ, Quầy Thực Khách, Cắt & Ướp:** Tích hợp **`Mèo đầu bếp qua đường.html`** làm chặng đi từ Nhà tới Chợ (15–25 hàng + JS Bridge truyền thưởng); xây dựng `Quầy Phục Vụ` (2 ghế đầu), `Màn hình Thớt (Cắt gram)` dùng `SVG clipPath`, `Màn hình Nồi (Ướp gia vị)`, Đánh giá 3 tầng và `Lịch sử`.
- **Phase 3 — Sổ Tay Công Thức, Gacha & Mua Khách:** Ra mắt `Sổ Tay Công Thức` (mua bằng Cá, nâng sao `1★–5★`), `Máy Quay Bí Kíp` (Pity 10/30), và cơ chế **mua/mở khóa Khách hàng mới** trong `Sổ Thực Khách`.
- **Phase 4 — Khách VIP, Tiến hóa Mèo & Daily Retention:** Thêm nhóm `Khách VIP`, Ghế VIP cố định + Bảng Lure, 4 nhánh Kỹ năng Đầu bếp, 3 cấp Tiến hóa Mèo, và tích hợp **GitHub Actions (`daily_feed.json` + HTML) + Android `WorkManager` + Chuỗi 7 ngày**.
- **Phase 5 — Tab Bác Sĩ Mèo & Chứng chỉ Bệnh lý:** Tách riêng **Tab Bác Sĩ Mèo** (Giới thiệu bệnh lý + Mini-game + **Bài Test 30 câu chia 3 chặng**). Đạt Chứng chỉ bệnh nào sẽ mở khóa nhóm **Khách VIP Bệnh lý** đó ghé quầy (khách tự gọi thẳng món phù hợp).
