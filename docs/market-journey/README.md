# Đường ra chợ • Bếp Mèo Dịu Dàng

**Bản 01 để duyệt gameplay và mỹ thuật • 14/12/2026**  
[Chọn chuyến và xem sơ đồ](REVIEW.html) · [Danh mục 77 hạng mục](ASSET_LIST.csv) · [Mini-game hiện có](../../Mèo%20đầu%20bếp%20qua%20đường.html)

## 1. Quyết định đáng duyệt đầu tiên

**Giữ chuyến đi chợ ngắn. Để người chơi tự chọn một việc thú vị trên đường.** Người cần mua gừng có thể đi một mạch. Người nhìn thấy chiếc vé bên kia bờ có thể chọn đứng đợi một bè nữa. Người quen đường có thể nhận ra mùa bưởi đã sang vì cành hôm qua còn nặng quả, hôm nay đã có sọt xếp dưới gốc và xe đạp chở hàng chạy thành đôi.

Đề xuất lấy một thị trấn ven sông Việt Nam làm bối cảnh. Sáu lối tới cùng một chợ có hàng quán và phương tiện riêng. Mèo bước ra từ cửa bếp quen, gặp một lựa chọn đáng nhớ ở giữa đường, thấy mái chợ sọc cam kem trước khi tới nơi. Mỗi chuyến chỉ cần một khu chính, có thể mượn một đoạn ở khu tiếp giáp. Chuyển cảnh theo địa hình thực tế, chẳng hạn vườn → bến, không đổi mùa giữa hai bước nhảy.

**Ba tuyến nên duyệt trước** là 01 Giỏ rau đầu ngày để chốt kích thước và cách hướng dẫn, 09 Ngược con nước để chốt tính hấp dẫn của chọn đường, 12 Phiên đèn giấy để chốt độ dễ đọc khi có nhiều chuyển động. Có thể ghi “09 giữ bến, bỏ cầu bên, tăng gợi ý hướng bè” trong trang duyệt. Những con số về thời lượng, hiệu năng và tỷ lệ bên dưới là mục tiêu thử nghiệm.

## 2. Hiện trạng đã đối chiếu

Đã đọc [điểm vào dự án](../../AGENT.md), [kế hoạch game](../../GAME_PLAN.md), [Sprint 2](../../TASK_BREAKDOWN.md), [Wave A4](../../ASSET_TASK_BREAKDOWN.md), [hướng dẫn lượt đầu](../customer-order-system/07_ONBOARDING_FTUE.md), [prototype](../../HotemberL/README.md), [mã chợ](../../HotemberL/cook.js) và xem [ảnh quầy thanh toán](../../ui/new/ui_market_checkout.jpg). Đã mở mini-game riêng bằng Chrome ở 360 × 800 và thử một bước tiến. Đây là khảo sát ban đầu, chưa có thử nghiệm người chơi.

| Quan sát trong bản hiện có | Hệ quả | Quyết định đề xuất |
|---|---|---|
| Babylon.js, lưới Yi = 16, chiều ngang danh nghĩa 20 ô. Tăng X là tiến, tăng Z là trái. Mèo xuất phát X = −16, HUD hiển thị 0. | Bước đầu đưa mèo tới X = 0 và HUD vẫn 0. | Quy ước sân 0, bước đầu sang hàng 1. Giữ kích thước ô, quy đổi hàng tại một chỗ. |
| Bốn hướng bằng nút 56 px hoặc phím. Tốc độ nhảy 0,08 đơn vị/ms, hành trình lý thuyết 200 ms cộng nhịp cập nhật. | Khó sửa hướng khi đã nhảy. Đứng chờ là một hành động quan trọng. | Vẫn chỉ bốn nút. Cho đọc nơi đáp trước khi nhấn. Không kéo camera đuổi người chơi. |
| Máy ảnh lệch (−90, 90, −32), bám mốc xa nhất. Sinh trước 15 hàng, dọn sau 6 hàng. | Thấy ít hàng hơn số hàng đã sinh. Lùi xa có thể ra khỏi khung. | Giữ góc chéo, thử lùi hai hàng. Nới bám ngược nếu chân mèo sát HUD hoặc phím. |
| y6 bốc nature, empty, track, river. Hàng empty bốc trúng vẫn có thể dùng bộ sinh cây đá do nhánh mặc định. Cây và đá đẩy lui, hoa đi xuyên. | Hàng tên trống chưa đảm bảo chỗ chờ. Lượt khảo sát gặp nước rất sớm. | Tạo hàng nghỉ thực sự, kiểm tra vùng chân. Bốc theo đoạn có lối vào và ra. |
| C6 và b6 sinh xe, gỗ theo pha, vòng lặp chạy cả chỉ số cuối rồi cộng 1/e theo modulo. | Có khả năng hai vật thể cùng pha. Không thể suy số khoảng trống chỉ từ số mesh. | Kiểm tra pha trùng và khoảng hở thực trước khi duyệt mật độ. |
| Gỗ ngang là platform chở mèo. Va xe, rơi nước hoặc chạm mép nước nguy hiểm làm mèo biến mất, hạt chạy khoảng 1 giây rồi tự khởi động lại. | Người chơi chưa kịp quyết định đi tiếp hay chơi lại. | Dừng trạng thái thua, cho thử lại cùng tuyến hoặc đi thẳng. |
| MarketScene kết thúc tại hàng 18 theo ngưỡng X. Cá +10 ở 3, 6, 9, 12, 15, lệch Z theo chu kỳ. Vé 10% ở hàng 10. Bán kính lấy gần 0,95 ô theo khoảng cách 3D. | Vị trí quà chưa theo mặt đất. Có thể nhặt khi lướt qua hoặc gặp quà tại nơi khó dừng. | Gắn điểm nhặt vào bờ đáp hợp lệ. Giữ năm Cá, một vé khi so sánh các tuyến. |
| Cổng, quầy, vé, Cá và hạt đã có. Nút bỏ qua luôn hiện, hàm kết thúc vẫn giữ số đang nhặt. Nút vào chợ gửi market_arrived. Chưa thấy chỗ nhận hai trường thưởng trong JS của HotemberL tại lần đọc. | Gửi và thực nhận là hai khâu riêng. | Dùng lại hình đang có trước. Cần kiểm thử giao dịch một lần, bỏ qua và mua hàng trong ứng dụng chính. |

## 3. Trải nghiệm mẫu từ lúc mở tủ đến khi mua xong

