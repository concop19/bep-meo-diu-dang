# Bác Sĩ Mèo · 31 prompt minh họa bài học

[Gút · 11 ảnh](#gut) · [Tăng huyết áp · 7 ảnh](#huyet-ap) · [Tim mạch · 13 ảnh](#tim-mach)

## Cách tạo và gửi ảnh

1. Mỗi khối bên dưới là **một prompt hoàn chỉnh**. Sao chép nguyên khối để tạo một ảnh. Không cần dán thêm prompt chung.
2. Với ảnh có dòng **Đính kèm**, gửi kèm đúng ảnh đã tạo trước đó. Chọn chế độ sửa theo ảnh gốc để giữ góc nhìn và tỷ lệ. Đặc biệt giữ nguyên vùng trong suốt của ảnh 05 để lớp sưng nằm đúng ngón chân.
3. Xuất PNG vuông nền trong suốt, ưu tiên 1024 × 1024 px hoặc tối thiểu 512 × 512 px. Không cắt sát viền, không ghép nhiều ảnh thành một tấm. Chữ, số, đường chỉ và hiệu ứng tương tác sẽ do game hiển thị.
4. Đặt đúng tên tệp ở tiêu đề, giữ đuôi `.png`, gom vào một thư mục rồi gửi lại dưới dạng ZIP. Có thể gửi theo từng khóa. Thư mục đích trong game là `HotemberL/assets/doctor/`.

**Giữ đồng bộ với Đường Phèn.** Có thể đính kèm [tranh mạch máu](assets/doctor/step_glucose.png), [tranh cơ quan](assets/doctor/step_complication.png) hoặc [hộp cơm](assets/doctor/map_c4.png) làm mẫu phong cách. Với ảnh cần khớp vị trí, ưu tiên ảnh gốc được chỉ định.

**Nên duyệt trước** bộ 01–03. Xem ở cả kích thước 62 × 54 px và 240 px. Hình nhỏ cần nhận ra chủ thể, hình phóng to cần thấy được chi tiết Bác Sĩ Mèo giải thích. Hình giải phẫu cần được kiểm tra lại trước khi dùng trong bài học.

## Các bộ cần khớp nhau

| Ảnh | Chi tiết cần giữ |
|---|---|
| 02 → 03 | Cùng khớp, giữ vị trí tinh thể, chỉ thay đổi vùng viêm |
| 04 → 05 | Chân và lớp sưng phải chồng khít, ảnh 05 chỉ có lớp sưng |
| 12 → 13 | Cùng tim, thay đổi pha co và giãn |
| 20 → 21 → 22 | Giữ nguyên đường kính ngoài, mảng xơ vữa lớn dần ở cùng vị trí |
| 23 → 24 | Hai hạt khác nhau cả về kích thước và hình dạng dải protein |
| 28 → 29 | Cùng loại, lượng và vị trí rau, chỉ đổi cách chế biến |

<a id="gut"></a>

## Gút · 11 ảnh

### 01 · `gout_urate.png`

**G01** · Mạch máu với các chấm urat hòa tan.

```text
Create one square transparent PNG asset for a cozy Vietnamese educational cooking game. Draw a short diagonal segment of a blood vessel with a longitudinal cutaway. Show the salmon-pink wall curving around a warm red interior, three large soft red blood cells and a few small evenly scattered turquoise dots as a visual convention for dissolved urate. Keep these dots round, separate and visibly much smaller than the blood cells. No needles, crystals, clumps, plaques or obstruction.

Use a warm hand-painted 2D storybook style, delicate dark umber outlines, rounded silhouettes, subtle watercolor texture, soft cel shading and highlights from the upper left. Match the visual language of a friendly illustrated medical classroom. Keep anatomical structures accurate where present. Make the main feature legible at 62 px with additional detail at 240 px. Keep the entire subject visible with a small clear margin unless matching a supplied reference. True transparent background, 1:1 canvas, 1024 by 1024 px. No text, labels, numbers, typography, frame, watermark, scenery, cast shadow, checkerboard pattern, photorealism, gore or added characters.
```

### 02 · `gout_crystals.png`

**G01** · Khớp cắt lớp và cụm kim urat phóng đại.

```text
Create one square transparent PNG asset for a cozy Vietnamese educational cooking game. Draw a clean side cutaway of the big toe joint, with the rounded metatarsal head on the left, the base of the first toe bone on the right, smooth pale blue cartilage, a narrow joint space and a peach soft tissue outline. Show a small cluster of slender pale turquoise needle-shaped urate crystals along the cartilage margin, enlarged for teaching. Keep the joint centered, the gap clearly visible, the tissue calm, no swelling. This will be the alignment master for the next picture.

Use a warm hand-painted 2D storybook style, delicate dark umber outlines, rounded silhouettes, subtle watercolor texture, soft cel shading and highlights from the upper left. Match the visual language of a friendly illustrated medical classroom. Keep anatomical structures accurate where present. Make the main feature legible at 62 px with additional detail at 240 px. Keep the entire subject visible with a small clear margin unless matching a supplied reference. True transparent background, 1:1 canvas, 1024 by 1024 px. No text, labels, numbers, typography, frame, watermark, scenery, cast shadow, checkerboard pattern, photorealism, gore or added characters.
```

### 03 · `gout_inflammation.png`

**G01** · Cùng khớp với vùng viêm và quầng sưng.

**Đính kèm** `gout_crystals.png`.

```text
Create one square transparent PNG asset for a cozy Vietnamese educational cooking game. Edit the supplied gout_crystals.png in place. Lock the camera, canvas, scale, bone contours, cartilage, joint gap and every needle-shaped crystal. Change only the soft tissue immediately around the affected joint. Add gentle swelling and warm coral-red inflammation around the joint margin. Keep the crystal cluster visible. No external flames, detached pain symbols or broken bones. Return the complete joint illustration on transparency.

Use a warm hand-painted 2D storybook style, delicate dark umber outlines, rounded silhouettes, subtle watercolor texture, soft cel shading and highlights from the upper left. Match the visual language of a friendly illustrated medical classroom. Keep anatomical structures accurate where present. Make the main feature legible at 62 px with additional detail at 240 px. Keep the entire subject visible with a small clear margin unless matching a supplied reference. True transparent background, 1:1 canvas, 1024 by 1024 px. No text, labels, numbers, typography, frame, watermark, scenery, cast shadow, checkerboard pattern, photorealism, gore or added characters.
```

### 04 · `gout_foot.png`

**G02** · Bàn chân nhìn nghiêng nhấn khớp ngón cái.

```text
Create one square transparent PNG asset for a cozy Vietnamese educational cooking game. Show a single human foot in clean medial side view, toes pointing left and heel to the right. Include the ankle and make the base of the big toe clearly readable. Keep the foot relaxed and neutral with warm peach skin and a distinct arch. Center the big toe joint approximately 30 percent from the left and 60 percent from the top of the canvas. No redness, swelling, footwear, floor or toenail polish. This exact canvas is the master for a separate overlay.

Use a warm hand-painted 2D storybook style, delicate dark umber outlines, rounded silhouettes, subtle watercolor texture, soft cel shading and highlights from the upper left. Match the visual language of a friendly illustrated medical classroom. Keep anatomical structures accurate where present. Make the main feature legible at 62 px with additional detail at 240 px. Keep the entire subject visible with a small clear margin unless matching a supplied reference. True transparent background, 1:1 canvas, 1024 by 1024 px. No text, labels, numbers, typography, frame, watermark, scenery, cast shadow, checkerboard pattern, photorealism, gore or added characters.
```

### 05 · `gout_flare.png`

**G02** · Lớp sưng đỏ trong suốt khớp đúng hình bàn chân.

**Đính kèm** `gout_foot.png`.

```text
Create one square transparent PNG asset for a cozy Vietnamese educational cooking game. Use gout_foot.png as a precise registration guide. Output ONLY a translucent inflammation overlay for the joint at the base of the big toe. Paint a small coral-red blush with an amber rim and softly feathered alpha, strongest over the joint and fading to fully transparent nearby. Leave the original foot, toes, bones, outlines and every other pixel invisible. Do not recenter the blush. Keep the full transparent canvas and the original joint coordinates. This is a compositing layer, not a standalone foot.

Preserve the exact registration and alpha. No visible outline around the blush. True transparent background, 1:1 canvas, 1024 by 1024 px. No text, labels, numbers, typography, frame, watermark, scenery, cast shadow, checkerboard pattern, photorealism, gore or added characters.
```

### 06 · `gout_tophi.png`

**G02** · Hình phóng đại nốt tophi.

```text
Create one square transparent PNG asset for a cozy Vietnamese educational cooking game. Create a close-up educational vignette of the side of a big toe joint with one small rounded, firm-looking pale cream nodule under intact skin. Show a gentle local bulge and a subtle chalky ivory area under the surface. Distinguish this localized tophus from diffuse redness or a fresh injury. No pus, ulcer, broken skin or extreme swelling.

Use a warm hand-painted 2D storybook style, delicate dark umber outlines, rounded silhouettes, subtle watercolor texture, soft cel shading and highlights from the upper left. Match the visual language of a friendly illustrated medical classroom. Keep anatomical structures accurate where present. Make the main feature legible at 62 px with additional detail at 240 px. Keep the entire subject visible with a small clear margin unless matching a supplied reference. True transparent background, 1:1 canvas, 1024 by 1024 px. No text, labels, numbers, typography, frame, watermark, scenery, cast shadow, checkerboard pattern, photorealism, gore or added characters.
```

### 07 · `gout_cells.png`

**G03** · Cụm tế bào cơ thể đang đổi mới.

```text
Create one square transparent PNG asset for a cozy Vietnamese educational cooking game. Show a cluster of three softly rounded human tissue cells in a simplified microscopic view. Give each a thin peach membrane, softly translucent pink cytoplasm and one muted plum nucleus. Make one cell slightly larger and let two overlap gently. Clear silhouettes and a few tiny internal speckles. They should look like tissue cells, not bacteria, blood cells or fruit.

Use a warm hand-painted 2D storybook style, delicate dark umber outlines, rounded silhouettes, subtle watercolor texture, soft cel shading and highlights from the upper left. Match the visual language of a friendly illustrated medical classroom. Keep anatomical structures accurate where present. Make the main feature legible at 62 px with additional detail at 240 px. Keep the entire subject visible with a small clear margin unless matching a supplied reference. True transparent background, 1:1 canvas, 1024 by 1024 px. No text, labels, numbers, typography, frame, watermark, scenery, cast shadow, checkerboard pattern, photorealism, gore or added characters.
```

### 08 · `medical_kidney.png`

**G03** · Đôi thận và mạch máu nối vào thận.

```text
Create one square transparent PNG asset for a cozy Vietnamese educational cooking game. Draw two human kidneys seen together from the front. Use warm reddish brown bean-shaped organs, concave hila facing inward, with the kidney on the viewer's left slightly lower. Include short red and blue vessels connecting to the center and two thin pale ureters descending separately. Keep both kidneys clear and balanced. No bladder, surrounding torso or decorative faces.

Use a warm hand-painted 2D storybook style, delicate dark umber outlines, rounded silhouettes, subtle watercolor texture, soft cel shading and highlights from the upper left. Match the visual language of a friendly illustrated medical classroom. Keep anatomical structures accurate where present. Make the main feature legible at 62 px with additional detail at 240 px. Keep the entire subject visible with a small clear margin unless matching a supplied reference. True transparent background, 1:1 canvas, 1024 by 1024 px. No text, labels, numbers, typography, frame, watermark, scenery, cast shadow, checkerboard pattern, photorealism, gore or added characters.
```

### 09 · `portion_plate.png`

**G04A** · Đĩa gốm trống góc nhìn từ trên dùng chung ba khóa.

```text
Create one square transparent PNG asset for a cozy Vietnamese educational cooking game. Draw one completely empty round ceramic plate viewed directly from above, a perfect circle centered on a square canvas. Ivory glaze, narrow caramel rim, one fine ochre accent ring and a very soft inner shadow. Keep the flat interior empty, at least 72 percent of the plate diameter, for adding food layers later. No perspective tilt, food, crumbs, utensil, table, napkin or decorative motifs.

Use a warm hand-painted 2D storybook style, delicate dark umber outlines, rounded silhouettes, subtle watercolor texture, soft cel shading and highlights from the upper left. Match the visual language of a friendly illustrated medical classroom. Keep anatomical structures accurate where present. Make the main feature legible at 62 px with additional detail at 240 px. Keep the entire subject visible with a small clear margin unless matching a supplied reference. True transparent background, 1:1 canvas, 1024 by 1024 px. No text, labels, numbers, typography, frame, watermark, scenery, cast shadow, checkerboard pattern, photorealism, gore or added characters.
```

### 10 · `gout_veg_stew.png`

**G05** · Bát rau củ hầm.

```text
One isolated square 2D cooking game inventory sprite for a cozy Vietnamese cat cooking game. A single small round cream ceramic bowl with caramel rim filled with clear stewed vegetable soup, thick orange carrot rounds, daikon, broccoli and fresh green scallion garnish. Keep the large vegetable pieces distinct. Seen slightly from above in three quarter view, whole bowl visible centered. Warm delicate dark umber outlines, rich pastel hand-painted watercolor and soft cel shading, golden highlights and tiny brush texture, simplified rounded shapes legible at 80px. No scenery, text, letters, faces, symbols, utensils or drop shadow. Transparent background. Square 1024 by 1024 PNG with true alpha, no frame or watermark.
```

### 11 · `gout_soft_tofu.png`

**G05** · Đậu mềm nấu rau củ.

**Đính kèm** `gout_veg_stew.png`.

```text
One isolated square 2D cooking game inventory sprite for a cozy Vietnamese cat cooking game. A single cream ceramic bowl with a caramel rim, large soft white tofu cubes, small carrot pieces, green vegetables and a little clear broth. Tofu is the main ingredient. Match the serving scale of gout_veg_stew.png. Seen slightly from above in three quarter view, whole bowl visible centered. Warm delicate dark umber outlines, rich pastel hand-painted watercolor and soft cel shading, golden highlights and tiny brush texture, simplified rounded shapes legible at 80px. No scenery, text, letters, faces, symbols, utensils or drop shadow. Transparent background. Square 1024 by 1024 PNG with true alpha, no frame or watermark.
```

<a id="huyet-ap"></a>

## Tăng huyết áp · 7 ảnh

### 12 · `bp_contract.png`

**H01** · Tim đang co với mũi tên máu đi ra.

```text
Create one square transparent PNG asset for a cozy Vietnamese educational cooking game. Create an educational cutaway of a human heart in ventricular systole. Show the two atria above and the two ventricles below, with the thicker left ventricular wall on the viewer's right. Show the ventricles contracted with smaller cavities, the atrioventricular valves closed and the outflow valves open. Place two short clean outward arrows inside the aorta and pulmonary trunk, following their separate paths. Use warm coral and muted teal for the two pathways. Keep a consistent frontal view and recognizable outer silhouette for comparison with diastole.

Use a warm hand-painted 2D storybook style, delicate dark umber outlines, rounded silhouettes, subtle watercolor texture, soft cel shading and highlights from the upper left. Match the visual language of a friendly illustrated medical classroom. Keep anatomical structures accurate where present. Make the main feature legible at 62 px with additional detail at 240 px. Keep the entire subject visible with a small clear margin unless matching a supplied reference. True transparent background, 1:1 canvas, 1024 by 1024 px. No text, labels, numbers, typography, frame, watermark, scenery, cast shadow, checkerboard pattern, photorealism, gore or added characters.
```

### 13 · `bp_relax.png`

**H01** · Cùng tim ở pha giãn.

**Đính kèm** `bp_contract.png`.

```text
Create one square transparent PNG asset for a cozy Vietnamese educational cooking game. Edit the supplied bp_contract.png into the ventricular filling phase of diastole. Keep the same canvas, angle, scale, vessel arrangement, chamber orientation and palette. Show relaxed ventricles with larger internal cavities, open atrioventricular valves and closed outflow valves. Remove the ejection arrows. Draw two short arrows from each atrium toward its corresponding ventricle, one arrow per side. No flow across the septum. Return the whole heart on transparency.

Use a warm hand-painted 2D storybook style, delicate dark umber outlines, rounded silhouettes, subtle watercolor texture, soft cel shading and highlights from the upper left. Match the visual language of a friendly illustrated medical classroom. Keep anatomical structures accurate where present. Make the main feature legible at 62 px with additional detail at 240 px. Keep the entire subject visible with a small clear margin unless matching a supplied reference. True transparent background, 1:1 canvas, 1024 by 1024 px. No text, labels, numbers, typography, frame, watermark, scenery, cast shadow, checkerboard pattern, photorealism, gore or added characters.
```

### 14 · `medical_brain.png`

**H02** · Não và một nhánh mạch máu nổi bật.

```text
Create one square transparent PNG asset for a cozy Vietnamese educational cooking game. Draw a side view of a human brain with rounded peach-pink folds, a smaller cerebellum behind and below, and a short brainstem. Show a single branching coral artery along the side of the cerebral surface with two or three readable branches. Avoid a dense web of vessels. No skull or face.

Use a warm hand-painted 2D storybook style, delicate dark umber outlines, rounded silhouettes, subtle watercolor texture, soft cel shading and highlights from the upper left. Match the visual language of a friendly illustrated medical classroom. Keep anatomical structures accurate where present. Make the main feature legible at 62 px with additional detail at 240 px. Keep the entire subject visible with a small clear margin unless matching a supplied reference. True transparent background, 1:1 canvas, 1024 by 1024 px. No text, labels, numbers, typography, frame, watermark, scenery, cast shadow, checkerboard pattern, photorealism, gore or added characters.
```

### 15 · `bp_noodle_pack.png`

**H03** · Gói mì và gói nêm tách rời không nhãn hiệu.

```text
Create one square transparent PNG asset for a cozy Vietnamese educational cooking game. Show one small unopened packet of instant noodles with an unbranded warm yellow and orange wrapper. Add one separate small plain seasoning sachet beside it, with a clear gap between the two. Put a simple noodle bowl illustration on the wrapper with no typography. Make the two packages easy to distinguish at small size. No nutrition table, fake lettering or logo.

Use a warm hand-painted 2D storybook style, delicate dark umber outlines, rounded silhouettes, subtle watercolor texture, soft cel shading and highlights from the upper left. Match the visual language of a friendly illustrated medical classroom. Keep anatomical structures accurate where present. Make the main feature legible at 62 px with additional detail at 240 px. Keep the entire subject visible with a small clear margin unless matching a supplied reference. True transparent background, 1:1 canvas, 1024 by 1024 px. No text, labels, numbers, typography, frame, watermark, scenery, cast shadow, checkerboard pattern, photorealism, gore or added characters.
```

### 16 · `bp_spoon.png`

**H04A** · Thìa đong nhìn nghiêng có lòng trống.

```text
Create one square transparent PNG asset for a cozy Vietnamese educational cooking game. Draw one empty measuring spoon, seen slightly from above at a shallow angle. The oval cup is on the left, the short rounded wooden handle extends diagonally toward the upper right. Give the cup a pale ivory interior and a warm ochre edge. The entire hollow interior must be clear for a liquid fill layer added by the game. No sauce, salt, engraving, numbers or hand.

Use a warm hand-painted 2D storybook style, delicate dark umber outlines, rounded silhouettes, subtle watercolor texture, soft cel shading and highlights from the upper left. Match the visual language of a friendly illustrated medical classroom. Keep anatomical structures accurate where present. Make the main feature legible at 62 px with additional detail at 240 px. Keep the entire subject visible with a small clear margin unless matching a supplied reference. True transparent background, 1:1 canvas, 1024 by 1024 px. No text, labels, numbers, typography, frame, watermark, scenery, cast shadow, checkerboard pattern, photorealism, gore or added characters.
```

### 17 · `bp_herb_fish.png`

**H05** · Cá hấp thảo mộc trên đĩa.

```text
One isolated square 2D cooking game inventory sprite for a cozy Vietnamese cat cooking game. A single cream oval platter with one steamed white fish fillet topped with thin ginger strips, fresh dill, scallions and a small lemon wedge. Keep the fish pale and tender. No sauce bowl or extra sides. Seen slightly from above in three quarter view, whole bowl visible centered. Warm delicate dark umber outlines, rich pastel hand-painted watercolor and soft cel shading, golden highlights and tiny brush texture, simplified rounded shapes legible at 80px. No scenery, text, letters, faces, symbols, utensils or drop shadow. Transparent background. Square 1024 by 1024 PNG with true alpha, no frame or watermark.
```

### 18 · `bp_greens_soup.png`

**H05** · Canh rau cải cà chua.

```text
One isolated square 2D cooking game inventory sprite for a cozy Vietnamese cat cooking game. A single cream ceramic bowl of clear soup with crisp green bok choy leaves, pale stems and vivid red tomato wedges. Arrange the leaves and tomato so they remain distinguishable even in a tiny icon. No meat or noodles. Seen slightly from above in three quarter view, whole bowl visible centered. Warm delicate dark umber outlines, rich pastel hand-painted watercolor and soft cel shading, golden highlights and tiny brush texture, simplified rounded shapes legible at 80px. No scenery, text, letters, faces, symbols, utensils or drop shadow. Transparent background. Square 1024 by 1024 PNG with true alpha, no frame or watermark.
```

<a id="tim-mach"></a>

## Tim mạch · 13 ảnh

### 19 · `cardio_loop.png`

**T01** · Sơ đồ đường tuần hoàn đơn giản không nhúng chữ.

```text
Create one square transparent PNG asset for a cozy Vietnamese educational cooking game. Draw a simplified teaching diagram of systemic circulation. Put a small heart at the upper center and a compact cluster of tissue cells at the bottom center. Connect them with a coral arterial route descending on the viewer's right and a muted teal venous route returning on the left, with a short capillary bed at the tissues. Make the two curved paths thick, clearly separate and easy to trace. Leave room along both sides for animated arrows added later. No arrowheads, labels, lungs or extra organs.

Use a warm hand-painted 2D storybook style, delicate dark umber outlines, rounded silhouettes, subtle watercolor texture, soft cel shading and highlights from the upper left. Match the visual language of a friendly illustrated medical classroom. Keep anatomical structures accurate where present. Make the main feature legible at 62 px with additional detail at 240 px. Keep the entire subject visible with a small clear margin unless matching a supplied reference. True transparent background, 1:1 canvas, 1024 by 1024 px. No text, labels, numbers, typography, frame, watermark, scenery, cast shadow, checkerboard pattern, photorealism, gore or added characters.
```

### 20 · `artery_clear.png`

**T02** · Lát cắt thành mạch và lòng mạch rõ.

```text
Create one square transparent PNG asset for a cozy Vietnamese educational cooking game. Create a perfectly centered circular transverse cross-section of an artery viewed straight on, like a clean anatomical diagram. Use an outer diameter of 82 percent of the canvas. Show a soft peach outer rim, a thicker rose muscular layer and a thin smooth inner lining surrounding a wide, unobstructed dark warm red lumen. The lumen should occupy about 70 percent of the outer diameter. The lumen is colored, not a transparent hole. No plaque, blood cells or speckles. This is the master geometry for two later frames.

Use a warm hand-painted 2D storybook style, delicate dark umber outlines, rounded silhouettes, subtle watercolor texture, soft cel shading and highlights from the upper left. Match the visual language of a friendly illustrated medical classroom. Keep anatomical structures accurate where present. Make the main feature legible at 62 px with additional detail at 240 px. Keep the entire subject visible with a small clear margin unless matching a supplied reference. True transparent background, 1:1 canvas, 1024 by 1024 px. No text, labels, numbers, typography, frame, watermark, scenery, cast shadow, checkerboard pattern, photorealism, gore or added characters.
```

### 21 · `artery_plaque.png`

**T02** · Cùng lát cắt có mảng nhỏ trong thành mạch.

**Đính kèm** `artery_clear.png`.

```text
Create one square transparent PNG asset for a cozy Vietnamese educational cooking game. Edit artery_clear.png in place. Preserve the exact outer diameter, center, layers, light direction and camera. Add a small eccentric pale golden plaque within the inner arterial wall at the lower right, around four o'clock. Show a thin intact cap over it, with the inner lining bulging gently into the lumen. Leave most of the red lumen open. No loose floating fat or clot. Return the entire cross-section.

Use a warm hand-painted 2D storybook style, delicate dark umber outlines, rounded silhouettes, subtle watercolor texture, soft cel shading and highlights from the upper left. Match the visual language of a friendly illustrated medical classroom. Keep anatomical structures accurate where present. Make the main feature legible at 62 px with additional detail at 240 px. Keep the entire subject visible with a small clear margin unless matching a supplied reference. True transparent background, 1:1 canvas, 1024 by 1024 px. No text, labels, numbers, typography, frame, watermark, scenery, cast shadow, checkerboard pattern, photorealism, gore or added characters.
```

### 22 · `artery_narrow.png`

**T02** · Cùng lát cắt có lòng hẹp hơn.

**Đính kèm** `artery_plaque.png` và `artery_clear.png`.

```text
Create one square transparent PNG asset for a cozy Vietnamese educational cooking game. Edit artery_plaque.png in place using artery_clear.png as the registration reference. Keep the same outer circle, center, palette, wall layers and angle. Enlarge the existing golden plaque only at the lower right. It grows inward under a continuous thin cap, leaving a visibly narrower open red channel toward the upper left. Keep the residual opening obvious. Do not scale down the entire artery, add floating droplets or show a complete blockage.

Use a warm hand-painted 2D storybook style, delicate dark umber outlines, rounded silhouettes, subtle watercolor texture, soft cel shading and highlights from the upper left. Match the visual language of a friendly illustrated medical classroom. Keep anatomical structures accurate where present. Make the main feature legible at 62 px with additional detail at 240 px. Keep the entire subject visible with a small clear margin unless matching a supplied reference. True transparent background, 1:1 canvas, 1024 by 1024 px. No text, labels, numbers, typography, frame, watermark, scenery, cast shadow, checkerboard pattern, photorealism, gore or added characters.
```

### 23 · `lipid_ldl.png`

**T03** · Hạt LDL với ký hiệu nhận diện riêng.

```text
Create one square transparent PNG asset for a cozy Vietnamese educational cooking game. Show one enlarged schematic low-density lipoprotein particle. A golden spherical particle with a small cutaway wedge showing a compact lipid core, a single ring of small phospholipid heads and one continuous dark amber protein ribbon wrapping around the surface. Rounded, clear three-dimensional shading in a flat illustrated style. Use about 80 percent of the canvas width. No face or letters.

Use a warm hand-painted 2D storybook style, delicate dark umber outlines, rounded silhouettes, subtle watercolor texture, soft cel shading and highlights from the upper left. Match the visual language of a friendly illustrated medical classroom. Keep anatomical structures accurate where present. Make the main feature legible at 62 px with additional detail at 240 px. Keep the entire subject visible with a small clear margin unless matching a supplied reference. True transparent background, 1:1 canvas, 1024 by 1024 px. No text, labels, numbers, typography, frame, watermark, scenery, cast shadow, checkerboard pattern, photorealism, gore or added characters.
```

### 24 · `lipid_hdl.png`

**T03** · Hạt HDL khác hình dạng viền.

**Đính kèm** `lipid_ldl.png`.

```text
Create one square transparent PNG asset for a cozy Vietnamese educational cooking game. Use lipid_ldl.png as a style reference. Show one schematic high-density lipoprotein particle on the same canvas. Use a smaller sphere occupying about 60 percent of the canvas, a compact cream core, a ring of teal phospholipid heads and two visibly distinct curved blue protein bands at the surface. Preserve the difference in size and band pattern even in grayscale. No letters or face.

Use a warm hand-painted 2D storybook style, delicate dark umber outlines, rounded silhouettes, subtle watercolor texture, soft cel shading and highlights from the upper left. Match the visual language of a friendly illustrated medical classroom. Keep anatomical structures accurate where present. Make the main feature legible at 62 px with additional detail at 240 px. Keep the entire subject visible with a small clear margin unless matching a supplied reference. True transparent background, 1:1 canvas, 1024 by 1024 px. No text, labels, numbers, typography, frame, watermark, scenery, cast shadow, checkerboard pattern, photorealism, gore or added characters.
```

### 25 · `medical_liver.png`

**T03** · Gan nhìn chính diện.

```text
Create one square transparent PNG asset for a cozy Vietnamese educational cooking game. Draw a human liver in anterior view, broad smooth reddish brown right lobe on the viewer's left and narrower tapering left lobe on the viewer's right. Indicate the boundary subtly, with a small hint of an olive-green gallbladder beneath the lower edge. Rounded contour, gentle amber highlights. No surrounding organs or torso.

Use a warm hand-painted 2D storybook style, delicate dark umber outlines, rounded silhouettes, subtle watercolor texture, soft cel shading and highlights from the upper left. Match the visual language of a friendly illustrated medical classroom. Keep anatomical structures accurate where present. Make the main feature legible at 62 px with additional detail at 240 px. Keep the entire subject visible with a small clear margin unless matching a supplied reference. True transparent background, 1:1 canvas, 1024 by 1024 px. No text, labels, numbers, typography, frame, watermark, scenery, cast shadow, checkerboard pattern, photorealism, gore or added characters.
```

### 26 · `cardio_butter.png`

**T04** · Miếng bơ động vật trên đĩa nhỏ.

```text
Create one square transparent PNG asset for a cozy Vietnamese educational cooking game. Draw a small cream ceramic saucer with two thick rectangular pats of pale golden dairy butter, one slightly offset from the other. Soft creamy cut edges and a thin curl of butter on top. Clearly distinguish butter from cheese. No holes, foil, knife, packaging or lettering.

Use a warm hand-painted 2D storybook style, delicate dark umber outlines, rounded silhouettes, subtle watercolor texture, soft cel shading and highlights from the upper left. Match the visual language of a friendly illustrated medical classroom. Keep anatomical structures accurate where present. Make the main feature legible at 62 px with additional detail at 240 px. Keep the entire subject visible with a small clear margin unless matching a supplied reference. True transparent background, 1:1 canvas, 1024 by 1024 px. No text, labels, numbers, typography, frame, watermark, scenery, cast shadow, checkerboard pattern, photorealism, gore or added characters.
```

### 27 · `cardio_olive.png`

**T04** · Chai dầu ô liu có quả ô liu bên cạnh.

```text
Create one square transparent PNG asset for a cozy Vietnamese educational cooking game. Draw a single rounded clear olive oil bottle, a short cork stopper, translucent golden-green liquid, one olive twig and two green olives by its base. Keep the bottle broad and legible, without label, measurements, lettering or a background surface.

Use a warm hand-painted 2D storybook style, delicate dark umber outlines, rounded silhouettes, subtle watercolor texture, soft cel shading and highlights from the upper left. Match the visual language of a friendly illustrated medical classroom. Keep anatomical structures accurate where present. Make the main feature legible at 62 px with additional detail at 240 px. Keep the entire subject visible with a small clear margin unless matching a supplied reference. True transparent background, 1:1 canvas, 1024 by 1024 px. No text, labels, numbers, typography, frame, watermark, scenery, cast shadow, checkerboard pattern, photorealism, gore or added characters.
```

### 28 · `veg_steamed.png`

**T05A** · Rau hấp tách nền.

```text
Create one square transparent PNG asset for a cozy Vietnamese educational cooking game. Draw one isolated serving of steamed vegetables viewed directly from overhead. Use three broccoli florets, three thick carrot coins and two green bean segments in a compact circular arrangement. Leave the outside transparent. Preserve fresh colors, soft matte surfaces and distinct pieces. No plate, bowl, butter, sauce or steam. The game will place this layer on portion_plate.png.

Use a warm hand-painted 2D storybook style, delicate dark umber outlines, rounded silhouettes, subtle watercolor texture, soft cel shading and highlights from the upper left. Match the visual language of a friendly illustrated medical classroom. Keep anatomical structures accurate where present. Make the main feature legible at 62 px with additional detail at 240 px. Keep the entire subject visible with a small clear margin unless matching a supplied reference. True transparent background, 1:1 canvas, 1024 by 1024 px. No text, labels, numbers, typography, frame, watermark, scenery, cast shadow, checkerboard pattern, photorealism, gore or added characters.
```

### 29 · `veg_butter.png`

**T05A** · Cùng lượng rau xào bơ tách nền.

**Đính kèm** `veg_steamed.png`.

```text
Create one square transparent PNG asset for a cozy Vietnamese educational cooking game. Edit veg_steamed.png in place. Keep the identical number of vegetables, exact arrangement, size, overhead angle and transparent margins. Add a delicate golden melted butter coating, a few glossy highlights and a small melting pat on one floret. The same serving should clearly be recognizable. No plate, bowl, additional vegetables or separate butter dish.

Use a warm hand-painted 2D storybook style, delicate dark umber outlines, rounded silhouettes, subtle watercolor texture, soft cel shading and highlights from the upper left. Match the visual language of a friendly illustrated medical classroom. Keep anatomical structures accurate where present. Make the main feature legible at 62 px with additional detail at 240 px. Keep the entire subject visible with a small clear margin unless matching a supplied reference. True transparent background, 1:1 canvas, 1024 by 1024 px. No text, labels, numbers, typography, frame, watermark, scenery, cast shadow, checkerboard pattern, photorealism, gore or added characters.
```

### 30 · `cardio_fish.png`

**T06** · Cá hấp cùng rau củ.

```text
One isolated square 2D cooking game inventory sprite for a cozy Vietnamese cat cooking game. A single cream dinner plate with one steamed salmon fillet, broccoli florets and carrot slices arranged next to it. Show soft flaky salmon with delicate pale striations. Keep the main fillet and vegetables visually separate. No butter topping. Seen slightly from above in three quarter view, whole bowl visible centered. Warm delicate dark umber outlines, rich pastel hand-painted watercolor and soft cel shading, golden highlights and tiny brush texture, simplified rounded shapes legible at 80px. No scenery, text, letters, faces, symbols, utensils or drop shadow. Transparent background. Square 1024 by 1024 PNG with true alpha, no frame or watermark.
```

### 31 · `cardio_tofu.png`

**T06** · Đậu phụ om cà chua tươi.

```text
One isolated square 2D cooking game inventory sprite for a cozy Vietnamese cat cooking game. A single cream ceramic plate with golden tofu squares braised in a light red tomato sauce, distinct fresh tomato wedges and a small scallion garnish. Make the tofu shapes easy to recognize. No fish, meat or extra dishes. Seen slightly from above in three quarter view, whole bowl visible centered. Warm delicate dark umber outlines, rich pastel hand-painted watercolor and soft cel shading, golden highlights and tiny brush texture, simplified rounded shapes legible at 80px. No scenery, text, letters, faces, symbols, utensils or drop shadow. Transparent background. Square 1024 by 1024 PNG with true alpha, no frame or watermark.
```
