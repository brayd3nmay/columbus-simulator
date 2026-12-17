"""Measure tree crowns in the same metre grid as the simulator.

    uv run scripts/canopy.py work

Reads public/{city,elevation}.bin and reuses the USGS EPT cache from
roof_profile.py in work/laser. Writes work/canopy.json, an ordered list of
[x, z, height] triples in metres. The first group has public trunk surveys
as well as foliage evidence. The rest are estimated crown centres. The
city bake still checks these candidates against entrances and site details.

Sources:
USGS 3DEP Ohio Statewide Phase 3, OH_StatewideP3_5_B21 (flown 2022)
Franklin County and State of Ohio public-domain summer 2025 infrared imagery
The Ohio State University Facilities Information and Technology Services
City of Columbus Recreation and Parks Department, Urban Forestry

The surveys have different dates and resolutions. The positions are estimates
for landscape rendering. No inventory records or images ship with the app.
"""

# /// script
# requires-python = ">=3.11"
# dependencies = [
#   "laspy>=2.5", "lazrs>=0.6", "mapbox-earcut>=1", "numpy>=2",
#   "opencv-python-headless>=4.9", "requests>=2.31", "shapely>=2", "scipy>=1.11"
# ]
# ///

import argparse
import gzip
import json
import math
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from itertools import islice
from pathlib import Path

import cv2
import laspy
import numpy as np
import requests
from roof_profile import EARTH, PUBLIC, X, Z, fetch, nodes
from scipy.spatial import cKDTree

OSU = 'https://gissvc.osu.edu/arcgis/rest/services/Apps/Campusmap_Decorative/MapServer/1'
CITY = 'https://gis.columbus.gov/arcgis/rest/services/Schemas/RecreationParks/MapServer/1'
CIR = (
    'https://tiles.arcgis.com/tiles/7r2Wl09a1Apy459r/arcgis/rest/services/'
    '2025_Leaf_On_Imagery_CIR_Tile_Package/MapServer'
)
ZOOM = 17  # ~0.91 ground metres per pixel here
WEB = threading.local()


def read(url, decode, params=None):
    if not hasattr(WEB, 'http'):
        WEB.http = requests.Session()
    for attempt in range(4):
        try:
            response = WEB.http.get(url, params=params, timeout=45)
            response.raise_for_status()
            return decode(response.content)
        except (requests.RequestException, ValueError, cv2.error):
            if attempt == 3:
                raise
            time.sleep(2**attempt)


def inventory(campus):
    """Query only tree locations, trunk diameters and fields identifying obsolete sites."""
    service = OSU if campus else CITY
    fields = 'DBH,Cond,Species_com' if campus else 'DIAM_BREAST_HEIGHT,CONDITION1,SP_CODE,RETIRED,STATUS'

    def decode(payload):
        data = json.loads(payload)
        if 'error' in data:
            raise ValueError(data['error'])
        return data

    def query(**options):
        bounds = [-83.012 - X / 85400, 39.985 - Z / 111100, -83.012 + X / 85400, 39.985 + Z / 111100]
        params = dict(
            f='json',
            geometry=','.join(map(str, bounds)),
            geometryType='esriGeometryEnvelope',
            inSR=4326,
            outSR=4326,
            **options,
        )
        return read(service + '/query', decode, params)

    # The campus endpoint can return unsorted pages even with orderByFields.
    # Query disjoint ranges from the complete ID list to avoid skipped blocks.
    ids = sorted(set(query(where='1=1', returnIdsOnly='true')['objectIds']))
    seen, rows = set(), {}
    for start in range(0, len(ids), 1750):
        chunk = ids[start : start + 1750]
        data = query(
            where=f'OBJECTID>={chunk[0]} AND OBJECTID<={chunk[-1]}',
            outFields='OBJECTID,' + fields,
            returnGeometry='true',
        )
        for row in data['features']:
            obj = row['attributes']
            seen.add(obj['OBJECTID'])
            if campus:
                if obj['Cond'] == 'Dead' or not obj['Species_com']:
                    continue
                diameter = obj['DBH']
            else:
                if obj['RETIRED'] or obj['CONDITION1'] == 0 or obj['STATUS'] == 3:
                    continue
                if obj['SP_CODE'] in ('VSS', 'VSL', 'VSM', 'STUMP', '2TE', '2TB', None):
                    continue
                diameter = obj['DIAM_BREAST_HEIGHT']
            point = row.get('geometry')
            if point:
                x = round((point['x'] + 83.012) * 85400, 2) + X - 0.5
                z = round((39.985 - point['y']) * 111100, 2) + Z - 0.5
                if 0 <= x < 2 * X - 1 and 0 <= z < 2 * Z - 1:
                    rows[obj['OBJECTID']] = (x, z, diameter or 0)
    if set(ids) - seen or not rows:
        raise ValueError(f'Incomplete tree inventory from {service}')
    return np.asarray([rows[i] for i in sorted(rows)])


