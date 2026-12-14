# Đi Chợ 3D • Chuyến dài gấp 5

## Yêu cầu cho phiên Codex tiếp theo

Hãy đọc `AGENT.md` ở gốc dự án và các tài liệu theo thứ tự trong đó. Sau đó **triển khai, chạy thử và bàn giao bản chơi được** theo file này. Người dùng đã duyệt hướng mỹ thuật Blender và Babylon.js. Giữ phong cách Bếp Mèo, tận dụng bộ mẫu đã có. Trọng tâm là làm chuyến đi dài hơn, hồi hộp hơn và có nhiều lựa chọn hơn.

**Bốn yêu cầu chính của người dùng**

1. Tăng chiều dài mỗi tuyến lên đúng **5 lần** so với bản hiện tại.
2. Hiển thị đồng hồ chạy ở đầu màn hình trong lúc chơi.
3. Cho xe chạy nhanh hơn, độ khó tăng dần theo hành trình.
4. Thêm thời tiết có thể nhận thấy trong lúc di chuyển.

Các con số cân bằng, cách tính giờ và tính năng phụ dưới đây là đề xuất để triển khai ngay. Có thể tinh chỉnh sau khi chơi thử. Ghi lại thay đổi và lý do khi bàn giao. Ưu tiên hoàn thành bốn yêu cầu chính trước.

## 1. Điểm bắt đầu

Mở [bản chơi hiện tại](../../HotemberL/assets/market3d/play.html), [thư viện mẫu](../../HotemberL/assets/market3d/index.html) và [hướng dẫn kỹ thuật](../../HotemberL/assets/market3d/README.md). Đọc [thiết kế gốc](README.md), [sơ đồ tuyến](REVIEW.html) và [danh mục](ASSET_LIST.csv). Khi quy định chiều dài hoặc thời gian cũ khác với file này, áp dụng yêu cầu mới cho chế độ dài.

Làm trong `HotemberL/assets/market3d/`. Giữ bản chơi độc lập để duyệt, giữ nguyên ví, kho, dữ liệu lưu và luồng mua hàng của game chính. Không sửa tay `HotemberL/index.html`, không đụng vào `legacy/` hoặc bản HTML mini-game cũ ở gốc.

| File | Việc cần xem |
| --- | --- |
| `lanes.js` | `marketLayout` tạo hàng, `cars` và `rafts` tính vị trí, `contact` xử lý va chạm |
| `play.js` | Dựng cảnh, camera, đồng hồ mô phỏng, chuyển trạng thái, nhận thưởng và kết quả |
| `play.html` | Thanh trên, menu, phím chạm và tuỳ chọn trợ năng |
| `viewer.js` | Ánh sáng, vật liệu, tái dùng lưới và giới hạn chi phí dựng hình |
| `bundle.py`, `catalog.js` | Dữ liệu được sinh lại từ tài liệu. Đặt cấu hình mới ở nguồn bền vững để chạy lại bundle không mất thay đổi |
| `test_routes.js`, `check_assets.py` | Bài thử tìm đường và phát lại trong Chrome có giả định về chiều dài, vị trí bè, quà và số tuyến cũ |

## 2. Chiều dài và nhịp chơi

Đặt **Chuyến dài** làm lựa chọn mặc định. Đề xuất giữ **Chuyến nhanh** để chơi ngắn và so sánh. Cả hai dùng chung 18 tên tuyến. Ghi lại mốc gốc cố định để chạy lại công cụ tạo dữ liệu nhiều lần vẫn cho cùng chiều dài.

Đếm theo số bước tiến từ sân ở hàng 0 tới cổng ở hàng `goal`. Với tuyến dài, `goal = 5 × goalGốc` và tổng số hàng bao gồm sân là `goal + 1`. Chỉ có một sân và một cổng. Mỗi hàng nghỉ, cầu hay điểm chuyển vùng đều nằm trong ngân sách này.

