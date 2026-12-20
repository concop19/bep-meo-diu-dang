# Bếp Mèo Dịu Dàng

Mở index.html bằng Chrome hoặc Edge. Bản HTML chơi ngoại tuyến, dựa trên GAME_PLAN.md. Tab Đơn hàng bắt đầu với Bút Chì gọi cá hấp gừng. Kéo vạch trên thớt đến 200 g rồi chỉnh bốn vị theo đơn. Hoàn hảo được thêm tiền tip, 20 EXP và 2 tim.

## Dữ liệu trò chơi

- model.js định nghĩa trạng thái mới, danh mục khách và món, quy tắc tạo đơn, tiến hóa, thưởng và nhật ký. Một người chơi cục bộ có mã riêng và tên quán. Các mèo Lottie là khách NPC, không có hồ sơ sức khỏe người chơi.
- localStorage dùng khóa `hotember.diner.academy.v2`. Bản phát triển bắt đầu quán mới, không đọc hay xóa dữ liệu của khóa cũ `hotember.diner.v1`. Không nhập dữ liệu gia đình từ hotember.demo.1. Bản lưu gắn với trình duyệt và vị trí file. Chơi từng tab để tránh ghi đè. Chỉ dùng nút chơi lại nếu muốn xóa tiến trình quán này.
- currencies giữ Cá, Chuông, Vé và gia vị. fridgeGrams ánh xạ mã nguyên liệu sang gram. ingredients.json là danh mục 400 mục tĩnh. Hình ảnh và dữ liệu Lottie nằm ngoài bản lưu.
- counter.queue lưu mã khách, mã món, lần sai và phần cắt, gia vị đang chỉnh. Ghế thứ hai dành cho VIP. Chỉ trừ gram khi phục vụ. Sai hai lần khách rời quầy. Nhật ký giữ 80 lượt mới nhất.
- unlockedCustomers và customersBond giữ khách đã mở và tim. recipes giữ sao và mảnh. cat giữ EXP và kỹ năng. owned và look tách vật phẩm sở hữu khỏi đồ đang mặc.
- dailyStreak tính ngày theo UTC+7. Bản tin dùng nội dung cục bộ. Bốn chứng chỉ là thử thách trong game, không dùng cho mục đích y tế.
- Quy ước thử nghiệm gồm đạt 24/30 câu, 4 tim mỗi cấp, kho thiếu tiền được ứng 100 Cá khi còn dưới 85 Cá và trả tối đa 25% doanh thu mỗi món. Một số giá và tỉ lệ thưởng đang dùng để thử cân bằng.
- Bản chơi có 9 công thức và 18 khách. Phần lớn nguyên liệu dùng biểu tượng nhóm, chưa có 400 hình riêng. Chưa có ứng dụng Android, đồng bộ máy chủ hoặc bản tin tự tải.

## Phát triển

Chạy python HotemberL/build.py từ thư mục river để ghép HTML. Cần customer và files. Thư mục legacy chứa mã giao diện cũ và không được đóng gói. Chạy python HotemberL/check.py với Chrome trên Windows và websocket-client để kiểm tra bằng hồ sơ tạm. Ảnh mới ở game-preview. Thư mục preview là ảnh của bản cũ.

## Dọn quán sau ca

Sau tổng kết, chọn **Dọn quán** hoặc quay về bếp và dọn sau. Quán giữ trạng thái đóng cho đến khi người chơi dọn xong, chọn thực đơn và tự mở cửa. Ca trống bỏ qua bước này. Ca chỉ bán mang về cần gom giấy và lau quầy. Mỗi đơn ăn tại bàn được phục vụ thành công tạo một tô. Với ca đang chơi từ bản cũ chưa lưu loại đơn, phần đã phục vụ trước khi cập nhật được tính là ăn tại bàn.

Mỗi bàn đã có khách ăn được dọn riêng, giữ nguyên số bàn trong sảnh. Bát đĩa vào rổ xanh, giấy bẩn và xương vào rổ đỏ. Có thể xếp chồng để tính combo. Lấy khăn lau vết thức ăn rồi dùng miếng chà xà phòng tẩy mỡ. Quầy bán mang về cũng dùng hai lượt lau.

Kéo từng chiếc từ chồng bên trái vào bồn. Nhấn chai nước rửa, dùng miếng chà, mở vòi và giữ dưới dòng nước cho hết bọt. Đặt sang bên phải. Khi hết chồng bẩn, mở nước lạnh, tráng từng chiếc rồi úp bên trái. Chọn chổi, quét từng cụm bụi ra cửa phía dưới, dùng cây lau nhà rồi bật quạt. Phải chờ 8 giây cho sàn khô. Người chơi tự mở ca tiếp theo.

Nâng cấp dụng cụ tại Cửa hàng bếp. Chill không tính giờ. Giờ cao điểm cho 30 giây cộng 12 giây mỗi chiếc và 6 giây cho mỗi bàn sau bàn đầu tiên, hoặc 20 giây nếu chỉ bán mang về. Thời gian bắt đầu từ thao tác đầu tiên, vẫn chạy nếu rời màn hình. Hết giờ chỉ mất thưởng nhân đôi.

