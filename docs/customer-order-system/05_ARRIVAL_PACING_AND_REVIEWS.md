# 05. Sảnh Quán 2.5D, Nâng Cấp 6 Bàn (Bàn Vuông → Bàn Tròn), Nhịp Khách Tới & MèoReview

Tài liệu này quy định kiến trúc **Sảnh Quán 2.5D** (`ui/new/ui_dining_hall.jpg`), cơ chế **mua tối đa 6 bàn + nâng cấp thành Bàn Tròn tăng số chỗ ngồi**, **nhịp khách tới theo chỗ trống & Ca mở cửa**, và hệ thống **Nhận xét theo thời gian (*MèoReview*)**.

---

## 1. Bố Cục Sảnh Quán 2.5D & Hệ Thống 6 Bàn Ăn

Sảnh Quán sử dụng góc nhìn **2.5D từ trên nhìn chéo `45°`** với **2 cột $\times$ 3 hàng = tối đa 6 vị trí bàn**, chừa lối đi ở giữa từ cửa ra vào (đáy màn hình) lên quầy ra món (đầu sảnh).

### A. Mở Khóa 6 Vị Trí Bàn (Expansion)
| Vị trí Bàn | Loại vị trí | Cách mở khóa | Giá mở khóa |
| :--- | :--- | :--- | :--- |
| **Bàn 1** *(Trái trên)* | Bàn Thường | Có sẵn lúc đầu | Miễn phí |
| **Bàn 2** *(Phải trên)* | **Bàn VIP / Bệnh Lý cố định** (thảm vàng) | Có sẵn lúc đầu | Miễn phí |
| **Bàn 3** *(Trái giữa)* | Bàn Thường | Mua trực tiếp trên sàn / `Cửa hàng Bếp` | `400 Cá` |
| **Bàn 4** *(Phải giữa)* | Bàn Thường | Mèo đạt Cấp 2 (Lv 6) + Mua bàn | `800 Cá` |
| **Bàn 5** *(Trái dưới)* | Bàn Thường | MèoReview đạt `4.3 ★` + Mua bàn | `1,500 Cá` hoặc `15 Chuông` |
| **Bàn 6** *(Phải dưới)* | **Bàn VIP Mở Rộng thứ 2** | Mèo đạt Cấp 3 (Lv 16) + Mua bàn | `25 Chuông` |

### B. Nâng Cấp Kiểu Bàn (Bàn Vuông → Bàn Tròn tăng Số Chỗ Ngồi)
Mỗi bàn sau khi mở khóa đều có thể **nâng cấp trực tiếp** để chứa nhiều khách ngồi cùng lúc mà không cần làm chật màn hình:

| Cấp Bàn | Kiểu dáng hiển thị | Số khách ngồi / bàn | Giá nâng cấp / bàn | Lưu ý vận hành |
| :-: | :--- | :-: | :--- | :--- |
| **Cấp 1** | **Bàn Vuông Nhỏ** | **1 khách** | Mặc định khi mở bàn | Đầu game, người chơi tự tay Cắt & Ướp nhẹ nhàng |
| **Cấp 2** | **Bàn Chữ Nhật (Bàn Đôi)** | **2 khách** | `500 Cá` | Khách có thể đi theo cặp hoặc ngồi ghép; tăng gấp đôi lượng đơn trên 1 ô sàn |
| **Cấp 3** | **Bàn Tròn Lớn (Bàn Gia Đình)** | **3–4 khách** | `1,200 Cá` hoặc `12 Chuông` | Đón nhóm 3–4 khách cùng lúc; kết hợp cực mượt với **Nấu Tự Động (Món 3★+)** |

> **Tổng sức chứa tối đa của Quán:** Từ **`2 chỗ`** (2 bàn vuông đầu game) $\rightarrow$ mở rộng dần lên tối đa **`18–24 chỗ`** (6 bàn tròn cuối game)!

### C. Quy Tắc Hướng Nhìn Nhân Vật Trong Sảnh 2.5D (Front-View vs Back-View)
Để nhân vật hòa nhập tự nhiên vào góc nhìn `45°` của Sảnh Quán, mỗi thực khách cần có **2 góc nhìn** (`customer/<id>.json` mặt trước & `customer/back/<id>.json` hoặc SVG **phía sau lưng**):
* **Dùng góc nhìn Sau Lưng (`Back-View`):**
  1. Khi khách **bước từ cửa ra vào (đáy màn hình) đi ngược lên lối giữa** tiến về phía bàn.
  2. Khi khách **ngồi ở ghế phía dưới (cạnh gần người chơi)** trên **Bàn Đôi / Bàn Tròn** (`seat.facing === 'up'`) để khách quay mặt vào đĩa đồ ăn đặt trên bàn.
* **Dùng góc nhìn Mặt Trước (`Front-View`):** Khi khách ngồi ở ghế phía trên/bên cạnh của bàn (hướng mặt về phía người chơi), lúc đứng ở quầy đặt món, và lúc rời bàn đi ngược xuống cửa ra về.

---

## 2. Cơ Chế Mở Cửa Theo Ca & Nhịp Khách Tới Theo Thời Gian

