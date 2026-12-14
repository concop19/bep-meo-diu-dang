# HotemberL • Vẽ nguyên liệu SVG từ ảnh gốc

## Lệnh cho phiên Codex tiếp theo

> Hãy đọc hết hướng dẫn trước phần phụ lục. Khi tôi yêu cầu triển khai, hãy vẽ bộ SVG nguyên liệu bằng code từ ảnh JPG theo đúng ID, giữ phong cách thớt tập cắt của HotemberL. Đối chiếu danh mục trước khi vẽ, làm theo lô, kiểm tra bằng hình ảnh và thử trong game. Tiếp tục từ tiến độ đã lưu. Báo rõ mục chưa xác định được ảnh. Giữ nguyên các ảnh gốc, mã game và dữ liệu người chơi.

Tài liệu này dùng độc lập trong phiên mới. Có thể kéo riêng file này vào cuộc trò chuyện khi đang mở workspace `D:\work_space\river`. Các ảnh và code nằm trên máy, file Markdown chỉ chứa đường dẫn và bảng tra cứu.

## 1. Phân biệt hai danh sách

| Dữ liệu | Đường dẫn | Công dụng |
|---|---|---|
| Bảng ID ảnh | `D:\dream_project\hanle_new_image\all_405_mapped_ingredients.csv` | 405 ID riêng biệt. Tra `ingredient_id`, `name_vi`, `name_en`, `category`, `new_filename`, `note`. |
| Ảnh gốc | `D:\dream_project\hanle_new_image\daily-mate-assets\ingredients` | 405 JPG đã kiểm tra tồn tại. Mở đúng `new_filename`. Hai thư mục `icon` và `thumb` chứa bản WebP của cùng ID. |
| Danh mục game | [ingredients.json](ingredients.json) | 400 khóa như `ca_chua`, `thit_heo`. Trường `art` là chỉ mục hình của game, không dùng làm ID ảnh gốc. |
| Đối chiếu ban đầu | [ingredient-audit.csv](ingredient-audit.csv) | 184 mã trùng tên Việt, 216 mã cần đối chiếu. Trùng tên vẫn cần xem ảnh. |
| Mẫu đã vẽ | [assets/slicing/](assets/slicing/) | 10 SVG dùng trong 9 công thức. Đây là mẫu phong cách và kỹ thuật. Cần kiểm tra lại độ giống ảnh trước khi tính là hoàn tất. |

**Chọn phạm vi theo yêu cầu phiên mới.** Nếu yêu cầu “400 nguyên liệu trong game”, lấy 400 khóa JSON làm danh sách đích. Nếu yêu cầu “toàn bộ ảnh gốc theo ID”, lấy đủ 405 dòng CSV. Nếu cần đúng 400 ID ảnh gốc, cần xác định 5 ID loại trừ. Đừng tự cắt 5 dòng cuối hoặc ghép theo số thứ tự. ID nguồn không liên tiếp. Không suy ra rằng hai danh mục chỉ khác nhau 5 món.

### Cách xác định đúng ảnh

1. Đọc CSV bằng UTF-8 có hỗ trợ BOM. Dùng `new_filename` trong thư mục JPG. `original_filename` chỉ là tên lịch sử. Trường `match_type` mô tả cách nguồn đã ghép ảnh, không xác nhận quan hệ với mã game.
2. Đối chiếu tên Việt, tiếng Anh, họ nguyên liệu, bộ phận và trạng thái như tươi, khô, xay, đã bóc vỏ. Đọc `note`, mở trực tiếp ảnh JPG và xem chi tiết. Không vẽ theo tên file, emoji hoặc tên món ăn.
3. Nếu thấy nhiều ứng viên, ghi các ID có thể đúng và lý do, tiếp tục các mục rõ ràng. Không gán một loại cá cụ thể cho `ca_tuoi` chỉ vì cùng nhóm. Mẫu `rau_cu.svg` đang dùng cà rốt đại diện, chưa xác nhận được ID nguồn.
4. Ví dụ, `ca_chua` → ID 9 → `ingredient_9.jpg` → `assets/slicing/ca_chua.svg`. `thit_heo` → 149. `tom` → 357. Ghi chú ảnh 357 cho biết nhiều con tôm trên đĩa. Chọn một con tiêu biểu làm chủ thể để cắt, giữ màu và dáng của tôm trong ảnh.

## 2. Phong cách cần giữ

**Nhìn ảnh gốc để nhận ra nguyên liệu, nhìn SVG mẫu để thống nhất nét vẽ.** Hình minh họa 2D cho game bếp mèo, màu ấm, khối mềm, góc nhìn hơi từ trên xuống. Người chơi cần phân biệt được nguyên liệu ở kích thước nhỏ và nhìn rõ đường cắt khi phóng to trên thớt.

- Bắt đầu từ dáng bao ngoài, tỷ lệ dài–rộng và 2–3 đặc điểm nhận dạng. Giữ đúng giống, màu thịt, vỏ, cuống, thớ và trạng thái chế biến thể hiện trong ảnh. Có thể xoay chủ thể để vừa thớt. Giữ đúng tỷ lệ tự nhiên của quả tròn.
- Bỏ phông trắng, đĩa, nhãn, tay người, chữ và vật trang trí. Nền trong suốt. Thớt, bóng đổ, vạch cắt và số gam do giao diện vẽ.
- Vẽ tay bằng code SVG với đường cong Bézier, mảng màu phẳng, viền ngoài khoảng 3 đơn vị, chi tiết 1,5–2,5 đơn vị. Bo đầu nét và góc. Chọn sắc viền đậm cùng họ màu với nguyên liệu.
- Dùng khoảng 4–7 sắc độ chính. Bóng nằm phía dưới hoặc bên phải, ánh sáng mềm từ trên trái. Giảm vân nhỏ khi thu về 48 px. Không thêm mắt, miệng vào rau quả. Tránh nhúng ảnh raster, tự động đồ từng điểm ảnh hoặc dùng một hình đổi màu cho hàng loạt loài khác nhau.

| Nhóm | Mẫu để mở | Chi tiết ưu tiên |
|---|---|---|
| Thịt | [Heo](assets/slicing/thit_heo.svg), [bò](assets/slicing/thit_bo.svg) | Tách thớ, lớp mỡ và mặt cắt. Mẫu heo dùng viền `#973f32`, thịt `#e97568`, mỡ `#fff0cf`. |
| Rau, củ, quả | [Cải](assets/slicing/rau_cai.svg), [cà rốt đại diện](assets/slicing/rau_cu.svg), [cà chua](assets/slicing/ca_chua.svg) | Dáng lá, gân chính, cuống, độ thuôn và vỏ. Chừa khoảng rõ giữa các lá. |
| Cá, hải sản | [Cá](assets/slicing/ca_tuoi.svg), [tôm](assets/slicing/tom.svg), [mực](assets/slicing/muc.svg), [cua](assets/slicing/cua.svg) | Hình thân, đốt vỏ, vây, càng hoặc xúc tu. Giữ phần chính đủ lớn để thao tác. |
| Khối mềm | [Đậu phụ](assets/slicing/dau_phu.svg) | Tách mặt trên, mặt trước và mặt bên bằng sắc độ. |
| Hạt, bột, nước, gia vị | Xem ảnh theo từng ID và [seasoning.js](seasoning.js) | Vẽ cụm hạt, ụ bột hoặc vật chứa phù hợp. Phân biệt thao tác rắc, đổ và chỉ hiển thị. Không ép mọi nguyên liệu lên thớt. |

