# Chợ ven sông • Bộ tài sản Đi chợ

Bản duyệt ngày 14/12/2026 cho Bếp Mèo Dịu Dàng. Giải nén cả thư mục trước khi mở. Hai trang chạy trực tiếp trên Chrome hoặc Edge có WebGL và DecompressionStream, không cần máy chủ.

- [Chơi 18 tuyến](play.html) · Chọn chuyến, bấm **Đi chợ**. Chạm phím hoặc dùng mũi tên. Mỗi lần bấm nhảy một ô. Chờ một nhịp trên bè để xem mèo trôi ngang. Esc để nghỉ. Có tuỳ chọn âm thanh, chuyển động, chữ lớn, đổi tay và vẽ vùng va chạm.
- [Duyệt 77 hạng mục](index.html) · Tìm theo mã hoặc tên. Kéo để xoay, cuộn để phóng, đổi ánh sáng, chọn biến thể, nghe âm thanh hoặc tải từng file.
- [Mở cảnh Blender](ChoVenSong.blend) · Chọn **Chợ ven sông • Bộ mẫu** để sửa mẫu, **Ngày mở chợ** để xem phối cảnh. Trong cảnh thứ hai nhấn Numpad 0 để vào camera, F12 để dựng hình. Xem [ảnh dựng](preview/ChoVenSong.png) và [clip qua bè](preview/qua-be.mp4).
- [Danh mục máy đọc](catalog.json) · Có vai trò, khu, kích thước thiết kế, loại va chạm, biến thể, đường dẫn. Ảnh từng mẫu chia thành 7 bảng từ [sheet0](preview/sheet0.png) đến [sheet6](preview/sheet6.png).

## Chuyến dài X5 và Chuyến nhanh

Trong [Bếp Mèo Dịu Dàng](../../index.html), nút **Đi chợ 3D** mở X5 trong khung trò chơi. Khi về đích, bấm **Vào sạp Bác Gấu** để nhận số Cá và vé giảm giá đã nhặt. Đi thẳng sẽ vào sạp mà không nhận thưởng. Mở riêng `play.html` vẫn là chế độ thử, không cập nhật ví. Chạy `python check.py --river` từ thư mục `HotemberL` để kiểm tra kết nối với quán.

Mở [bản chơi](play.html), chọn chế độ rồi chọn một trong 18 tuyến. Chuyến dài X5 là mặc định. Ở tuyến 01, sân nằm ở hàng 0, bờ nghỉ ở 16, 32, 48 và 64, cổng ở 80. Bờ nghỉ cho phép chờ an toàn. Thử lại sẽ đưa mèo về sân. Chuyến nhanh giữ bản đồ, tốc độ xe và bè gốc, thêm đồng hồ và một kiểu thời tiết.

Cả hai chế độ tính cả thời gian chờ và trôi bè. Bấm Nghỉ hoặc Esc để tạm dừng. Khi ẩn trang, trò chơi tự nghỉ. Bấm Tiếp tục để chơi tiếp. Đổi tuyến hoặc chế độ trong menu bắt đầu lượt mới. Khi thua hoặc bỏ qua, quà của lượt đó trở về 0.

Xem [bảng so sánh và kết quả kiểm thử](X5_REPORT.md), [mưa](preview/x5-rain-360.png), [sương](preview/x5-fog-320.png) và [đêm](preview/x5-night-360.png).

### Chỉnh luật và hiệu ứng

- Trong `lanes.js`, giữ `goals` làm mốc gốc. `stages()` xếp cụm hoàn chỉnh và chèn hàng nghỉ cho vừa từng chặng. Cổng chiếm bước cuối cùng. Danh sách `themes` ưu tiên cụm riêng cho từng vùng. Quà nằm trên bờ, phiếu ở nhánh bên chặng 3. Trạng thái đã nhặt thuộc hàng, độc lập với lưới hiển thị.
- Điều chỉnh `boosts` và `cap` để đổi vận tốc, rồi chạy lại cả hai bộ thử. Làn đèn X5 dành 3 giây xe dừng, trong đó 2,5 giây báo đi và 0,5 giây báo chuyển pha. Khoảng cách 8,6 ô giữ xe ngoài lối đi khi dừng. Thời gian chạy bằng khoảng cách chia cho vận tốc. Đèn và xe dùng chung chu kỳ. Làn đôi dành thêm 0,4 giây cho bước thứ hai.
- Trong `climate`, mỗi chuỗi ứng với một tuyến. Năm ký tự là thời tiết năm chặng. Chuyến nhanh dùng ký tự đầu. Các mã gồm `s` nắng, `c` mây, `w` gió, `r` mưa, `f` sương, `a` sau mưa. `weather.js` điều khiển màu, âm thanh và hạt. Chỉnh mẫu số 3 trong phép tính `blend` để thay số giây chuyển cảnh. Giờ trong ngày lấy từ dữ liệu tuyến.
- Trong `play.js`, `duration()` dùng mili giây từ `performance.now()`. `timeText()` định dạng phút và giây. Giữ thời gian vật lý `t` riêng. `chunkSize` mặc định 4 hàng. Khi khung hình chậm liên tục, trò chơi giảm hạt và chi tiết xa trước khi giảm độ phân giải lớp 3D. Chữ và phím điều khiển giữ độ phân giải gốc.
- Các tham số này nằm ngoài tệp sinh tự động. Không cần dựng lại Blender hoặc sửa `catalog.js`. Chạy `node test_routes.js` và `python check_assets.py game` từ thư mục này sau khi chỉnh.

