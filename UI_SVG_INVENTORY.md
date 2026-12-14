# Các giao diện DailyMate còn lại và cách kiểm thử

Đối chiếu [UI_SCREENS.md](UI_SCREENS.md) với 18 ảnh trong [ui](ui/) và [Studio hiện tại](files/dailymate_m_o_lineless_2d_studio.html). Tài liệu này thay thế đánh giá 3D cho phạm vi đang xét. Chưa triển khai tính năng mới.

## Phạm vi duyệt theo màn hình

**1.1 Trang chủ – Gian bếp đã hoàn thiện.** Giữ nguyên và loại khỏi phạm vi dựng thử. Tài liệu có 15 mục còn lại, tương ứng 17 ảnh vì mục 5.3 có ba trạng thái. Đây là số mục cần xem xét, không phải 15 trang độc lập.

| Mục | Giao diện | Có thể dựng và thử với dữ liệu mẫu | Chưa đủ thông tin từ ảnh |
|---|---|---|---|
| 4.1 | Hồ sơ gia đình | Vuốt hoặc bấm mũi tên chọn bố, Mqny Le, bé An. Đưa người được chọn ra giữa, đổi tên, chỉ số, bệnh nền, dị ứng và khẩu vị đồng bộ. | Dữ liệu đầy đủ của bố và bé An, biểu mẫu thêm thành viên |
| 4.2 | Chi tiết hồ sơ | Mở đúng người từ 4.1, hiện nhân vật trên bục, nút đổi ngoại hình và năm mục chỉnh sửa. Quay lại giữ người đang chọn. | Nội dung bên trong năm mục và màn đổi ngoại hình |
| 3.1 | Bữa hôm nay | Dùng lại bộ chọn thành viên. Đổi danh sách món, số món và năng lượng theo người. Thử xóa món và trạng thái chưa chọn món. | Quy tắc tính chi phí và màn tổng hợp nguyên liệu |
| 1.2 | Cửa hàng | Đổi tab, thử vật phẩm, hiển thị món đã sở hữu, số dư và giá. | Danh sách đầy đủ và quy tắc giao dịch |
| 2.1–2.2 | Tủ lạnh và bảng chọn | Chọn ngăn, tìm kiếm, đánh dấu, bỏ chọn và cập nhật số lượng. | Toàn bộ danh sách nguyên liệu. Ảnh 2.2 có bốn dấu chọn nhưng nút ghi ba. |
| 2.3–2.4 | Chọn nguyên liệu và gợi ý món | Đổi lựa chọn, lọc giá và thời gian, vuốt băng chuyền, thêm món mẫu. | Dữ liệu công thức và thuật toán xếp hạng |
| 5.1–5.3 | Bài học, bản đồ và sơ đồ | Hiện khung bài học, chuyển chặng, bấm ba ô để đổi nội dung giải thích. | Video gốc và màn chi tiết chặng 4 |
| 5.4–5.7 | Bảng mục tiêu, biểu đồ, phân loại và trò chơi | Thử thanh trượt, chọn mức hoạt động, chuyển tab, chọn món vào giỏ và hiển thị điểm mẫu. | Công thức đã xác nhận, dữ liệu các tab và quy tắc chấm điểm đầy đủ |

### Luồng thử đầu tiên đề xuất

Mở 4.1 → chọn bé An → mở 4.2 → quay lại 4.1 → chuyển sang 3.1. Kiểm tra đúng tên và hình đại diện, bé An hiện trạng thái chưa có món. Đổi sang bố và Mqny Le để kiểm tra lần lượt 2 và 4 món theo ảnh. Việc giữ lựa chọn giữa các tab là đề xuất cần duyệt. Chưa chạy luồng này.

Lịch sử và Cài đặt có mặt trên thanh điều hướng nhưng chưa có ảnh màn hình riêng trong tài liệu.

## Phụ lục – kiểm tra tài nguyên đồ họa hiện có

Đã gọi các hàm tạo hình hiện có và phân tích XML của **133 đầu ra SVG**. Gồm 20 tủ lạnh, 20 tủ y tế, 20 ghế, 20 bàn, 20 mẫu trái cây, 20 trang phục, 3 phụ kiện đầu, 5 đạo cụ và 5 biểu cảm. Cả 133 đều có nội dung, đọc được và không có giá trị NaN hoặc undefined. Cả 40 tủ đều có nhóm cánh cửa. Không tính 60 ô màu sàn, tường và khung cửa là mô hình.

Phép thử này chỉ kiểm tra cấu trúc. Chưa xác nhận độ giống ảnh, tư thế, chuyển động hoặc việc các lớp có che nhau khi ghép. Ảnh tham chiếu có nét viền nâu và vân nhẹ, còn Studio dùng mảng màu ít viền. Nên duyệt một mẫu trước khi áp dụng phong cách cho cả bộ.

## Đối chiếu 16 mục và 18 ảnh

**Ghép thử** nghĩa là có thể phối các bộ phận chính của nhân vật hoặc đồ vật ngay. **Một phần** nghĩa là còn thiếu một thành phần chính của cảnh. **Vẽ mới** nghĩa là phần hình chính cần làm từ đầu. Các nhãn đánh giá phần hình, chưa đánh giá chức năng của toàn màn hình.

