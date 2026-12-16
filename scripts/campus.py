"""Join OSU's public campus directory to simulator OpenStreetMap footprints.

    uv run scripts/campus.py features.jsonl [campus.json]

Reads the JSON lines emitted by extract.py. Only matched OSM IDs are written.
Output defaults to stdout. Use --report to list unassigned directory entries.
"""
# /// script
# dependencies = ["requests", "shapely>=2"]
# ///
import argparse
from collections import defaultdict
import json
import math
from pathlib import Path
import re
import sys

import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry
from shapely import STRtree
from shapely.affinity import affine_transform
from shapely.geometry import Point, Polygon, box, shape

# OSU Facilities Information and Technology Services. The public campus map
# provides names, scheduling abbreviations and polygons. GISMaps exposes the
# framework districts on the same building numbers. No directory users,
# contact information or photographs are fetched.
ROOT = 'https://gissvc.osu.edu/arcgis/rest/services/'
BUILDINGS = 'Apps/Campusmap_Buildings_POI/MapServer/1'
DISTRICTS = 'Apps/GISMaps_Buildings_POI/MapServer/1'
ENTRANCES = 'Data/ReferenceData_RO/MapServer/10'
BOUNDS = box(-3072, -4096, 3072, 4096)
ENVELOPE = '-83.048,39.948,-82.976,40.022'
PROJECTION = [85400, 0, 0, -111100, 83.012 * 85400, 39.985 * 111100]

# Search terms, not scheduling codes. Sources include Ohio State's student
# guide, Dining Services and Wexner Medical Center's revised building names.
# https://buckeyecommons.osu.edu/support-tools/campus-navigation/speak-like-a-buckeye
# https://dining.osu.edu/locations/
# https://wexnermedical.osu.edu/patient-and-visitor-guide/new-wexner-medical-center-building-names
ALIASES = {
    '0005': '18th Ave;18th Avenue Library;18th Ave Library;SEL',
    '0007': 'Math Tower',
    '0017': 'KSA;Knowlton School of Architecture;Architecture',
    '0028': 'The Faculty Club',
    '0037': 'Hagerty;World Media and Culture Center',
    '0049': 'Moritz College of Law;Moritz Law',
    '0050': 'Thompson;Main Library',
    '0060': 'Orton Geological Museum',
    '0061': 'John Glenn College of Public Affairs',
    '0065': 'Smith Lab',
    '0067': 'Mirror Lake Eatery',
    '0070': 'PRB',
    '0072': 'Enarson Classroom;ECB',
    '0076': "St John Arena;St John's Arena;Skull Session",
    '0081': 'The Schott;Schott;Value City Arena',
    '0082': 'The Shoe;Horseshoe;The Horseshoe',
    '0089': 'UH Doan;Doan Hall',
    '0095': 'Baker Hall East;Baker Hall West;Baker East;Baker West',
    '0097': 'Brad Patt;Brad-Patt',
    '0103': 'Brad Patt;Brad-Patt;Patterson Hall',
    '0105': 'KCOM;Traditions at Kennedy;Kennedy Commons Dining Hall',
    '0106': 'Billy Ireland Cartoon Library and Museum',
    '0113': 'DHLRI',
    '0148': 'Scott Lab',
    '0160': 'Buckeye Link;BuckeyeLink',
    '0161': "Union;The Union;Sloopy's Diner;Union Market",
    '0187': 'Math Building',
    '0211': 'ARC;Outdoor Adventure Center;OAC',
    '0245': 'PAES',
    '0246': 'RPAC;Courtside Cafe',
    '0247': 'McCorkle Aquatic Pavilion;McCorkle',
    '0249': 'Fisher College of Business;Fisher;FCOB',
    '0270': 'WHAC',
    '0271': 'The Towers;Lincoln',
    '0272': 'The Towers;Morrill;Traditions at Morrill;Morrill To Go',
    '0279': 'Dreese Labs;Dreese Lab',
    '0280': 'Baker Systems;Baker Systems Engineering Building',
    '0302': 'Prior Health Sciences Library',
    '0347': 'JON;Jesse Owens North;JO North',
    '0348': 'JOS;Jesse Owens South;JO South',
    '0354': 'UH Rhodes;Rhodes Hall',
    '0372': 'UH Pavilion;Brain and Spine Hospital;Old James',
    '0375': 'The James;OSUCCC;James Cancer Hospital and Solove Research Institute',
    '0386': 'The Wex;Wex;Wex Arts;Wexner Center',
    '0846': 'Marketplace on Neil;Neil Building',
    '0850': 'TROT;Res on Tenth;Residence on 10th',
    '0851': 'Park-Strad;Park Strad;Park Stradley',
    '0852': 'SMEEB;Smith Steeb',
    '0870': 'Wexner Medical Center;OSU Wexner Medical Center;WMC;OSUMC;OSUWMC',
    '1018': 'Fontana Labs',
    '1025': 'TFMA',
    '1031': 'USN',
    '1032': 'USS',
    '1064': 'The Timmy;Timmy;Timashev;School of Music',
    '1106': 'Curl Market',
    '1108': 'Traditions at Scott;Scott Dining Hall',
    '1109': 'NRC;North Rec',
    '2567': 'COSI',
}

