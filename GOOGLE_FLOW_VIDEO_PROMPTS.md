# Prompt video Google Flow cho mèo đầu bếp

**24 clip** để tách nền và xuất WebP. Mỗi khối là một prompt hoàn chỉnh cho một clip. Chạy nhiều clip cùng đợt bằng cách đưa từng khối vào một lượt tạo riêng và gắn đúng ảnh tham chiếu của clip đó.

- **Ảnh master** dùng mèo trong màn hình bếp lớn. Chọn một bản góc 3/4 nhẹ hướng sang phải màn hình làm mẫu cho cảnh đứng. Dùng góc nghiêng phải cho cảnh chạy và đi chợ.
- **Ảnh A/B** là ảnh đầu/cuối. Tạo hai ảnh trên cùng canvas vuông, cùng camera và cùng tỷ lệ. Với vòng lặp có tư thế rõ ràng, dùng chính file A cho B. Với hiệu ứng mưa/bão, dùng B làm tham chiếu về mật độ và hướng.
- **Thời lượng** là độ dài sau khi cắt. Nếu video trả về dài hơn, cắt từ 0 đến mốc ghi ở tiêu đề. Mốc trong prompt là mục tiêu dựng, nên kiểm tra video thực tế trước khi cắt.
- **Nền xanh** dùng màu `#00FF00`. Giữ viền xanh rêu trên tạp dề đậm và ít bão hòa để dễ giữ lại khi key.
- **Ghép trong app**. App đặt chữ và bong bóng thoại, di chuyển vòng chạy qua màn hình, đổi đồ khi mèo ra khỏi khung và giới hạn hiệu ứng thời tiết trong ô cửa sổ. Với tủ, giữ ảnh B khi mở và có thể dùng clip đảo chiều để đóng.
- Mục **02** tạm hiểu là quẹt tay hai lần. Với **05**, dùng clip đầy đủ cho thao tác chạm nhanh, hoặc dùng **05a** khi bắt đầu kéo, giữ ảnh B đến khi thả, rồi chạy **05b**.

## 00_idle · 4.0 s

- **Ảnh A** — Master góc 3/4, đứng thư giãn.
- **Ảnh B** — Dùng lại A.

```text
Create one square 2D sprite video. Target action duration: 4.0 seconds from the first frame. Use the supplied start and end images as the opening and ending visual references.

Animate the exact orange tabby chef cat from the attached approved character references. Preserve its short chubby proportions, cream muzzle and paws, orange forehead stripes, pink nose, pointed ears, and striped tail. Match the warm storybook shading and soft brown outlines. Preserve the hat, apron, markings, and props shown in the reference. Keep the whole cat in frame, with room above its hat, and keep the feet on the same baseline except for intentional steps or jumps.

0.0–0.8s: hold the relaxed pose. 0.8–1.5s: breathe in gently and flick the tail tip. 1.5–1.7s: blink once. 1.7–3.4s: settle. 3.4–4.0s: hold the exact opening pose.

Use a uniform, perfectly flat chroma-key green background, RGB 0, 255, 0 (#00FF00), across the entire frame. Lock camera, framing, scale, and lighting. No gradient, floor, background shadows, green spill, text, UI, zoom, or motion blur. If the clip continues beyond 4.0 seconds, hold the final pose or effect state so the extra footage can be trimmed.
```

## 01_jump_laugh · 2.4 s

- **Ảnh A** — Đứng, hai chân chạm đất.
- **Ảnh B** — Đứng cùng vị trí, cười híp mắt.

