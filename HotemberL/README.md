# Bếp Mèo Dịu Dàng

Mở index.html bằng Chrome hoặc Edge. Bản HTML chơi ngoại tuyến, dựa trên GAME_PLAN.md. Tab Đơn hàng bắt đầu với Bút Chì gọi cá hấp gừng. Kéo vạch trên thớt đến 200 g rồi chỉnh bốn vị theo đơn. Hoàn hảo được thêm tiền tip, 20 EXP và 2 tim.

## Dữ liệu trò chơi

- model.js định nghĩa trạng thái mới, danh mục khách và món, quy tắc tạo đơn, tiến hóa, thưởng và nhật ký. Một người chơi cục bộ có mã riêng và tên quán. Các mèo Lottie là khách NPC, không có hồ sơ sức khỏe người chơi.
- localStorage dùng khóa hotember.diner.v1. Không nhập dữ liệu gia đình từ hotember.demo.1. Bản lưu gắn với trình duyệt và vị trí file. Chơi từng tab để tránh ghi đè. Chỉ dùng nút chơi lại nếu muốn xóa tiến trình quán này.
- currencies giữ Cá, Chuông, Vé và gia vị. fridgeGrams ánh xạ mã nguyên liệu sang gram. ingredients.json là danh mục 400 mục tĩnh. Hình ảnh và dữ liệu Lottie nằm ngoài bản lưu.
- counter.queue lưu mã khách, mã món, lần sai và phần cắt, gia vị đang chỉnh. Ghế thứ hai dành cho VIP. Chỉ trừ gram khi phục vụ. Sai hai lần khách rời quầy. Nhật ký giữ 80 lượt mới nhất.
- unlockedCustomers và customersBond giữ khách đã mở và tim. recipes giữ sao và mảnh. cat giữ EXP và kỹ năng. owned và look tách vật phẩm sở hữu khỏi đồ đang mặc.
- dailyStreak tính ngày theo UTC+7. Bản tin dùng nội dung cục bộ. Chứng chỉ Đường Phèn là thử thách trong game, không dùng cho mục đích y tế.
- Quy ước thử nghiệm gồm đạt 24/30 câu, 4 tim mỗi cấp, kho thiếu tiền được ứng 100 Cá khi còn dưới 85 Cá và trả tối đa 25% doanh thu mỗi món. Một số giá và tỉ lệ thưởng đang dùng để thử cân bằng.
- Bản chơi có 9 công thức và 18 khách. Phần lớn nguyên liệu dùng biểu tượng nhóm, chưa có 400 hình riêng. Chưa có ứng dụng Android, đồng bộ máy chủ hoặc bản tin tự tải.

## Phát triển

Chạy python HotemberL/build.py từ thư mục river để ghép HTML. Cần customer và files. Thư mục legacy chứa mã giao diện cũ và không được đóng gói. Chạy python HotemberL/check.py với Chrome trên Windows và websocket-client để kiểm tra bằng hồ sơ tạm. Ảnh mới ở game-preview. Thư mục preview là ảnh của bản cũ.
