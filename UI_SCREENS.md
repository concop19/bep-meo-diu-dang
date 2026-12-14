# Danh sách & Mô tả Màn hình UI (Dựa trên `D:\work_space\river\ui`)

Tổng hợp **18 màn hình** trong thư mục `ui/`, được phân nhóm theo luồng chức năng của ứng dụng.

---

## 1. Màn hình chính & Điều hướng (Home & Shop)

### 1.1. Trang chủ — Gian bếp (`Trang chủ`)
- **File:** `1796962056574_264229285440552228_3898167534376352663_61d39309e71df442f7438aadb66fdc5d.jpg`
- **Thành phần chính:**
  - Header: Vị trí tọa độ (`15.9800, 108.2700`), ngày (`Thứ Ba, 08/12`), nút chọn hồ sơ (`Mqny Le • Đổi`).
  - Widget thời tiết trên cửa sổ: `28°C • Trời quang • Mùa đông (Cảm giác như 32°C)`, dropdown `Độ ẩm, gió, không khí, UV`.
  - Nhân vật Mèo Đầu Bếp đứng ở bếp với bong bóng thoại gợi ý theo thời tiết (`Trời 28°C hơi hanh, hôm nay làm món gì mát lành nhé?`).
  - Các vật dụng tương tác trong bếp: tủ lạnh, nồi nấu, hộp y tế (chạm vào để gợi ý món / mở tính năng).
  - Bottom Navigation Bar: `Trang chủ` (active), `Hôm nay`, `Lịch sử`, `Hồ sơ`, `Cài đặt`.

### 1.2. Cửa hàng Bếp (`Cửa hàng Bếp`)
- **File:** `1796962057090_264229285440552228_3898167534376352663_260202e8aa4288f1774680b291c93c9d.jpg`
- **Thành phần chính:**
  - Header: Nút Back, tiêu đề `Cửa hàng Bếp — Trang trí bếp & trang phục cho mèo`, số dư tiền tệ (`1,250` cá, `45` chuông).
  - Khu vực xem trước (Preview): Mèo đầu bếp mặc thử đồ trong gian bếp, badge `Đang mặc thử`.
  - Tabs danh mục: `Tạp dề & Mũ` (active), `Đồ dùng bếp`, `Nội thất`.
  - Lưới vật phẩm: `Tạp dề Dâu Tây (300 cá - Đang thử)`, `Tạp dề Cá Xanh (Đã sở hữu)`, `Mũ Tai Thỏ (450 cá)`, `Bộ Nồi Gang Cam (600 cá)`, `Tủ Lạnh Xanh Bơ (15 chuông)`, `Tạp dề Hoàng Gia (25 chuông)`.
  - Nút CTA: `Mua & Trang bị • 300`.
  - Bottom Navigation Bar.

---

## 2. Luồng Tủ lạnh & Gợi ý món ăn (Fridge & Meal Discovery)

### 2.1. Tủ lạnh của tôi (`My fridge`)
- **File:** `1796962056676_264229285440552228_3898167534376352663_11fa85efef46f4c3309ac5acb62425fe.jpg`
- **Thành phần chính:**
  - Header: Nút Back, `My fridge — Pick what you have, I'll cook from it`.
  - Thanh tìm kiếm: `Search ingredients (e.g. shrimp, squash...)`.
  - Hình minh họa tủ lạnh mở với các ngăn danh mục có số lượng item:
    - `Meat (9 items)`, `Seafood (68 items)`, `Dairy & Eggs (9 items)`, `Processed Foods (35 items)`, `Grains & Starches (18 items)`, `Oils & Fats (6 items)`, `Vegetables (115 items)`, `Fruits (33 items)`, `Legumes & Nuts (18 items)`, `Seasonings (60 items)`, `Beverages (7 items)`.
  - Mèo đầu bếp cầm giỏ hướng dẫn ở góc dưới.
  - Nút CTA: `Chọn ít nhất 1 nguyên liệu` + link `Continue without selecting ingredients`.

