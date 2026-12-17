"""Apply footprint-level survey evidence before writing the city tiles.

Heights are metres from each building's level foundation. City positions
are easting and southing in the same local grid as the terrain and OSM.
The data bundle contains no names of property owners or parcel identifiers.
"""
from collections import Counter
import json
import math
from pathlib import Path

from PIL import ImageColor

from roads import number


# Some OSM polygons enclose a large podium and a relatively small tower.
# Published drawings, street elevations and model measurements take
# precedence over automated fits, particularly for post-flight construction.
LANDMARKS = {
    'a86795968': (76.6, 24), 'a86795970': (76.45, 24),
    'a1769411296': (125, 26), 'a739555074': (90.5, 21),
    'a308409606': (64.8, 12), 'a782094410': (23.2, 4),
    'a308409134': (25.4, 5),
    'a308408822': (25.8, 4),
    'a783201284': (12.6, 2), 'a961480500': (8.2, 2),
    'a3121807168': (7.6, 2), 'a783199046': (7.5, 2),
    'a3121854264': (5.35, 1), 'a1095491626': (6.70, 2),
    'a308409290': (34.2, 3), 'a308408840': (16.2, 2),
    'a308409532': (8.55, 1), 'a60345126': (39.75, 4),
    'a308408916': (10.58, 1), 'a1007778322': (13.24, 2),
    'a317529148': (19.75, 4), 'a308408828': (42.12, 11),
    'a308409648': (22.25, 2), 'a1058976782': (12.1, 2),
    'a1058976796': (12.71, 2), 'a1393502350': (16.72, 2),
    'a1143408290': (17.6, 2), 'a1143408292': (3, 1), 'a1143408294': (3, 1),
    'a2230566516': (12, 2), 'a2295434562': (6.8, 1),
    'a1143408296': (14.4, 2), 'a1143408302': (3.9, 1),
    'a1143408298': (5, 1), 'a1143408300': (5, 1),
    'a1143408308': (10.8, 2), 'a1143408310': (5.9, 1),
    'a1143408378': (9.9, 2), 'a1143408380': (5.8, 1),
}
FINISHES = {
    'brick': 0, 'stone': 1, 'glass': 2, 'concrete': 3, 'siding': 4,
    'stucco': 5, 'metal': 6, 'block': 7, 'masonry': 0, 'tile': 1, 'mixed': 8,
}
OUTBUILDINGS = {'garages', 'garage', 'shed', 'hut', 'outbuilding', 'carport'}
RESIDENTIAL = {'house', 'detached', 'residential', 'terrace', 'semidetached_house'}
APARTMENTS = {'apartments', 'apartment', 'dormitory', 'condominium', 'hotel'}
SHOPS = {'retail', 'retail_residential', 'retail_office', 'restaurant', 'bar',
         'downtown_row', 'supermarket', 'commercial'}


def color(value):
    if not value:
        return None
    try:
        r, g, b = ImageColor.getrgb(value)[:3]
        return (r << 16) + (g << 8) + b
    except ValueError:
        return None


def meters(value):
    return number(value) * (.3048 if 'ft' in value or "'" in value else 1)


def make_roof(p, shape, ridge, eaves):
    # The longest edge is a fallback axis only where the scan has no fit.
    a, b = max(zip(p, p[1:] + p[:1]), key=lambda edge: math.dist(*edge))
    return dict(f=shape, a=round(math.atan2(b[1]-a[1], b[0]-a[0]), 5),
                e=round(eaves, 2), h=round(ridge, 2))


def design(tags, record, height, levels, area, style):
    """Window rhythm / trim family and the wall finish are independent."""
    kind, use = tags['building'], record.get('s', '')
    year = record.get('y') or number(tags.get('start_date', ''))
    if kind == 'parking' or use == 'parking' or tags.get('parking') == 'multi-storey':
        return 3, 0
    if kind in OUTBUILDINGS or record.get('k') in OUTBUILDINGS:
        return 5, 6
    if kind in ('industrial', 'warehouse') or use in ('industrial', 'warehouse', 'storage', 'workshop'):
        return 5, 5
    if record.get('k') == 'house' or (kind in RESIDENTIAL and levels <= 3 and area < 325):
        return 4, 1 if (1880 <= year < 1945 or use in ('old_style', 'colonial', 'bungalow')) else 2
    if kind in APARTMENTS or use in APARTMENTS:
        return (0 if year and year < 1960 else 1), 3
    if (height > 40 and (not year or year >= 1955)) or tags.get('building:material') == 'glass':
        return 2, 0
    if kind in SHOPS or use in SHOPS:
        return (0 if year and year < 1950 else min(style, 1)), 4
    if year and year < 1940:
        return 0, 0
    return style, 0