```text
Create one square 2D sprite video. Target action duration: 2.4 seconds from the first frame. Use the supplied start and end images as the opening and ending visual references.

Animate the exact orange tabby chef cat from the attached approved character references. Preserve its short chubby proportions, cream muzzle and paws, orange forehead stripes, pink nose, pointed ears, and striped tail. Match the warm storybook shading and soft brown outlines. Preserve the hat, apron, markings, and props shown in the reference. Keep the whole cat in frame, with room above its hat, and keep the feet on the same baseline except for intentional steps or jumps.

0.0–0.35s: crouch. 0.35–0.80s: hop straight up with both paws raised and a wide smile. 0.80–1.25s: land softly on the original baseline. 1.25–1.70s: recover with a tiny bounce. 1.70–2.40s: hold the happy pose.

Use a uniform, perfectly flat chroma-key green background, RGB 0, 255, 0 (#00FF00), across the entire frame. Lock camera, framing, scale, and lighting. No gradient, floor, background shadows, green spill, text, UI, zoom, or motion blur. If the clip continues beyond 2.4 seconds, hold the final pose or effect state so the extra footage can be trimmed.
```

## 02_double_swipe · 1.8 s

- **Ảnh A** — Hai tay thả lỏng.
- **Ảnh B** — Dùng lại A.

```text
Create one square 2D sprite video. Target action duration: 1.8 seconds from the first frame. Use the supplied start and end images as the opening and ending visual references.

Animate the exact orange tabby chef cat from the attached approved character references. Preserve its short chubby proportions, cream muzzle and paws, orange forehead stripes, pink nose, pointed ears, and striped tail. Match the warm storybook shading and soft brown outlines. Preserve the hat, apron, markings, and props shown in the reference. Keep the whole cat in frame, with room above its hat, and keep the feet on the same baseline except for intentional steps or jumps.

0.0–0.30s: lift the screen-right paw to chest height. 0.30–0.65s: sweep the paw outward. 0.65–0.90s: bring it back. 0.90–1.25s: repeat the outward sweep once. 1.25–1.80s: lower the paw and return to the exact opening pose.

Use a uniform, perfectly flat chroma-key green background, RGB 0, 255, 0 (#00FF00), across the entire frame. Lock camera, framing, scale, and lighting. No gradient, floor, background shadows, green spill, text, UI, zoom, or motion blur. If the clip continues beyond 1.8 seconds, hold the final pose or effect state so the extra footage can be trimmed.
```

## 03_groom · 3.2 s

- **Ảnh A** — Đứng, tay thả.
- **Ảnh B** — Dùng lại A.

```text
Create one square 2D sprite video. Target action duration: 3.2 seconds from the first frame. Use the supplied start and end images as the opening and ending visual references.

Animate the exact orange tabby chef cat from the attached approved character references. Preserve its short chubby proportions, cream muzzle and paws, orange forehead stripes, pink nose, pointed ears, and striped tail. Match the warm storybook shading and soft brown outlines. Preserve the hat, apron, markings, and props shown in the reference. Keep the whole cat in frame, with room above its hat, and keep the feet on the same baseline except for intentional steps or jumps.

0.0–0.55s: raise one forepaw just below the mouth. 0.55–1.30s: lick that paw twice with a tiny pink tongue. 1.30–2.15s: brush the paw across one cheek. 2.15–3.20s: lower the paw and return to the exact opening pose.

Use a uniform, perfectly flat chroma-key green background, RGB 0, 255, 0 (#00FF00), across the entire frame. Lock camera, framing, scale, and lighting. No gradient, floor, background shadows, green spill, text, UI, zoom, or motion blur. If the clip continues beyond 3.2 seconds, hold the final pose or effect state so the extra footage can be trimmed.
```

## 04_spin · 2.8 s

- **Ảnh A** — Đứng góc 3/4.
- **Ảnh B** — Dùng lại A.

```text
Create one square 2D sprite video. Target action duration: 2.8 seconds from the first frame. Use the supplied start and end images as the opening and ending visual references.

Animate the exact orange tabby chef cat from the attached approved character references. Preserve its short chubby proportions, cream muzzle and paws, orange forehead stripes, pink nose, pointed ears, and striped tail. Match the warm storybook shading and soft brown outlines. Preserve the hat, apron, markings, and props shown in the reference. Keep the whole cat in frame, with room above its hat, and keep the feet on the same baseline except for intentional steps or jumps.

0.0–0.35s: bend the knees slightly. 0.35–2.20s: make one smooth clockwise 360-degree turn in place, showing the side, back, and opposite side. Let the tail and apron ties follow naturally. 2.20–2.80s: settle into the exact opening pose.

Use a uniform, perfectly flat chroma-key green background, RGB 0, 255, 0 (#00FF00), across the entire frame. Lock camera, framing, scale, and lighting. No gradient, floor, background shadows, green spill, text, UI, zoom, or motion blur. If the clip continues beyond 2.8 seconds, hold the final pose or effect state so the extra footage can be trimmed.
```