| Tuyến | Gốc → dài | Tuyến | Gốc → dài |
| --- | --- | --- | --- |
| 01 Giỏ rau đầu ngày | 16 → 80 | 10 Gặt lúa | 20 → 100 |
| 02 Chuyến chum men | 18 → 90 | 11 Cổng nhà sấy | 19 → 95 |
| 03 Chuyến sen sớm | 18 → 90 | 12 Phiên đèn giấy | 19 → 95 |
| 04 Đường ra đồng | 16 → 80 | 13 Ngày hái quả | 19 → 95 |
| 05 Lối qua nương | 17 → 85 | 14 Ngõ lò ven nước | 20 → 100 |
| 06 Giờ mở sạp | 16 → 80 | 15 Hội đua thuyền | 20 → 100 |
| 07 Bưởi sau mưa | 19 → 95 | 16 Con nước về | 19 → 95 |
| 08 Chuyến giao lò | 19 → 95 | 17 Hội trà mới | 22 → 110 |
| 09 Ngược con nước | 17 → 85 | 18 Đêm chợ dài | 18 → 90 |

Chia chuyến dài thành 5 chặng, mỗi chặng dài bằng số bước tuyến gốc. Ghép các cụm làn hoàn chỉnh vừa khít độ dài. Dùng hàng nghỉ để bù phần thiếu. Không cắt đôi sông, cụm xe hay đoạn báo đèn. Chặng 1–4 kết thúc trên bờ an toàn. Cho phép người chơi đứng quan sát trước khi vào cụm tiếp theo.

| Chặng | Ví dụ cho tuyến 01 | Hệ số tốc độ xe đề xuất |
| --- | --- | --- |
| 1 · Hàng 1–16 | Rời sân, lách vườn bưởi, học đọc hướng xe đạp, trời trong | ×1,10 |
| 2 · Hàng 17–32 | Qua xóm lò, đổi chiều xe, chọn lối gần Cá hoặc lối ít phải chờ, mây kéo tới | ×1,20 |
| 3 · Hàng 33–48 | Ra bến, mưa nhẹ, chọn cầu vòng xa hoặc canh bè để lấy phiếu | ×1,30 |
| 4 · Hàng 49–64 | Qua đồng, gió làm nghiêng cỏ, hai làn ngược chiều có đảo nghỉ | ×1,40 |
| 5 · Hàng 65–80 | Phố chợ sau mưa, đoàn xe và đèn tín hiệu, khoảng thở trước cổng | ×1,50 |

Đây là kịch bản mẫu cho một tuyến. Giữ đặc trưng riêng của cả 18 tuyến. Ví dụ Hội đua thuyền tập trung vào bè và bến, Hội trà mới thiên về đường đồi và sương, Đêm chợ dài dùng đèn lồng và mặt đường ướt. Tránh lặp nguyên một chuỗi 5 lần hoặc áp cùng lịch thời tiết cho mọi chuyến. Mỗi chặng có ít nhất một quyết định về hướng đi hoặc thời điểm xuất phát. Thử lại cùng tuyến phải tái hiện được bố cục và thời tiết cho người chơi học đường.

## 3. Đồng hồ trên đầu màn hình

- Mặc định **đếm tăng** từ 00:00, định dạng phút và giây. Hiện liên tục ở thanh trên cùng, canh giữa, số có độ rộng cố định. Giữ tiến độ, Cá, vé và nút nghỉ dễ đọc. Ở chiều ngang 320 px hoặc chữ lớn, cho phép tách hai dòng.
- Ví dụ khi đang chơi, dòng trên hiện **Chặng 3/5 · 01:24 · Tạm dừng**, dòng dưới hiện **41/80 · 20 Cá · Vé 10%** và thanh tiến độ 5 đoạn.
- Bắt đầu lúc bấm Đi chợ. Thời gian đứng đợi xe và trôi trên bè vẫn tính. Dừng khi tạm nghỉ, chuyển tab, khoá màn hình hoặc kết thúc. Tiếp tục không cộng thời gian vắng mặt. Thử lại từ đầu đặt về 00:00.
- Dùng đồng hồ đơn điệu theo thời gian chơi thực. Biến `t` hiện chạy theo bước mô phỏng bị giới hạn khi tụt khung hình. Kiểm tra riêng để đồng hồ hiển thị không chậm trên máy yếu. Giữ chuyển động vật lý và va chạm đồng bộ.
- Hiện thời gian cuối ở bảng kết quả, kèm số hàng và quà. Không xử thua vì đi chậm. Nếu thêm huy chương thời gian, hãy lấy mốc từ các lượt thử thực tế cho từng tuyến. Chế độ đếm ngược có thể làm sau.