## 3. Quy cách để SVG hoạt động trong game

- Thư mục dự án là `D:\work_space\river\HotemberL`. Với nguyên liệu cắt được đã khớp mã, lưu `assets/slicing/<game_id>.svg`. [build.py](build.py) lấy tên file bỏ đuôi làm khóa `sliceArt`. Nếu làm trọn bộ theo ID nguồn, có thể lưu bản nguồn ở `assets/ingredients-by-id/ingredient_<ingredient_id>.svg` rồi dùng bảng ánh xạ để tích hợp. File ngoài `assets/slicing` chưa được build tự động.
- Dùng UTF-8, mở ngay bằng `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 144">`. Chừa khoảng 12–20 đơn vị quanh chủ thể để hai phần có chỗ tách. Không thêm khai báo XML hay chú thích trước thẻ gốc vì [slicing.js](slicing.js) lấy phần bên trong từ dấu đóng thẻ đầu tiên.
- Với hình cắt được, có đúng một `<path data-mass="" d="…Z"/>` mô tả phần tính gam. Vẽ đường kín bằng tọa độ trực tiếp trong khung 320 × 144. Có thể dùng nhiều đường con kín trong cùng thuộc tính `d`. Tránh tính hai lần các phần chồng nhau.
- Bộ tính gam chỉ đọc `d` qua `Path2D` trên canvas 640 × 288. Nó bỏ qua `transform` của nhóm, nét viền, màu và các lớp khác. Đưa tọa độ thật vào đường khối lượng. Giữ phần ăn được trùng với vùng nhìn thấy. Loại bỏ cuống hoặc vật chứa khỏi vùng cân khi phù hợp.
- Tránh ID nội bộ trùng khi hai thớt cùng hiện, tài nguyên ngoài, script, sự kiện và CSS toàn cục. Ưu tiên đường dẫn và thuộc tính màu ngay trên phần tử. Không gắn chuyển động vào file nguyên liệu.
- [cook.js](cook.js) và [slicing.js](slicing.js) dùng chung thớt. Người chơi kéo đường thẳng dọc, ngang hoặc chéo. Chỉ nhả tay sau khi đi qua nguyên liệu mới tách hai phần. Gam mô phỏng theo diện tích. Giữ cơ chế này, không đưa thanh trượt trở lại.
- `#practice` lấy danh sách từ công thức trong [model.js](model.js). Thêm SVG chưa tự tạo tab tập cắt. Dùng trang kiểm tra riêng cho hàng trăm ảnh để tránh làm rối màn chơi. Không sửa công thức hay kho chỉ để hiển thị bộ mẫu.

## 4. Quy trình hàng loạt và bàn giao

1. Khi bắt đầu sản xuất, tạo hoặc tiếp tục bảng tiến độ `ingredient-svg-progress.csv` gồm `ingredient_id,game_id,name_vi,source_jpg,svg_path,interaction,status,notes`. Dùng các trạng thái `pending`, `needs_review`, `drawn`, `verified`. Không ghi đè file đối chiếu gốc.
2. Ưu tiên kiểm tra 10 mẫu sẵn có, sau đó làm theo nhóm khoảng 20–25 ảnh. Với mỗi ảnh, ghi đặc điểm cần giữ rồi viết SVG. Dùng code để tự động hóa việc đọc danh sách, dựng trang xem trước và kiểm tra lỗi. Kiểm tra trực quan từng hình trước khi đánh dấu hoàn tất.
3. Tạo trang HTML đối chiếu từng cặp JPG và SVG, kèm ID, tên, bản thu nhỏ 48 px và bản trên thớt 320 × 144. Kiểm tra nhầm loại, hình méo, viền bị cắt, vùng khối lượng sai, SVG trùng nội dung, ID trùng và đường dẫn thiếu.
4. Thử cắt dọc, ngang, chéo trên từng hình cắt được, kéo ngược chiều, hủy thao tác và thử lại. Hai phần phải khớp đường kéo, tổng gam bằng khối lượng ban đầu. Kiểm tra hai thớt cùng màn hình. Tập cắt giữ nguyên kho.
5. Chạy từ thư mục `D:\work_space\river` sau khi tích hợp.

```powershell
python HotemberL/build.py
python HotemberL/check.py
```