### 2.2. Ngăn tủ lạnh — Chọn nguyên liệu (`Fruits` Drawer)
- **File:** `1796962056746_264229285440552228_3898167534376352663_83a7051425857a7d4d5d0140c76d6c04.jpg`
- **Thành phần chính:**
  - Bottom Sheet / Drawer mở lên từ màn hình `My fridge`.
  - Tiêu đề: `Fruits (33 items available)`, checkbox `Select All`, nút `Clear`.
  - Thanh tìm kiếm trong danh mục: `Search in Fruits (e.g. apple, mango...)`.
  - Danh sách checkbox 2 cột: `Pineapple` (đã chọn), `Lime`, `Apple` (đã chọn), `Mango` (đã chọn), `Apricot`, `Orange`, `Ambarella`, `Banana`, `Strawberry` (đã chọn).
  - Nút CTA: `Add 3 items to fridge` + link `Close drawer`.

### 2.3. Chọn nguyên liệu theo mùa (`Pick ingredients`)
- **File:** `1796962056923_264229285440552228_3898167534376352663_e5fc79758c67af86c41f5e21456a5a00.jpg`
- **Thành phần chính:**
  - Header: Nút Back, `Pick ingredients`, thanh tiến trình 2 bước (`Ingredients` -> `Dishes`).
  - Gợi ý theo thời tiết: `27°C • Cloudy`, `Picked to your taste`, mèo đội nón rơm gợi ý nguyên liệu vào mùa.
  - Danh mục `Protein` (`1 picked`), lưới thẻ nguyên liệu có badge `Many recipes` / `In season` và số món (`squid - 44 dishes`, `pork - 298 dishes`, `tofu - 64 dishes`, `shrimp - 73 dishes`, `crab - 5 dishes`, `tuna - 13 dishes`, `tilapia - 14 dishes`, `anchovy - 9 dishes`).
  - Thanh tóm tắt dưới: `Picked: squid • sweet leaf bush • bitter melon`.
  - Nút CTA: `See dishes from 3 ingredients →` + link `Skip, just suggest dishes`.

### 2.4. Gợi ý món hôm nay (`Good picks for today`)
- **File:** `1796962056829_264229285440552228_3898167534376352663_553672725b77692a957081abd172c2fd.jpg`
- **Thành phần chính:**
  - Header: Nút Back, biển gỗ `Good picks for today — Swipe the belt to discover dishes!`, nút Refresh.
  - Bộ lọc nhanh: `Price` (`Any`, `<50k`, `50-120k`, `>120k`), `Time` (`Any`, `15m`, `30m`, `45m`, `60m+`).
  - Băng chuyền món ăn (Swipe trái/phải) với Mèo đầu bếp giới thiệu món.
  - Thẻ thông tin món đang chọn: `Best match today • 99% match`, `Beer-steamed shrimp`, mô tả `Uses your ingredients • Salty & savory`, các badge `1/1 ready`, `15 min`, `212 kcal`, `~103k/serving`.
  - Nút CTA: `Add to meal • Nấu món này!` + text `Or swipe for more suggestions`.

---

## 3. Luồng Bữa hôm nay (`Hôm nay`)

### 3.1. Bữa hôm nay (`Bữa hôm nay`)
- **File:** `1796962057001_264229285440552228_3898167534376352663_beea8228b05574657c9881b391eb2a4b.jpg`
- **Thành phần chính:**
  - Header: Ngày `Thứ Sáu, 11/12/2026`, tiêu đề `Bữa hôm nay`, avatar, nút xóa (thùng rác).
  - Thẻ tổng quan (`Kiểu đổi tướng`): `~339k ước tính hôm nay`, `4 món đã chọn`, `1 chưa có món`.
  - Carousel chọn thành viên gia đình: `bố (2 món)`, `Mqny Le • Bản thân (4 món • 950 kcal)`, `bé an (Chưa có món)`.
  - Danh sách món đã chọn của thành viên: `Mực Xào Nấm Rau Củ (30 phút • vietnam • ~110k/phần)`, `Salad Bò Xào (15 phút • western • ~84k/phần)` kèm nút `X` để xóa.
  - Nút CTA: `Tổng hợp nguyên liệu • 4 món`.
  - Bottom Navigation Bar (`Hôm nay` active).

---

## 4. Luồng Hồ sơ & Gia đình (`Hồ sơ`)