## 4. Tăng độ khó nhưng vẫn có đường qua

- Tốc độ cơ sở của làn thường hiện khoảng 1,30–1,74 ô/giây. Tính hệ số theo chặng chứa làn, giữ vận tốc ổn định khi xe đã vào tầm nhìn. Đặt trần thử nghiệm 2,6 ô/giây. Hiển thị dấu hướng từ sớm để người chơi có ít nhất 1,2 giây nhận biết trước khi xe tới cột mèo.
- Kiểm tra riêng làn đèn `s`. Hàm `cars` hiện tính chuyển động theo chu kỳ 8 giây, nên chỉ nhân trường `speed` sẽ bỏ sót loại này. Đồng bộ pha đèn với xe thật, giữ ít nhất 2,5 giây đi bộ an toàn. Xe đôi `q` cần tính trọn chiều dài đoàn.
- Tăng tốc trước, sau đó mới thử tăng mật độ. Cân lại khoảng cách để có khe qua tối thiểu 1,4 giây cho hai làn liên tiếp hoặc thêm đảo nghỉ. Nếu không thể vượt, đổi pha hoặc giãn xe. Không để xe xuất hiện ngay trên mèo khi vừa vào khung hình.
- Dành chỗ đứng trước sông, chỉ rõ mặt đáp và bờ đón. Chặng cuối có thể đổi hướng bè hoặc xen bè ngắn. Tránh vừa thu hẹp bè vừa tăng tốc và phủ sương ở cùng một điểm. Giữ phản hồi điều khiển nhất quán.
- Mục tiêu thử nghiệm cho một cụm là không buộc chờ quá 4 giây ở hai chặng đầu hoặc 6 giây ở ba chặng sau. Đo cả đường nhanh và đường nhặt đủ quà.

## 5. Thời tiết và cảnh quan

| Thời tiết | Dấu hiệu hình ảnh và âm thanh | Tác động tới cách chơi |
| --- | --- | --- |
| Nắng | Ánh sáng ấm, bóng tán cây, tiếng chim | Tầm nhìn rõ để học nhịp xe |
| Mưa rào | Hạt mưa mảnh, mặt đường sẫm, gợn nước, tiếng mưa nhỏ | Nhấn vạch mép cầu và phản sáng đầu xe, giữ nguyên lực nhảy |
| Sương sớm | Mờ dần ở xa, nền xanh xám, tiếng bến sông | Mũi tên và tín hiệu âm thanh báo hướng trước khi xe vào màn hình, luôn có tín hiệu nhìn thấy |
| Gió đồng | Cờ, ngọn lúa, lá rơi và gợn nước cùng hướng | Cho biết chiều trôi của bè ở cụm sông kế tiếp, không đẩy mèo ngoài ý muốn |
| Sau mưa hoặc chạng vạng | Mây mở, vũng nước phản sáng, đèn lồng bật dần | Làm nổi bật điểm nghỉ, quà và cổng cuối |

Mỗi chuyến có ít nhất hai trạng thái thời tiết. Chuyển dần trong 2–4 giây tại vùng an toàn. Tách thời tiết khỏi giờ trong ngày để có thể phối mưa ban đêm, nắng sớm hoặc sương ở đồi. Không che mặt mèo, vạch làn, xe, vé, bè hoặc đồng hồ. Tắt chuyển động thì bỏ hạt và rung, giữ bảng màu và ký hiệu. Tắt âm thanh vẫn phải chơi được.

