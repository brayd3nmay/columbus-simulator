"""Join Franklin County's public exterior records to the simulator's OSM areas.

uv run scripts/appraisal.py features.jsonl > appraisal.json

Uses the latest available downloads. To reproduce a snapshot from saved ZIPs
supply --parcels path/to/Parcel_Polygons.zip --appraisal path/to/Tab-Delimited.zip.
Sources and field dictionary: https://auditor.franklincountyohio.gov/Auditor/FTP

Output keys are OSM area IDs. Optional facts: k kind, s style/use, m exterior
material, p sixths of masonry in a mixed wall, n above-ground stories, y year
built, h estimated commercial wall height in metres (not peak roof height).
The assessor does not report roof shapes. Keep OSM and surveyed heights first.
"""

# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy", "pyogrio>=0.11", "pyproj>=3.6", "requests", "shapely>=2.1"]
# ///
import argparse
import csv
import io
import json
import math
import re
import sys
import warnings
from collections import Counter, defaultdict
from dataclasses import dataclass
from datetime import date
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile

import numpy as np
import pyogrio
import requests
import shapely as sh
from pyproj import Transformer

AUDITOR = 'https://apps.franklincountyauditor.com'
FT = 0.3048
SQFT = FT**2
WALL = {1: 'siding', 2: 'stucco', 3: 'tile', 4: 'block', 5: 'metal', 6: 'concrete', 7: 'brick', 8: 'stone'}
RESIDENTIAL = {
    1: 'conventional', 2: 'bi_level', 3: 'split_level', 5: 'ranch', 6: 'rowhouse', 7: 'old_style',
    8: 'bungalow', 9: 'colonial', 10: 'cape_cod', 11: 'modern', 12: 'condominium', 13: 'duplex',
    14: 'triplex', 15: 'conversion', 16: 'contemporary', 17: 'log', 18: 'tudor', 19: 'mobile_home',
    20: 'mobile_home', 21: 'cottage', 22: 'architectural',
}
COMMERCIAL = {
    100: 'converted_retail', 101: 'conventional', 102: 'duplex', 103: 'triplex', 104: 'fourplex',
    105: 'converted_office', 107: 'condominium', 108: 'condominium', 210: 'apartment',
    211: 'apartment', 212: 'apartment', 314: 'hotel', 315: 'motel', 316: 'nursing_home',
    318: 'rooming_house', 319: 'retail_residential', 320: 'retail_office', 321: 'restaurant',
    323: 'restaurant', 325: 'restaurant', 327: 'bar', 328: 'bar', 330: 'garage', 331: 'auto_dealer',
    332: 'auto_service', 333: 'convenience_store', 334: 'gas_station', 336: 'car_wash', 337: 'car_wash',
    338: 'parking', 339: 'auto_service', 341: 'mall', 342: 'retail', 343: 'retail', 344: 'strip_mall',
    345: 'retail', 346: 'department_store', 347: 'supermarket', 348: 'gas_station', 349: 'medical_office',
    351: 'bank', 352: 'bank', 353: 'office', 354: 'office', 355: 'office', 356: 'retail', 360: 'medical_office',
    361: 'funeral_home', 362: 'clinic', 363: 'theater', 365: 'theater', 366: 'studio', 367: 'fraternal_hall',
    369: 'day_care', 371: 'downtown_row', 373: 'retail', 374: 'retail', 376: 'pharmacy', 383: 'gym',
    386: 'gym', 388: 'clubhouse', 391: 'warehouse', 392: 'warehouse', 395: 'freight', 396: 'storage',
    397: 'office_warehouse', 398: 'warehouse', 399: 'warehouse', 400: 'workshop', 401: 'industrial',
    405: 'research', 610: 'recreation', 611: 'library', 612: 'school', 613: 'university', 620: 'religious',
    623: 'dormitory', 630: 'auditorium', 640: 'hospital', 650: 'public_office', 660: 'public_safety',
    670: 'institutional', 680: 'cultural', 685: 'utility', 690: 'terminal', 699: 'post_office',
    700: 'institutional', 710: 'utility',
}
# Only freestanding structures with a measured footprint. "Frame" is a
# structural description and does not identify a particular wall finish.
OUTBUILDINGS = {
    'RG1': ('garage', 'frame', None), 'RG2': ('garage', 'block', 'block'),
    'RG3': ('garage', 'masonry', 'masonry'), 'RG4': ('garage', 'metal', 'metal'),
    'RCP': ('carport', None, None), 'RS1': ('shed', 'frame', None), 'RS2': ('shed', 'metal', 'metal'),
    'RS3': ('shed', 'masonry', 'masonry'), 'CS1': ('shed', 'frame', None),
    'CS2': ('shed', 'metal', 'metal'), 'CS7': ('shed', 'masonry', 'masonry'),
    'GH1': ('outbuilding', 'greenhouse', None), 'GH4': ('outbuilding', 'greenhouse', None),
    'OGZ': ('outbuilding', 'gazebo', None), 'OGS': ('outbuilding', 'guard_house', None),
    'UPU': ('outbuilding', 'utility', None), 'UGR': ('outbuilding', 'utility', None),
    'PB1': ('outbuilding', 'pole_barn', None), 'PB3': ('outbuilding', 'pole_barn', None),
    'OP1': ('outbuilding', 'metal', 'metal'), 'OP3': ('outbuilding', 'metal', 'metal'),
}

