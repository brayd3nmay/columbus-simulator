"""Build rows of stalls alongside OSM parking aisles on mapped surface lots.

Run after baking the city: uv run scripts/parking.py features.jsonl public
"""
# /// script
# dependencies = ["shapely>=2"]
# ///
import gzip
import json
import math
from pathlib import Path
import struct
import sys

from shapely import LineString, Point, Polygon, STRtree, prepare, union_all
from roads import road

WIDTH = 2.75
DEPTH = 5.2
SKEW = .14


def collect(source, out):
    lots, aisles, blockers = [], [], []
    for f in map(json.loads, open(source)):
        t = f['tags']
        if f['id'][0] == 'a':
            if t.get('building', 'no') != 'no' or t.get('leisure') == 'stadium':
                blockers.append(Polygon(f['p'], f['holes']).buffer(.8))
            elif t.get('amenity') == 'parking' and t.get('parking', 'surface') == 'surface':
                lot = Polygon(f['p'], f['holes']).buffer(-.18)
                if lot.area > 200:
                    lots.append(lot)
        elif f['id'][0] == 'w' and 'highway' in t and (r := road(f)):
            path = LineString(f['p'])
            blockers.append(path.buffer(r['w']/2+.15, quad_segs=3))
            if t.get('service') == 'parking_aisle':
                aisles.append(path.simplify(.40))

    # Leave the lamp posts and tree trunks from the baked city clear.
    city = json.load(gzip.open(out/'city.bin'))
    for key in ['lamps', 'trees']:
        for x, z, _ in zip(*[iter(city[key])]*3):
            blockers.append(Point(x, z).buffer(.50, quad_segs=2))
    return lots, aisles, blockers


def segments(lot, nearby):
    for path in nearby:
        points = list(path.coords)
        for a, b in zip(points, points[1:]):
            if math.dist(a, b) > 8:
                yield a, b
    if nearby:
        return
    # For unmarked lots, reserve a central drive aisle and use the orientation
    # of the surrounding polygon, with room to turn at both ends.
    corners = list(lot.minimum_rotated_rectangle.exterior.coords)
    a, b = max(zip(corners, corners[1:]), key=lambda p: math.dist(*p))
    length = math.dist(a, b)
    depth = lot.minimum_rotated_rectangle.area / length
    if depth < 16.8 or length < 25:
        return
    dx, dz = (b[0]-a[0])/length, (b[1]-a[1])/length
    count = int(depth/16.8)
    for i in range(count):
        offset = depth*(i+.5)/count
        x, z = a[0]-offset*dz, a[1]+offset*dx
        yield (x+5*dx, z+5*dz), (x+(length-5)*dx, z+(length-5)*dz)


def strips(lot, nearby, blocked):
    # Test the whole painted stall against roads, paths and polygon holes.
    # Favor continuous rows on the longest sides at intersecting drive aisles.
    open_area = lot.difference(union_all(blocked))
    prepare(open_area)
    reserved = []
    for a, b in sorted(segments(lot, nearby), key=lambda s: -math.dist(*s)):
        for start, end in [(a, b), (b, a)]:
            length = math.dist(start, end)
            angle = math.atan2(end[1]-start[1], end[0]-start[0])
            dx, dz = math.cos(angle), math.sin(angle)
            count = int(length/WIDTH)
            margin = (length-count*WIDTH)/2
            nx, nz = SKEW*dx-dz, SKEW*dz+dx

            def point(i, along, depth):
                d = margin + WIDTH*(i+.5) + along
                return (start[0]+dx*d-dz*5.55+nx*depth, start[1]+dz*d+dx*5.55+nz*depth)

            def rect(i, n=1):
                l, r = -WIDTH*.5, WIDTH*(n-.5)
                h = DEPTH*.5
                return Polygon([point(i,l,-h), point(i,l,h), point(i,r,h), point(i,r,-h)])

            strip = 0
            for i in range(count+1):
                if i < count:
                    stall = rect(i)
                    if open_area.contains(stall) and not any(s.intersects(stall) for s in reserved):
                        strip += 1
                        continue
                if strip >= 2:
                    reserved.append(rect(i-strip, strip))
                    yield (*point(i-strip,0,0), round(angle*10000), strip)
                strip = 0


def main():
    out = Path(sys.argv[2])
    lots, aisles, blockers = collect(sys.argv[1], out)
    aisle_index, obstacle_index = STRtree(aisles), STRtree(blockers)
    # Some OSM lots have both a way and an enclosing parking relation.
    lots.sort(key=lambda poly: -poly.area)
    lot_index = STRtree(lots)
    rows = []
    for i, lot in enumerate(lots):
        paths = [aisles[j] for j in aisle_index.query(lot, predicate='intersects')]
        obstacles = [blockers[j] for j in obstacle_index.query(lot, predicate='intersects')]
        obstacles.extend(lots[j] for j in lot_index.query(lot, predicate='intersects') if j < i)
        rows.extend(strips(lot, paths, obstacles))
    print(len(rows), 'rows,', sum(row[-1] for row in rows), 'spaces')
    # First stall center, angle in ten-thousandths of a radian, stall count.
    (out/'parking.bin').write_bytes(b''.join(struct.pack('<ffhH', *row) for row in rows))


if __name__ == '__main__':
    main()
