# AGENT.md — Hướng Dẫn Nạp Ngữ Cảnh Dự Án (*Bếp Mèo Dịu Dàng / HotemberL*)

Tài liệu này là **điểm vào duy nhất** cho AI Agent khi mở workspace `d:\work_space\river`. Hãy nạp các file theo đúng thứ tự ưu tiên bên dưới trước khi lên kế hoạch hoặc chỉnh sửa code.

---

## 1. Tóm Tắt Dự Án (Đọc trong 30 giây)
* **Thể loại:** Web Game Cozy Nấu Ăn & Quản Lý Quán Mèo (màn dọc 9:16 mobile-first, triển khai Web/PWA; sau này mở rộng Backend Serverless `Cloudflare Workers + D1` + thanh toán `VietQR` cho VN & `PayPal / Lemon Squeezy` cho Quốc tế).
* **Vòng lặp cốt lõi:** `Đi Chợ Qua Đường 3D (Babylon.js)` $\rightarrow$ `Mua sỉ vào Tủ Lạnh (gram, 5 cấp dung tích)` $\rightarrow$ `Mở Cửa Sảnh Quán 2.5D (tối đa 6 bàn, nâng cấp Vuông → Đôi → Tròn 3–4 chỗ)` $\rightarrow$ `Cắt nguyên liệu trên Thớt SVG` $\rightarrow$ `Nồi sôi ục ục & Rắc gia vị Hold/Tap` $\rightarrow$ `Nhận Cá / Chuông / MèoReview` $\rightarrow$ `Mua Khách mới / Gacha Công thức / Nâng cấp Bếp & Tiến hóa Mèo`.
* **Prototype đang hoạt động:** Thư mục **`HotemberL/`** (đóng gói thành 1 file offline `HotemberL/index.html` bằng `build.py` và kiểm thử tự động trên Chrome headless bằng `check.py`).

---

## 2. Thứ Tự Nạp File Khi Bắt Đầu Session

### Tier 1 — Nạp BẮT BUỘC (Luôn đọc trước khi đề xuất hay sửa bất kỳ thứ gì)
1. **`GAME_PLAN.md`** — Bản kế hoạch tổng thể: vòng lặp game, kinh tế 2 tiền tệ (`Cá` & `Chuông`), 5 cấp Tủ Lạnh, Gacha, Tiến hóa Mèo, Voucher Khung Giờ Vàng, GitHub Actions Daily News & kiến trúc kỹ thuật.
2. **`TASK_BREAKDOWN.md`** — Danh sách đủ **14 màn hình/module** và checklist **6 Sprint** (bao gồm 10 nhóm khách có biểu đồ cột khẩu vị, góc nhìn sau lưng `Back-View`, Onboarding 90s, thanh toán VietQR/PayPal).
3. **`HotemberL/README.md`** — Mô tả cấu trúc & cách chạy prototype `HotemberL`.

### Tier 2 — Nạp Theo Nhiệm Vụ (Thư mục `docs/customer-order-system/`)
Chỉ cần đọc các file liên quan trực tiếp đến tính năng bạn đang làm:

| Nếu task liên quan đến... | Hãy nạp file... |
| :--- | :--- |
| Tổng quan hệ thống & sơ đồ luồng chung | `docs/customer-order-system/README.md` |
| Phân loại Khách Thường / VIP Ẩm thực / VIP Bệnh lý (18 Lottie) | `docs/customer-order-system/01_CUSTOMER_TIERS.md` |
| Thuật toán Spawn khách, Ghế VIP chống loãng pool, Chọn món từ `ownedRecipes` | `docs/customer-order-system/02_ORDER_SELECTION_ENGINE.md` |
| Công thức giá bán, hệ số Khách Bệnh Lý (`2.5x–3.5x`), thưởng & Voucher | `docs/customer-order-system/03_PRICING_AND_REWARDS.md` |
| TypeScript Interfaces, **Vector 7 mùi vị (`0.0–1.0`)**, 5 Hũ Gia Vị, Save JSON | `docs/customer-order-system/04_DATA_SCHEMAS.md` |
| Sảnh Quán 2.5D, **6 bàn (Vuông → Tròn)**, **Back-View**, Nhịp khách & *MèoReview* | `docs/customer-order-system/05_ARRIVAL_PACING_AND_REVIEWS.md` |
| Sơ đồ Mermaid quy trình **Thớt Cắt SVG $\rightarrow$ Nồi Rắc Hold/Tap** | `docs/customer-order-system/06_COOKING_SEASONING_FLOW.md` |
| **Onboarding 90 giây (FTUE)**, Zero Login Wall, Just-in-Time Unlock & Analytics | `docs/customer-order-system/07_ONBOARDING_FTUE.md` |

### Tier 3 — Nạp Khi Code / Sửa UI / Tạo Tài Sản