def tile(index):
    x, z = index

    def decode(data):
        image = cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_COLOR)
        if image is None or image.shape != (256, 256, 3):
            raise ValueError(f'Unexpected infrared tile {index}')
        # The red display channel is near-infrared, green is visible red.
        return image[:, :, 2:0:-1]

    return x, z, read(f'{CIR}/tile/{ZOOM}/{z}/{x}', decode)


def infrared(workers):
    """Sample public summer imagery at the centres of our one-metre cells."""
    origin = EARTH * math.pi
    step = 2 * origin / (256 * 2**ZOOM)
    lon = np.radians((np.arange(-X, X) + 0.5) / 85400 - 83.012)
    lat = np.radians(39.985 - (np.arange(-Z, Z) + 0.5) / 111100)
    x = (EARTH * lon + origin) / step
    z = (origin - EARTH * np.arcsinh(np.tan(lat))) / step
    left, top = int(x.min() / 256), int(z.min() / 256)
    right, bottom = int(x.max() / 256) + 1, int(z.max() / 256) + 1
    mosaic = np.empty(((bottom - top) * 256, (right - left) * 256, 2), np.uint8)
    jobs = [(u, v) for v in range(top, bottom) for u in range(left, right)]
    with ThreadPoolExecutor(workers) as pool:
        for u, v, image in pool.map(tile, jobs):
            i, j = (u - left) * 256, (v - top) * 256
            mosaic[j : j + 256, i : i + 256] = image
    u, v = np.floor(x - 256 * left).astype(int), np.floor(z - 256 * top).astype(int)
    return mosaic[v[:, None], u]


def point_returns(path):
    """Separate returns where the laser kept going through a porous surface."""
    las = laspy.read(path, laz_backend=laspy.LazBackend.Lazrs)
    obj = np.asarray(las.classification) == 1
    x, y, h = (np.asarray(values)[obj] for values in (las.x, las.y, las.z))
    u = (np.degrees(x / EARTH) + 83.012) * 85400 + X
    v = (39.985 - np.degrees(np.arctan(np.sinh(y / EARTH)))) * 111100 + Z
    valid = (u >= 0) & (v >= 0) & (u < 2 * X) & (v < 2 * Z) & (h > 190) & (h < 450)
    idx = v[valid].astype(np.int32) * (2 * X) + u[valid].astype(np.int32)
    height = np.rint(h[valid] * 100).astype(np.uint16)
    penetrating = (np.asarray(las.return_number)[obj] < np.asarray(las.number_of_returns)[obj])[valid]
    return idx, height, penetrating


def layers(work, workers):
    """Unlike the roof raster, foliage detection needs the non-final pulses."""
    source = work / 'laser' / 'ept'
    keys = nodes(source)
    data = np.zeros((4, 2 * Z * 2 * X), np.uint16)
    top, through, low, split = data
    low.fill(65535)

    def load(key):
        return point_returns(fetch(f'ept-data/{key}.laz', source))

    with ThreadPoolExecutor(workers) as pool:
        stream = iter(keys)
        for i in range(0, len(keys), 100):
            for idx, height, penetrating in pool.map(load, islice(stream, 100)):
                np.maximum.at(top, idx, height)
                np.minimum.at(low, idx, height)
                np.maximum.at(through, idx[penetrating], height[penetrating])
                np.add.at(split, idx[penetrating], 1)
            if i % 1000 == 0:
                print(f'Measured {min(i + 100, len(keys)):,}/{len(keys):,} LiDAR nodes', flush=True)
    return data.reshape(4, 2 * Z, 2 * X)


def masks(public):
    """Match ground elevation, footprints, roads and footpaths to the city bake."""
    with gzip.open(public / 'elevation.bin') as fp:
        encoded = np.frombuffer(fp.read(), dtype='<u2').reshape(Z + 1, X + 1)
    grid = np.cumsum(encoded, axis=1, dtype=np.uint16).astype(np.float32) * 0.01 + 210
    transform = np.array([[0.5, 0, 0.25], [0, 0.5, 0.25]])
    grade = cv2.warpAffine(grid, transform, (2 * X, 2 * Z), flags=cv2.WARP_INVERSE_MAP | cv2.INTER_LINEAR)
    with gzip.open(public / 'city.bin') as fp:
        city = json.load(fp)
    obstacle = np.zeros((2 * Z, 2 * X), np.uint8)
    for feature in city['water'] + city['buildings']:
        pts = np.rint(np.asarray(feature['p']).reshape(-1, 2) + [X - 0.5, Z - 0.5]).astype(np.int32)
        cv2.fillPoly(obstacle, np.split(pts, feature['holes']), 1)
    street = np.zeros_like(obstacle)
    for group, margin in [('roads', 2), ('paths', 1)]:
        for road in city[group]:
            pts = np.rint(np.asarray(road['p']).reshape(-1, 2) + [X, Z]).astype(np.int32)
            cv2.polylines(street, [pts], False, 1, round(road['w'] + margin))
    return grade, obstacle, street