Mở [Thớt tập cắt](index.html#practice) và [Cắt & Nấu](index.html#cook). Bài kiểm thử hiện tại bao phủ công thức game. Cần kiểm tra riêng những SVG ngoài công thức. Lưu tiến độ sau mỗi lô, báo số ID nguồn đã xem, số SVG đạt, số mã game đã nối và các mục còn vướng. Không tính ba phiên bản JPG, icon và thumb thành ba nguyên liệu.

---

## Phụ lục A • Danh sách 405 ID ảnh gốc

Bảng chụp tại lúc viết tài liệu. Với ID N, mở `daily-mate-assets/ingredients/ingredient_N.jpg`. Cột cuối là ứng viên theo tên Việt trong bảng đối chiếu. Dấu – nghĩa là chưa có mã game trùng tên. Nếu dữ liệu thay đổi, đọc lại CSV và JSON.

| ID | Tên Việt | Tên Anh | Nhóm nguồn | Mã game trùng tên |
|---:|---|---|---|---|
| 7 | măng | bamboo shoots | Rau củ | – |
| 9 | cà chua | tomato | Rau củ | ca_chua |
| 16 | hành lá | green onion | Gia vị | hanh_la |
| 21 | rau răm | vietnamese coriander | Gia vị | rau_ram |
| 24 | ớt | chili pepper | Gia vị | ot |
| 25 | bông cải | broccoli | Rau củ | – |
| 26 | nấm mèo | wood ear mushroom | Rau củ | nam_meo |
| 28 | dứa | pineapple | Trái cây | dua |
| 29 | tỏi | garlic | Gia vị | toi |
| 31 | sả | lemongrass | Gia vị | sa |
| 39 | gừng | ginger | Gia vị | gung |
| 41 | cua | crab | Hải sản | cua |
| 52 | đậu que | green beans | Đậu & Hạt | dau_que |
| 62 | sườn heo | pork ribs | Thịt | – |
| 63 | đậu đen | black beans | Đậu & Hạt | dau_den |
| 65 | rau má | pennywort | Rau củ | rau_ma |
| 67 | chanh | lime | Trái cây | chanh |
| 71 | đậu hũ | tofu | Đã chế biến | – |
| 78 | bắp ngọt | sweet corn | Rau củ | bap_ngot |
| 80 | tai heo | pork ear | Thịt | – |
| 81 | cà rốt | carrot | Rau củ | ca_rot |
| 82 | cóc | ambarella fruit | Trái cây | coc |
| 83 | hành tím | shallot | Rau củ | hanh_tim |
| 102 | rau ngò rí | coriander leaves | Gia vị | – |
| 109 | táo | apple | Trái cây | tao |
| 110 | hạt óc chó | walnut | Đậu & Hạt | – |
| 120 | bột tỏi | garlic powder | Gia vị | bot_toi |
| 133 | nạm bò | beef brisket | Thịt | nam_bo |
| 136 | cải thìa | bok choy | Rau củ | cai_thia |
| 139 | bạc hà | mint | Gia vị | bac_ha |
| 142 | thịt bò | beef | Thịt | thit_bo |
| 149 | thịt heo | pork | Thịt | thit_heo |
| 150 | lá lốt | betel leaves | Rau củ | la_lot |
| 151 | nấm | mushroom | Rau củ | – |
| 164 | cải bó xôi | spinach | Rau củ | cai_bo_xoi |
| 166 | hành tây | onion | Rau củ | hanh_tay |
| 191 | su su | chayote | Rau củ | su_su |
| 195 | bầu | bottle gourd | Rau củ | bau |
| 202 | hoa chuối | banana blossom | Rau củ | – |
| 203 | xoài | mango | Trái cây | xoai |
| 206 | đậu phộng | peanut | Đậu & Hạt | dau_phong |
| 215 | khoai tây | potato | Rau củ | khoai_tay |
| 216 | hộp đậu trắng | canned white beans | Đã chế biến | – |
| 224 | cá hú | pangasius fish | Hải sản | – |
| 225 | dấm | vinegar | Đã chế biến | – |
| 232 | đuôi heo | pork tail | Thịt | – |
| 233 | củ cải | radish | Rau củ | – |
| 245 | dưa leo | cucumber | Rau củ | dua_leo |
| 273 | giò heo | pork hock | Thịt | gio_heo |
| 285 | nước dừa | coconut water | Đồ uống | nuoc_dua |
| 286 | củ hũ dừa | coconut core | Rau củ | – |
| 289 | rau muống | water spinach | Rau củ | rau_muong |
| 309 | bí đỏ | pumpkin | Rau củ | bi_do |
| 312 | kim chi | kimchi | Đã chế biến | kim_chi |
| 315 | sườn bò | beef ribs | Thịt | – |
| 324 | su hào | kohlrabi | Rau củ | su_hao |
| 350 | thì là | dill | Gia vị | thi_la |
| 351 | đậu hà lan | peas | Đậu & Hạt | dau_ha_lan |
| 353 | cần tây | celery | Rau củ | – |
| 354 | nấm rơm | straw mushroom | Rau củ | nam_rom |
| 355 | hạt điều | cashew | Đậu & Hạt | hat_dieu |
| 357 | tôm | shrimp | Hải sản | tom |
| 360 | đậu xanh | mung beans | Đậu & Hạt | dau_xanh |
| 366 | mướp | luffa | Rau củ | muop |
| 371 | giá | bean sprouts | Rau củ | – |
| 383 | nghêu | clam | Hải sản | ngheu |
| 384 | cá bông lau | pangasius fish | Hải sản | – |
| 387 | cải xoăn | kale | Rau củ | cai_xoan |
| 389 | bún | rice vermicelli | Ngũ cốc & Tinh bột | – |
| 395 | dầu ô liu | olive oil | Dầu & Mỡ | dau_o_liu |
| 397 | bacon | bacon | Đã chế biến | – |
| 421 | mơ | apricot | Trái cây | mo |
| 422 | ớt hiểm | bird chili | Gia vị | – |
| 457 | ớt chuông | bell pepper | Rau củ | ot_chuong |
| 458 | cánh gà | chicken wings | Thịt | canh_ga |
| 465 | nước mắm | fish sauce | Đã chế biến | nuoc_mam |
| 499 | cam | orange | Trái cây | cam |
| 513 | trứng cá | fish roe | Hải sản | – |
| 531 | dừa | coconut | Trái cây | dua_2 |
| 554 | tép | small shrimp | Hải sản | tep |
| 564 | đùi gà | chicken drumstick | Thịt | dui_ga |
| 573 | cá thu | mackerel | Hải sản | ca_thu |
| 580 | nạc heo | lean pork | Thịt | – |
| 583 | lưỡi heo | pork tongue | Thịt | – |
| 587 | bột nghệ | turmeric powder | Gia vị | bot_nghe |
| 591 | bông bí | pumpkin flower | Rau củ | – |
| 596 | ếch | frog | Thịt | – |
| 600 | củ cải đỏ | red radish | Rau củ | cu_cai_do |
| 601 | củ dền | beetroot | Rau củ | cu_den |
| 611 | cá lóc | snakehead fish | Hải sản | ca_loc |
| 612 | gạo | rice | Ngũ cốc & Tinh bột | – |
| 630 | cá trê | catfish | Hải sản | ca_tre |
| 631 | cá hố | hairtail fish | Hải sản | – |
| 640 | lá me | tamarind leaves | Rau củ | – |
| 641 | hàu | oyster | Hải sản | hau |
| 651 | cải cúc | garland chrysanthemum | Rau củ | cai_cuc |
| 691 | húng láng | spearmint | Gia vị | – |
| 692 | kinh giới | vietnamese balm | Gia vị | kinh_gioi |
| 730 | cơm | cooked rice | Ngũ cốc & Tinh bột | – |
| 731 | hộp cá ngừ | canned tuna | Đã chế biến | – |
| 766 | bơ | butter | Sữa & Trứng | – |
| 783 | củ sen | lotus root | Rau củ | cu_sen |
| 791 | cá cơm | anchovy | Hải sản | ca_com |
| 799 | đậu rồng | winged beans | Rau củ | dau_rong |
| 820 | rau mè | perilla leaves | Gia vị | – |
| 822 | rau xà lách | lettuce | Rau củ | – |
| 837 | bánh tráng | rice paper | Ngũ cốc & Tinh bột | banh_trang |
| 840 | trứng vịt | duck egg | Sữa & Trứng | trung_vit |
| 843 | mồng tơi | malabar spinach | Rau củ | mong_toi |
| 851 | miso | miso | Đã chế biến | – |
| 856 | nui | pasta | Ngũ cốc & Tinh bột | nui |
| 859 | cá rô phi | tilapia | Hải sản | ca_ro_phi |
| 865 | nấm kim châm | enoki mushroom | Rau củ | nam_kim_cham |
| 878 | bạch tuộc | octopus | Hải sản | bach_tuoc |
| 887 | tía tô | perilla leaves | Gia vị | tia_to |
| 888 | cá nục | mackerel | Hải sản | ca_nuc |
| 910 | bí xanh | winter melon | Rau củ | – |
| 934 | cá đối | mullet | Hải sản | ca_doi |
| 948 | cá ba sa | pangasius fish | Hải sản | – |
| 956 | đậu bắp | okra | Rau củ | dau_bap |
| 985 | nấm bào ngư | oyster mushroom | Rau củ | nam_bao_ngu |
| 996 | cá chạch | loach | Hải sản | – |
| 1006 | mật mía | molasses | Gia vị | – |
| 1020 | cá diêu hồng | tilapia | Hải sản | – |
| 1037 | sắn | cassava | Rau củ | san |
| 1038 | cải đỏ | red mustard greens | Rau củ | – |
| 1041 | cá ngừ | tuna | Hải sản | ca_ngu |
| 1050 | me | tamarind | Trái cây | me |
| 1062 | cá bống | goby fish | Hải sản | ca_bong |
| 1069 | cá hồng | snapper | Hải sản | – |
| 1071 | rong biển | seaweed | Rau củ | rong_bien |
| 1089 | cá bạc má | mackerel | Hải sản | – |
| 1091 | riềng | galangal | Gia vị | rieng |
| 1098 | bánh mì | bread | Đã chế biến | – |
| 1099 | cá kèo | goby fish | Hải sản | ca_keo |
| 1100 | bột mì | wheat flour | Ngũ cốc & Tinh bột | bot_mi |
| 1107 | cá duội | hairtail fish | Hải sản | – |
| 1117 | chuối | banana | Trái cây | chuoi |
| 1145 | bột xù | breadcrumbs | Đã chế biến | – |
| 1150 | táo tàu | jujube | Trái cây | – |
| 1153 | nước hầm gà | chicken broth | Đã chế biến | – |
| 1157 | bông điên điển | sesbania flower | Rau củ | – |
| 1162 | lòng heo | pork offal | Thịt | – |
| 1184 | gạo nếp | glutinous rice | Ngũ cốc & Tinh bột | gao_nep |
| 1186 | tempeh | tempeh | Đã chế biến | – |
| 1192 | gân bò | beef tendon | Thịt | gan_bo |
| 1206 | sa kê | breadfruit | Trái cây | – |
| 1207 | bột ngô | cornstarch | Đã chế biến | – |
| 1211 | miến | glass noodles (Southern: bún tàu) | Đã chế biến | – |
| 1228 | cá rô | perch | Hải sản | – |
| 1263 | rau đay | jute leaves | Rau củ | rau_day |
| 1303 | dầu vừng | sesame oil | Dầu & Mỡ | – |
| 1322 | Tỏi tây (Hành Boaro) | leek | Rau củ | – |
| 1330 | nấm hương | shiitake mushroom | Rau củ | nam_huong |
| 1334 | dưa hấu | watermelon | Trái cây | dua_hau |
| 1361 | sò | clam | Hải sản | – |
| 1382 | ngó sen | lotus stem | Rau củ | – |
| 1406 | bột gạo | rice flour | Đã chế biến | bot_gao |
| 1408 | bì heo | pork skin | Thịt | – |
| 1411 | tắc | kumquat | Trái cây | tac |
| 1419 | cải bẹ xanh | mustard greens | Rau củ | cai_be_xanh |
| 1425 | lê | pear | Trái cây | le |
| 1430 | cá mòi | sardine | Hải sản | – |
| 1464 | cá trắm | grass carp | Hải sản | ca_tram |
| 1467 | rau mầm | microgreens | Rau củ | – |
| 1469 | lá nori | nori | Rau củ | – |
| 1470 | đậu đỏ | red beans | Đậu & Hạt | dau_do |
| 1482 | óc heo | pork brain | Thịt | – |
| 1498 | chân gà | chicken feet | Thịt | chan_ga |
| 1499 | huyết heo | pork blood | Thịt | – |
| 1501 | măng tây | asparagus | Rau củ | mang_tay |
| 1502 | nấm tuyết | snow fungus | Rau củ | nam_tuyet |
| 1517 | rau thơm | herbs | Gia vị | – |
| 1518 | ức gà | chicken breast | Thịt | uc_ga |
| 1526 | cá lăng | catfish | Hải sản | – |
| 1535 | sữa chua | yogurt | Sữa & Trứng | sua_chua |
| 1548 | vani | vanilla | Gia vị | – |
| 1556 | đậu trắng | white beans | Đậu & Hạt | dau_trang |
| 1563 | khế | starfruit | Trái cây | khe |
| 1577 | hoa thiên lý | tonkin jasmine flower | Rau củ | – |
| 1585 | bột nếp | glutinous rice flour | Ngũ cốc & Tinh bột | bot_nep |
| 1604 | ngải cứu | mugwort | Gia vị | ngai_cuu |
| 1610 | bột cumin | cumin powder | Gia vị | – |
| 1624 | thịt ngan | duck meat | Thịt | thit_ngan |
| 1639 | rau dền | amaranth greens | Rau củ | rau_den |
| 1642 | cải thảo | napa cabbage | Rau củ | cai_thao |
| 1656 | sữa đậu nành | soy milk | Đồ uống | sua_dau_nanh |
| 1679 | ốc | snail | Hải sản | – |
| 1735 | trám | canarium fruit | Trái cây | – |
| 1737 | lát | galangal | Gia vị | – |
| 1747 | Mè (Vừng) | sesame seeds | Đậu & Hạt | – |
| 1780 | chanh dây | passion fruit | Trái cây | chanh_day |
| 1782 | mạch nha | malt syrup | Gia vị | – |
| 1791 | ghẹ | blue crab | Hải sản | ghe |
| 1795 | mì | noodles | Đã chế biến | – |
| 1817 | cải rổ | leaf mustard | Rau củ | – |
| 1843 | lá mơ | stinky vine leaves | Gia vị | – |
| 1881 | bánh phở | pho noodles | Ngũ cốc & Tinh bột | banh_pho |
| 1888 | rau om | rice paddy herb | Gia vị | – |
| 1889 | bánh phồng tôm | shrimp crackers | Đã chế biến | – |
| 1968 | hành tăm (củ nén) | shallot | Rau củ | – |
| 2057 | vỏ hoành thánh | wonton wrapper | Đã chế biến | – |
| 2089 | cà pháo | thai eggplant | Rau củ | ca_phao |
| 2213 | men | yeast | Đã chế biến | – |
| 2246 | sữa | milk | Sữa & Trứng | – |
| 2255 | hủ tiếu | hu tieu noodles | Đã chế biến | hu_tieu |
| 2285 | thăn heo | pork tenderloin | Thịt | than_heo |
| 2286 | lá cách | melientha leaves | Rau củ | – |
| 2304 | đậu đũa | yardlong beans | Đậu & Hạt | – |
| 2316 | gạo lứt | brown rice | Ngũ cốc & Tinh bột | gao_lut |
| 2339 | ô liu | olive | Trái cây | – |
| 2354 | cá tra | pangasius | Hải sản | – |
| 2387 | đường | sugar | Gia vị | duong |
| 2407 | ổi | guava | Trái cây | oi |
| 2438 | dọc mùng | taro stem | Rau củ | – |
| 2472 | yến mạch | oats | Ngũ cốc & Tinh bột | yen_mach |
| 2487 | cà tím | eggplant | Rau củ | ca_tim |
| 2571 | khoai lang | sweet potato | Rau củ | khoai_lang |
| 2586 | cật heo | pork kidney | Thịt | – |
| 2611 | mì somen | somen noodles | Đã chế biến | – |
| 2638 | thăn bò | beef tenderloin | Thịt | than_bo |
| 2661 | cải ngọt | choy sum | Rau củ | cai_ngot |
| 2682 | rau lang | sweet potato leaves | Rau củ | rau_lang |
| 2724 | ngưu bàng | burdock root | Rau củ | – |
| 2754 | cá he | carp | Hải sản | – |
| 2768 | cải brussels | brussels sprouts | Rau củ | – |
| 2831 | tảo xoắn | spirulina | Rau củ | – |
| 2862 | mướp đắng | bitter melon | Rau củ | – |
| 2890 | nội tạng gà | chicken offal | Thịt | – |
| 2985 | ngò gai | culantro | Gia vị | ngo_gai |
| 3020 | cải diếp | lettuce | Rau củ | – |
| 3024 | bột ngò | coriander powder | Gia vị | – |
| 3044 | thịt gà | chicken | Thịt | thit_ga |
| 3093 | ớt sừng | red chili | Gia vị | – |
| 3096 | cá đù | drum fish | Hải sản | – |
| 3104 | cá hói | tilapia | Hải sản | – |
| 3111 | ớt xanh | green chili | Gia vị | ot_xanh |
| 3265 | hẹ | chives | Gia vị | – |
| 3288 | tim heo | pork heart | Thịt | – |
| 3421 | cải xoong | watercress | Rau củ | – |
| 3552 | đậu gà | chickpeas | Đậu & Hạt | dau_ga |
| 3578 | cải cầu vồng | rainbow chard | Rau củ | – |
| 3608 | đu đủ | papaya | Trái cây | du_du |
| 3635 | bí ngòi | zucchini | Rau củ | bi_ngoi |
| 3662 | nước chanh | lemon juice | Đồ uống | – |
| 3672 | cá diếc | crucian carp | Hải sản | – |
| 3694 | hến | clam | Hải sản | – |
| 3735 | bánh mì sandwich | sandwich bread | Đã chế biến | – |
| 3738 | ketchup | ketchup | Đã chế biến | – |
| 3755 | chà là | date fruit | Trái cây | – |
| 3779 | lá ngải tía | perilla leaves | Gia vị | – |
| 3789 | cải dún | leaf mustard | Rau củ | – |
| 3878 | thịt vịt | duck | Thịt | thit_vit |
| 3925 | mayonnaise | mayonnaise | Đã chế biến | – |
| 3983 | bột gừng | ginger powder | Gia vị | – |
| 4039 | chùm ngây | moringa leaves | Rau củ | – |
| 4117 | cá đao | hairtail fish | Hải sản | – |
| 4313 | đậu que vàng | yellow beans | Rau củ | – |
| 4315 | dầu hạt nho | grapeseed oil | Dầu & Mỡ | – |
| 4370 | lá bắp cải | cabbage leaves | Rau củ | – |
| 4417 | thịt nguội | ham | Thịt | thit_nguoi |
| 4452 | thịt trâu | water buffalo | Thịt | thit_trau |
| 4485 | mực | squid | Hải sản | muc |
| 4491 | cá chốt | catfish | Hải sản | – |
| 4516 | tôm sú | shrimp | Hải sản | tom_su |
| 4548 | bồ công anh | dandelion | Rau củ | – |
| 4619 | dâu tây | strawberry | Trái cây | dau_tay |
| 4690 | cá chép | carp | Hải sản | ca_chep |
| 4823 | cá dứa | pangasius | Hải sản | – |
| 4870 | mùi tây | parsley | Gia vị | – |
| 4876 | bít tết | beef steak | Thịt | – |
| 4917 | bắp cải | cabbage | Rau củ | bap_cai |
| 4936 | cá cam | amberjack | Hải sản | – |
| 4945 | cá trôi | carp | Hải sản | – |
| 4978 | baking soda | baking soda | Đã chế biến | – |
| 4999 | vả | fig | Trái cây | – |
| 5049 | rau dớn | fern shoots | Rau củ | – |
| 5146 | cải | mustard greens | Rau củ | – |
| 5191 | trà xanh | green tea | Đồ uống | tra_xanh |
| 5307 | lá hương thảo | rosemary | Gia vị | – |
| 5413 | rạm | crab | Hải sản | – |
| 5468 | cọ | palm fruit | Trái cây | – |
| 5492 | đậu ngự | lima beans | Đậu & Hạt | dau_ngu |
| 5525 | lá mì | cassava leaves | Rau củ | – |
| 5625 | sen | lotus | Rau củ | – |
| 5715 | mỡ | lard | Dầu & Mỡ | – |
| 5809 | cải non | baby mustard greens | Rau củ | – |
| 5842 | củ nghệ | turmeric root | Gia vị | – |
| 5932 | trứng cút | quail eggs | Sữa & Trứng | trung_cut |
| 6001 | bao tử heo | pork stomach | Thịt | – |
| 6051 | rau bí | pumpkin leaves | Rau củ | – |
| 6084 | cá lạc | fish | Hải sản | – |
| 6101 | nước | water | Đồ uống | – |
| 6202 | mầm cải | mustard sprouts | Rau củ | – |
| 6211 | gan lợn | pork liver | Thịt | – |
| 6353 | cá chình | eel | Hải sản | – |
| 6512 | ngó khoai | taro stems | Rau củ | – |
| 6517 | má heo | pork jowl | Thịt | – |
| 6801 | tương ớt | chili sauce | Đã chế biến | tuong_ot |
| 6954 | rau rocket | arugula | Rau củ | – |
| 7069 | nước cốt chanh | lime juice | Gia vị | – |
| 7178 | bột yến mạch | oat flour | Ngũ cốc & Tinh bột | bot_yen_mach |
| 7186 | bông cải trắng | cauliflower | Rau củ | – |
| 7230 | cá saba | mackerel | Hải sản | ca_saba |
| 7283 | khoai từ | yam | Rau củ | khoai_tu |
| 7288 | Cá bơn (Halibut) | halibut | Hải sản | – |
| 7498 | mỳ trứng | egg noodles | Ngũ cốc & Tinh bột | – |
| 7531 | patê | pate | Đã chế biến | – |
| 7565 | kem whipping | whipping cream | Sữa & Trứng | – |
| 7566 | rau basil | basil | Gia vị | – |
| 7581 | thịt bê | veal | Thịt | thit_be |
| 7671 | thịt xay | meat filling | Thịt | – |
| 7682 | rau cải ngồng | choy sum | Rau củ | – |
| 7720 | rượu | cooking wine | Đồ uống | – |
| 7722 | bắp bò | beef shank | Thịt | bap_bo |
| 7753 | khoai môn | taro | Rau củ | khoai_mon |
| 7858 | trái cherry | cherry | Trái cây | – |
| 7953 | sứa | jellyfish | Hải sản | sua |
| 7988 | rau tàu bay | herb | Rau củ | – |
| 8055 | bột ớt | chili powder | Gia vị | – |
| 8147 | chao | fermented tofu | Đã chế biến | chao |
| 8161 | dầu hào | oyster sauce | Đã chế biến | dau_hao |
| 8180 | đậu nành | soybeans | Đậu & Hạt | dau_nanh |
| 8236 | nạc thăn | pork tenderloin | Thịt | – |
| 8251 | quả việt quất | blueberry | Trái cây | – |
| 8408 | lon bia | beer | Đồ uống | – |
| 8485 | khoai mỡ | purple yam | Rau củ | khoai_mo |
| 8581 | giá hẹ | bean sprouts | Rau củ | – |
| 8646 | hạt kê | millet | Ngũ cốc & Tinh bột | – |
| 8686 | maggi | seasoning sauce | Đã chế biến | – |
| 8790 | cá mú | grouper | Hải sản | ca_mu |
| 8868 | củ đậu | jicama | Rau củ | – |
| 8961 | cá minh thái | white fish fillet | Hải sản | – |
| 9054 | hoa cúc | chrysanthemum | Gia vị | – |
| 9067 | bưởi | pomelo | Trái cây | buoi |
| 9089 | hành tía tô | perilla | Gia vị | – |
| 9112 | diếp cừu | lamb's lettuce | Rau củ | – |
| 9170 | quýt | mandarin | Trái cây | quyt |
| 9410 | mì spaghetti | spaghetti | Ngũ cốc & Tinh bột | – |
| 9465 | cá đồng | fish | Hải sản | – |
| 9745 | quinoa | quinoa | Ngũ cốc & Tinh bột | – |
| 9784 | thịt đùi | chicken thigh | Thịt | – |
| 9795 | cá trích | herring | Hải sản | – |
| 9859 | lươn | eel | Hải sản | – |
| 9944 | vẹm | mussels | Hải sản | vem |
| 9957 | cá vược | sea bass | Hải sản | – |
| 9974 | cá mối | fish | Hải sản | – |
| 9993 | mít | jackfruit | Trái cây | mit |
| 10187 | rau cải đắng | bitter greens | Rau củ | – |
| 10209 | cốt lết | pork chop | Thịt | – |
| 10299 | xốt cà chua | tomato sauce | Đã chế biến | – |
| 10717 | lá theme | thyme | Gia vị | – |
| 10775 | hoa hẹ | garlic chives | Rau củ | – |
| 10815 | sữa dừa | coconut milk | Đã chế biến | – |
| 11001 | cá sủ | croaker | Hải sản | – |
| 11009 | cá sòng | horse mackerel | Hải sản | – |
| 11012 | bí ngòi vàng | yellow zucchini | Rau củ | – |
| 11028 | đậu mắc ngọc | navy beans | Đậu & Hạt | – |
| 11029 | đậu tây | kidney beans | Đậu & Hạt | – |
| 11032 | hạt bí | pumpkin seeds | Đậu & Hạt | hat_bi |
| 11063 | thịt nạc dăm | pork shoulder | Thịt | – |
| 11064 | cá phèn | goatfish | Hải sản | – |
| 11065 | bông so đũa | sesbania grandiflora flower | Trái cây | – |
| 11095 | trái lựu | pomegranate | Trái cây | – |
| 11127 | hạt lanh | flaxseeds | Đậu & Hạt | hat_lanh |
| 11241 | Phô mai Mozzarella | mozzarella | Sữa & Trứng | – |
| 11253 | tôm thẻ loại to | shrimp | Hải sản | – |
| 11289 | Thịt ba chỉ | pork belly | Thịt | – |
| 11609 | xúc xích | sausage | Thịt | xuc_xich |
| 11781 | bột nở | baking powder | Đã chế biến | bot_no |
| 11827 | dầu ăn | Vegetable Oil | Dầu & Mỡ | dau_an |
| 11828 | nước tương | Soy sauce | Gia vị | nuoc_tuong |
| 11829 | quế | Cinnamon | Gia vị | que |
| 11830 | dầu bơ | Avocado oil | Dầu & Mỡ | – |
| 11832 | bột hành | Onion powder | Gia vị | bot_hanh |
| 11835 | rau ngót | sweet leaf bush | Rau củ | rau_ngot |
| 11836 | rau sam | purslane | Rau củ | rau_sam |
| 11837 | Quả sấu | Indochina Dragonplum | Trái cây | – |
| 11843 | Con ruốc | Acetes / Krill | Hải sản | – |
| 11846 | Củ niễng | Manchurian wild rice stem | Rau củ | – |
| 11850 | Rau rút | Water mimosa | Rau củ | – |
| 11862 | Trứng gà | Chicken Egg | Sữa & Trứng | – |
| 11880 | Cá cơm muối ngâm dầu | Anchovies in oil | Đã chế biến | – |
| 11883 | Bột năng | Tapioca starch | Ngũ cốc & Tinh bột | bot_nang |
| 11884 | Bắp non | Baby corn | Rau củ | bap_non |
| 11888 | bột cà ri | Curry powder | Gia vị | bot_ca_ri |
| 11891 | Hành | Scallion | Rau củ | – |
| 11896 | Sườn non | Pork spare ribs | Thịt | suon_non |
| 11898 | Mì Soba | Soba noodles | Ngũ cốc & Tinh bột | mi_soba |
| 11900 | mật ong | Honey | Gia vị | mat_ong |
| 11907 | Tôm khô | Dried shrimp | Hải sản | tom_kho |
| 11910 | hạt tiêu | Black pepper | Gia vị | – |
| 11914 | Bông cải xanh baby | Broccolini | Rau củ | – |
| 11919 | tương bần | Ban soybean sauce | Gia vị | – |
| 11920 | cá mặn | Salted cod | Đã chế biến | – |
| 11923 | Trùng trục | Freshwater mussel | Hải sản | – |
| 11934 | Thịt băm | Minced pork | Thịt | – |
| 11938 | Đậu hũ trắng | Firm tofu | Rau củ | – |
| 11939 | Đậu hũ non | Silken tofu | Rau củ | dau_hu_non |
| 11941 | ớt khô | Dried chili | Gia vị | – |
| 11942 | đậu que dẹp | Flat beans | Rau củ | – |
| 11946 | dưa cải muối | Pickled mustard greens | Rau củ | – |
| 11967 | nấm mỡ | button mushroom | Rau củ | nam_mo |
| 11969 | nấm mũ | cremini mushroom | Rau củ | – |
| 12002 | mắm tôm | shrimp paste | Gia vị | mam_tom |

## Phụ lục B • 216 mã game cần đối chiếu

Các mục này có trong JSON nhưng chưa tìm thấy tên Việt trùng trực tiếp. Xem xét từ đồng nghĩa và ảnh thực tế trước khi gán ID.

| Mã game | Tên trong game | Nhóm game |
|---|---|---|
| banh_canh | Bánh canh | Bún mì |
| banh_da | Bánh đa | Bún mì |
| banh_da_cua | Bánh đa cua | Bún mì |
| banh_hoi | Bánh hỏi | Bún mì |
| banh_uot | Bánh ướt | Bún mì |
| bun_kho | Bún khô | Bún mì |
| bun_tuoi | Bún tươi | Bún mì |
| mi_gao | Mì gạo | Bún mì |
| mi_quang | Mì Quảng | Bún mì |
| mi_ramen | Mì ramen | Bún mì |
| mi_trung | Mì trứng | Bún mì |
| mi_udon | Mì udon | Bún mì |
| mi_y | Mì Ý | Bún mì |
| mien_dau | Miến đậu | Bún mì |
| mien_dong | Miến dong | Bún mì |
| bot_bap | Bột bắp | Bột |
| bot_cacao | Bột cacao | Bột |
| bot_chien_gion | Bột chiên giòn | Bột |
| bot_chien_xu | Bột chiên xù | Bột |
| bot_dau_xanh | Bột đậu xanh | Bột |
| bot_hanh_nhan | Bột hạnh nhân | Bột |
| bot_khoai_tay | Bột khoai tây | Bột |
| bot_que | Bột quế | Bột |
| bot_san_day | Bột sắn dây | Bột |
| bot_tra_xanh | Bột trà xanh | Bột |
| ca_basa | Cá basa | Cá |
| ca_chim | Cá chim | Cá |
| ca_duoi | Cá đuối | Cá |
| ca_hoi | Cá hồi | Cá |
| ca_khoai | Cá khoai | Cá |
| ca_tuoi | Cá tươi | Cá |
| cu_cai_trang | Củ cải trắng | Củ |
| cu_mai | Củ mài | Củ |
| cu_nang | Củ năng | Củ |
| cu_san | Củ sắn | Củ |
| khoai_so | Khoai sọ | Củ |
| nghe | Nghệ | Củ |
| rau_cu | Rau củ | Củ |
| ca_phe | Cà phê | Dầu và đồ uống |
| dau_dau_phong | Dầu đậu phộng | Dầu và đồ uống |
| dau_dua | Dầu dừa | Dầu và đồ uống |
| dau_gac | Dầu gấc | Dầu và đồ uống |
| dau_huong_duong | Dầu hướng dương | Dầu và đồ uống |
| dau_me | Dầu mè | Dầu và đồ uống |
| mo_heo | Mỡ heo | Dầu và đồ uống |
| nuoc_cot_dua | Nước cốt dừa | Dầu và đồ uống |
| nuoc_ep_cam | Nước ép cam | Dầu và đồ uống |
| nuoc_ep_tao | Nước ép táo | Dầu và đồ uống |
| nuoc_mia | Nước mía | Dầu và đồ uống |
| sua_hat | Sữa hạt | Dầu và đồ uống |
| sua_yen_mach | Sữa yến mạch | Dầu và đồ uống |
| tra_den | Trà đen | Dầu và đồ uống |
| tra_hoa_cuc | Trà hoa cúc | Dầu và đồ uống |
| bo_cau | Bồ câu | Gia cầm |
| chim_cut | Chim cút | Gia cầm |
| dui_vit | Đùi vịt | Gia cầm |
| ga_ac | Gà ác | Gia cầm |
| ga_tay | Gà tây | Gia cầm |
| gan_ga | Gan gà | Gia cầm |
| luon_vit | Lườn vịt | Gia cầm |
| me_ga | Mề gà | Gia cầm |
| thit_ga_xay | Thịt gà xay | Gia cầm |
| thit_ngong | Thịt ngỗng | Gia cầm |
| tim_ga | Tim gà | Gia cầm |
| uc_ga_tay | Ức gà tây | Gia cầm |
| xuong_ga | Xương gà | Gia cầm |
| dinh_huong | Đinh hương | Gia vị |
| duong_phen | Đường phèn | Gia vị |
| duong_thot_not | Đường thốt nốt | Gia vị |
| giam | Giấm | Gia vị |
| hoa_hoi | Hoa hồi | Gia vị |
| muoi | Muối | Gia vị |
| sa_te | Sa tế | Gia vị |
| thao_qua | Thảo quả | Gia vị |
| tieu | Tiêu | Gia vị |
| tuong_ca | Tương cà | Gia vị |
| hanh_nhan | Hạnh nhân | Hạt |
| hat_bi_xanh | Hạt bí xanh | Hạt |
| hat_chia | Hạt chia | Hạt |
| hat_de | Hạt dẻ | Hạt |
| hat_de_cuoi | Hạt dẻ cười | Hạt |
| hat_doi | Hạt dổi | Hạt |
| hat_dua | Hạt dưa | Hạt |
| hat_e | Hạt é | Hạt |
| hat_gai_dau | Hạt gai dầu | Hạt |
| hat_huong_duong | Hạt hướng dương | Hạt |
| hat_phi | Hạt phỉ | Hạt |
| hat_sen | Hạt sen | Hạt |
| hat_thong | Hạt thông | Hạt |
| mac_ca | Mắc ca | Hạt |
| me_den | Mè đen | Hạt |
| me_trang | Mè trắng | Hạt |
| oc_cho | Óc chó | Hạt |
| bao_ngu | Bào ngư | Hải sản |
| cau_gai | Cầu gai | Hải sản |
| oc_huong | Ốc hương | Hải sản |
| so_diep | Sò điệp | Hải sản |
| so_huyet | Sò huyết | Hải sản |
| tom_cang | Tôm càng | Hải sản |
| tom_hum | Tôm hùm | Hải sản |
| tu_hai | Tu hài | Hải sản |
| bap_nep | Bắp nếp | Ngũ cốc |
| bo_bo | Bo bo | Ngũ cốc |
| cao_luong | Cao lương | Ngũ cốc |
| diem_mach | Diêm mạch | Ngũ cốc |
| gao_basmati | Gạo basmati | Ngũ cốc |
| gao_te | Gạo tẻ | Ngũ cốc |
| gao_thom | Gạo thơm | Ngũ cốc |
| gao_tim | Gạo tím | Ngũ cốc |
| ke | Kê | Ngũ cốc |
| kieu_mach | Kiều mạch | Ngũ cốc |
| lua_mach | Lúa mạch | Ngũ cốc |
| lua_mi | Lúa mì | Ngũ cốc |
| nep_cai | Nếp cái | Ngũ cốc |
| nep_cam | Nếp cẩm | Ngũ cốc |
| nep_than | Nếp than | Ngũ cốc |
| tam | Tấm | Ngũ cốc |
| nam_bung_de | Nấm bụng dê | Nấm |
| nam_chan_dai | Nấm chân dài | Nấm |
| nam_dui_ga | Nấm đùi gà | Nấm |
| nam_hai_san | Nấm hải sản | Nấm |
| nam_hoang_de | Nấm hoàng đế | Nấm |
| nam_linh_chi | Nấm linh chi | Nấm |
| nam_moi | Nấm mối | Nấm |
| nam_ngoc_cham | Nấm ngọc châm | Nấm |
| nam_san_ho | Nấm san hô | Nấm |
| nam_so_nau | Nấm sò nâu | Nấm |
| nam_thong | Nấm thông | Nấm |
| nam_tram | Nấm tràm | Nấm |
| nam_truc | Nấm trúc | Nấm |
| bo_sap | Bơ sáp | Quả vườn |
| chom_chom | Chôm chôm | Quả vườn |
| dua_luoi | Dưa lưới | Quả vườn |
| hong_xiem | Hồng xiêm | Quả vườn |
| mam_xoi | Mâm xôi | Quả vườn |
| mang_cut | Măng cụt | Quả vườn |
| na | Na | Quả vườn |
| nhan | Nhãn | Quả vườn |
| nhot | Nhót | Quả vườn |
| sau_rieng | Sầu riêng | Quả vườn |
| viet_quat | Việt quất | Quả vườn |
| bap_cai_tim | Bắp cải tím | Rau lá |
| rau_cai | Rau cải | Rau lá |
| rau_can | Rau cần | Rau lá |
| xa_lach | Xà lách | Rau lá |
| bi_dao | Bí đao | Rau quả |
| bong_cai_xanh | Bông cải xanh | Rau quả |
| kho_qua | Khổ qua | Rau quả |
| sup_lo_trang | Súp lơ trắng | Rau quả |
| hung_lui | Húng lủi | Rau thơm |
| hung_que | Húng quế | Rau thơm |
| huong_thao | Hương thảo | Rau thơm |
| la_chanh | Lá chanh | Rau thơm |
| la_dua | Lá dứa | Rau thơm |
| ngo_ri | Ngò rí | Rau thơm |
| xa_huong | Xạ hương | Rau thơm |
| ba_chi | Ba chỉ | Thịt |
| duoi_bo | Đuôi bò | Thịt |
| mong_gio | Móng giò | Thịt |
| thit_bo_xay | Thịt bò xay | Thịt |
| thit_cuu | Thịt cừu | Thịt |
| thit_de | Thịt dê | Thịt |
| thit_heo_xay | Thịt heo xay | Thịt |
| vai_heo | Vai heo | Thịt |
| xuong_ong | Xương ống | Thịt |
| anh_dao | Anh đào | Trái cây |
| dao | Đào | Trái cây |
| hong | Hồng | Trái cây |
| kiwi | Kiwi | Trái cây |
| luu | Lựu | Trái cây |
| man | Mận | Trái cây |
| nho | Nho | Trái cây |
| thanh_long | Thanh long | Trái cây |
| vai | Vải | Trái cây |
| bo_lat | Bơ lạt | Trứng sữa |
| cheddar | Cheddar | Trứng sữa |
| kem_sua | Kem sữa | Trứng sữa |
| long_do | Lòng đỏ | Trứng sữa |
| long_trang | Lòng trắng | Trứng sữa |
| mozzarella | Mozzarella | Trứng sữa |
| parmesan | Parmesan | Trứng sữa |
| pho_mai | Phô mai | Trứng sữa |
| pho_mai_kem | Phô mai kem | Trứng sữa |
| sua_bot | Sữa bột | Trứng sữa |
| sua_chua_hy_lap | Sữa chua Hy Lạp | Trứng sữa |
| sua_dac | Sữa đặc | Trứng sữa |
| sua_de | Sữa dê | Trứng sữa |
| sua_tuoi | Sữa tươi | Trứng sữa |
| trung | Trứng | Trứng sữa |
| trung_muoi | Trứng muối | Trứng sữa |
| trung_ngong | Trứng ngỗng | Trứng sữa |
| dau_cove | Đậu cove | Đậu |
| dau_lang | Đậu lăng | Đậu |
| dau_nanh_non | Đậu nành non | Đậu |
| dau_phu | Đậu phụ | Đậu |
| dau_phu_chien | Đậu phụ chiên | Đậu |
| dau_tam | Đậu tằm | Đậu |
| gia_do | Giá đỗ | Đậu |
| tau_hu_ky | Tàu hũ ky | Đậu |
| tuong_dau | Tương đậu | Đậu |
| ca_hop | Cá hộp | Đồ khô |
| ca_kho | Cá khô | Đồ khô |
| cha_bo | Chả bò | Đồ khô |
| cha_bong | Chà bông | Đồ khô |
| cha_ca | Chả cá | Đồ khô |
| cha_lua | Chả lụa | Đồ khô |
| cu_kieu | Củ kiệu | Đồ khô |
| dua_cai | Dưa cải | Đồ khô |
| ky_tu | Kỷ tử | Đồ khô |
| lap_xuong | Lạp xưởng | Đồ khô |
| long_nhan | Long nhãn | Đồ khô |
| mang_kho | Măng khô | Đồ khô |
| mang_tuoi | Măng tươi | Đồ khô |
| muc_kho | Mực khô | Đồ khô |
| nho_kho | Nho khô | Đồ khô |
| tao_do | Táo đỏ | Đồ khô |