Mỗi lượt chà để lại một dải phản sáng đúng hướng tay. Chà đi rồi chà ngược lại tính hai lượt, có thể chà vòng liên tục. Các chấm dưới vết bẩn cho biết tiến độ. Khăn lau nước lèo và thức ăn thừa trong 2 lượt. Miếng chà xà phòng xử lý dầu mỡ trong 3 lượt và vết khô trong 4–5 lượt. Bát đĩa dùng bọt biển, sàn dùng cây lau theo cùng quy tắc. Nước rửa chanh sả giảm vết dầu trên bát đĩa còn 2 lượt. Chạm, giữ yên hoặc rung nhẹ không tính lượt.

Tệp `scrub.js` xử lý đường chà và mức sạch theo từng vùng. Tệp `wash.js` điều khiển lượt dọn, `wash_art.js` vẽ dụng cụ và `wash.css` định dạng màn chơi. `db.wash` lưu tiến độ. Dọn xong nhận 2 EXP và 2 Cá cộng 1 Cá mỗi tô, tối đa 14 Cá trước nhân đôi. Combo tính điểm riêng. Ca kế tiếp được cộng 5% vào tiền tip trước khi làm tròn và tăng tương đối 5% cơ hội gặp VIP đủ điều kiện. Chạy `python check.py --wash` để thử thao tác chạm, ca hỗn hợp, ca 12 tô và tải lại trang.

### Mỹ thuật dọn bàn

Mở [bộ sưu tập](assets/table/index.html) để duyệt 60 hình, bấm vào từng mẫu để mở SVG gốc. Chạy `python make_table_art.py` để tạo lại hình và danh mục từ mã vẽ, rồi chạy `python build.py` để nhúng vào game ngoại tuyến. `python check.py --table-art` kiểm tra 60 hình trên Chrome và xuất ảnh tổng hợp. Mỗi bàn lưu mã hình và vị trí để khi quay lại vẫn thấy đúng vật đã chọn. Muỗng và đũa được gom riêng vào rổ xanh, không làm tăng số tô phải rửa.

## Học viện Bác Sĩ Mèo

Mở mục **Bác sĩ Mèo**, chọn một trong bốn thẻ chứng chỉ. Trong ba khóa mới, xem bài mở đầu và chọn chặng trên bản đồ. Chạm hình nhỏ để đổi tranh lớn và lời giải thích ngay trong bảng. Chặng 4 của Gút có trò đi chợ. Tăng huyết áp và Tim mạch cho phép đọc bài rồi sang chặng tiếp theo, không cần chơi trò chơi. Chặng cuối cho phép khám phá mâm cơm và nhận thưởng. Có thể rời khóa để học xen kẽ. Mỗi kỳ thi có 3 vòng, mỗi vòng 10 câu. Cần đúng ít nhất 24 câu.

| Khóa | Chặng | Khách | Hai công thức |
| --- | ---: | --- | --- |
| Đường Phèn (Đái tháo đường) | 4 | Cụ Ông Đường Phèn | Cá gừng Đường Phèn, đậu phụ hấp rau xanh |
| Gút | 5 | Ông Cụ An Khang | Rau củ hầm thanh, đậu mềm nấu rau củ |
| Tăng huyết áp | 5 | Cụ Bà Hoa Mai | Cá hấp thảo mộc ít muối, canh cải cà chua ít muối |
| Tim mạch | 6 | Bà Cụ Dịu Dàng | Cá hấp rau củ, đậu phụ om cà chua tươi |

Học xong nhận 50 Cá. Thi đỗ nhận 10 Chuông, hai công thức, bằng và khách VIP. Mỗi phần thưởng cấp một lần cho từng khóa. Khi có nhiều khách mới, sảnh ưu tiên lần lượt theo thứ tự nhận bằng, một khách mới mỗi lần mở cửa. Nếu bàn VIP kín, lượt chào mừng tiếp tục chờ chỗ.

### Bảo trì

- `lessons.js` chứa nội dung, nguồn tham khảo, thẻ học, dữ liệu thử thách và 90 câu hỏi của ba khóa mới. Mỗi dòng câu hỏi gồm đề, đáp án đúng, phương án nhiễu và giải thích. Các nguồn được liên kết theo khóa. Số liệu thử thách là ví dụ tính toán, không phải ngưỡng điều trị.
- `academy.js` hiển thị lộ trình, hình minh họa, phản hồi và số liệu ví dụ. 31 tranh PNG 512 × 512 nằm ở `assets/doctor/`, được nhúng ngoại tuyến khi đóng gói. Các hình trong `ACADEMY_IMAGE_PROMPTS.md` được đánh số theo danh sách sản xuất. Hai tranh tim gốc cùng thể hiện dòng máu đi vào tâm thất, nên màn tâm thu dùng sơ đồ mũi tên đi ra. Trên hai hình khớp gần giống nhau, vòng chỉ dẫn đánh dấu tinh thể và vùng viêm. `doctor.js` giữ khóa Đường Phèn và giao diện thi. `model.js` cấp thưởng và `hall.js` điều phối khách.
- Chạy `python build.py` trong HotemberL để đóng gói. Chạy `python check.py --academy` để thử hai cỡ màn hình, tải lại giữa chặng, các mốc 23 và 24, thưởng và lượt chào mừng. Chạy `python check.py --no-shots` để thử luồng toàn game mà không ghi đè các ảnh xem trước.