| Mục | Ảnh | Mức sẵn sàng | Có thể dùng lại | Phần còn thiếu |
|---|---|---|---|---|
| 1.1 · Trang chủ | [12](ui/1796962056574_264229285440552228_3898167534376352663_61d39309e71df442f7438aadb66fdc5d.jpg) | Đã hoàn thiện | Giữ nguyên | Không làm lại |
| 1.2 · Cửa hàng | [18](ui/1796962057090_264229285440552228_3898167534376352663_260202e8aa4288f1774680b291c93c9d.jpg) | Ghép thử | Tạp dề dâu, tạp dề cá, mũ thỏ, nồi cam và tủ bạc hà | Vẽ tạp dề hoàng gia. Tách nồi ra khỏi nền nếu muốn thay từng mẫu nồi. |
| 2.1 · Tủ lạnh | [13](ui/1796962056676_264229285440552228_3898167534376352663_11fa85efef46f4c3309ac5acb62425fe.jpg) | Một phần | Tủ có lớp cửa riêng, mèo và giỏ | Vẽ góc cận tủ mở với 9 nhóm bên trong và 2 nhóm trên cánh cửa. Tủ trong bếp chưa có bố cục chọn đồ này. |
| 2.2 · Ngăn trái cây | [14](ui/1796962056746_264229285440552228_3898167534376352663_83a7051425857a7d4d5d0140c76d6c04.jpg) | Một phần | Có dứa, táo, xoài, cam, chuối và dâu trong bộ trái cây | Vẽ chanh xanh, mơ và cóc cho 9 lựa chọn nhìn thấy. Ảnh không cho biết đủ 33 loại. |
| 2.3 · Chọn nguyên liệu | [16](ui/1796962056923_264229285440552228_3898167534376352663_e5fc79758c67af86c41f5e21456a5a00.jpg) | Một phần | Mèo và giỏ | Thêm nón rơm, quầy chợ, khay và 8 hình nguyên liệu trong ảnh. |
| 2.4 · Gợi ý món | [15](ui/1796962056829_264229285440552228_3898167534376352663_553672725b77692a957081abd172c2fd.jpg) | Một phần | Mèo và mũ bếp | Vẽ tư thế hai tay cầm bát và đũa, băng chuyền, chảo tôm, món hai bên và nền quán. |
| 3.1 · Bữa hôm nay | [17](ui/1796962057001_264229285440552228_3898167534376352663_beea8228b05574657c9881b391eb2a4b.jpg) | Một phần | Mèo cam, mũ và thìa | Thêm yếm xanh, sân khấu, mèo bố và mèo con. Ảnh món ăn cần nguồn riêng nếu muốn giữ dạng ảnh chụp. |
| 4.1 · Hồ sơ gia đình | [2](ui/1796962055487_264229285440552228_3898167534376352663_df2c8811bc7dbb56cb9ed58cd0282676.jpg) | Một phần | Mèo cam, yếm làm vườn | Dùng chung sân khấu với 3.1, thêm hai nhân vật, đèn và rèm. |
| 4.2 · Chi tiết hồ sơ | [1](ui/1796962055372_264229285440552228_3898167534376352663_d27f76c42f771a9dbe1c65174ded5ec9.jpg) | Ghép thử | Mèo, yếm làm vườn và động tác vẫy tay | Thêm bục gỗ, giày, túi và chỉnh màu yếm. |
| 5.1 · Bài học | [11](ui/1796962056445_264229285440552228_3898167534376352663_562eeb88baa5903cce233eee08b549e2.jpg) | Một phần | Áo bác sĩ, kính, que chỉ | Vẽ phông lớp học và bảng cuộn. Chỉ tái hiện được khung hình đang thấy từ ảnh. |
| 5.2 · Hành trình | [10](ui/1796962056327_264229285440552228_3898167534376352663_76fe22915c29d953e05d03c330636aee.jpg) | Vẽ mới | Dùng mèo làm biểu tượng nhỏ | Vẽ bản đồ, cờ, cân, máy tính, giỏ rau và hộp cơm. |
| 5.3 · Hiểu bệnh | [9](ui/1796962056213_264229285440552228_3898167534376352663_8cd40f0fe8adde2bf9290858e7dc8227.jpg) · [8](ui/1796962056121_264229285440552228_3898167534376352663_70f9e91bd2dd685287a5dda74f89c8ee.jpg) · [7](ui/1796962056048_264229285440552228_3898167534376352663_fd6b51bbbda6c648a8dd18fb515a3d5e.jpg) | Ghép thử | Mèo bác sĩ, kính, que chỉ, biểu cảm | Một cảnh dùng chung cho ba ảnh. Thêm bảng, hình minh họa và ba tư thế chỉ bảng. |
| 5.4 · Chỉ số mục tiêu | [6](ui/1796962055942_264229285440552228_3898167534376352663_a33c41dd5a2b3befa7fb7c95669fee7d.jpg) | Vẽ mới | Dùng lại chân dung bác sĩ mèo | Vẽ thước, tạ, bảng gỗ và biểu tượng hoạt động. Dùng HTML cho thanh trượt. |
| 5.5 · Giải thích GI | [5](ui/1796962055836_264229285440552228_3898167534376352663_7b6dc0ad0dadef337784673c01d55fda.jpg) | Ghép thử | Dùng cùng mèo bác sĩ với 5.3 | Thêm khung và hai đồ thị. |
| 5.6 · Phân loại GI | [4](ui/1796962055725_264229285440552228_3898167534376352663_9e4da278d22414eb2e8c5877d3483ab1.jpg) | Vẽ mới | Dùng lại chân dung bác sĩ mèo | Vẽ bảng, các nhóm minh họa thực phẩm và dấu chọn. |
| 5.7 · Đi chợ | [3](ui/1796962055606_264229285440552228_3898167534376352663_0cdeffea30449524e9ba7cc804471309.jpg) | Một phần | Mèo bác sĩ và giỏ | Vẽ xe đẩy, kệ và 6 thẻ thực phẩm. Hành vi trò chơi cần kiểm tra riêng. |
