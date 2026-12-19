# Cân bằng quán sau khi tách quà Mun

**Kết luận.** Sau 36 ca, cả 32 quán chỉ giao gấp ở hạng 1. 32 quán chủ động mua nguyên liệu và ghép món ở hạng 3–4. Ở bản trước, cả hai nhóm đã lên hạng 5. Nhóm chỉ nhập nguyên liệu quen vẫn có thể lên hạng 2 vì khách thân thiết còn tặng công thức kèm nguyên liệu. Lên hạng phụ thuộc vào số loại đã phục vụ trong ca chuẩn, kể cả loại được tặng.

## So sánh cùng 32 bộ khởi đầu

Mỗi cách chơi thử lại trên cùng 32 bộ. Số dư và số loại mua tại chợ là trung vị tại cuối ca 36. Hạng xét sau quyết toán. Cột hạng ghi số quán theo thứ tự 1 / 2 / 3 / 4 / 5.

| Mã | Cách chơi | Mua mới | Ví (Cá) | Ca cứu trợ | Phân bố hạng |
|---|---|---:|---:|---:|---|
| 0 | Chỉ giao gấp | 0 | 1.474,5 | 76,3% | 32 / 0 / 0 / 0 / 0 |
| 1 | Chỉ nhập hàng quen | 0 | 4.776,5 | 33,1% | 14 / 18 / 0 / 0 / 0 |
| 2 | Dùng thời tiết, chỉ nhập hàng quen | 0 | 6.320 | 32,8% | 1 / 31 / 0 / 0 / 0 |
| 3 | Khám phá | 17 | 11.528 | 49,4% | 0 / 0 / 17 / 15 / 0 |
| 4 | Khám phá, nấu chậm | 16,5 | 10.606 | 50,3% | 0 / 0 / 26 / 6 / 0 |
| 5 | Khám phá, nấu nhanh | 16,5 | 11.264 | 49,8% | 0 / 0 / 14 / 18 / 0 |
| 6 | Ít đọc tin và đi chợ | 4,5 | 4.519 | 55,9% | 0 / 23 / 9 / 0 / 0 |
| 7 | Nấu chậm, ít nâng sao và đi chợ | 4 | 4.125,5 | 55,6% | 0 / 20 / 12 / 0 / 0 |
| 8 | Nhập theo lãi | 16,5 | 12.360,5 | 55,5% | 0 / 1 / 26 / 5 / 0 |

- Trong 288 quán, Mun tặng đúng 50 công thức và không cấp thêm loại nguyên liệu nào. Một quán tăng một hạng khi nhận công thức đã có đủ nguyên liệu. Không có lượt nhảy hai hạng như 235 trường hợp trước đây.
- Nhóm 3 kết thúc với nhiều Cá hơn nhóm 2 trong 31/32 cặp, chênh lệch trung vị theo cặp là 4.753,5 Cá. Đây là lợi thế tổng hợp từ nhiều quyết định.
- Đến ca 29, tỷ lệ ca có ít nhất một món nghỉ của nhóm 3 tăng từ 2,5% lên 13,8%. Nhóm 2 tăng từ 9,2% lên 38,7%. Cần theo dõi cảm nhận với nhóm thích bán đi bán lại vài món. Không thể tách hoàn toàn tác động của lịch nghỉ khỏi thay đổi lượng khách.
- 47/288 lượt cần dọn tủ, tăng từ 34. Tất cả 47 lượt chạy lại khớp dữ liệu tới trước lúc dừng. Sau tổng cộng 83 lần thanh lý thủ công theo quy tắc mô phỏng, cả 288 quán hoàn thành 10.368 ca, không có kỳ nợ quá hạn. Tệp lưu lớn nhất trong các lượt này là 25.227 byte. Thông báo giúp chỉ đường xử lý, không làm tủ rộng hơn.

## Thử thách 100 ca

Chọn 12 bộ đầu tiên, chạy hai lần mỗi bộ với cùng chính sách khám phá. Nhánh hướng dẫn ưu tiên nhập đủ món thường theo `regularPlan` khi đến chợ, sau đó tiếp tục nhập theo gợi ý như nhánh đối chứng. Khi mở quán, nhánh này chọn chế độ ưu tiên loại chưa bán. Cả hai nhánh dọn tủ khi cần. Mỗi nhánh có 1.200 ca.

| Chỉ số | Gợi ý thường và thời tiết | Ưu tiên đủ món và loại chưa bán |
|---|---:|---:|
| Số quán đạt hạng 5 | 7/12 | 12/12 |
| Tỷ lệ ca cứu trợ | 72% | 36,25% |
| Trung vị số loại bán được tính hạng | 25 | 27 |
| Ca sớm nhất đạt hạng 5 | 61 | 48 |
| Ca muộn nhất trong nhóm đã đạt | 99 | 77 |

Các con số trên kiểm tra khả năng tiến triển khi người chơi dùng tính năng. Tỷ lệ dùng gợi ý là giả định, chưa đo được mức chú ý hay độ vui của người chơi thật. Thời gian nấu có sai số, qua sông dùng xác suất 85%, không cộng thưởng qua cầu. Hai nhánh dùng lại cùng 12 bộ, không phải 24 người chơi riêng biệt. Chi tiết về tốc độ, chi tiêu và xác suất nằm trong [thiết kế thí nghiệm gốc](../journey/REPORT.md) và [mã mô phỏng](../../HotemberL/check_journey.js).

## Kiểm chứng

- [Bản trước](../journey/runs-32x36.recovered-summary.csv) · [Bản mới](runs-32x36.recovered-summary.csv) · [Dữ liệu từng ca](runs-32x36.recovered.csv)
- [Trước khi dọn tủ](runs-32x36.csv) · [Nhật ký dọn tủ](runs-32x36.retry.json)
- [100 ca đối chứng](long-12x100.csv) · [100 ca ưu tiên loại chưa bán](guided-12x100.csv)

Chạy từ `river` sau khi đóng gói bằng `python HotemberL/build.py`. Lệnh `--retry-blocked` đọc tệp của lượt chạy đầu và chỉ chạy lại các quán đã dừng. Cột `rankGuests` là khách được tính hạng, `servedTypes` là số loại chính đã bán trong ca chuẩn, `served` là tổng số khách đã phục vụ, `rankNext` là hạng sau quyết toán theo số thứ tự từ 1 đến 5.

```powershell
python HotemberL/check.py --journey --seeds 32 --shifts 36
python HotemberL/check.py --journey --seeds 32 --shifts 36 --retry-blocked
python HotemberL/summarize_journey.py output/journey-v2/runs-32x36.recovered.csv
python HotemberL/check.py --journey --long-journey --seeds 12 --shifts 100
python HotemberL/check.py --journey --long-journey --guided --seeds 12 --shifts 100
```
