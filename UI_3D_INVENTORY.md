# Đánh giá khả năng dựng 3D từ 18 màn hình DailyMate

**Trạng thái** — Chờ duyệt phạm vi. Chưa dựng mô hình hoặc thay đổi ứng dụng.

Thư mục [ui](ui/) có 18 ảnh JPG. Trong dự án hiện có [mèo SVG](files/studio/cat/cat.svg), [trang phục](files/studio/cat/outfits/), [đạo cụ](files/studio/cat/props/) và [bếp SVG](files/studio/kitchen/scene.svg). Chưa tìm thấy tệp 3D gốc trong dự án. Các mẫu 2D giúp xác định màu, dáng, vị trí và cách chia bộ phận. Nếu cần xoay tự do, vẫn phải dựng hình khối, vật liệu và khung xương 3D.

## Phạm vi đề xuất để duyệt

| Gói | Màn hình | Khả năng và giới hạn |
|---|---|---|
| A · Bếp và cửa hàng | 12, 18 | Cao cho đồ vật cứng. Mèo và quần áo cần duyệt dáng. Hai ảnh có bố cục và góc nhìn khác nhau, nên đặt hai camera. |
| B · Tủ lạnh và đi chợ | 13, 14, 16 | Cao cho tủ, quầy, kệ, giỏ. Trung bình cho thực phẩm. Chỉ kiểm kê được hình đang hiện. |
| C · Gia đình | 01, 02, 17 | Cao cho sân khấu. Trung bình cho ba nhân vật vì tỷ lệ, màu lông và trang phục khác nhau. |
| D · Lớp học | 03–11 | Cao cho bảng và đồ dùng. Có thể dùng chung một bác sĩ mèo. Chỉ có một khung hình của video. |
| E · Nhà hàng | 15 | Cao cho băng chuyền, biển và bàn ghế. Trung bình cho món ăn và tư thế cầm bát, đũa. |

Các mức trên đánh giá khả năng dựng mới theo phong cách minh họa, nhìn từ camera gần với ảnh. Không thể khôi phục chính xác mặt khuất, kích thước thật, cấu trúc lưới, bản đồ vật liệu, khung xương hay chuyển động gốc chỉ từ JPG. Chữ, giá tiền, thẻ chọn, nút và biểu đồ nên làm bằng giao diện 2D để dễ cập nhật.

## Đối chiếu từng ảnh

Bấm tên màn hình để mở ảnh gốc. Số thứ tự theo tên file tăng dần. Một vật xuất hiện ở nhiều màn có thể dùng lại.

