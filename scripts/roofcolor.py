"""Sample one representative sRGB roof color per OSM footprint.

    uv run scripts/roofcolor.py work

Reads public/city.bin and writes work/roofcolor.json. For a shared OSM ID,
append #0, #1, etc. in city order. Regular keys have no suffix. Each value is
a six-digit RRGGBB color. No raster tiles are placed in the public build.

Tiles are removed after sampling unless --cache work/roofcolor is provided.
Use the 2026 Ohio State leaf-off survey where at least 97.5% of the footprint is covered,
with the City of Columbus spring 2025 survey for other areas and shadows.
These are apparent surface colors under daylight, without albedo calibration.

Ohio State FITS, 2026 campus orthophotos
https://gissvc.osu.edu/arcgis/rest/services/Imagery/OSU_Columbus_Leaf_Off_2026/MapServer
City of Columbus, spring 2025 aerial imagery
https://maps.columbus.gov/arcgis/rest/services/Imagery/Imagery2025/MapServer
"""

# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy>=2", "opencv-python-headless>=4.9", "requests>=2.31"]
# ///
import argparse
import gzip
import json
import math
import threading
import time
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
from pathlib import Path
from tempfile import TemporaryDirectory

import cv2
import numpy as np
import requests

PUBLIC = Path(__file__).resolve().parents[1] / 'public'
CAMPUS = 'https://gissvc.osu.edu/arcgis/rest/services/Imagery/OSU_Columbus_Leaf_Off_2026/MapServer/export'
CITY = 'https://maps.columbus.gov/arcgis/rest/services/Imagery/Imagery2025/MapServer/export'
R = 6378137
TILE, COLS, ROWS = 3072, 6, 8
RES = 0.44  # Projected metres per pixel, about 34 cm at Columbus.
CX = R * math.radians(-83.012)
CY = R * math.asinh(math.tan(math.radians(39.985)))
local = threading.local()

