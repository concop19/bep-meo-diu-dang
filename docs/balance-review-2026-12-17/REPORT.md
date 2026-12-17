# Bếp Mèo Dịu Dàng · Phụ lục cân bằng S

[Bản kế hoạch để duyệt](https://chatgpt.com/space/page_aecdd0681e6c81918f07cc5a8deff0fd) · [So sánh 85 dòng dữ liệu](comparison.csv) · [Tham số, kết quả và từ điển chỉ số](simulation.json)

Ngày 17/12/2026. Đơn vị tiền là Cá. Mỗi chuỗi kéo dài 30 ca. Đây là thí nghiệm mô phỏng rời rạc chạy riêng trong bộ nhớ, dùng danh mục sản xuất của game. Bản thử chưa được đưa vào trò chơi. Hai tệp kết quả chứa thống kê tổng hợp, không phải mã chạy lại hay nhật ký từng đơn.

## Vì sao chọn S

Mục tiêu là khoảng 30% thời gian phải xử lý nhiều đơn ở nhóm trung bình, còn đủ sức cứu đoàn cho người mới và mua được nâng cấp đầu trong 2–4 ca. S giữ 4 ghế thường, thêm 24 giây ngồi ăn và thưởng đúng hạn cho cả đoàn. Người chơi chậm có thể bật hỗ trợ. Điều chỉnh dựa trên nhiều tiêu chí, không có điểm số khách quan nào đo được độ vui.

| Phương án hoặc nhóm | Phục vụ % | Lỡ vì chờ % | Chồng đơn % | Đủ đoàn % | Thưởng đoàn % | Ca mua ghế | Cá/ca đầu | Cá/ca cuối | Ví cuối |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| A · chậm | 82.5 | 7.53 | 60.57 | 23.53 | 6.69 | 4 | 194 | 674 | 2293 |
| A · trung bình | 97.44 | 0.56 | 44.32 | 93.71 | 91.04 | 3 | 230 | 931 | 5664 |
| P · chậm, hỗ trợ theo 2 ca trước | 82.65 | 1.94 | 43.82 | 96.4 | 34.48 | 3 | 166 | 404 | 338 |
| S · chậm, chọn trợ giúp | 83.7 | 1.03 | 31.96 | 99.8 | 90.04 | 3 | 170 | 426 | 335 |
| S · trung bình | 97.02 | 1.04 | 28.55 | 99.85 | 87.67 | 3 | 194 | 625 | 382 |
| S · nhanh | 99.22 | 0.4 | 16.78 | 100 | 99.9 | 3 | 203 | 681 | 495 |
| S · trung bình, không quay | 99.01 | 0.01 | 29.32 | 100 | 92.47 | 3 | 194 | 649 | 3929 |
| S · trung bình, mua nhanh 240% | 95.57 | 1.09 | 29.55 | 99.87 | 82.89 | 3 | 194 | 603 | 366 |

A là phương án đối chứng trong mô hình mới, không phải bản game đang chạy. P có tên trường noAssist trong dữ liệu, nghĩa là không bật hỗ trợ cố định cho cả hồ sơ chậm. P vẫn tăng thời gian chờ và thưởng sau 2 ca có tỷ lệ phục vụ trung bình dưới 86%. Đổi từ A sang S thay nhiều biến đồng thời. Không quy toàn bộ cải thiện cho riêng một biến.

## Thiết kế phép thử

- Chạy trước công cụ có sẵn với sim_best.json, 10 hạt giống, 40 ca mỗi nhóm. Nhóm chậm trượt trung bình 2,10 kỳ, nhóm trung bình 0,50 kỳ. Loại kết quả này khỏi so sánh chính vì khác danh mục, cách sinh món, lịch khách và cách thu nợ. Công cụ cũ dùng 14 món, không mô phỏng khoản vay mới, còn đặt lại cờ phá sản sau lượt chơi.
- Sử dụng riêng hàm compile_real_data của HotemberL/build.py, không thực hiện đóng gói. Tính giá vốn từ price_per_kg theo gram thực của các nguyên liệu chính đã biên dịch. Danh mục có 2.347 món. Định lượng là của game, không bao gồm mọi thành phần trong công thức ngoài đời.
- Quay từ 40 nguyên liệu xuất hiện nhiều trong các món 1–2 sao có ít nhất 2 nguyên liệu. Xét bộ 4 có đạm thịt hoặc hải sản và rau. Lọc món có vốn 9.000–44.000 VNĐ và tên khác nhau sau chuẩn hóa. Có 1.212 bộ ứng viên trước bước chọn 7 món. Chỉ nhận bộ dùng đủ 4 loại, ít nhất 2 trạm, vốn trung bình 17.500–29.000 VNĐ và tổng ≤3.500 g. Giới hạn 500 lần thử của mô hình. Khi làm game cần danh sách kiểm định sẵn và bộ dự phòng.
- 1.000 lượt kiểm tra riêng đều đạt. Gặp 561 tổ hợp nguyên liệu, 239 mã món. Tủ 1.300–3.490 g, trung vị 2.180 g. Lượt thử đã trừ cộng dồn đủ một suất mỗi món, còn 0 g cả bốn loại. Đây là kiểm tra bộ lọc có điều kiện, không chứng minh quay tùy ý 4 loại luôn ra đủ món.
- Thử 17 cấu hình × 40 hạt giống 0–39 × 3 nhóm × 30 ca. So sánh ngoài tập chọn với 200 hạt giống 20001–20200 mỗi nhóm. Từng nhánh dùng cùng dải hạt giống. Riêng S có 600 quán, 18.000 ca, 237433 lượt dự kiến. Không cộng các nhánh chạy lại vào số người chơi độc lập.
- Tách dòng ngẫu nhiên cho hộp, lịch theo ca và quyết định theo khách. Hạng theo số đơn thành công 0/35/95/180/290. Mỗi ca xếp món theo số suất có thể nấu từ tồn đầu ca, chọn 4–7. Nhập hàng mỗi 100 g trong mô hình. Giữ cùng 7 món, không cấp công thức từ lượt quay để cô lập nhịp và tiền. Bảng cấp cao dựa trên thời gian nấu giả định, chưa chứng minh người thật có thể đạt.
- Thời gian áp lực tính hợp của các khoảng trong X khi có từ 2 đơn thành công cùng tồn tại từ lúc khách đến tới khi nhận món. Tính cả chờ xếp chỗ, bỏ qua đơn bỏ đi và thời gian ngồi ăn. Có thể đánh giá thấp căng thẳng khi lỡ khách. Tỷ lệ phục vụ, lỡ do chờ và tạm dừng chia cho tổng lượt dự kiến. Tiền đầu và cuối lần lượt là trung bình 5 ca đầu và cuối. Số dư sau 30 ca đã trừ mua hàng, trả nợ và nâng cấp.
- Ba hồ sơ có hệ số thời gian 1,32 / 1 / 0,78, cơ hội phải sửa 12% / 5% / 2%, xác suất hoàn hảo khi không sửa 25% / 45% / 70%, phản ứng 4 / 2,5 / 1 giây. Hệ số dự trữ 0,82 / 1,04 / 1,16, xác suất quên nhập hàng 15% / 4% / 0%. Hồ sơ chậm bật hỗ trợ từ ca 3. Không suy rộng cơ cấu người chơi từ ba hồ sơ.
- Khách lẻ tới trong 91% đầu của ca, có dao động. Chuông rút sớm 6 giây, xác suất sử dụng 35% / 60% / 85%. Đoàn nằm trong tổng khách. Mô hình xử lý tuần tự theo lượt đến, một bếp. Thời gian nấu dao động ±17%, sửa tăng 45%. Mua nhanh thêm 3 giây mỗi đơn thiếu, tính tiền từng đơn thay vì giỏ gộp. Số giao dịch thực tế có thể thấp hơn.
- Bot giữ 100 Cá cộng nợ vay và phần dự phòng kỳ tới trước khi mua, tối đa một nâng cấp hoặc lượt quay mỗi ca. Ưu tiên ghế 5, tủ 7 kg, ghế 6–7 từ hạng 3, sau đó quay. Không thử gói 10, trang trí, mô hình kiếm tiền thật, hàng hiếm, tương tác VIP hay buff thời tiết. Tiền còn lớn nếu không quay. Nên thử thêm lựa chọn tiêu tiền tự nguyện trước khi tăng giá.
- Kiểm tra ghế cố định sử dụng nhóm trung bình và khóa số ghế hiệu dụng mỗi ca. Bot vẫn trích tiền theo cùng quy tắc nâng cấp. Tỷ lệ lỡ do chờ khi có 2/4/5/6 ghế là 13,37% / 3,93% / 1,20% / 0,20%. Phép thử này đo tải, không dùng để tính thời gian hoàn vốn.
- Thử cực hạn bằng cách xóa ví và tồn kho ngay trước ca 5, 15, 25 rồi ép có đoàn. Đây chỉ là cú sốc giả lập. Ba nhóm phát sinh 7134 lượt ứng thiếu theo từng đơn. 28/200 quán chậm còn quá hạn sau ca 30. Tập mới 30001–30200 so sánh khấu trừ 35% và 40% cho kết quả 18/200 quán chậm còn nợ ở cả hai. Chọn 35% để giữ vốn. Không có ca trống trong tập S chính và thử cực hạn. Mô hình đếm theo số ca chạy, nên quy tắc bỏ qua ca trống cần kiểm tra riêng khi triển khai.
- Với quán chậm, 15,28% lượt dự kiến chưa chuyển thành khách vì thiếu hàng hoặc tiền. Khi thử thật, ưu tiên làm rõ gợi ý nhập hàng, đồng thời thử xem bảng dự báo số suất có giúp giảm dưới 10% hay không. Nhóm nhanh đạt thưởng 99,9%, nên thử mục tiêu phụ tự chọn thay vì tăng độ khó cho tất cả.

## So sánh 17 cấu hình trên tập chọn

| Mã | Khách theo hạng | Chồng đơn trung bình % | Đủ đoàn nhóm chậm % | Ca mua ghế trung bình (trung vị) | Ví cuối nhóm trung bình |
|---|---|---:|---:|---:|---:|
| A | 7 / 11 / 15 / 20 / 26 | 44.88 | 24.43 | 2 | 6021 |
| B | 7 / 10 / 13 / 16 / 20 | 26.53 | 88.92 | 3 | 627 |
| C | 7 / 10 / 13 / 17 / 21 | 29.51 | 73.3 | 2.5 | 410 |
| D | 7 / 10 / 13 / 17 / 21 | 34.16 | 72.24 | 3 | 413 |
| E | 7 / 10 / 13 / 17 / 21 | 30.23 | 87.5 | 2.5 | 401 |
| F | 7 / 10 / 13 / 16 / 20 | 30.79 | 82.95 | 2 | 382 |
| G | 7 / 10 / 13 / 17 / 20 | 29.33 | 71.66 | 2 | 412 |
| H | 7 / 10 / 13 / 17 / 21 | 29.94 | 87.38 | 2 | 392 |
| I | 7 / 10 / 13 / 17 / 21 | 30.89 | 87.59 | 3 | 411 |
| J | 7 / 10 / 13 / 17 / 21 | 30.12 | 92.82 | 2 | 376 |
| L | 7 / 10 / 13 / 17 / 21 | 30.82 | 92.84 | 2.5 | 393 |
| M | 7 / 10 / 13 / 17 / 21 | 29.55 | 95.11 | 2.5 | 338 |
| N | 7 / 10 / 13 / 17 / 21 | 26.64 | 94.68 | 2.5 | 358 |
| P | 7 / 10 / 13 / 17 / 21 | 28.69 | 95.3 | 2.5 | 386 |
| Q | 7 / 10 / 13 / 17 / 21 | 28.6 | 99.88 | 2.5 | 391 |
| R | 7 / 10 / 13 / 17 / 21 | 28.6 | 100 | 2.5 | 391 |
| S | 7 / 10 / 13 / 17 / 21 | 28.6 | 100 | 2.5 | 391 |

Các nhánh dùng số lần thử và hạt giống như nhau. Xem đầy đủ các biến, bao gồm giá, nợ, thời gian chờ, hỗ trợ và số ghế, trong simulation.json. Các hành vi chưa mô phỏng cần được xác nhận theo tiêu chí chơi thử ở bản kế hoạch.
