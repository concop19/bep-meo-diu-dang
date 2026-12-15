# Bảng Chia Task Chi Tiết (Sprint & Task Breakdown) — Bếp Mèo Dịu Dàng (Web App)

> **Nền tảng mục tiêu:** Web App / PWA (`Vite + React + TypeScript + Tailwind CSS + Zustand + Motion`), chạy mượt trên mọi máy (iOS, Android, PC), tích hợp `Babylon.js` (lazy-load), `GitHub Actions` (bản tin hàng ngày) và `Cloudflare Workers + D1` + `VietQR / PayPal` cho giai đoạn thương mại hóa.

---

## Tổng hợp 14 Màn hình / Module trong Toàn Bộ Game

| STT | Màn hình / Module | Chức năng chính | Nguồn UI hiện tại |
| :-: | :--- | :--- | :--- |
| 1 | **Trang chủ — Gian Bếp & Quầy Khách** | Nút **Mở cửa / Đóng cửa** quán, 2–4 ghế khách, Hũ Tip, Bảng Lure VIP, điểm chạm vào các phòng | `UI-01` + `NEW-02` |
| 2 | **Đơn Hàng Khách (Hàng chờ)** | Xem chi tiết món khách đang gọi trên từng ghế, bấm vào chế biến | `UI-07` *(Edit)* |
| 3 | **Màn hình Làm Món 1 — Thớt Cắt** | Cắt 1–2 nguyên liệu chính bằng `SVG clipPath` đúng khoảng gram, trả dư về tủ | `NEW-04` |
| 4 | **Màn hình Làm Món 2 — Nồi Ướp & Nấu** | Gia giảm Muối/Đường/Nước mắm/Chanh khớp Vùng Xanh Khẩu vị $\rightarrow$ Chấm 3 tầng | `NEW-05` + `UI-06` |
| 5 | **Tủ Lạnh Của Tôi (theo Gram)** | **Chỉ hiển thị nguyên liệu đang có (`grams > 0`)**, cho Mèo ăn phần lẻ `<50g` lấy EXP, nút sang Chợ | `UI-03` + `UI-04` *(Edit)* |
| 6 | **Mini-game 3D Đi Chợ Qua Sông/Đường** | Vượt 15–25 hàng bằng `Mèo đầu bếp qua đường.html`, nhặt `Cá` & mã `-10%` | `GAME-3D` *(Có sẵn)* |
| 7 | **Chợ Mua Sỉ & Mở Khóa Nguyên Liệu** | 2 Tab: **Sạp Đã Mở** (ưu tiên đồ thiếu cho thực đơn) & **Mở Khóa Phôi Mới**, thanh toán bằng `Cá` | `NEW-03` + `UI-05` |
| 8 | **Cửa Hàng Bếp & Trang trí Sảnh** | Mua Tạp dề, Mũ, Đồ bếp, Nội thất & Đồ Sảnh (`Đèn, Cây, Thảm`) đồng bộ lên Sảnh 2.5D, **tăng Độ Đẹp Quán → tăng tỷ lệ & giá trị Tip** | `UI-02` |
| 9 | **Sách Công Thức, Bộ Sưu Tập & Đập Hộp Món** | **Quay Nguyên Liệu** + **Đập Hộp Món Ăn** (có Fail & Độ hiếm) $\rightarrow$ lưu vào **Sách Công Thức** (kèm **Cooking Steps** từ `dish_cooking_steps.json`) & **Sách Nguyên Liệu** | *Mới* |
| 10 | **Sổ Thực Khách & Mua Khách Mới** | Xem khách có sẵn, nút `+ Mua khách mới`, theo dõi Bond `Lv 1–5` & món tủ | `UI-08` *(Edit)* |
| 11 | **Đầu Bếp Mèo (Tiến hóa & Kỹ năng)** | 3 cấp Tiến hóa Mèo, 4 nhánh Kỹ năng Đầu bếp, Đổi ngoại hình | `UI-09` *(Edit)* |
| 12 | **Lịch Sử (Khách đã ăn gì)** | Nhật ký từng khách đã phục vụ, món đã ăn, đánh giá, tổng `Cá`/`Chuông` | *Mới (Chưa có ảnh)* |
| 13 | **Bản Tin Hàng Ngày & Tab Bác Sĩ Mèo** | Tin dinh dưỡng ngày + Mini-Quiz + Chuỗi 7 ngày; Tab Bác Sĩ Mèo + Test 30 câu cấp Chứng chỉ | `NEW-01` + `DOC-01..07` |
| 14 | **Cài Đặt & Thanh Toán Tiền Thật** | Cài đặt âm thanh/ngôn ngữ/tài khoản; Cửa hàng nạp `Chuông` (**VietQR** VN + **PayPal** Quốc tế) | *Mới (Chưa có ảnh)* |

