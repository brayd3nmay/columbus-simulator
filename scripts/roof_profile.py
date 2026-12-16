"""Fit roof heights and shapes to the simulator's building footprints.

    uv run scripts/roof_profile.py work

Reads public/city.bin and public/elevation.bin. Caches USGS EPT nodes and the
half-metre surface under work/laser, writes work/profiles.json. No raw point
clouds or network requests are needed in the browser. Allow ~5 GB for cache.

Each output entry is keyed by OSM id (id#0, id#1 in city order for parts).
e and h are eave and peak metres above the virtual foundation. a is the
ridge heading in radians from +x towards +z. t is the ridge location as a
fraction of the perpendicular span, r the hip end run in multiples of that
span (both default to 0.5). Step tiers use city.bin's 2D footprint convention.
For irregular roofs, p is xyz triples, i and w are roof and fascia indices.
No entry means missing, unreliable or contradictory survey evidence.

Source: USGS 3DEP, Ohio Statewide Phase 3, OH_StatewideP3_5_B21 (flown 2022).
https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/metadata/OH_Statewide_Phase3_2021_B21/OH_StatewideP3_5_B21/reports/lidar_mapping_report/OH_StatewideP3_5_B21_Lidar_Mapping_Report_WU300168.pdf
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
from collections import Counter
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from itertools import islice
from pathlib import Path

import cv2
import laspy
import mapbox_earcut
import numpy as np
import requests
import shapely
from scipy.spatial import Delaunay, QhullError, cKDTree
from shapely import contains_xy
from shapely.geometry import Polygon, box

PUBLIC = Path(__file__).resolve().parents[1] / 'public'
SOURCE = 'https://usgs-lidar-public.s3.amazonaws.com/OH_StatewideP3_5_B21/'
DEPTH = 11
X, Z, SCALE = 3072, 4096, 2
EARTH = 6378137
local = threading.local()


def fetch(path, cache):
    """Atomically populate a shared on-disk cache, retrying transient failures."""
    file = cache / path
    if not file.exists():
        file.parent.mkdir(parents=True, exist_ok=True)
        if not hasattr(local, 'http'):
            local.http = requests.Session()
        for attempt in range(4):
            try:
                response = local.http.get(SOURCE + path, timeout=30)
                response.raise_for_status()
                if path.endswith('.laz') and not response.content.startswith(b'LASF'):
                    raise ValueError(f'Invalid LiDAR tile: {path}')
                temp = file.with_suffix('.part')
                temp.write_bytes(response.content)
                temp.replace(file)
                break
            except (requests.RequestException, ValueError):
                if attempt == 3:
                    raise
                time.sleep(2**attempt)
    return file


def project(x, z):
    # Web Mercator in the public EPT. Invert the same local grid as bake.py.
    lon = math.radians(x / 85400 - 83.012)
    lat = math.radians(39.985 - z / 111100)
    return EARTH * lon, EARTH * math.asinh(math.tan(lat))


def nodes(cache):
    """Select all octree ancestors too. Every level contributes unique points."""
    meta = json.loads(fetch('ept.json', cache).read_bytes())
    assert str(meta['srs']['horizontal']) == '3857'
    x, y, z, right, _, _ = meta['bounds']
    left, bottom = project(-X, Z)
    east, top = project(X, -Z)

    def include(key):
        level, i, j, k = map(int, key.split('-'))
        s = (right - x) / (1 << level)
        return (
            level <= DEPTH
            and x + i * s < east
            and x + (i + 1) * s > left
            and y + j * s < top
            and y + (j + 1) * s > bottom
            and z + k * s < 450
            and z + (k + 1) * s > 190
        )

    def hierarchy(key):
        return json.loads(fetch(f'ept-hierarchy/{key}.json', cache).read_bytes())

    queue, index = ['0-0-0-0'], {}
    with ThreadPoolExecutor(6) as pool:
        while queue:
            for tree in pool.map(hierarchy, queue):
                index.update((k, v) for k, v in tree.items() if include(k))
            queue = [k for k, v in index.items() if v == -1]

    print(f'{len(index):,} EPT nodes, {sum(index.values()):,} points', flush=True)
    return sorted(index, key=lambda key: tuple(map(int, key.split('-'))))


def points(path):
    """Discard noise, water, bridge classes and non-final canopy returns."""
    las = laspy.read(path, laz_backend=laspy.LazBackend.Lazrs)
    x, y, h = (np.asarray(v) for v in (las.x, las.y, las.z))
    classes = np.asarray(las.classification)
    keep = ((classes == 1) | (classes == 2)) & (h > 190) & (h < 450)
    keep &= np.asarray(las.return_number) == np.asarray(las.number_of_returns)
    u = ((np.degrees(x[keep] / EARTH) + 83.012) * 85400 + X) * SCALE
    v = ((39.985 - np.degrees(np.arctan(np.sinh(y[keep] / EARTH)))) * 111100 + Z) * SCALE
    valid = (u >= 0) & (u < 2 * X * SCALE) & (v >= 0) & (v < 2 * Z * SCALE)
    idx = v[valid].astype(np.int32) * (2 * X * SCALE) + u[valid].astype(np.int32)
    height = np.rint(h[keep][valid] * 100).astype(np.uint16)
    ground = classes[keep][valid] == 2
    return idx, height, ground


def build_surface(cache, workers):
    """Cache minimum, maximum object and classified ground heights in cm NAVD88."""
    file = cache / f'surface-{DEPTH}-{SCALE}.npy'
    if file.exists():
        return file
    source = cache / 'ept'
    keys = nodes(source)
    with ThreadPoolExecutor(8) as pool:
        fetches = pool.map(lambda k: fetch(f'ept-data/{k}.laz', source), keys)
        paths = []
        for path in fetches:
            paths.append(path)
            if len(paths) % 1000 == 0:
                print(f'Cached {len(paths):,}/{len(keys):,}', flush=True)
    temp = file.with_suffix('.part')
    raster = np.lib.format.open_memmap(
        temp, mode='w+', dtype=np.uint16, shape=(3, 2 * Z * SCALE, 2 * X * SCALE)
    )
    low, high, terrain = raster.reshape(3, -1)
    low.fill(65535)
    with ThreadPoolExecutor(workers) as pool:
        stream = iter(paths)
        # Bound the number of in-flight decompressions on all Python versions.
        for i in range(0, len(paths), 100):
            for idx, height, ground in pool.map(points, islice(stream, 100)):
                cells, objects = idx[~ground], height[~ground]
                np.minimum.at(low, cells, objects)
                np.maximum.at(high, cells, objects)
                np.maximum.at(terrain, idx[ground], height[ground])
            if i % 1000 == 0:
                print(f'Rasterized {min(i + 100, len(paths)):,}/{len(keys):,}', flush=True)
    raster.flush()
    del low, high, terrain, raster
    temp.replace(file)
    return file


def initialize(raster, elevation):
    global surface, dem
    cv2.setNumThreads(1)
    surface = np.load(raster, mmap_mode='r')
    with gzip.open(elevation) as stream:
        encoded = np.frombuffer(stream.read(), dtype='<u2').reshape(Z + 1, X + 1)
    dem = np.cumsum(encoded, axis=1, dtype=np.uint16).astype(np.float32) * 0.01 + 210


def foundation(ring):
    """Match setFoundations, even where one wall is uphill of another."""
    x, z = ring.T
    u, v = np.clip((x + X) / 2, 0, X), np.clip((z + Z) / 2, 0, Z)
    i, j = np.minimum(u.astype(int), X - 1), np.minimum(v.astype(int), Z - 1)
    a, b, c, d = dem[j, i], dem[j, i + 1], dem[j + 1, i], dem[j + 1, i + 1]
    return float((a + (u - i) * (b - a) + (v - j) * (c - a + (u - i) * (d - c - b + a))).mean())


def frame(ring):
    """Length-weighted mean compass orientation of the principal walls mod 90°."""
    dx, dz = (np.roll(ring, -1, axis=0) - ring).T
    angle = np.angle((((dx + 1j * dz) ** 4) / np.maximum(0.01, dx**2 + dz**2)).sum()) / 4
    c, s = math.cos(angle), math.sin(angle)
    return float(angle), np.array([[c, -s], [s, c]])


def samples(rings, base):
    """Footprint interior cells supported by several neighbouring final returns."""
    ring = rings[0]
    x, z = np.maximum(0, np.floor((ring.min(0) + [X, Z]) * SCALE).astype(int) - 9)
    right, bottom = np.minimum(
        [2 * X * SCALE, 2 * Z * SCALE], np.ceil((ring.max(0) + [X, Z]) * SCALE).astype(int) + 9
    )
    if right <= x or bottom <= z:
        return None
    origin = np.array([x + 0.5, z + 0.5]) / SCALE - [X, Z]
    low, high, ground = surface[:, z:bottom, x:right]
    poly = [np.rint((r - origin) * SCALE * 16).astype(np.int32) for r in rings]
    outline = np.zeros(low.shape, np.uint8)
    cv2.fillPoly(outline, poly, 1, shift=4)
    # Stay off the facade and nearby street trees. Do not erode a tiny garage away.
    mask = cv2.erode(outline, None, iterations=2 if outline.sum() > 1200 else 1) > 0
    area = int(mask.sum())
    if area < 16:
        return None
    # A plausible height above the local 2025 bare-earth surface, limited spread
    # inside each 0.5 m cell and several neighbours at roof-like gradients.
    y = (low.astype(np.float32) + high) * 0.005 - base
    valid = (high != 0) & (y > 1.65) & (y < 225) & ((high - low) < 90)
    y[~valid] = -999
    friends = np.zeros_like(outline)
    flat = np.zeros_like(outline)
    for dv, du in ((1, 0), (0, 1), (1, 1), (1, -1)):
        left = np.s_[: -dv or None, max(-du, 0) : -max(du, 0) or None]
        neighbor = np.s_[dv:, max(du, 0) : -max(-du, 0) or None]
        diff = np.abs(y[left] - y[neighbor])
        close = diff < (0.85 if dv and du else 0.65)
        friends[left] += close
        friends[neighbor] += close
        level = diff < 0.17
        flat[left] += level
        flat[neighbor] += level
    # Older footprints occasionally sit a couple of metres off the roof. Match
    # their silhouette to dense returns, penalizing both displacement and ground.
    # This moves only the sampling mask. Streets, walls and collisions stay put.
    offset = np.zeros(2)
    support = valid & (friends >= 2)
    if 30 <= area <= 5500 and x and z and right < 2 * X * SCALE and bottom < 2 * Z * SCALE:
        window = 6
        template = outline[window:-window, window:-window].astype(np.float32)
        evidence = support.astype(np.float32) - 0.65 * (ground > 0).astype(np.float32)
        scores = cv2.matchTemplate(evidence, template, cv2.TM_CCORR) / max(1, template.sum())
        if scores[window, window] > 0.04:
            t = (np.arange(-window, window + 1) / SCALE) ** 2
            scores -= 0.012 * (t[:, None] + t)
            dz, dx = np.unravel_index(scores.argmax(), scores.shape)
            if scores[dz, dx] > scores[window, window] + 0.048:
                dz, dx = dz - window, dx - window
                mask = np.roll(mask, (dz, dx), axis=(0, 1))
                offset = np.array([dx, dz]) / SCALE
    usable = support & mask
    n = int(usable.sum())
    seen = ((high > 0) | (ground > 0)) & mask
    coverage = n / max(1, int(seen.sum()))
    if n < 12 or n < 0.12 * area or coverage < 0.42:
        return None
    # A mismatch here is usually a bridge, river or major site change. A single
    # steep driveway or retaining wall must not override the foundation datum.
    outside = ground[(ground != 0) & (outline == 0)]
    if len(outside) > 20 and abs(np.median(outside) * 0.01 - base) > 4.5:
        return None
    z, x = np.nonzero(usable)
    points = np.column_stack((x, z)) / SCALE + origin - offset
    horizontal = usable & (flat >= 2) & (flat >= 0.67 * friends)
    return points, y[usable].astype(float), horizontal[usable], coverage


def pitched(pos, y, size, angle):
    """Robustly fit both ridge directions and competing gable, hip and shed planes."""
    if len(y) > 1000:
        pick = np.linspace(0, len(y) - 1, 1000).astype(int)
        pos, y = pos[pick], y[pick]
    span = np.ptp(pos, axis=0)
    if np.any(span < size * 0.50) or min(size) < 2:
        return None
    designs, params = [], []
    for k in range(2):
        u, v = (pos / size).T
        length, width = size
        if k:
            u, v = v, 1 - u
            length, width = width, length
        a = angle + k * math.pi / 2
        designs.append(v)
        params.append(('shed', a, 0.5, 0.0, width))
        for t in (0.5, 0.43, 0.57, 0.36, 0.64):
            gable = np.minimum(v / t, (1 - v) / (1 - t))
            designs.append(gable)
            params.append(('gable', a, t, 0.0, width))
            for r in (0.5, 0.32):
                if t in (0.36, 0.64) or r * width > length * 0.505:
                    continue
                designs.append(np.minimum(gable, np.minimum(u, 1 - u) * (length / (r * width))))
                params.append(('hip', a, t, r, width))
    # Solve all candidate two-parameter regressions in one pass. Downweight
    # chimneys, dormers and vegetation, then refit the dominant roof surfaces.
    design = np.clip(np.array(designs), 0, 1)
    weights = np.ones_like(design)
    for tolerance in (1.2, 0.66, 0.43):
        w = weights / np.maximum(1, weights.sum(axis=1, keepdims=True))
        means = (w * design).sum(axis=1)
        mean_y = (w * y).sum(axis=1)
        slope = ((w * design * y).sum(axis=1) - means * mean_y) / np.maximum(
            0.001, (w * design**2).sum(axis=1) - means**2
        )
        eave = mean_y - means * slope
        error = np.abs(y - (eave[:, None] + design * slope[:, None]))
        weights = 1 / (1 + (error / tolerance) ** 2)
    scores = (1 / (1 + (error / 0.42) ** 2)).mean(1)
    flat_score = (1 / (1 + ((y - np.median(y)) / 0.42) ** 2)).mean()
    best = None
    minimum = max(0.45, flat_score + 0.09)
    for i, (kind, a, t, r, width) in enumerate(params):
        score = scores[i] - 0.14 * abs(0.5 - t) - (0.018 if r else 0) - (0.075 if kind == 'shed' else 0)
        if score < minimum:
            continue
        e, rise = eave[i], slope[i]
        if kind == 'shed' and rise < 0:
            e, rise, a = e + rise, -rise, a + math.pi
        pitch = rise / width * (1 if kind == 'shed' else 2)
        if e < 1.85 or rise < 0.46 or pitch < 0.065 or pitch > 1.6:
            continue
        good = error[i] < 0.54
        # Require both near-eave and near-ridge support.
        if kind == 'shed' and (pitch > 0.51 or good.mean() < 0.70 or np.ptp(design[i, good]) < 0.67):
            continue
        if good.mean() < 0.59 or np.ptp(design[i, good]) < 0.53:
            continue
        if (design[i, good] > 0.78).sum() < 3:
            continue
        best = {'f': kind, 'e': round(float(e), 1), 'h': round(float(e + rise), 1), 'a': round(a, 5)}
        if t != 0.5:
            best['t'] = t
        if r and r != 0.5:
            best['r'] = r
        minimum = score
    return best


def shelves(y, flat):
    """Find distinct horizontal decks, suppressing small rooftop equipment."""
    level = y[flat]
    n = len(y)
    if len(level) < max(10, 0.22 * n):
        return []
    bins = np.bincount(np.rint(level * 5).astype(int))
    areas = np.convolve(bins, [1, 2, 3, 2, 1], mode='same')
    modes = []
    for _ in range(12):
        peak = int(areas.argmax())
        if areas[peak] < min(0.048 * n, 100):
            break
        areas[max(0, peak - 6) : peak + 7] = 0
        group = level[np.abs(level - peak / 5) <= 0.55]
        if len(group) < max(10, min(0.028 * n, 90)):
            continue
        h = float(np.median(group))
        support = int((np.abs(y - h) < 0.72).sum())
        if support > min(0.04 * n, 110):
            modes.append((h, support))
    if sum(c for _, c in modes) < 0.50 * n:
        return []
    primary, major = max(modes, key=lambda p: p[1])
    # Nearby modes on sloping garage decks represent one working surface.
    # Keep the strongest height in each cluster before choosing a plinth.
    levels = []
    for h, c in sorted(modes, key=lambda pair: -pair[1]):
        if any(abs(h - v) < 1.28 for v in levels):
            continue
        if c == major or c >= max(88, 0.075 * n) or (h > primary + 4 and c >= max(76, 0.012 * n)):
            levels.append(h)
    # A steep or sloping tower crown can rise above the last flat deck.
    # Only include a distinct large, raised group with coherent heights.
    for _ in range(2):
        high = y[y > max(levels) + 5]
        if len(high) < max(100, 0.04 * n):
            break
        lo, mid, hi = np.quantile(high, [0.12, 0.62, 0.9])
        if hi - lo > max(7, 0.10 * mid):
            break
        levels.append(float(mid))
    return sorted(levels)


def polygon_data(polygon, h):
    rings = [np.round(np.array(r.coords)[:-1], 2) for r in (polygon.exterior, *polygon.interiors)]
    ends = np.cumsum([len(r) for r in rings], dtype=np.uint32)
    points = np.concatenate(rings)
    indices = mapbox_earcut.triangulate_float64(points, ends)
    tier = {'h': round(h, 1), 'p': points.ravel().tolist(), 'i': indices.tolist()}
    if len(ends) > 1:
        tier['holes'] = ends[:-1].tolist()
    return tier


def trace(contour):
    """Regularize a stepped roof outline, retaining genuinely oblique walls."""
    x, z, w, d = cv2.boundingRect(contour)
    area = cv2.contourArea(contour)
    if area > 0.845 * (w - 1) * (d - 1):
        corners = np.array([[x, z], [x + w - 1, z], [x + w - 1, z + d - 1], [x, z + d - 1]])
    else:
        rect = cv2.minAreaRect(contour)
        if area > 0.89 * rect[1][0] * rect[1][1]:
            corners = cv2.boxPoints(rect)
        else:
            tolerance = min(3.25, max(1.8, 0.04 * math.sqrt(area)))
            corners = cv2.approxPolyDP(contour, tolerance, True).reshape(-1, 2).astype(float)
            for dim in (0, 1):
                direction = np.abs(np.roll(corners, -1, axis=0) - corners)
                straight = direction[:, dim] < np.maximum(2.8, 0.16 * direction[:, 1 - dim])
                straight &= direction[:, dim] < direction[:, 1 - dim]
                for i in np.flatnonzero(straight):
                    k = (i + 1) % len(corners)
                    v = (corners[i, dim] + corners[k, dim]) / 2
                    corners[i, dim] = corners[k, dim] = v
    return (corners - 6) / SCALE


def steps(levels, y, pos, axes, offset, size, rings):
    """Trace decks in wall-aligned grid space, clipping to the actual footprint."""
    footprint = Polygon(rings[0], rings[1:])
    if not footprint.is_valid:
        footprint = footprint.buffer(0)
    if footprint.area < 115:
        return []
    coords = np.rint(pos * SCALE).astype(int) + 6
    grid = np.zeros(tuple(np.ceil(size[::-1] * SCALE).astype(int) + 13), np.float32)
    tiers = []
    for j, h in enumerate(levels[1:]):
        diff = h - levels[j]
        # A local vote lets sparse returns on high-rise roofs bridge small
        # gaps, while preventing equipment and aerials from growing a storey.
        hits = y >= max(h - 3.0, h - diff * 0.58)
        grid[coords[:, 1], coords[:, 0]] = np.where(hits, 1.0, -1.0)
        score = cv2.boxFilter(grid, -1, (5, 5), normalize=False)
        mask = (score > 2.5).astype(np.uint8)
        kernel = np.ones((5, 5), np.uint8)
        mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, kernel)
        mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, kernel)
        contours, tree = cv2.findContours(mask, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
        clip = footprint.buffer(-0.10 * (j + 1), join_style='mitre')
        minimum = max(25, footprint.area * (0.012 if diff > 4 else 0.048))

        def world(p):
            return (p + offset) @ axes.T

        for k, contour in enumerate(contours):
            if tree[0, k, 3] != -1 or cv2.contourArea(contour) / SCALE**2 < minimum:
                continue
            holes = [
                trace(t) for n, t in enumerate(contours) if tree[0, n, 3] == k and cv2.contourArea(t) > 100
            ]
            outer = trace(contour)
            if len(outer) < 3:
                continue
            region = Polygon(world(outer), [world(t) for t in holes if len(t) >= 3])
            part = region.buffer(0.15, join_style='mitre').intersection(clip).simplify(0.3)
            for poly in getattr(part, 'geoms', [part]):
                if isinstance(poly, Polygon) and poly.area >= minimum:
                    tiers.append(polygon_data(poly, h))
    return tiers


def prediction(tree, heights, queries):
    """Estimate local roof planes, with limited extrapolation near eaves."""
    distance, neighbours = tree.query(queries, k=12)
    nearby = heights[neighbours]
    delta = tree.data[neighbours] - queries[:, None, :]
    # Ignore isolated chimney and vegetation samples within a neighbourhood.
    valid = np.abs(nearby - np.median(nearby, axis=1)[:, None]) < np.maximum(0.65, distance * 1.10)
    weights = valid / (0.15 + distance**2)
    weights /= np.maximum(weights.sum(1, keepdims=True), 1.0e-8)
    u, v = delta.transpose(2, 0, 1)

    def mean(z):
        return (z * weights).sum(1)

    x, z, y = mean(u), mean(v), mean(nearby)
    dx, dz, dy = u - x[:, None], v - z[:, None], nearby - y[:, None]
    xx, xz, zz = mean(dx * dx) + 0.016, mean(dx * dz), mean(dz * dz) + 0.016
    xy, zy = mean(dx * dy), mean(dz * dy)
    det = xx * zz - xz * xz
    gx, gz = (zz * xy - xz * zy) / det, (xx * zy - xz * xy) / det
    adjust = np.clip(x * gx + z * gz, -0.85, 0.85)
    return y - adjust, distance[:, 0]


def boundary(rings, tree, y, lo, hi):
    """Retain every OSM corner. Add vertices only at measured facade breaks."""
    dense, slices = [], []
    for ring in rings:
        start = len(dense)
        for a, b in zip(ring, np.roll(ring, -1, axis=0)):
            n = max(1, math.ceil(np.linalg.norm(b - a) / 0.8))
            dense.extend(a + (b - a) * (i / n) for i in range(n))
        slices.append((start, len(dense)))
    dense = np.array(dense)
    top, distance = prediction(tree, y, dense)
    if np.quantile(distance, 0.8) > 3.4:
        return None
    top = np.clip(top, lo, hi)
    e = round(float(np.quantile(top, 0.17)), 1)
    if e < 1.85:
        return None
    top[top < e + 0.37] = e
    vertices, edges = [], []
    for ring, (i, end) in zip(rings, slices):
        start = len(vertices)
        anchor = i
        for a, b in zip(ring, np.roll(ring, -1, axis=0)):
            length = np.linalg.norm(b - a)
            n = max(1, math.ceil(length / 0.8))
            selection = np.arange(i, i + n + 1)
            if selection[-1] == end:
                selection[-1] = anchor
            chosen = [i]
            if length > 3.5:
                profile = np.column_stack((np.linspace(0, length, n + 1), top[selection]))
                path = cv2.approxPolyDP(profile.astype(np.float32), 0.58, False).reshape(-1, 2)
                for s, _ in path[1:-1]:
                    if 1.1 < s < length - 1.1:
                        chosen.append(i + round(float(n * s / length)))
            vertices.extend((*dense[j], top[j]) for j in chosen)
            i += n
        edges.extend((k, k + 1 if k + 1 < len(vertices) else start) for k in range(start, len(vertices)))
    return np.asarray(vertices), np.asarray(edges), e, dense


def interpolate(tri, elevation, samples):
    index = tri.find_simplex(samples)
    matrix = tri.transform[index]
    delta = samples - matrix[:, 2]
    a, b, c = elevation[tri.simplices[index]].T
    u, v = np.einsum('ijk,ik->ij', matrix[:, :2], delta).T
    return u * (a - c) + v * (b - c) + c


def constrain(vertices, edges, rings):
    """Conforming Delaunay. Split encroached edges, then remove courtyard faces."""
    for _ in range(6):
        tri = Delaunay(vertices[:, :2])
        index, neighbours = tri.vertex_neighbor_vertices
        split = [k for k, (a, b) in enumerate(edges) if b not in neighbours[index[a] : index[a + 1]]]
        if not split:
            break
        mid = np.arange(len(vertices), len(vertices) + len(split))
        vertices = np.vstack([vertices, vertices[edges[split]].mean(axis=1)])
        tail = np.column_stack((mid, edges[split, 1]))
        edges[split, 1] = mid
        edges = np.vstack([edges, tail])
    else:
        return None
    centers = vertices[tri.simplices, :2].mean(axis=1)
    poly = Polygon(rings[0], rings[1:])
    if not poly.is_valid:
        return None
    faces = tri.simplices[contains_xy(poly, *centers.T)]
    a, b, c = vertices[faces, :2].transpose(1, 0, 2)
    area = np.abs((b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (b[:, 1] - a[:, 1]))
    if abs(poly.area - 0.5 * area.sum()) > 0.01:
        return None
    return vertices, edges, faces[area > 1.0e-5]


def convex(planes, size):
    """Clip a bounding rectangle by affine inequalities ax+bz+c >= 0."""
    x, z = size + 1
    ring = [(-1.0, -1.0), (x, -1.0), (x, z), (-1.0, z)]
    for a, b, c in planes:
        new = []
        u, v = ring[-1]
        previous = u * a + v * b + c
        for r, s in ring:
            current = r * a + s * b + c
            if (previous < 0) != (current < 0):
                t = previous / (previous - current)
                new.append((u + t * (r - u), v + t * (s - v)))
            if current >= 0:
                new.append((r, s))
            u, v, previous = r, s, current
        if len(new) < 3:
            return Polygon()
        ring = new
    return Polygon(ring)


def caps(rings, axes, offset, size, e, planes, rectangle=None):
    """Exact upper envelope of intersecting planar wings or a two-storey house."""
    local = [r @ axes - offset for r in rings]
    shape = Polygon(local[0], local[1:])
    if not shape.is_valid:
        return None
    try:
        domain = shape if rectangle is None else shape.intersection(box(*rectangle))
        free = shapely.set_precision(domain, 0.001)
        parts = []
        for index, roof in enumerate(planes):
            for plane in roof:
                valid = convex([plane - [0, 0, e], *(roof - plane)], size)
                if valid.area < 0.002:
                    continue
                for j, other in enumerate(planes):
                    if index == j:
                        continue
                    differences = other - plane
                    if j > index and np.any(np.linalg.norm(differences, axis=1) < 1.0e-7):
                        continue
                    hidden = convex(differences, size)
                    if hidden.area > 0.002:
                        valid = valid.difference(hidden)
                face = free.intersection(shapely.set_precision(valid.buffer(0), 0.001))
                if face.area > 0.002:
                    parts.append((face, plane))
                    free = free.difference(face)
        if not parts:
            return None
        flat = np.array([0, 0, e])
        if rectangle is not None:
            parts.append((shape.difference(domain), flat))
        if free.area > 0.002:
            parts.append((free, flat))
    except shapely.errors.GEOSException:
        # A near-coincident wall can defeat exact polygon clipping. The
        # adaptive triangulation below handles the original contour instead.
        return None

    vertices, lookup, faces, walls = [], {}, [], []

    def vertex(x, y, z):
        key = (round(float(x), 3), e if y < e + 0.09 else round(float(y), 2), round(float(z), 3))
        if key not in lookup:
            lookup[key] = len(vertices)
            vertices.append(key)
        return lookup[key]

    for geometry, plane in parts:
        for poly in shapely.get_parts(geometry):
            if not isinstance(poly, Polygon) or poly.area < 0.002:
                continue
            poly = poly.simplify(0.0015)
            ends, indices, paths = [], [], []
            for ring in (poly.exterior, *poly.interiors):
                points = np.asarray(ring.coords)[:-1]
                absolute = (points + offset) @ axes.T
                heights = np.maximum(e, points @ plane[:2] + plane[2])
                ids = [vertex(x, y, z) for (x, z), y in zip(absolute, heights)]
                if max(heights) > e + 0.01:
                    mid = (points + np.roll(points, -1, axis=0)) * 0.5
                    outer = shapely.distance(shapely.points(mid), domain.boundary) < 0.002
                    for i in np.flatnonzero(outer):
                        j = (i + 1) % len(ids)
                        a, b = ids[i], ids[j]
                        if a == b:
                            continue
                        c, d = (
                            vertex(absolute[i, 0], e, absolute[i, 1]),
                            vertex(absolute[j, 0], e, absolute[j, 1]),
                        )
                        if a != c:
                            walls.extend([a, c, d])
                        if b != d:
                            walls.extend([a, d, b])
                indices.extend(ids)
                ends.append(len(indices))
                paths.append(points)
            tris = mapbox_earcut.triangulate_float64(np.vstack(paths), np.asarray(ends, dtype=np.uint32))
            faces.extend(indices[i] for i in tris)
    if not vertices:
        return None
    faces = np.asarray(faces, dtype=int).reshape(-1, 3)
    a, b, c = np.asarray(vertices)[faces].transpose(1, 0, 2)
    area = np.abs((b[:, 0] - a[:, 0]) * (c[:, 2] - a[:, 2]) - (c[:, 0] - a[:, 0]) * (b[:, 2] - a[:, 2])) * 0.5
    if abs(area.sum() - shape.area) > max(0.05, shape.area * 0.0005):
        return None
    return {
        'f': 'mesh',
        'e': e,
        'h': max(y for _, y, _ in vertices),
        'p': np.ravel(vertices).tolist(),
        'i': faces[area > 0.0001].ravel().tolist(),
        'w': walls,
    }


def plane_fit(models, pos, y):
    """Fit a shared eave and pitch to competing sets of roof planes."""
    coords = np.column_stack((pos, np.ones(len(pos))))
    designs = np.asarray(
        [np.maximum(0, np.max([np.min(p @ coords.T, axis=0) for p in roofs], axis=0)) for roofs in models]
    )
    weight = np.ones_like(designs)
    for noise in (1.1, 0.6, 0.38):
        weight /= np.maximum(1, weight.sum(1, keepdims=True))
        mean = (weight * designs).sum(1)
        avg = (weight * y).sum(1)
        slope = ((weight * designs * y).sum(1) - mean * avg) / np.maximum(
            0.001, (weight * designs**2).sum(1) - mean**2
        )
        e = avg - mean * slope
        error = np.abs(y - e[:, None] - designs * slope[:, None])
        weight = 1 / (1 + (error / noise) ** 2)
    scores = (1 / (1 + (error / 0.5) ** 2)).mean(1)
    scores[(slope < 0.07) | (slope > 1.38) | (e < 1.9)] = 0
    i = np.argmax(scores)
    if scores[i] < 0.43 or (error[i] < 0.62).mean() < 0.55:
        return None
    return float(e[i]), [p * slope[i] for p in models[i]], scores[i]


def wing(rect, kind):
    """Signed distances to the eaves. Extend the short ends for a gable."""
    a, b, c, d = rect
    p = np.array([[1.0, 0.0, -a], [-1.0, 0.0, c], [0.0, 1.0, -b], [0.0, -1.0, d]])
    if kind == 0:
        return p
    dim = 0 if c - a > d - b else 1
    if kind == 2:
        dim = 1 - dim
    span = d - b if dim == 0 else c - a
    p[2 * dim : 2 * dim + 2, 2] += span * 0.5
    return p


def raised(rings, axes, offset, size, pos, y):
    """Separate the main upper roof from a porch or one-storey extension."""
    bottom, peak = np.quantile(y, [0.08, 0.96])
    if peak - bottom < 2.85 or peak - bottom > 9:
        return None
    threshold = max(bottom + 1.0, (peak + bottom) * 0.5 - 0.57)
    high = y > threshold
    if high.mean() < 0.36 or high.mean() > 0.88:
        return None
    a, b = np.quantile(pos[high], [0.015, 0.985], axis=0)
    a = np.where(a < 1.5, 0.0, a - 0.6)
    b = np.where(size - b < 1.5, size, b + 0.6)
    if np.any(b - a < 3) or np.prod(b - a) > np.prod(size) * 0.94:
        return None
    rect = (*a, *b)
    within = np.all((pos >= a) & (pos <= b), axis=1)
    if (
        (~within).sum() < max(6, 0.065 * len(y))
        or not within.any()
        or high[within].mean() < 0.7
        or high[~within].mean() > 0.32
    ):
        return None
    e = round(float(np.median(y[~within])), 1)
    if e < 1.95 or np.quantile(np.abs(y[~within] - e), 0.7) > 1.0:
        return None
    models = [[wing(rect, k)] for k in range(3)]
    fit = plane_fit(models, pos[within & high], y[within & high])
    if fit is None:
        return None
    upper, roofs, _ = fit
    if upper < e + 0.68:
        return None
    planes = [p + [0.0, 0.0, upper] for p in roofs]
    result = caps(rings, axes, offset, size, e, planes, rect)
    if result and peak - 0.8 <= result['h'] <= peak + 1.1:
        pred = np.full(len(pos), e)
        pred[within] = np.min(planes[0] @ np.column_stack((pos[within], np.ones(within.sum()))).T, axis=0)
        if np.mean(np.abs(y - pred) < 0.75) > 0.565:
            return result
    return None


def rectangles(rings, axes, offset):
    """Maximal inscribed rectangles in the rectilinear wall grid."""
    rings = [r @ axes - offset for r in rings]
    shape = Polygon(rings[0], rings[1:])
    allpts = np.vstack(rings)
    if len(allpts) > 30 or not shape.is_valid:
        return []
    coords = []
    for column in allpts.T:
        line = np.sort(column)
        groups = np.split(line, np.flatnonzero(np.diff(line) > 0.6) + 1)
        coords.append(np.array([np.mean(g) for g in groups]))
    u, v = coords
    if min(len(u), len(v)) < 2:
        return []
    x = (u[:-1] + u[1:]) / 2
    z = (v[:-1] + v[1:]) / 2
    fill = contains_xy(shape, x[:, None], z)
    area = (fill * np.diff(u)[:, None] * np.diff(v)).sum()
    if abs(area - shape.area) > 0.08 * shape.area:
        return []
    result = []
    for i in range(len(x)):
        occupied = fill[i].copy()
        for j in range(i, len(x)):
            occupied &= fill[j]
            if u[j + 1] - u[i] < 3.1:
                continue
            breaks = np.flatnonzero(np.diff(np.r_[False, occupied, False]))
            for a, b in breaks.reshape(-1, 2):
                if v[b] - v[a] < 3.1:
                    continue
                if i and np.all(fill[i - 1, a:b]):
                    continue
                if j + 1 < len(x) and np.all(fill[j + 1, a:b]):
                    continue
                result.append((u[i], v[a], u[j + 1], v[b]))
    return result


def crossed(rings, axes, offset, size, pos, y):
    if len(rings[0]) < 5 or np.min(size) < 4:
        return None
    rects = rectangles(rings, axes, offset)
    if len(rects) < 2 or len(rects) > 5:
        return None
    models = [[wing(r, k) for r in rects] for k in range(2)]
    fit = plane_fit(models, pos, y)
    if fit is None:
        return None
    e, roofs, _ = fit
    e = round(e, 1)
    planes = [p + [0.0, 0.0, e] for p in roofs]
    result = caps(rings, axes, offset, size, e, planes)
    peak = np.quantile(y, 0.968)
    if result and e + 0.64 < result['h'] and peak - 1.1 <= result['h'] <= peak + 1.25:
        return result
    return None


def relax(vertices, faces, e):
    """Constrain steep facets caused by sparse returns beside dormers."""
    a, b, c = vertices[faces, :2].transpose(1, 0, 2)
    gx = np.column_stack((b[:, 1] - c[:, 1], c[:, 1] - a[:, 1], a[:, 1] - b[:, 1]))
    gz = np.column_stack((c[:, 0] - b[:, 0], a[:, 0] - c[:, 0], b[:, 0] - a[:, 0]))
    det = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (b[:, 1] - a[:, 1])
    gx /= det[:, None]
    gz /= det[:, None]
    y = vertices[:, 2]
    for _ in range(6):
        u = (y[faces] * gx).sum(1)
        v = (y[faces] * gz).sum(1)
        slope = np.hypot(u, v)
        steep = slope > 1.42
        if not steep.any():
            break
        d = (gx[steep] * u[steep, None] + gz[steep] * v[steep, None]) / slope[steep, None]
        step = d * ((slope[steep] - 1.4) / (d * d).sum(1))[:, None]
        update = np.zeros((2, len(y)))
        np.add.at(update[0], faces[steep], step)
        np.add.at(update[1], faces[steep], 1)
        y[:] = np.maximum(e, y - update[0] / np.maximum(1, update[1]))


def mesh(rings, points, y, coverage):
    """Adaptive caps for crossed gables and articulated wings.

    Reconstruct from coherent points only. Keep the simpler analytic profile
    for single-ridge buildings. Complex roofs need an interior vertex only
    where several nearby measurements disagree with the current triangle.
    """
    if len(y) < 35 or coverage < 0.44:
        return None
    bottom, peak = np.quantile(y, [0.04, 0.975])
    if peak - bottom < 0.56 or peak - bottom > 11:
        return None
    keep = (y >= bottom - 1) & (y <= peak + 1)
    pts, heights = points[keep], y[keep]
    tree = cKDTree(pts)
    outline = boundary(rings, tree, heights, max(1.9, bottom - 0.6), peak + 0.35)
    if outline is None:
        return None
    vertices, edges, e, dense = outline
    samples = pts[cKDTree(dense).query(pts)[0] >= 0.98]
    if len(samples) < 10:
        return None
    if len(samples) > 2500:
        samples = samples[np.linspace(0, len(samples) - 1, 2500).astype(int)]
    target, _ = prediction(tree, heights, samples)
    target = np.clip(target, e, peak + 0.3)
    near = cKDTree(samples).query(samples, k=6)[1]
    try:
        for _ in range(min(44, 5 + len(heights) // 152)):
            tri = Delaunay(vertices[:, :2])
            error = target - interpolate(tri, vertices[:, 2], samples)
            score = np.abs(error) * 0.35 + np.abs(error[near].mean(1)) * 0.65
            distance = cKDTree(vertices[:, :2]).query(samples)[0]
            score *= np.minimum(1, distance / 2)
            score[distance < 1.35] = 0
            j = int(np.argmax(score))
            if score[j] < 0.64:
                break
            vertices = np.vstack((vertices, [*samples[j], target[j]]))
        result = constrain(vertices, edges, rings)
        if result is None:
            return None
        vertices, edges, faces = result
        relax(vertices, faces, e)
        estimate = interpolate(Delaunay(vertices[:, :2]), vertices[:, 2], pts)
    except QhullError:
        return None
    if np.mean(np.abs(estimate - heights) < 0.65) < 0.68 or vertices[:, 2].max() < e + 0.5:
        return None
    p = np.round(vertices[:, [0, 2, 1]], 3)
    p[:, 1] = np.round(p[:, 1], 2)
    extra, w, down = [], [], {}
    for a, b in edges:
        for i in (a, b):
            if i not in down:
                if p[i, 1] == e:
                    down[i] = i
                else:
                    down[i] = len(p) + len(extra)
                    extra.append([p[i, 0], e, p[i, 2]])
        if down[a] != a:
            w.extend((down[a], down[b], a))
        if down[b] != b:
            w.extend((down[b], b, a))
    return {
        'f': 'mesh',
        'e': e,
        'h': float(p[:, 1].max()),
        'p': np.ravel(p.tolist() + extra).tolist(),
        'i': faces.ravel().tolist(),
        'w': np.asarray(w, dtype=int).tolist(),
    }


def fit(b):
    """Try compact analytic shapes before reconstructing individual facets."""
    rings = np.split(np.array(b['p']).reshape(-1, 2), b['holes'])
    ring = rings[0]
    base = foundation(ring)
    obs = samples(rings, base)
    if obs is None:
        return None
    pts, y, flat, coverage = obs
    angle, axes = frame(ring)
    offset = (ring @ axes).min(0)
    size = np.ptp(ring @ axes, axis=0)
    pos = pts @ axes - offset
    if flat.mean() < 0.76 and np.ptp(y) > 0.48:
        pitch = pitched(pos, y, size, angle)
        if pitch:
            return pitch
    levels = shelves(y, flat)
    if levels and flat.mean() > 0.40:
        if len(levels) > 1:
            tiers = steps(levels, y, pos, axes, offset, size, rings)
            if tiers:
                estimate = np.full(len(pts), levels[0])
                for t in tiers:
                    loops = np.split(np.array(t['p']).reshape(-1, 2), t.get('holes', []))
                    estimate[contains_xy(Polygon(loops[0], loops[1:]), *pts.T)] = t['h']
                if np.mean(np.abs(y - estimate) < 0.75) >= 0.565:
                    return {
                        'f': 'step',
                        'e': round(levels[0], 1),
                        'h': max(t['h'] for t in tiers),
                        'tiers': tiers,
                    }
        h = max(levels, key=lambda h: (np.abs(y - h) < 0.72).sum())
        if np.mean(np.abs(y - h) < 0.75) > 0.67:
            return {'f': 'flat', 'e': round(h, 1), 'h': round(h, 1)}
    # A short shed with only a few dozen returns can have a trustworthy
    # height, even where sub-metre relief cannot resolve the ridge.
    if len(y) < 300:
        middle = float(np.median(y))
        if middle >= 1.9 and np.mean(np.abs(y - middle) < 0.5) >= 0.86:
            return {'f': 'flat', 'e': round(middle, 1), 'h': round(middle, 1)}
    if len(y) >= 35:
        primary = raised(rings, axes, offset, size, pos, y)
        if primary:
            return primary
        wings = crossed(rings, axes, offset, size, pos, y)
        if wings:
            return wings
        cap = mesh(rings, pts, y, coverage)
        if cap:
            return cap
    if levels:
        h = max(levels, key=lambda h: (np.abs(y - h) < 0.72).sum())
        if np.mean(np.abs(y - h) < 0.75) >= 0.58:
            return {'f': 'flat', 'e': round(h, 1), 'h': round(h, 1)}
    return None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('work', type=Path)
    parser.add_argument('--workers', type=int, default=5)
    parser.add_argument('--public', type=Path, default=PUBLIC)
    args = parser.parse_args()
    raster = build_surface(args.work / 'laser', args.workers)
    with gzip.open(args.public / 'city.bin') as stream:
        buildings = json.load(stream)['buildings']
    profiles = {}
    counts = Counter(b['id'] for b in buildings)
    serial = Counter()
    with ProcessPoolExecutor(
        args.workers, initializer=initialize, initargs=(raster, args.public / 'elevation.bin')
    ) as pool:
        results = pool.map(fit, buildings, chunksize=50)
        for i, (b, profile) in enumerate(zip(buildings, results), 1):
            # Multipolygon relations can yield several buildings with one OSM ID.
            key = b['id']
            if counts[key] > 1:
                key = f'{key}#{serial[key]}'
                serial[b['id']] += 1
            # A low historical return must not erase a recently built tower.
            if (
                profile
                and (b['h'] < 30 or profile['h'] >= b['h'] * 0.68)
                and profile['e'] > b.get('minHeight', 0) + 0.5
                and not b.get('canopy')
            ):
                profiles[key] = profile
            if i % 2500 == 0:
                print(f'Matched {len(profiles):,}/{i:,}', flush=True)
    print(f'{len(profiles):,}/{len(buildings):,}', Counter(p['f'] for p in profiles.values()))
    output = args.work / 'profiles.json'
    temp = output.with_suffix('.part')
    temp.write_text(json.dumps(profiles, separators=(',', ':'), allow_nan=False))
    temp.replace(output)


if __name__ == '__main__':
    main()
