# DailyMate Studio

Mở `../dailymate_m_o_lineless_2d_studio.html` để chạy ngay. Có thể chép riêng file HTML này sang máy khác.

Sửa mã nguồn trong thư mục `studio`. Sau khi lưu, chạy lệnh sau từ thư mục `river` rồi tải lại trang.

```powershell
python files/studio/build.py
```

Cần Python 3, không cần cài thư viện ngoài. Lệnh này ghi lại file HTML, nên mọi chỉnh sửa trực tiếp trong bản HTML sẽ bị thay thế.

## Tìm phần cần sửa

| Nội dung | Đường dẫn |
| --- | --- |
| Thân, đầu, chân, đuôi và các lớp Z0–Z5 | `cat/cat.svg` |
| Màu lông, vằn, tai và vùng sáng | `colors/cat.css` |
| Nét mặt và chuyển động | `cat/face.js`, `cat/animation.js` |
| Quần áo | `cat/outfits/`, mỗi mẫu một SVG và tên trong `catalog.json` |
| Mũ, kính và đạo cụ cầm tay | `cat/headwear/`, `cat/props/` |
| Tên, biểu tượng trên các tab | `cat/tabs.json` |
| Màu sàn, tường và khung cửa | `colors/floor.json`, `colors/wall.json`, `colors/frame.json` |
| Tủ lạnh và tủ thuốc | `kitchen/fridge/`, `kitchen/medicine/` |
| Bàn, ghế và trái cây | `kitchen/table/`, `kitchen/chair/`, `kitchen/fruit/` |
| Nền bếp và vị trí đặt mèo | `kitchen/scene.svg` và nhóm `catPlacement` trong `cat/cat.svg` |
| Trạng thái ban đầu, 13 cảnh và khởi động | `state.js`, `scenes.js`, `main.js` |
| Giao diện và lưu lựa chọn | `layout.html`, `ui/` |

Mỗi nhóm đồ bếp có `catalog.json` chứa mã và tên, còn `draw.js` tạo hình SVG và quy định màu từng mẫu. Giữ nguyên mã khi đổi tên để các lựa chọn đã lưu vẫn hoạt động.

## Thêm một mẫu áo

1. Sao chép `cat/outfits/chef.svg` thành `cat/outfits/mint.svg`.
2. Đổi màu thân và thuộc tính `data-sleeve` cho tay áo. Giữ hệ tọa độ và nhóm `turnFrontDetails` để họa tiết ẩn khi mèo quay lưng.
3. Thêm `{"id": "mint", "name": "Áo bạc hà"}` vào mảng trong `cat/outfits/catalog.json`. Ngăn cách các mục bằng dấu phẩy.
4. Chạy lệnh trên. Mẫu mới sẽ xuất hiện trong bộ sưu tập và tab quần áo.

Khi thêm mũ hoặc đạo cụ, khai báo mã trùng tên file trong `cat/tabs.json`. Giỏ `basket.svg` dành riêng cho cảnh đi chợ. Khi xem riêng SVG, một số hiệu ứng, nét mặt và lớp trang phục chỉ hiện đầy đủ trong trang HTML đã ghép.