def crowns(data, grade, obstacle, photo):
    """Find maxima of the permeable canopy, excluding roofs, water and undergrowth."""
    top, through, low, split = data
    height = through.astype(np.float32) * 0.01 - grade
    height[(height < 2.15) | (height > 37) | (obstacle > 0)] = 0
    rough = (top > low) & ((top - low) > 95)
    signal = (height > 0) & (rough | (split >= 2))
    height[~signal] = 0
    nir = photo[:, :, 0].astype(np.int16)
    red = photo[:, :, 1].astype(np.int16)
    foliage = ((nir - red) > 0.145 * (nir + red)) & (nir > 58)
    # A little smoothing connects leaf-off branches without joining tree rows.
    smooth = cv2.GaussianBlur(height, (7, 7), 1.1)
    peaks = cv2.dilate(smooth, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    z, x = np.nonzero((smooth == peaks) & (smooth > 1.95) & (obstacle == 0))
    return height, foliage, np.column_stack((x, z, np.zeros(len(x))))


def measure(points, height, foliage, data, photo, known=False):
    """Check a 7 m patch around each surveyed trunk or candidate airborne crown."""
    out = []
    dx, dz = np.mgrid[-3:4, -3:4].reshape(2, -1)
    distance = dx * dx + dz * dz
    for start in range(0, len(points), 10000):
        part = points[start : start + 10000]
        x, z = np.rint(part[:, :2]).astype(int).T
        xx = np.clip(x[:, None] + dx, 0, 2 * X - 1)
        zz = np.clip(z[:, None] + dz, 0, 2 * Z - 1)
        level = height[zz, xx]
        count = data[3, zz, xx]
        rough = data[0, zz, xx].astype(np.int32) - data[2, zz, xx]

        # Three nearby upper returns give the crown height. Require several
        # surrounding pixels at a comparable level to exclude isolated noise.
        rank = np.partition(level[:, distance <= 8], -3, axis=1)
        h = rank[:, -3:].mean(axis=1)
        crown = (level >= h[:, None] * 0.58) & (level > 2)
        inside = crown[:, distance <= 5].sum(1)
        solid = crown.sum(1)
        hits = (np.minimum(count, 12) * crown).sum(1)
        texture = ((rough > 170) & crown).sum(1)
        # Fences and cables can also split a pulse, but their returns tend to
        # have much less vertical variation than a branching crown.
        mean = (level * crown).sum(1) / np.maximum(1, solid)
        spread = np.sqrt((((level - mean[:, None]) ** 2) * crown).sum(1) / np.maximum(1, solid))

        # Check for foliage in the newer summer image. Uniform grass and red
        # synthetic courts can look similar in individual infrared pixels.
        leaf = foliage[zz, xx][:, distance <= 9].sum(1)
        nir = photo[zz, xx, 0]
        red = photo[zz, xx, 1].astype(np.float32)
        variation = nir.std(axis=1)
        strength = (nir - red) / (nir + red + 1)
        center = (strength[:, distance <= 5] > 0.224).sum(1)
        cover = (strength > 0.225).sum(1)
        if known:
            valid = (h >= 2.7) & (inside >= 2) & (solid >= 4) & (hits > 9) & (leaf >= 4) & (texture >= 2)
            valid &= (spread > 0.12) & (cover >= 3)
        else:
            valid = (h >= 3.5) & (inside >= 6) & (solid >= 10) & (hits >= 32) & (leaf >= 11) & (texture >= 5)
            valid &= (spread > np.clip(0.05 * h, 0.27, 0.57)) & (center >= 6) & (cover >= 13)
            valid &= (variation >= 12) | ((center >= 12) & (variation > 9))
            valid &= (h <= 8) | ((inside >= 10) & (solid >= 19) & (hits >= 70))
            valid &= (h <= 15) | ((solid >= 28) & (hits >= 130) & (cover >= 24))
        score = (
            np.minimum(1, solid / 38)
            + np.minimum(1, leaf / 22)
            + np.minimum(1, hits / 190)
            + np.minimum(1, variation / 38)
        )
        out.append(np.column_stack((part, h, score))[valid])
    return np.vstack(out)


def align(points, street, obstacle, foliage):
    """Fit overhanging crowns to the nearest clear cell with leaf cover."""
    pos = np.round(points[:, :2] + 0.5, 1)
    centers = np.rint(pos).astype(int)
    blocked = (street > 0) | (cv2.dilate(obstacle, np.ones((3, 3), np.uint8)) > 0)
    blocked[[0, -1], :] = True
    blocked[:, [0, -1]] = True
    x, z = np.clip(centers, [0, 0], [2 * X - 1, 2 * Z - 1]).T
    selected = np.nonzero(blocked[z, x])[0]
    shift = np.zeros(len(pos))
    dx, dz = np.mgrid[-2:3, -2:3].reshape(2, -1)
    px = np.clip(x[selected, None] + dx, 0, 2 * X - 1)
    pz = np.clip(z[selected, None] + dz, 0, 2 * Z - 1)
    distance = np.hypot(px - pos[selected, 0:1], pz - pos[selected, 1:])
    leaves = cv2.blur(foliage.astype(np.float32), (5, 5))[pz, px]
    valid = (distance < 2.45) & (~blocked[pz, px]) & (leaves > 0.18)
    costs = np.where(valid, distance - leaves * 0.95, np.inf)
    j = np.argmin(costs, axis=1)
    i = np.arange(len(j))
    shift[selected] = np.where(valid[i, j], distance[i, j], np.inf)
    pos[selected, 0] = px[i, j]
    pos[selected, 1] = pz[i, j]
    points[:, :2] = pos - [X, Z]
    return shift


def merge(peaks, records, foliage, street, obstacle):
    """Prefer confirmed trunks and use independent crowns elsewhere."""
    # Avoid assigning a mature neighbouring crown to a newly planted tree.
    diameter = records[:, 2]
    credible = (diameter <= 0) | (records[:, 3] <= np.minimum(36, 7.5 + diameter * 1.7))
    records = records[credible & (records[:, 4] >= 1.15)]
    distance, index = cKDTree(peaks[:, :2]).query(records[:, :2])
    top = peaks[index, 3]
    match = distance < np.clip(0.22 * top, 1.75, 4.3)
    match &= np.abs(records[:, 3] - top) < np.maximum(2.0, top * 0.36)
    h = np.where(match, np.maximum(records[:, 3], top), records[:, 3])
    surveyed = np.column_stack((records[:, :2], h, records[:, 4], np.ones(len(records))))
    detected = np.column_stack((peaks[:, :2], peaks[:, 3], peaks[:, 4], np.zeros(len(peaks))))
    points = np.vstack((surveyed, detected))
    shift = align(points, street, obstacle, foliage)
    priority = points[:, 4] * 20 + points[:, 3] + 0.12 * points[:, 2] - 0.35 * shift
    order = np.argsort(-priority, kind='stable')
    points = points[order[np.isfinite(shift[order])]]

    # One crown can have several local maxima. Suppress competing estimates
    # beneath larger crowns while allowing closely spaced surveyed street rows.
    pairs = cKDTree(points[:, :2]).query_pairs(16, output_type='ndarray')
    a, b = pairs.T
    distance = np.linalg.norm(points[a, :2] - points[b, :2], axis=1)
    size = np.maximum(points[a, 2], points[b, 2])
    both = np.minimum(points[a, 4], points[b, 4]) > 0
    minimum = np.where(both, np.maximum(2.5, size * 0.235), np.maximum(3.3, size * 0.355 + 1.0))
    conflicts = pairs[distance < minimum]
    remove = np.zeros(len(points), bool)
    for i, j in conflicts[np.argsort(conflicts[:, 0])]:
        if not remove[i]:
            remove[j] = True
    result = points[~remove]
    matched = int(result[:, 4].sum())
    print(f'{matched:,} surveyed trunks and {len(result) - matched:,} additional LiDAR crowns')
    return result[:, :3].round(1)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('work', type=Path)
    parser.add_argument('--workers', type=int, default=6)
    parser.add_argument('--public', type=Path, default=PUBLIC)
    args = parser.parse_args()
    cv2.setNumThreads(1)
    with ThreadPoolExecutor(3) as pool:
        sources = [pool.submit(inventory, campus) for campus in (True, False)]
        photo = pool.submit(infrared, min(5, args.workers))
        data = layers(args.work, args.workers)
        sites = np.vstack([future.result() for future in sources])
        image = photo.result()
    grade, obstacle, street = masks(args.public)
    height, foliage, seeds = crowns(data, grade, obstacle, image)
    peaks = measure(seeds, height, foliage, data, image)
    records = measure(sites, height, foliage, data, image, known=True)
    candidates = merge(peaks, records, foliage, street, obstacle)
    output = args.work / 'canopy.json'
    temp = output.with_suffix('.part')
    temp.write_text(json.dumps(candidates.tolist(), separators=(',', ':'), allow_nan=False))
    temp.replace(output)
    print(f'{len(candidates):,} candidate trees saved to {output}')


if __name__ == '__main__':
    main()