# OSM areas manually checked against these particular orthophotos. In these
# footprints the survey shows bare sites, parking, unfinished construction,
# obsolete outlines or occlusion. Recheck when advancing the imagery dates.
# A missing color lets the renderer fall back to the mapped building style.
# fmt: off
NO_SAMPLE = {
    'a1091059846', 'a1091059896', 'a1091059972', 'a1092274114', 'a1092277332', 'a1092277362',
    'a1110515870', 'a1110714900', 'a1110971552', 'a1110971572', 'a1110971592', 'a1112026902',
    'a1112026958', 'a1121416492', 'a1121416522', 'a1121416524', 'a1121416528', 'a1121416606',
    'a1121416828', 'a1121416856', 'a1122409366', 'a1133809084', 'a1133863632', 'a1143408292',
    'a1177202146', 'a1177202150', 'a1177202246', 'a1226221082', 'a1226221182', 'a1280957602',
    'a1308802306', 'a1412190060', 'a1412190062', 'a1421161796', 'a1488417554', 'a1528280954',
    'a1545642296', 'a1545642298', 'a1545642300', 'a1550924758', 'a1551757692', 'a1552454218',
    'a1554349232', 'a1557486934', 'a1560967108', 'a1564120388', 'a1569188080', 'a1639624224',
    'a1639624228', 'a1654905946', 'a1660937132', 'a1660937234', 'a1660937278', 'a1660937328',
    'a1660937346', 'a1660937438', 'a1660937710', 'a1670215584', 'a1717282358', 'a1717282376',
    'a1726118862', 'a1726118864', 'a1741810810', 'a1748948348', 'a1748948350', 'a1748948366',
    'a1748948368', 'a1748948370', 'a1748948372', 'a1748948376', 'a1748948380', 'a1748948382',
    'a1748948384', 'a1748948388', 'a1748948390', 'a1748948404', 'a1771235680', 'a1771235682',
    'a1821889940', 'a1821889952', 'a1821890012', 'a1821890090', 'a1821890132', 'a1821890160',
    'a1821890224', 'a1821890278', 'a1821890330', 'a1822027548', 'a1822027674', 'a1822027780',
    'a1822027810', 'a1822027836', 'a1822027848', 'a1822027950', 'a1822028154', 'a1822028608',
    'a1822523412', 'a1822523546', 'a1822523554', 'a1822523600', 'a1822523650', 'a1822523746',
    'a1822523840', 'a1822524084', 'a1822524126', 'a1822524258', 'a1822648380', 'a1822648544',
    'a1822648620', 'a1822648638', 'a1822648698', 'a1822648870', 'a1822648910', 'a1822648990',
    'a1822667202', 'a1828854436', 'a1831121020', 'a1831156174', 'a1831156232', 'a1831156302',
    'a1831156480', 'a1831156526', 'a1831156568', 'a1831156642', 'a1831156678', 'a1831156712',
    'a1831156770', 'a1831156860', 'a1831156874', 'a1831156930', 'a1833890908', 'a1833891142',
    'a1833891232', 'a1833891302', 'a1833891476', 'a1834207162', 'a1834207282', 'a1834207310',
    'a1834207410', 'a1834207762', 'a1834207884', 'a1834207974', 'a1834208058', 'a1834229104',
    'a1834229120', 'a1834229146', 'a1834229236', 'a1834250212', 'a1834250214', 'a1834250224',
    'a1834250228', 'a1834250242', 'a1835398528', 'a1835398584', 'a1835398612', 'a1835398664',
    'a1835398776', 'a1835398790', 'a1835398816', 'a1835398872', 'a1835446138', 'a1835446270',
    'a1835484500', 'a1835484664', 'a1837301638', 'a1838303118', 'a1838303192', 'a1838303240',
    'a1838303308', 'a1838303328', 'a1838303468', 'a1838303550', 'a1900282122', 'a1955332806',
    'a1960835746', 'a1977531168', 'a1977557768', 'a1986647198', 'a1986647200', 'a1993080184',
    'a1993080186', 'a1993089956', 'a2034959004', 'a2034959186', 'a2034959242', 'a2068638568',
    'a2276891936', 'a2298121938', 'a2298121966', 'a2349794212', 'a2349795838', 'a2349809072',
    'a2349809126', 'a2374084274', 'a2397614434', 'a2397634806', 'a2397635726', 'a2397640848',
    'a2397640852', 'a2397677256', 'a2397683712', 'a2411099754', 'a2416143540', 'a2457790224',
    'a2457790226', 'a2459075066', 'a2460844822', 'a2460859564', 'a2463877088', 'a2463877090',
    'a2463925852', 'a2535589512', 'a2640910980', 'a2646729572', 'a2646729574', 'a2646729576',
    'a2646729578', 'a2723238998', 'a2725969260', 'a2725969484', 'a2725975932', 'a2727354350',
    'a2732938888', 'a2732938894', 'a2778085152', 'a2792594452', 'a2889575638', 'a2903721290',
    'a2908052322', 'a2908052326', 'a2908053196', 'a2916353704', 'a2925396250', 'a2944288362',
    'a2944291298', 'a2944291990', 'a2944292024', 'a2944294570', 'a2944294600', 'a2944300182',
    'a2944300186', 'a2945103952', 'a2945686708', 'a2945718452', 'a2945721026', 'a2945723822',
    'a2945726442', 'a2947539172', 'a2949171676', 'a2972744024', 'a2978542008', 'a2978542010',
    'a2997345234', 'a2997346676', 'a2998354056', 'a2998354300', 'a2998354334', 'a2998354806',
    'a2998354808', 'a2998355006', 'a2998355052', 'a2998355632', 'a2998355676', 'a2998356204',
    'a2998358016', 'a2998359070', 'a2998359512', 'a2998362646', 'a2998370508', 'a2998386566',
    'a2998394312', 'a2998415380', 'a2998415382', 'a2998415390', 'a3064185306', 'a3064185308',
    'a3068045520', 'a3095976826', 'a3155188762', 'a498608596', 'a721878246', 'a918468864',
    'a987095064', 'a987095066',
}
# fmt: on