def log(*args):
    print(*args, file=sys.stderr, flush=True)


def download(directory, parcel):
    session = requests.Session()
    session.mount('https://', requests.adapters.HTTPAdapter(max_retries=3))

    def newest(path, pattern):
        response = session.get(AUDITOR + path, timeout=30)
        response.raise_for_status()
        matches = re.findall(pattern, response.text, re.IGNORECASE)
        if not matches:
            raise RuntimeError(f'No county files found in {path}')
        return max(matches)

    if parcel:
        folder = '/GIS_Shapefiles/CurrentExtracts/'
        path = folder + newest(folder, r'(\d{8}_Parcel_Polygons\.zip)')
    else:
        folder = '/Outside_User_Files/'
        year = int(newest(folder, r'/Outside_User_Files/(\d{4})/'))
        # In early January the first monthly file may not yet be posted.
        for y in (year, year - 1):
            try:
                folder = f'/Outside_User_Files/{y}/'
                stamp = newest(folder, r'(\d{4}-\d{2}-\d{2})(?:%20| )Appraisal/')
                break
            except RuntimeError:
                if y != year:
                    raise
        path = f'{folder}{stamp}%20Appraisal/Tab-Delimited.zip'
    log('Downloading', AUDITOR + path)
    target = directory / Path(path).name
    with session.get(AUDITOR + path, stream=True, timeout=120) as response:
        response.raise_for_status()
        with open(target, 'wb') as out:
            out.writelines(response.iter_content(1 << 20))
    return target


def parcels(path):
    # Read just the join key in the local window. GDAL filters inside the
    # archive so the 2 GB countywide attribute table is never unpacked.
    archive = '/vsizip/' + str(Path(path).resolve())
    source = pyogrio.read_info(archive)
    forward = Transformer.from_crs(4326, source['crs'], always_xy=True)
    inverse = Transformer.from_crs(source['crs'], 4326, always_xy=True)
    bbox = forward.transform_bounds(-83.049, 39.947, -82.975, 40.023)
    key = 'LOWPARCELI' if 'LOWPARCELI' in source['fields'] else 'PARCELID'
    with warnings.catch_warnings():
        warnings.filterwarnings('ignore', message=r'organizePolygons\(\) received an unexpected geometry.*')
        _, _, geometry, columns = pyogrio.raw.read(archive, columns=[key], bbox=bbox)

    def project(x, y):
        lon, lat = inverse.transform(x, y)
        return (lon + 83.012) * 85400, (39.985 - lat) * 111100

    polys = sh.transform(sh.from_wkb(geometry), project, interleaved=False)
    invalid = ~sh.is_valid(polys)
    if np.any(invalid):
        polys[invalid] = sh.make_valid(polys[invalid])
    # Condominiums can repeat an identical parcel hundreds of times. Merge
    # them before spatial comparison and require agreement across units.
    groups = defaultdict(list)
    for pid, poly in zip(columns[0], sh.normalize(polys)):
        if pid and poly is not None and poly.area > 1:
            pid = str(pid).replace('-', '')
            if len(pid) == 9:
                pid += '00'
            groups[poly].append(pid)
    return list(groups.keys()), list(groups.values())


def footprints(path):
    ids, polys, kinds, levels = [], [], [], []
    with open(path) as source:
        for line in source:
            f = json.loads(line)
            t = f['tags']
            kind = t.get('building')
            if (
                not f['id'].startswith('a')
                or kind in (None, 'no', 'roof', 'canopy')
                or t.get('location') == 'underground'
            ):
                continue
            poly = sh.Polygon(f['p'], f['holes'])
            poly = poly.buffer(0).simplify(0.40)  # Same outline accepted by bake.py.
            if poly.geom_type != 'Polygon' or poly.area < 3:
                continue
            floors = t.get('building:levels', '')
            levels.append(float(floors) if re.fullmatch(r'\d+(?:\.\d+)?', floors) else None)
            ids.append(f['id'])
            polys.append(poly)
            kinds.append(kind)
    return ids, (polys, kinds, levels)


