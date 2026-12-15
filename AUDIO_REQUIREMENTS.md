# Danh Sách & Đặc Tả Toàn Bộ File Âm Thanh Cần Thu Thập — Bếp Mèo Dịu Dàng (*HotemberL*)

> **Mục đích tài liệu:** Bản kiểm kê **100% nhu cầu âm thanh (BGM, ASMR Nấu ăn, SFX Gameplay, Môi trường, Giọng nhân vật & UI)** được quét trực tiếp từ toàn bộ **19 màn hình/route**, **414 nguyên liệu** (`254` cắt thớt + `160` sơ chế trực tiếp), **2.347 món ăn trên 5 trạm bếp** (`Nồi`, `Chảo`, `Xửng hấp`, `Vỉ nướng`, `Tô trộn`), **18 thực khách Lottie**, **Máy Quay Gacha & Đập Hộp Món**, **Chợ Bác Gấu & Mini-game 3D Qua Sông**, **Đại Ca Mun** và **Học Viện Bác Sĩ Mèo**.
>
> Bạn có thể dùng trực tiếp cột **`[ ]`** trong file này làm checklist đi săn / tải / thu âm từng file và cột **Từ khóa tìm kiếm (Foley / SFX Search Tags)** để tra cứu cực nhanh trên Pixabay, Freesound, Mixkit, Zapsplat, Artlist hoặc Epidemic Sound.

---

## 1. Hiện Trạng Âm Thanh Trong Source Code (Kết Quả Quét Repo)