## Phạm vi bàn giao

| Mã | Nội dung | File |
| --- | --- | --- |
| MC001–067 và MC071 | 68 nhóm, 155 mẫu tính cả biến thể và tư thế. Có 50 mẫu có chuyển động | models/ chứa GLB gốc và models/mobile/ chứa bản nhẹ cùng tên |
| MC068–070 | 8 trạng thái tiến trình, điều khiển và kết quả | ui/ |
| MC072–074 | 6 trạng thái hiệu ứng thu quà, nước và giấy mừng. MC074_1 để trống có chủ ý khi tắt hiệu ứng | ui/ |
| MC075–077 | 7 âm hành động, 6 nền khu, 4 âm xe | audio/ có WAV để sửa và OGG để phát |

Bản chơi thử độc lập. Mỗi tuyến có 5 Cá trị giá 10 mỗi con và một phiếu 10%. Cá và phiếu chỉ tồn tại trong lượt thử. Chọn đi thẳng để xem kết quả bỏ qua. Chưa kết nối ví, mua hàng, cài đặt hoặc lịch sử trong HotemberL. Các tuyến được biên soạn sẵn. Bộ duyệt cho xem cả những biến thể chưa xuất hiện trong 18 tuyến. Ảnh Blender là cảnh trưng bày, còn trò chơi dùng camera và ánh sáng riêng.

## Chỉnh sửa và tích hợp

- Một mét Blender tương ứng một ô. Blender dùng trục Z hướng lên, GLB dùng Y hướng lên. Trong bản chơi, X ngang và Z tăng dần hướng về chợ. Làn chơi rộng 5 cột từ −2 đến 2. Thân cây chặn ô, tán và đồ ven đường chỉ trang trí. Dùng lanes.js cho vùng đáp, xe, cầu và bè. Không dùng cả hộp bao tán cây làm vùng va chạm.
- Mỗi mẫu có một đối tượng gốc, các phần con quay quanh điểm đặt riêng, màu theo mặt ở thuộc tính Color. Chạy timeline 24 fps để xem. Các chuyển động dùng keyframe đối tượng. Khi sửa tay, lưu bản sao .blend và xuất GLB riêng với màu đỉnh. Chạy lại make_blend.py sẽ ghi đè thư viện sinh tự động và không đọc lại các sửa đổi thủ công.
- sculpt.py định nghĩa hình học. studio.py ghép cảnh bằng lưới dùng chung. make_blend.py xuất hai mức chi tiết. Tổng lần lượt 227.822 và 123.416 tam giác cho cả thư viện.
- bundle.py lấy Babylon.js từ bản mini-game trong dự án và đọc dữ liệu ở docs/market-journey. viewer.js giải nén các phần lưới, play.js dựng cảnh và điều khiển, lanes.js xử lý luật. Trang duyệt dùng models.js, game dùng mobile.js. Chuyển động trong trình duyệt được điều khiển bằng mã. Giao diện và hiệu ứng trong game dùng HTML/CSS và Web Animations để thay đổi theo trạng thái.
- Khi tích hợp, chỉ tải phần chơi khi vào Đi chợ. Giữ trang duyệt, GLB, Blender, ảnh và âm thanh nguồn ngoài gói đầu. Không lưu dữ liệu hình học vào localStorage.

## Tạo lại và kiểm tra

Chạy trong HotemberL/assets/market3d của kho gốc với Blender 5.2, Python 3, Node.js, Chrome và FFmpeg. Python dùng numpy, scipy, soundfile, Pillow và websocket-client. Bản ZIP đủ để mở và chơi ngoại tuyến. Để tạo lại từ nguồn cần thêm Mèo đầu bếp qua đường.html ở gốc kho và docs/market-journey/{ASSET_LIST.csv,REVIEW.html}.

~~~powershell
$blender = 'C:/Program Files/Blender Foundation/Blender 5.2/blender.exe'
& $blender -b --factory-startup --python-exit-code 1 --python make_blend.py
& $blender -b --factory-startup --python-exit-code 1 --python make_blend.py -- --mobile
python interface.py
python sound.py
python bundle.py
python verify.py
& $blender -b ChoVenSong.blend --python-exit-code 1 --python verify_blender.py
node test_routes.js
python check_assets.py gallery
python check_assets.py game
python check_assets.py live
python check_assets.py media
python check_assets.py clip
~~~

Các phép thử đọc lại 310 GLB trong Blender, kiểm tra màu, pháp tuyến, độ dài quaternion, thời gian keyframe, SVG và hai định dạng âm thanh. Đã dựng 155 mẫu bằng WebGL. Bộ tìm đường kiểm tra 432 trường hợp cho mỗi chế độ. Chrome giữ 36 lượt phát lại gốc và thử thêm 864 lượt X5 ở 30 và 60 Hz, sau đó lặp lại với độ trễ đầu vào 150 ms. Xem báo cáo X5 để phân biệt số đo trên máy tính và mục tiêu Android.