def number(value):
    try:
        return int(value or 0)
    except ValueError:
        return 0


def year(value):
    y = number(value)
    return y if 1800 <= y <= date.today().year else None


def facts(k, s, y, **fields):
    return {key: value for key, value in dict(k=k, s=s, y=y, **fields).items() if value}


@dataclass
class Card:
    data: dict
    area: float
    count: int = 1


def rows(archive, name, fields, selected):
    with io.TextIOWrapper(archive.open(name + '.txt'), encoding='utf-8-sig') as source:
        reader = csv.reader(source, delimiter='\t')
        header = next(reader)
        parcel = header.index('PARCEL ID')
        indices = [header.index(key) for key in fields.split()]
        for row in reader:
            if row and (pid := row[parcel].replace('-', '')) in selected:
                yield pid, *(row[i] for i in indices)


def code(label):
    return number(label.partition(' - ')[0])


def commercial(lines):
    # Each line describes a use over an inclusive range of floors. Several
    # uses can share a level. Count its height only once. B1, A1, M1 etc.
    # are basement, attic or mezzanine codes, not above-ground floor numbers.
    floors = defaultdict(Counter)
    uses = set()
    structure, _, built, count, *_ = lines[0]
    for _, use, _, _, start, end, area, height in lines:
        first, last = number(start), number(end)
        if not 1 <= first <= last <= 65:
            continue
        for level in range(first, last + 1):
            floors[level][number(height)] += number(area)
        uses.add(code(use))
    if not floors:
        return None
    style = COMMERCIAL.get(code(structure))
    if uses <= {90, 94, 990}:
        style = 'parking'
    n = max(floors) if len(floors) == max(floors) else None
    heights = [parts.most_common(1)[0][0] for parts in floors.values()]
    h = round(sum(heights) * FT, 1) if n and min(heights) >= 7 and max(heights) <= 85 else None
    if h and h > 220:
        h = None
    area = max(sum(parts.values()) for parts in floors.values())
    return Card(facts('commercial', style, year(built), n=n, h=h), area * SQFT, max(1, number(count)))


def commercial_parts(groups):
    # A tower above a podium can start on another card. Join consecutive
    # stories only if there is exactly one matching lower structure.
    parts = []
    for lines in groups:
        levels = [number(row[4]) for row in lines if number(row[4])]
        if levels:
            parts.append((min(levels), max(number(row[5]) for row in lines), lines))
    stack = []
    for first, last, lines in sorted(parts, key=lambda part: part[0]):
        if first == 1:
            stack.append([last, lines])
        else:
            base = [item for item in stack if item[0] == first - 1 and item[1][0][0] == lines[0][0]]
            if len(base) == 1:
                base[0][0] = last
                base[0][1].extend(lines)
    for _, lines in stack:
        if record := commercial(lines):
            yield record


def cards(path, selected):
    out = defaultdict(list)
    with ZipFile(path) as archive:
        for pid, style, walls, stories, built, first, main in rows(
            archive, 'Dwelling', 'STYLE EXTWALL STORIES YRBLT FLR1AREA MGFA', selected
        ):
            material = code(walls)
            portion = material - 90 if 91 <= material <= 95 else None
            wall = 'mixed' if portion else WALL.get(material)
            house = RESIDENTIAL.get(code(style))
            # 1.4 and 1.6 indicate reduced or expanded half stories.
            n = round(float(stories.partition(' - ')[0] or 0) * 2) / 2
            if n.is_integer():
                n = int(n)
            if house == 'condominium':
                n = None  # This describes a unit, not the full building.
            area = max(number(first), number(main)) * SQFT
            out[pid].append(Card(facts('house', house, year(built), m=wall, p=portion, n=n), area))
        buildings = defaultdict(lambda: defaultdict(list))
        for pid, card, *line in rows(
            archive, 'Build', 'CARD STRUCTURE USETYPE YRBLT NUMIDENT FLRFROM FLRTO AREA WALLHGT', selected
        ):
            buildings[pid][card].append(line)
        for pid, groups in buildings.items():
            out[pid].extend(commercial_parts(groups.values()))
        for pid, label, units, built, area in rows(archive, 'Improvement', 'CODE UNITS YRBLT AREA', selected):
            item = OUTBUILDINGS.get(label.partition(' - ')[0])
            if item and number(area):
                kind, style, wall = item
                out[pid].append(
                    Card(facts(kind, style, year(built), m=wall), number(area) * SQFT, max(1, number(units)))
                )
    return out