## 05_cheek_tug · 1.6 s

- **Ảnh A** — Má bình thường.
- **Ảnh B** — Dùng lại A.

```text
Create one square 2D sprite video. Target action duration: 1.6 seconds from the first frame. Use the supplied start and end images as the opening and ending visual references.

Animate the exact orange tabby chef cat from the attached approved character references. Preserve its short chubby proportions, cream muzzle and paws, orange forehead stripes, pink nose, pointed ears, and striped tail. Match the warm storybook shading and soft brown outlines. Preserve the hat, apron, markings, and props shown in the reference. Keep the whole cat in frame, with room above its hat, and keep the feet on the same baseline except for intentional steps or jumps.

0.0–0.25s: glance toward the screen-right cheek. 0.25–0.65s: gently stretch only that cheek outward; show no hand. 0.65–0.95s: hold the stretch. 0.95–1.25s: release with one small rebound. 1.25–1.60s: settle into the exact opening pose.

Use a uniform, perfectly flat chroma-key green background, RGB 0, 255, 0 (#00FF00), across the entire frame. Lock camera, framing, scale, and lighting. No gradient, floor, background shadows, green spill, text, UI, zoom, or motion blur. If the clip continues beyond 1.6 seconds, hold the final pose or effect state so the extra footage can be trimmed.
```

## 05a_cheek_hold · 0.8 s

- **Ảnh A** — Má bình thường.
- **Ảnh B** — Má bên phải màn hình kéo nhẹ ra ngoài.

```text
Create one square 2D sprite video. Target action duration: 0.8 seconds from the first frame. Use the supplied start and end images as the opening and ending visual references.

Animate the exact orange tabby chef cat from the attached approved character references. Preserve its short chubby proportions, cream muzzle and paws, orange forehead stripes, pink nose, pointed ears, and striped tail. Match the warm storybook shading and soft brown outlines. Preserve the hat, apron, markings, and props shown in the reference. Keep the whole cat in frame, with room above its hat, and keep the feet on the same baseline except for intentional steps or jumps.

0.0–0.25s: glance at the screen-right cheek. 0.25–0.65s: stretch only that cheek gently outward. 0.65–0.80s: hold the stretched cheek. Keep both paws still and show no visible hand.

Use a uniform, perfectly flat chroma-key green background, RGB 0, 255, 0 (#00FF00), across the entire frame. Lock camera, framing, scale, and lighting. No gradient, floor, background shadows, green spill, text, UI, zoom, or motion blur. If the clip continues beyond 0.8 seconds, hold the final pose or effect state so the extra footage can be trimmed.
```

## 05b_cheek_release · 0.6 s

- **Ảnh A** — Dùng ảnh B của 05a.
- **Ảnh B** — Má bình thường.

```text
Create one square 2D sprite video. Target action duration: 0.6 seconds from the first frame. Use the supplied start and end images as the opening and ending visual references.

Animate the exact orange tabby chef cat from the attached approved character references. Preserve its short chubby proportions, cream muzzle and paws, orange forehead stripes, pink nose, pointed ears, and striped tail. Match the warm storybook shading and soft brown outlines. Preserve the hat, apron, markings, and props shown in the reference. Keep the whole cat in frame, with room above its hat, and keep the feet on the same baseline except for intentional steps or jumps.

0.0–0.10s: hold the stretched cheek. 0.10–0.35s: release it with one small elastic rebound. 0.35–0.60s: settle into the neutral facial expression.

Use a uniform, perfectly flat chroma-key green background, RGB 0, 255, 0 (#00FF00), across the entire frame. Lock camera, framing, scale, and lighting. No gradient, floor, background shadows, green spill, text, UI, zoom, or motion blur. If the clip continues beyond 0.6 seconds, hold the final pose or effect state so the extra footage can be trimmed.
```