---

## Chi tiết Chia Task theo 6 Sprint

### Sprint 0 — Khởi tạo Dự án Web & Dữ liệu Gốc (Nền tảng)
*Mục tiêu: Có khung Web App 9:16 chạy mượt, điều hướng 5 tab, hệ thống lưu trữ sạch để ghép tính năng.*
- [ ] **T0.1:** Khởi tạo project `Vite + React + TypeScript + Tailwind CSS + Motion + Zustand`.
- [ ] **T0.2:** Tạo vỏ khung Mobile Responsive (`max-w-[430px]`, căn giữa trên PC, full-screen trên điện thoại) + Thanh Bottom Navigation 5 tab + Top HUD (`Cá`, `Chuông`, `Độ Ấm Cúng`).
- [ ] **T0.3:** Thiết kế `GameApiService` (interface tách biệt `localStorage` để Sprint 5 chỉ cần cắm Backend Cloudflare Workers mà không sửa UI).
- [ ] **T0.4:** Chuẩn hóa cấu trúc dữ liệu tĩnh:
  - `ingredients.json` (MVP trước **30–50 nguyên liệu SVG** chuẩn để test, sau mở rộng đủ 400 SVG).
  - `recipes.json` (3 món khởi đầu miễn phí + 15–20 món mua/Gacha).
  - `customers.json` (3 khách có sẵn + 5 khách mua thêm + 3 khách VIP).
- [ ] **T0.5:** Nhúng bộ SVG nhân vật Mèo Đầu Bếp từ `files/dailymate_m_o_lineless_2d_studio.html` thành React Component `<ChefCat />` có thể đổi trang phục & animation (`idle`, `walk`, `happy`, `cook`).

---

### Sprint 1 — Playable Core Loop (Mở/Đóng Quán $\rightarrow$ Tủ Lạnh $\rightarrow$ Cắt $\rightarrow$ Ướp $\rightarrow$ Nhận Cá)
*Mục tiêu: Chơi được trọn vẹn 1 vòng lặp đón khách và chế biến ngay trên trình duyệt!*
- [x] **T1.1 — Home & Sảnh Quán 2.5D (`NEW-06`) + Công tắc `Mở cửa / Đóng cửa` theo Ca:**
  - Giao diện **Sảnh Quán 2.5D** (`2 cột × 3 hàng`, tối đa **6 bàn**; khởi đầu 2 bàn vuông: 1 Thường + 1 VIP thảm vàng).
  - **Tài sản góc nhìn phía sau lưng thực khách (`Back-View`):** Xây dựng bộ hình ảnh/Lottie góc nhìn sau lưng cho các thực khách để hiển thị tự nhiên khi khách **đi từ cửa dưới màn hình lên bàn** và khi khách **ngồi ở ghế phía dưới/gần của Bàn Đôi & Bàn Tròn** (quay mặt đúng vào bàn ăn thay vì quay lưng vào đĩa món).
  - Nút toggle **Mở cửa (bắt đầu 1 Ca)** / **Đóng cửa**, nút **`🔔 Rung chuông mời khách`**, và nhịp khách vào tỷ lệ thuận số chỗ trống (`2–3s` khi trống nhiều, `8–12s` khi còn 1 chỗ) + đợt đông khách giữa Ca (`+20% Tip`).
  - Tích hợp **Hũ tiền Tip** (`+6 Cá/giờ`, tối đa 8h) và lưới chống kẹt game (2 nguyên liệu vườn nhà miễn phí + ứng `100 Cá`).