## 6. Phần thưởng và hiệu năng

- Mặc định giữ tổng thưởng tối đa 50 Cá và một phiếu 10% cho cả chuyến. Đặt một Cá ở mỗi chặng và phiếu ở nhánh tùy chọn chặng 3. Chặn nhặt lặp khi đi lùi. Thua hoặc bỏ qua giữ cách xử lý của bản thử hiện tại.
- Tách vị trí quà khỏi chỉ số cụm cũ. `data.prizes[index]` chỉ có 6 giá trị. Không dùng chỉ số của 25 cụm để đọc trực tiếp mảng này. Cập nhật cả mốc kết thúc đang gắn cứng `group:5`.
- Giữ dữ liệu nhẹ cho toàn tuyến. Chỉ dựng và cập nhật cảnh quanh camera, tái dùng xe, cây và hạt thời tiết. Khi quay lại, khôi phục trạng thái quà và tính vị trí xe, bè từ cùng thời gian mô phỏng. Không để chúng nhảy vị trí khi tái xuất hiện.
- So sánh với bản cũ trên cùng thiết bị. Mục tiêu dưới 100 lệnh vẽ, dưới 60.000 tam giác nhìn thấy, tối đa 24 vật liệu môi trường và thời gian khung hình ở phân vị 95 dưới 33,3 ms trên thiết bị mục tiêu. Nếu quá tải, giảm hiệu ứng xa trước. Ghi rõ phần nào mới đo giả lập.

## 7. Điều kiện bàn giao

1. Kiểm tra độc lập đủ 18 cặp chiều dài trong bảng. Mỗi tuyến dài có một cổng, 5 chặng, 5 Cá và một phiếu có thể lấy. Không xoá kiểm thử tuyến cũ để làm bài thử mới vượt qua.
2. Cập nhật `test_routes.js` và `check_assets.py`. Thử ít nhất 12 thời điểm bắt đầu cách nhau 0,25 giây cho cả đường nhanh và đường đủ quà trên từng tuyến dài. Phát lại trong trình duyệt với bước 30 và 60 Hz. Thử thêm độ trễ nhập 150 ms và các ranh giới đổi chặng.
3. Kiểm tra đồng hồ sau 10 giây chơi, 5 giây tạm dừng và 3 giây chơi tiếp phải xấp xỉ 00:13. Thử chuyển tab, thua, thắng, bỏ qua, đổi tuyến và chơi lại. Kiểm tra va xe, hụt bè, trôi, lên bờ và lùi qua vùng chuyển thời tiết.
4. Chơi trực tiếp ít nhất ba tuyến đại diện, gồm tuyến 01, 15 và 17. Kiểm tra trời sáng, mưa, sương và đêm ở 320 × 640 và 360 × 800, chữ lớn, thuận tay trái, tắt âm và giảm chuyển động. Không tràn ngang, không lỗi console. Thử lại nhiều lần để phát hiện cảnh hoặc âm thanh còn sót.
5. Từ gốc dự án chạy các lệnh dưới đây. Nếu thay đổi nguồn sinh dữ liệu, chạy lại công cụ tạo dữ liệu trước khi kiểm tra.

~~~powershell
node HotemberL/assets/market3d/test_routes.js
python HotemberL/assets/market3d/check_assets.py game
python HotemberL/build.py
python HotemberL/check.py
~~~

6. Bàn giao đường dẫn chơi trực tiếp, ảnh hoặc clip có đồng hồ và thời tiết, bảng so sánh chiều dài và tốc độ trước/sau, kết quả kiểm thử và những điểm chưa xác minh trên máy thật. Cập nhật hướng dẫn chỉnh độ khó để về sau có thể đổi hệ số, thời tiết và thời gian mà không phải dựng lại asset Blender.