| STT | Ảnh | Thành phần nhìn thấy | Phương án |
|---|---|---|---|
| 01 | [Chi tiết hồ sơ](ui/1796962055372_264229285440552228_3898167534376352663_d27f76c42f771a9dbe1c65174ded5ec9.jpg) | Mèo yếm xanh, giày và bục gỗ tròn | Dùng dáng mèo hiện có, thêm túi, giày và bục. |
| 02 | [Hồ sơ gia đình](ui/1796962055487_264229285440552228_3898167534376352663_df2c8811bc7dbb56cb9ed58cd0282676.jpg) | Sân khấu, rèm, thảm, mèo bố, mèo cam, mèo con đen trắng | Dựng sân khấu và ba ngoại hình. Cần suy đoán mặt sau, phần đuôi và tỷ lệ khi xoay. |
| 03 | [Trò chơi đi chợ](ui/1796962055606_264229285440552228_3898167534376352663_0cdeffea30449524e9ba7cc804471309.jpg) | Bác sĩ mèo, xe đẩy, giỏ, kệ và 6 hình thực phẩm | Dựng xe, giỏ, kệ. Giữ hình thực phẩm dạng thẻ nếu chỉ cần bấm chọn. |
| 04 | [Bảng phân loại GI](ui/1796962055725_264229285440552228_3898167534376352663_9e4da278d22414eb2e8c5877d3483ab1.jpg) | Khung gỗ, chân dung mèo và biểu tượng thực phẩm | Dùng lại mèo bác sĩ. Bảng và dấu chọn phù hợp với UI 2D. |
| 05 | [Giải thích GI](ui/1796962055836_264229285440552228_3898167534376352663_7b6dc0ad0dadef337784673c01d55fda.jpg) | Bác sĩ mèo đeo kính, que chỉ, bảng đôi | Có sẵn áo bác sĩ, kính và que chỉ dạng SVG. Biểu đồ vẽ bằng UI. |
| 06 | [Chỉ số mục tiêu](ui/1796962055942_264229285440552228_3898167534376352663_a33c41dd5a2b3befa7fb7c95669fee7d.jpg) | Bảng điều chỉnh, thước dây, tạ, biểu tượng hoạt động | Dựng được đạo cụ. Thanh trượt và số đo nên để UI xử lý. |
| 07 | [Biến chứng](ui/1796962056048_264229285440552228_3898167534376352663_fd6b51bbbda6c648a8dd18fb515a3d5e.jpg) | Mèo bác sĩ nhắm mắt, bảng và khung giải thích | Dùng chung một nhân vật với hai màn sau, thay biểu cảm, tay và nội dung. |
| 08 | [Tăng đường huyết](ui/1796962056121_264229285440552228_3898167534376352663_70f9e91bd2dd685287a5dda74f89c8ee.jpg) | Mèo chỉ vào ô giữa bảng | Đổi hướng tay, que và ánh mắt. Dùng lại bảng. |
| 09 | [Thiếu insulin](ui/1796962056213_264229285440552228_3898167534376352663_8cd40f0fe8adde2bf9290858e7dc8227.jpg) | Mèo chỉ vào ô đầu tiên | Dùng lại cảnh lớp học. Các hình minh họa y khoa chỉ đủ làm biểu tượng. |
| 10 | [Hành trình học](ui/1796962056327_264229285440552228_3898167534376352663_76fe22915c29d953e05d03c330636aee.jpg) | Đường đi, cờ, cân, máy tính, giỏ rau, hộp cơm | Dựng được vật dụng. Bản đồ và tiến độ nên giữ dạng 2D. |
| 11 | [Bài học có video](ui/1796962056445_264229285440552228_3898167534376352663_562eeb88baa5903cce233eee08b549e2.jpg) | Lớp học, cây, bàn, bảng cuộn, mèo thuyết trình | Dựng lại được khung cảnh đang thấy. Ảnh tĩnh không chứa chuyển động, âm thanh hoặc các khung hình khác. |
| 12 | [Trang chủ](ui/1796962056574_264229285440552228_3898167534376352663_61d39309e71df442f7438aadb66fdc5d.jpg) | Bếp gỗ, cửa vòm, tủ lạnh kem, tủ thuốc, ghế, nồi kim loại, rau củ, mèo đầu bếp | Ưu tiên. Dùng cùng bộ bếp với cửa hàng, thay màu, nồi, trang phục và vị trí. |
| 13 | [Tủ lạnh mở](ui/1796962056676_264229285440552228_3898167534376352663_11fa85efef46f4c3309ac5acb62425fe.jpg) | Cánh phải, kệ, giỏ nguyên liệu, mèo cầm giỏ | Dựng 9 nhóm trong thân tủ và 2 nhóm trên cửa. Mép phải bị cắt. Chưa thể xác nhận cơ cấu cửa giống tủ hai ngăn ở trang chủ. |
| 14 | [Chọn trái cây](ui/1796962056746_264229285440552228_3898167534376352663_83a7051425857a7d4d5d0140c76d6c04.jpg) | Tủ mở làm nền, mèo cầm giỏ, bảng chọn | Dùng lại tủ và mèo. Danh sách ghi 33 loại nhưng chỉ thấy 9 lựa chọn, không đủ mẫu cho cả 33. |
| 15 | [Gợi ý món](ui/1796962056829_264229285440552228_3898167534376352663_553672725b77692a957081abd172c2fd.jpg) | Nhà hàng, biển gỗ treo, băng chuyền, mèo cầm bát và đũa, chảo tôm và hai món hai bên | Dựng tốt phần cơ khí và bàn ghế. Món ăn cần tạo hình mới, hai món sát mép bị cắt. |
| 16 | [Chọn nguyên liệu](ui/1796962056923_264229285440552228_3898167534376352663_e5fc79758c67af86c41f5e21456a5a00.jpg) | Mái bạt, cờ, quầy gỗ, mèo nón rơm, giỏ và khay | Thấy 8 mẫu gồm mực, thịt heo, đậu phụ, tôm, cua, cá ngừ, cá rô phi và cá cơm. Dùng chung giỏ, thay phần bên trong. |
| 17 | [Bữa hôm nay](ui/1796962057001_264229285440552228_3898167534376352663_beea8228b05574657c9881b391eb2a4b.jpg) | Sân khấu gia đình, mèo mặc yếm xanh dương, mũ bếp, thìa | Dùng lại sân khấu hồ sơ gia đình. Ảnh món ăn nhỏ chỉ đủ làm hình tham khảo. |
| 18 | [Cửa hàng bếp](ui/1796962057090_264229285440552228_3898167534376352663_260202e8aa4288f1774680b291c93c9d.jpg) | Bếp xem thử, mèo vẫy tay, 6 vật phẩm | Có mẫu SVG tương tự cho tạp dề dâu, tạp dề cá, mũ thỏ, nồi cam và tủ xanh. Cần thiết kế thêm tạp dề hoàng gia. |

## Mẫu đầu tiên nên duyệt

Chọn gói A và dựng thử một góc bếp có mèo cam, mũ đầu bếp, thìa, hai tạp dề, bàn gỗ, nồi, cửa vòm, tủ lạnh và tủ thuốc. Duyệt hình chính diện cạnh hai ảnh 12 và 18, sau đó xem góc nghiêng 45° để chốt độ dày và phần khuất. Kiểm tra tay cầm thìa, áo khi vẫy tay và khoảng trống khi mở cửa tủ trước khi mở rộng bộ đồ.

Nếu chỉ cần góc nhìn cố định như ảnh điện thoại, có thể giữ SVG chia lớp cho mèo và phông nền. Nếu cần quay camera hoặc xem vật phẩm từ mọi phía, ưu tiên dựng 3D cho các vật đó.