- [x] **T1.2 — Màn hình Đơn Hàng Khách (`UI-07`):** Carousel xem chi tiết từng khách đang ngồi quầy, khẩu vị yêu cầu, 2 tim kiên nhẫn và nút `Vào chế biến`.
- [x] **T1.3 — Màn hình Tủ Lạnh theo Gram (`UI-03`, `UI-04`):** Hiển thị số `gram` tồn kho của từng nguyên liệu, **thanh dung tích tủ lạnh (`Đang dùng / Tối đa`, khởi đầu `3,000g`)**, nút nâng cấp nhanh và nút **"Cho Mèo ăn phần lẻ (<50g)"** đổi lấy `EXP Mèo`.
- [x] **T1.4 — Màn hình Làm Món 1: Thớt Cắt (`NEW-04`):**
  - Dùng `SVG clipPath` cho phép người chơi kéo vạch dao cắt miếng nguyên liệu theo tỷ lệ `%` (VD: mục tiêu `200g ± 20g`).
  - Tự động trừ gram đã cắt và cất phần dư về `Tủ lạnh`.
- [x] **T1.5 — Màn hình Làm Món 2: Nồi Rắc Gia Vị 7 Chiều & Chấm điểm 3 tầng (`NEW-05`):**
  - Ánh xạ **Vector 7 mùi vị (`sweet, sour, salty, bitter, umami, spicy, astringent`)**: Bước Cắt đóng góp sẵn 65% vị nền + vị tự nhiên (`bitter`, `astringent`); màn hình hiện Top 3–4 thanh vị (scale `0.00–0.50` $\rightarrow$ `0–100%`).
  - **5 Hũ Gia Vị** (`Muối, Đường, Chanh/Me, Ớt/Tiêu, Nước mắm` tăng kép `umami + salty`) thao tác **Hold (rót liên tục) / Tap (rắc 1 nhúm)** + **Gáo Nước Lọc cứu món (`× 0.85`, 1 lần/nồi)** + âm thanh tăng cao độ & hạt rơi.
  - Chấm điểm 3 tầng (`💖 Hoàn Hảo +50% Tip`, `🟢 Đạt Chuẩn`, `🚨 Chưa Đạt -1 Kiên nhẫn`) + hiệu ứng cộng `Cá` & `EXP Mèo`.
- [x] **T1.6 — Luồng Onboarding 90 giây (`07_ONBOARDING_FTUE.md`):**
  - Chế độ Guest không bắt đăng nhập (`Zero Login Wall`), kịch bản 5 bước Spotlight (*Đặt tên $\rightarrow$ Mở Cửa $\rightarrow$ Cắt $\rightarrow$ Rắc 2 hũ + Cứu món nếu lố $\rightarrow$ Thu Cá & MèoReview 5★ $\rightarrow$ Quay Gacha 100% trúng 4★*).
  - Hệ thống mở khóa tính năng dần (`seenJitTips`) cho Đi Chợ 3D, Nâng Bàn/Tủ lạnh, Bản tin ngày và Tab Bác Sĩ Mèo + gắn 6 event Analytics phễu Marketing.
- [x] **T1.7 — Biểu đồ Cột Khẩu Vị (Mặn / Ngọt / Chua / Cay) & Trạng Thái Hài Lòng cho 10 Nhóm Khách Hàng:**
  - Phân nhóm thực khách thành **10 Type of Customer** (mỗi nhóm có hồ sơ ngưỡng khẩu vị riêng: *Mặn, Ngọt, Chua, Cay/Umami*).
  - **Biểu đồ cột (Bar Chart) trên Hồ sơ khách & Màn Kết Quả Phục Vụ:** Vẽ các cột vị của món vừa nấu đối chiếu trực tiếp với **vạch ngưỡng mục tiêu** của vị khách đó.
  - **Trạng thái Vượt Ngưỡng & Hài Lòng:**
    - Cột đạt ngưỡng $\rightarrow$ xanh lá (`Vừa miệng ✓`).
    - Cột **vượt quá ngưỡng cho phép** $\rightarrow$ phần vượt chuyển đỏ cam cảnh báo + hiện mức chênh lệch (VD: `Quá Mặn +1.5`, `Quá Ngọt +1.0`).
    - Hiển thị **Trạng thái Hài lòng** tương ứng (biểu cảm nhân vật + thanh % hài lòng: `😍 Rất hài lòng` / `🙂 Tạm ổn` / `😖 Quá vị!`) ngay khi bưng món ra bàn.

---