# Multiple facilities can share a single OSM outline. Preserve the named
# host/primary use and make other tenants searchable under that same ID.
PRIMARY = {
    'a308408848': '0299',  # Galbreath is part of the Veterinary Medical Center
    'a308409604': '0276',  # Biological Sciences and parking
    'a747408974': '0387',  # biological greenhouses atop the 12th Ave garage
    'a782094410': '0157',  # Wiseman Hall and Comprehensive Cancer Center
    'a918468852': '2435',  # shared Ackerman Rd complex, class code AK
}
HOST = {
    'a17058277': 'Lazarus Building',  # Urban Arts Space occupies a suite
    'a917500968': '921 Chatham Ln',  # three separately listed tenants
}
# Reviewed polygons with partial coverage or very small discrepancies.
PARTIAL = {
    '0215': 'a721878246', '1052': 'a884416702',
    '0305': 'a2935804978', '1222': 'a2935804976', '1241': 'a1108709136',
    '1022': 'a322623064',
}


def query(session, layer, fields, geometry=True):
    seen = set()
    while True:
        response = session.get(ROOT + layer + '/query', params={
            'where': "Status='Active'", 'resultOffset': len(seen),
            'geometry': ENVELOPE, 'geometryType': 'esriGeometryEnvelope',
            'inSR': 4326, 'outSR': 4326, 'returnGeometry': str(geometry).lower(),
            'outFields': 'OBJECTID,' + fields, 'orderByFields': 'OBJECTID',
            'resultRecordCount': 1000, 'f': 'geojson',
        }, timeout=45)
        response.raise_for_status()
        page = response.json()
        if 'error' in page:
            raise RuntimeError(f'{layer}: {page["error"]}')
        batch = page['features']
        if not batch:
            break
        for feature in batch:
            oid = feature['properties']['OBJECTID']
            if oid in seen:
                raise ValueError(f'Repeated OBJECTID from {layer}')
            seen.add(oid)
            yield feature
        if len(batch) < 1000 and not page.get('exceededTransferLimit'):
            break