def overlaps(lots, polys):
    a, b = sh.STRtree(lots).query(polys, predicate='intersects')
    left, right = np.asarray(lots)[b], np.asarray(polys)[a]
    area = sh.area(sh.intersection(left, right))
    cover = area / sh.area(right)
    per_lot = defaultdict(list)
    for idx, lid, ratio, cut, lot_area in zip(a, b, cover, area, sh.area(left)):
        if ratio >= 0.08 or (ratio >= 0.025 and cut > 0.45 * lot_area):
            per_lot[lid].append((int(idx), min(1, float(ratio))))
    return per_lot


# Low-rise OSM outlines usually include eaves and covered porches. The
# assessor measures enclosed floor space. Limits include those differences
# but reject assigning an entire house's record to a backyard shed.
# Each tuple is (expected footprint/assessed area, lower limit, upper limit).
RATIOS = {
    'house': (1.38, 0.72, 2.7),
    'commercial': (1.07, 0.58, 1.85),
    'shed': (1.15, 0.55, 2.05),
    'garage': (1.12, 0.64, 1.88),
    'carport': (1.10, 0.65, 1.68),
    'outbuilding': (1.08, 0.69, 1.58),
}
ACCESSORY = {
    'garage': 'garage',
    'garages': 'garage',
    'shed': 'shed',
    'carport': 'carport',
    'greenhouse': 'outbuilding',
    'gazebo': 'outbuilding',
    'service': 'outbuilding',
}
HOUSES = {'house', 'detached', 'terrace', 'residential', 'apartments', 'semidetached_house', 'house;garage'}
HOME_USES = {
    'apartment',
    'rooming_house',
    'retail_residential',
    'condominium',
    'duplex',
    'triplex',
    'fourplex',
    'conventional',
    'dormitory',
    'converted_office',
    'converted_retail',
}


def consensus(parts):
    # A row of attached homes may be one OSM area on many parcels. Retain
    # only facts supported by a clear majority of its intersected area.
    if len(parts) == 1:
        return parts[0][1]
    total = sum(w for w, _ in parts)
    fields = defaultdict(Counter)
    for weight, data in parts:
        for key, value in data.items():
            fields[key][value] += weight
    merged = {}
    for key, votes in fields.items():
        value, weight = votes.most_common(1)[0]
        if weight >= 0.72 * total:
            merged[key] = value
    if merged.get('m') == 'mixed' and not merged.get('p'):
        del merged['m']
    return merged


def candidates(lot, records):
    cards = [c for pid in lot for c in records.get(pid, ()) if c.area > 0]
    if len(lot) > 1:
        # Stacked units share a site. Their story counts and areas are not
        # dimensions of the enclosing building. Never multiply by unit count.
        homes = [c for c in cards if c.data['k'] == 'house' and c.data.get('s') == 'condominium']
        if len(homes) >= 2:
            data = consensus([(1, c.data) for c in homes])
            stack = Card(data, max(c.area for c in homes), len(homes))
            return [c for c in cards if c.data['k'] not in ('commercial', 'house')] + [stack]
        offices = [c for c in cards if c.data['k'] == 'commercial']
        if len(offices) >= 2:
            data = consensus([(1, c.data) for c in offices])
            data.pop('n', None)
            data.pop('h', None)
            stack = Card(data, max(c.area for c in offices), len(offices))
            return [c for c in cards if c.data['k'] != 'commercial'] + [stack]
    return cards


