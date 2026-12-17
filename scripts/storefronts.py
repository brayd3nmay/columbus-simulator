"""Place businesses on public-facing walls of their mapped Columbus buildings.

uv run scripts/storefronts.py features.jsonl permits.jsonl public
"""
# /// script
# dependencies = ["shapely>=2"]
# ///
import gzip
import json
import math
import re
import sys
import unicodedata
from collections import Counter, defaultdict
from datetime import date, datetime, timezone
from difflib import SequenceMatcher
from pathlib import Path

from shapely import LineString, Point, Polygon, STRtree

out = Path(sys.argv[3])
data = Path(__file__).parent / 'data'
city = json.load(gzip.open(out/'city.bin'))
bars = {'bar', 'pub', 'biergarten', 'nightclub', 'music_venue'}
cafes = {'cafe', 'ice_cream', 'coffee', 'bakery', 'pastry', 'tea', 'bubble_tea'}
shops = {'pharmacy', 'marketplace'}
restaurants = {'restaurant', 'fast_food', 'food_court'}
permit_types = {
    'RESTAURANT': 'Restaurant', 'BAR': 'Bar', 'PIZZA SHOP': 'Restaurant', 'BAKERY': 'Cafe',
    'CARRYOUT': 'Shop', 'RETAIL SHOP': 'Shop', 'COFFEE SHOP': 'Cafe', 'GROCERY STORE': 'Shop',
}
# Signs on special architecture use that model's own materials.
featured = set(json.loads((data.parent.parent/'src'/'landmarks'/'footprints.json').read_text()))
names = {
    'qdobamexicangrill': 'QDOBA', 'mcdonalds': "McDonald’s", 'starbucks': 'Starbucks',
    'chipotlemexicangrill': 'Chipotle', 'targetstore': 'Target', 'cvspharmacy': 'CVS Pharmacy',
    'bibibop': 'BIBIBOP', 'kroger': 'Kroger', 'charleysphillysteaks': 'Charleys Philly Steaks',
    'jerseymikes': "Jersey Mike’s", 'chickfilaattheosuinline': 'Chick-fil-A',
    'newportmusichall': 'Newport Music Hall', 'midwayrestaurantandbar': 'Midway on High',
    'jimmyjohns': "Jimmy John’s", 'ihop': 'IHOP', 'raisingcaneschickenfingers': 'Raising Cane’s',
    'timhortons': 'Tim Hortons', 'wendys': "Wendy’s", 'jenissplendidicecreams': "Jeni’s Splendid Ice Creams",
    'wingstop': 'Wingstop', 'starbuckscoffee': 'Starbucks', 'buckeyedonuts': 'Buckeye Donuts',
    'sloopysdiner': "Sloopy’s Diner",
}

def clean(s):
    return re.sub('[^a-z0-9]', '', unicodedata.normalize('NFKD',s.lower().replace('&','and')))

def street(s):
    s = re.sub(r'\b(ste|apt|unit|suite|fl)\b.*', '', s.lower().strip())
    for word,abbr in (('north','n'),('east','e'),('south','s'),('west','w'),('street','st'),('avenue','ave'),
                      ('road','rd'),('boulevard','blvd'),('drive','dr'),('lane','ln'),('place','pl')):
        s = re.sub(r'\b'+word+r'\b', abbr, s)
    return clean(s)

def format_name(s):
    s = re.sub(r'\s*(?:#| STORE [#T]?| - )[- A-Z]*\d+\w*\s*$', '', s.strip())
    s = re.sub(r'[, ]+(?:LLC|INC|LTD)\.?$', '', s).strip()
    s = re.sub(r'\s+', ' ', s)
    if clean(s) in names:
        return names[clean(s)]
    return s.title().replace("'S", "’s").replace("Osu","OSU").replace('Cvs ', 'CVS ').replace(' And ', ' and ').replace(' Of ', ' of ')

def category(t):
    a, s = t.get('amenity'), t.get('shop')
    if a in bars: return 'Bar'
    if a in cafes or s in cafes: return 'Cafe'
    if a in restaurants: return 'Restaurant'
    if a in shops or (s and s not in ('vacant','no','closed','disused','abandoned','construction')):
        return 'Shop'

def address(f):
    return ' '.join([f.get('addr:housenumber',''), f.get('addr:street','')]).strip()

def similar(a,b):
    if not a or not b: return False
    return a==b or (min(len(a),len(b))>=4 and (a in b or b in a or SequenceMatcher(None,a,b).ratio()>.77))