1. Khi tủ sắp thiếu đồ, hiện nhu cầu thực tế như “Thiếu 200 g cá cho bàn số 2”. Gợi ý lần đầu theo ngưỡng dưới 200 g của tài liệu onboarding. Giữ mã món, bàn, số gam và bộ lọc để mở lại chợ đúng ngữ cảnh.
2. Hiện thẻ nhỏ “Lối vườn bưởi · 16 hàng · Có cầu và bè”. Lượt đầu có một gợi ý mỗi khi gặp luật mới. Sau đó chỉ dùng tín hiệu đặt trong thế giới. Không có đồng hồ đếm lùi hay trừ kiên nhẫn của khách.
3. Hành động chính là nhảy từng ô, dừng để quan sát, dịch ngang hoặc lùi. Trên bè, đứng yên nghĩa là trôi cùng bè. Nhìn bóng dưới chân để biết mình đang ở đâu. Khi chạm bờ an toàn, nghe một nhịp đáp ngắn.
4. Luôn có đường hoàn thành không cần lấy quà. Người thích tối ưu chọn thêm bước ngang, đợi đoàn xe, canh đúng bến. Quà đặt trên đất hoặc ván đứng yên. Không dụ dừng giữa làn xe.
5. Từ hai hàng cuối thấy biển chợ, sọt hàng và người bán. Giữ kết thúc theo hàng trên toàn chiều ngang hợp lệ. Hướng về giữa bằng cảnh trí, tránh va trụ cổng vô hình.
6. Khi tới, khóa nhảy, hiện tóm tắt và nút “Vào chợ”. Sang sạp, ông Gấu đặt giỏ đúng nhóm đang thiếu lên trước. Hiện số tiền tiết kiệm ngay dưới tổng. Sau thanh toán trả về bàn đang làm. Nếu tủ đầy, cho mở quản lý tủ và quay lại cùng giỏ.
7. Mục tiêu đường thẳng 20–40 giây ở người đã quen, săn đủ quà 35–65 giây, người mới được chờ tự do. Nếu phần lớn thời gian là đợi, sửa nhịp xe và bè trước khi thêm hiệu ứng.

### Chuyến 01 • Kịch bản dạy bằng cảnh, 16 hàng

| Hàng | Điều người chơi thấy | Lựa chọn và phản hồi |
|---|---|---|
| 0–3 | Giếng bên trái, sân có dấu chân, Cá lệch trái một ô ở 3 | Tiến thẳng hoặc rẽ nhặt. Chỉ dẫn biến mất khi đã nhảy. |
| 4–6 | Bưởi ở giữa hàng 5, chân có vòng đất, hai bên trống | Đổi cột. Va thân bật về điểm cũ, lá rung một nhịp. Cá ở giữa hàng 6. |
| 7–9 | Vé ở bờ phải hàng 7, xe đạp qua hàng 8, két sọt phía đuôi | Lấy vé trước khi qua. Đợi bánh sau đi qua rồi tiến. Cá bên phải hàng 9. |
| 10–12 | Hai ô cầu ở trái và giữa lệch trái tại 11, dây buộc đứng yên | Đi ngang trên bờ rồi qua. Cá ở giữa hàng 12, ngay đầu ra phía gần tâm. |
| 13–15 | Bè tre trôi sang phải ở 14. Vệt bọt ở đuôi, bờ đối diện có cọc sáng | Nhảy lên phần giữa khi bè tới, đợi hoặc nhảy tiếp. Cá ở cột lệch trái một ô tại hàng 15. |
| 16 | Mái sọc, bảng chợ và hai đèn | Đến hàng là hoàn thành. Chỉ cộng thưởng sau khi ứng dụng xác nhận. |

Trong sơ đồ, cột từ trái sang phải là −2, −1, 0, +1, +2 theo màn hình, ngược dấu trục Z của bản hiện tại. Năm cột biểu diễn vùng quyết định, không phải toàn bộ bề ngang 20 ô hoặc cam kết nhìn thấy trọn năm cột. Cần thử lại tầm nhìn trên máy thật.

## 4. Sáu khu có cách chơi riêng

| Mã | Khu | Nền cảnh · tán đậm · nhấn · sáng | Mốc nhận diện | Người chơi học gì | Chuyển động và âm thanh |
|---|---|---|---|---|---|
| V | Vườn bưởi | #ADCE71 · #528554 · #D89754 · #F9E7A6 | Bưởi tròn, hàng chè tàu và giếng gạch | Nhìn chân cây để chọn khe, vòng thêm một ô nhặt Cá. | Xe đạp sọt rau • chim sâu • tiếng kéo cắt lá |
| G | Ngõ gốm | #EAC896 · #98654F · #558C8A · #F8E9CE | Tường vôi thấp, chum men lam và sân lò | Đọc mũi xe và khoảng trống sau đuôi dài. | Xe ba gác chở chum • mèo thợ gốm • tiếng chạm men |
| S | Bến sen | #87CFD6 · #427D79 · #D78895 · #F6E7B0 | Bến gỗ, gương sen, cọc buộc thuyền | Chọn điểm lên bè để trôi tới đúng lối xuống. | Bè tre • bó sen • tiếng mái chèo |
| R | Đồng lúa | #CFD775 · #638649 · #C68D51 · #FFF0BB | Bờ thửa, rơm bó, guồng nước | Chọn lối ngắn qua xe hoặc vòng qua cầu có chỗ nghỉ. | Xe công nông • cò trắng • sáo diều |
| D | Dốc chè | #90BB7D · #3B6A56 · #A37268 · #E2EAD1 | Luống chè cong, tre cọc, nhà sấy lá | Nhìn hai hàng liên tiếp để chọn đúng cửa ra so le. | Xe chở trà • giỏ đan • xào xạc lá |
| P | Phố đèn | #D8B294 · #545778 · #C56449 · #FFE09A | Mái ngói, hàng hiên, đèn lồng giấy | Đọc đèn dừng theo hình, chọn qua sớm hoặc đợi cả đoàn. | Xe bánh mì • gánh hoa • tiếng cửa cuốn |

Nền cảnh chỉ áp dụng ven đường và hậu cảnh. Dùng đất, nước, hướng xe và phần đứng được nhất quán giữa các khu. Để nhận ra Phố đèn khi tắt màu, giữ mái hiên răng cưa và cặp đèn tròn. Để nhận ra Bến sen khi tắt âm, giữ hàng cọc nước và dáng thuyền hoa. Mỗi khung chỉ một mốc lớn và một hoạt động phụ.

## 5. Thư viện 17 đoạn đường

Mỗi đoạn gồm cả hàng nghỉ đầu và cuối. Hai hàng nghỉ kề nhau khi ghép được giữ lại để người chơi dịch ngang, nhìn trước và tự chọn điểm vào. Khi cần rút ngắn chỉ gộp sau khi kiểm tra lại quà và nhịp.

