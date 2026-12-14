# Bảng Kiểm Kê & Trạng Thái Asset Toàn Dự Án — Bếp Mèo Dịu Dàng (*HotemberL*)

> **Nguyên tắc thực tế của dự án:** Toàn bộ tài sản nhân vật, cảnh phòng, bàn ghế, đạo cụ, cơ chế cắt/nêm và mini-game 3D được xây dựng **100% bằng Code (SVG Vector / Lottie JSON / CSS / Babylon.js)** để chạy mượt offline và giữ `localStorage < 50 KB`.
> * **Món ăn thành phẩm** và **bộ icon nguyên liệu ngoài** (nếu bổ sung) sẽ được chép từ nguồn có sẵn vào sau.
> * [GOOGLE_FLOW_VIDEO_PROMPTS.md](GOOGLE_FLOW_VIDEO_PROMPTS.md) chỉ là phương án dự phòng nếu muốn xuất video WebP riêng; thực tế toàn bộ 13 hoạt cảnh Mèo Đầu Bếp / cửa sổ / thời tiết / tủ lạnh / tủ y tế đã có đủ bằng code trong `files/studio/cat/animation.js` và `files/studio/scenes.js`.

---

## 1. Quy Chuẩn Mỹ Thuật & Kỹ Thuật Chung

1. **Phong cách thống nhất (từ 24 ảnh UI):** Minh họa 2D sách tranh ấm áp (*Cozy Storybook*), nét viền nâu trầm `#513221`, bảng màu kem `#fff9ee` / `#f9edda`, gỗ ấm `#c99663`, CTA cam đất `#ae4e2b`, xanh lá vùng chuẩn `#6ab06e`, vàng VIP `#f2b949`.
2. **Định dạng & Đóng gói:** Mọi SVG trong `HotemberL/assets/*`, `files/studio/cat/*` và 36 file Lottie (`18` mặt trước `customer/*.json` + `18` mặt sau `customer/back/*.json`) được đóng gói tự động vào `HotemberL/index.html` qua `python HotemberL/build.py` và kiểm thử E2E qua `python HotemberL/check.py`.

---

## 2. Tổng Hợp Trạng Thái Toàn Bộ Asset (Đã Hoàn Thành vs. Phần Mở Rộng Sau)

| Nhóm Tài Sản | Trạng thái | Vị trí file thực tế trong repo |
| :--- | :---: | :--- |
| **Mèo Đầu Bếp (60fps rig + 13 hoạt cảnh bếp + xoay 360° + 4 thời tiết + mở tủ)** | **✅ Xong 100%** | `files/studio/cat/animation.js`, `files/studio/scenes.js`, `files/studio/cat/cat.svg`, `face.js` |
| **Tủ đồ Mèo Đầu Bếp (21 áo, 5 mũ/kính, 6 đạo cụ, 5 biểu cảm)** | **✅ Xong 100%** | `files/studio/cat/outfits/` (gồm `royal.svg`), `headwear/` (gồm `straw_hat.svg`, `strawberry_hat.svg`), `props/` (gồm `bowl_chopsticks.svg`) |
| **18 Khách hàng Lottie Mặt Trước** | **✅ Xong 100%** | `customer/*.json` (18 file) |
| **18 Khách hàng Lottie Sau Lưng (`Back-View`)** | **✅ Xong 100%** | `customer/back/*.json` (18 file sinh bằng `tools/generate_back_views.py`, gắn vào `hall.js` & `app.js`) |
| **Bộ 36 SVG Icon UI (Tiền tệ, 5 tab Bottom Nav, 7 mùi vị, 3 biểu cảm hài lòng, 4 kỹ năng, menu, cờ VN/EN)** | **✅ Xong 100%** | `HotemberL/assets/icons/*.svg` (36 file) |
| **Bộ 14 SVG UI Chrome & Minh họa Phụ (Hũ Tip, Biển gỗ, Voucher, Blueprint bàn khóa, Bàn tay chỉ dẫn, Mộc Quán Hot, Đồ thị GI, Banner Sạp Chợ & Ông Chủ Chợ Gấu, Máy Gacha, 4 Bằng Chứng Chỉ dấu sáp đỏ, Icon PWA)** | **✅ Xong 100%** | `HotemberL/assets/ui/*.svg` (14 file) + `HotemberL/manifest.json` |
| **Quầy Thực Khách, Sảnh Quán 2.5D & Bàn 3 cấp + VIP** | **✅ Xong 100%** | `HotemberL/counter.svg`, `HotemberL/hall.js`, `HotemberL/app.css` |
| **Thớt Cắt SVG & Nồi Rắc Gia Vị (5 hũ + Nước lọc + Dao + Nắp nồi)** | **✅ Xong 100%** | `HotemberL/assets/slicing/*.svg` (**133 SVG** chuẩn `[data-mass]`), `HotemberL/assets/seasoning/*.svg` (**9 SVG** gồm `fish_sauce.svg`, `knife.svg`, `lid.svg`, `pot.svg`, `salt/sugar/sour/spicy/water.svg`) |
| **Tủ Lạnh Mở (11 ngăn hitbox) & 20 mẫu Tủ Lạnh / Bàn / Ghế / Tủ Y tế** | **✅ Xong 100%** | `HotemberL/fridge.js`, `files/studio/kitchen/*/draw.js` (192 món Cửa hàng) |
| **Biểu đồ cột Khẩu vị 10 nhóm khách + Cảnh báo Vượt ngưỡng + MèoReview + Chuỗi 7 ngày + Voucher Giờ Vàng + Đồ thị GI** | **✅ Xong 100%** | `HotemberL/visuals.js`, `diner.js`, `cook.js`, `progress.js`, `doctor.js` |
| **Mini-game 3D Đi Chợ (`Cổng Chợ Đích`, `5 Cá 3D`, `Phiếu -10%`, Pháo hoa, HUD & JS Bridge)** | **✅ Xong 100%** | `Mèo đầu bếp qua đường.html` (Babylon.js procedural) |
| **Món ăn thành phẩm & Bộ icon 400 nguyên liệu ngoài** | **⏳ Đưa vào sau** | Đã có nguồn ngoài của chủ dự án; sẵn công cụ hỗ trợ `tools/slice_flow_grid.py` & `HotemberL/ingredient-audit.csv` |

