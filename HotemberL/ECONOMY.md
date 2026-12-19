# Kinh tế theo ca

Mở `index.html` trong HotemberL. Bấm cửa sổ trong bếp để xem sáu nguyên liệu được khách thích trong ca này. Chạm một nguyên liệu để xem giá, lãi và các công thức. Trong Sách Công Thức, mở tab Nguyên Liệu để xem mốc sưu tập và những món chỉ thiếu một loại.

## Bản tin và luân phiên thực đơn

Bản tin tự mở lần đầu vào khâu chọn thực đơn mỗi ca có dự báo mới và khi đổi hạng. Chọn **Tự chọn món** để giữ bản nháp hoặc dùng gợi ý. Có thể chạm dải thời tiết để đọc lại. Khi có lựa chọn, bản tin ưu tiên nguyên liệu chưa mở vừa túi tiền giúp hoàn thiện bộ nguyên liệu. Mở nguyên liệu vẫn cần mua số gram và sở hữu công thức để nấu.

| Hạng | Khách ca chuẩn | Công thức thường mở đủ loại | Loại đã mở | Loại đã bán trong ca chuẩn | Món tối thiểu / tổng ô | Loại trong ca để nhận thưởng | Cá thưởng |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | 0 | 7 ban đầu | 4 ban đầu | 0 | 3 / 4 | 3 | 5 |
| 2 | 35 | 10 | 8 | 6 | 5 / 6 | 5 | 10 |
| 3 | 95 | 15 | 15 | 10 | 7 / 8 | 7 | 15 |
| 4 | 180 | 20 | 25 | 16 | 9 / 10 | 10 | 20 |
| 5 | 290 | 30 | 40 | 25 | 12 / 14 | 14 | 30 |

Hạng quán tách khỏi cấp đầu bếp. Ca đang chạy giữ hạng khi mở. Mỗi loại nguyên liệu chính có giá chỉ tính một lần vào mốc thăng hạng, sau khi bán thành công trong ca chuẩn. Mở khóa, ghép, lên thực đơn hoặc nấu hỏng chưa được tính. Bản lưu cũ giữ hạng và quyền sở hữu. Khi thiếu lịch sử loại đã bán, game khôi phục từ những đơn thành công còn trong nhật ký, tối đa 80 lượt.

**Ca cứu trợ** mở khi số món thường có thể phục vụ thấp hơn yêu cầu, kể cả ca ứng hàng đầu ca. Phải chọn đủ các món còn bán được. Số khách dự kiến bằng 60% lượt thường làm tròn gần nhất. Người chơi vẫn kiếm Cá, nhận mảnh và cho món hồi phục. Khách và loại đã bán trong ca này không tính vào mốc lên hạng. Không trả thưởng đa dạng. Trường hợp mọi món còn hàng đều nghỉ, tạm bán một món sẽ hoãn hồi phục món đó. Phần ăn xét từng món riêng vì nhiều món dùng chung nguyên liệu.

**Chuẩn bị đủ món** ưu tiên các món đủ hàng rồi giảm lượng nhập bù theo gói, ưu tiên loại chưa bán khi lượng nhập tương đương. Kiểm tra giỏ trước khi mua. Thông báo tủ đầy nêu số gram cần giải phóng. Thanh lý tự nguyện hoàn 40% giá gốc làm tròn xuống, chỉ áp dụng trên số gram còn tự do. Người chơi có thể sửa giỏ hoặc nâng tủ. Không tự bán đồ.

**Bí kíp nhà Mun** tặng 50 công thức khi trả hết nợ. Quyền nhập từng nguyên liệu cần mở riêng. Từ bản tin có thể xem các loại đã mở nhưng chưa bán, kiểm tra món phù hợp và định lượng, xem cách ghép hoặc mua, thêm lượng còn thiếu vào giỏ và lên thực đơn. Mục **Ưu tiên loại chưa bán** giúp chọn món đã đủ hàng để tính hạng.

