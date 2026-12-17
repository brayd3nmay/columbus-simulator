"""Build the static ground and illumination pages from the baked WebPs.

Run python scripts/ground_tiles.py after baking the maps. Requires Pillow and
NumPy. Rows run north to south, matching the decoded source images. The
six rectangles in each page are copied directly into two GPU array layers.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image

PUBLIC = Path(__file__).resolve().parents[1] / "public"
SIZE, BORDER = 512, 16
WIDTH, HEIGHT = 12, 16
PAGE = (816, 680)
GROUND = [(0, 0), (544, 0), (0, 544)]
LIGHT = [(544, 272), (136, 544), (272, 544)]

# Ground is sRGB, while its water mask and the three lighting channels are
# linear. Match the GPU's box filtering without premultiplying the water mask.
c = np.arange(256, dtype=np.float32) / 255
LINEAR = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
c = np.arange(65536, dtype=np.float32) / 65535
SRGB = np.rint(np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055) * 255).astype(np.uint8)


def half_ground(image):
    rgba = np.asarray(image)
    rgb = LINEAR[rgba[:, :, :3]]
    linear = (rgb[::2, ::2] + rgb[::2, 1::2] + rgb[1::2, ::2] + rgb[1::2, 1::2]) * .25
    result = Image.fromarray(SRGB[np.rint(linear * 65535).astype(np.uint16)])
    result.putalpha(image.getchannel("A").resize(result.size, Image.Resampling.BOX))
    return result


def region(image, x, y, scale):
    size, border = SIZE // scale, BORDER // scale
    # Only the four outer world edges need clamp-to-edge. Interior gutters
    # contain the neighbouring tile's pixels, also at the two mip levels.
    cols = np.arange(-border, size + border) + x * size
    rows = np.arange(-border, size + border) + y * size
    return Image.fromarray(image[np.ix_(rows.clip(0, image.shape[0] - 1),
                                        cols.clip(0, image.shape[1] - 1))])


def build(output, verify):
    ground = np.asarray(Image.open(PUBLIC / "ground.webp").convert("RGBA"))
    light = np.asarray(Image.open(PUBLIC / "lighting.webp").convert("RGB"))
    assert ground.shape[:2] == (HEIGHT * SIZE, WIDTH * SIZE)
    assert light.shape[:2] == (HEIGHT * SIZE // 2, WIDTH * SIZE // 2)
    output.mkdir(parents=True, exist_ok=True)

    def page(key):
        x, y = key % WIDTH, key // WIDTH
        g = region(ground, x, y, 1)
        l = region(light, x, y, 2)
        packed = Image.new("RGBA", PAGE)
        for level in range(3):
            if level:
                g = half_ground(g)
                l = l.resize((l.width // 2, l.height // 2), Image.Resampling.BOX)
            packed.paste(g, GROUND[level])
            packed.paste(l, LIGHT[level])
        path = output / f"{key}.webp"
        packed.save(path, lossless=True, quality=65, method=3, exact=True)
        if verify:
            with Image.open(path) as decoded:
                if decoded.convert("RGBA").tobytes() != packed.tobytes():
                    raise ValueError(f"Non-lossless tile {key}")
        return x, y, g.crop((4, 4, 132, 132)), l.crop((2, 2, 66, 66))

    base = Image.new("RGBA", (WIDTH * 128, HEIGHT * 128))
    lamps = Image.new("RGB", (WIDTH * 64, HEIGHT * 64))
    with ThreadPoolExecutor(max_workers=4) as pool:
        for x, y, g, l in pool.map(page, range(WIDTH * HEIGHT)):
            base.paste(g, (x * 128, y * 128))
            lamps.paste(l, (x * 64, y * 64))
    base.save(output / "ground.webp", quality=92, exact=True)
    lamps.save(output / "lighting.webp", quality=92)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=PUBLIC / "maps")
    parser.add_argument("--verify", action="store_true", help="Check every packed pixel after decoding")
    args = parser.parse_args()
    build(args.output, args.verify)