def same(p, q, radius):
    d = (p['x']-q['x'])**2+(p['z']-q['z'])**2
    if d>radius**2: return False
    return any(similar(clean(p['name']), clean(n)) for n in [q['name'], *q.get('aliases','').split('|')])

buildings = city['buildings']
def points(p):
    return list(zip(p[::2],p[1::2]))
def shape(b):
    pts = points(b['p'])
    indices = b['holes'] + [len(pts)]
    return Polygon(pts[:indices[0]], [pts[i:j] for i,j in zip(indices,indices[1:])])
geoms = [shape(b) for b in buildings]
tree = STRtree(geoms)
index = {b['id']:i for i,b in enumerate(buildings)}
building_addr = defaultdict(list)
osm = []
for line in open(sys.argv[1]):
    f = json.loads(line)
    t = f['tags']
    if f['id'] in index and t.get('addr:housenumber') and t.get('addr:street'):
        building_addr[street(address(t))].append(index[f['id']])
    if 'name' not in t or f['id'][0]=='w' or not (kind:=category(t)):
        continue
    if t.get('access')=='private' or t.get('disused')=='yes':
        continue
    if len(f['p'])==1:
        x,z = f['p'][0]
    else:
        x,z = Polygon(f['p'],f['holes']).representative_point().coords[0]
    name = t['name'].strip()
    tag = t.get('shop') or t.get('amenity')
    row = dict(name=names.get(clean(name),name),x=round(x,2),z=round(z,2),kind=kind,address=address(t),subtype=tag,
               osm=f['id'], cuisine=t.get('cuisine','').replace(';',' '))
    if not any(same(a,row,24) for a in osm): osm.append(row)

# A permit can be a first floor address point several shops from the actual
# doorway. Prefer OSM's position when a business has both types of record.
permitted = []
today = date.today()
for line in open(sys.argv[2]):
    p = json.loads(line)
    if not (kind:=permit_types.get(p['BUS_TYPE_DESCR'])): continue
    if not p['PERMIT_TO_DATE'] or datetime.fromtimestamp(p['PERMIT_TO_DATE']/1000,timezone.utc).date()<today:
        continue
    source = p['BUSINESS_NAME'] or p['FACILITY_NAME']
    if not source or re.search(r'\b(OMICRON|HOUSING|DETERMINED|FRATERNITY|SIGMA|KAPPA|SORORITY|HOSPITAL|HOSPITALITY|COMMISSARY|CATERING|KITCHEN RENTAL|CAFETERIA|PRESCHOOL|CATERERS|BANQUET|DAYCARE|GOVERNMENT|FOOD SERVICES|CAMPUS DINING|VENDING|CONCESSIONS?)\b',source):
        continue
    if re.search(r'(OSUWMC|OSUMC|CCC TOWER|PRODUCTION|UNION INSTRUCTIONAL|OSU STADIUM|MCCORKLE AQUATIC|OHIO UNION$|WOODY HAYES ATHLETIC|SCHMIDT.S EXPO|JAMES A RHODES|WORKFORCE DEVELOPMENT|ENTIRE FACILITY|CITIZENS RECREATION|MULTIPURPOSE AGRICULTURAL|NATIONWIDE PLAZA|STONEWALL COLUMBUS|RIFFE THEATRE|OHIO THEATRE|LINCOLN THEATRE|SOUTHERN THEATRE|URBAN ARTS SPACE|PROMO WEST PAVILION|HOLIDAY INN EXPRESS|PROTOTYPE.|OSUWM|FOODSERVICE|FLOOR PATIENT|FACULTY CLUB|VINCI NAIL|RED MEN LODGE|NATIONWIDE ARENA$|OHIO STADIUM$)',source,re.I):
        continue
    name = format_name(source)
    # Some private chapter dining permits share the restaurant permit class.
    if name == 'Alpha Gamma Rho':
        continue
    if not name or abs(p['x'])>3050 or abs(p['z'])>4074: continue
    addr = p['SITE_ADDRESS'].strip().title()
    if re.search(r'\b(Coffee|Cafe|Café|Tea|Donuts|Creamery|Bakery|Espresso|Boba|Bagels|Starbucks|Ice Cream)\b',name,re.I):
        kind = 'Cafe'
    elif re.search(r'\b(Taproom|Pub|Bar|Tavern|Brewery|Saloon|Biergarten|Cantina|Speakeasy|Nightclub|Brewing)\b',name,re.I) and not re.search('Salad|Poke|Oyster|Sushi|Juice|Chocolate|Smoothie|Protein|Candy|Coffee|Noodle|Taco',name,re.I):
        kind = 'Bar'
    row = dict(name=name,address=addr,x=p['x'],z=p['z'],kind=kind,permit=True)
    if any(same(a,row,24) for a in permitted): continue
    permitted.append(row)

