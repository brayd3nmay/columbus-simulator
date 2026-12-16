"""Convert highway centerlines into traffic and rendering data."""
import re
from shapely.geometry import LineString

WIDTHS = dict(motorway=10, trunk=10, primary=13.2, secondary=10, tertiary=8,
              residential=6.8, living_street=5, unclassified=7, pedestrian=5,
              service=4, track=3, footway=1.9, path=2.2, cycleway=2.8, steps=2)
PATHS = {'footway', 'path', 'steps', 'cycleway', 'pedestrian', 'track'}

def number(s, default=0):
    m = re.match(r'([0-9]+(?:\.[0-9]+)?)', s.strip())
    return float(m.group(1)) if m else default

def flat(points):
    return [round(v, 1) for pt in points for v in pt]

def road(f):
    t = f['tags']
    kind = t.get('highway', '')
    if kind not in WIDTHS and not kind.endswith('_link'):
        return None
    if t.get('tunnel') in ('yes','building_passage') or t.get('indoor') == 'yes' or t.get('location') == 'underground':
        return None
    one = t.get('oneway') in ('1','yes','-1') or kind == 'motorway' or t.get('junction') == 'roundabout'
    lanes = number(t.get('lanes',''))
    w = WIDTHS.get(kind, 5)
    if kind == 'service' and t.get('service') == 'parking_aisle':
        w = 5
    if lanes:
        w = max(lanes*3.3, 3.6 if one else 5)
    elif one and kind in ('secondary','primary','tertiary','residential'):
        w *= .65
    # Many Columbus alleys are tagged for both directions despite sharing
    # one narrow strip of pavement. Keep surveyed widths when available.
    if kind == 'service' and (t.get('service') == 'alley' or t.get('name', '').endswith(' Alley')):
        w = min(w, WIDTHS['service'])
    width = t.get('width','')
    w = number(width, w)
    if 'ft' in width or "'" in width:
        w *= .3048
    w = max(1, min(w, 26))
    pts = f['p'][::-1] if t.get('oneway') == '-1' else f['p']
    line = LineString(pts)
    if kind in PATHS:
        line = line.simplify(.2)
    if line.length < .1:
        return None
    r = dict(p=flat(line.coords), w=round(w,1), kind=kind, one=one,
             bridge=t.get('bridge','no') != 'no')
    if t.get('name'):
        r['name'] = t['name']
    if kind in PATHS and (t.get('footway')=='crossing' or t.get('cycleway')=='crossing'):
        r['crossing'] = t.get('crossing','unmarked')
    return r