| Sao | Ca bán giữ nguyên sức hút | Số ca bán tối đa | Ca nghỉ liên tiếp để hồi |
|---|---:|---:|---:|
| 1 | 2 | 4 | 2 |
| 2 | 2 | 4 | 2 |
| 3 | 3 | 5 | 2 |
| 4 | 3 | 5 | 1 |
| 5 | 4 | 6 | 1 |

Mỗi ca có khách được phục vụ chỉ tính một lượt cho từng món bán thành công. Hai ca bán cuối có trọng số 75% rồi 40%, giá còn 95% rồi 85% sau các thưởng, làm tròn một lần. Có thể cho nghỉ sớm. Món Tủ và món chứng chỉ được miễn. Đóng ca trống không đổi dự báo và không hồi món.

Thưởng đa dạng trả một lần trong ca chuẩn khi các món đã bán dùng đủ số loại nguyên liệu chính có giá. Số loại trên thực đơn là dự kiến. Phần thưởng được ghi vào sổ và tổng thu ca, tách khỏi tiền từng đơn.

Thông số trong `balance.json`, quy tắc trong `rotation.js` và các hướng dẫn theo tình huống trong `guidance.js`. Chạy `python check.py --rotation` và `python check.py --guidance` trong HotemberL để kiểm tra ở hai cỡ màn hình. [Báo cáo mô phỏng](../output/journey-v2/REPORT.md).

## Tin trước ca

Khi bấm mở quán, xem dải tin phía trên thực đơn. Chạm vào đó để xem giá, số phần nấu được và sáu nguyên liệu theo thời tiết. Chọn gợi ý theo thời tiết hoặc trở lại để giữ thực đơn đang soạn. “Đủ loại” chỉ xét quyền mua nguyên liệu, số gram và việc sở hữu công thức được kiểm tra riêng.

Cậu Bảnh tính 170% tổng giá gốc theo gram rồi làm tròn một lần. Phần giao gấp là 70%. Mua ở chợ vẫn áp dụng giá theo lô và ưu đãi riêng.

## Giá món

Game lấy giá vốn từ lượng nguyên liệu bắt buộc trong công thức và giá nhập chuẩn. Giá cơ bản bằng hai lần vốn cộng 5 Cá, làm tròn trước khi cộng thưởng sao. Hàm `servicePrice` trong `economy.js` dùng chung cho giá hiển thị và thanh toán.

- Thưởng từ 1★ đến 5★ lần lượt là 0, 3, 12, 25 và 36 Cá trong `balance.json`. Khi nâng sao bằng mảnh, giá tính theo số sao mới.
- Cộng thưởng thời tiết và 15 điểm phần trăm nếu là Món Tủ, rồi áp dụng một lần trên giá đã cộng sao. Hạng quán tăng lượng khách và không nhân giá bán. Làm tròn đến Cá. Tiền tip, phạt làm lại và trả nợ được tính riêng.
- Lãi dự kiến bằng giá bán trừ giá vốn chuẩn. Giá mua thực tế có thể khác do quy cách đóng gói, voucher hoặc ưu đãi bộ sưu tập.
- 3★ mở nấu tự động. Khi có món thường 4★ trở lên đủ nguyên liệu trên thực đơn và có VIP ẩm thực đủ điều kiện, xác suất đón nhóm này tăng thêm 12 điểm phần trăm. VIP ẩm thực chọn món 4★ trở lên với trọng số gấp đôi. Khách chứng chỉ vẫn theo thực đơn của khóa học.
- Chọn một món 5★ thông thường trong chi tiết công thức trước ca để đặt làm Món Tủ. Khách chọn món này với trọng số ×1,6. Có thể đổi hoặc bỏ khi kết thúc ca.

## Thời tiết và nguyên liệu