### A. Quy Tắc Mở Cửa / Đóng Cửa Quán
* Quán hoạt động theo từng **Ca phục vụ (Cozy Shift)** — **không chạy vô tận 24/7** để có điểm tổng kết cuối ca rõ ràng, nhưng **không khóa năng lượng** (hết ca người chơi bấm `Mở Cửa` chơi ca mới bất cứ lúc nào).
* Khi bấm **`Đóng Cửa`** giữa ca: ngừng đón khách mới bước vào, vẫn cho phục vụ nốt khách đang ngồi để đi chợ / trang trí / nâng cấp tủ lạnh.

### B. Số Lượng Khách Tối Đa Trong 1 Ca (`MaxGuestsPerShift`)
Tỷ lệ thuận trực tiếp với **Tổng số chỗ ngồi hiện có (`totalSeats`)** và **Điểm MèoReview**:

$$\text{MaxGuestsPerShift} = 4 + (\text{totalSeats} \times 2) + B_{\text{review}}$$

* VD đầu game (`2 bàn vuông = 2 chỗ`): `4 + 4 = 8 khách / Ca`.
* VD giữa game (`4 bàn đôi = 8 chỗ` + quán `4.6 ★`): `4 + 16 + 2 = 22 khách / Ca`.
* VD cuối game (`6 bàn tròn = 24 chỗ`): phục vụ nhộn nhịp với nhóm khách + tự động nấu món `3★+`.

### C. Tốc Độ Khách Bước Vào Theo Chỗ Trống (Dynamic Arrival Pacing)
**Càng còn nhiều chỗ trống $\rightarrow$ khách tới càng nhanh:**

| Số chỗ đang trống (`emptySeats`) | Khoảng thời gian giữa 2 lượt khách vào | Trải nghiệm |
| :-: | :-: | :--- |
| `≥ 4 chỗ trống` | **`2 – 3 giây`** / khách (hoặc nhóm 2–3 khách vào thẳng Bàn Tròn) | Quán nhộn nhịp ngay lập tức |
| `2 – 3 chỗ trống` | **`4 – 5 giây`** / khách | Nhịp đều, vừa tay |
| `1 chỗ trống` | **`8 – 12 giây`** / khách | Nhịp thong thả Cozy, không gây áp lực |
| `0 chỗ trống` (Đầy quán) | Tạm dừng spawn đến khi dọn bàn | Chạm thu đồng `Cá` trên bàn để đón khách tiếp |

* **Nút `🔔 Rung Chuông Mời Khách`:** Bấm để **kéo ngay lập tức 1 khách (hoặc 1 nhóm)** vào bàn trống mà không phải chờ đồng hồ.
* **Đợt Đông Khách (Mini Rush Hour):** Khi đã phục vụ qua `50%` số khách của Ca, hiện thông báo *"✨ Giờ ăn đông khách!"* $\rightarrow$ khách kéo vào lấp kín chỗ trống và toàn bộ đơn trong đợt này nhận **`+20% Tip Cá`**.

---

## 3. Hệ Thống Nhận Xét Theo Thời Gian (*MèoReview* — trong Tab `Lịch Sử`)

Lấy cảm hứng từ **Cooksta (*Dave the Diver*)** và **Takeout Reviews (*Animal Restaurant*)**:

1. **Cách sinh Nhận xét:** Sau khi khách ăn xong (`15–30 giây` sau hoặc tại màn hình **Tổng Kết Ca**), 1–2 khách sẽ đăng nhận xét kèm **1★–5★** lên bảng *MèoReview*:
   - *Hoàn Hảo (5★):* *"Cụ Ông Đường Phèn ★★★★★: Cá hấp ít đường rất vừa miệng, cắt chuẩn 200g, sẽ giới thiệu bạn bè!"*
   - *Đạt Chuẩn (3★–4★):* *"Cô Mèo Mướp ★★★★☆: Thịt kho ngon, hơi nhạt một chút nhưng rất ấm bụng."*
   - *Chưa Đạt (1★–2★):* *"Anh Mèo Sinh Viên ★★☆☆☆: Hơi mặn quá tay, mong quán điều chỉnh lại nhé!"*
2. **2 Chỉ số Uy tín (Nguyên tắc Cozy — Không phạt phá tiến trình):**
   - **Điểm Sao Quán (`shopRating` — trung bình 20 đánh giá gần nhất):** Biến động theo thời gian thực để người chơi thấy ngay hiệu quả nấu ăn.
   - **Lượt Yêu Thích / Follow tích lũy (`totalFollowers` — chỉ tăng, không bao giờ giảm):** Dùng làm điều kiện mở khóa Bàn 5, Bàn 6 và danh hiệu Quán.
3. **Ảnh hưởng của `shopRating` lên Lượng Khách:**
   - **`≥ 4.5 ★` (Quán Hot):** Khách tới nhanh hơn **`+25%`**, cộng **`+2` khách/Ca (`B_review = +2`)**, và **`+15%`** xác suất xuất hiện VIP.
   - **`3.5 – 4.4 ★` (Ổn định):** Tốc độ & lượng khách chuẩn (`B_review = 0`).
   - **`< 3.5 ★` (Cần cải thiện):** Khách tới chậm hơn `30%` tạm thời cho đến khi phục vụ tốt kéo sao lên lại.