def score(card, area, tag, coverage, largest, stack, levels=None):
    kind, style = card.data['k'], card.data.get('s')
    if tag in ('construction', 'ruins', 'proposed', 'planned', 'container', 'storage_tank'):
        return
    if tag == 'parking' and style not in ('parking', 'garage'):
        return
    if tag in ACCESSORY:
        if kind != ACCESSORY[tag] and not (tag in ('garage', 'garages') and style in ('parking', 'garage')):
            return
    elif (
        kind not in ('commercial', 'house')
        and tag != 'yes'
        and not (tag in HOUSES and area < 65 and area < largest * 0.6)
    ):
        return
    if kind == 'house' and tag not in HOUSES | {'yes', 'commercial', 'office', 'retail', 'government'}:
        return
    if kind == 'commercial' and tag in HOUSES and style not in HOME_USES:
        return

    target, low, high = RATIOS[kind]
    if style == 'condominium':
        target = 1.1
    if stack and kind in ('house', 'commercial') and card.count > 1:
        # Typical floor plates are larger than any single condo. The area
        # guard still keeps small ancillary structures out of this group.
        if area < 65 or area < card.area * 0.60 or area > card.area * card.count * 2.0:
            return
        return 1 - coverage
    # Compare the entire footprint or, on split sites, only this lot's share.
    choices = [area / card.area]
    if coverage < 0.9:
        choices.append(area * coverage / card.area)
    errors = [abs(math.log(r / target)) for r in choices if low <= r <= high]
    if not errors:
        return
    cost = min(errors) + (1 - coverage) * 0.94
    if levels and card.data.get('n'):
        cost += min(1.2, abs(levels - card.data['n']) * 0.21)
    if tag == style or tag == 'church' and style == 'religious':
        cost -= 0.22
    if tag in HOUSES and kind not in ('commercial', 'house'):
        cost += 0.32
    if kind == 'house' and style != 'condominium' and area < largest * 0.61:
        cost += 0.45
    return cost


def match(ids, areas, kinds, keys, overlap, records, levels):
    hits = defaultdict(list)
    divided = set()
    for lid, pairs in overlap.items():
        lot = keys[lid]
        options = candidates(lot, records)
        if not options:
            continue
        largest = max((areas[i] for i, r in pairs if r > 0.6), default=0)
        edges, grades = [], defaultdict(list)
        for i, fraction in pairs:
            for j, card in enumerate(options):
                cost = score(card, areas[i], kinds[i], fraction, largest, len(lot) > 1, levels[i])
                if cost is not None:
                    edges.append((cost, i, j, fraction))
                    grades[i].append((cost, j))
        # One assessment card can serve only one footprint unless the county
        # lists multiple identical buildings, or this is a condominium stack.
        used, taken = Counter(), set()
        for cost, i, j, fraction in sorted(edges):
            card = options[j]
            if i in taken or used[j] >= card.count:
                continue
            # Two near-identical area fits on a multi-building site cannot
            # resolve differing construction years, materials or floor counts.
            tied = [
                (1, options[idx].data)
                for price, idx in grades[i]
                if abs(price - cost) <= 0.05 and used[idx] < options[idx].count
            ]
            taken.add(i)
            used[j] += 1
            hits[i].append((fraction, consensus(tied)))
            # Sometimes the building extends over several lots and only
            # one carries its entire assessment. Require a tight fit to the
            # whole footprint, not just the part on this parcel.
            target = RATIOS[card.data['k']][0]
            if fraction >= 0.27 and abs(math.log(areas[i] / card.area / target)) < 0.21:
                divided.add(i)
    components = defaultdict(list)
    for i, parts in hits.items():
        if sum(f for f, _ in parts) < 0.63 and not (i in divided and len(parts) == 1):
            continue
        data = consensus(parts).copy()
        # A podium or tower can be a separate OSM area. Avoid transferring
        # heights when there is a large discrepancy with tagged floors.
        if levels[i] and data.get('n') and abs(levels[i] - data['n']) > 2:
            data.pop('n')
            data.pop('h', None)
        if 'k' in data and len(data) > 1:
            components[ids[i]].append(data)
    # An OSM multipolygon may describe both a house and several garages.
    # A single ID is safe to enrich only if every component agrees.
    counts = Counter(ids)
    return {
        key: group[0]
        for key, group in components.items()
        if len(group) == counts[key] and all(d == group[0] for d in group)
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('features', type=Path)
    parser.add_argument('--parcels', type=Path, help='local Franklin County Parcel_Polygons ZIP')
    parser.add_argument('--appraisal', type=Path, help='local monthly Appraisal Tab-Delimited ZIP')
    args = parser.parse_args()
    ids, (polys, kinds, levels) = footprints(args.features)
    with TemporaryDirectory() as tmp:
        folder = Path(tmp)
        lots, keys = parcels(args.parcels or download(folder, True))
        overlap = overlaps(lots, polys)
        selected = {pid for lid in overlap for pid in keys[lid]}
        records = cards(args.appraisal or download(folder, False), selected)
    result = match(ids, sh.area(polys), kinds, keys, overlap, records, levels)
    log(len(result), 'assessor matches for', len(set(ids)), 'OSM IDs')
    log('Kinds:', dict(Counter(v['k'] for v in result.values())))
    log('Available fields:', dict(Counter(k for v in result.values() for k in v)))
    print(json.dumps(result, sort_keys=True, separators=(',', ':')))


if __name__ == '__main__':
    main()