def tile(cache, i, j, campus):
    ext = 'png' if campus else 'jpg'
    path = cache / f'tile-{i}-{j}.{ext}'
    channels = 4 if campus else 3
    x = CX + (i - COLS / 2) * TILE * RES
    y = CY + (ROWS / 2 - j) * TILE * RES
    rect = [x, y - TILE * RES, x + TILE * RES, y]
    params = {
        'bbox': ','.join(map(str, rect)),
        'bboxSR': 3857,
        'imageSR': 3857,
        'size': f'{TILE},{TILE}',
        'format': 'jpg',
        'f': 'image',
    }
    if campus:
        params.update(format='png32', transparent='true')
    if not hasattr(local, 'http'):
        local.http = requests.Session()
    for attempt in range(4):
        try:
            if path.is_file():
                data = path.read_bytes()
            else:
                response = local.http.get(CAMPUS if campus else CITY, params=params, timeout=90)
                response.raise_for_status()
                data = response.content
            if not data:
                path.unlink(missing_ok=True)
                raise ValueError(f'Empty aerial tile {i},{j}')
            image = cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_UNCHANGED)
            if image is None or image.shape != (TILE, TILE, channels):
                path.unlink(missing_ok=True)
                raise ValueError(f'Unexpected aerial tile {i},{j}')
            if not path.exists():
                tmp = path.with_suffix('.part')
                tmp.write_bytes(data)
                tmp.replace(path)
            return image
        except (requests.RequestException, ValueError, cv2.error):
            if attempt == 3:
                raise
            time.sleep(2**attempt)


def project(item):
    # Invert scripts/bake.py to Web Mercator; pixels are addressed at centres.
    x, z = np.asarray(item['p'], dtype=np.float64).reshape(-1, 2).T
    u = R * np.deg2rad(x / 85400 - 83.012)
    v = R * np.arcsinh(np.tan(np.deg2rad(39.985 - z / 111100)))
    return np.column_stack(
        [(u - CX) / RES + COLS * TILE / 2 - 0.5, (CY - v) / RES + ROWS * TILE / 2 - 0.5]
    )