1. **Game 2D chính (`HotemberL/*.js`):**
   - Hiện **chưa có bất kỳ file âm thanh thật (`.mp3` / `.ogg` / `.wav`) nào** cho phần 2D.
   - Đang dùng tạm **19 tiếng "bíp / xì" tổng hợp bằng WebAudio `Oscillator` & `White Noise`** tại:
     - [seasoning.js](file:///d:/work_space/river/HotemberL/seasoning.js#L19-L74) (`playPotSfx`: `splash`, `pick`, `sprinkle`, `ding`, `water`, `sizzle`, `steam`, `toss`).
     - [cook.js](file:///d:/work_space/river/HotemberL/cook.js#L471) (`serve`: 1 tiếng bíp đơn `660Hz / 220Hz`).
     - [hall.js](file:///d:/work_space/river/HotemberL/hall.js#L92-L104) (`playBellSfx`: 2 nốt chuông synth).
     - [progress.js](file:///d:/work_space/river/HotemberL/progress.js#L187-L215) (`playGachaSfx`: `crank`, `pop`, `win`) & [progress.js](file:///d:/work_space/river/HotemberL/progress.js#L594-L629) (`playForgeSfx`: `charge`, `crack`, `win`, `fail`).
     - [bear_rig.js](file:///d:/work_space/river/HotemberL/bear_rig.js#L106-L117) (`tapBear`: 1 tiếng chirp ngắn).
     - [intro.js](file:///d:/work_space/river/HotemberL/intro.js#L63-L93) (`playIntroPopSfx`: tiếng nổ bong bóng synth + video `intro_web.mp4`).
   - Toàn bộ các khu vực còn lại (**Thớt cắt 254 nguyên liệu, Sơ chế 160 nguyên liệu, Nhạc nền BGM, Mua đồ Chợ/Shop, Tủ lạnh 11 ngăn, Khách vào quán, Đại Ca Mun, Bác Sĩ Mèo, Bản tin ngày, Thời tiết cửa sổ**) hiện đang **im lặng 100%**.
2. **Mini-game 3D Đi Chợ Qua Sông (`HotemberL/assets/market3d/`):**
   - Đã có sẵn hệ thống phát file trong [play.js](file:///d:/work_space/river/HotemberL/assets/market3d/play.js#L8-L21) đọc đúng **17 mã file** trong [sounds.json](file:///d:/work_space/river/HotemberL/assets/market3d/sounds.json) (`MC075_*`, `MC076_*`, `MC077_*`), nhưng cả 17 file trong `HotemberL/assets/market3d/audio/` hiện chỉ là **âm thanh giả lập bằng thuật toán Python** ([sound.py](file:///d:/work_space/river/HotemberL/assets/market3d/sound.py)), cần thay bằng âm thanh thu thật cho sống động.

---

## 2. Quy Chuẩn Kỹ Thuật Khi Đi Thu Thập & Xuất File

| Hạng mục | Thông số chuẩn khuyên dùng | Lý do kỹ thuật cho Web / Mobile PWA (iOS + Android + PC) |
| :--- | :--- | :--- |
| **File gốc lưu trữ (Master)** | `.wav` (`44.1 kHz` hoặc `48 kHz`, `16-bit`) | Giữ chất lượng sạch để cắt khoảng lặng đầu file và chuẩn hóa âm lượng. |
| **File đưa vào Game 2D** | **`.mp3` (`128–160 kbps`, Mono cho SFX, Stereo cho BGM)** *(hoặc `.m4a` AAC)* | **Rất quan trọng:** Trình duyệt Safari trên iPhone/iPad không hỗ trợ tốt `.ogg` trong thẻ `<audio>` chuẩn, trong khi **`.mp3` chạy mượt 100% trên cả iOS, Android và PC**. |
| **File đưa vào Game 3D (`market3d`)** | **`.ogg` (`Vorbis ~96–128 kbps`)** + giữ bản `.mp3` dự phòng | [play.js](file:///d:/work_space/river/HotemberL/assets/market3d/play.js#L13) hiện đang gọi đường dẫn cứng `audio/<MC_KEY>.ogg`. |
| **Cắt khoảng lặng đầu (Leading Silence)** | **`< 5 ms`** ở đầu mọi file SFX một lần (One-shot) | Khi người chơi vừa nhả tay cắt cá hoặc chạm lắc lọ muối, tiếng phải nổ ra **tức thì (0 độ trễ)** mới tạo cảm giác "đã tay". |
| **Vòng lặp mượt (Seamless Loop)** | Cắt đúng điểm **Zero-Crossing** + Crossfade đuôi `100–300 ms` | Dành cho **Nhạc nền (BGM)**, **Tiếng nồi sôi / chảo xèo / xửng hấp**, và **Tiếng mưa / gió** để không bị tiếng *"khực / tách"* khi lặp vòng. |
| **Chuẩn âm lượng (Loudness)** | • **BGM:** `-18` đến `-16 LUFS`<br>• **Loop Nấu ăn / Thời tiết:** `-20` đến `-18 LUFS`<br>• **SFX Chính (Cắt, Nêm, Mua, Gacha):** Peak `-3 dBFS`<br>• **SFX UI (Chạm nút):** Peak `-6 dBFS` | Giúp tiếng **ASMR cắt cá, tiếng nước sôi và tiếng lắc muối** luôn nổi rõ trên nền nhạc ấm áp mà không gây chói tai. |
| **Phong cách âm sắc chung** | **Cozy Acoustic & Organic ASMR** (Gỗ mộc, gốm sứ, thủy tinh, marimba, guitar gỗ) | Tuyệt đối **tránh** âm thanh điện tử 8-bit chói gắt, còi báo lỗi *buzzer* đỏ chói hay tiếng kim loại lạnh lẽo kiểu sci-fi. |

### Cấu trúc thư mục đề xuất để cất file thu thập

```text
HotemberL/assets/audio/
├── bgm/            # 9 bản nhạc nền (Loop 60s–120s)
├── ambience/       # 5 âm thanh thời tiết cửa sổ bếp (Loop 10s–20s) + đóng/mở cửa sổ
├── sfx_prep/       # 16 file Thớt cắt ASMR (7 chất liệu) & Sơ chế trực tiếp (5 thao tác)
├── sfx_cook/       # 25 file 5 Trạm nấu (sôi, xào, hấp, nướng, trộn) & Lắc 6 hũ gia vị
├── sfx_diner/      # 14 file Quầy khách, Sảnh 2.5D, Chuông, Bưng món 3 tầng & MèoReview
├── sfx_shop/       # 18 file Mua vật phẩm, Tiền Cá/Chuông, Tủ lạnh, Bác Gấu & Đại Ca Mun
├── sfx_gacha/      # 13 file Máy Quay Gacha xào bóng, Đập Hộp Món Ăn & Quay 10 NL
├── sfx_academy/    # 10 file Học viện Bác Sĩ Mèo, Thi 30 câu, Bản tin ngày & Intro
├── sfx_voice/      # 7 file Tiếng Mèo Đầu Bếp & 3 nhóm giọng Thực khách Mèo
└── sfx_ui/         # 8 file Chạm nút gỗ, chuyển Tab, mở Modal, lật trang sách

HotemberL/assets/market3d/audio/
└── MC075_*, MC076_*, MC077_*   # 17 file .ogg khớp sẵn 1:1 với play.js & sounds.json
```

---

## 3. Lộ Trình Thu Thập Theo 3 Mức Ưu Tiên (Tổng cộng: 138 File)

Để không bị ngợp khi đi thu thập, toàn bộ danh sách được gắn nhãn **`P0` / `P1` / `P2`**:
- 🔥 **`P0` — Gói Cốt Lõi Cần Có Ngay (`42 file`):** Chỉ cần thu đủ 42 file này là toàn bộ vòng lặp chính (*Nhạc nền bếp, Cắt cá/thịt/rau, Nồi sôi, Chảo xèo, Lắc muối/đường/mắm/nước, Mua đồ, Quay Gacha, Đập hộp, Phục vụ khách, Chạm nút*) sống dậy 100%!
- ⭐ **`P1` — Gói Hoàn Thiện Toàn Game (`58 file`):** Phủ đầy đủ 7 chất liệu cắt thớt, 5 thao tác sơ chế trực tiếp (đập trứng, khui lon...), đủ 5 trạm nấu (hấp, nướng, trộn), Chợ Bác Gấu, Tủ lạnh, Bác Sĩ Mèo và thay thế 17 file thật cho Game 3D Qua Sông.
- ✨ **`P2` — Gói Chiều Sâu ASMR & Polish (`38 file`):** Thời tiết 7 bầu trời ngoài cửa sổ, tiếng Mèo gừ gừ/ngạc nhiên, 3 tông giọng khách mèo, sự kiện Đại Ca Mun thu nợ và các tiểu tiết lật sách/đóng dấu.

---

## 4. Bảng Chi Tiết Từng File Âm Thanh Cần Thu Thập

### Nhóm A — Nhạc Nền (`bgm/` — 9 File Loop)

| Chọn | Ưu tiên | Tên file chuẩn | Màn hình sử dụng | Thời lượng & Kiểu | Mô tả cảm xúc & Nhạc cụ yêu cầu | Từ khóa tìm kiếm (Search Tags) |
| :-: | :-: | :--- | :--- | :---: | :--- | :--- |
| [ ] | 🔥 **P0** | `bgm_kitchen_home.mp3` | Trang chủ Gian Bếp (`#home`), Tủ lạnh, Đầu bếp, Sách, Bản tin | `60–120s` · **Loop** | Ấm áp, thư thái kiểu Ghibli / Cozy Cafe buổi sáng; guitar gỗ, piano mộc, glockenspiel nhẹ (~78 BPM). | `cozy acoustic cafe loop`, `ghibli kitchen waltz`, `warm ukulele peaceful game bgm` |
| [ ] | 🔥 **P0** | `bgm_dining_hall.mp3` | Sảnh Quán 2.5D (`#hall`) & Quầy Đơn Hàng (`#orders`) khi Mở Ca | `60–120s` · **Loop** | Bossa nova / Jazz quán ăn vui tươi, thân thiện, nhịp dập dìu đón khách (~98 BPM). | `cozy diner bossa nova loop`, `cute restaurant jazz bgm`, `cafe management game music` |
| [ ] | 🔥 **P0** | `bgm_cooking_bench.mp3` | Thớt Cắt & Bàn Bếp Nêm Nếm (`#cook`, `#practice`) | `60–90s` · **Loop** | Pizzicato dây & marimba gỗ **thưa, tối giản**, chừa khoảng trống tần số để tiếng **ASMR cắt cá, sôi, lắc muối** nghe rõ nhất (~92 BPM). | `light cooking puzzle bgm`, `playful pizzicato marimba loop`, `minimal kitchen game music` |
| [ ] | ⭐ **P1** | `bgm_rush_hour.mp3` | Giờ Ăn Đông Khách (`sh.rush`, `+20% Tip`) & Đua thời gian khách chờ | `45–90s` · **Loop** | Nhịp nhanh rộn ràng hơn (~120 BPM), thêm tiếng shaker/tambourine thúc giục vui nhộn nhưng không gây stress. | `upbeat cooking rush bgm`, `happy busy kitchen loop`, `cute time management music` |
| [ ] | ⭐ **P1** | `bgm_market_bear.mp3` | Chợ Mua Sỉ Bác Gấu (`#market`), Cửa hàng Bếp (`#shop`), Nạp Chuông | `60–90s` · **Loop** | Không khí phiên chợ quê ven sông tươi sáng; sáo gỗ/recorder, guitar mộc, nhịp rảo bước mua sắm. | `rpg town market music loop`, `cozy village shop bgm`, `cheerful acoustic folk market` |
| [ ] | ⭐ **P1** | `bgm_market_3d_run.mp3` | Mini-game 3D Đi Chợ Qua Sông (`#river` / `market3d.html`) | `60–90s` · **Loop** | Nhạc phiêu lưu nhí nhảnh, tiết tấu nảy đều từng bước nhảy của Mèo qua cầu và bè tre (~115 BPM). | `cute adventure platformer loop`, `playful hopping game bgm`, `sunny countryside stroll music` |
| [ ] | ⭐ **P1** | `bgm_gacha_arcade.mp3` | Quầy Bí Kíp: Máy Quay Nguyên Liệu & Đập Hộp Món (`#draw`) | `45–75s` · **Loop** | Hộp nhạc (music box) pha celesta kỳ ảo, lấp lánh, kích thích sự tò mò mở quà. | `magical music box gacha bgm`, `whimsical toy shop loop`, `mystery prize arcade music` |
| [ ] | ✨ **P2** | `bgm_doctor_academy.mp3` | Học Viện Bác Sĩ Mèo & Phòng Thi 30 Câu (`#doctor`, `#quiz`) | `60–90s` · **Loop** | Điềm đạm, trong trẻo kiểu thư viện gỗ / lớp học nhỏ, giúp người chơi tập trung đọc câu hỏi. | `calm study lofi acoustic loop`, `gentle classroom game bgm`, `cozy library piano loop` |
| [ ] | ✨ **P2** | `bgm_mun_debt.mp3` | Hộp thoại Đại Ca Mun Thu Nợ (`#munDialog` kỳ thu nợ) | `30–60s` · **Loop** | Jazz / Swing "mèo giang hồ" hài hước, tiếng contrabass đi bộ (`walking bass`) + búng tay ngầu nhưng đáng yêu. | `sneaky cat jazz loop`, `cartoon mafia swing bgm`, `quirky upright bass detective` |

---

### Nhóm B — ASMR Bước 1: Thớt Cắt (`254` Nguyên Liệu `slice`) & Sơ Chế Trực Tiếp (`160` Nguyên Liệu `direct`) (`sfx_prep/` — 16 File)

> **Cơ chế thông minh trong code ([slicing.js](file:///d:/work_space/river/HotemberL/slicing.js) & [build.py](file:///d:/work_space/river/HotemberL/build.py)):** Game có **254 nguyên liệu lên thớt cắt** và **160 nguyên liệu đong/đập/rót/khui trực tiếp**. Bạn **KHÔNG cần kiếm 414 file riêng lẻ** — chỉ cần thu **7 file tiếng cắt theo chất liệu vật lý** + **5 file thao tác sơ chế trực tiếp** dưới đây là phủ chuẩn xác 100% cả 414 nguyên liệu!

| Chọn | Ưu tiên | Tên file chuẩn | Thao tác & Nhóm nguyên liệu đại diện trong game | Thời lượng | Mô tả âm thanh ASMR cần thu thập | Từ khóa tìm kiếm / Cách tự thu Foley |
| :-: | :-: | :--- | :--- | :---: | :--- | :--- |
| [ ] | 🔥 **P0** | `sfx_knife_swipe_guide.mp3` | Đặt tay & kéo đường vạch dao trên thớt (`pointerdown/move` trong `drawCut`) | `0.15–0.3s` | Tiếng lướt lưỡi dao thép mảnh, mượt hoặc tiếng đầu dao miết nhẹ mở đường cắt. | `knife blade subtle whoosh`, `thin metal swipe soft` |
| [ ] | 🔥 **P0** | `sfx_slice_fish_seafood.mp3` | **Cắt Cá & Hải sản mềm (~48 mục):** Cá lóc, cá hồi, cá thu, cá mú, cá hú, mực ống, bạch tuộc | `0.25–0.45s` | Tiếng dao sắc **xẻ ngọt qua thớ thịt cá tươi ẩm mềm** (`wet fleshy slice`) kết thúc bằng tiếng lưỡi dao chạm thớt gỗ *"cộc"* đầm êm. | `knife slicing raw fish cutting board`, `wet meat fillet slice foley` *(Tự thu: thái 1 lát cá hồi/cá lóc thật trên thớt gỗ)* |
| [ ] | ⭐ **P1** | `sfx_slice_shell_crustacean.mp3` | **Cắt Tôm / Cua có vỏ (~11 mục):** Tôm tươi, tôm sú, tôm thẻ, cua, ghẹ | `0.25–0.45s` | Tiếng dao cắt **giòn rụm qua lớp vỏ kitin** của tôm/cua kèm tiếng chạm thớt gỗ. | `cutting shrimp shell crunch`, `crab shell chop cutting board` |
| [ ] | 🔥 **P0** | `sfx_slice_meat_boneless.mp3` | **Thái Thịt tươi không xương (~33 mục):** Thịt heo, ba chỉ, thịt bò, nạm bò, ức gà, thịt vịt, bacon | `0.25–0.45s` | Tiếng thái đầm chắc qua **thớ thịt dày có độ đàn hồi** + tiếng thớt gỗ ấm. | `knife slicing raw beef wood board`, `pork belly slice chop foley` |
| [ ] | ⭐ **P1** | `sfx_slice_meat_bone.mp3` | **Chặt Sườn / Sụn / Gia cầm (~12 mục):** Sườn heo, sườn non, giò heo, đuôi heo, cánh gà, đùi gà, tai heo | `0.30–0.50s` | Tiếng dao phay **chặt dứt khoát có độ giòn sụn/xương** nảy trên thớt gỗ dày. | `cleaver chop ribs cutting board`, `heavy meat bone chop wood` |
| [ ] | 🔥 **P0** | `sfx_slice_veg_crunchy.mp3` | **Cắt Rau củ & Quả giòn cứng (~95 mục):** Cà rốt, bông cải, măng, khoai tây, hành tây, hành tím, dưa leo, táo, lê, cóc, đậu que | `0.20–0.38s` | Tiếng cắt **"RỘP / SẬT!" giòn tan cực đã tai chuẩn ASMR** + gõ nhẹ xuống mặt thớt gỗ. | `crisp carrot chop wood cutting board`, `crunchy vegetable slice asmr` *(Tự thu: cắt đôi củ cà rốt trên thớt gỗ)* |
| [ ] | ⭐ **P1** | `sfx_slice_veg_leafy.mp3` | **Thái Rau lá & Rau bó (~35 mục):** Rau cải ngọt, cải thìa, xà lách, bắp cải, rau muống, rau má, kim chi | `0.22–0.40s` | Tiếng dao xắt **"xoẹt - sột"** qua bó lá rau tươi nhiều chất xơ. | `chopping cabbage lettuce knife foley`, `leafy greens slice cutting board` |
| [ ] | ⭐ **P1** | `sfx_slice_soft_juicy.mp3` | **Cắt Đồ mềm / Mọng nước (~20 mục):** Đậu phụ (đậu hũ), cà chua, dứa, cam, chanh, xoài chín, dưa hấu, dâu tây, bơ, phô mai, bánh mì | `0.22–0.40s` | Tiếng dao lướt **êm, mọng nước** (`juicy ripe tomato / soft tofu slice`) chạm nhẹ thớt gỗ. | `slicing juicy tomato foley`, `soft fruit knife cut board` |
| [ ] | ⭐ **P1** | `sfx_knife_invalid_slip.mp3` | Kéo dao hụt chưa qua hết mép nguyên liệu (`!cutRes`) | `0.15–0.25s` | Tiếng khựng gỗ nhẹ (`soft wood tap / slip`) báo cần kéo lại hết mép. | `soft wood block dull tap`, `gentle cancel wood knock` |
| [ ] | 🔥 **P0** | `sfx_slice_perfect_ding.mp3` | Nhát cắt đạt **Chuẩn tâm `≥ 85đ`** (`tier === 'ok'`, sai số trong vùng hoàn hảo) | `0.35–0.60s` | Tiếng chuông nhỏ trong veo lấp lánh báo miếng cắt chuẩn số gram mục tiêu! | `bright sparkle chime short`, `perfect hit xylophone ding` |
| [ ] | ✨ **P2** | `sfx_slice_keep_fridge.mp3` | Hai nửa nguyên liệu tách ra, phần dư tự cất lại vào Tủ lạnh | `0.25–0.40s` | Tiếng trượt gỗ êm / gói giấy gọn gàng. | `soft paper wrap slide foley`, `wooden piece slide gentle` |
| [ ] | 🔥 **P0** | `sfx_prep_egg_crack.mp3` | **Sơ chế trực tiếp `🥚 Đập & lấy`:** Trứng gà, trứng vịt, trứng cút ([cook.js](file:///d:/work_space/river/HotemberL/cook.js#L379)) | `0.45–0.75s` | Tiếng gõ vỏ trứng vào mép chén *"cách"*, tách vỏ giòn và lòng trứng rơi *"bụp"* xuống bát. | `cracking egg into bowl foley`, `egg shell crack splat` |
| [ ] | 🔥 **P0** | `sfx_prep_liquid_pour.mp3` | **Sơ chế trực tiếp `🫗 Rót đúng`:** Dầu ăn, dầu ô liu, sữa, nước dừa, dấm, sốt, rượu ([cook.js](file:///d:/work_space/river/HotemberL/cook.js#L380)) | `0.50–0.85s` | Tiếng rót chất lỏng *"óc ách / róc rách"* mượt mà vào chén đong. | `pouring cooking oil liquid into bowl`, `short water milk pour foley` |
| [ ] | ⭐ **P1** | `sfx_prep_can_open.mp3` | **Sơ chế trực tiếp `🥫 Khui & lấy`:** Hộp cá ngừ, hộp đậu, lon bia, đồ hộp ([cook.js](file:///d:/work_space/river/HotemberL/cook.js#L381)) | `0.45–0.75s` | Tiếng bật khoen nắp lon thiếc *"tách - xì - xoẹt"* chân thực. | `tin can pull tab open foley`, `canned food pop open` |
| [ ] | ⭐ **P1** | `sfx_prep_grain_measure.mp3` | **Sơ chế trực tiếp `🌾 Đong phần`:** Gạo, gạo lứt, đậu xanh, đậu đen, hạt điều, mè, bún/nui khô ([cook.js](file:///d:/work_space/river/HotemberL/cook.js#L382)) | `0.45–0.80s` | Tiếng trút hạt gạo / hạt đậu khô chảy rào rào vào bát sứ. | `pouring dry rice beans into ceramic bowl`, `grain scoop rattle foley` |
| [ ] | ✨ **P2** | `sfx_prep_powder_scoop.mp3` | **Sơ chế trực tiếp `🥄 Múc đủ`:** Bột mì, bột ngô, miso, gia vị đong ([cook.js](file:///d:/work_space/river/HotemberL/cook.js#L383)) | `0.30–0.55s` | Tiếng muỗng gỗ xúc vào hũ bột mịn *"sột"* êm ái. | `wooden spoon scoop flour powder foley` |

---

### Nhóm C — ASMR Bước 2: 5 Trạm Nấu (`Nồi · Chảo · Xửng Hấp · Vỉ Nướng · Tô Trộn`) & Lắc 6 Hũ Gia Vị (`sfx_cook/` — 25 File)

> **Bám sát 100% [seasoning.js](file:///d:/work_space/river/HotemberL/seasoning.js) & [model.js](file:///d:/work_space/river/HotemberL/model.js#L42-L48):** Kho `2.347` món ăn được chia vào **5 trạm nấu khác nhau** (`1.299` món Nồi `pot`, `726` món Chảo `pan`, `165` món Tô trộn `bowl`, `89` món Xửng hấp `steamer`, `68` món Vỉ nướng `grill`) cùng bàn gia vị **Chọn – Lắc/Giữ – Nếm thử**.

#### C1. Tiếng Bếp Lửa & Tiếng Sôi / Nấu Nền Theo Trạm (Loop + Thả Nguyên Liệu + Nút Kỹ Thuật)

| Chọn | Ưu tiên | Tên file chuẩn | Trạm bếp & Thời điểm phát trong [seasoning.js](file:///d:/work_space/river/HotemberL/seasoning.js) | Thời lượng & Kiểu | Mô tả âm thanh ASMR cần thu thập | Từ khóa tìm kiếm (Search Tags) |
| :-: | :-: | :--- | :--- | :---: | :--- | :--- |
| [ ] | ⭐ **P1** | `sfx_stove_gas_ignite.mp3` | Bấm chuyển từ Thớt Cắt sang Bàn Bếp có lửa (`pot`, `pan`, `steamer`, `grill`) | `0.45–0.75s` · One-shot | Tiếng bật đánh lửa bếp gas *"tạch-tạch-bùng"* ấm gọn khớp vòng lửa `.gasRing`. | `gas stove ignition click whoosh`, `kitchen burner light foley` |
| [ ] | 🔥 **P0** | `amb_cook_pot_boil.mp3` | **Trạm `pot` 🍲 Nồi đất / Canh hầm (`1.299` món)** — chạy nền suốt Bước 2 | `6–10s` · **Loop** | **Âm thanh nước súp / canh sôi ục ục** đều đặn, ấm cúng, bọt nước vỡ mềm mại (không quá dữ dội). | `soup pot boiling bubbling loop`, `gentle stew simmer water boil asmr` |
| [ ] | 🔥 **P0** | `amb_cook_pan_sizzle.mp3` | **Trạm `pan` 🍳 Chảo gang xào / Chiên (`726` món)** — chạy nền suốt Bước 2 | `6–10s` · **Loop** | Tiếng dầu ăn nóng **xèo xèo giòn rụm** liên tục trên mặt chảo gang. | `frying pan oil sizzle seamless loop`, `cast iron skillet sizzling asmr` |
| [ ] | ⭐ **P1** | `amb_cook_steamer_hiss.mp3` | **Trạm `steamer` 🧺 Xửng tre hấp (`89` món)** — chạy nền suốt Bước 2 | `6–10s` · **Loop** | Tiếng nước sôi cách thủy bên dưới kèm **hơi nước ấm xì phì phì** dịu nhẹ qua nan tre. | `bamboo steamer steam hiss loop`, `gentle kettle steam simmering loop` |
| [ ] | ⭐ **P1** | `amb_cook_grill_charcoal.mp3` | **Trạm `grill` 🔥 Vỉ nướng than hồng (`68` món)** — chạy nền suốt Bước 2 | `6–10s` · **Loop** | Tiếng than hồng nổ lách tách + mỡ thịt nhỏ xuống than xèo xèo thơm lừng. | `charcoal bbq grill sizzle crackle loop`, `meat grilling fire crackle` |
| [ ] | 🔥 **P0** | `sfx_drop_pot_splash.mp3` | Thả nguyên liệu đã cắt rơi vào **Nồi nước sôi** (`mountPot` -> `pot`) | `0.35–0.60s` · One-shot | Tiếng miếng cá/rau rơi **"tõm / ùm"** gọn vào nồi nước súp đặc (không vang như hồ bơi!). | `food drop into soup pot splash`, `small dense water plop kitchen` |
| [ ] | 🔥 **P0** | `sfx_drop_pan_sear.mp3` | Thả nguyên liệu tươi chạm mặt **Chảo dầu nóng** (`mountPot` -> `pan`) | `0.50–0.90s` · One-shot | Tiếng **"XÈOOOO!" bùng nhiệt** ngay khoảnh khắc đồ tươi chạm dầu nóng rồi dịu xuống nối vào loop. | `food hitting hot pan loud sizzle burst`, `meat sear oil flare foley` |
| [ ] | ⭐ **P1** | `sfx_drop_steamer_wood.mp3` | Xếp nguyên liệu vào **Xửng hấp tre** (`mountPot` -> `steamer`) | `0.35–0.60s` · One-shot | Tiếng đặt đĩa/nguyên liệu lên vỉ tre *"cộc"* êm + luồng hơi ấm bốc lên. | `bamboo basket lid place steam puff`, `wooden steamer place foley` |
| [ ] | ⭐ **P1** | `sfx_drop_grill_sear.mp3` | Đặt nguyên liệu lên **Vỉ nướng than** (`mountPot` -> `grill`) | `0.50–0.85s` · One-shot | Tiếng thịt chạm vỉ sắt nóng *"xèo"* đầm kèm tiếng lửa than bùng nhẹ. | `steak placed on hot grill grate sizzle`, `bbq grill sear impact` |
| [ ] | ⭐ **P1** | `sfx_drop_bowl_fresh.mp3` | Thả rau củ / trái cây vào **Tô trộn tươi** (`mountPot` -> `bowl`, `165` món) | `0.30–0.55s` · One-shot | Tiếng rau quả tươi rơi giòn nhẹ, sột soạt vào tô gốm/gỗ. | `fresh salad veggies drop into ceramic bowl`, `fruit pieces tumble bowl` |
| [ ] | 🔥 **P0** | `sfx_act_pot_stir.mp3` | Bấm nút kỹ thuật **`🥄 Khuấy nồi`** (`doStationAction` -> `pot`) | `0.60–1.0s` · One-shot | Tiếng muôi gỗ khuấy 2 vòng nước canh sóng sánh, chạm khẽ vào thành nồi đất. | `stirring thick soup pot wooden ladle`, `broth swirl ceramic pot foley` |
| [ ] | 🔥 **P0** | `sfx_act_pan_toss.mp3` | Bấm nút kỹ thuật **`🍳 Đảo chảo`** (`doStationAction` -> `pan`) | `0.60–1.0s` · One-shot | Tiếng xóc hất chảo gang + xẻng đảo thức ăn xèo xộc trên lửa lớn. | `wok stir fry toss spatula sizzle`, `pan toss cooking foley` |
| [ ] | ⭐ **P1** | `sfx_act_steamer_burst.mp3` | Bấm nút kỹ thuật **`💨 Hấp hơi`** (`doStationAction` -> `steamer`) | `0.60–1.0s` · One-shot | Tiếng hơi nước nóng ủ bùng lên *"phùùù"* ấm áp qua nắp gỗ. | `warm steam release burst cooking`, `pressure steam puff gentle` |
| [ ] | ⭐ **P1** | `sfx_act_grill_flip.mp3` | Bấm nút kỹ thuật **`🔥 Lật mặt`** (`doStationAction` -> `grill`) | `0.55–0.90s` · One-shot | Tiếng kẹp gắp lật miếng thịt nướng và áp mặt mới xuống vỉ than xém vàng *"tách - xèo!"*. | `bbq tongs flip meat grill sizzle`, `turning food on charcoal grill` |
| [ ] | ⭐ **P1** | `sfx_act_bowl_toss.mp3` | Bấm nút kỹ thuật **`🥄 Trộn đều`** (`doStationAction` -> `bowl`) | `0.60–1.0s` · One-shot | Tiếng đảo trộn rau gỏi / salad **sột soạt** thấm nước sốt tươi mát. | `tossing fresh green salad wooden spoons`, `mixing crispy slaw bowl foley` |

#### C2. Tiếng Nhấc Lọ, Lắc Muối / Đường / Chanh / Ớt / Nước Mắm, Rót Nước & Nếm Thử

| Chọn | Ưu tiên | Tên file chuẩn | Hũ gia vị & Thao tác trong [seasoning.js](file:///d:/work_space/river/HotemberL/seasoning.js) | Thời lượng & Kiểu | Mô tả âm thanh ASMR cần thu thập | Từ khóa tìm kiếm / Cách tự thu Foley |
| :-: | :-: | :--- | :--- | :---: | :--- | :--- |
| [ ] | 🔥 **P0** | `sfx_jar_pick_bench.mp3` | Chạm chọn 1 lọ gia vị trên khay gỗ đưa lên miệng nồi (`selectJar`) | `0.15–0.28s` · One-shot | Tiếng nhấc lọ thủy tinh nhỏ khỏi mặt bàn gỗ *"cạch - vút"* gọn gàng. | `small glass spice jar pick up wood table`, `ceramic jar clink soft` |
| [ ] | 🔥 **P0** | `sfx_shake_salt_sugar_tap.mp3` | **Lắc `Muối` hoặc `Đường` — Chạm nhanh 1 nhịp (`shakeEquippedOnce`)** | `0.18–0.32s` · One-shot | Tiếng **lắc lọ muối/đường hạt tinh thể *"xắc-xắc"* khô, sắc nét** + hạt rơi nhẹ! *(Code sẽ tự tăng nhẹ pitch theo độ mặn/ngọt).* | `salt shaker single shake rattle foley`, `sugar crystals jar shake short asmr` *(Tự thu: lắc 1 nhịp lọ muối hạt thủy tinh)* |
| [ ] | ⭐ **P1** | `sfx_shake_salt_sugar_hold.mp3` | **Giữ nghiêng `Muối` hoặc `Đường` — Rắc liên tục (`startActiveShake` Hold)** | `1.2–2.5s` · **Loop** | Tiếng hạt muối/đường tuôn chảy rào rào đều đặn khi giữ tay nghiêng hũ. | `pouring salt sugar crystals continuous loop`, `fine sand grain pour steady` |
| [ ] | 🔥 **P0** | `sfx_pour_lemon_sour.mp3` | **Vắt / Nhỏ `Chanh / Me` (`sour`, `shape:'drop'`)** | `0.22–0.40s` · One-shot | Tiếng vắt / nhỏ vài giọt nước cốt chanh tươi *"tách - tý tách"* thanh mát vào nồi. | `squeezing lemon juice drops liquid`, `water droplets drip into soup` |
| [ ] | 🔥 **P0** | `sfx_shake_chili_pepper.mp3` | **Lắc `Ớt bột / Tiêu` (`spicy`, `shape:'flake'`)** | `0.20–0.35s` · One-shot | Tiếng lắc mảnh ớt khô / xay tiêu *"sột-sột / rắc"* trầm và khô hơn tiếng muối tinh thể. | `pepper shaker flake rattle short`, `chili flakes jar shake foley` |
| [ ] | 🔥 **P0** | `sfx_pour_fish_sauce.mp3` | **Rưới `Nước mắm` (`addFishSauce` `+0.3 Mặn`)** | `0.30–0.55s` · One-shot | Tiếng nghiêng chai thủy tinh rưới 1 muỗng nước mắm sánh đậm *"óc - xèo nhẹ"* vào món ăn. | `soy sauce fish sauce bottle pour splash`, `small glass bottle liquid dash` |
| [ ] | 🔥 **P0** | `sfx_ladle_water_dilute.mp3` | **Rót `Gáo Nước Lọc` cứu món (`dilutePot` `-0.5` toàn bộ vị)** | `0.45–0.80s` · One-shot | Tiếng trút 1 gáo nước mát *"ào / ục"* vào nồi làm dịu hương vị ngay lập tức. | `ladle pouring water into pot splash`, `cup of water pour broth foley` |
| [ ] | ⭐ **P1** | `sfx_taste_broth_sip.mp3` | Bấm **`Chén Nếm Thử`** (`tasteBroth()` — Mèo nếm kiểm tra vị) | `0.50–0.85s` · One-shot | Tiếng dùng muỗng húp nhẹ 1 ngụm nhỏ *"soạt ~ chép chép"* đáng yêu kiểu hoạt hình. | `cute cartoon soup sip slurp short`, `tasting broth spoon sip foley` |
| [ ] | 🔥 **P0** | `sfx_flavor_sweetspot_ding.mp3` | Khi 1 thanh vị vừa chạm đúng **Vùng Xanh chuẩn vị (`✓`)** (`syncFlavorRow`) | `0.30–0.55s` · One-shot | Tiếng chuông pha lê / triangle *"Ting!"* sáng trong báo hiệu dừng tay đúng lúc! | `crystal bell ding sweet spot`, `clean triangle chime positive` |
| [ ] | ⭐ **P1** | `sfx_flavor_all_perfect.mp3` | Khi **tất cả 4 thanh vị đều khớp Vùng Xanh** (`✨ Chuẩn vị hoàn hảo!`) & `★ Nấu tự động` | `0.60–1.0s` · One-shot | Chuỗi 3 nốt chuông/harp lấp lánh ấm áp báo hiệu món ăn đã hoàn mỹ 100 điểm! | `magical recipe complete sparkle chord`, `cozy harp success glissando` |

*(Gợi ý nhỏ thêm cho Bước 2: Có thể thu kèm 1 âm cảnh báo êm `sfx_flavor_over_warn.mp3` ~`0.25s` tiếng gỗ trầm "bụp-ôi" khi người chơi lỡ tay rắc vọt quá ngưỡng sang Vùng Đỏ).*

---

### Nhóm D — Đón Khách, Sảnh Quán 2.5D, Bưng Món 3 Tầng & MèoReview (`sfx_diner/` — 14 File)

| Chọn | Ưu tiên | Tên file chuẩn | Sự kiện trong [hall.js](file:///d:/work_space/river/HotemberL/hall.js), [diner.js](file:///d:/work_space/river/HotemberL/diner.js) & [cook.js](file:///d:/work_space/river/HotemberL/cook.js) | Thời lượng | Mô tả âm thanh cần thu thập | Từ khóa tìm kiếm (Search Tags) |
| :-: | :-: | :--- | :--- | :---: | :--- | :--- |
| [ ] | 🔥 **P0** | `sfx_diner_door_open.mp3` | Bấm **`Mở cửa Ca`** (`toggleRealShift` sang `OPEN`) | `0.70–1.2s` | Tiếng chuông treo cửa quán cafe/tiệm bánh Nhật Bản *"leng keng"* ấm áp đón khách. | `cafe shopkeeper door bell chime`, `brass shop entrance bell warm` |
| [ ] | ✨ **P2** | `sfx_diner_door_close.mp3` | Bấm **`Đóng cửa`** ngừng nhận khách mới | `0.35–0.60s` | Tiếng lật biển gỗ `CLOSED` trên cửa *"cạch - cộc"* nhẹ nhàng. | `wooden sign flip door latch soft` |
| [ ] | 🔥 **P0** | `sfx_counter_invite_bell.mp3` | Bấm nút **`🔔 Mời khách`** (`ringBell()`) ở Sảnh hoặc Gian Bếp | `0.50–0.90s` | Tiếng gõ chuông bàn lễ tân bằng đồng *"Keng-keng!"* vang sáng, vui tai. | `service desk call bell double ding`, `hotel counter bell ring crisp` |
| [ ] | ⭐ **P1** | `sfx_guest_arrive_seat.mp3` | Khách thường bước vào quầy / đi vào ngồi bàn Sảnh 2.5D | `0.40–0.70s` | Tiếng bước chân nhẹ + tiếng kéo ghế gỗ ngồi vào bàn ấm cúng. | `wooden chair pull sit down soft`, `cute footsteps enter cafe` |
| [ ] | ⭐ **P1** | `sfx_vip_guest_sparkle.mp3` | **Khách VIP Ẩm thực / VIP Bệnh lý** xuất hiện ở Ghế VIP / Bàn thảm vàng | `0.80–1.3s` | Tiếng đàn harp lướt nhẹ kèm chuông vàng sang trọng báo hiệu có khách quý ghé quán! | `vip arrival golden harp sparkle`, `royal guest entrance chime` |
| [ ] | 🔥 **P0** | `sfx_order_accept_slip.mp3` | Bấm **`Nhận món`** (`admit(o)`) đưa phiếu lên dây kẹp bếp | `0.25–0.45s` | Tiếng gài tờ giấy thực đơn lên kẹp sắt nhà bếp *"xoẹt - tách!"*. | `paper order ticket clip restaurant`, `receipt slip snap foley` |
| [ ] | ⭐ **P1** | `sfx_order_decline_rep.mp3` | Bấm **`❌ Từ chối đơn`** (`-3` hoặc `-8` Uy tín quán) | `0.45–0.80s` | Tiếng trầm buồn nhẹ (2 nốt marimba đi xuống) báo mất Uy tín quán. | `gentle negative marimba two notes`, `soft decline disappointment ui` |
| [ ] | ⭐ **P1** | `sfx_patience_urgent_tick.mp3` | Đồng hồ chờ trên đầu khách chuyển sang **Đỏ `< 25%`** (10 giây cuối) | `0.80–1.0s` | Tiếng tích-tắc đồng hồ gỗ ấm nhưng gấp gáp nhắc người chơi sắp hết giờ chờ. | `wooden clock urgent tick tock`, `soft kitchen timer ticking` |
| [ ] | ⭐ **P1** | `sfx_patience_timeout_leave.mp3` | Khách hết kiên nhẫn (`0s`) bỏ về + giảm Tần suất khách | `0.60–1.0s` | Tiếng đẩy ghế đứng dậy + thở dài tiếc nuối rời cửa. | `chair push back sigh leave`, `customer walks away sad cue` |
| [ ] | ⭐ **P1** | `sfx_rush_hour_banner.mp3` | Bắt đầu **`✨ Giờ ăn đông khách! (+20% Tip Cá)`** giữa Ca | `0.80–1.3s` | Tiếng kẻng tam giác / chuông hội vui nhộn báo hiệu đợt khách đông nhiều tiền Tip! | `happy dinner bell festival chime`, `bonus rush start fanfare short` |
| [ ] | 🔥 **P0** | `sfx_serve_perfect_win.mp3` | Phục vụ đạt **`💖 Hoàn hảo (85–100đ)`** (`serve()` `grade === 2`) | `1.2–1.8s` | Tiếng đặt đĩa sứ xuống bàn + **Jingle chiến thắng tươi sáng, rực rỡ**, tim & sao bay lên! | `cozy victory jingle cooking game`, `5 star dish served fanfare warm` |
| [ ] | 🔥 **P0** | `sfx_serve_good_ok.mp3` | Phục vụ đạt **`🟢 Đạt chuẩn (60–84đ)`** (`serve()` `grade === 1`) | `0.70–1.1s` | Tiếng đặt đĩa sứ + hợp âm hoàn thành dễ chịu, ấm áp. | `pleasant dish served chime`, `good score acoustic chord game` |
| [ ] | 🔥 **P0** | `sfx_serve_fail_retry.mp3` | Phục vụ **`🚨 Chưa đạt (< 60đ)`** (`serve()` `grade === 0` / quá vị) | `0.60–1.0s` | Tiếng pizzicato / gỗ trượt hụt hẫng hài hước nhẹ nhàng (không chói gắt), khích lệ thử lại. | `comical oops pizzicato fail`, `cute cooking mistake sad trombone soft` |
| [ ] | ⭐ **P1** | `sfx_shift_summary_stamp.mp3` | Bảng **`Tổng kết Ca`** & đóng dấu đỏ **`Quán Hot`** trên *MèoReview* | `0.80–1.3s` | Tiếng tổng kết điểm + tiếng đóng con dấu gỗ lên giấy **"CỘP!"** thật chắc tay! | `heavy rubber stamp thud paper`, `level summary stamp fanfare` |

---

### Nhóm E — Mua Vật Phẩm, Tiền Tệ (`Cá` & `Chuông`), Chợ Bác Gấu, Tủ Lạnh & Đại Ca Mun (`sfx_shop/` — 18 File)

| Chọn | Ưu tiên | Tên file chuẩn | Thao tác Mua / Bán / Nâng cấp trong Game | Thời lượng | Mô tả âm thanh cần thu thập | Từ khóa tìm kiếm (Search Tags) |
| :-: | :-: | :--- | :--- | :---: | :--- | :--- |
| [ ] | 🔥 **P0** | `sfx_buy_item_checkout.mp3` | **Thanh toán Mua vật phẩm** tại `Cửa hàng Bếp`, `Trang trí Sảnh`, `Chợ Mua Sỉ`, `Mua Công thức`, `Mua Khách`, `Mở Bàn` | `0.50–0.85s` | Tiếng thanh toán mua hàng **"Ka-ching!" ấm áp** (chuông máy thu ngân cổ điển pha tiếng xu gỗ/đồng mềm mại). | `cozy shop purchase kaching`, `vintage cash register bell coin soft` |
| [ ] | 🔥 **P0** | `sfx_coin_fish_gain.mp3` | Nhận tiền **`Cá`** (`earnCurrency('fish')` khi thu tiền bàn, điểm danh, bán đồ 40%) | `0.25–0.45s` | Tiếng thu đồng xu mềm mại pha chút âm pop bong bóng tươi tắn đặc trưng của "tiền Cá". | `cute coin pickup pop game`, `wooden token coin collect chime` |
| [ ] | ⭐ **P1** | `sfx_tip_jar_collect.mp3` | Chạm thu hoạch **`Hũ tiền Tip`** tích lũy mỗi giờ (`collect()`) | `0.55–0.90s` | Tiếng lắc hũ thủy tinh đầy xu leng keng trút vào ví! | `glass tip jar coins shake collect`, `coin jar clink pour` |
| [ ] | 🔥 **P0** | `sfx_bell_golden_gain.mp3` | Nhận tiền hiếm **`Chuông Vàng 🔔`** (`earnCurrency('bell')`) | `0.60–1.0s` | Tiếng **lắc chuông lục lạc đồng vàng** ngân trong trẻo kèm đuôi bụi sao lấp lánh! | `golden sleigh bell jingle sparkle`, `cat collar bell chime magical` |
| [ ] | ⭐ **P1** | `sfx_equip_decor_place.mp3` | Mặc trang phục Mèo / Lắp đặt **Nội thất & Đồ trang trí Sảnh** (`equip`, `buyHallDecor`) | `0.40–0.70s` | Tiếng *"vút - bụp ✨"* lắp đồ gỗ êm ái kèm âm lấp lánh tăng **Độ Đẹp Quán**! | `furniture place pop sparkle game`, `cloth equip swoosh chime` |
| [ ] | ⭐ **P1** | `sfx_voucher_apply.mp3` | Nhận **Voucher Khung Giờ Vàng** hoặc áp mã giảm giá `-10%..-35%` khi mua hàng | `0.35–0.60s` | Tiếng bấm kìm soát vé / xé cuống phiếu giảm giá *"tách - xẹt!"* vui tai. | `ticket punch stamp snip foley`, `coupon apply UI chime` |
| [ ] | 🔥 **P0** | `sfx_not_enough_coin.mp3` | Bấm mua khi **thiếu `Cá`/`Chuông`** hoặc **Tủ lạnh đã đầy chỗ** | `0.20–0.35s` | Tiếng gõ gỗ đục 2 nhịp *"cộc-cộc"* nhẹ báo không thể mua. | `double dull wood knock error`, `soft locked item tap ui` |
| [ ] | ⭐ **P1** | `sfx_cart_basket_step.mp3` | Bấm **`+` / `−`** thêm bớt lô `100g / 250g / 500g` vào giỏ đi chợ Bác Gấu (`cartAdd`) | `0.15–0.28s` | Tiếng đặt gói thực phẩm vào giỏ mây đan *"sột"* nhẹ nhàng. | `wicker basket place item rustle`, `grocery bag add item soft` |
| [ ] | ⭐ **P1** | `sfx_unlock_padlock.mp3` | Mở khóa phôi nguyên liệu mới ở Chợ (`unlockMarketIng`) hoặc nâng sao Công thức (`upgrade`) | `0.50–0.85s` | Tiếng mở chốt khóa đồng *"cạch"* + chuông sáng mở khóa thành công! | `padlock click open sparkle chime`, `skill unlock bright chime` |
| [ ] | ⭐ **P1** | `sfx_fridge_door_open.mp3` | Mở màn hình **`Tủ lạnh của tôi`** & kéo **11 ngăn khay** (`openBin`) | `0.35–0.65s` | Tiếng mở gioăng cao su cửa tủ lạnh *"hút - tách"* êm mát / trượt khay nhựa mượt. | `refrigerator door open suction soft`, `plastic fridge drawer slide` |
| [ ] | ✨ **P2** | `sfx_fridge_sell_clean.mp3` | Dọn bớt tủ / Thanh lý nguyên liệu nhận lại `40% Cá` (`doLiquidate`) | `0.45–0.75s` | Tiếng thu dọn gọn gàng *"soạt"* nối tiếp tiếng đồng Cá hoàn về ví. | `tidy sweep whoosh coin return` |
| [ ] | ⭐ **P1** | `sfx_cat_eat_xp.mp3` | Cho Mèo ăn phần lẻ `<50g` hoặc `Cho ăn 50 Cá · +25 EXP` (`feedScrap`, `chef`) | `0.55–0.90s` | Tiếng Mèo nhai *"măm măm / nhồm nhoàm"* đáng yêu + tiếng điểm EXP bay lên! | `cute cartoon eating nom nom crunch`, `pet feed happy chime` |
| [ ] | ⭐ **P1** | `sfx_chef_level_up.mp3` | **Mèo Đầu Bếp lên Level / Tiến hóa** (Phụ Bếp → Đầu Bếp Lv 6 → Bếp Trưởng Lv 16) & tăng Bond Lv | `1.3–2.0s` | Khúc nhạc thăng cấp trang trọng, ấm áp, mở khóa ghế mới & kỹ năng mới! | `cozy rpg level up fanfare acoustic`, `rank evolution warm trumpet harp` |
| [ ] | ✨ **P2** | `sfx_bear_shopkeeper_greet.mp3` | Chạm chào **Bác Gấu Chủ Sạp** (`tapBear`, `wave`, `cheer`, `deal` lấp lánh kính) | `0.45–0.80s` | Tiếng gấu bác trai hiền hậu cười trầm *"Hô hô~"* thân thiện ấm áp (không gầm gừ dữ!). | `friendly cartoon bear warm chuckle`, `jolly shopkeeper hum voice` |
| [ ] | ✨ **P2** | `sfx_topup_rain_bells.mp3` | Mua thành công gói Nạp Chuông (`VietQR / PayPal`) hoặc ứng cứu trợ `100 Cá` | `1.2–1.8s` | Tiếng mở rương kho báu + mưa Chuông Vàng rơi leng keng rực rỡ! | `treasure chest open golden bells shower` |
| [ ] | ✨ **P2** | `sfx_mun_knock_contract.mp3` | **Đại Ca Mun** đến gõ cửa thu nợ kỳ 7 Ca / Ký hợp đồng nợ 3.600 Cá (`munOpen`, `munJoin`) | `0.70–1.1s` | Tiếng gõ cửa gỗ đầm chắc *"Cốc! Cốc! Cốc!"* kèm tiếng đóng dấu giấy nợ. | `firm wooden door knock three times`, `contract scroll unroll stamp` |
| [ ] | ✨ **P2** | `sfx_mun_seize_sad.mp3` | Không đủ tiền trả Mun -> bị thu nguyên liệu/đồ trang trí hoặc xin khất 1 Ca (`munCollect`) | `0.80–1.3s` | Tiếng bê đồ gỗ đi kèm nốt nhạc trầm kịch tính kiểu hoạt hình. | `comical confiscation sad cello pluck` |
| [ ] | ✨ **P2** | `sfx_mun_debt_free_50.mp3` | **Trả sạch 6 kỳ nợ Đại Ca Mun** -> Mở khóa **50 món bí truyền nhà Mun** (`munFinish`) | `2.0–3.0s` | Bản **Grand Fanfare huy hoàng nhất game** + pháo giấy ăn mừng tự do tài chính! | `grand celebration fanfare confetti horn`, `epic cozy quest complete jingle` |

---

### Nhóm F — Máy Quay Bí Kíp (Gacha Xào Bóng 2D), Đập Hộp Món Ăn & Quay 10 NL (`sfx_gacha/` — 13 File)

> **Bám sát từng mili-giây animation trong [progress.js](file:///d:/work_space/river/HotemberL/progress.js#L413-L722):**
> - **Máy Quay Nguyên Liệu (`1.92s`):** `0.00–0.38s` Vặn núm xoay vàng 360° $\rightarrow$ `0.18–1.38s` Xào 11 quả bóng vật lý va đập trong lồng kính $\rightarrow$ `1.38–1.88s` Rơi viên bóng trúng thưởng ra khay $\rightarrow$ Mở kết quả `3★ / 4★ / 5★`.
> - **Đập Hộp Món Ăn kiểu FIFA (`1.88s`):** Chọn 2–3 phôi $\rightarrow$ `0.00–0.60s` Tụ 3 cầu sáng hút vào rương $\rightarrow$ `0.60–1.25s` Rương rung lắc dữ dội & nứt tia sáng $\rightarrow$ `1.25–1.88s` Bật nắp nổ hào quang (**Thành công**) hoặc xì khói xám (**Thất bại**).

| Chọn | Ưu tiên | Tên file chuẩn | Pha Animation trong [progress.js](file:///d:/work_space/river/HotemberL/progress.js) & [engine.js](file:///d:/work_space/river/HotemberL/engine.js) | Thời lượng | Mô tả âm thanh cần thu thập | Từ khóa tìm kiếm (Search Tags) |
| :-: | :-: | :--- | :--- | :---: | :--- | :--- |
| [ ] | 🔥 **P0** | `sfx_gacha_crank_turn.mp3` | **Pha 1 Gacha (`0.00–0.38s`):** Xoay tay vặn kim loại 360° trên thân máy | `0.35–0.45s` | Tiếng vặn ổ xoay bánh răng máy Gachapon Nhật Bản **"Rắc-rắc-rắc-CẠCH!"** cực đã tay. | `gachapon crank turn mechanical ratchet`, `vending machine knob twist click` |
| [ ] | 🔥 **P0** | `sfx_gacha_balls_shuffle.mp3` | **Pha 2 Gacha (`0.18–1.38s`):** 11 quả cầu nhựa bay xoáy va nhau "xào xào" trong lồng kính | `1.15–1.30s` | Tiếng hàng chục **quả bóng nhựa rỗng va lốc cốc liên hồi** vào nhau và vào thành kính. | `plastic gachapon capsules rattling dome`, `lottery ping pong balls mixing machine` |
| [ ] | 🔥 **P0** | `sfx_gacha_capsule_drop.mp3` | **Pha 3 Gacha (`1.38–1.88s`):** Viên bóng trúng thưởng rơi qua ống trượt nảy ra khay | `0.35–0.55s` | Tiếng viên capsule nhựa rơi qua máng gỗ/kim loại *"lộc cộc - cốp!"*. | `plastic capsule drop chute clunk`, `vending prize dispense thud` |
| [ ] | 🔥 **P0** | `sfx_gacha_reveal_3star.mp3` | Mở kết quả Nguyên liệu **`3★` (Xanh lam — 75%)** | `0.70–1.1s` | Tiếng tách vỏ bóng nhựa *"bóc!"* + âm chime tươi sáng, gọn gàng. | `capsule pop open bright chime`, `common item reveal pleasant jingle` |
| [ ] | 🔥 **P0** | `sfx_gacha_reveal_4star.mp3` | Mở kết quả Nguyên liệu **`4★` (Tím Đặc sản — 20%)** | `1.0–1.5s` | Tiếng tách bóng + luồng sáng phép thuật lấp lánh cao trào hơn hẳn `3★`! | `epic rare item reveal magical shimmer`, `purple rarity pull chime` |
| [ ] | 🔥 **P0** | `sfx_gacha_reveal_5star.mp3` | Mở kết quả Nguyên liệu **`5★` (Vàng Hoàng gia — 5% / Pity 30)** | `1.5–2.3s` | **Âm nổ hào quang Hoàng Kim rực rỡ** + đàn harp & chuông ngân vang phấn khích tột đỉnh! | `legendary 5 star gacha pull fanfare`, `golden jackpot choir harp sparkle` |
| [ ] | ⭐ **P1** | `sfx_gacha_10pull_flip.mp3` | Lật mở bảng tổng kết **Quay ×10 lượt** hoặc **Hộp Khởi Nghiệp 10 Nguyên Liệu** (`triggerStarter10Spin`) | `0.80–1.3s` | Tiếng xòe/lật chuỗi thẻ bài liên hoàn nhanh, giòn kèm tiếng sao lấp lánh. | `card cascade deal rapid sparkle`, `multi reward pop sequence` |
| [ ] | ⭐ **P1** | `sfx_forge_slot_insert.mp3` | Đặt từng nguyên liệu phôi (`1/3`, `2/3`, `3/3`) vào **Hộp Đập Món Ăn** (`toggleForgeSlot`) | `0.20–0.35s` | Tiếng đặt mảnh phôi vào ổ gỗ phép thuật *"cạch - ngân nhẹ"* (tăng nhẹ pitch ở ô 2 & 3). | `rune stone slot insert wood chime`, `crafting ingredient place click` |
| [ ] | 🔥 **P0** | `sfx_forge_charge_orb.mp3` | **Pha 1 Đập Hộp (`0.00–0.60s`):** 3 cầu năng lượng xoáy hút vào rương gỗ | `0.55–0.65s` | Tiếng hút tụ năng lượng vút cao dần (`magical energy charge whoosh rising`). | `magic orb charge suck in rising`, `alchemy power up hum short` |
| [ ] | 🔥 **P0** | `sfx_forge_crack_tension.mp3` | **Pha 2 Đập Hộp (`0.60–1.25s`):** Rương rung bần bật, khe gỗ nứt sáng rực (kiểu mở thẻ FIFA!) | `0.60–0.70s` | Tiếng **gỗ rương căng nứt *"răng rắc"*** kết hợp nhịp trống/rung cao trào nghẹt thở! | `treasure chest wood cracking tension rumble`, `loot box shaking buildup` |
| [ ] | 🔥 **P0** | `sfx_forge_win_common.mp3` | **Pha 3 Đập Hộp Thành Công (`1★–3★`):** Nắp rương bật tung, nổ tia sáng mở Món Ăn mới! | `1.1–1.6s` | Tiếng bật nắp rương gỗ **"BÙNG - TING!"** tươi sáng, ấm áp mở ra món ăn mới! | `wooden chest burst open magic chime`, `crafting success fanfare warm` |
| [ ] | ⭐ **P1** | `sfx_forge_win_highstar.mp3` | **Pha 3 Đập Hộp Đại Thành Công (`4★–5★`):** Nổ hào quang vàng rực mở Đặc Sản / Bí Truyền! | `1.6–2.4s` | Tiếng nổ ánh sáng hoàng kim uy lực + nhạc hiệu đặc sản 5 sao vang dội! | `legendary craft upgrade explosion fanfare`, `gold card pack opening hit` |
| [ ] | 🔥 **P0** | `sfx_forge_fail_smoke.mp3` | **Pha 3 Đập Hộp Thất Bại (`!ok`):** Nắp rương lệch sang bên, **xì khói xám** hài hước + hoàn Gia vị | `0.85–1.3s` | Tiếng **"PHỤT ~ xììì..." xịt khói bếp quá lửa** hài hước kiểu hoạt hình (không gây bực tức). | `cartoon smoke puff fizzle fail`, `comical kitchen poof deflation` |

---

### Nhóm G — Mini-Game 3D "Mèo Đầu Bếp Qua Đường" (`HotemberL/assets/market3d/audio/` — 17 File Khớp Sẵn Tên Code)

> **Cực kỳ tiện lợi:** Toàn bộ 17 tên file `.ogg` dưới đây **đã được lập trình sẵn 100%** trong [play.js](file:///d:/work_space/river/HotemberL/assets/market3d/play.js) và [sounds.json](file:///d:/work_space/river/HotemberL/assets/market3d/sounds.json)! Bạn chỉ cần thu thập file thật, xuất đúng tên `MC075_*.ogg`, `MC076_*.ogg`, `MC077_*.ogg` rồi chép đè vào `HotemberL/assets/market3d/audio/` là game 3D nhận ngay lập tức!

| Chọn | Ưu tiên | Tên file bắt buộc trong `market3d/audio/` | Nhãn gốc trong `sounds.json` | Thời lượng & Kiểu | Mô tả âm thanh thực tế cần thu để thay bản synth | Từ khóa tìm kiếm (Search Tags) |
| :-: | :-: | :--- | :--- | :---: | :--- | :--- |
| [ ] | ⭐ **P1** | `MC075_step.ogg` | Bước chân nhảy từng ô | `0.15–0.22s` · One-shot | Tiếng nhảy *"bụp"* êm nhẹ của đệm chân mèo trên đất cỏ. | `cute hop footstep grass soft`, `light cartoon jump thud` |
| [ ] | ⭐ **P1** | `MC075_bump.ogg` | Chạm vật cản / Va xe bật lùi | `0.30–0.45s` · One-shot | Tiếng đụng gốc cây / sọt tre *"bịch - boing"* êm, không bạo lực. | `soft cartoon bonk bump wood`, `gentle collision bounce` |
| [ ] | ⭐ **P1** | `MC075_raft.ogg` | Đáp lên bè tre / khúc gỗ trôi sông | `0.45–0.60s` · One-shot | Tiếng chân đáp lên **nan bè tre rỗng *"cộp"*** kèm tiếng nước sông vỗ nhẹ dưới bè. | `land on wooden raft water lap`, `bamboo plank step splash soft` |
| [ ] | ⭐ **P1** | `MC075_splash.ogg` | Hụt chân rơi xuống sông | `0.80–1.0s` · One-shot | Tiếng rơi xuống nước **"TÕM!"** + bong bóng nước nổi lên. | `water splash fall in river cartoon`, `medium water plunge bubbles` |
| [ ] | ⭐ **P1** | `MC075_fish.ogg` | Nhặt Cá thưởng `+10 Cá` trên đường | `0.60–0.95s` · One-shot | Tiếng nhặt vật phẩm tươi vui (2 nốt marimba/chuông đi lên lấp lánh). | `collect fish coin chime bright`, `pickup item happy two note` |
| [ ] | ⭐ **P1** | `MC075_ticket.ogg` | Nhặt Phiếu giảm giá `-10%` | `0.80–1.1s` · One-shot | Tiếng lá phiếu bay phần phật nhẹ + 3 nốt chuông thưởng cao hơn nhặt Cá. | `golden ticket pickup sparkle arpeggio`, `voucher collect chime` |
| [ ] | ⭐ **P1** | `MC075_gate.ogg` | Về tới đích **Cổng Chợ Sỉ** + pháo giấy | `1.3–1.8s` · One-shot | Nhạc hiệu cán đích Cổng Chợ tưng bừng + tiếng pháo giấy tung bay! | `finish gate victory fanfare confetti`, `stage clear cheerful jingle` |
| [ ] | ✨ **P2** | `MC076_V.ogg` | Khu 1: Vườn • chim sâu | `8.0s` · **Loop** | Âm nền khu vườn quê buổi sớm, tiếng chim sâu hót líu lo, lá cây rung nhẹ. | `morning garden birds chirping ambience loop` |
| [ ] | ✨ **P2** | `MC076_G.ogg` | Khu 2: Ngõ • lò gốm | `8.0s` · **Loop** | Âm nền ngõ nhỏ làng nghề, gió lùa ấm áp, tiếng gốm sứ khẽ chạm từ xa. | `quiet village alley warm breeze pottery clink loop` |
| [ ] | ✨ **P2** | `MC076_S.ogg` | Khu 3: Bến • mái chèo | `8.0s` · **Loop** | Âm nền bến sông êm ả, tiếng sóng nước lăn tăn vỗ bờ và mái chèo khua nhẹ. | `calm river dock water lapping oar loop` |
| [ ] | ✨ **P2** | `MC076_R.ogg` | Khu 4: Đồng • gió qua lúa | `8.0s` · **Loop** | Âm nền cánh đồng quê thoáng đãng, tiếng gió thổi rì rào qua đồng lúa. | `wind blowing through rice field grass loop` |
| [ ] | ✨ **P2** | `MC076_D.ogg` | Khu 5: Đồi • lá trà | `8.0s` · **Loop** | Âm nền đồi chè & thông cao nguyên mát lành, lá xào xạc trong sương sớm. | `mountain tea hill pine breeze rustle loop` |
| [ ] | ✨ **P2** | `MC076_P.ogg` | Khu 6: Phố • đèn giấy | `8.0s` · **Loop** | Âm nền phố chợ quê êm đềm, tiếng đèn lồng tre khẽ đung đưa, râm ran xa xa. | `cozy old town lantern street ambience quiet loop` |
| [ ] | ⭐ **P1** | `MC077_bell.ogg` | Cảnh báo làn Xe đạp sọt rau (`MC043`) | `0.70–0.95s` · One-shot | Tiếng **chuông xe đạp cổ điển *"Kính-coong!"*** trong trẻo. | `vintage bicycle bell ring double` |
| [ ] | ⭐ **P1** | `MC077_road.ogg` | Cảnh báo làn Xe con / Xe bánh mì / Xe hoa | `1.0–1.3s` · One-shot | Tiếng lốp xe lăn êm qua mặt đường làng (`soft car pass by`). | `small car pass by quiet road`, `light tire roll whoosh` |
| [ ] | ⭐ **P1** | `MC077_engine.ogg` | Cảnh báo làn Công nông / Ba gác chạy chậm | `1.2–1.5s` · **Loop** | Tiếng máy nổ nhỏ *"bình-bịch-bình-bịch"* hiền hòa ở âm lượng vừa phải. | `small tractor tuk tuk idle chug loop soft` |
| [ ] | ⭐ **P1** | `MC077_brake.ogg` | Đèn cổng ngõ báo xe phanh nhường đường | `0.55–0.75s` · One-shot | Tiếng phanh xe nhẹ dừng lại trước vạch qua đường. | `gentle vehicle brake stop squeak soft` |

---

### Nhóm H — Thời Tiết Gian Bếp (7 Bầu Trời), Học Viện Bác Sĩ Mèo, Bản Tin & Intro (`ambience/` & `sfx_academy/` — 16 File)

| Chọn | Ưu tiên | Tên file chuẩn | Màn hình / Tính năng trong Game | Thời lượng & Kiểu | Mô tả âm thanh cần thu thập | Từ khóa tìm kiếm (Search Tags) |
| :-: | :-: | :--- | :--- | :---: | :--- | :--- |
| [ ] | ✨ **P2** | `amb_window_sunny.mp3` | Mở cửa sổ Bếp trời **Nắng đẹp / Màu nước** (`sunny`, `watercolor`) | `10–15s` · **Loop** | Tiếng chim sẻ hót ngoài bệ cửa sổ nắng ấm & chuông gió khẽ ngân. | `sunny kitchen window birds windchime loop` |
| [ ] | ✨ **P2** | `amb_window_breeze.mp3` | Mở cửa sổ Bếp trời **Mây dịu / Sương sớm** (`cloudy`, `foggy`) | `10–15s` · **Loop** | Tiếng gió mát thổi lá bay nhẹ qua khung cửa. | `gentle autumn breeze leaves rustle loop` |
| [ ] | ⭐ **P1** | `amb_window_rain.mp3` | Mở cửa sổ Bếp trời **Mưa rào** (`rainy` — cực hợp mood nấu ăn Cozy!) | `10–20s` · **Loop** | Tiếng **mưa rơi tí tách lên mái hiên và ô cửa kính gỗ** cực ấm cúng (lo-fi cozy rain). | `cozy rain hitting window pane indoor loop` |
| [ ] | ✨ **P2** | `amb_window_storm.mp3` | Mở cửa sổ Bếp trời **Giông bão** (`stormy` có chớp `flash`) | `12–20s` · **Loop** | Tiếng mưa rào dày hạt kèm tiếng **sấm rền trầm ấm từ xa** (không giật mình!). | `distant soft thunder rain indoor cozy loop` |
| [ ] | ✨ **P2** | `amb_window_snow.mp3` | Mở cửa sổ Bếp trời **Tuyết rơi 8°C** (`snowy`) | `10–15s` · **Loop** | Tiếng gió mùa đông thổi khẽ ngoài hiên tuyết. | `soft winter snow wind outside window loop` |
| [ ] | ✨ **P2** | `sfx_window_wood_latch.mp3` | Chạm mở / đóng cánh cửa sổ gỗ trong Gian Bếp (`toggleWindow`) | `0.35–0.60s` · One-shot | Tiếng mở chốt và đẩy khung cửa sổ gỗ nhẹ nhàng. | `wooden window sash open close foley` |
| [ ] | ⭐ **P1** | `sfx_quiz_answer_right.mp3` | Trả lời **ĐÚNG** câu hỏi Thi Chứng Chỉ 30 câu, Mini-game GI/Gút & Mini-Quiz Bản tin | `0.40–0.70s` · One-shot | Tiếng *"Ting-tong!"* gỗ/marimba sáng rõ, khích lệ tích cực. | `warm marimba correct answer ding`, `quiz right chime cozy` |
| [ ] | ⭐ **P1** | `sfx_quiz_answer_wrong.mp3` | Trả lời **SAI** câu hỏi Thi 30 câu / Chọn nhầm món GI cao vào giỏ | `0.35–0.60s` · One-shot | Tiếng *"Ụp-ưm"* gỗ trầm dịu dàng nhắc đọc lại giải thích (không còi gắt!). | `gentle wood wrong answer soft thud`, `friendly quiz retry cue` |
| [ ] | ✨ **P2** | `sfx_doc_slide_chalk.mp3` | Chuyển slide Bài giảng, chạm ô Bảng phấn 3 bước & Bản đồ 4 chặng (`doctor.js`) | `0.20–0.40s` · One-shot | Tiếng lật giấy sổ lò xo hoặc tiếng phấn viết ngắn trên bảng gỗ. | `spiral notebook page flip short`, `chalk tap blackboard short` |
| [ ] | ⭐ **P1** | `sfx_doc_cert_wax_seal.mp3` | **Thi đỗ `≥ 24/30` câu — Nhận Bằng Chứng Chỉ Bệnh Lý dấu sáp đỏ + `+10 Chuông`** (`awardCourse`) | `1.5–2.2s` · One-shot | Tiếng đóng triện sáp đỏ + khúc nhạc tốt nghiệp trang trọng mở khóa Khách VIP Bệnh Lý! | `graduation certificate award fanfare seal`, `royal diploma unlock jingle` |
| [ ] | ⭐ **P1** | `sfx_daily_checkin_stamp.mp3` | Điểm danh **Bản tin Hàng ngày (`+20 Cá`)** & Chuỗi 7 ngày (`checkin`) | `0.40–0.70s` · One-shot | Tiếng sột soạt mở báo sáng + đóng dấu lịch điểm danh *"cộp - ting!"*. | `newspaper unfold calendar stamp chime` |
| [ ] | ✨ **P2** | `sfx_daily_streak7_grand.mp3` | Đạt mốc **Ngày thứ 7 liên tiếp** nhận `+5 Chuông + 1 Vé Cao Cấp` | `1.2–1.8s` · One-shot | Tiếng mở hộp quà tuần lấp lánh kèm tiếng Chuông Vàng. | `weekly streak milestone gift open jingle` |
| [ ] | ⭐ **P1** | `sfx_intro_bubble_boom.mp3` | Chạm nổ **Bong bóng ký ức `"💥 BÙM!"`** mở Cốt truyện Đầu game (`popIntroBubble`) | `0.60–1.0s` · One-shot | Tiếng bong bóng suy nghĩ nổ **"BỤP!"** giòn + tiếng đàn harp ngược dòng ký ức (`flashback chime`). | `thought bubble pop flashback harp chime` |
| [ ] | ✨ **P2** | `bgm_intro_storyboard.mp3` | Dự phòng khi chạy chế độ **Storyboard 4 ảnh cốt truyện** (`enterIntroStoryboard` 16.8s) | `16–20s` · **Loop/Cue** | Giai điệu piano kể chuyện cảm xúc: từ mưa buồn thất nghiệp chuyển sang ấm áp quyết tâm mở bếp. | `emotional short story piano transition hopeful` |
| [ ] | ✨ **P2** | `sfx_doc_slider_tick.mp3` | Kéo thanh trượt Chiều cao / Cân nặng trên Bảng LED Chặng 2 (`docStage2`) | `0.04–0.08s` · One-shot | Tiếng tick bánh răng gỗ siêu nhỏ, êm tay khi kéo slider. | `subtle wooden dial slider tick ui` |
| [ ] | ✨ **P2** | `sfx_save_export_import.mp3` | Xuất / Khôi phục thành công dữ liệu **Save JSON** trong Cài đặt | `0.45–0.75s` · One-shot | Tiếng đóng sổ lưu trữ an toàn kèm âm báo hoàn tất. | `book close save complete warm chime` |

---

### Nhóm I — Tiếng Mèo Đầu Bếp, 3 Nhóm Giọng Thực Khách & Giao Diện UI Chung (`sfx_voice/` & `sfx_ui/` — 15 File)

| Chọn | Ưu tiên | Tên file chuẩn | Nhân vật / Tương tác UI trong Game | Thời lượng | Mô tả âm thanh cần thu thập | Từ khóa tìm kiếm (Search Tags) |
| :-: | :-: | :--- | :--- | :---: | :--- | :--- |
| [ ] | 🔥 **P0** | `sfx_cat_chef_meow_happy.mp3` | Chạm vào **Mèo Đầu Bếp**, nhảy mừng (`jump`, `gift`) hoặc mở quán | `0.35–0.65s` | Tiếng **"Meow~"** ngắn, trong, ngọt ngào và thân thiện nhất. | `cute happy kitten meow short`, `sweet cat chirp greeting` |
| [ ] | ✨ **P2** | `sfx_cat_chef_purr.mp3` | Vuốt/kéo má Mèo (`cheek`), khều chân (`paw`), liếm lông (`groom`) trong Gian Bếp | `1.5–3.0s` | Tiếng Mèo **gừ gừ (`purr`)** êm dịu chữa lành. | `cozy cat purring close gentle` |
| [ ] | ✨ **P2** | `sfx_cat_chef_surprised.mp3` | Mèo giật mình dễ thương khi có sấm (`storm`) hoặc lỡ nêm quá vị | `0.30–0.55s` | Tiếng **"Méo?!" / "Nya?!"** ngạc nhiên đáng yêu (không tiếng mèo gào dữ!). | `cute surprised cat trill meow` |
| [ ] | ✨ **P2** | `sfx_cat_chef_shiver.mp3` | Mèo run cầm cập `"Brr…"` khi mở cửa sổ trời tuyết lạnh (`cold`) | `0.50–0.80s` | Tiếng rung mình *"Brrr~"* nhỏ nhắn dễ thương. | `cartoon cute shiver cold brrr` |
| [ ] | ⭐ **P1** | `sfx_guest_voice_kid.mp3` | **5 Khách Nhí** gọi món / khen ngon (*Mèo Con, Bút Chì, Nơ, Bông, Sữa*) | `0.25–0.50s` | Tiếng mèo con cao, lí lắc đáng yêu khi hiện bong bóng thoại. | `tiny kitten high pitch cute meow` |
| [ ] | ⭐ **P1** | `sfx_guest_voice_adult.mp3` | **9 Khách Trưởng Thành & VIP Ẩm thực** (*Mướp, Beat, Mây, Moka, Lá, Vest Đỏ...*) | `0.30–0.55s` | Tiếng mèo trưởng thành ấm áp, lịch sự (`polite cat trill`). | `friendly cat trill meow medium` |
| [ ] | ⭐ **P1** | `sfx_guest_voice_senior.mp3` | **4 Khách Cụ Ông / Cụ Bà VIP Bệnh Lý** (*Cụ Đường Phèn, Ông An Khang, Bà Dịu Dàng, Cụ Hoa Mai*) | `0.35–0.65s` | Tiếng ngân trầm ấm, hiền từ của các cụ mèo lớn tuổi. | `gentle low warm cat meow hum` |
| [ ] | 🔥 **P0** | `sfx_ui_tap_wood.mp3` | Chạm mọi **Nút bấm thường, Chip lọc, Chọn ô** xuyên suốt 19 màn hình | `0.04–0.09s` | Tiếng gõ mộc **marimba / khối gỗ tròn ấm, siêu ngắn**, bấm liên tục không mỏi tai. | `soft wood block ui click`, `cozy marimba button tap short` |
| [ ] | 🔥 **P0** | `sfx_ui_nav_tab.mp3` | Chuyển **5 Tab trên thanh Bottom Navigation** (`Trang chủ`, `Đập hộp`, `Thực khách`, `Bác sĩ Mèo`, `Cửa hàng`) | `0.08–0.15s` | Tiếng chuyển tab gỗ êm, có độ nảy nhẹ (`soft pop + wood tap`). | `cozy app tab switch soft pop` |
| [ ] | 🔥 **P0** | `sfx_ui_sheet_open.mp3` | Mở bảng **Modal / Bottom Sheet** (`show()` — chi tiết món, kiểm kho, ví, giỏ hàng) | `0.15–0.28s` | Tiếng trượt giấy/gỗ nhẹ đi lên (`gentle upward card slide`). | `ui modal slide up soft whoosh` |
| [ ] | ⭐ **P1** | `sfx_ui_sheet_close.mp3` | Đóng bảng **Modal / Bottom Sheet** (`closeSheet()`) | `0.12–0.22s` | Tiếng khép thẻ nhẹ đi xuống (`gentle downward card tuck`). | `ui modal close soft tuck` |
| [ ] | ⭐ **P1** | `sfx_ui_page_turn.mp3` | Lật trang trong **`Sách Công Thức`**, **`Từ điển 2.347 món`** & **`Nhật ký Quầy`** | `0.20–0.38s` | Tiếng lật trang sách giấy dày ấm áp. | `cookbook thick page turn foley` |
| [ ] | ⭐ **P1** | `sfx_ui_guest_swipe.mp3` | Vuốt trái/phải chuyển đổi giữa các khách đang ngồi quầy (`bindGuestSwipe`) | `0.15–0.28s` | Tiếng lướt gió mềm (`soft cozy swipe whoosh`). | `soft card carousel swipe whoosh` |
| [ ] | ✨ **P2** | `sfx_ui_toggle_switch.mp3` | Bật/tắt công tắc `Cài đặt` (`Âm thanh`, `Chuyển động`, `VI/EN`) & `Bảng thu hút VIP` | `0.07–0.14s` | Tiếng gạt công tắc gỗ 2 nấc *"tách"* gọn gàng. | `wooden toggle switch click ui` |
| [ ] | ✨ **P2** | `sfx_ui_toast_pop.mp3` | Thanh thông báo nhanh `toast()` bật lên trên màn hình | `0.08–0.16s` | Tiếng bọt khí nhỏ *"bụp"* cực nhẹ, không lấn át SFX chính. | `subtle bubble pop notification ui` |

---

## 5. Mẹo Đi Thu Thập Nhanh & Đồng Bộ Nhất (Dành Cho Bạn)

1. **Thu trước đúng 42 file `🔥 P0`:**
   - Trong 42 file `P0`, có **3 nhóm tạo nên 80% "linh hồn ASMR" của game** mà bạn nên chọn kỹ nhất:
     1. **Bộ Cắt Thớt (`sfx_slice_fish_seafood`, `sfx_slice_meat_boneless`, `sfx_slice_veg_crunchy`):** Chọn những mẫu thu gần micro (close-mic foley), nghe rõ chất thịt cá ẩm vs chất cà rốt giòn rụm và kết thúc trên **thớt gỗ** (tránh tiếng thớt nhựa hoặc thớt kính kêu đanh).
     2. **Bộ Bàn Bếp (`amb_cook_pot_boil`, `amb_cook_pan_sizzle`, `sfx_shake_salt_sugar_tap`, `sfx_pour_fish_sauce`, `sfx_ladle_water_dilute`):** Nghe thử đồng thời `amb_cook_pot_boil` đè lên `bgm_cooking_bench` — tiếng sôi ục ục phải ấm, trầm vừa phải để khi lắc lọ muối (`sfx_shake_salt_sugar_tap`) tiếng hạt muối nổi bật tách bạch ở dải tần cao.
     3. **Bộ Gacha & Đập Hộp (`sfx_gacha_crank_turn` → `sfx_gacha_balls_shuffle` → `sfx_gacha_capsule_drop` và `sfx_forge_charge_orb` → `sfx_forge_crack_tension` → `sfx_forge_win_common` / `sfx_forge_fail_smoke`):** Canh đúng thời lượng ghi trong bảng (`~0.4s` → `~1.2s` → `~0.5s`) để khớp khít 100% với animation 60fps đã code sẵn trong `progress.js`!
2. **Tái sử dụng thông minh bằng Pitch Variance (Biến thiên cao độ trong Code):**
   - Với các file lặp lại nhiều lần như `sfx_ui_tap_wood`, `sfx_slice_*`, `sfx_shake_salt_sugar_tap`, `MC075_step`, bạn chỉ cần thu **1 file thật sạch** cho mỗi loại. Khi tích hợp vào WebAudio, code sẽ tự random `playbackRate` nhẹ `0.94 – 1.06` (hoặc tăng dần cao độ khi thanh gia vị đầy lên) giúp nghe trăm lần vẫn tự nhiên như thu âm sống, đồng thời giữ dung lượng tải game siêu nhẹ!