def directory():
    with requests.Session() as session:
        retry = Retry(total=3, backoff_factor=.6, status_forcelist=[429, 500, 502, 503, 504])
        session.mount('https://', HTTPAdapter(max_retries=retry))
        buildings = list(query(session, BUILDINGS,
            'BLDG_NUM,buildingNumber,BLDG_NAME,CampusMap,Address,AlsoKnownAs,'
            'SchedulingAbbreviation,FormalName,Latitude,Longitude'))
        districts = {}
        for feature in query(session, DISTRICTS, 'BLDG_NUM,FrmwrkDist', geometry=False):
            p = feature['properties']
            districts[p['BLDG_NUM']] = p['FrmwrkDist']
        doors = defaultdict(list)
        for feature in query(session, ENTRANCES, 'BLDG_NUM,Restrictions,Description,Accessible'):
            p = feature['properties']
            if not feature.get('geometry') or (p['Restrictions'] or '').strip().lower() not in ('', 'none'):
                continue
            kind = (p['Description'] or '').strip().lower()
            if kind in ('parking lot', 'parking lot entrance', 'marked crosswalk', 'toll gate', 'warning pad'):
                continue
            door = affine_transform(shape(feature['geometry']), PROJECTION)
            if BOUNDS.covers(door):
                doors[p['BLDG_NUM']].append((door, kind, p['Accessible'] == 1))
    if not buildings:
        raise ValueError('Empty OSU building directory')
    return buildings, districts, doors


def osm_buildings(path):
    records, polygons = [], []
    with path.open(encoding='utf-8') as source:
        for line in source:
            f = json.loads(line)
            t = f['tags']
            if not f['id'].startswith('a') or t.get('building') in (None, 'no', 'roof', 'canopy'):
                continue
            if t.get('location') == 'underground':
                continue
            # Match bake.py's area cutoff after the same geometry simplification.
            polygon = Polygon(f['p'], f['holes']).buffer(0).simplify(.40)
            if polygon.geom_type == 'Polygon' and polygon.area >= 3:
                records.append((f['id'], t))
                polygons.append(polygon)
    return records, polygons


def normalized(name):
    return re.sub('[^a-z0-9]', '', name.lower().replace('&', 'and'))


def match(p, site, tree, records, polygons):
    # Require area agreement or actual containment. A nearest-centroid
    # fallback would mislabel neighbours, especially in the medical complex.
    choices = []
    center = site.representative_point()
    if p.get('Longitude') and p.get('Latitude'):
        center = affine_transform(Point(float(p['Longitude']), float(p['Latitude'])), PROJECTION)
    for j in tree.query(site):
        osm_id, tags = records[j]
        shell = polygons[j]
        overlap = shell.intersection(site).area
        if overlap < 1:
            continue
        a, b = overlap / site.area, overlap / shell.area
        score = 2 * overlap / (site.area + shell.area)
        reviewed = PARTIAL.get(p['BLDG_NUM']) == osm_id
        named = normalized(tags.get('name', '')) == normalized(p['BLDG_NAME'])
        contained = a >= .74 and b >= .05
        if score < .50 and not contained and not (reviewed and max(a, b) > .35):
            continue
        choices.append((score + .12 * named, shell.covers(center), overlap, osm_id, j))
    return max(choices)[-1] if choices else None


def label(p):
    name = p['BLDG_NAME']
    if re.search(r', \d+[\d-]*(?: [NESW])?$', name) and p.get('Address'):
        address = p['Address'].split(',')[0]
        if match := re.search(r', (\d+-\d+)', name):
            address = re.sub(r'^[\d-]+', match.group(1), address)
        return address
    return name


def aliases(p):
    number = p['BLDG_NUM']
    yield from ALIASES.get(number, '').split(';')
    yield p['BLDG_NAME']
    yield p.get('CampusMap')
    # Historical facility names in FITS sometimes identify a different active
    # building today (e.g. the old vs current James Cancer Hospital).
    if number not in ('0017', '0065', '0372') and not p['BLDG_NAME'].startswith('Bus Shelter'):
        yield from re.split(r'[;\n]|,(?!\s*\d)', p.get('AlsoKnownAs') or '')
    formal = p.get('FormalName') or ''
    parts = formal.split(', ')
    if len(parts) == 3 and ' ' not in parts[0]:
        formal = ' '.join([parts[1], parts[0], parts[2]])
    if ',' not in formal:
        yield formal


