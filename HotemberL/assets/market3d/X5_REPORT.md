# Đi Chợ 3D · Bản thử X5

[Mở bản chơi](play.html) · [Chỉnh độ khó và thời tiết](README.md)

## So sánh 18 tuyến

Độ dài tính theo bước tiến từ sân đến cổng. Tốc độ tính bằng ô/giây khi xe chạy, làm tròn hai chữ số. Khoảng tốc độ lấy từ các làn có mặt trên từng tuyến. Hệ số áp dụng cho từng loại xe theo chặng, nên xe của hai loại khác nhau có thể nhanh chậm khác nhau.

| Tuyến | Bước gốc | Bước X5 | Tốc độ gốc | Tốc độ X5 |
|---|---:|---:|---:|---:|
| 01 · Giỏ rau đầu ngày | 16 | 80 | 1,30 | 1,43–2,31 |
| 02 · Chuyến chum men | 18 | 90 | 1,62 | 1,78–2,43 |
| 03 · Chuyến sen sớm | 18 | 90 | Không có xe | 1,99–2,32 |
| 04 · Đường ra đồng | 16 | 80 | 1,33 | 1,46–2,23 |
| 05 · Lối qua nương | 17 | 85 | 1,65 | 1,82–2,48 |
| 06 · Giờ mở sạp | 16 | 80 | 1,49–1,74 | 1,64–2,60 |
| 07 · Bưởi sau mưa | 19 | 95 | 1,30 | 1,43–2,48 |
| 08 · Chuyến giao lò | 19 | 95 | 1,62–1,65 | 1,78–2,48 |
| 09 · Ngược con nước | 17 | 85 | Không có xe | 1,99–2,49 |
| 10 · Gặt lúa | 20 | 100 | 1,33 | 1,46–2,23 |
| 11 · Cổng nhà sấy | 19 | 95 | 1,49–1,65 | 1,64–2,48 |
| 12 · Phiên đèn giấy | 19 | 95 | 1,49–1,74 | 1,64–2,60 |
| 13 · Ngày hái quả | 19 | 95 | 1,30 | 1,43–2,31 |
| 14 · Ngõ lò ven nước | 20 | 100 | 1,62–1,65 | 1,78–2,48 |
| 15 · Hội đua thuyền | 20 | 100 | Không có xe | 1,99–2,32 |
| 16 · Con nước về | 19 | 95 | 1,33 | 1,46–2,23 |
| 17 · Hội trà mới | 22 | 110 | 1,65 | 1,82–2,48 |
| 18 · Đêm chợ dài | 18 | 90 | 1,49–1,74 | 1,64–2,60 |

## Kết quả kiểm thử

- `node test_routes.js` kiểm tra 18 cặp chiều dài và 432 trường hợp mỗi chế độ. Trong các lượt X5, thời gian chờ chủ động dài nhất trước một cụm là 3,2 giây. Phép đo loại trừ thời gian đi ngang và độ trễ khởi hành.
- `python check_assets.py game` chạy trong Chrome headless. 36 lượt gốc thành công. X5 hoàn thành 18 tuyến × 12 pha khởi hành × 2 cách đi × 2 tần số, tổng 864 lượt. Lặp lại thành công cả 864 lượt với luồng phím dịch muộn 150 ms. Đây là độ trễ cố định, chưa thử độ trễ ngẫu nhiên từng phím.
- Bộ phát lại chạy luật di chuyển và va chạm của trò chơi. Ba tuyến 01, 15 và 17 còn được dựng hình theo từng thao tác chạm mô phỏng đến cổng. Cả ba đạt 50 Cá và phiếu 10%. Ảnh chụp từ đường nhặt quà hiển thị thời gian mô phỏng của lượt phát lại.
- `python check_assets.py live` đã chạy với đồng hồ thực. Sau 10 giây chơi, 5 giây nghỉ và 3 giây tiếp tục, kết quả là **00:13** (13.031 ms). Bàn phím hoạt động với vòng lặp hiển thị thực trên tuyến 01, 15 và 17. Khi chuyển sang Chuyến nhanh, tuyến 17 trở về 22 bước và đồng hồ về 00:00.
- Đã kiểm tra chuyển chặng, lùi về vùng cũ, quà đã lấy, va xe, cây chắn, trượt bè, trôi bè, lên bờ, thử lại và bỏ qua. Kiểm tra đồng hồ khi ẩn trang bằng sự kiện mô phỏng. Đã thử âm thanh và giảm chuyển động qua trạng thái điều khiển. Không ghi nhận lỗi console hoặc tràn ngang trong các phép thử 320 × 640 và 360 × 800.
- `python HotemberL/build.py` và `python HotemberL/check.py` chạy từ gốc dự án, cả hai thoát mã 0. Bản độc lập không ghi vào ví, kho hay dữ liệu lưu của game chính.

## Chi phí dựng cảnh

Chrome headless trên Windows dùng SwiftShader. Mỗi dòng là giá trị lớn nhất ở 90 điểm mẫu, gồm 5 điểm trên mỗi tuyến. Mẫu X5 lấy ở giữa các chặng. Mẫu gốc và Chuyến nhanh dùng cùng vị trí của bài thử cũ.

| Bản | Tam giác nhìn thấy | Lệnh vẽ | Vật liệu |
|---|---:|---:|---:|
| Gốc | 54.150 | 64 | 22 |
| Chuyến nhanh | 54.150 | 68 | 22 |
| Chuyến dài X5 | 57.436 | 60 | 22 |

Ở sân tuyến 01, sau 60 khung làm nóng, p95 của 50 khoảng khung hình tiếp theo là 44,1 ms cho Chuyến nhanh và 40,4 ms cho X5. Cả hai vượt mục tiêu 33,3 ms trên bộ dựng phần mềm. Khi phát lại một thao tác mỗi khung hình, p95 từ lúc gọi vẽ đến khung kế tiếp lần lượt là 58,7 / 167,3 / 144,2 ms cho tuyến 01 / 15 / 17. Đây là phép thử tải bằng thao tác tăng tốc, không phải tốc độ khi chơi bình thường.

**Còn cần xác minh trên Android tầm trung.** ADB không thấy thiết bị kết nối. Chưa xác nhận 30 FPS, khóa và mở màn hình thật, độ rõ của âm thanh, thời gian nhận biết hướng xe 1,2 giây và cảm giác điều khiển khi chơi tay. Khi có máy, ghi mẫu máy, phiên bản Chrome, p95 khi di chuyển qua ranh giới chặng và kết quả thử trực tiếp trên ba tuyến đại diện.

## Ảnh phát lại

[Chọn chế độ](preview/x5-menu-320.png) · [Nắng](preview/x5-sun-360.png) · [Mưa](preview/x5-rain-360.png) · [Gió](preview/x5-wind-320.png) · [Sương](preview/x5-fog-320.png) · [Đêm](preview/x5-night-360.png)