| Mã | Tên | Hàng | Quyết định | Dấu hiệu bắt buộc |
|---|---|---:|---|---|
| A | Sân nhà | 3 | Đi thẳng qua sân. Chạm mũi tên một lần để nhảy một ô. | Dấu chân trên đất, giỏ mây cạnh cổng nhà |
| B | Khe vườn | 3 | Chọn một trong hai khe hai bên gốc. Ô trống sau cây phải nhìn thấy từ chỗ đứng. | Gốc có vòng đất và bóng tiếp xúc, hoa thấp đi xuyên |
| C | Xe lẻ | 3 | Đợi đuôi xe qua vạch rồi nhảy qua. Không đặt quà giữa làn. | Hai nêm đầu làn và hai đèn tròn ở mũi xe |
| D | Cầu ván | 3 | Dịch sang lối ván cố định rộng hai ô. Qua giữa hai cọc. | Ván ngang, đinh ở mép, trụ buộc dây |
| E | Bè thuận | 3 | Nhìn trước bờ đáp. Lên nửa sau của bè rồi để bè đưa ngang. | Đầu tre cắt phẳng, hai đai buộc, vệt nước phía sau |
| F | Đảo nghỉ | 5 | Qua một làn, dừng trên đảo cỏ rồi đổi hướng quan sát. | Đảo lát gạch lá, hai mép đường màu kem |
| G | Hai cửa | 4 | Chọn khe thứ nhất cho phép đổi cột trước khe thứ hai. | Bụi chè thấp hàng đầu, đá rêu hàng sau |
| H | Bến đôi | 5 | Qua bè xuôi, nghỉ ở doi đất rồi đổi sang bè ngược. | Hai cọc mũi tên trái dấu, bọt nước và rễ bần |
| I | Đoàn hàng | 3 | Đợi xe sau cùng qua. Có thể đứng chờ vô hạn ở vỉa hè. | Hai xe đi cặp, xe cuối treo dây vải đuôi chẻ |
| J | Vòng bờ | 3 | Chọn cầu bên hông hoặc bắt bè ở nửa còn lại để lấy lối gần. | Cọc chia hai nhánh, bè quay ngoài vùng cầu |
| K | Đèn ngõ | 3 | Nhìn bảng bàn chân hoặc thanh ngang. Đợi xe rời hẳn rồi qua. | Mặt bảng đổi hình, thanh dừng và đèn hãm |
| L | Đường đôi | 4 | Quan sát khoảng trống chung đủ hai nhịp. Không dừng giữa hai làn. | Vạch phân làn đứt, hai mũi tên ngược |
| M | Cá ngoài bến | 4 | Chọn đầu cầu cho phép đứng chờ trước khi bước lên bè ngược. | Đầu ván nới rộng có chốt, vệt trôi hướng trái |
| N | Bờ ruộng | 3 | Chọn đường bộ qua xe chậm hoặc vòng sang cầu vượt cố định cạnh ruộng. | Đường xe chui dưới vòm, lối vòng có lan can thấp |
| O | Chuyển bè | 4 | Nhìn hai bè cùng lúc. Chỉ xuất hiện khi có bến phụ an toàn. | Đai tre sáng, bến phụ cố định cùng cột trên cả hai hàng |
| Q | Xe qua vườn | 5 | Rẽ sau gốc, dừng ở khoảng trống rồi nhìn xe từ phải qua. | Đèn tròn thấp và cạch bánh xe |
| T | Cửa chợ | 3 | Đi giữa hai sọt. Mái bạt sau lưng đánh dấu điểm hội tụ. | Cờ nhỏ và giỏ rau dẫn vào quảng trường |

**Các đoạn đặc biệt.** Ở J, cầu chiếm hai cột cố định, bè chỉ chuyển động trong luồng tách biệt, có cọc kết thúc trước vùng cầu. Ở N, mặt cầu là lớp đứng riêng, xe chạy bên dưới. Chỉ bật nếu thử nghiệm chứng minh hình và va chạm tách biệt, nếu chưa đạt thì thay bằng F. Ở O, hai cột bên liên tục là bến dự phòng, cho người không muốn đổi bè. Ở K, đèn dừng phải khớp xe thật, không bật dấu chân khi xe còn chắn lối. Mọi phương án bổ sung dùng cùng bốn nút.

## 6. Mười tám chuyến để duyệt

Đây là danh sách mẫu để so sánh, không phải thứ tự bắt người chơi phải hoàn thành. Tên, cảnh nhỏ và lựa chọn được dùng cùng nhau. Bấm số tương ứng trong [trang duyệt](REVIEW.html).

| # | Khu · tên | Đoạn | Hàng | Ánh sáng | Khác biệt khi chơi | Chi tiết kể chuyện |
|---|---|---|---:|---|---|---|
| 1 | V · Giỏ rau đầu ngày | ABCDE | 16 | Sáng trong | Học từng thao tác, luôn có bờ an toàn. | Chim sâu đậu trên giếng khi nhặt Cá đầu tiên. |
| 2 | G · Chuyến chum men | ACBFD | 18 | Sáng trong | Đổi hướng nhìn trên đảo nghỉ. | Mèo thợ gốm mở cửa lò. |
| 3 | S · Chuyến sen sớm | ADEBH | 18 | Nắng dịu | So thời điểm lên hai bè có bờ nghỉ. | Một bông sen mở sau khi cập bờ. |
| 4 | R · Đường ra đồng | BCNDT | 16 | Gió nhẹ | So sánh đường vòng với lối nhanh qua xe. | Cò bay ngang hậu cảnh sau khi qua vòm. |
| 5 | D · Lối qua nương | BGCDT | 17 | Mây cao | Chọn hai khe liên tiếp quanh bụi chè. | Người hái chè đặt giỏ lên cân. |
| 6 | P · Giờ mở sạp | ACKIT | 16 | Chiều vàng | Đèn báo dừng, sau đó đoàn xe đi cặp. | Đèn trước sạp bật lần lượt khi tới gần. |
| 7 | V · Bưởi sau mưa | BQJGT | 19 | Sau mưa | Từ lối hẹp chọn cầu bên hoặc bè gần. | Chó con run nước sau hàng rào. |
| 8 | G · Chuyến giao lò | CIFGT | 19 | Trưa sáng | Phân biệt xe cuối đoàn và xe ngược chiều. | Hai chum tráng men được tháo khỏi xe. |
| 9 | S · Ngược con nước | BEMJT | 17 | Chiều vàng | Lên bè từ đầu cầu, về bằng nhánh tự chọn. | Một thuyền bán hoa chèo ngoài luồng. |
| 10 | R · Gặt lúa | CNQHT | 20 | Nắng dịu | Đổi từ đường xe sang mép sông sau chỗ nghỉ. | Rơm được bó xong, diều cá bay lên. |
| 11 | D · Cổng nhà sấy | GQKDT | 19 | Sáng trong | Nhìn xuyên hai khe rồi canh bảng đổi hình. | Hơi trà bốc sau mái xa. |
| 12 | P · Phiên đèn giấy | KIFLT | 19 | Chạng vạng | So hai xe đi cùng chiều và hai xe ngược chiều. | Dây đèn giấy hé sáng trên phố. |
| 13 | V · Ngày hái quả | GQNET | 19 | Trưa sáng | Rẽ qua vườn rồi chọn lối tới bờ đáp. | Giỏ bưởi đầy dần tại cổng. |
| 14 | G · Ngõ lò ven nước | IQMLT | 20 | Sau mưa | Rời đoàn xe, chọn cửa cầu rồi đọc đường đôi. | Cối xoay làm xong chiếc bát. |
| 15 | S · Hội đua thuyền | HJOMT | 20 | Sáng trong | Thử đổi bè liên tục, có bến phụ để đi chậm. | Hai thuyền buồm lướt sau cổng. |
| 16 | R · Con nước về | NHLJT | 19 | Chiều vàng | Chọn cầu khi vội, đi theo bè để vào nhánh Cá. | Cò đáp lên bánh guồng đã dừng. |
| 17 | D · Hội trà mới | GMQFT | 22 | Mây cao | Chọn khe có tầm nhìn tốt nhất về bến kế tiếp. | Mèo khách quen nâng chén ở bậc cửa. |
| 18 | P · Đêm chợ dài | KLOIT | 18 | Tối đèn | Đọc hai làn xe và hai bè, nghỉ trước đoàn cuối. | Chủ chợ treo chiếc đèn dấu chân cuối cùng. |