class Mosaic:
    """Use one image around each polygon, stitching strips across tile boundaries."""

    def __init__(self, cache, campus=False):
        self.campus = campus
        self.read = lru_cache(maxsize=4)(lambda i, j: tile(cache, i, j, campus))

    def crop(self, x, y, right, bottom):
        if x // TILE == (right - 1) // TILE and y // TILE == (bottom - 1) // TILE:
            roi = self.read(x // TILE, y // TILE)
            return roi[y % TILE : y % TILE + bottom - y, x % TILE : x % TILE + right - x]
        roi = np.empty((bottom - y, right - x, 4 if self.campus else 3), dtype=np.uint8)
        for j in range(y // TILE, (bottom - 1) // TILE + 1):
            y0 = j * TILE
            a, b = max(y, y0), min(bottom, y0 + TILE)
            for i in range(x // TILE, (right - 1) // TILE + 1):
                x0 = i * TILE
                c, d = max(x, x0), min(right, x0 + TILE)
                roi[a - y : b - y, c - x : d - x] = self.read(i, j)[a - y0 : b - y0, c - x0 : d - x0]
        return roi


def sample(mosaic, item, extra=2):
    pixels = project(item)
    x, y = np.floor(pixels.min(axis=0)).astype(int) - extra
    r, b = np.ceil(pixels.max(axis=0)).astype(int) + extra + 1
    if x < 0 or y < 0 or r > COLS * TILE or b > ROWS * TILE:
        return None, None
    # Only this 4×4 section contains nontransparent pixels in the 2026 survey.
    if mosaic.campus and (r > 4 * TILE or b > 4 * TILE):
        return None, None
    rings = np.split(np.rint((pixels - [x, y]) * 16).astype(np.int32), item['holes'])
    mask = np.zeros((b - y, r - x), np.uint8)
    cv2.fillPoly(mask, rings, 1, shift=4)
    roi = mosaic.crop(x, y, r, b)
    if mosaic.campus:
        # Tiny holes between drone images are masked out, never sampled.
        missing = roi[:, :, 3] < 250
        if np.count_nonzero(missing & (mask > 0)) > 0.025 * cv2.countNonZero(mask):
            return None, None
        mask[missing] = 0
        roi = roi[:, :, :3]
    return roi, mask


# A peak in the weighted brightness distribution identifies the main surface
# even on buildings with bright skylights, dark HVAC enclosures or mixed roofs.
LUMA = np.arange(256)
LIGHT_WEIGHT = np.interp(
    LUMA, [0, 45, 70, 95, 120, 155, 208, 255], [0, 0.27, 0.56, 0.8, 0.93, 1.0, 1.04, 0.9]
)
SMOOTH = np.exp(-0.5 * (np.arange(-30, 31) / 11) ** 2)


def estimate(roi, mask):
    # Erode ~1m for houses and ~3m for large buildings. Keep enough of
    # narrow structures to still sample a continuous group of pixels.
    distance = cv2.distanceTransform(mask, cv2.DIST_L2, 5)
    depth = min(np.clip(0.11 * math.sqrt(cv2.countNonZero(mask)), 1.8, 9), distance.max() * 0.58)
    interior = distance > depth
    n = np.count_nonzero(interior)
    if n < 28:
        return None

    gray = cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY)
    lum = gray[interior]
    rgb = roi[interior][:, ::-1].astype(np.int16)
    red, green, blue = rgb.T
    foliage = (
        (green > red + 4) & (green > blue + 8) & (2 * green - red - blue > np.maximum(22, 0.20 * green))
    )
    blue_shadow = (blue > red + 14) & (lum < 82)
    valid = (lum >= 42) & (lum < 254) & ~foliage & ~blue_shadow
    if np.count_nonzero(valid & (lum >= 58)) < max(15, n * 0.16):
        return None

    # Suppress branches, vents, vehicles and hard transitions by lowering
    # the weight of pixels with high local luminance variance.
    level = gray.astype(np.float32)
    variance = np.maximum(0, cv2.blur(level**2, (3, 3)) - cv2.blur(level, (3, 3)) ** 2)[interior]
    confidence = (
        LIGHT_WEIGHT[lum] * np.minimum(distance[interior] / (1 + 2 * depth), 1) / (1 + variance / 196)
    )
    hist = np.bincount(lum[valid], weights=confidence[valid], minlength=256)
    peak = np.convolve(hist, SMOOTH, mode='same').argmax()
    keep = valid & (np.abs(lum.astype(np.int16) - peak) <= 20)
    if np.count_nonzero(keep) < max(21, n * 0.10):
        return None
    value = np.rint(np.median(rgb[keep], axis=0)).astype(int)
    # A tiny outbuilding is easily mistaken for ground. A visible roof must
    # be distinct from at least part of the surrounding ring of pixels.
    if n < 200:
        outer = roi[mask == 0][:, ::-1]
        if len(outer) and np.mean(np.max(abs(outer - value), axis=1) < 18) > 0.68:
            return None
    return '{:02X}{:02X}{:02X}'.format(*value)


def sample_all(buildings, cache):
    cache.mkdir(parents=True, exist_ok=True)
    # Assign the suffix before spatial sorting and before skipping buildings.
    counts = Counter(b['id'] for b in buildings)
    serial = Counter()
    jobs = []
    for b in buildings:
        key = b['id']
        if counts[key] > 1:
            key = f'{key}#{serial[key]}'
            serial[b['id']] += 1
        if key in NO_SAMPLE:
            continue
        x, y = project(b)[0]
        jobs.append(((int(y // TILE), int(x // TILE)), key, b))
    city, campus = Mosaic(cache), Mosaic(cache, True)
    needed = sorted({(j, i) for (j, i), _, _ in jobs if 0 <= i < COLS and 0 <= j < ROWS})

    def prepare(index):
        j, i = index
        if not (cache / f'tile-{i}-{j}.jpg').is_file():
            tile(cache, i, j, False)
        if i < 4 and j < 4 and not (cache / f'tile-{i}-{j}.png').is_file():
            tile(cache, i, j, True)

    with ThreadPoolExecutor(3) as pool:
        list(pool.map(prepare, needed))
    colors = {}
    recent = 0
    for _, key, b in sorted(jobs, key=lambda t: t[0]):
        roi, mask = sample(campus, b)
        if roi is not None and (color := estimate(roi, mask)):
            colors[key] = color
            recent += 1
            continue
        roi, mask = sample(city, b)
        if roi is not None and (color := estimate(roi, mask)):
            colors[key] = color
    print(f'{recent:,} campus (2026), {len(colors) - recent:,} Columbus (2025)')
    return colors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('work', type=Path)
    parser.add_argument('--public', type=Path, default=PUBLIC)
    parser.add_argument('--cache', type=Path, help='Optional cache for reusing both surveys (~260 MB).')
    args = parser.parse_args()
    cv2.setNumThreads(1)
    with gzip.open(args.public / 'city.bin') as stream:
        buildings = json.load(stream)['buildings']
    args.work.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=args.work, prefix='roofcolor-') as cache:
        colors = sample_all(buildings, args.cache or Path(cache))
    print(f'{len(colors):,}/{len(buildings):,} measured roofs')
    path = args.work / 'roofcolor.json'
    tmp = path.with_suffix('.part')
    tmp.write_text(json.dumps(colors, sort_keys=True, separators=(',', ':')))
    tmp.replace(path)


if __name__ == '__main__':
    main()
