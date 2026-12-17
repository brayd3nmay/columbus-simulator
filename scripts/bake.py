"""Bake local OSM features into compact city data, surface color and shadow maps.

Usage: uv run scripts/bake.py features.jsonl public roofs.jsonl [appraisal.json profiles.json roofcolor.json campus.json canopy.json]
"""
# /// script
# dependencies = ["opencv-python-headless", "numpy", "shapely>=2", "mapbox-earcut", "pillow"]
# ///
import gzip
import json
import math
from pathlib import Path
import random
import sys
import cv2
import numpy as np
from PIL import Image
from shapely.geometry import Polygon, Point
from shapely import STRtree
from shapely.geometry.polygon import orient
import mapbox_earcut as earcut
from roads import road, PATHS, flat, number, refine_roads, clear_portals
from architecture import Architecture

W, H = 6144, 8192
ORIGIN = np.array([W//2, H//2])
rng = random.Random(606)
DIR = Path(sys.argv[2])

def pixels(pts, scale=1):
    return np.rint((np.asarray(pts)+ORIGIN)*scale).astype(np.int32)

def poly(img, f, color, scale=1):
    cv2.fillPoly(img, [pixels(r,scale) for r in [f['p'], *f['holes']]], color)

def unpack(f):
    return np.array(f['p']).reshape(-1,2)

def line(img, pts, w, color, scale=1):
    cv2.polylines(img, [pixels(pts,scale)], False, color, max(1,round(w*scale)))

def classify(t):
    land, natural = t.get('landuse'), t.get('natural')
    leisure, amenity = t.get('leisure'), t.get('amenity')
    if natural=='water' or t.get('waterway')=='riverbank' or land=='reservoir':
        return 'water'
    if leisure in ('pitch','track','swimming_pool','playground'):
        return 'sport'
    if land=='forest' or natural in ('wood', 'scrub', 'tree_row'):
        return 'wood'
    if land in ('grass','meadow','recreation_ground','village_green','allotments','cemetery') or natural in ('grassland','heath') or leisure in ('park','garden','golf_course','dog_park'):
        return 'lawn'
    if amenity=='parking' and t.get('parking','surface') in ('surface','street_side'):
        return 'parking'
    if land in ('commercial','industrial','retail','railway','brownfield','construction'):
        return 'city'
    if 'area:highway' in t or (t.get('area')=='yes' and 'highway' in t) or t.get('place')=='square':
        return 'plaza'
    return None

def align_high_street(roads, nodes):
    # The five-lane surface at E 18th clips the east sidewalk. Ease the
    # centreline west, keeping all approaching roads joined at shared nodes.
    shift = {}
    for r in roads:
        if r.get('name') == 'North High Street':
            for x, z in zip(r['p'][::2], r['p'][1::2]):
                if 270 < x < 300 and -2065.6 < z < -1937.5:
                    shift[x, z] = round(x - 1.8 * min(1, (z + 2065.6)/35.5, (-1937.5 - z)/31.7), 1)
    for r in roads:
        p = r['p']
        for i in range(0, len(p), 2):
            p[i] = shift.get((p[i],p[i+1]), p[i])
    for n in nodes:
        if n['tags'].get('highway') in ('traffic_signals','street_lamp'):
            x, z = n['p'][0]
            n['p'][0][0] = shift.get((round(x,1), round(z,1)), x)

def parse():
    buildings, roads, nodes, rails = [], [], [], []
    land = {k:[] for k in ('city','lawn','wood','sport','parking','plaza','water')}
    for row in open(sys.argv[1]):
        f = json.loads(row)
        t = f['tags']
        kind = f['id'][0]
        if kind=='a' and t.get('building') not in (None,'no'):
            if t.get('location')!='underground' and t['building'] not in ('roof','canopy'):
                buildings.append(f)
        elif kind=='a' and (category:=classify(t)):
            land[category].append(f)
        elif kind=='w' and 'highway' in t and (r:=road(f)):
            roads.append(r)
        elif kind=='w' and t.get('railway')=='rail':
            rails.append(f)
        elif kind=='n':
            nodes.append(f)
    align_high_street(roads, nodes)
    refine_roads(roads)
    roads.sort(key=lambda r: (r['bridge'], r['kind'] not in PATHS, r['w']))
    return buildings, roads, land, nodes, rails

def polygon_data(f, tolerance):
    g = Polygon(f['p'], f['holes']).buffer(0).simplify(tolerance)
    if g.geom_type != 'Polygon' or g.area < 3:
        return None
    g = orient(g)
    rings = [list(r.coords)[:-1] for r in [g.exterior,*g.interiors]]
    vertices = np.concatenate(rings)
    ends = np.cumsum([len(r) for r in rings], dtype=np.uint32)
    indices = earcut.triangulate_float64(vertices, ends).tolist()
    return g,flat(vertices),indices,ends[:-1].tolist()

def surface(land, roads, rails):
    # Supersample before compression, especially for thin paths and curbs.
    tex = np.full((H*2,W*2,3), [131,152,90], np.uint8)
    colors = dict(city=(155,149,139), lawn=(121,157,74), wood=(76,120,63),
                  sport=(86,148,87), parking=(101,103,108), plaza=(187,179,163), water=(43,100,120))
    mask = np.zeros((H,W),np.uint8)
    for k,fs in land.items():
        for f in fs:
            color = colors[k]
            if k=='sport':
                sport=f['tags'].get('sport','')
                color = dict(tennis=(73,129,147),basketball=(164,103,79),
                             swimming=(59,181,208),running=(165,90,66)).get(sport,color)
                if f['tags'].get('leisure')=='track':
                    color = (164,87,74)
            poly(tex,f,color,2)
            poly(mask,f,dict(city=1,lawn=2,wood=3,sport=4,parking=5,plaza=6,water=7)[k])
    for rail in rails:
        for w,c in [(4,(110,105,93)),(2,(69,66,63)),(.75,(152,145,132))]:
            line(tex,rail['p'],w,c,2)
        line(mask,rail['p'],5,10)
    for paths in [True, False]:
        group = [r for r in roads if (r['kind'] in PATHS)==paths]
        for r in group:
            w = r['w']
            pts = unpack(r)
            if not paths and r['kind']!='service':
                highway = r['kind'].startswith(('motorway','trunk'))
                line(tex,pts,w+(1 if highway else 3),(166,163,151),2)
                line(tex,pts,w+.8,(207,198,177),2)
            line(mask,pts,w+(1 if paths else 2),8 if paths else 9)
        for r in group:
            color = (191,182,162) if paths else (73,77,82)
            if r['kind']=='service':
                color = (97,98,99)
            if r['kind']=='cycleway':
                color = (128,128,113)
            line(tex,unpack(r),r['w'],color,2)
    rgb = cv2.resize(tex,(W,H),interpolation=cv2.INTER_AREA)
    image = Image.fromarray(rgb)
    image.putalpha(Image.fromarray(np.where(mask==7,0,255).astype('uint8')))
    image.save(DIR/'ground.webp',quality=91,method=4)
    image.resize((W//2,H//2),Image.Resampling.BOX).save(DIR/'ground-small.webp',quality=91,method=4)
    return mask

def match_roofs(fs, path):
    # County elevations are peak roof heights. Keep OSM's heights and levels
    # wherever given, and require both a spatial match and comparable area.
    roofs = [json.loads(row) for row in open(path)]
    index = STRtree([Point(x,z) for x,z,*_ in roofs])
    count = 0
    for f in fs:
        t = f['tags']
        if 'height' in t or 'building:levels' in t:
            continue
        poly = Polygon(f['p'],f['holes'])
        if poly.area < 40:
            continue
        for idx in index.query(poly,predicate='contains'):
            _,_,h,area = roofs[idx]
            if .55 < area/poly.area < 1.7 and 2.5<h<205:
                t['county:height'] = str(h)
                count += 1
                break
    print(count, 'county heights matched')

def building_data(f, architecture):
    data = polygon_data(f,.40)
    if not data:
        return None
    g,p,i,holes = data
    x,z = g.centroid.coords[0]
    t=f['tags']
    campus = -1650<x<300 and -2700<z<-650
    core = 400<x<1650 and 1600<z<3200
    kind=t['building']
    levels=number(t.get('building:levels',''))
    h=number(t.get('height',t.get('county:height','')))
    if 'ft' in t.get('height','') or "'" in t.get('height',''):
        h *= .3048
    house=kind in ('house','detached','residential','terrace','semidetached_house') or (g.area<260 and not core and not campus)
    if not h:
        if levels:
            h = levels * (3.1 if house else 3.8) + .55
        elif g.area<60 or kind in ('shed','garage','garages','hut'):
            h=3.5
        elif house:
            h=rng.choice([4.8,6.4,6.7,7.4,8])
        elif kind in ('industrial','warehouse','retail','supermarket'):
            h=rng.uniform(6,10)
        elif kind in ('apartments','dormitory','hotel','parking'):
            h=rng.randint(3,6)*3.5
        elif core or campus:
            h=rng.randint(3,6)*3.8 if g.area>500 else rng.uniform(6,11)
        else:
            h=rng.randint(2,4)*3.6
    h=round(min(max(2,h),220),1)
    # 0 brick, 1 stone, 2 glass curtain wall, 3 garage, 4 siding, 5 utility.
    style = rng.choice([0,0,1,1,2]) if core else rng.choice([0,0,0,1])
    mat=t.get('building:material')
    if house:
        style = rng.choice([0,1,4,4])
    if h>42 or mat=='glass':
        style=2
    if mat=='brick':
        style=0
    if kind=='parking' or t.get('parking')=='multi-storey':
        style=3
    if kind in ('industrial','warehouse','garage','shed','garages') or g.area < 65:
        style=5
    b = dict(id=f['id'],p=p,i=i,holes=holes,h=h,l=int(levels or max(1,round(h/3.6))),s=style,
             gable=house and 55<g.area<300 and h<10, name=t.get('name',''))
    return architecture.apply(b, f, g)

def sample_line(r, gap):
    pts=unpack(r)
    offset = gap*.5
    for a,b in zip(pts, pts[1:]):
        dx,dz=b-a
        d=math.hypot(dx,dz)
        while offset<d:
            x,z=a+(b-a)*(offset/d)
            yield x,z,dx/d,dz/d
            offset+=gap
        offset-=d

def populate(mask, buildings, nodes, roads, canopy=None):
    # Separate baked channels provide contact shadows, projected shadows and pools of light.
    ao = np.zeros((H,W),np.uint8)
    shadow = np.zeros_like(ao)
    light = np.zeros_like(ao)
    lamps, trees = [], []
    for b in buildings:
        pts = pixels(unpack(b))
        rings = np.split(pts,b['holes']) if b['holes'] else [pts]
        cv2.fillPoly(mask,rings,11)
        cv2.fillPoly(ao,rings,255)
        h = 34 if b['id']=='a3278381' else b['h']
        # Sweep the silhouette toward the north-east.
        delta = np.rint([h*.62, -h*.94]).astype(np.int32)
        cv2.fillPoly(shadow,[r+delta for r in rings],255)
        for ring in rings:
            upper=ring+delta
            for i in range(len(ring)):
                cv2.fillConvexPoly(shadow, np.array((ring[i-1],ring[i],upper[i],upper[i-1])),255)
        if b['id']=='a3278381':
            cv2.fillPoly(mask,[rings[0]],11)
    # The inventory already enforces spacing, even in groves with overlapping
    # crowns. Only thin the unsurveyed fallback. Preserve the seeded lamp layout.
    def tree(x,z,h, surveyed=False):
        # Do not generate trees across the COSI or South High St entrances.
        if (x-1144.5)**2+(z-3799.8)**2 < .5 or (389<x<418 and abs(z-2817+.15*(x-403))<5.3):
            return
        # Some old OSM tree positions fall inside the new west-campus courts.
        if any((x-u)**2+(z-v)**2<6 for u,v in
               ((-662,-1584),(-717,-1624),(-683,-1606),(-720,-1677))):
            return
        if not surveyed and ((x+42)/161)**2+((z+1608)/62)**2<1 and rng.random() < .85:
            return
        if not surveyed and canopy is not None:
            return
        u,v = round(x)+W//2,round(z)+H//2
        if 0<=u<W and 0<=v<H and mask[v,u]<4:
            if not surveyed:
                cv2.circle(mask,(u,v),max(3,round(h*.57)),12,-1)
            cv2.circle(ao,(u,v),round(h*.34),142,-1)
            cv2.ellipse(shadow,(u+round(h*.4),v-round(h*.64)),
                        (round(h*.38),round(h*.55)),30,0,360,207,-1)
            trees.extend([round(x,1),round(z,1),round(h,1)])
    def lamp(x,z,h):
        # Keep the sightline between the Browning Amphitheater seats and stage clear.
        if abs(x+131.4)<.15 and abs(z+1420.7)<.15:
            x,z = -124,-1428
        if -200 < x < 180 and abs(z+1622.2+.1557*x)<4:
            return
        u,v = round(x)+W//2,round(z)+H//2
        if 0<=u<W and 0<=v<H and mask[v,u] not in (7,9,10,11) and not light[v,u]:
            cv2.circle(light,(u,v),round(h*.91),255,-1)
            lamps.extend([round(x,1),round(z,1),h])
    for n in nodes:
        if n['tags'].get('natural')=='tree':
            tree(*n['p'][0],rng.uniform(7.5,16))
        elif n['tags'].get('highway')=='street_lamp':
            lamp(*n['p'][0],6)
    for r in roads:
        k=r['kind']
        if k in PATHS:
            for x,z,dx,dz in sample_line(r,32):
                if -1200<x<360 and -2400<z<-1100 and rng.random()>.4:
                    lamp(x+dz*(r['w']/2+.7),z-dx*(r['w']/2+.7),4.2)
            continue
        if k in ('service','unclassified','living_street'):
            continue
        express=k.startswith(('motorway','trunk'))
        sign=1
        for x,z,dx,dz in sample_line(r,50 if express else 32):
            sign=-sign
            d=sign*(r['w']*.5+1)
            lamp(x+d*dz,z-d*dx,10 if express else 7.5)
        if express or r['bridge']:
            continue
        for x,z,dx,dz in sample_line(r,13):
            for s in [-1,1]:
                if rng.random()<.68:
                    d=s*(r['w']*.5+rng.uniform(2.5,5.5))
                    tree(x+d*dz,z-d*dx,rng.uniform(6.4,12.8))
    if canopy is not None:
        for x,z,h in canopy:
            tree(x,z,h,True)
    else:
        for _ in range(450000):
            u,v=rng.randrange(W),rng.randrange(H)
            k=mask[v,u]
            if k==3 or k==2 and rng.random()<.10 or k==0 and rng.random()<.058:
                tree(u-W//2,v-H//2,rng.uniform(8,18))
    def soft(a,sigma):
        return cv2.GaussianBlur(cv2.resize(a,(W//2,H//2),interpolation=cv2.INTER_AREA),(0,0),sigma)
    ao = cv2.addWeighted(soft(ao,1.2),.62,soft(ao,4),.38,0)
    layers = np.dstack((ao, soft(shadow,.94), soft(light,2.4)))
    image = Image.fromarray(layers)
    image.save(DIR/'lighting.webp',quality=88)
    image.resize((W//4,H//4),Image.Resampling.BOX).save(DIR/'lighting-small.webp',quality=88,method=4)
    return lamps,trees

def main():
    fs,roads,land,nodes,rails=parse()
    architecture = Architecture(*sys.argv[4:8])
    canopy = json.loads(Path(sys.argv[8]).read_text()) if len(sys.argv)>8 else None
    # Where a newer image shows a building shorter than the planned parcel
    # (or a new apartment block on a formerly vacant lot), use its surveyed
    # outline in the model, collision mesh, tree exclusion and shadow maps.
    by_id = {f['id']:f for f in fs}
    additions = []
    for identity, project in architecture.projects.items():
        if 'outline' not in project:
            continue
        if identity not in by_id:
            by_id[identity] = dict(id=identity, tags={'building':'apartments'})
            additions.append(by_id[identity])
        by_id[identity].update(p=project['outline'], holes=[])
    print(len(fs), 'footprints,',len(roads),'roads')
    if len(sys.argv)>3:
        match_roofs(fs, sys.argv[3])
    # OSU's demolition layer confirms the two former storage sheds are gone.
    retired = {'a918468864', 'a884416704'}
    # Planning outlines are not exterior walls or pedestrian obstacles.
    retired.update(k for k, v in architecture.projects.items() if v['status'] == 'planned')
    buildings = [b for f in fs if (b:=building_data(f, architecture)) and b['id'] not in retired]
    # Keep deterministic street furniture and foliage when adding infill.
    state = rng.getstate()
    buildings.extend(b for f in additions if (b:=building_data(f, architecture)))
    rng.setstate(state)
    print('Architectural matches and forms', dict(architecture.stats))
    water = []
    for f in land['water']:
        if data:=polygon_data(f,.25):
            _,p,i,holes=data
            water.append(dict(p=p,i=i,holes=holes))
    mask = surface(land, roads, rails)
    lamps,trees = populate(mask,buildings,nodes,roads,canopy)
    clear_portals(roads)
    print(len(buildings),'buildings,',len(lamps)//3,'lamps,',len(trees)//3,'trees,',len(water),'water features')
    data = dict(buildings=buildings,roads=[r for r in roads if r['kind'] not in PATHS],
                signals=flat(n['p'][0] for n in nodes if n['tags'].get('highway')=='traffic_signals'),
                paths=[r for r in roads if r['kind'] in PATHS],
                water=water, lamps=lamps, trees=trees)
    payload = json.dumps(data,separators=(',',':')).encode()
    (DIR/'city.bin').write_bytes(gzip.compress(payload,compresslevel=7,mtime=0))

if __name__=='__main__':
    main()