**Điểm cần chú ý khi duyệt.** Đi từ 03 sang 09 rồi 15. Bến sen lần đầu cho nghỉ giữa hai dòng. Lần sau người chơi tự chọn đầu cầu. Đến hội thuyền có thể chuyển bè liên tục hoặc chọn bến phụ. Dù cùng khu, quyết định quan trọng thay đổi. Nếu người thử chỉ nhớ màu hoa khác nhau, đoạn đó cần làm lại.

## 7. Mặt đường, cây cối và cách đọc chuyển động

### Kích thước và va chạm

Một ô bằng 16 đơn vị cảnh. Trong [bảng sản xuất](ASSET_LIST.csv), chiều dọc theo X đứng trước chiều ngang theo Z. Ví dụ MC042 có thân 12 × 36 đơn vị, đầu xe chỉ về phía di chuyển. Các kích thước là điểm xuất phát để dựng khối thử. Mỗi vật thể cần chính xác một quy tắc tương tác chính.

| Lớp | Cách vẽ | Va chạm và quy tắc |
|---|---|---|
| Mặt đi | Mặt sáng liên tục, mép rõ, bóng sát chân mèo | Không lệch độ cao đứng giữa hai ô kề nhau. Mặt cầu cố định luôn có đinh và trụ. |
| Vật cản | Chạm đất bằng chân nâu và viền bóng. Tán nhạt hơn thân | Quy về ô bị chặn. Tránh đặt cây ngay đầu cầu, trong ô ra hoặc che xe vừa xuất hiện. |
| Trang trí | Lá thấp, cánh hoa nhỏ, không có bệ đậm | Không va chạm, không nảy khi mèo chạm. Cỏ cao tối đa 0,12 ô trên đường đi. |
| Xe | Đầu sáng, đuôi tối. Tải hàng luôn nằm trong hình bao xe | Tách hình bánh khỏi thân tính va chạm. Bắt đầu thử thu thân tính trúng vào 0,04 ô mỗi cạnh. Không phạt vì đụng bóng hay gương. |
| Bè | Mặt đứng nhạt, vệt bọt phía đuôi, đai buộc cách mép | Mặt đỡ trùng phần khô, loại sọt hai đầu. Chỉ gắn khi chân đã đáp. Tách trước khi bè quay vòng để tránh dịch chuyển xuyên bản đồ. |
| Quà | Cá có đuôi chẻ, phiếu có hai khuyết và dấu %. Có bóng nhỏ dưới vật | Tính theo tâm chân khi đã đáp, thử bán kính ngang 0,42 ô. Không thu từ ô kế bên. Tách độ cao nổi trang trí khỏi điều kiện nhặt. |
| Mốc xa | Hình lớn ít chi tiết, sắc độ gần sương | Không va chạm. Thuyền nền nằm xa luồng và có mui che, không có mặt phẳng giống bè. |

### Bảy lớp của một đoạn đường bộ

1. Lõi đất, gạch hoặc nhựa, dày một ô theo hướng tiến. Hai làn liền chung lòng đường, chỉ có vạch đứt giữa. Dải gạch chờ phải rộng đủ một ô nếu người chơi được phép dừng.
2. Dấu mép màu ngà rộng 0,05–0,08 ô ở nơi tiếp giáp bờ. Góc đường không dùng nét sáng dài giống bệ đứng.
3. Cặp nêm đặt ở phía xe đi vào, trước vùng cắt. Trên màn nhỏ có thể lặp ở mép còn lại. Đầu nêm theo hướng vận tốc đang chạy, kiểm tra cả khi đảo trái phải.
4. Bánh và bóng tiếp xúc cho biết chính xác xe còn chiếm đường hay đã qua. Không để mái xe che mất mèo ở hàng phía sau.
5. Cột đèn đặt ngoài năm cột quyết định. Bảng bàn chân báo được đi, thanh ngang báo chờ, ba chấm thu dần báo chuyển pha. Có hình để đọc khi tắt âm hoặc khó phân biệt màu.
6. Lề gần camera chỉ có cỏ, đá thấp hoặc rãnh. Cây cao, quán và người đứng nhìn đặt ở lề xa có kiểm tra che khuất bằng hình chiếu.
7. Hậu cảnh kể chuyện thay theo ca. Khi xe sắp tới, dừng hoạt động phụ trong vùng mắt đang quan sát. Không dùng vật chuyển động ngang cùng tốc độ, kích thước và độ tương phản với xe ngoài làn.

### Cây và cỏ theo khoảng cách

- **Nội vùng.** Giữ thân cây đúng tâm ô. Bưởi có chạc Y, cụm tán rộng khoảng 0,85 ô, tối đa ba quả hướng ra mép. Chè tàu có đỉnh bằng, cao khoảng 0,42 ô. Đá thấp cao 0,35–0,55 ô, rêu bám một phía. Thử chiều cao cây chặn 1,1–1,5 ô. Khi tán đè lên mèo hoặc ô kế, làm mờ phần tán còn 25% hoặc cắt lớp lá gần máy, giữ thân và vòng chân.
- **Hai mép.** Lá chuối dài rách theo gân, cau thân cao hẹp, tre thành cụm ba hoặc năm. Cấm đặt thân che đầu xe ở mép xuất hiện. Cành đổ ra ngoài luồng di chuyển. Giới hạn rung đầu lá khoảng 2–4 độ, cụm cùng gió lệch pha nhẹ.
- **Xa.** Dùng cụm hình không có lá rời. Nhận diện bằng đường chân trời của vườn thấp, ngõ mái gốm, hàng bần, đồng rộng, đồi bậc và mái đèn. Chỉ đồi nền lên dốc, mặt nhảy giữ phẳng để không làm sai cảm giác khoảng cách.
- **Biến đổi có nguyên nhân.** Vườn bưởi ra hoa → kết trái → hái → sọt cạnh giếng. Đồng lúa mạ → trổ → vàng → rạ. Bến sen nụ → nở → gương → thuyền chở hạt. Mỗi kỳ thay ít nhất một dáng cây và một đạo cụ hoặc hành động của dân làng.
- **Khoảng trống.** Mỗi hàng nghỉ giữ cả dải đi được. Hàng cây chặn tối đa hai trong năm cột trung tâm. Không xếp hai hàng có tập ô đi được rời nhau. Mọi khối nhìn như chặn phải có phản hồi nhất quán.

### Nhịp chuyển động đề xuất để dựng thử

