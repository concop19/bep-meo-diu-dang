"""
Batch-slice Google Flow 4x5 (or NxM) ingredient sprite sheets into 128x128 transparent WebP icons.

Usage:
    python tools/slice_flow_grid.py input_sheet.png --cols 4 --rows 5 --ids ca_hoi,ca_loc,... --out HotemberL/assets/ingredients
    python tools/slice_flow_grid.py input_sheet.png --cols 4 --rows 5 --key green --out out_dir
"""
import argparse
import json
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    raise SystemExit("Pillow is required. Install once with: pip install pillow")


def key_background(img: Image.Image, mode: str, tolerance: int = 58) -> Image.Image:
    rgba = img.convert("RGBA")
    px = rgba.load()
    w, h = rgba.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if mode == "green":
                # Chroma-key #00FF00 with gentle spill cleanup
                if g > 145 and g - max(r, b) > tolerance:
                    px[x, y] = (0, 0, 0, 0)
                elif g > 120 and g - max(r, b) > tolerance // 2:
                    px[x, y] = (r, min(g, max(r, b) + 12), b, a)
            elif mode == "white":
                if r > 255 - tolerance and g > 255 - tolerance and b > 255 - tolerance:
                    px[x, y] = (0, 0, 0, 0)
    return rgba


def trim_and_pad(cell: Image.Image, size: int = 128, pad: int = 8) -> Image.Image:
    bbox = cell.getbbox()
    if not bbox:
        return Image.new("RGBA", (size, size), (0, 0, 0, 0))
    cropped = cell.crop(bbox)
    inner = size - pad * 2
    cropped.thumbnail((inner, inner), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ox = (size - cropped.width) // 2
    oy = (size - cropped.height) // 2
    canvas.paste(cropped, (ox, oy), cropped)
    return canvas


def main():
    ap = argparse.ArgumentParser(description="Slice a Google Flow ingredient grid into transparent WebP icons.")
    ap.add_argument("input", type=Path, help="Path to grid image from Google Flow")
    ap.add_argument("--cols", type=int, default=4)
    ap.add_argument("--rows", type=int, default=5)
    ap.add_argument("--size", type=int, default=128)
    ap.add_argument("--key", choices=["green", "white", "none"], default="green")
    ap.add_argument("--ids", type=str, default="", help="Comma-separated ingredient IDs in row-major order")
    ap.add_argument("--out", type=Path, default=Path("HotemberL/assets/ingredients"))
    args = ap.parse_args()

    sheet = Image.open(args.input).convert("RGBA")
    cw, ch = sheet.width / args.cols, sheet.height / args.rows
    ids = [s.strip() for s in args.ids.split(",") if s.strip()]
    args.out.mkdir(parents=True, exist_ok=True)

    manifest = []
    idx = 0
    for r in range(args.rows):
        for c in range(args.cols):
            box = (round(c * cw), round(r * ch), round((c + 1) * cw), round((r + 1) * ch))
            cell = sheet.crop(box)
            if args.key != "none":
                cell = key_background(cell, args.key)
            icon = trim_and_pad(cell, args.size)
            name = ids[idx] if idx < len(ids) else f"item_{idx:03d}"
            dest = args.out / f"{name}.webp"
            icon.save(dest, "WEBP", quality=88, method=6)
            manifest.append({"id": name, "file": dest.name})
            idx += 1

    (args.out / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Exported {len(manifest)} WebP icons to {args.out}")


if __name__ == "__main__":
    main()