class Architecture:
    def __init__(self, appraisal=None, profiles=None, colors=None, campus=None):
        def load(path):
            return json.loads(Path(path).read_bytes()) if path and path != '-' else {}

        self.appraisal = load(appraisal)
        self.profiles = load(profiles)
        self.colors = load(colors)
        self.campus = load(campus)
        self.bridges = load(Path(__file__).with_name('data') / 'overhead.json')
        self.projects = load(Path(__file__).with_name('data') / 'construction.json')
        self.seen = Counter()
        self.stats = Counter()

    def apply(self, b, f, polygon):
        identity = b['id']
        key = f'{identity}#{self.seen[identity]}'
        self.seen[identity] += 1
        tags = f['tags']
        record = self.appraisal.get(identity, {})
        scan = self.profiles.get(key) or self.profiles.get(identity)
        link = self.bridges.get(identity)
        university = self.campus.get(identity)
        if university:
            b['campus'] = university
            b['name'] = university['name']
        project = self.projects.get(identity, {})
        if project.get('name'):
            b['name'] = project['name']
        if record:
            self.stats['appraisal'] += 1
        if record.get('m'):
            self.stats['finish'] += 1
        if record.get('n'):
            self.stats['storeys'] += 1

        height = meters(tags.get('height', ''))
        levels = number(tags.get('building:levels', '')) or record.get('n', 0)
        shape = tags.get('roof:shape')
        home = record.get('k') == 'house' or tags['building'] in RESIDENTIAL
        h = b['h']
        profile = None
        if link:
            h = link['roofHeight']
            b['minHeight'] = link['minHeight']
            if link.get('kind') == 'canopy':
                b['canopy'] = True
            levels = max(1, round((h - b['minHeight']) / 3.5))
        elif project.get('h'):
            h = project['h']
            levels = project.get('levels') or levels
            self.stats['recent construction'] += 1
        elif identity in LANDMARKS:
            h, levels = LANDMARKS[identity]
        elif scan and (not height or abs(scan['h'] - height) < max(1.2, height * .12)):
            # The laser profiles measure both eaves and ridges. Preserve
            # explicit OSM heights, scaling the vertical relief if necessary.
            self.stats['survey'] += 1
            h = height or scan['h']
            if scan['f'] != 'flat':
                profile = {k: scan[k] for k in ('f','e','a','t','r','tiers','p','i','w') if k in scan}
                if height and height != scan['h']:
                    scale = height / scan['h']
                    profile['e'] = round(profile['e'] * scale, 2)
                    for tier in profile.get('tiers', []):
                        tier['h'] = round(tier['h'] * scale, 2)
                    p = profile.get('p', [])
                    for j in range(1, len(p), 3):
                        p[j] = round(p[j] * scale, 2)
        elif height:
            h = height
        elif record.get('h'):
            h = record['h'] + .45
        elif levels and home:
            h = min(max(h, levels * 2.7 + .5), levels * 3.45 + 4.2)
        elif record.get('k') in OUTBUILDINGS:
            h = min(h, 5.5)
        if (not scan and not link and not project and identity not in LANDMARKS and
                (shape in ('hipped', 'gabled', 'saltbox') or (not shape and b['gable'] and home))):
            if not (height or tags.get('county:height')):
                h = max((levels or 1) * 3 + 2, h)
            e = max(2.35, h - min(3.1, h * .31))
            if h - e > .25:
                profile = make_roof(list(polygon.exterior.coords)[:-1],
                                    'hip' if shape == 'hipped' else 'gable', h, e)

        h = round(max(1.75, min(250, h)), 2)
        b['h'] = h
        b['gable'] = bool(profile and profile['f'] != 'step')
        if profile:
            b['profile'] = profile
        self.stats[profile['f'] if profile else 'flat'] += 1
        if not link and (base := number(tags.get('building:min_level', ''))):
            b['minHeight'] = round(min(h-1, base*3.4), 2)
            levels = max(1, levels - base)
        wall = (profile['e'] if profile and profile['f'] != 'step' else h) - b.get('minHeight', 0)
        if not levels or (wall / levels < 2.05 and not number(tags.get('building:levels', ''))):
            levels = round(wall / (3.0 if home else 3.65))
        b['l'] = max(1, int(levels))
        style, trim = design(tags, record, h, b['l'], polygon.area, b['s'])
        if 'minHeight' in b:
            style, trim = (5 if b.get('canopy') else 2), 7
        b['s'] = style
        fallback = {0:0, 1:1, 2:2, 3:3, 4:4, 5:6}[style]
        finish = FINISHES.get(tags.get('building:material') or record.get('m'), fallback)
        # A small exact integer carries the finish, trim, and masonry sixths.
        b['detail'] = finish + 16 * trim + 128 * record.get('p', 0)
        roof = self.colors.get(key) or self.colors.get(identity)
        roof_color = color(tags.get('roof:colour'))
        if roof and roof_color is None:
            roof_color = int(roof, 16)
        if roof_color is not None:
            b['roofColor'] = roof_color
            self.stats['roof color'] += 1
        wall_color = color(tags.get('building:colour'))
        if wall_color is not None:
            b['wallColor'] = wall_color
        return b