| Đối tượng | Tốc độ ô/giây | Cửa sổ mục tiêu tại điểm qua | Ràng buộc |
|---|---:|---|---|
| Xe đạp, công nông | 1,1–1,5 | Trống ít nhất 2,0 giây | Cho thấy đủ đầu và đuôi, không tăng tốc bất ngờ. |
| Xe con, ba gác | 1,6–2,2 | Trống ít nhất 1,6 giây | Làn đầu dùng đầu thấp của dải. |
| Đoàn hai xe | 1,5–1,9 | Sau đoàn trống ít nhất 2,2 giây | Khoảng nội đoàn đủ ngắn để không trông như lối qua. Gắn dấu ở xe cuối. |
| Hai làn L | 1,5–2,0 | Có khoảng chung ít nhất 1,4 giây | Không để hai dòng khóa nhau. Nếu thất bại khi sinh, đổi sang F. |
| Bè, gỗ | 0,75–1,15 | Mặt đáp hữu dụng ở cột chờ ít nhất 1,5 giây | Thử bè dài 3 ô trước, sau đó mới đổi chiều dài. Bảo đảm một ô bờ đón. |
| Đèn K | Theo xe | Bàn chân sáng ít nhất 2,5 giây sau xe cuối | Chuyển pha báo trước ít nhất 0,8 giây. Không sinh xe tại vị trí người chơi đang đứng. |

Tham chiếu tốc độ xe hiện có khi quãng chạy dài 20 ô và thời gian tính bằng ms là khoảng 2,4–3,6 ô/giây. Với gỗ tính cả hai đầu nới thêm ba ô mỗi phía, khoảng 1,3–2,08 ô/giây. Thử giảm trước trên điện thoại. Đặt mục tiêu nhìn thấy đầu xe hoặc tín hiệu sớm ít nhất 1,2 giây trước khi đến cột mèo. Nếu chỉ nhìn thấy 1,8 ô phía xe tới, vận tốc tối đa khi thiếu biển báo là 1,8 / 1,2 = 1,5 ô/giây. Đo bằng hình chiếu thực. Không lấy chiều rộng cả thế giới để suy tầm nhìn.

## 8. Bảng màu và ánh sáng

| Vai trò | Màu | Dùng cho | Tránh |
|---|---|---|---|
| Nhận diện mèo hiện có | #F4A04A · #6F9488 · #FFFFFF | Lông, áo, mũ | Mái cam sáng ngay sau đầu, bọt trắng lớn dưới mũ |
| Đất an toàn | #A8D676 · #9BCB6B | Hai dải cỏ xen nhẹ | Chia ô bàn cờ gây nhiễu |
| Đất xe chạy | #D9C29A · #A88765 | Nền và rãnh bánh | Dùng cùng chất liệu cho bờ nghỉ |
| Nhựa và gạch | #847970 · #B87E60 | Đường phố, ngõ gốm | Đen tuyệt đối, hoa văn dày |
| Sông | #7FC8D9 · #478E9B · #F7F1E3 | Nước, dải sâu và viền bờ | Loang sáng che mặt bè |
| Mặt đỡ | #B98B5E · #E6BB7E · #735037 | Gỗ, tre và đai | Dùng gỗ nổi cho đồ trang trí trong luồng |
| Cổng và giao diện | #FFF9EE · #F9EDDA · #513221 · #AE4E2B | Kem, nâu chữ, cam đất hành động | Đặt nút UI cùng vùng nêm đường |
| Quà | #83C2E0 · #FCD957 · #683F2D | Cá lam, vé vàng, viền đậm | Quả tròn vàng và hiệu ứng lóe cạnh vé |

**Bốn cách chiếu sáng.** Buổi sáng có nắng xiên ấm và bóng ngắn. Trưa giảm tương phản phản chiếu trên mặt nước. Sau mưa chỉ có vệt ẩm đứt ở lề và giọt trên mái, không đổi ma sát. Tối dùng bóng xanh tím, quầng vàng cục bộ trên đèn. Giữ sáng mặt đường, bóng chân và mép bè. Không đổi luật vì thời tiết. Kiểm tra ảnh xám, giả lập giảm phân biệt đỏ–lục và cỡ 320 px. Chấp nhận khi người thử nhận đúng mặt đứng, vật chặn, hướng xe và vật nhặt mà không cần đọc hướng dẫn màu.

**Âm thanh và chuyển động.** Ưu tiên âm cảnh báo gần hơn tiếng nền. Một vòng nền, tối đa hai âm sự kiện ngắn cùng lúc. Đuôi xe qua mới phát âm chuyển pha. Không buộc nghe được để thắng. Khi tắt chuyển động phụ, bỏ rung lá, hạt, lắc camera và lơ lửng. Xe và bè vẫn chạy vì chúng biểu đạt luật. Khi ứng dụng xuống nền, tạm dừng cả đồng hồ lẫn input, trở lại có nhịp chờ.

## 9. Cách ghép chuyến mà vẫn qua được

1. Bắt đầu bằng số thứ tự chuyến, phiên bản nội dung và khóa ngẫu nhiên cố định. Tách chuỗi chọn đường, chuỗi trang trí và chuỗi quà. Đổi hoa không được làm thay đổi quỹ đạo xe. Chơi lại giữ cùng bố cục và pha đầu để có thể học.
2. Chọn khu theo lịch sử 6 chuyến hoàn tất. Ưu tiên khu lâu chưa thấy. Không cùng khu hai lần liền trừ khi người chơi chủ động chọn lại. Mỗi chuyến chọn một động tác chính và tối đa một động tác phụ.
3. Ghép năm đoạn, đếm mọi hàng từ sau sân tới hết cổng. Mục tiêu 15–25, mẫu duyệt hiện có 16–22. Dành khoảng nghỉ trước mọi thao tác mới. Hai hàng nguy hiểm liên tiếp là trần thử nghiệm. Cấm ba hàng nguy hiểm liên tiếp kể cả qua chỗ nối.
4. Khi muốn làm chuyến 15 hàng, rút một hàng nghỉ thừa ở chỗ nối có hai bờ sau kiểm tra. Khi muốn 23–25, thêm sân ngắm cảnh có nhánh ngắn và điểm hẹn ở đích. Không kéo dài bằng cách chèn thêm các làn xe giống nhau.
5. Khóa trước một đường dễ, rồi mới đặt nhánh săn quà. Chuẩn đầu là năm Cá đặt ở bờ cuối mỗi đoạn và vé ở bờ đầu đoạn ba. Khi thay đổi, vé ở khoảng 35–70% chuyến, tối đa hai bước ngang từ đường dễ. Ít nhất ba Cá nằm trên hoặc cách đường dễ một bước. Nhặt đủ thêm tối đa tám bước ngang so với đường ngắn nhất. Kiểm tra trước khi dùng, sơ đồ duyệt chỉ là ví dụ vị trí.
6. Kiểm tra không gian bằng tìm đường bốn hướng qua ô hợp lệ. Kiểm tra thời gian riêng với bước mô phỏng 50 ms, trạng thái gồm hàng, tọa độ ngang, thời điểm, bè đang đứng và quà đã lấy. Mô phỏng nhảy 200 ms cộng độ trễ, đứng yên trên bè vẫn đổi tọa độ. Kiểm tra quét va chạm cả giữa hai bước. Chạy thêm ở 30 và 60 khung/giây.
7. Từ mỗi điểm nghỉ phải có cách đi tiếp. Thử các thời điểm xuất phát cách nhau 0,25 giây trong ít nhất một chu kỳ bố trí. Yêu cầu đường thường lẫn đường đủ quà. Không có khoảng chờ bắt buộc trên 4 giây ở tuyến học hoặc 6 giây ở tuyến còn lại. Thử chậm nhịp 150 ms. Nếu lịch chuyển động không tuần hoàn, dùng chu kỳ hữu hạn đã biên soạn trước khi duyệt.
8. Thử tối đa 12 cách ghép. Nếu vẫn lỗi, lấy tuyến dự phòng đã kiểm tra của cùng khu. Không để người chơi chờ bộ sinh. Lưu khóa tuyến lỗi để chạy lại. Trên máy yếu chỉ lấy mẫu duyệt sẵn và đảo hình hợp lệ.
9. Sau khi xác nhận đường, mới đặt cây cao, hoạt động nền, hạt và thời tiết. Kiểm tra bóng, vật che và vùng phím. Quay lại bước 5 nếu trang trí làm hỏng cách đọc.