## 06_talk · 2.4 s

- **Ảnh A** — Nhìn người xem, miệng khép.
- **Ảnh B** — Nhìn người xem, mỉm cười.

```text
Create one square 2D sprite video. Target action duration: 2.4 seconds from the first frame. Use the supplied start and end images as the opening and ending visual references.

Animate the exact orange tabby chef cat from the attached approved character references. Preserve its short chubby proportions, cream muzzle and paws, orange forehead stripes, pink nose, pointed ears, and striped tail. Match the warm storybook shading and soft brown outlines. Preserve the hat, apron, markings, and props shown in the reference. Keep the whole cat in frame, with room above its hat, and keep the feet on the same baseline except for intentional steps or jumps.

0.0–0.35s: look toward the viewer. 0.35–1.65s: make three small talking mouth movements and one subtle head nod. 1.65–2.40s: hold a friendly smile. Leave space above the hat for the app’s dialogue bubble. Show no bubble, lettering, or UI.

Use a uniform, perfectly flat chroma-key green background, RGB 0, 255, 0 (#00FF00), across the entire frame. Lock camera, framing, scale, and lighting. No gradient, floor, background shadows, green spill, text, UI, zoom, or motion blur. If the clip continues beyond 2.4 seconds, hold the final pose or effect state so the extra footage can be trimmed.
```

## 07_window_open · 1.2 s

- **Ảnh A** — Cửa sổ đóng.
- **Ảnh B** — Đúng cửa sổ đó mở hoàn toàn.

```text
Create one square 2D sprite video. Target action duration: 1.2 seconds from the first frame. Use the supplied start and end images as the opening and ending visual references.

Animate only the isolated object shown in the attached references. Match the supplied storybook art, scale, colors, and perspective. Preserve the fixed body and hinge geometry. Show no cat, room, or extra objects.

0.0–0.15s: hold the closed window. 0.15–0.95s: rotate only the movable panel outward around its fixed hinge. 0.95–1.20s: hold it open. Keep the frame unchanged and the window opening solid chroma green for compositing.

Use a uniform, perfectly flat chroma-key green background, RGB 0, 255, 0 (#00FF00), across the entire frame. Lock camera, framing, scale, and lighting. No gradient, floor, background shadows, green spill, text, UI, zoom, or motion blur. If the clip continues beyond 1.2 seconds, hold the final pose or effect state so the extra footage can be trimmed.
```

## 07a_hot · 3.0 s

- **Ảnh A** — Mèo nhìn về vị trí cửa sổ.
- **Ảnh B** — Hơi mệt, tay gần trán.

```text
Create one square 2D sprite video. Target action duration: 3.0 seconds from the first frame. Use the supplied start and end images as the opening and ending visual references.

Animate the exact orange tabby chef cat from the attached approved character references. Preserve its short chubby proportions, cream muzzle and paws, orange forehead stripes, pink nose, pointed ears, and striped tail. Match the warm storybook shading and soft brown outlines. Preserve the hat, apron, markings, and props shown in the reference. Keep the whole cat in frame, with room above its hat, and keep the feet on the same baseline except for intentional steps or jumps.

0.0–0.45s: turn toward the window position. 0.45–0.90s: squint and slump slightly. 0.90–2.15s: fan the face twice with one paw. 2.15–3.0s: wipe the brow and hold a warm, tired expression. Show no window or weather effects.

Use a uniform, perfectly flat chroma-key green background, RGB 0, 255, 0 (#00FF00), across the entire frame. Lock camera, framing, scale, and lighting. No gradient, floor, background shadows, green spill, text, UI, zoom, or motion blur. If the clip continues beyond 3.0 seconds, hold the final pose or effect state so the extra footage can be trimmed.
```