### Sprint 2 — Hành trình Đi Chợ Qua Sông 3D & Chợ Mua Sỉ
*Mục tiêu: Hoàn thiện vòng lặp thiếu đồ $\rightarrow$ vượt đường/sông đi chợ $\rightarrow$ mua sỉ & thanh toán với Ông Chủ Chợ.*
- [x] **T2.1 — Nâng cấp `Mèo đầu bếp qua đường.html`:**
  - Thêm đích đến **Cổng Chợ** ở hàng `15–25`.
  - Rải vật phẩm `Cá` và **Phiếu Giảm Giá `-10%`** trên đường/cầu.
  - Thêm màn kết quả: qua đích $\rightarrow$ gửi `postMessage({ collectedFish, discount: 0.1 })` về Web App; va chạm $\rightarrow$ chọn *Thử lại* hoặc *Đi thẳng tới Chợ (0% giảm giá)*.
- [x] **T2.2 — Tích hợp Lazy-Load vào Web App:** Chỉ tải scene Babylon.js khi người chơi bấm `Đi Chợ` (không làm chậm lúc mở trang chủ).
- [x] **T2.3 — Màn hình Chợ Mua Sỉ & Thanh toán (`NEW-03`, `UI-05`):**
  - Cảnh Mèo gặp Ông Chủ Chợ, lưới chọn mua sỉ `500g / 1kg` theo danh mục.
  - Hiển thị thanh dung tích tủ lạnh trống; chặn mua nếu vượt sức chứa (gợi ý nâng cấp Tủ lạnh ở `Cửa hàng Bếp`).
  - Giỏ hàng tự động áp mã `-10% Qua cầu` (và Voucher Chợ Sáng nếu có), bấm `Thanh toán bằng Cá` $\rightarrow$ trừ `Cá` và cộng dồn gram vào `Tủ lạnh`.

---

### Sprint 3 — Meta Progression (Cửa hàng, Công thức, Gacha, Mua Khách, Tiến hóa Mèo, Lịch sử)
*Mục tiêu: Tạo chiều sâu chơi dài hạn và động lực kiếm `Cá` / `Chuông`.*
- [x] **T3.1 — Cửa Hàng Bếp (`UI-02`), Nâng Cấp 6 Bàn & 5 Cấp Tủ Lạnh:**
  - Mua `Tạp dề & Mũ`, `Đồ dùng bếp`, `Nội thất` (Sở hữu = Nhận Buff vĩnh viễn).
  - **Mua mở rộng tối đa 6 bàn** trên Sảnh Quán + **Nâng cấp kiểu bàn** (`Bàn Vuông 1 chỗ` $\rightarrow$ `Bàn Đôi 2 chỗ` $\rightarrow$ `Bàn Tròn 3–4 chỗ`, nâng tổng sức chứa lên `18–24 chỗ`).
  - **5 cấp Tủ Lạnh** (`3kg` $\rightarrow$ `6kg` $\rightarrow$ `10kg` $\rightarrow$ `16kg Tủ Xanh Bơ` $\rightarrow$ `25kg Tủ Hoàng Gia`).
- [x] **T3.2 — Sổ Tay Công Thức & Máy Quay Bí Kíp (Gacha):**
  - Mua công thức cơ bản bằng `Cá` (`200–800 Cá`).
  - Nâng sao Thông thạo `1★–5★` (`3★` mở nút **Cắt & Ướp Tự Động**).
  - Máy Quay Gacha (`150 Cá` hộp thường / `5 Chuông` hoặc `1 Vé` hộp cao cấp), thanh Pity `10 / 30` lượt, tự đổi món trùng thành `Mảnh + Gia Vị Vạn Năng`.
- [x] **T3.3 — Sổ Thực Khách & Mua Khách Mới (`UI-08`):**
  - Hiển thị đủ **10 nhóm (type) khách hàng** (khách có sẵn & khách đang khóa) kèm **Biểu đồ cột Khẩu vị (Mặn / Ngọt / Chua / Cay)** đặc trưng của từng nhóm; nút **`+ Mua khách mới`** bằng `Cá`/`Chuông`.
  - Theo dõi **Bond `Lv 1–5`** (Lv 3 tặng công thức tủ, Lv 5 tặng gói nguyên liệu).
  - Cài đặt **Ghế VIP cố định** + **Bảng Lure** chống loãng pool khách.
- [x] **T3.4 — Hồ sơ Đầu Bếp Mèo (`UI-09`):** 3 cấp Tiến hóa Mèo (mở dần 2 $\rightarrow$ 3 $\rightarrow$ 4 ghế), cho Mèo ăn `Cá` lên EXP, 4 nhánh Kỹ năng Đầu bếp (`Lv 1–5`) & Đổi ngoại hình.
- [x] **T3.5 — Màn hình Lịch Sử (`Nhật ký Quầy` & `MèoReview`):** Lưu & hiển thị danh sách khách đã phục vụ + **bảng Nhận xét theo thời gian (`1★–5★`)**, tính **Điểm Sao Quán (`shopRating`)** tăng tốc độ khách/VIP khi `≥ 4.5★` và **Tổng Follow tích lũy** mở khóa bàn 5–6.