**Ví dụ lỗi cần bắt.** Hai khe hàng 5 và 6 không có ô nối, bỏ đá hàng 6. Bè đi qua trước khi người chơi có thể rời đầu cầu, dịch pha bè. Quà trùng gốc cây, chuyển sang ô bờ gần nhất. Biển hướng nằm ngoài khung 320 px, đưa bản lặp về mép nhìn thấy. Bè quay vòng khi mèo đang đứng, báo mép bằng cọc trước đó và xử lý hụt nhất quán.

### Đo độ lặp bằng quyết định của người chơi

Ghi mỗi tuyến bằng dãy loại quyết định, hướng tiến vào, vị trí nghỉ, nhánh quà và thứ tự đoạn. Khi so độ mới, bỏ màu, tên và hình đảo trái phải. So với sáu chuyến gần nhất, từ chối trùng toàn dãy hoặc trùng bốn trong năm đoạn cùng vị trí kèm cùng nhánh quà. Tránh lặp đoạn chủ đạo trong ba chuyến. Xen một chuyến nhẹ sau hai chuyến có L hoặc O. Khi không đủ lựa chọn, ưu tiên tuyến an toàn, nới điều kiện trang trí trước rồi mới nới lịch sử. Không tăng tốc để giả lập nội dung mới.

Chỉ lưu khóa tuyến, sáu chữ ký gần nhất, các cờ đã học và dấu mốc khu. Dành mục tiêu dưới 2 KB trong ngân sách lưu chung dưới 50 KB. Chỉ cập nhật lịch sử khi kết thúc, không tính mỗi lần thử lại là chuyến mới.


## 10. Kế hoạch nội dung 18 tháng

Đây là giả định để kiểm tra sức bền của ý tưởng “mười mấy tháng”. Lịch tính từ khi phát hành bản có đủ các hệ thống cần thiết. Không khóa một người chơi mới suốt nhiều tháng để họ được thấy sáu khu. Người đến muộn có thể chơi lại phiên cũ ở mục bản đồ sau khi đã học thao tác liên quan.

### Ba nhịp thay đổi

- **Trong một buổi.** Ba chuyến đầu lần lượt giới thiệu lối vườn, ngõ có xe và bến có chỗ nghỉ. Từ chuyến 4 đến 12, mỗi chuyến chỉ giới thiệu tối đa một luật mới, thay đổi khu giữa các chuyến. Người vừa hụt hai lần được gợi ý đường dễ và quyền bỏ qua.
- **Trong một tuần.** Thứ hai giới thiệu một việc của xóm. Giữa tuần đổi vị trí lối đáng chọn, cuối tuần cho thấy hệ quả tại cổng. Ví dụ lò nhận đất → phơi chum → xe chở chum về chợ. Bỏ lỡ một ngày vẫn thấy câu chuyện. Dùng mốc số chuyến để nối đoạn, ngày chỉ chọn chủ đề.
- **Trong một tháng.** Tuần 1 giới thiệu một cách phối đường, tuần 2 mở nhánh quà khác, tuần 3 kết hợp một kỹ năng cũ, tuần 4 cho chơi lại hai phương án được thích và xem đoạn kết. Mỗi tháng đặt mục tiêu bốn bố cục kiểm thử, một thay đổi cảnh có nguyên nhân, một cử chỉ của dân làng và ít nhất một tình huống ra quyết định chưa có trong tháng trước. Mỗi quý dành một lần rà lại nhịp chơi và bỏ bớt phần ít ai chọn.

| Tháng | Câu chuyện | Quyết định mới hoặc cách phối | Phần cần sản xuất hoặc tái dùng |
|---:|---|---|---|
| 01 | Giếng đầu ngõ | Qua khe nào để đón bánh sau xe đạp | V, A–E, dấu chân, giếng, xe rau |
| 02 | Bến sen mở chuyến | Bỏ bè đầu để đáp gần vé hay đi ngay | S, H, cọc bến, nụ sen, chèo |
| 03 | Chum ra lò | Dừng ở đảo rồi nhìn hướng ngược, nhận biết dấu xe cuối | G, F và I, xe gốm, lò mở |
| 04 | Mạ lên | So lối vòng tĩnh với đường xe gần, thử N khi đã duyệt | R, vòm, mạ, cò. Nếu N chưa đạt dùng hai nhánh tĩnh khác độ dài |
| 05 | Mẻ trà đầu | Khe dễ trước mắt có thể dẫn ra phía xa vé | D, G và Q, luống chè có khoảng hở |
| 06 | Phố lên đèn | Qua ngay khi bảng mở hay chờ để nhận Cá ở nhánh kia | P, K, đèn, mái phố |
| 07 | Bưởi chín | Chọn khe theo vị trí sọt báo lối ra cầu bên | V, G và J, bưởi quả và sọt ở giếng |
| 08 | Chợ hoa ven nước | Từ đầu cầu nhìn bờ rồi chọn lúc lên bè ngược | S, M và J, thuyền hoa, nụ thành bông |
| 09 | Đơn hàng giòn | So khoảng trống sau cả đoàn với hai làn ngược chiều | G, I và L, vải đuôi chẻ, chum có đệm rơm |
| 10 | Gặt sớm | Chọn chuyển hướng ngay sau vòm để vào bờ có vé | R, N và H, gốc rạ, công nông |
| 11 | Đường hái trà | Chọn một trong hai lối quanh luống theo hướng xe xa | D, G và F, giỏ trà đầy, mái nhà sấy |
| 12 | Phiên đèn giấy | Bảng dừng trước cụm xe đôi, sau đó là cửa qua hai làn | P, K và I và L, đèn dấu chân |
| 13 | Ngày đổi giỏ | Chọn một trong hai vị trí thứ ba của năm Cá, lấy một thì điểm kia khép | V, vị trí quà liên kết và hiệu ứng khép, cần thử riêng |
| 14 | Gốm xuống bến | Đọc đầu xe dài trước khi chọn bên rẽ ra đầu ván | G nối S, Q và M, sọt gốm trên bến |
| 15 | Hội thuyền | Đổi bè trực tiếp hoặc qua bến phụ để lấy cùng một phần thưởng | S, O, bè hàng và cờ ngoài luồng |
| 16 | Nước về ruộng | Nhìn hai bến kế để chọn bờ có đường vòng thuận | R nối S, H và J, guồng nước và mạ mới |
| 17 | Trà mời khách | Theo mốc chiếc giỏ ở đầu nhánh để gặp khách quen trong chặng | D, G và Q, phiên bản khách tại mốc, chỉ thưởng hình |
| 18 | Hội sáu xóm | Đầu chuyến chọn hành trình sở trường qua xe hoặc qua sông, cùng giá trị quà | P, hai bộ năm đoạn đã duyệt, Gấu treo đèn theo xóm |