## 07b_cold · 3.0 s

- **Ảnh A** — Dùng A của 07a.
- **Ảnh B** — Cúi cằm, khoanh tay ôm ngực.

```text
Create one square 2D sprite video. Target action duration: 3.0 seconds from the first frame. Use the supplied start and end images as the opening and ending visual references.

Animate the exact orange tabby chef cat from the attached approved character references. Preserve its short chubby proportions, cream muzzle and paws, orange forehead stripes, pink nose, pointed ears, and striped tail. Match the warm storybook shading and soft brown outlines. Preserve the hat, apron, markings, and props shown in the reference. Keep the whole cat in frame, with room above its hat, and keep the feet on the same baseline except for intentional steps or jumps.

0.0–0.45s: glance toward the window position. 0.45–1.0s: tuck the chin and hug both arms around the chest. 1.0–2.3s: shiver twice at the shoulders with both feet planted. 2.3–3.0s: hold the bundled pose. Show no snow or window.

Use a uniform, perfectly flat chroma-key green background, RGB 0, 255, 0 (#00FF00), across the entire frame. Lock camera, framing, scale, and lighting. No gradient, floor, background shadows, green spill, text, UI, zoom, or motion blur. If the clip continues beyond 3.0 seconds, hold the final pose or effect state so the extra footage can be trimmed.
```

## 07c_scared · 2.4 s

- **Ảnh A** — Dùng A của 07a.
- **Ảnh B** — Cúi thấp, tay gần tai, nhìn lên dè chừng.

```text
Create one square 2D sprite video. Target action duration: 2.4 seconds from the first frame. Use the supplied start and end images as the opening and ending visual references.

Animate the exact orange tabby chef cat from the attached approved character references. Preserve its short chubby proportions, cream muzzle and paws, orange forehead stripes, pink nose, pointed ears, and striped tail. Match the warm storybook shading and soft brown outlines. Preserve the hat, apron, markings, and props shown in the reference. Keep the whole cat in frame, with room above its hat, and keep the feet on the same baseline except for intentional steps or jumps.

0.0–0.45s: look toward the window position. At 0.45s: briefly startle at an implied off-screen thunderclap. 0.45–1.10s: duck, lower the ears, and bring both paws near the head. 1.10–2.40s: cautiously peek upward and hold. Show no lightning or window.

Use a uniform, perfectly flat chroma-key green background, RGB 0, 255, 0 (#00FF00), across the entire frame. Lock camera, framing, scale, and lighting. No gradient, floor, background shadows, green spill, text, UI, zoom, or motion blur. If the clip continues beyond 2.4 seconds, hold the final pose or effect state so the extra footage can be trimmed.
```

## 07d_alarm · 2.0 s

- **Ảnh A** — Dùng A của 07a.
- **Ảnh B** — Lùi nửa bước, hai tay giơ, mắt mở lớn.

```text
Create one square 2D sprite video. Target action duration: 2.0 seconds from the first frame. Use the supplied start and end images as the opening and ending visual references.

Animate the exact orange tabby chef cat from the attached approved character references. Preserve its short chubby proportions, cream muzzle and paws, orange forehead stripes, pink nose, pointed ears, and striped tail. Match the warm storybook shading and soft brown outlines. Preserve the hat, apron, markings, and props shown in the reference. Keep the whole cat in frame, with room above its hat, and keep the feet on the same baseline except for intentional steps or jumps.

0.0–0.30s: look toward the window position. 0.30–0.65s: recoil with wide eyes and an open mouth. 0.65–1.25s: take one quick half-step backward and raise both paws. 1.25–2.0s: hold the startled pose. Show no window.

Use a uniform, perfectly flat chroma-key green background, RGB 0, 255, 0 (#00FF00), across the entire frame. Lock camera, framing, scale, and lighting. No gradient, floor, background shadows, green spill, text, UI, zoom, or motion blur. If the clip continues beyond 2.0 seconds, hold the final pose or effect state so the extra footage can be trimmed.
```