for p in permitted:
    matches = [q for q in osm if same(p,q,72)]
    if matches:
        q = min(matches, key=lambda r:(r['x']-p['x'])**2+(r['z']-p['z'])**2)
        if not q['address'] or not q['address'][0].isdigit(): q['address'] = p['address']
        if q['kind']=='Restaurant' and p['kind']=='Bar': q['kind']='Bar'
        q['permit']=True
    else:
        osm.append(p)
# A confirmed new tenant at a single-unit address replaces an outdated OSM
# food label. Multi-tenant addresses (food halls, etc.) are matched by name.
addresses = Counter(street(p['address']) for p in permitted)
osm = [q for q in osm if q.get('permit') or not q['address'] or q['kind']=='Shop'
       or not q['address'][0].isdigit() or addresses[street(q['address'])]!=1
       or not any(q['kind']==p['kind'] and street(q['address'])==street(p['address'])
                  and math.hypot(p['x']-q['x'],p['z']-q['z'])<14 for p in permitted)]

for path in (data/name for name in ('campus-bars.json', 'dining.json', 'downtown-bars.json', 'tenant-updates.json')):
    for p in json.load(open(path)):
        def replaced(q):
            if q.get('curated'):
                return clean(q['name'])==clean(p['name']) and math.hypot(p['x']-q['x'],p['z']-q['z'])<25
            radius = 120 if p.get('source','').startswith('https://dining.osu.edu/') else 80
            if p.get('address') and street(q['address'])==street(p['address']): radius = 300
            return same(q,p,radius)
        osm = [q for q in osm if not replaced(q)]
        if p.get('closed') or p.get('status') in ('planned', 'nonpublic', 'outside'): continue
        osm.append(dict(name=p['name'], x=p['x'],z=p['z'],kind=p.get('kind','Bar'),address=p['address'],
                        aliases=p.get('aliases',''),accent=p.get('accent',''),curated=True))

roads = [(r,LineString(points(r['p']))) for r in city['roads']
         if r.get('name') and r['kind'] not in ('service','motorway','motorway_link')]
road_index = STRtree([geom for r,geom in roads])
street_names = [street(r['name']) for r,geom in roads]
def front_road(pt,addr):
    ids = road_index.query(pt,predicate='dwithin',distance=96)
    if not len(ids): return None
    requested = re.sub('^[0-9]+','',street(addr))
    def score(i):
        r,g=roads[i]
        same = requested and (requested==street_names[i] or requested.lstrip('nswe')==street_names[i].lstrip('nswe'))
        return g.distance(pt) - (36 if same else 0) - (6 if r['kind']=='primary' else 0)
    return roads[min(ids,key=score)][1]

