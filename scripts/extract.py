"""Extract projected features from an OpenStreetMap .osm.pbf into JSON lines.

Run with uv run scripts/extract.py ohio.osm.pbf > features.jsonl
"""
# /// script
# dependencies = ["osmium==4.4.0", "shapely>=2"]
# ///
import json
import sys
import osmium as osm
from shapely import from_wkb, get_parts, box, make_valid
from shapely.geometry import Polygon, LineString, Point

WEST, NORTH, EAST, SOUTH = -3072, -4096, 3072, 4096
bounds = box(-83.012 + WEST/85400, 39.985 - SOUTH/111100,
             -83.012 + EAST/85400, 39.985 - NORTH/111100)
factory = osm.geom.WKBFactory()

def project(p):
    return [round((p[0]+83.012)*85400, 2), round((39.985-p[1])*111100, 2)]

def emit(feature, geometry):
    if not bounds.intersects(geometry):
        return
    if not geometry.is_valid:
        geometry = make_valid(geometry)
    for g in get_parts(geometry.intersection(bounds)):
        if isinstance(g, Polygon):
            p = [project(pt) for pt in g.exterior.coords]
            holes = [[project(pt) for pt in ring.coords] for ring in g.interiors]
        elif isinstance(g, LineString):
            p = [project(pt) for pt in g.coords]
            holes = []
        elif isinstance(g, Point):
            p = [project(g.coords[0])]
            holes = []
        else:
            continue
        print(json.dumps(dict(id=feature.type_str()+str(feature.id), tags=dict(feature.tags),
                              p=p, holes=holes), separators=(',', ':')))

def near(loc):
    return loc.valid() and -83.08 < loc.lon < -82.95 and 39.92 < loc.lat < 40.05

keys = ['building', 'building:part', 'highway', 'natural', 'water', 'waterway', 'landuse',
        'leisure', 'amenity', 'railway', 'man_made', 'area:highway', 'place', 'barrier']
poi_keys = ['shop', 'tourism', 'craft', 'amenity', 'leisure', 'office', 'club']
keys.extend(poi_keys)
processor = osm.FileProcessor(sys.argv[1]).with_locations('sparse_mem_array').with_areas()
for f in processor.with_filter(osm.filter.KeyFilter(*keys)):
    try:
        if f.is_node():
            if near(f.location) and (f.tags.get('natural') == 'tree' or
                    f.tags.get('highway') in ('street_lamp', 'traffic_signals', 'crossing') or 'place' in f.tags or
                    ('name' in f.tags and any(k in f.tags for k in poi_keys))):
                emit(f, Point(f.lon, f.lat))
        elif f.is_way() and len(f.nodes) >= 2 and near(f.nodes[0].location):
            if ('highway' in f.tags and f.tags.get('area') != 'yes') or 'railway' in f.tags or 'barrier' in f.tags or 'waterway' in f.tags:
                emit(f, from_wkb(factory.create_linestring(f)))
        elif f.is_area() and (any(near(r[0].location) for r in f.outer_rings()) or f.tags.get('water') == 'river'):
            emit(f, from_wkb(factory.create_multipolygon(f)))
    except (osm.InvalidLocationError, RuntimeError):
        continue