## 08_new_item_happy · 2.8 s

- **Ảnh A** — Đứng thư giãn.
- **Ảnh B** — Đưa hai tay giới thiệu về bên phải màn hình, cười.

```text
Create one square 2D sprite video. Target action duration: 2.8 seconds from the first frame. Use the supplied start and end images as the opening and ending visual references.

Animate the exact orange tabby chef cat from the attached approved character references. Preserve its short chubby proportions, cream muzzle and paws, orange forehead stripes, pink nose, pointed ears, and striped tail. Match the warm storybook shading and soft brown outlines. Preserve the hat, apron, markings, and props shown in the reference. Keep the whole cat in frame, with room above its hat, and keep the feet on the same baseline except for intentional steps or jumps.

0.0–0.45s: look screen-right and widen the eyes. 0.45–1.05s: make one small excited bounce. 1.05–1.70s: open both paws toward the new item’s empty position on screen-right. 1.70–2.80s: hold the joyful presenting pose. Leave the item area empty.

Use a uniform, perfectly flat chroma-key green background, RGB 0, 255, 0 (#00FF00), across the entire frame. Lock camera, framing, scale, and lighting. No gradient, floor, background shadows, green spill, text, UI, zoom, or motion blur. If the clip continues beyond 2.8 seconds, hold the final pose or effect state so the extra footage can be trimmed.
```

## 09a_wind_leaves · 4.0 s

- **Ảnh A** — Nền xanh trống.
- **Ảnh B** — Dùng lại A.

```text
Create one square 2D sprite video. Target action duration: 4.0 seconds from the first frame. Use the supplied start and end images as the opening and ending visual references.

Create an isolated 2D storybook weather effect for compositing inside a kitchen window. Show only the specified effect against green. Keep the camera fixed and omit the window frame, scenery, characters, and furniture.

0.0–0.3s: hold empty green. 0.3–1.3s: bring three amber leaves in from screen-left. 1.3–3.5s: carry them along curved paths with gentle rotation. By 3.8s: all leaves exit screen-right. 3.8–4.0s: hold empty green.

Use a uniform, perfectly flat chroma-key green background, RGB 0, 255, 0 (#00FF00), across the entire frame. Lock camera, framing, scale, and lighting. No gradient, floor, background shadows, green spill, text, UI, zoom, or motion blur. If the clip continues beyond 4.0 seconds, hold the final pose or effect state so the extra footage can be trimmed.
```

## 09b_rain · 4.0 s

- **Ảnh A** — Giọt mưa xanh lam nhạt đã rơi đều.
- **Ảnh B** — Ảnh A làm mẫu mật độ và hướng mưa.

```text
Create one square 2D sprite video. Target action duration: 4.0 seconds from the first frame. Use the supplied start and end images as the opening and ending visual references.

Create an isolated 2D storybook weather effect for compositing inside a kitchen window. Show only the specified effect against green. Keep the camera fixed and omit the window frame, scenery, characters, and furniture.

0.0–4.0s: make pale blue rain streaks fall diagonally at a constant speed with stable density. Keep the flow continuous at the loop seam. No puddles, landscape, or flashes; keep the green plate unchanged.

Use a uniform, perfectly flat chroma-key green background, RGB 0, 255, 0 (#00FF00), across the entire frame. Lock camera, framing, scale, and lighting. No gradient, floor, background shadows, green spill, text, UI, zoom, or motion blur. If the clip continues beyond 4.0 seconds, hold the final pose or effect state so the extra footage can be trimmed.
```

## 09c_storm · 4.0 s

- **Ảnh A** — Mưa xiên dày, chưa có lá giữa khung.
- **Ảnh B** — Ảnh A làm mẫu mật độ và hướng mưa.