used = defaultdict(list)
def frontage(p):
    pt = Point(p['x'],p['z'])
    possible = list(tree.query(pt,predicate='dwithin',distance=15))
    if not possible: return
    addr = building_addr[street(p['address'])]
    def rank(i):
        b,g=buildings[i],geoms[i]
        return (g.distance(pt) - (10 if i in addr else 0) - (16 if p.get('osm')==b['id'] else 0)
                + (6 if g.area<75 else 0) + (10 if b['s']==3 else 0))
    i = min(possible,key=rank)
    b = buildings[i]
    # Shallow, one-story storefronts on High have parapets below 3.5 m.
    if b['h']<2.79 or geoms[i].area<40 or b.get('minHeight',0)>2: return
    p['building'] = b['id']
    p['height'] = b['h']
    if b['id'] in featured: return
    # The cinema opens into the pedestrian mall. Threes has a red central
    # doorway, and The O has its public entrance by its west end.
    entrances = {
        ('a782891400','The Torpedo Room'): [475.54,-1003.06,-.1703,-.9854,8.0],
        ('a1160004870','Threes Above High'): [206.75,-2466.95,.98621,-.16547,7.06],
        ('a322620728','The O on Lane'): [-589.31,-2416.05,-.06037,.99818,5.92],
    }
    if (result:=entrances.get((b['id'], p['name']))):
        p['front']=result
        used[i].append((result[0],result[1],result[4]/2+.12))
        return
    if b['id']=='a783199046' and p['name'] in ('Buckeye Donuts', "Moy's Chinese Restaurant"):
        fraction = .29 if p['name']=='Buckeye Donuts' else .79
        p['front']=[round(294.4+2.2*fraction,2),round(-2010.6+14.9*fraction,2),-.98927,.14607,
                    8.65 if fraction<.5 else 6.26]
        return
    # The three tenants occupy separate bays on the Newport facade.
    if b['id']=='a783201284' and p['name'] in ('Newport Music Hall','The Big Bar & Grill','Chipotle'):
        fraction = {'Newport Music Hall': .50,'The Big Bar & Grill':.84,'Chipotle':.15}[p['name']]
        p['front']=[round(388.4+4.6*fraction,2),round(-1399.5+29.4*fraction,2),-.98798,.15458,8.5]
        return
    rd = front_road(pt,p['address'])
    ring = geoms[i].exterior.coords
    sign_width = min(13,max(6.0,len(p['name'])*.42))
    best = math.inf
    result = None
    for (x,z),(u,v) in zip(ring,ring[1:]):
        w = math.hypot(u-x,v-z)
        if w<3.3: continue
        dx,dz = (u-x)/w,(v-z)/w
        nx,nz = dz,-dx
        if not geoms[i].exterior.is_ccw: nx,nz=-nx,-nz
        mid = (pt.x-x)*dx+(pt.y-z)*dz
        # Find a free stretch of facade and align a doorway with the tenant.
        spaces=[(.08,w-.08)]
        for a,c,r in used[i]:
            if abs((a-x)*nx+(c-z)*nz)>.9: continue
            t = (a-x)*dx+(c-z)*dz
            spaces = [(s,e) for l,h in spaces for s,e in ((l,min(h,t-r)),(max(l,t+r),h)) if e-s>=3.2]
        for l,h in spaces:
            size = min(h-l,sign_width)
            t = min(h-size*.5,max(l+size*.5,mid))
            a,c = x+dx*t,z+dz*t
            # The extract may cut through a building at the map boundary.
            if abs(a+nx*6)>3067 or abs(c+nz*6)>4091: continue
            ahead = Point(a+nx*3,c+nz*3)
            d = math.hypot(pt.x-a,pt.y-c)
            if d>62: continue
            # Two Gateway buildings face an internal pedestrian plaza.
            weight = 1.6 if b['id'] in ('a772154286','a782891400') else 1.
            score = d*weight + max(0,6-size)*1.7
            if rd is not None:
                dist = rd.distance(Point(a,c))
                score += dist*1.04 + (rd.distance(ahead)-dist)*3.6
            if score>=best: continue
            if len(tree.query(ahead,predicate='intersects')): continue
            if len(tree.query(Point(a+nx*1.05,c+nz*1.05),predicate='intersects')): continue
            if len(tree.query(Point(a+nx*6,c+nz*6),predicate='intersects')): score+=18
            if score<best:
                best = score
                result = [round(a,2), round(c,2), round(nx,5),round(nz,5),round(size-.08,2)]
    if result:
        p['front']=result
        used[i].append((result[0],result[1],result[4]/2+.12))

osm.sort(key=lambda p:(not p.get('curated'),not p.get('permit'),p['kind']!='Bar',p['name']))
result = []
for p in osm:
    if not p.get('curated') and any(same(q,p,20) for q in result): continue
    if p['name']=='14-0' and p['x']>880: continue
    p['address'] = re.sub(r'(\d)(Th|St|Nd|Rd)\b',lambda m:m[0].lower(),p['address'])
    p['address'] = re.sub(r'\b[EWNS] (East|North|West|South) ',r'\1 ',p['address'])
    if p['name'] in ('United Dairy Farmers','Walgreens'): p['kind']='Shop'
    frontage(p)
    # A public-facing directory supersedes concession permits and duplicate
    # counters. The pizza shop's geocoded street address falls in the road.
    if p.get('building')=='a80955220' or (
        clean(p['name'])=='jetspizza' and street(p['address'])==street('50 E Nationwide Blvd')
    ): continue
    result.append({k:v for k,v in p.items() if k not in ('osm','permit','curated') and v!=''})
for section in json.loads((data/'convention.json').read_text()):
    for name,kind,x,z,alias in section['tenants']:
        result.append(dict(name=name,kind=kind,x=x,z=z,aliases=alias,address=section['address'],
                           section=section['section'],building='a80955220'))
print('Businesses',Counter(p['kind'] for p in result))
print('Signs',Counter(p['kind'] for p in result if 'front' in p))
with open(out/'venues.bin','wb') as f:
    raw = json.dumps({'date':today.isoformat(),'venues':result},ensure_ascii=False,separators=(',',':'))
    f.write(gzip.compress(raw.encode(),mtime=0))