def refine_roads(roads):
    """Fit traffic and asphalt to narrow blocks before painting the surface.

    The city's 2025 orthophotos show several streets much narrower than the
    default lane count implies. Check their endpoints in projected metres so
    corrections apply only to the surveyed blocks, including unnamed alleys.
    https://maps.columbus.gov/arcgis/rest/services/Imagery/Imagery2025/MapServer
    """
    widths = {
        (1442.2, 3640.1, 1962.9, 3671.9): 3.1,  # East Blenkner Street (w398624737)
        (-5.6, 3138.4, -17.2, 3064.7): 2.9,  # BrewDog alley (w933707928)
        (1751.5, 3659.4, 1743.1, 3816.4): 2.7,  # Cedar Alley (w21421516)
        (1701.8, 3597.9, 1688.9, 3811.9): 2.8,  # Dixon Alley (w21373762)
        (1641.1, 3595.6, 1615.8, 3986.7): 3.1,  # Macon Alley (w21374359)
        (1615.7, 3594.6, 1605.4, 3767.3): 3.3,  # Fieser Street (w21384732)
        (1555.1, 3594.1, 1543.5, 3801.7): 3.1,  # Oscar Alley (w21389899)
        (1528.6, 3645.3, 1508.4, 3979.0): 2.9,  # Rader Alley (w21363213)
        (2301.1, 1959.7, 2366.7, 1949.5): 5.4,  # Kiefer Avenue (w21395516)
        (2657.1, 1519.5, 2875.8, 1469.9): 5.8,  # Edward Street (w172669867)
        (-2628.6, 1556.9, -2622.1, 1443.3): 5.6,  # Ridge Street access (w1272632024)
        (2095.8, -992.6, 1892.0, -1335.7): 5.5,  # Essex Avenue (w234112227)
        (1036.3, 282.9, 1016.8, 148.3): 5.2,  # Hamlet Street (w764140423)
        (2161.1, 3810.1, 2521.0, 3828.9): 5.2,  # South Lane (w21413780)
        (2294.6, 3704.9, 2288.2, 3816.9): 5.4,  # South Washington Avenue (w594199958)
        (2111.2, 3703.3, 2113.4, 3668.1): 5.0,  # Lathrop Street (w1201624462)
        (1515.8, 3856.2, 1570.2, 3859.2): 4.0,  # East Willow Street (w1324579146)
        (1704.6, -239.6, 1561.6, -245.4): 5.2,  # English Way (w21361090)
        (528.6, -3998.8, 533.5, -4096.0): 5.0,  # Druid Street (w21361471)
        (-947.9, 3560.2, -902.1, 3836.6): 5.2,  # Martin Avenue (w21417875)
        (2105.0, 3807.6, 2161.1, 3810.1): 5.0,  # South Lane (w1276672897)
        (909.9, 954.0, 978.8, 943.4): 5.0,  # Brickel Street (w21414356)
        (1868.4, 3824.8, 1858.2, 4000.6): 5.1,  # Jaeger Street (w21383700)
        (1387.6, 4096.0, 1434.7, 4089.0): 5.2,  # Stimmel Street (w21374991)
        (2116.7, -152.6, 1955.6, -159.9): 15.0,  # East 5th Avenue (w1456888330)
        (965.9, 945.2, 975.3, 1012.9): 5.4,  # Henrietta Street (w21421897)
        (1981.6, 3832.7, 1972.0, 4006.0): 5.4,  # Brust Street (w21414441)
    }
    # Additional survey points inside long edges. Their exact endpoints keep
    # replacement geometry from being applied to later street realignments.
    bends = {
        (2301.1, 1959.7, 2364.7, 1950.6): (2319.1, 1958.6, 2339.5, 1955.7),
        (2821.1, 1482.5, 2875.8, 1469.9): (2845.9, 1475.3, 2864.0, 1471.1),
        (-2628.6, 1556.9, -2626.0, 1509.9): (-2629.4, 1548.4, -2628.8, 1538.0),
        (2083.9, -1105.7, 2066.1, -1146.4): (2082.4, -1111.8, 2077.1, -1123.6),
        (1034.7, 272.2, 1026.5, 218.9): (1034.3, 265.7, 1032.8, 255.6),
        (2400.2, 3822.8, 2501.1, 3828.1): (2428.5, 3823.5, 2466.8, 3825.5),
        (2111.2, 3703.3, 2112.7, 3681.1): (2111.6, 3693.3, 2112.2, 3684.6),
        (1515.8, 3856.2, 1562.4, 3858.8): (1521.9, 3856.1, 1553.1, 3857.8),
        (1698.1, -239.9, 1629.2, -242.7): (1689.2, -240.8, 1667.1, -241.7),
        (-940.2, 3607.1, -932.6, 3653.4): (-937.4, 3626.1, -934.5, 3643.3),
        (1860.6, 3960.0, 1858.2, 4000.6): (1859.7, 3970.1, 1858.5, 3990.4),
    }
    for r in roads:
        p = r['p']
        width = widths.get((p[0], p[1], p[-2], p[-1]))
        if width is None or r['kind'] in PATHS:
            continue
        r['w'] = min(r['w'], width)
        # A truck turning from Mohawk also needs more than the 5.5 m between
        # the two houses on Willow. Keep local access outside through traffic.
        if width <= 4:
            r['kind'] = 'service'
        line = p[:2]
        for i in range(2, len(p), 2):
            line.extend(bends.get(tuple(p[i-2:i+2]), ()))
            line.extend(p[i:i+2])
        r['p'] = line

    # Recenter the tightest blocks in German Village. Apply the same northing
    # to every incident way so alleys and intersections remain connected.
    northing = {
        (1552.2, 3646.5): 3646.2, (1575.5, 3648.1): 3647.6,
        (1583.2, 3648.6): 3648.0, (1590.5, 3649.1): 3648.4,
        (1612.3, 3650.8): 3649.8, (1638.0, 3652.3): 3651.5,
        (1660.3, 3653.5): 3652.8, (1667.4, 3654.0): 3653.3,
        (1675.3, 3654.3): 3653.6, (1698.2, 3656.7): 3655.7,
        (1709.7, 3657.3): 3656.1, (1744.1, 3659.0): 3657.8,
        (1751.5, 3659.4): 3658.2, (1805.6, 3662.2): 3661.2,
        (1807.8, 3662.6): 3661.6, (1840.2, 3664.5): 3663.8,
        (2237.1, 3814.3): 3813.9, (2288.2, 3816.9): 3816.2,
        (1562.4, 3858.8): 3858.4,
    }
    for r in roads:
        p = r['p']
        for i in range(0, len(p), 2):
            p[i+1] = northing.get((p[i], p[i+1]), p[i+1])


def clear_portals(roads):
    """After painting the pavement, start vehicles clear of the I-670 Cap.

    The two motorway carriageways and their exit ramps emerge obliquely
    from the High Street buildings. Leave space for the rear of a 9.8 m
    vehicle in the innermost lane. The approach asphalt stays continuous.
    """
    exits = {
        (737.2, 1197.9, 691.5, 1225.1): (730.4, 1201.9),
        (735.4, 1186.3, 714.3, 1200.4): (730.6, 1189.5),
        (798.8, 1188.0, 942.5, 1105.6): (805.5, 1184.2),
        (800.5, 1199.3, 812.4, 1193.6): (805.5, 1196.9),
    }
    for r in roads:
        if r['kind'] in ('motorway', 'motorway_link'):
            p = r['p']
            start = exits.get(tuple(p[:4]))
            if start:
                p[:2] = start


if __name__ == '__main__':
    import sys, json
    for line in sys.stdin:
        f = json.loads(line)
        if f['id'][0]=='w' and 'highway' in f['tags'] and (r := road(f)):
            print(json.dumps(dict(id=f['id'], **r)))