---

### Sprint 4 — Giữ chân Hàng ngày, Tab Bác Sĩ Mèo & Cài Đặt
*Mục tiêu: Tạo thói quen quay lại mỗi ngày và hoàn thiện hệ thống mở khóa Khách VIP Bệnh lý.*
- [x] **T4.1 — GitHub Actions Tự động (`06:00` sáng hàng ngày):** Đã tạo `tools/generate_daily_feed.py` + `.github/workflows/daily-news.yml` sinh cặp `HotemberL/daily_feed.json` + `HotemberL/news/YYYY-MM-DD.html` và nối live vào `daily()`.
- [x] **T4.2 — Màn hình Bản Tin Hàng Ngày (`NEW-01`) & Săn Voucher Khung Giờ Vàng:**
  - Đọc bài (`+20 Cá`), Mini-Quiz 1 câu (`+20 Cá + 1 Vé Bí Kíp`), kích hoạt **Buff `+30% Tip Cá` trong 24h** cho `bonus_ingredient`, và **Chuỗi Điểm Danh 7 Ngày** (ngày 7 nhận `+5 Chuông + 1 Vé Cao Cấp`).
  - **Hệ thống Săn Voucher theo Khung Giờ (3 khung giờ ăn trong ngày):**
    - `07:00 – 09:00` (*Chợ Sáng*): Voucher giảm `15%–25%` tại `Chợ Mua Sỉ`.
    - `11:30 – 13:30` (*Cơm Trưa*): Voucher giảm `15%–20%` tại `Cửa Hàng Bếp` / `Sổ Công Thức`.
    - `18:00 – 21:00` (*Bữa Tối*): Voucher giảm giá `Gacha` hoặc gói ưu đãi Cửa hàng.
  - **Túi Voucher (Voucher Wallet):** Lưu các voucher đã săn (hạn dùng 24h–72h) và cho phép chọn áp mã giảm giá trực tiếp ở bước thanh toán trong `Chợ Mua Sỉ` & `Cửa Hàng Bếp`.
- [x] **T4.3 — Tab Bác Sĩ Mèo & Bài Test Chứng Chỉ 30 Câu (`DOC-01..07`):**
  - Tách riêng khỏi bếp nấu; hiển thị bài học, sơ đồ, mini-game chọn đồ ăn.
  - Thêm **Bài Test Chứng Chỉ 30 câu (chia 3 chặng 10 câu)** $\rightarrow$ Đỗ (≥ 80%) cấp Chứng chỉ + tặng 1–2 công thức + mở khóa nhóm **Khách VIP Bệnh lý** tới Quầy.
- [x] **T4.4 — Màn hình Cài Đặt:** Bật/tắt âm thanh (ASMR cắt/sôi) & nhạc nền, chọn ngôn ngữ **`Tiếng Việt / English`** (để chuẩn bị kéo khách quốc tế), Export/Import Save JSON.

---

### Sprint 4.5 — Chuẩn Bị Kho Trước Ca, Đồng Hồ Chờ, Uy Tín Quán & Phân Loại Thớt Cắt *(Đã triển khai)*
*Mục tiêu: Hoàn thiện chiến thuật Check Tủ Lạnh $\rightarrow$ Đi Chợ vs Đánh Cược Mở Cửa, Đồng hồ chờ trên đầu khách, Uy Tín ảnh hưởng Tần Suất Khách và phân loại `slice / direct`.*
- [x] **T4.5.1 — Màn hình / Modal Check Tủ Lạnh trước khi Mở Ca (`openShiftPrepCheck`):**
  - Đối chiếu toàn bộ món trong **Sách Công Thức (`db.recipes`)** với lượng gram hiện có trong Tủ lạnh (`Đủ đồ X món · Thiếu đồ Y món`), kèm nút **`🛒 Nhập nhanh đồ thiếu tại Chợ`** hoặc **`🎲 Đánh cược Mở Cửa luôn`**.
