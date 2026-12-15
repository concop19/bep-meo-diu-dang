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
| **Món ăn thành phẩm & Bộ icon 414 nguyên liệu thật** | **✅ Xong 100%** | Đã tích hợp `2.347` món thật dùng ảnh `food_anime/dish_<id>.jpg` (có fallback CDN + local) & `414/414` nguyên liệu dùng SVG từ `HotemberL/assets/ingredients-by-id/` + 7 SVG nhóm |
| **Bộ hình ảnh mới: 13 PNG Bác sĩ Mèo, Vỏ + 11 Ngăn Tủ lạnh, 7 Trời Thời tiết, 5 Icon Tab bar, Sân khấu Gacha & Bàn bếp Nêm nếm + 8 Lọ gia vị PNG** | **✅ Xong 100%** | `HotemberL/assets/doctor/`, `fridge/`, `weathers/`, `icons/nav_*.png`, `gacha_bg.jpg`, `seasoning/` |

---

## 3. Checklist Chi Tiết Theo Wave

- [x] **Wave A0 (`[CODE]`):** 36 SVG icon + 5 icon Tab bar PNG (`HotemberL/assets/icons/`) + 14 SVG UI Chrome (`HotemberL/assets/ui/`).
- [x] **Wave A1 (`[CODE]`):** Quầy ăn `counter.svg`, Sảnh 2.5D + 6 bàn 3 cấp + Mèo lén nhìn khung truyền món + 7 bầu trời thời tiết + **18 khách Lottie `Back-View` (`customer/back/*.json`)** + Biểu đồ cột Khẩu vị 10 nhóm khách.
- [x] **Wave A2 (`[CODE]`):** Bàn bếp Nêm nếm full-bleed (`cook_bench_bg.jpg` + 8 đạo cụ PNG + `pot.svg` sôi 60fps + Chọn–Lắc–Đổi 2 bước) + **317 SVG thớt cắt `[data-mass]`** & **414/414 icon nguyên liệu SVG**.
- [x] **Wave A3 (`[CODE]`):** Tủ lạnh mở mô-đun (`shell.jpg` + 11 khay PNG trong suốt) khớp 1:1 `414` nguyên liệu + 5 cấp dung tích (`3kg → 25kg`) + 20 skin tủ lạnh.
- [x] **Wave A4 (`[CODE]`):** 3D Cổng Chợ Đích + 5 Cá xoay + Phiếu `-10%` + `postMessage` bridge nối thẳng từ `HotemberL/cook.js` (Giỏ mua sỉ cộng dồn Voucher) + Banner Sạp Chợ & NPC Ông Chủ Chợ Gấu (`market_stall.svg`).
- [x] **Wave A5 (`[CODE]`):** Đủ 60fps rig + 13 hoạt cảnh bếp + Sân khấu Gacha xào bóng vật lý 2D (`gacha_bg.jpg`) + Kho 2.347 món ăn ảnh thật `food_anime` + Nhật ký Quầy & MèoReview.
- [x] **Wave A6 (`[CODE]`):** Chuỗi 7 ngày + Săn & Áp Voucher Khung Giờ Vàng + Túi Voucher + **Trọn bộ 4/4 Chứng chỉ Bệnh lý** (Đường Phèn, Hô Hấp, Dạ Dày, Tim Mạch DASH) kèm 13 PNG Doctor + FTUE 90s + Export/Import Save + Song ngữ VN/EN.

---

## 4. Trạng Thái Hạ Tầng Production (Sprint 4–5 — Đã Sẵn Sàng Deploy)

1. **✅ T4.1:** Đã tạo `tools/generate_daily_feed.py` + `.github/workflows/daily-news.yml` + `HotemberL/daily_feed.json` + `HotemberL/news/2026-12-15.html`.
2. **✅ T5.1–T5.4:** Đã hoàn thiện `HotemberL/sw.js`, `HotemberL/manifest.json`, `HotemberL/market3d.html`, `HotemberL/api.js` (Cửa hàng Nạp Chuông `#topup`), và trọn bộ Backend `backend/` (`Cloudflare Workers + D1 + VietQR PayOS/SePay + PayPal Orders v2`). Chỉ cần nạp secret & chạy deploy theo `backend/README.md` khi xuất bản.