```text
Create one square 2D sprite video. Target action duration: 4.0 seconds from the first frame. Use the supplied start and end images as the opening and ending visual references.

Create an isolated 2D storybook weather effect for compositing inside a kitchen window. Show only the specified effect against green. Keep the camera fixed and omit the window frame, scenery, characters, and furniture.

0.0–4.0s: show fast diagonal rain at steady density. 0.7–1.7s and 2.3–3.3s: sweep small amber leaves across in two gusts. Let all leaves exit by 3.8s so the first and last frames have similar rain density. No lightning or camera shake.

Use a uniform, perfectly flat chroma-key green background, RGB 0, 255, 0 (#00FF00), across the entire frame. Lock camera, framing, scale, and lighting. No gradient, floor, background shadows, green spill, text, UI, zoom, or motion blur. If the clip continues beyond 4.0 seconds, hold the final pose or effect state so the extra footage can be trimmed.
```

## 09d_lightning · 0.8 s

- **Ảnh A** — Nền xanh trống.
- **Ảnh B** — Dùng lại A.

```text
Create one square 2D sprite video. Target action duration: 0.8 seconds from the first frame. Use the supplied start and end images as the opening and ending visual references.

Create an isolated 2D storybook weather effect for compositing inside a kitchen window. Show only the specified effect against green. Keep the camera fixed and omit the window frame, scenery, characters, and furniture.

0.0–0.15s: hold empty green. 0.15–0.25s: show one pale ivory lightning bolt. 0.25–0.45s: fade the bolt away. 0.45–0.80s: hold empty green. Do not change the background color or brightness.

Use a uniform, perfectly flat chroma-key green background, RGB 0, 255, 0 (#00FF00), across the entire frame. Lock camera, framing, scale, and lighting. No gradient, floor, background shadows, green spill, text, UI, zoom, or motion blur. If the clip continues beyond 0.8 seconds, hold the final pose or effect state so the extra footage can be trimmed.
```

## 10_medicine_cabinet · 1.2 s

- **Ảnh A** — Tủ y tế màu kem có dấu chữ thập đỏ, đóng.
- **Ảnh B** — Đúng tủ đó mở, thấy kệ bên trong.

```text
Create one square 2D sprite video. Target action duration: 1.2 seconds from the first frame. Use the supplied start and end images as the opening and ending visual references.

Animate only the isolated object shown in the attached references. Match the supplied storybook art, scale, colors, and perspective. Preserve the fixed body and hinge geometry. Show no cat, room, or extra objects.

0.0–0.15s: hold the closed wall cabinet. 0.15–0.95s: rotate only the door outward on its fixed hinge, revealing the stationary shelves and supplies from image B. 0.95–1.20s: hold fully open.

Use a uniform, perfectly flat chroma-key green background, RGB 0, 255, 0 (#00FF00), across the entire frame. Lock camera, framing, scale, and lighting. No gradient, floor, background shadows, green spill, text, UI, zoom, or motion blur. If the clip continues beyond 1.2 seconds, hold the final pose or effect state so the extra footage can be trimmed.
```

## 11_refrigerator · 1.6 s

- **Ảnh A** — Tủ lạnh retro đóng.
- **Ảnh B** — Đúng tủ đó mở một cánh, cánh còn lại đóng.

```text
Create one square 2D sprite video. Target action duration: 1.6 seconds from the first frame. Use the supplied start and end images as the opening and ending visual references.

Animate only the isolated object shown in the attached references. Match the supplied storybook art, scale, colors, and perspective. Preserve the fixed body and hinge geometry. Show no cat, room, or extra objects.

0.0–0.20s: hold the closed refrigerator. 0.20–1.25s: swing only the selected door outward to reveal stationary shelves. 1.25–1.60s: hold fully open. Keep the other door, handles, case, and perspective fixed. Keep any interior light inside the fridge.

Use a uniform, perfectly flat chroma-key green background, RGB 0, 255, 0 (#00FF00), across the entire frame. Lock camera, framing, scale, and lighting. No gradient, floor, background shadows, green spill, text, UI, zoom, or motion blur. If the clip continues beyond 1.6 seconds, hold the final pose or effect state so the extra footage can be trimmed.
```

## 12_run_loop · 1.2 s

- **Ảnh A** — Mèo nhìn nghiêng sang phải, chân gần đưa trước.
- **Ảnh B** — Dùng lại A.

