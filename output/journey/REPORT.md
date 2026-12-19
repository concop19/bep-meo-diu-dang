# Vì sao quán vẫn lên hạng khi chỉ bán món quen?

Mô phỏng 32 bộ khởi đầu, mỗi bộ chạy 9 cách chơi trong 36 ca. Sau khi xử lý thiếu chỗ trong tủ, có 288 quán giả lập và 10.368 ca. Mỗi cách chơi dùng lại cùng 32 bộ khởi đầu. Đây là thí nghiệm về luật chơi, chưa đo hành vi người thật.

## Động lực khám phá mạnh nhất trước ca 30

Dùng ca 29 để so sánh vì chưa ai nhận 50 công thức của Mun. Các cột số loại tự mua và số dư là trung vị. Hạng tính sau quyết toán. Tỷ lệ cứu trợ tính trên số ca mở dưới ngưỡng món thường đủ hàng của hạng. Một món được xét riêng lẻ theo lượng hàng có sẵn, có thể dùng chung nguyên liệu với món khác.

| Mã | Cách chơi | Loại tự mua | Ví (Cá) | Ca cứu trợ | Quán hạng 3 trở lên / 32 |
|---|---|---:|---:|---:|---:|
| 0 | Chỉ giao gấp | 0 | 4.859,5 | 87,9% | 0 |
| 1 | Đi chợ nhập hàng quen | 0 | 6.044 | 34,9% | 0 |
| 2 | Chọn theo thời tiết, nhập hàng quen | 0 | 6.488,5 | 33,4% | 0 |
| 3 | Mua loại mới và ghép món | 13 | 10.850 | 49,2% | 32 |
| 4 | Như 3, nấu chậm | 13 | 9.546,5 | 49,0% | 32 |
| 5 | Như 3, nấu nhanh | 13 | 11.182,5 | 48,4% | 32 |
| 6 | Ít đọc tin và đi chợ | 3 | 5.715 | 57,0% | 3 |
| 7 | Như 6, nấu chậm và ít nâng sao | 3 | 3.920 | 57,5% | 4 |
| 8 | Như 3, ưu tiên nhập theo lãi dự kiến | 13 | 12.773,5 | 52,5% | 32 |

- So từng cặp có cùng bộ khởi đầu, nhóm 2 có nhiều hơn nhóm 1 trung vị 460 Cá, thắng 30/32 cặp. Tỷ lệ đơn có thưởng thời tiết tăng từ 57% lên 68,4% chỉ nhờ thay thực đơn.
- Nhóm 3 có nhiều hơn nhóm 2 trung vị 4.681 Cá, thắng 32/32 cặp. Đây là tác động tổng hợp của đầu tư, chọn món, số khách, hạng và nâng sao. Chưa thể quy phần chênh lệch cho riêng việc đọc tin. Số dư chưa định giá kho và chưa trừ nợ chưa đến hạn.
- Nhóm 3 mua 419 lượt mở khóa riêng biệt theo quán. Chỉ 249 loại trong số đó xuất hiện trong ít nhất một món bán thành công đến hết ca 29. Những lần chỉ dùng để ghép không tính. Nên dẫn từ thẻ nguyên liệu đến công thức, lượng còn thiếu và nút thêm món vào ca sau.
- Nhóm 8 có số dư cao hơn nhóm 3 ở 29/32 cặp nhưng chỉ dùng được 58% loại đã mua và tỷ lệ cứu trợ cao hơn. Tối ưu lãi chưa giải được bài toán đa dạng.
- Ca có ít nhất một món phải nghỉ chỉ chiếm 2,5% ở nhóm 3 và 9,2% ở nhóm 2. Đây là số ca chạm giới hạn cứng, không bao gồm giai đoạn giảm sức hút.

## Các đường đi tắt và điểm kẹt