Mỗi ca có phục vụ khách sẽ đổi bầu trời khi quyết toán. Tải lại và đóng ca trống giữ kết quả. Các trường `warming_score`, `cooling_score`, `hydration_score` và `thermogenic_score` lấy từ `data/ingredients.json`. Trong `weather.js`, nhiệt độ 25°C là mốc cân bằng. Bộ chọn loại các nguyên liệu trái hướng nóng lạnh hoặc có điểm dưới 0,58 rồi lấy mẫu có trọng số. Ưu tiên kho sẵn có, nguyên liệu đã mở, món còn thiếu một loại và món nhiều sao. Chỉ nguyên liệu thực sự bị trừ khi nấu mới sinh thưởng. Mức cao nhất được cộng 5 điểm phần trăm cho mỗi loại phù hợp tiếp theo, tối đa 25%.

Trong 414 nguyên liệu, 335 loại xuất hiện ở phần bắt buộc và 404 loại có mặt trong danh sách đầy đủ của 2.347 món. Danh sách phụ liệu hiển thị riêng. Loại chưa có trong công thức vẫn tính vào bộ sưu tập.

## Mở khóa và đập hộp

Mua hoặc ghép công thức thông thường chỉ mở công thức. Món khởi đầu, quà tặng, chứng chỉ và bản lưu cũ giữ các quyền nguyên liệu đã có. Tại sạp hoặc Sách Nguyên Liệu có thể xem món chỉ thiếu một loại. Trong chi tiết món chưa sở hữu, khi có tổ hợp hợp lệ, bấm xem tổ hợp để đi thẳng đến Đập Hộp.

Mỗi lần đập dùng 50 Cá và 50 g chưa dành cho đơn khác của mỗi loại đã chọn. Hai loại có tỷ lệ cơ bản 68%, ba loại 86%. Sau mỗi lần trượt cộng 10 điểm phần trăm, sau ba lần trượt bảo đảm thành công. Dùng 5 gia vị cộng 15 điểm phần trăm. Ưu tiên món mới, sau đó ưu tiên khớp chính xác trong nhóm này. Kết quả chọn đều từ danh sách xem trước. Món trùng cho mảnh hoặc gia vị khi đã tối đa.

Khi sưu tập đủ 6, 12 và 20 loại, vào Đập Hộp → Chọn món muốn ghép để nhắm đích danh món mới tới 3★, 4★ và 5★ tương ứng. Chỉ áp dụng khi đã mở đủ loại của công thức có ít nhất hai nguyên liệu tính phí. Cần 50 g mỗi loại và 50 Cá. Ghép bốn loại có cùng xác suất với ba loại. Nếu thành công sẽ nhận đúng món. Đổi nguyên liệu sẽ trở về ghép ngẫu nhiên.

Mốc 10 và 25 loại cho 1 và 3 vé, nhận một lần trong Sách Nguyên Liệu. Các mốc 50, 100, 200, 300 và 414 tự giảm giá nhập 2%, 4%, 6%, 8% và 10%. Đủ bộ nhận Yếm Mùa Vàng. Giảm giá không áp dụng cho phí mở khóa.

## Đối chiếu cân bằng

| Sao | Số món | Lãi trung vị cũ | Lãi trung vị mới |
|---|---:|---:|---:|
| 1 | 829 | 18 | 18 |
| 2 | 654 | 36 | 34 |
| 3 | 136 | 55 | 47 |
| 4 | 495 | 66 | 51 |
| 5 | 233 | 97 | 73 |

Bảng tính trên danh mục ở bậc đầu, chưa tính thời tiết, Món Tủ và tip. Giá vốn khác nhau nên từng món có thể nằm ngoài thứ tự trung vị.

Dùng `python check.py --economy` để kiểm tra giá và quyền lợi khi nâng sao. `python check.py --season` mô phỏng 30 ca chỉ nhập bù, không đi chợ hoặc mua công thức. Để so sánh các nhóm hành vi, dùng `--journey` theo báo cáo mô phỏng.

Dùng `python check.py --brief` để kiểm tra tin trước ca và ghép đích danh. Dùng `python check.py --balance` để thử 30 ca có thanh toán và trả nợ. Dùng `python check.py --weather` để kiểm tra thời tiết, lưu và tải lại. Sau khi sửa nguồn, chạy `python build.py` rồi `python check.py --no-shots` để thử toàn game.