```text
Create one square 2D sprite video. Target action duration: 1.2 seconds from the first frame. Use the supplied start and end images as the opening and ending visual references.

Animate the exact orange tabby chef cat from the attached approved character references. Preserve its short chubby proportions, cream muzzle and paws, orange forehead stripes, pink nose, pointed ears, and striped tail. Match the warm storybook shading and soft brown outlines. Preserve the hat, apron, markings, and props shown in the reference. Keep the whole cat in frame, with room above its hat, and keep the feet on the same baseline except for intentional steps or jumps.

Run in place facing screen-right. 0.0s: near foot forward and far foot back. 0.3s: first passing pose. 0.6s: reverse the limbs. 0.9s: opposite passing pose. 1.2s: match the exact opening pose. Alternate the arms, trail the tail, and keep the cat centered with zero horizontal drift.

Use a uniform, perfectly flat chroma-key green background, RGB 0, 255, 0 (#00FF00), across the entire frame. Lock camera, framing, scale, and lighting. No gradient, floor, background shadows, green spill, text, UI, zoom, or motion blur. If the clip continues beyond 1.2 seconds, hold the final pose or effect state so the extra footage can be trimmed.
```

## 13a_run_to_change · 1.2 s

- **Ảnh A** — Bộ đồ cũ, nhìn sang phải, hơi nghiêng người tới trước.
- **Ảnh B** — Bộ cũ, dùng tư thế bắt đầu vòng chạy của mục 12.

```text
Create one square 2D sprite video. Target action duration: 1.2 seconds from the first frame. Use the supplied start and end images as the opening and ending visual references.

Animate the exact orange tabby chef cat from the attached approved character references. Preserve its short chubby proportions, cream muzzle and paws, orange forehead stripes, pink nose, pointed ears, and striped tail. Match the warm storybook shading and soft brown outlines. Preserve the hat, apron, markings, and props shown in the reference. Keep the whole cat in frame, with room above its hat, and keep the feet on the same baseline except for intentional steps or jumps.

0.0–0.25s: lean forward and push off. 0.25–1.20s: accelerate into a right-facing run cycle and finish on the matching run pose in image B. Keep the cat centered. Preserve the old outfit throughout.

Use a uniform, perfectly flat chroma-key green background, RGB 0, 255, 0 (#00FF00), across the entire frame. Lock camera, framing, scale, and lighting. No gradient, floor, background shadows, green spill, text, UI, zoom, or motion blur. If the clip continues beyond 1.2 seconds, hold the final pose or effect state so the extra footage can be trimmed.
```

## 13b_market_walk · 1.6 s

- **Ảnh A** — Bộ đồ mới, nhìn nghiêng phải, cầm túi đi chợ, chân gần đưa trước.
- **Ảnh B** — Dùng lại A.

```text
Create one square 2D sprite video. Target action duration: 1.6 seconds from the first frame. Use the supplied start and end images as the opening and ending visual references.

Animate the exact orange tabby chef cat from the attached approved character references. Preserve its short chubby proportions, cream muzzle and paws, orange forehead stripes, pink nose, pointed ears, and striped tail. Match the warm storybook shading and soft brown outlines. Preserve the hat, apron, markings, and props shown in the reference. Keep the whole cat in frame, with room above its hat, and keep the feet on the same baseline except for intentional steps or jumps.

Walk in place facing screen-right with the same shopping bag. 0.0s: near foot forward. 0.4s: first passing pose. 0.8s: far foot forward. 1.2s: opposite passing pose. 1.6s: return to the exact opening pose. Swing the bag gently while preserving the grip and outfit.

Use a uniform, perfectly flat chroma-key green background, RGB 0, 255, 0 (#00FF00), across the entire frame. Lock camera, framing, scale, and lighting. No gradient, floor, background shadows, green spill, text, UI, zoom, or motion blur. If the clip continues beyond 1.6 seconds, hold the final pose or effect state so the extra footage can be trimmed.
```