1. **Quà thân thiết.** Trong `model.js`, khách lên mức thân thiết 3 tặng lần lượt các món `tofu`, `salad`, `shrimp` tùy khách, cùng quyền mở nguyên liệu. Cả 32 quán nhóm 0 đủ điều kiện hạng 2 trước ca 30 dù chưa mua loại mới.
2. **Quà trả nợ.** `munRewards` trong `mun.js` gọi `grant` với quyền nguyên liệu mặc định. Hết ca 30, tất cả quán nhóm 0 nhận 50 món và trung vị 69 loại mới, từ hạng 2 lên 4. Cả 32 đạt hạng 5 sau ca 31. Nhóm 3 đạt hạng 5 sau ca 30. Tổng cộng 235/288 quán nhảy ít nhất hai hạng ngay lúc thanh toán ca 30. Đến ca 36 cả 288 đều hạng 5. Không quán nào phát sinh nợ quá hạn trong các cấu hình này.
3. **Cứu trợ.** `menuRules` hạ số món bắt buộc theo số món đang đủ hàng. Người chơi chỉ nhập lượng tối thiểu vẫn tiếp tục lên hạng. Giao gấp đáp ứng được gần như toàn bộ đơn của nhóm 0. Nên thử giữ quyền mở ca, đồng thời xét đa dạng thực bán trong 3–5 ca gần nhất khi thăng hạng. Trước khi chốt cần kiểm tra với người mới và các nhóm nấu chậm.
4. **Tủ đầy.** 34/288 lượt dừng nếu chỉ nhập bù và không dọn tủ, trong đó 27 lượt dừng trong 10 ca đầu. Chạy lại 34 lượt với cùng seed, khi thiếu chỗ thì thanh lý từng 100 g hoặc phần còn lại, ưu tiên hàng ngoài thực đơn rồi đặt lại giao gấp. Cả 34 hoàn thành, tổng cộng cần dọn 44 lần. Các chỉ số trước khi bị dừng khớp hoàn toàn. Đây là trở ngại có thể xử lý bằng tính năng sẵn có. Nên hiển thị số gram cần dọn và lối tắt dọn tủ tại bước mở ca.

## Phương pháp và giới hạn

Dùng Chrome headless và bản game build hiện có. `check_season.js` chạy đồng hồ, phục vụ, khách đoàn, tính điểm, trả nợ và lưu/đọc lại. `check_journey.js` quyết định mua hàng qua giỏ, mở nguyên liệu, ghép món, nâng sao, mua thêm một ghế, nâng tủ một lần và gọi giao gấp. Mỗi ca đặt lại seed lịch khách, hành vi dùng chuỗi số riêng. Khi hạng và món thay đổi, đơn thực tế có thể khác nhau.

- Trừ nhóm 0, từ ca 2 xác suất đi chợ mỗi ca là 75%, giảm còn 45% ở nhóm 6–7. Giả định qua sông thành công 85%, không cộng quà qua cầu. Việc vượt chướng ngại và thời gian đi chợ ngoài ca không được mô phỏng.
- Xác suất dùng gợi ý thời tiết là 80% ở nhóm 2–5 và 8, 35% ở nhóm 6–7, còn lại bằng 0. Nhóm khám phá mua tối đa một loại mới và thử ghép tối đa một lần khi xem tin, vào được chợ, còn tiền dự phòng và chưa đạt hạng 5. Các tỷ lệ này là giả định đầu vào. Chỉ số mô phỏng không cho biết bao nhiêu người thật sẽ nhấn bản tin.
- Giữ tiền theo tiến độ kỳ trả nợ 5 ca. Tốc độ nấu theo `balance.json` với dao động ±20%, nhân 1,35 cho nhóm chậm và 0,75 cho nhóm nhanh. Nấu tự động mất 5 giây giả định, được chọn 80% khi đủ sao, nhóm 7 chọn 35%. Nhóm 7 chỉ xét nâng sao mỗi 5 ca. Mô phỏng lệch gia vị, không mô phỏng sai khối lượng cắt. Không mua tiền thật, quay gacha, chơi học viện, săn voucher hoặc nâng thêm trang trí.
- “Đã mua” tính mở khóa tại sạp. “Đã dùng” tính ít nhất một lần bán thành công với nguyên liệu bắt buộc. Quà tặng được tính vào hạng theo đúng game. Không giả định người chơi chủ động né luật.
- Hướng thử tiếp theo là giữ nguyên quà Mun và ca cứu trợ, thêm yêu cầu bán được món dùng loại mới trước khi thăng hạng. Nên so riêng với phương án thay đổi quyền nguyên liệu của quà Mun. Chưa thay đổi hai luật này trong game.

## Chạy lại từ thư mục river

```powershell
python HotemberL/check.py --journey --seeds 32 --shifts 36
python HotemberL/check.py --journey --seeds 32 --shifts 36 --retry-blocked
python HotemberL/summarize_journey.py output/journey/runs-32x36.csv
python HotemberL/summarize_journey.py output/journey/runs-32x36.recovered.csv
```

[Dữ liệu trước khi dọn tủ](runs-32x36.csv) · [Nhật ký dọn tủ](runs-32x36.retry.json) · [Toàn bộ ca sau khi xử lý](runs-32x36.recovered.csv) · [Bảng tổng hợp](runs-32x36.recovered-summary.csv). File `runs-1x36.csv` là lượt thử ban đầu, không dùng trong phân tích.