### 4.1. Hồ sơ Gia đình (`Hồ sơ Gia đình`)
- **File:** `1796962055487_264229285440552228_3898167534376352663_df2c8811bc7dbb56cb9ed58cd0282676.jpg`
- **Thành phần chính:**
  - Header: Nút Back, `Hồ sơ Gia đình`, nút `+ Thêm`.
  - Carousel nhân vật các thành viên (`bố`, `Mqny Le • Bản thân • 25 tuổi`, `bé an`) với nút `Chạm để chỉnh sửa`.
  - Bảng chỉ số nhanh: `CÂN NẶNG: 55 kg`, `CHIỀU CAO: 165 cm`, `BMI: 20.2 • Cân đối`, tags `Nữ`, `Ăn mặn`, `Nước khác`.
  - Thẻ `Thông tin hiện tại • Mqny Le`: `Bệnh nền: Đái tháo đường`, `Dị ứng: khoai tây, nấm mèo, thịt heo`, thanh tiến trình khẩu vị (`Ngọt thịt 55%`, `Chua thanh 44%`).
  - Nút CTA: `Chỉnh sửa hồ sơ & chỉ số`.
  - Bottom Navigation Bar (`Hồ sơ` active).

### 4.2. Chi tiết Hồ sơ (`Chi tiết Hồ sơ • Mqny Le`)
- **File:** `1796962055372_264229285440552228_3898167534376352663_d27f76c42f771a9dbe1c65174ded5ec9.jpg`
- **Thành phần chính:**
  - Header: Nút Back, `Chi tiết Hồ sơ • Mqny Le`.
  - Cột trái: Nhân vật đại diện đứng trên bục gỗ + nút `Đổi ngoại hình`.
  - Cột phải: 5 thẻ menu điều hướng: `Chỉ số cơ thể`, `Vùng miền & Chế độ`, `Bệnh nền`, `Dị ứng & Kiêng`, `Khẩu vị`.
  - Bottom Navigation Bar (`Hồ sơ` active).

---

## 5. Luồng Góc kiến thức • Đường Phèn (Đái tháo đường)

### 5.1. Tổng quan bài học (`Đái tháo đường`)
- **File:** `1796962056445_264229285440552228_3898167534376352663_562eeb88baa5903cce233eee08b549e2.jpg`
- **Thành phần chính:**
  - Header: Nút Back, `Đái tháo đường — Bài học cùng Bác sĩ Mèo • Đường Phèn`.
  - Khung Video bài giảng (`01:15 / 03:00`) có phụ đề mẹo: `Mẹo: Hãy ăn rau xanh trước để hãm đường huyết nhé!`.
  - Thẻ `Tóm tắt nội dung chính` với 3 gạch đầu dòng tóm tắt.
  - Nút CTA: `Xem lưu ý quan trọng →`.

### 5.2. Bản đồ hành trình (`Hành trình Đường Phèn`)
- **File:** `1796962056327_264229285440552228_3898167534376352663_76fe22915c29d953e05d03c330636aee.jpg`
- **Thành phần chính:**
  - Header: Nút Back, `Hành trình Đường Phèn — Đái tháo đường • 4 chặng kiến thức`.
  - Banner thưởng: `Meow! Bạn đã chinh phục cả 4 chặng! Nhận ngay +50 cá`.
  - Bản đồ 4 chặng:
    1. `Chặng 1: Hiểu bệnh` (`Đã hiểu`)
    2. `Chặng 2: Con số mục tiêu` (`Đã tính`)
    3. `Chặng 3: Chọn món` (`Đã biết`)
    4. `Chặng 4: Thực đơn & Lối sống` (`Đã nắm vững`)
  - Nút CTA: `Xong rồi, quay lại bếp nấu` + link `Đọc lại từ đầu`, `Nguồn tài liệu uy tín`.

### 5.3. Chặng 1/4 — Hiểu bệnh (3 trạng thái Popover)
- **File 1 (1. Thiếu Insulin):** `1796962056213_264229285440552228_3898167534376352663_8cd40f0fe8adde2bf9290858e7dc8227.jpg`
  - Sơ đồ 3 bước `Quá trình ảnh hưởng & gây bệnh`, đang chọn bước `1. Thiếu Insulin` với popover giải thích `Thiếu Insulin là gì?` & `Tại sao lại thiếu?`.
- **File 2 (2. Tăng lượng đường):** `1796962056121_264229285440552228_3898167534376352663_70f9e91bd2dd685287a5dda74f89c8ee.jpg`
  - Đang chọn bước `2. Tăng lượng đường` với popover giải thích `Tăng lượng đường trong máu` & `Hệ quả là gì?`.