#### A. Mã nguồn Prototype (`HotemberL/`)
* **Build & Test:** `HotemberL/build.py` (đóng gói toàn bộ vào `HotemberL/index.html`), `HotemberL/check.py` (automated E2E Chrome headless + chụp `HotemberL/game-preview/*.png`).
* **Khung & Style:** `HotemberL/shell.html`, `HotemberL/app.css`, `HotemberL/app.js`, `HotemberL/start.js` (router hash `#home`, `#hall`, `#orders`, `#cook`, `#fridge`, `#market`, `#customers`, `#chef`, `#shop`, `#doctor`, `#daily`, `#settings`).
* **State & Data:** `HotemberL/model.js` (`db`, `book`, `guests`, `resolveOrder`, `save`), `HotemberL/ingredients.json` (400 nguyên liệu).
* **Từng màn hình chức năng:**
  * `HotemberL/hall.js` & `HotemberL/diner.js` & `HotemberL/trial.js` (Sảnh Quán 2.5D, quầy đơn hàng, khách & đầu bếp).
  * `HotemberL/slicing.js` & `HotemberL/assets/slicing/*.svg` (Bước 1: Thớt cắt SVG `clipPath` đo diện tích pixel).
  * `HotemberL/seasoning.js` & `HotemberL/assets/seasoning/*.svg` (Bước 2: Nồi sôi ục ục, thả lát đã cắt vào nồi, 4 lọ gia vị Hold/Tap + gáo nước lọc).
  * `HotemberL/cook.js` (Điều phối `#cook` & `#market`).
  * `HotemberL/fridge.js`, `HotemberL/shop.js`, `HotemberL/doctor.js`, `HotemberL/progress.js`, `HotemberL/kitchen.js`, `HotemberL/mascot.js`.

#### B. Bản Đồ UI & Tài Sản Tham Chiếu (Ngoài `HotemberL/`)
* **Bản đồ luồng giao diện tương tác:** `index.html` (UI Flow Graph 25 node nối toàn bộ 24 ảnh UI + 1 game 3D).
* **Kiểm kê tài sản:** `UI_SCREENS.md` (18 màn hình gốc), `UI_SVG_INVENTORY.md`, `UI_3D_INVENTORY.md`.
* **Ảnh giao diện:** `ui/*.jpg` (18 màn hình gốc), `ui/new/*.jpg` (6 mockup game mới: `ui_dining_hall`, `ui_counter_orders`, `ui_cooking_slice`, `ui_cooking_season`, `ui_market_checkout`, `ui_daily_news`).
* **Nhân vật & Mini-game 3D:**
  * `customer/*.json` — 18 nhân vật thực khách Lottie mặt trước *(cần bổ sung thêm góc nhìn sau lưng `Back-View` cho ghế cạnh dưới Sảnh 2.5D)*.
  * `files/dailymate_m_o_lineless_2d_studio.html` & `files/studio/` — Nguồn SVG modular cho Mèo Đầu Bếp & Gian Bếp.
  * `Mèo đầu bếp qua đường.html` — Mini-game 3D Babylon.js + Cannon.js (chặng đi từ Nhà tới Chợ).

---

## 3. Quy Tắc Bất Biến Dành Cho Agent (Guardrails)

1. **KHÔNG BAO GIỜ sửa trực tiếp `HotemberL/index.html`:** Đây là file build output! Mọi thay đổi phải sửa ở file nguồn (`*.js`, `app.css`, `shell.html`, `assets/*/*.svg`) rồi chạy:
   ```powershell
   python D:\work_space\river\HotemberL\build.py
   python D:\work_space\river\HotemberL\check.py
   ```
   Chỉ báo hoàn thành khi `check.py` thoát với **code `0`**, không có lỗi runtime/console và không tràn ngang ở màn `320×640` & `360×800`.
2. **Giữ 100% định hướng Game — KHÔNG trộn lại App Tiện ích Gia đình:** Không thêm lại `bố / Mqny Le / bé an` hay bảng tính `BMI cá nhân` vào luồng chơi chính. Phần **Bệnh lý** tách riêng trong **Tab Bác Sĩ Mèo** (thi Chứng chỉ 30 câu để mở khóa nhóm Khách Bệnh Lý trả giá `2.5x–3.5x`, và khách tự gọi sẵn món phù hợp).
3. **Không làm tràn `localStorage` (`< 50 KB`):** Mọi tài sản SVG (400 nguyên liệu, nồi, gia vị, Lottie) phải nằm ở file tĩnh / bundle (hoặc `IndexedDB`), `localStorage` chỉ lưu Save State (`currencies`, `fridgeGrams`, `recipes`, `unlockedCustomers`, `certificates`...).
4. **Mỹ thuật nhất quán:** Tông kem ấm (`#fff9ee`, `#f9edda`), viền nâu `#513221`, nút CTA cam đất `#ae4e2b`, ưu tiên **SVG gọn nhẹ** để nhúng offline mượt qua `build.py`. Tôn trọng cài đặt `db.settings.motion`, `db.settings.large`, `db.settings.sound`.
5. **Bỏ qua thư mục `HotemberL/legacy/`:** Chỉ là mã nguồn cũ từ giai đoạn app gia đình, không sửa hay nạp vào luồng mới.
