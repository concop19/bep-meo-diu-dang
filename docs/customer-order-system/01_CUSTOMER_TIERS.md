# 01. Phân Loại Thực Khách & Ánh Xạ 18 Nhân Vật Lottie

Hệ thống chia toàn bộ thực khách thành **3 Tầng rõ rệt**, tăng dần theo độ khó mở khóa, yêu cầu khẩu vị và **mức giá chi trả (`Cá` & `Chuông`)**.

---

## 1. Bảng So Sánh 3 Tầng Thực Khách

| Tiêu chí | Tầng 1: Khách Thường (`REGULAR`) | Tầng 2: Khách VIP Ẩm thực (`CULINARY_VIP`) | Tầng 3: Khách Bệnh Lý (`MEDICAL_VIP`) |
| :--- | :--- | :--- | :--- |
| **Cách mở khóa** | • 4 khách có sẵn lúc đầu<br>• Còn lại mua bằng `Cá` trong `Sổ Thực Khách` (`150–600 Cá`) | • Đạt mốc **Độ Ấm Cúng Bếp** (`Cửa hàng Bếp`)<br>• Hoặc sở hữu **Món 4★–5★** / sưu tầm Gacha | • **BẮT BUỘC mở khóa Kỹ năng / Chứng chỉ Bệnh lý** tương ứng (Tab Bác Sĩ Mèo + Test 30 câu) |
| **Ghế ngồi** | Ghế Thường (Ghế 1, 3, 4) | Ghế VIP cố định (Ghế 2) hoặc tràn sang ghế thường | Ưu tiên **Ghế VIP cố định (Ghế 2)** |
| **Nhóm món gọi** | Món phổ thông (`1★–3★`) trong `ownedRecipes` | Ưu tiên món đặc sản (`3★–5★`) & món tủ trong `ownedRecipes` | **Chỉ gọi Món Đặc Trị** khớp đúng `medicalTag` bệnh trong `ownedRecipes` |
| **Hệ số Giá trả (`M_tier`)** | **`1.0x`** giá gốc món | **`1.8x – 2.5x`** giá gốc món | **`2.5x – 3.5x`** giá gốc món *(cao nhất game)* |
| **Độ rộng Vùng Xanh Ướp** | Rộng (`±18%`) — rất dễ đạt Hoàn Hảo | Trung bình (`±12%`) — cần ướp khéo | Chuẩn mực (`±10%`) — đúng vị trị liệu (VD: ít đường / ít muối) |
| **Thưởng thêm khi Hoàn Hảo** | `+50% Tip Cá`, `+20 EXP Mèo` | `+50% Tip Cá`, `20%` rơi `1 Chuông`, kích hoạt **Chúc Phúc Mèo** | `+50% Tip Cá`, `35%` rơi `1–2 Chuông`, **`2x EXP Mèo`**, tỷ lệ rơi `Vé Bí Kíp` |

---

## 2. Ánh Xạ Chi Tiết 18 File Lottie Hiện Có (`D:\work_space\river\customer\`)

### A. Tầng 1 — Khách Thường (`REGULAR` — 10 nhân vật)
*4 nhân vật mở sẵn từ đầu game, 6 nhân vật còn lại mua mở khóa dần bằng `Cá` để đa dạng hóa quán và lấy thưởng Bond `Lv 3` / `Lv 5`.*

| STT | File Lottie (`customer/*.json`) | Tên hiển thị | Trạng thái mở khóa | Khẩu vị ưa thích (Sweet Spot) | Món tủ (Bond Lv 3 tặng) |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 1 | `kitten.json` | **Mèo Con Yếm Xanh** | Có sẵn (Free) | Ngọt nhẹ, ít cay | Canh Rau Củ Thanh Mát |
| 2 | `tabby_girl.json` | **Cô Mèo Mướp** | Có sẵn (Free) | Đậm đà, Ngọt thịt | Thịt Kho Gia Đình |
| 3 | `boy_child_but_chi.json` | **Bé Bút Chì** | Có sẵn (Free) | Mặn vừa, Ngọt dịu | Trứng Chiên Thịt Băm |
| 4 | `girl_child_no.json` | **Bé Nơ Hồng** | Có sẵn (Free) | Chua thanh, Mát | Canh Chua Cá Lóc |
| 5 | `boy_toddler_bong.json` | **Bé Bông** | Mua `150 Cá` | Nhạt dịu, Mềm | Cháo Cá Hồi Bí Đỏ |
| 6 | `girl_toddler_sua.json` | **Bé Sữa** | Mua `150 Cá` | Ngọt thanh, Nhạt | Súp Gà Ngô Ngọt |
| 7 | `brother.json` | **Anh Mèo Sinh Viên** | Mua `250 Cá` | Đậm đà, Cay nhẹ | Mực Xào Nấm Rau Củ |
| 8 | `sister.json` | **Chị Mèo Văn Phòng** | Mua `250 Cá` | Chua thanh, Ít béo | Salad Bò Xào |
| 9 | `boy_youth_beat.json` | **Chàng Trai Beat** | Mua `400 Cá` | Cay nồng, Đậm vị | Tôm Hấp Bia Sả Ớt |
| 10 | `girl_youth_may.json` | **Cô Gái Mây** | Mua `400 Cá` | Thanh mát, Chua ngọt | Gỏi Cuốn Tôm Thịt |