- **File 3 (3. Gây biến chứng):** `1796962056048_264229285440552228_3898167534376352663_fd6b51bbbda6c648a8dd18fb515a3d5e.jpg`
  - Đang chọn bước `3. Gây biến chứng` với popover `Các biến chứng nguy hiểm` (`Đột quỵ`, `Suy thận`, `Suy tim`).
- **Nút CTA chung:** `Chặng tiếp →` + link `Đọc lại từ đầu`.

### 5.4. Chặng 2/4 — Con số mục tiêu
- **File:** `1796962055942_264229285440552228_3898167534376352663_a33c41dd5a2b3befa7fb7c95669fee7d.jpg`
- **Thành phần chính:**
  - Bảng tính tương tác `Thử tính cùng Bác sĩ Mèo`: Chọn giới tính (`Nam (x22)`, `Nữ (x21)`), hiển thị `Năng lượng cần nạp: 1,620 kcal / ngày`.
  - Thanh trượt `1. Chiều cao của bạn` (`1,60 m`) và `2. Cân nặng của bạn` (`54 kg`, `BMI: 21.1 • Bình thường`).
  - Chọn `Mức độ lao động`: `Nằm tại giường (25 kcal/kg)`, `Lao động nhẹ (30 kcal/kg - Đang chọn)`, `Trung bình (35 kcal/kg)`, `Lao động nặng (40 kcal/kg)`.
  - `Tiêu chí bổ sung`: Chất xơ (`20-25 g`), Natri (`< 2400 mg`), Nước (`1.5 - 2.5 lít`), Chia bữa (`4-6 bữa`).
  - Nút điều hướng: `← Trước` và `Chặng tiếp →`.

### 5.5. Chặng 3/4 — Chỉ số GI là gì?
- **File:** `1796962055836_264229285440552228_3898167534376352663_7b6dc0ad0dadef337784673c01d55fda.jpg`
- **Thành phần chính:**
  - Bảng minh họa `Tầm quan trọng của Chỉ số Đường huyết (GI)` so sánh biểu đồ `GI Cao (≥ 70)` và `GI Thấp (≤ 55)`.
  - Thẻ `Chìa khóa vàng cho người đái tháo đường`.
  - Nút CTA: `Tôi đã hiểu, tiếp tục →` + link `Quay lại chặng trước`.

### 5.6. Chặng 3/4 — Phân loại GI & Lời khuyên
- **File:** `1796962055725_264229285440552228_3898167534376352663_9e4da278d22414eb2e8c5877d3483ab1.jpg`
- **Thành phần chính:**
  - `Bảng phân loại Thực phẩm theo GI` với 3 tab: `GI Thấp (≤ 55) • Nên ăn` (active), `GI Vừa (56-69)`, `GI Cao (≥ 70) • Hạn chế`.
  - Danh sách món mẫu (`Gạo lứt / Yến mạch`, `Khoai lang luộc`, `Rau xanh / Bông cải`, `Cá hấp / Đậu hũ`).
  - Thẻ `Lời khuyên của Bác sĩ Mèo`.
  - Nút CTA: `Chơi mini game ôn tập →` + link `← Quay lại`.

### 5.7. Chặng 3/4 — Thử thách Mini game
- **File:** `1796962055606_264229285440552228_3898167534376352663_0cdeffea30449524e9ba7cc804471309.jpg`
- **Thành phần chính:**
  - Tiêu đề: `Thử thách: Đi chợ chọn thực phẩm GI thấp!`, bộ đếm `Điểm: 30 / 50 • Lượt: 3/5`.
  - Kệ hàng 6 món để người chơi bấm `+ Cho vào giỏ`: `Bông cải xanh (GI Thấp 15)`, `Khoai lang luộc (GI Thấp 44)`, `Bánh mì trắng (GI Cao 100)`, `Gạo lứt (GI Thấp 50)`, `Nước ngọt (GI Cao 85)`, `Mật ong (GI Cao 98)`.
  - Thanh tiến độ: `Đạt 40đ để qua chặng (Hiện tại: 30đ)`.
  - Nút CTA: `Hoàn thành thử thách →` + link `Chơi lại từ đầu`.