def names(tags, group, name):
    names = []
    seen = {normalized(name)}
    for i, (p, _) in enumerate(group):
        candidates = list(aliases(p))
        if i:
            candidates.extend((label(p), p['buildingNumber'], p.get('SchedulingAbbreviation')))
        if not i:
            for key in ('name', 'official_name', 'alt_name', 'short_name'):
                candidates.extend(tags.get(key, '').split(';'))
        for alias in candidates:
            alias = ' '.join((alias or '').split())
            token = normalized(alias)
            if not token or token in seen or token in ('osu', 'universityhospital'):
                continue
            seen.add(token)
            names.append(alias)
    return ';'.join(names)


def approaches(group, shell, doors):
    # Prefer explicit main entrances and accessible pedestrian approaches.
    # Some older points mark a nearby path, or an entrance in another wing.
    # Keep positions on both the official perimeter and the simulator shell.
    options = []
    for rank, (p, site) in enumerate(group):
        for point, kind, accessible in doors[p['BLDG_NUM']]:
            official = site.boundary.distance(point)
            edge = shell.exterior.distance(point)
            if official > 6 or edge > 8:
                continue
            options.append((rank, 'main' not in kind, not accessible,
                            'entrance' not in kind, edge + official, point.x, point.y))
    pairs = []
    for *_, x, z in sorted(options):
        if all(math.hypot(x - u, z - v) > 1.25 for u, v in pairs):
            pairs.append((round(x, 1), round(z, 1)))
    return [value for pair in pairs for value in pair]


def build(source, report=False):
    records, polygons = osm_buildings(source)
    tree = STRtree(polygons)
    buildings, districts, doors = directory()
    mapped, missing = defaultdict(list), []
    for feature in buildings:
        p = feature['properties']
        if not feature.get('geometry'):
            missing.append((p['BLDG_NUM'], p['BLDG_NAME']))
            continue
        site = affine_transform(shape(feature['geometry']), PROJECTION).buffer(0).intersection(BOUNDS)
        if site.area <= 0:
            continue
        j = match(p, site, tree, records, polygons)
        if j is None:
            missing.append((p['BLDG_NUM'], p['BLDG_NAME']))
            continue
        mapped[j].append((p, site))

    out = {}
    for j, group in mapped.items():
        osm_id, tags = records[j]
        shell = polygons[j]
        group.sort(key=lambda row: (
            row[0]['BLDG_NUM'] != PRIMARY.get(osm_id),
            -row[1].intersection(shell).area, row[0]['BLDG_NUM']))
        p = group[0][0]
        name = HOST.get(osm_id, label(p))
        item = {
            'name': name, 'aliases': names(tags, group, name),
            'number': p['buildingNumber'], 'code': p.get('SchedulingAbbreviation'),
            'district': districts.get(p['BLDG_NUM']), 'entrances': approaches(group, shell, doors),
        }
        out[osm_id] = {k: v for k, v in item.items() if v}
    used = sum(map(len, mapped.values()))
    count = sum(len(item.get('entrances', [])) // 2 for item in out.values())
    print(f'{used} active sites on {len(out)} OSM footprints, {count} entrances, '
          f'{len(missing)} unmatched', file=sys.stderr)
    if report:
        for number, name in sorted(missing):
            print(f'Unmatched {number} {name}', file=sys.stderr)
    return out


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path, help='OSM features from extract.py')
    parser.add_argument('output', type=Path, nargs='?')
    parser.add_argument('--report', action='store_true')
    args = parser.parse_args()
    data = json.dumps(build(args.source, args.report), ensure_ascii=False,
                      separators=(',', ':'), sort_keys=True)
    if args.output:
        args.output.write_text(data, encoding='utf-8')
    else:
        print(data)


if __name__ == '__main__':
    main()