---

### B. Tầng 2 — Khách VIP Ẩm Thực (`CULINARY_VIP` — 4 nhân vật)
*Mở khóa nhờ **Trang trí Cửa Hàng Bếp (`Độ Ấm Cúng`)** và **Sở hữu món 4★–5★**.*

| STT | File Lottie (`customer/*.json`) | Tên hiển thị | Điều kiện mở khóa | Hệ số giá (`M_tier`) | Buff Chúc Phúc khi Hoàn Hảo |
| :-: | :--- | :--- | :--- | :-: | :--- |
| 11 | `mother.json` | **Cô Mèo Nội Trợ VIP** | Độ Ấm Cúng ≥ `150` + Có `Bộ Nồi Gang Cam` | `1.8x` | Giảm `10%` hao hụt khi Cắt gram (3 lượt) |
| 12 | `woman_adult_la.json` | **Quý Cô Lá Xanh** | Độ Ấm Cúng ≥ `250` + Có `Tủ Lạnh Xanh Bơ` | `2.0x` | `+20% Cá` cho món có rau củ (3 lượt) |
| 13 | `man_adult_moka.json` | **Đầu Bếp Phê Bình Moka** | Sở hữu ít nhất `2 món 4★` từ Gacha | `2.2x` | Tăng `+15%` độ rộng Vùng Xanh Ướp (3 lượt) |
| 14 | `father.json` | **Quý Ông Vest Đỏ** | Độ Ấm Cúng ≥ `500` + Có `Tạp dề Hoàng Gia` | `2.5x` | `+30% Cá` toàn bộ đơn hàng (3 lượt) |

---

### C. Tầng 3 — Khách Bệnh Lý (`MEDICAL_VIP` — 4 nhân vật)
*Chỉ xuất hiện sau khi người chơi **mở khóa Kỹ năng / Chứng chỉ Y tế tương ứng** tại Tab Bác Sĩ Mèo. Giá trả đắt nhất game vì đòi hỏi chuyên môn & món đặc trị.*

| STT | File Lottie (`customer/*.json`) | Tên hiển thị | Bệnh lý (`condition`) | Kỹ năng / Chứng chỉ cần mở | Hệ số giá (`M_tier`) | Nhóm món khách tự gọi (`medicalTag`) |
| :-: | :--- | :--- | :--- | :--- | :-: | :--- |
| 15 | `grandpa.json` | **Ông Cụ Ấm Cổ** | **Bệnh Ho / Viêm họng** (`cough`) | Chứng chỉ **Chăm sóc Hô hấp** (Test 30 câu) | **`2.5x`** | `tri_ho` (Lê chưng đường phèn, Cháo hành tía tô, Canh gừng mật ong...) |
| 16 | `grandma.json` | **Bà Cụ Dịu Dàng** | **Đau Dạ dày** (`stomach`) | Chứng chỉ **Dinh dưỡng Dạ dày** (Test 30 câu) | **`2.8x`** | `da_day` (Cháo nghệ cá lóc, Canh bí đỏ thịt băm, Súp khoai tây mềm...) |
| 17 | `woman_senior_mai.json` | **Cụ Bà Hoa Mai** | **Cao Huyết áp** (`hypertension`) | Chứng chỉ **Tim mạch & Ít Muối** (Test 30 câu) | **`3.0x`** | `it_muoi` (Cá hồi áp chảo chanh dây, Canh rau ngót nấm, Đậu hũ hấp nấm...) |
| 18 | `man_senior_tra.json` | **Cụ Ông Đường Phèn** | **Đái Tháo Đường** (`diabetes`) | Chứng chỉ **Đường Phèn — GI Thấp** (Test 30 câu) | **`3.5x`** | `gi_thap` (Cá hấp gừng gạo lứt, Ức gà bông cải, Đậu phụ sốt cà ít đường...) |

---

## 3. Quy Tắc Chuyển Giao Khi Mở Khóa Kỹ Năng Bệnh Lý

Ngay khoảnh khắc người chơi vượt qua Bài Test Chứng chỉ (30 câu chia 3 chặng 10 câu) cho một bệnh lý $X$:
1. **Cập nhật cờ mở khóa:** Thêm `X` vào mảng `unlockedMedicalSkills` trong Save State.
2. **Tặng ngay 2 Công thức Đặc trị khởi đầu của bệnh $X$** vào `ownedRecipes` (đảm bảo khi khách bệnh $X$ bước vào quán lần đầu tiên, người chơi **chắc chắn có sẵn công thức để nấu**).
3. **Kích hoạt Lượt khách chào mừng (Guaranteed First Visit):** Lần bấm `Mở cửa` quán tiếp theo, vị Khách Bệnh Lý vừa mở khóa sẽ **chắc chắn xuất hiện ngay ở Ghế VIP (Ghế 2)** kèm hộp thoại giới thiệu món đặc trị và mức thưởng cao!