- [x] **T4.5.2 — Gọi món Risk–Reward & Nút Từ Chối Đơn (`declineOrder` / `declineRequest`):**
  - Khách gọi món từ toàn bộ `db.recipes` đã sưu tầm (không tự giấu món hết nguyên liệu) và phân tầng chặt Khách Thường (`1★–3★`) vs VIP (`4★–5★` / Bệnh lý).
  - Bổ sung nút **`❌ Từ chối đơn`** với 3 mức phạt Uy Tín (`0` khi đóng cửa trước lúc khách 2 vào / `-3` khi từ chối ở quầy / `-8` khi từ chối hoặc hết giờ ở bàn).
- [x] **T4.5.3 — Đồng hồ Chờ Đợi trên đầu khách (`patienceRingHtml`), Uy Tín (`reputation`) & Tần Suất Khách (`arrivalRate`):**
  - Đồng hồ vòng tròn 3 màu (`75s / 105s / 120s`, cộng `+5%–25%` theo Độ Đẹp Quán, chạy `0,5×` khi đang nấu, tạm dừng khi mở menu).
  - Không xử lý được đơn $\rightarrow$ trừ Uy Tín & giảm Tần Suất Khách (`60%` trong 3 phút), phục vụ chuẩn giúp hồi phục & tăng lên `120%`.
- [x] **T4.5.4 — Kết nối Live Daily Feed (`daily_feed.json`), `GameApiService` & Cửa Hàng Nạp Chuông (`topup`):**
  - Hoàn thiện `HotemberL/api.js` (hỗ trợ chế độ offline + kết nối Cloudflare Workers), `topup` tự nhận diện `VNĐ (VietQR)` / `USD (PayPal)`, đăng ký Service Worker `sw.js`.
- [x] **T4.5.5 — Phân loại Nguyên liệu Lên Thớt (`slice` `254` mục) vs Cho Trực Tiếp (`direct` `160` mục):**
  - Gắn `prep` (`slice` / `direct`) trong `build.py` cho đủ 414 nguyên liệu và ưu tiên chọn nguyên liệu `slice` cho `2.322/2.347` món (`98,9%`); nguyên liệu `direct` hiện nút **Đong / Múc / Khui lon (`directPrepBoard`)** thay vì thớt dao.

---

### Sprint 5 — Backend Serverless, Thanh Toán Tiền Thật (VietQR + PayPal) & Launch PWA
*Mục tiêu: Bảo mật tài khoản, bật kiếm tiền cho cả khách VN & Quốc tế, sẵn sàng deploy bản Production.*
- [x] **T5.1 — Backend `Cloudflare Workers + D1` (`backend/`):**
  - Đã xây dựng `backend/src/index.ts`, `backend/schema.sql`, `backend/wrangler.jsonc` (pass `tsc --noEmit` & `wrangler deploy --dry-run`) với API Auth (Guest/Email), Cloud Save (`< 64 KB`, chống gian lận), và xác thực **giờ chuẩn Server UTC+7** cho **Voucher Khung Giờ Vàng**.
- [x] **T5.2 — Màn hình Cửa Hàng Nạp `Chuông` & Gói Ưu Đãi (`HotemberL/api.js` — route `#topup`):**
  - Tự nhận diện vùng/ngôn ngữ (`VN` hiển thị giá `VNĐ` + VietQR, `EN` hiển thị `USD` + PayPal), hỗ trợ Sandbox khi offline và nối API Workers khi cấu hình URL.
- [x] **T5.3 — Tích hợp 2 Cổng Thanh Toán qua Webhook Server (`backend/src/index.ts`):**
  - **Việt Nam:** **VietQR (PayOS / SePay)** (`/api/payments/vietqr/create` & `/webhook`, xác thực HMAC, cộng `Chuông` idempotent trong D1).
  - **Quốc tế:** **PayPal Orders v2** (`/api/payments/paypal/create` & `/capture`, xác thực amount/currency & cộng `Chuông` idempotent).
- [x] **T5.4 — Đóng gói PWA & Sẵn sàng Launch:**
  - Đã hoàn thiện `HotemberL/manifest.json`, Service Worker `HotemberL/sw.js`, gắn `<link rel="manifest">` vào `shell.html`, sao chép `HotemberL/market3d.html` (tên file không dấu cho Cloudflare Pages), và API Analytics `/api/analytics/event` (đã đủ 414 nguyên liệu SVG & 2.347 món). *(Chỉ cần chạy `wrangler d1 create` + nạp secrets theo `backend/README.md` để bấm nút live production).*