Các hạng mục mới như cò, chim, chó con, nhân vật phụ, đạo cụ hội, logic quà liên kết và chọn tuyến ở tháng 18 là **danh sách mở rộng**. Chúng chưa nằm trọn trong 77 dòng cơ sở. Nếu chưa duyệt ngân sách, dùng bóng chim xa, thay trạng thái đạo cụ có sẵn hoặc giữ năm điểm Cá riêng. Các ý tưởng này không được làm chậm bản chơi đầu.

### Kiểm tra trước khi cam kết ra nội dung đều

Chạy thử 18 chuyến, sau đó lập 30 lịch giả lập, mỗi lịch 90 chuyến chia cho người chỉ đi thẳng, người săn quà và người hay thử lại. So số đoạn giống nhau, số quyết định mới và tần suất gặp cảnh nhỏ. Cho người thật chơi ít nhất ba phiên cách ngày rồi hỏi họ nhớ đã chọn hướng nào và vì sao. Số tổ hợp toán học không chứng minh khả năng giữ chân 18 tháng. Nếu hai phiên chỉ khác tên, bỏ khỏi số lượng quảng bá và thiết kế lại nhánh.

## 11. Quà, lượt đầu và giao tiếp với chợ

| Tình huống | Chính sách đề xuất cho bản thử | Tại sao cần duyệt |
|---|---|---|
| Về đích | Mỗi Cá +10, tối đa 50. Vé nhặt được giảm 10% cho lần thanh toán sắp tới | Giữ mốc hiện có để đo trước. 50 Cá ngang khoản mua nhỏ và có thể lấn phần thưởng phục vụ món. |
| Lần đầu mở đường | Thử quà chào mừng 20% dùng một lần, tách khỏi quà đường | Tài liệu hướng dẫn lần đầu ghi cả 20% và 10% khi bỏ qua. Chọn một quà chào mừng nhất quán, tránh hiểu nhầm cộng dồn. |
| Va xe, hụt bè | Giữ ví cũ. Thử lại cùng tuyến từ đầu hoặc đi thẳng, bỏ Cá và vé đang nhặt, giữ quà chào mừng nếu còn | Đề xuất thay hành vi tự khởi động lại. Không trừ hàng trong tủ. |
| Đi nhanh | Từ cấp mèo 2 có sẵn trước chuyến. Sau một lần hụt, mọi cấp đều được đi thẳng | Nút hiện tại luôn có. Cần duyệt thời điểm mở và lời nhắc. |
| Có voucher sáng | Đề xuất dùng mức giảm lớn nhất cho một hóa đơn rồi giữ phiếu chưa dùng nếu còn hiệu lực. Vé của chuyến hết khi đóng phiên chợ | Sprint 2 có nhắc áp cùng voucher sáng. Nếu muốn cộng dồn cần thử trần riêng và hiển thị cách làm tròn. |
| Mua hụt, tủ đầy, bấm hai lần | Giữ giỏ và mã cho tới khi thanh toán thành công. Không cộng lại Cá khi nút bị chạm hai lần | Cần mã chuyến duy nhất và nơi nhận xác nhận. |

Lượt đầu phải ghi rõ vé 10% có thể không tăng mức giảm khi đã có ưu đãi 20%. Đề xuất thay vé bằng ô hướng dẫn thấy trước giá giảm trong bản phát hành đầu nếu kiểm thử cho thấy khó hiểu. Bản duyệt giữ một vé trên mọi tuyến để so sánh vị trí.

**Hai hóa đơn thử.** Giỏ 300 Cá có vé 10% trả 270. Nếu có ưu đãi 20% còn hiệu lực, theo phương án lấy mức cao nhất trả 240. Nếu ví 400, đã nhặt 3 Cá rồi đi thẳng, ví vẫn 400 trước khi mua. Cũng tình huống đó nhưng về đích, ví là 430 trước khi mua.

**Hợp đồng cho lần tích hợp.** Giữ tên market_arrived, collectedFish, marketDiscount ở lớp tiếp nhận. Thêm runId, routeId, kết quả arrived hoặc skipped, phiên bản nội dung. Kiểm tra đúng cửa sổ gửi, kiểu dữ liệu, số Cá và mức giảm. Ứng dụng chính ghi một lần rồi trả xác nhận. Không báo “đã gửi về bếp” nếu chưa có xác nhận. Khi chơi HTML độc lập hiển thị kết quả thử cục bộ. Chỉ tải 3D khi vào chặng, giải phóng sau khi chuyển qua sạp, không đưa mô hình, hình ảnh hoặc lịch sử đầy đủ vào bản lưu.

## 12. Tổ chức sản xuất sau khi duyệt

**Cách đọc bảng.** Mỗi dòng MC001–MC077 là một hạng mục cần nghiệm thu. Một số là bộ âm hoặc nhóm trạng thái, một số đã có trong mã. Đây không phải 77 mô hình phải làm mới. Mã V, G, S, R, D, P ở cột khu khác với chữ ở cột đoạn. Cột đoạn chỉ nơi kiểm đầu tiên, không giới hạn các nơi tái dùng.

| Đợt | Khối lượng | Thứ tự và điều kiện dừng |
|---|---:|---|
| P0 · một chuyến hoàn chỉnh | 36 hạng mục | Dùng lại mèo, xe con, gỗ, hoa, đá, Cá, vé và cổng. Dựng khối xám tuyến 01, thử chân và camera trước. Sau khi đọc được đường mới hoàn thiện bưởi, giếng và xe đạp. Chưa nhân biến thể nếu bờ, bè và thân cây còn gây nhầm. |
| P1 · mở đủ sáu khu | 35 hạng mục | Làm đảo nghỉ, bảng đèn, đoàn xe và bến. Kiểm tuyến 09, 12 cùng 02, 03, 05. Thử sáu khu bằng các đoạn đã sẵn sàng. Chưa dùng N hay O. |
| P2 · lựa chọn phức tạp | 6 hạng mục | MC012 vòm, MC018 bến phụ, MC022 bè hàng, MC037 thông, MC041 dây leo và MC049 xe hoa. Thử riêng N và O trước khi đưa vào 04, 10, 13, 15, 16 và 18. |

**Lô thử sớm nhất sau duyệt.** Dùng 12 hạng mục MC001, 005, 008, 009, 013, 014, 015, 016, 023, 042, 064, 065 để kiểm khe cây, đọc xe, cầu và đáp bè. Các phần khác dùng khối tạm. Duyệt một khung 320 × 640, một khung 360 × 800, video ngắn nhảy lên bè và ảnh bật vùng va chạm. Khi qua cổng nghiệm thu này mới làm chi tiết và biến thể.