---

## 3. Checklist Chi Tiết Theo Wave

- [x] **Wave A0 (`[CODE]`):** 36 SVG icon (`HotemberL/assets/icons/`) + 7 SVG UI Chrome (`HotemberL/assets/ui/`).
- [x] **Wave A1 (`[CODE]`):** Quầy ăn `counter.svg`, Sảnh 2.5D + 6 bàn 3 cấp + Blueprint bàn khóa (`hall.js`), **18 khách Lottie `Back-View` (`customer/back/*.json`)** gắn cho ghế dưới (`seat3`), Biểu đồ cột Khẩu vị 10 nhóm khách + Vượt ngưỡng (`visuals.js`).
- [x] **Wave A2 (`[CODE]`):** `fish_sauce.svg`, `knife.svg`, `lid.svg` + 5 hũ gia vị + nước lọc (`seasoning.js`) + **133 SVG thớt cắt** chuẩn `[data-mass]` (`slicing.js`).
- [x] **Wave A3 (`[CODE]`):** Tủ lạnh 11 ngăn (`fridge.js`) + 20 skin tủ lạnh (`files/studio/kitchen/fridge/`) + script cắt lưới `tools/slice_flow_grid.py` *(chờ ghép nguồn ảnh món ăn & icon nguyên liệu ngoài đưa vào sau)*.
- [x] **Wave A4 (`[CODE]`):** 3D Cổng Chợ Đích + 5 Cá xoay + Phiếu `-10%` + HUD & `postMessage` trong `Mèo đầu bếp qua đường.html` + **Banner Sạp Chợ & NPC Ông Chủ Chợ Gấu (`market_stall.svg`)** gắn vào `market()`.
- [x] **Wave A5 (`[CODE]`):** Đủ 60fps rig + 13 hoạt cảnh bếp (`files/studio/cat/animation.js`, `scenes.js`) + `royal.svg`, `straw_hat.svg`, `strawberry_hat.svg`, `bowl_chopsticks.svg` + **Máy Quay Gacha Bí Kíp (`gacha_machine.svg`)** gắn vào `draw()` + MèoReview & khung thẻ độ hiếm `4★/5★`.
- [x] **Wave A6 (`[CODE]`):** Chuỗi 7 ngày + Voucher Khung Giờ Vàng + **4 Tấm Bằng Chứng Chỉ dấu sáp đỏ (`cert_diabetes/cough/stomach/hypertension.svg`)** gắn vào `doctor()` + Đồ thị `GI Cao / GI Thấp` + **Icon PWA (`pwa_icon.svg`) & `HotemberL/manifest.json`**.

---

## 4. Việc Còn Lại (Thuần Ghép Nối Tính Năng & Nguồn Ngoài — Không Còn Thiếu Asset Code)

1. **Ghép nguồn ảnh ngoài khi sẵn sàng:** Chép bộ ảnh món ăn thành phẩm & bộ icon `ingredient_*.webp` vào `HotemberL/assets/` rồi map vào `book` và `ingredients.json`.
2. **Kết nối tính năng gameplay giai đoạn sau (Sprint 2–5):**
   - Nối nút `Đi Chợ` trong `HotemberL` mở `Mèo đầu bếp qua đường.html` và nhận `postMessage` cộng Cá + mã `-10%`.
   - Thêm thanh dung tích Tủ lạnh (`3kg → 25kg`), mở khóa 3 bài test Chứng chỉ bệnh lý còn lại (Ho, Dạ dày, Cao huyết áp), Onboarding 90s Spotlight, và cổng thanh toán VietQR / PayPal (Sprint 5).