### Bàn giao kỹ thuật dự kiến

- Giữ mini-game độc lập làm mốc so sánh. Khi triển khai tách phần tạo cảnh và dữ liệu khỏi thư viện nén trong bản làm việc. Không sửa tay file đóng gói HotemberL/index.html. Ưu tiên hình học Babylon.js cho vật đơn giản. Chỉ đưa mô hình GLB vào nếu vừa cần đường nét đặc trưng vừa được duyệt ngân sách.
- Tên mẫu MC023_buoi_fruit_lod0. Gốc hình tại tâm chân, trục Y lên, đầu xe theo chiều chạy chuẩn. Biến thể trái phải giữ đúng chữ biển và mặt trước. Tách thân, tán, bánh, đèn và mặt đỡ khi cần chuyển động hoặc làm mờ độc lập.
- Ghi cho từng vật mã, khu, dạng va chạm, kích thước chân, chiều cao, điểm đặt, mặt đứng, màu dùng chung, trạng thái chuyển động, biến thể xa và ảnh nhìn từ camera game. Tái sử dụng hình và vật liệu, gộp hình tĩnh theo đoạn, thu hồi đối tượng khi dọn hàng. Không để âm thanh hay bộ hẹn giờ sống sau khi rời cảnh.
- Ngân sách thử cho phần nhìn thấy ở máy yếu là dưới 100 lệnh vẽ, 60 nghìn tam giác, tối đa 24 vật liệu chung cho môi trường, khung hình thứ 95 dưới 33,3 ms sau khi tải. Mục tiêu gói bổ sung tải lần đầu dưới 1,5 MB nén ngoài thư viện hiện có. Đo đường cơ sở trước, xuống chi tiết xa, hạt và bóng trước khi cắt mất tín hiệu gameplay. Đây là chỉ tiêu chờ đo trên máy thật.
- Đo tại sân, đoạn cây dày, đoạn hai làn, hai bè và cổng. So trước và sau 20 lần thử lại. Theo dõi bộ nhớ, số vật liệu và số mesh còn sống. Bản máy yếu giữ bóng chân, hướng xe, mặt đỡ và đèn báo. Chế độ chữ lớn không được che điểm rơi.
- Phân công theo sản phẩm. Thiết kế màn chịu trách nhiệm đồ thị lối đi và quà. Mỹ thuật môi trường chịu trách nhiệm khối, bảng màu và mốc. Kỹ thuật 3D chịu trách nhiệm va chạm, camera, bộ sinh và hiệu năng. Giao diện và âm thanh chịu trách nhiệm phản hồi, ứng dụng chính chịu trách nhiệm hóa đơn và lưu. Kiểm thử ký duyệt theo từng tuyến.

## 13. Kiểm thử, phản biện và chốt vòng duyệt

| Bài thử sau khi dựng | Tiêu chí đề xuất | Nếu không đạt |
|---|---|---|
| Đưa ảnh tĩnh hai giây cho 10 người mới, hỏi đứng đâu, xe tới từ đâu, có thể lên vật gì | Ít nhất 8 người đúng từng câu ở 320 × 640 và 360 × 800 | Chỉnh hình bao, hướng và độ sáng trước khi thêm chữ |
| 10 người mới chơi 01, không hướng dẫn bằng lời | Ít nhất 8 tới chợ trong tối đa hai lần. Ghi riêng tỷ lệ đi thẳng | Giảm chờ, nới mặt đáp, cho ô thử trước nguy hiểm |
| Cùng người thử 03, 09 và 15 cách buổi | Ít nhất 7 mô tả được hai quyết định khác nhau | Thiết kế lại nhánh, không tính thêm một chủ đề chỉ vì khác màu |
| Thử không âm, giảm chuyển động, chữ lớn, tay trái, phím và cảm ứng | Không cần âm để đoán, không tràn ngang, không che chân hoặc ô trước | Dời cụm phím, giảm chi tiết, nhắc bằng hình |
| 1.000 khóa mỗi mức tiến độ, gồm đảo trái phải | Mọi tuyến xuất ra có đường thường, đường đủ quà và giới hạn đợi. Ghi tỷ lệ phải dùng dự phòng | Cách ly mẫu lỗi và chạy lại khóa |
| Đóng tab, mất focus, xoay màn, đứng sát mép bè, đổi ý khi chạm nước | Không trôi khi tạm dừng, không văng qua bờ, không tự mất ví | Khóa trạng thái và đồng bộ thời gian |
| Hóa đơn, bỏ qua, thử lại, bấm đôi, giỏ đầy, chợ sáng | Số dư và gram đúng, thưởng nhận một lần | Tách thanh toán khỏi màn kết quả |
| Tích hợp HotemberL | Chạy python HotemberL/build.py rồi python HotemberL/check.py từ gốc. Mã thoát 0, không lỗi console, kiểm tra riêng tuyến 3D và hai kích thước nhỏ | Không chốt bản tích hợp nếu kiểm thử đường chưa chạy |

**Tự phản biện bản 01**

- Điểm đáng giữ nhất là ba cấp trải nghiệm ở Bến sen. Người chơi hiểu cùng một loại bè ngày càng sâu mà không phải học nút mới.
- Rủi ro cao nhất là N. Cầu vượt có thể che xe và làm người chơi nhầm lớp va chạm. Tạm cắt N trước nếu góc máy không giải quyết được. Thử lối vòng bằng hai đường phẳng trước.
- Tuyến 18 có ba cụm khó. Nếu tỷ lệ bỏ qua tăng, thay O bằng H hoặc đưa một trong L và O ra nhánh tùy chọn.
- Cụm năm đoạn có thể tạo quá nhiều sân nghỉ. Đo số bước người chơi chỉ bấm tiến. Nếu quá nửa chuyến không cần chọn gì, gộp một bờ thừa và di chuyển quà sang điểm chọn hướng. Không rút ngắn thời gian phản ứng của xe.
- Khi tủ đang thiếu nguyên liệu, người chơi muốn nấu ngay. Nếu phần lớn nhấn bỏ qua, kiểm tra thời gian tải, số thao tác và thời gian chờ trước khi tăng thưởng. Không khóa mua sỉ để ép chơi lại.
- Chưa thể khẳng định người chơi sẽ quay lại sau 18 tháng. Chỉ số nên xem theo tuần là tỷ lệ tự chọn đi đường khi đã mở đi nhanh, nhánh đã chọn, khoảng chờ, lượt thử lại và số người mô tả được sự khác nhau. Không cần thu thông tin cá nhân để thử các giả thuyết này.

**Vòng duyệt tiếp theo.** Vòng 1 chốt bối cảnh, nhịp và ba tuyến 01/09/12. Vòng 2 sửa sơ đồ và số hạng mục theo góp ý. Vòng 3 duyệt danh sách dựng thử, chính sách thưởng và tiêu chí qua lô. Khi chủ dự án chốt mới bắt đầu dựng tài sản. Tài liệu này chưa thay đổi gameplay hay ghi vào dữ liệu người chơi.

