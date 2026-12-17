"""Build the shared 2 m height field from 2025 Franklin County LiDAR contours.

uv run scripts/terrain.py contours.jsonl public
"""
# /// script
# dependencies = ["opencv-python-headless", "numpy", "scipy"]
# ///
import gzip
import json
import math
from pathlib import Path
import sys
import cv2
import numpy as np
from scipy.interpolate import LinearNDInterpolator
from scipy.spatial import cKDTree
from scipy.ndimage import map_coordinates, gaussian_filter1d

out = Path(sys.argv[2])
city = json.load(gzip.open(out/'city.bin'))
offset = np.array([1536,2048])
width, height = 3073, 4097

def grid(points):
    return np.asarray(points).reshape(-1,2)/2+offset

def sample(surface, points):
    x,z=grid(points).T
    return surface[np.clip(z.round().astype(int),0,height-1),np.clip(x.round().astype(int),0,width-1)]

def interpolate():
    vertices = []
    for row in open(sys.argv[1]):
        feet, data = json.loads(row)
        x,z = -6000,0
        for a,b in data:
            if abs(a)>3230 or abs(b)>4250 or (x-a)**2+(z-b)**2<1.2: continue
            vertices.append((a,b,feet))
            x,z = a,b
    points = np.array(vertices)
    print(f'Triangulating {len(points):,} contour vertices')
    interpolate_height = LinearNDInterpolator(points[:,:2],points[:,2]*(1200/3937))
    surface = interpolate_height(*np.meshgrid(np.arange(-3072,3073,2),np.arange(-4096,4097,2))).astype(np.float32)
    if np.isnan(surface).any():
        surface=cv2.inpaint(np.nan_to_num(surface),np.isnan(surface).astype(np.uint8),4,cv2.INPAINT_NS)
    return cv2.GaussianBlur(surface,(5,5),.86)

def soften(values, mask, target, sigma, mix=1):
    # A normalized blur gives a feathered transition outside each grading pad.
    weights = cv2.GaussianBlur(mask,(0,0),sigma)
    levels = cv2.GaussianBlur(target,(0,0),sigma)/np.maximum(1.e-7,weights)
    alpha = np.minimum(1, weights*1.95)*mix
    values += (levels-values)*alpha

def foundations(raw, protection):
    # Give rigid buildings a level foundation, sampled from the perimeter rather
    # than the interior (an athletic stadium contains its sunken field).
    ground = raw.copy()
    footprint=np.zeros_like(raw)
    target=np.zeros_like(raw)
    levels={'a3278381':220.68,'a308409254':226.16,'a60344616':231.35,
            'a60345762':233.0,'a65746300':219.22,'a96416954':221.35}
    for b in city['buildings']:
        p=np.array(b['p']).reshape(-1,2)
        if b['holes']: p=p[:b['holes'][0]]
        h = levels.get(b['id'])
        if h is None:
            h = float(np.median(sample(raw,p)))
        shape = np.rint(grid(p)).astype(np.int32)
        cv2.fillPoly(footprint,[shape],1)
        cv2.fillPoly(protection,[shape],2 if b['id'] in levels else 1)
        cv2.fillPoly(target,[shape],h)
    soften(ground,footprint,target,2.15)
    ground[footprint>0]=target[footprint>0]
    return cv2.GaussianBlur(ground,(3,3),.56)

def water_masks():
    water=np.zeros((height,width),np.uint8)
    for feature in city['water']:
        p=np.rint(grid(feature['p'])).astype(np.int32)
        cv2.fillPoly(water,list(np.split(p,feature['holes'])),1)

    # Match the one-metre road/path mask baked into ground.webp, including
    # short connecting ways on viaducts that lack a separate OSM bridge flag.
    paved=np.zeros((2*height-1,2*width-1),np.uint8)
    for group,margin in [('roads',2),('paths',1)]:
        for way in city[group]:
            p=np.rint(grid(way['p'])*2).astype(np.int32)
            cv2.polylines(paved,[p],False,1,round(way['w']+margin))
    # A deck edge can sample the adjoining 2 m grid cell. Beyond that one
    # interpolation step the riverbed must receive no deck or shoulder fill.
    cv2.dilate(paved,np.ones((5,5),np.uint8),dst=paved)
    return water,(water>0)&(paved[::2,::2]==0)

def roadbeds(ground, open_water):
    # Contours trace the earth below a bridge. Interpolate its deck from the
    # two abutments so the path, stripes, railings and traffic agree.
    road_mask=np.zeros(ground.shape,np.uint8)
    for r in city['roads']:
        if r['kind']=='service': continue
        p=np.rint(grid(r['p'])).astype(np.int32)
        cv2.polylines(road_mask,[p],False,255,max(1,round(r['w']/2)))
    weight=cv2.GaussianBlur(road_mask,(0,0),1.1).astype(np.float32)/255
    ground += weight*(cv2.GaussianBlur(ground,(0,0),2.5)-ground)
    riverbed=cv2.GaussianBlur(ground,(3,3),.5)[open_water]
    bridge=np.zeros_like(ground)
    target=np.zeros_like(ground)
    for r in city['paths']+city['roads']:
        if not r['bridge']:continue
        q=np.array(r['p']).reshape(-1,2)
        # Sample arc length, since a long curved viaduct can be well away
        # from the straight chord between its abutments.
        arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]
        length=arc[-1]
        if length<5:continue
        steps=math.ceil(length/2)
        distances=np.linspace(0,length,steps+1)
        points=np.column_stack([np.interp(distances,arc,d) for d in q.T])
        approach=(points[[0,-1]]-points[[1,-2]])*(steps/length)
        h0,h1=sample(ground,points[[0,-1]]+9*approach)
        # Small bridge segments may themselves terminate over water.
        if length>45:
            h0=max(h0,h1-length*.031)
            h1=max(h1,h0-length*.031)
        centers=np.rint(grid(points)).astype(np.int32)
        radius=round((r['w']*.5+(4 if length>90 else 1.5))/2)
        for point,y in zip(centers,np.linspace(h0,h1,steps+1)):
            cv2.circle(bridge,point,radius,1,-1)
            cv2.circle(target,point,radius,float(y),-1)
    soften(ground,bridge,target,1.65)
    ground=cv2.GaussianBlur(ground,(3,3),.5)
    ground[open_water]=riverbed
    return ground

def pad(ground, protection, points, value, border=1, fade=3, apron=0):
    p=grid(points)
    low=np.floor(p.min(axis=0)-(border+fade)/2-2).astype(int)
    high=np.ceil(p.max(axis=0)+(border+fade)/2+2).astype(int)
    area=np.s_[low[1]:high[1],low[0]:high[0]]
    crop=ground[area]
    mask=np.ones(crop.shape,np.uint8)
    cv2.fillPoly(mask,[np.rint((p-low)*16).astype(np.int32)],0,shift=4)
    dist=cv2.distanceTransform(mask,cv2.DIST_L2,cv2.DIST_MASK_PRECISE)*2
    protection[area][dist<=apron]=2
    t=np.clip((dist-border)/fade,0,1)
    crop[:]=value+(crop-value)*(t*t*(3-2*t))

def landscape(ground, protection):
    # Sloped lawns keep the contour elevations. Only the hardscape of the
    # terraces, sports fields and mapped basins is levelled for the models.
    for water in city['water']:
        p=np.array(water['p']).reshape(-1,2)
        x,z=p.mean(axis=0)
        if abs(x+200)<65 and abs(z+1445)<45:
            pad(ground,protection,p,222.50,.7,3)
        elif abs(x-532)<75 and abs(z-920)<75:
            pad(ground,protection,p,228.95,.7,3)
    pad(ground,protection,[[-177.7,-1481],[-166.2,-1481],[-166.2,-1472.8],[-171,-1471.3],[-177.3,-1472.3]],223.15,1,2.5)
    pad(ground,protection,[[-205,-1612],[-178,-1616],[-169,-1572],[-205,-1567]],231.35,1.2,8)
    pad(ground,protection,[[-750,-1988],[-566,-1967],[-579,-1730],[-756,-1733]],220.68,2,11)
    # Lincoln Tower Park. The surveyed courts and pitches are one contour
    # apart with only a short walkway between them. Share a level terrace
    # and extend it beyond the playing surface for the coarser terrain mesh.
    for x,z,w,d,angle in [
        (-691.87,-1667.99,97.22,33.96,8.4),(-685.60,-1631.29,98.65,35.13,8.78),
        (-662.50,-1593.25,66.08,33.69,7.95),
        (-621.57,-1666.03,18.8,26,8.57),(-617.63,-1639.94,18.8,26,8.57),
        (-589.79,-1671.75,11.8,22.4,8.55),(-602.01,-1669.91,11.8,22.4,8.55),
        (-726.043,-1523.278,69,115,9.4),(-707.636,-1412.091,69,106,9.4),
        (-646.313,-1519.245,74,106,9.4),(-628.184,-1409.736,74,111,9.4),
    ]:
        c,s=math.cos(math.radians(angle)),math.sin(math.radians(angle))
        shape=[[x+u*c+v*s,z+v*c-u*s] for u,v in
               [(-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)]]
        pad(ground,protection,shape,220.40,border=6,fade=7,apron=5)
    for key in ('a60533074','a1441330638','a23002169','a65746300','a308409254','a60345762','a308409238'):
        b=next(b for b in city['buildings'] if b['id']==key)
        p=np.array(b['p']).reshape(-1,2)
        if b['holes']:p=p[:b['holes'][0]]
        value={'a65746300':219.22,'a308409254':226.16,'a60345762':233.0}.get(key)
        if value is None:value=float(np.median(sample(ground,p)))
        pad(ground,protection,p,value,1.8,8 if key!='a308409254' else 3.5)

def grade_envelope(seed, limit):
    # Propagate the steepest admissible descent from every sample along the
    # connected pavement. A diagonal step on the 2 m grid travels sqrt(2) farther.
    # Negating the samples and the result gives the opposite (climb) bound.
    surface=np.where(np.isfinite(limit),seed,-np.inf)
    adjacent=np.empty_like(surface)
    diagonal=np.empty_like(surface)
    cross=cv2.getStructuringElement(cv2.MORPH_CROSS,(3,3))
    diagonal_limit=limit*math.sqrt(2)
    iteration=0
    while True:
        cv2.dilate(surface,cross,dst=adjacent)
        cv2.dilate(surface,None,dst=diagonal)
        adjacent-=limit
        diagonal-=diagonal_limit
        np.maximum(adjacent,diagonal,out=adjacent)
        if iteration%10==0 and np.all(adjacent<=surface):
            return np.where(np.isfinite(limit),surface,0)
        np.maximum(surface,adjacent,out=surface)
        iteration+=1

def fit_walks(ground, protection, water, open_water, pavement):
    # A parallel sidewalk shares the same structure as the vehicle lanes.
    # Use the graded road centerline rather than the bank below the sidewalk.
    def stations(way, step):
        p=np.array(way['p']).reshape(-1,2)
        arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]
        t=np.linspace(0,arc[-1],max(2,math.ceil(arc[-1]/step)+1))
        return np.column_stack([np.interp(t,arc,d) for d in p.T])
    routes=[]
    for way in city['roads']:
        if not way['bridge'] or way['kind'].startswith('motorway'):continue
        p=stations(way,.5)
        routes.append(np.column_stack([p,np.full(len(p),way['w']/2)]))
    if not routes:return
    road=np.vstack(routes)
    lanes=cKDTree(road[:,:2])
    for way in city['paths']:
        if not way['bridge']:continue
        p=stations(way,.5)
        wet=np.flatnonzero(sample(water,p))
        if len(wet)<10:continue
        # The independently curved downtown promenades have their own grades.
        if 410<p[wet[0],0]<680 and 2530<p[wet[0],1]<3270:continue
        distance,idx=lanes.query(p)
        alongside=distance<road[idx,2]+7.5
        source=np.where(alongside[:,None],road[idx,:2],p)
        grade=map_coordinates(ground,grid(source).T[::-1],order=1)
        grade=gaussian_filter1d(grade,16,mode='nearest')
        hard=way['w']*.5+2.15
        low=np.maximum(np.floor(grid(p).min(axis=0)-5).astype(int),0)
        high=np.minimum(np.ceil(grid(p).max(axis=0)+5).astype(int),[width,height])
        x,z=np.meshgrid(np.arange(low[0],high[0]),np.arange(low[1],high[1]))
        q=(np.stack([x,z],axis=-1)-offset)*2
        lateral,k=cKDTree(p).query(q)
        alpha=np.clip((hard+1.8-lateral)/1.8,0,1)
        alpha[open_water[z,x]|(protection[z,x]>0)|(pavement[z,x]>0)]=0
        # Respect adjacent lane grades when two decks pass above one another.
        local=ground[z,x]
        fixed=pavement[z,x]>0
        bound=np.where((alpha>0)|fixed,.116,np.inf).astype(np.float32)
        high=grade_envelope(np.where(fixed,local,-np.inf).astype(np.float32),bound)
        low=-grade_envelope(np.where(fixed,-local,-np.inf).astype(np.float32),bound)
        target=np.clip(grade[k],high,low)
        ground[z,x]+=(target-local)*alpha*alpha*(3-2*alpha)

def high_street_cap(ground, water):
    # Franklin County contours follow the interstate trench here. USGS 3DEP
    # returns along High, Goodale and Poplar give the deck at street level.
    # The highway tunnel gap is intentionally absent from city['roads'].
    x,z=np.meshgrid(np.arange(676,882,2),np.arange(1066,1326,2))
    area=(z//2+offset[1],x//2+offset[0])
    def blend(value,start,end):
        t=np.clip((value-start)/(end-start),0,1)
        return t*t*(3-2*t)

    # Preserve the entire motorway carriageway including the wheel tracks
    # nearest each portal. Transition between levels inside the retail wings.
    lower=np.ones(x.shape,np.uint8)
    for road in city['roads']:
        if road['kind'] not in ('motorway','motorway_link'): continue
        p=np.asarray(road['p']).reshape(-1,2)-[676,1066]
        cv2.polylines(lower,[np.rint(p*8).astype(np.int32)],False,0,
            round(road['w']/2+2.7),shift=4)
    clearance=cv2.distanceTransform(lower,cv2.DIST_L2,cv2.DIST_MASK_PRECISE)*2
    available=blend(clearance,.25,5.55)*(water[area]==0)
    def apply(grade,weight):
        ground[area]+=(210+grade-ground[area])*weight*available

    high=x-(766+.146*(z-1158.4))
    cross=z-(1158.4-.148*(x-766))
    grade=np.interp(x,[686,720,760,782],[19.78,19.79,19.81,19.8])
    apply(grade,blend(x,677,699)*blend(x,788,774)*blend(np.abs(cross),22,8))

    width=np.interp(z,[1080,1120,1142,1158,1180,1228,1252,1298],[13,15,17,19,19,20,16,11])
    extent=blend(z,1076,1107)*blend(z,1307,1273)
    grade=np.interp(z,[1080,1116,1156,1184,1211,1242,1274,1304],
                     [19.61,19.69,19.81,19.89,19.74,19.5,19.26,19.13])
    curb=np.clip((np.abs(high)-6)*.018,0,.17)
    apply(grade+curb,extent*blend(np.abs(high),width+8,width-2))

    cross=z-np.interp(x,[728,778,810,838,879],[1257,1241,1231,1225,1219])
    grade=np.interp(x,[720,732,748,760,775,798,821,857],
                      [17.16,17.76,18.55,19.12,19.51,19.45,19.33,18.95])
    # Follow the elevated sidewalk to the western end of the Goodale
    # approach without changing the carriageways at the tunnel mouth.
    apply(grade,blend(x,709,728)*blend(x,858,824)*blend(np.abs(cross),19,11))

    # Hyde Park's south patio sits above the trench. Extend the walk to
    # its stepped edge, leaving the drop under the masonry and retaining wall.
    depth=-.98817*(x-738.4)+.15339*(z-1205.7)
    side=.15339*(x-738.4)+.98817*(z-1205.7)
    width=blend(side,16,22)*blend(side,36.8,30)
    edge=np.interp(side,[25,30,32.5],[-8,-7,-2])
    grade=19.84-.053*np.clip(side-24,0,13)-.018*np.clip(depth+15,0,12)
    weight=width*blend(depth,-22,-16)*blend(depth,edge+6,edge)
    apply(grade,weight)

    # At the east portal the OSM ramp ends five metres short of the wall.
    # Carry its shoulder and the median through to the face of the girder.
    depth=.9889*(x-797.05)-.14856*(z-1176.65)
    side=-.14856*(x-797.05)-.9889*(z-1176.65)-.395*depth
    width=blend(side,-32,-29)*blend(side,32,29)
    apron=width*blend(depth,-5,-1.5)*blend(depth,16,9)*(water[area]==0)
    road=16.34+.009*np.maximum(side+8,0)+.007*depth+.018*np.maximum(depth-4,0)
    ground[area]+=np.minimum(0,210+road-ground[area])*apron


def terraces(ground,protection,water,lanes):
    # Upper walks by Pressey and South Front Street adjoin lower parking and
    # service drives. Reserve the vertical change for the retaining walls.
    def shelf(outline,level,fade=5,include_road=False):
        p=grid(outline)
        low=np.floor(p.min(axis=0)-fade/2-2).astype(int)
        high=np.ceil(p.max(axis=0)+fade/2+2).astype(int)
        area=np.s_[low[1]:high[1],low[0]:high[0]]
        crop=ground[area]
        mask=np.ones(crop.shape,np.uint8)
        cv2.fillPoly(mask,[np.rint((p-low)*16).astype(np.int32)],0,shift=4)
        dist=cv2.distanceTransform(mask,cv2.DIST_L2,cv2.DIST_MASK_PRECISE)*2
        t=np.clip(dist/fade,0,1)
        mobile=(water[area]==0)&((lanes[area]==0)|include_road)
        if callable(level):
            # Modelled entrances extend below their original OSM podiums.
            x,z=np.meshgrid(np.arange(low[0],high[0]),np.arange(low[1],high[1]))
            level=level(2*(x-offset[0]),2*(z-offset[1]))
        else:
            mobile&=protection[area]==0
        crop+=mobile*(level-crop)*(1-t*t*(3-2*t))
    shelf([[-2223,-2143],[-2178,-2142],[-2178,-2114],[-2181,-2080],[-2187,-2080],[-2184,-2136],[-2223,-2137]],238.12,7)
    shelf([[-2178,-2122],[-2170,-2122],[-2170,-2117],[-2178,-2115]],238.12,5)
    shelf([[-2176,-2144],[-2176,-2124],[-2166,-2124],[-2166,-2144]],233.35,2)
    shelf([[826,2856],[828,2849],[836,2850],[841,2870],[826,2870]],225.56,4)
    shelf([[818,2860],[828,2860],[828,2868],[818,2868]],225.52,2)
    shelf([[818,2862],[826,2862],[826,2866],[818,2866]],219.57,2)
    # The cul-de-sac ends at x=825.2. Restore the upper walkway behind it.
    i,j=grid([[828,2862]])[0].astype(int)
    ground[j:j+3,i]=225.52

    # Blend the Blackwell hotel drop-off under the canopy into the service
    # loop. West of the drive the forecourt pitches down towards Tuttle.
    def blackwell(x,z):
        approach=np.interp(z,[-2210,-2206,-2200,-2194,-2186,-2184,-2174,-2166],
            [225,225.28,225.72,225.95,225.95,225.86,225.25,224.28])
        return approach+.086*np.minimum(0,x+412)
    shelf([[-422,-2198],[-414,-2207],[-404,-2200],[-404,-2170],[-413,-2169],[-422,-2178]],blackwell,4)

    # The 373 S High Street entrance doors sit in a recess in the county
    # complex. Carry the street slope to either side of the landing.
    def high_street(x,z):
        distance=1094.2+.15*(z-3455)-x
        landing=np.clip((distance-.5)/3,0,1)
        curb=np.interp(z,[3406,3438,3451,3459,3488,3494],[233.9,232.92,232.51,232.19,231.15,230.92])
        edge=np.interp(z,[3406,3446,3451,3459,3468,3494],[.1,.18,.14,.46,.34,.05])
        return curb+landing*edge
    shelf([[1078,3408],[1090,3407],[1103,3491],[1087,3492],[1081,3467],[1080,3446]],high_street,6)

    # Streets on the bluff above the Scioto change height along the facades.
    # Keep the public walks level with their own curb, including the east
    # entrance to the Judicial Center, a storey above its river entrance.
    def frontage(outline,axis,stations,levels,fade=4):
        shelf(outline,lambda x,z:210+np.interp((x,z)[axis],stations,levels),fade)

    frontage([[820,2695],[834,2692],[848,2792],[834,2794]],1,
        [2694,2706,2724,2739,2748,2760,2778,2792],
        [18.43,18.8,19.23,19.5,19.5,19.23,18.5,18.05],6)
    # The south face of the county complex and the shelter opposite.
    frontage([[1036,3494],[1088,3487],[1090,3499],[1037,3506]],0,
        [1038,1062,1088],[21.42,21.24,21.02])
    frontage([[1108,3414],[1115,3413],[1118,3429],[1110,3431]],1,
        [3412,3420,3432],[23.62,23.34,23.02])
    # Vern Riffe Center and the Capital Suites east passage.
    frontage([[859,2763],[914,2755],[916,2767],[861,2777]],0,
        [862,874,882,906,916],[18.95,18.81,19.04,20.55,21.08])
    frontage([[894,2632],[905,2629],[919,2670],[931,2690],[928,2717],[919,2723],[907,2724]],1,
        [2630,2643,2656,2670,2684,2708,2722],[21.22,21.84,22.62,22.58,21.68,21.18,21.9],6)

    # Lower access drives at 25 and 145 S Front Street are separated from
    # the upper plaza by the concrete returns rendered in waterways.ts.
    frontage([[758,2626],[790,2622],[791,2641],[759,2645]],0,
        [758,764,771,789],[13.55,12.17,10.5,10.18])
    frontage([[792,2624],[802,2624],[804,2657],[794,2657]],1,
        [2626,2645,2657],[15.78,15.72,15.88])
    frontage([[796,2869],[816,2868],[816,2879],[796,2882]],0,
        [796,802,810,816],[12.35,11.4,9.6,9.4],6)
    frontage([[818,2868],[843,2868],[845,2876],[818,2880]],0,
        [818,828,845],[15.52,15.52,15.62],2)

    # North Front climbs along the east edge of the parking deck.
    def front(x,z):
        curb=np.interp(z,[1811,1824,1836,1846,1856,1866,1877],
                         [19.48,19.79,19.87,19.97,19.87,19.48,19.15])
        return 210+curb-.056*np.clip(698+.15*(z-1834)-x,0,21)
    shelf([[677,1816],[703,1813],[711,1874],[702,1877],[689,1827],[677,1827]],front,6)

    # Maple and Ludlow meet at the raised northeast corner of Nationwide
    # Arena. The level bowl obscures this rise in the contour interpolation.
    # Match the pedestrian passage, both retail wings and Naghten Street
    # to USGS ground returns around the perimeter of the Ice Haus.
    def ludlow(x,z):
        along=np.interp(z,[1631,1645,1662,1674,1685,1713,1726,1748,1760,1781,1799,1811],
                          [15.31,16.47,17.91,18.9,18.76,18.55,18.65,18.3,18.11,18.05,17.59,17.01])
        west=np.interp(x,[579,590,605,615,625],[-1.35,-.98,-.32,-.04,0])
        east=np.interp(z,[1660,1681,1695,1707,1717,1727,1735,1750,1760],
                         [18.17,18.89,19,18.92,18.72,18.53,18.62,19.17,19.44])
        return 210+along+west*np.clip((1759-z)/41,0,1)+(east-along)*np.clip((x-625)/43,0,1)
    shelf([[569,1670],[609,1665],[610,1648],[630,1648],[651,1668],
           [676,1687],[692,1715],[695,1737],[645,1743],[637,1763],
           [629,1796],[589,1794],[589,1750],[600,1708],[569,1705]],ludlow,12,True)

    shelf([[615,1634],[626,1634],[626,1656],[615,1656]],
        lambda x,z:210+np.interp(z,[1634,1656],[15.34,17.37])+.026*(x-621)*np.clip((1656-z)/17,0,1),5,True)

    # South apron of the arena and the restaurant fronts across
    # Nationwide Boulevard. The walk climbs east toward North Front.
    def apron(x,z):
        side=z-1820+.148*(x-600)
        lower=np.interp(x,[515,534,557,582,600,617,634,655],[12.53,13.26,14.22,15.13,15.8,16.45,17.1,17.91])
        upper=np.clip((-side-12)/20,0,1)
        return 210+lower+.12*np.clip((np.abs(side)-6)/6,0,1)+upper*(17.93-lower)
    shelf([[524,1812],[581,1800],[590,1787],[636,1779],[636,1807],[596,1819],[524,1823]],apron,9)
    shelf([[586,1831],[628,1824],[630,1836],[586,1842]],apron,6)

    # The west door of Smith Brothers faces 4th St immediately south of
    # the I-670 interchange. Ease into the single-level flyover farther
    # north while retaining the surveyed street grade at the entrance.
    def fourth(x,z):
        return 210+np.interp(z,[1068,1083,1096,1101,1108,1116,1128,1139,1148,1160,1173,1186],
            [27.26,27.8,27.91,27.59,27.19,26.75,26.08,25.49,25.25,25.24,25.34,25.39])
    shelf([[1169,1074],[1175,1074],[1173,1098],[1192,1110],[1194,1148],
           [1189,1162],[1189,1172],[1167,1170],[1169,1106]],fourth,7,True)

    high_street_cap(ground,water)

    # Grandview Crossing's garage backs into a slope. The north wall
    # exposes all three levels while the south drive meets level two.
    frontage([[-2496,1208],[-2410,1224],[-2404,1229],[-2401,1237],
        [-2393,1245],[-2394,1250],[-2500,1231]],0,
        [-2500,-2486,-2470,-2456,-2436,-2410,-2393],
        [15.34,15.83,15.87,15.72,15.72,15.85,15.83],8)

    # Lazarus straddles the six-metre rise from Front to High. A level
    # foundation puts High Street doors in a trench. Drape each exterior
    # walk to the curb using 3DEP sections in the building's own axes.
    def lazarus(x,z):
        return .98894*(x-998.53)-.14828*(z-2827.59), .14828*(x-998.53)+.98894*(z-2827.59)
    def town(x,z):
        u,v=lazarus(x,z)
        stoop=np.interp(u,[-126,-112,-96,-80,-64,-56,-40,-24,-8,0],
                          [16.35,17.1,18.1,19.14,20.17,20.38,21.28,22.1,22.91,23.39])
        return 210+stoop-np.clip((v-72)/8,0,1)*np.interp(u,[-125,-96,-72,-38,0],[.1,.31,.51,.69,.76])
    def high(x,z):
        u,v=lazarus(x,z)
        stoop=np.interp(v,[-22,-14,0,10,25,45,65,71,80],
                          [24.12,24.25,24.21,24.12,23.94,23.77,23.61,23.39,22.72])
        curb=np.interp(v,[-22,-14,0,10,25,45,65,71,80],
                         [24.05,24,23.87,23.77,23.53,23.21,23.1,23.05,22.98])
        return 210+stoop+np.clip((u-.5)/5.5,0,1)*(curb-stoop)
    frontage([[862,2786],[924,2777],[926,2792],[865,2801]],0,
        [862,873,889,905,920,926],[18.36,18.04,18.57,19.52,20.46,20.5],6)
    frontage([[865,2795],[876,2794],[894,2915],[882,2917]],1,
        [2794,2814,2834,2855,2875,2917],[17.93,17.14,16.54,16.83,16.35,16.22],5)
    shelf([[883,2910],[1008,2891],[1015,2907],[886,2926]],town,8)
    shelf([[989,2807],[1004,2805],[1019,2906],[1006,2908]],high,7)

    # Project grid points onto each piece of a sloping curb. Distance to
    # the closest segment controls the width and falloff of the terrace.
    def walkway(edges,apron,fade):
        edges=np.asarray(edges)
        low=np.floor(edges[:,:2].min(0)/2).astype(int)-7
        high=np.ceil(edges[:,:2].max(0)/2).astype(int)+7
        x,z=np.meshgrid(np.arange(low[0],high[0])*2,np.arange(low[1],high[1])*2)
        q=np.stack([x,z],axis=-1)
        area=(z//2+offset[1],x//2+offset[0])
        distance=np.full(x.shape,np.inf)
        grade=distance.copy()
        for a,b in zip(edges,edges[1:]):
            d=b[:2]-a[:2]
            t=np.clip((q-a[:2])@d/(d@d),0,1)
            dist=np.linalg.norm(q-a[:2]-t[...,None]*d,axis=2)
            grade=np.where(dist<distance,a[2]+t*(b[2]-a[2]),grade)
            distance=np.minimum(distance,dist)
        width=apron(x,z) if callable(apron) else apron
        t=np.clip((distance-width)/fade,0,1)
        mobile=(lanes[area]==0)&(water[area]==0)
        ground[area]+=mobile*(210+grade-ground[area])*(1-t*t*(3-2*t))

    # The Tuttle sidewalk and Ives crossing wrap Knowlton's downhill corner.
    walkway([[-471,-2080,13.20],[-484.7,-2043.5,12.15],
        [-485.6,-2038.2,11.95],[-483.7,-2035.1,11.92],
        [-477.4,-2033.8,12.3],[-454,-2037.3,14.13]],
        lambda x,z:2.6+2.5*np.clip(1-(np.hypot(x+480,z+2037)-4)/8,0,1),3.4)

    # The upper Scioto Promenade (OSM way 572783958) sits atop a wall.
    # Keep a full bilinear sample between the upper walk and its drop.
    # Taper the lower trail to meet each end of the elevated overlooks.
    walkway([[700.3,2584.9,12.77],[704,2594.3,13.03],[704.9,2608,12.64],
        [705.9,2616.7,12.14],[709.3,2634.4,11.23],[716.3,2654.1,10.31],
        [722,2665.8,9.92]],2.4,3.6)
    walkway([[748.4,2942.2,11.92],[747.4,2926.4,11.54],[748.1,2890.6,10.12],
        [749.5,2874.3,9.81]],2.4,3.6)
    walkway([[765.9,2775.4,12.55],[766.5,2781.9,12.22],
        [766.3,2797.8,11.45],[764.6,2808.4,10.86]],2.5,3.4)
    # Huntington Plaza and Coleman's Pointe sit above lower river paths.
    shelf([[751,2734],[771,2734],[777,2775],[751,2775]],222.55,4)
    shelf([[720,2958],[727,2949],[737,2942],[750,2940],[755,2953],
        [749,2971],[737,2970],[726,2965]],221.9,4)
    walkway([[707.5,2592.7,13.03],[728.8,2628.2,13.05],[737.4,2643.2,13.09],
        [755.2,2681.9,13.09],[765.5,2714.7,13.04],[774.7,2763.8,12.79],
        [775.9,2771.5,12.72],[777.2,2793,12.6],[777.6,2808.8,12.55],
        [777.2,2834.2,12.5],[773.5,2872.7,12.4],[768.6,2896.1,12.35],
        [765.4,2908,12.3],[760.1,2931,12.2],[756.3,2944.9,12.1],
        [746.9,2968.9,12.0]],6.1,2.6)

def fit_grades(ground, raw, protection, water, open_water):
    # Use centerline heights to avoid sampling steep embankments. Leave a
    # shoulder around the outer traffic lanes for bilinear wheel sampling.
    rank={'motorway':5,'motorway_link':4,'primary':3,'secondary':3,'tertiary':3,'service':1}
    corridor=np.zeros(ground.shape,np.uint8)
    lanes=np.zeros_like(corridor)
    pavement=np.zeros_like(corridor)
    center=np.zeros_like(corridor)
    deck=np.zeros_like(corridor)
    for road in sorted(city['roads'],key=lambda r:rank.get(r['kind'],2)):
        p=np.rint(grid(road['p'])).astype(np.int32)
        w=road['w']/2
        priority=rank.get(road['kind'],2)
        cv2.polylines(lanes,[np.rint(grid(road['p'])*16).astype(np.int32)],False,1,max(1,round(w)),shift=4)
        cv2.polylines(corridor,[p],False,priority,round(w+2.2))
        cv2.polylines(pavement,[p],False,1,round(w+(2.2 if priority>=4 else 1)))
        cv2.polylines(center,[p],False,1,1)
        if road['bridge']:cv2.polylines(deck,[p],False,1,1)

    # The shared height field can only hold one level at a stacked junction.
    # Split the adjustment between the cut and fill, easing both approaches.
    # Values are target grades per road class, converted to rise per grid step.
    limit=np.array([np.inf,.096,.073,.0625,.051,.045],np.float32)[corridor]*2
    roads=corridor>0
    fixed=roads&(protection==2)
    river=(deck&water)>0
    samples=ground.copy()
    # A bridge split into several OSM ways can have both ends over water.
    # Keep higher surveyed approaches and infer a minimum clearance there.
    samples[river]=np.maximum(samples[river],raw[river]+3.2)
    high=grade_envelope(np.where(center,samples,-np.inf),limit)
    low=-grade_envelope(np.where(center,-samples,-np.inf),limit)
    fitted=(high+low)*.5
    fitted[river]=np.maximum(fitted[river],samples[river])
    fitted[fixed]=ground[fixed]
    fitted=grade_envelope(fitted,limit)
    fitted[fixed]=ground[fixed]
    fitted=-grade_envelope(-fitted,limit)

    # Round crests and sags with short, normalized steps. A single wide blur
    # would mix parallel roads on opposite sides of a grade-separated median.
    mask=roads.astype(np.float32)
    norm=mask/np.maximum(cv2.GaussianBlur(mask,(3,3),1),1.e-6)
    for _ in range(14):
        fitted=cv2.GaussianBlur(fitted,(3,3),1)*norm
    delta=(fitted-ground)*mask
    changed=(center>0)&((high-low>.02)|(np.abs(delta)>.14))
    changed|=fixed|(np.abs(delta)>.55)
    distance=cv2.distanceTransform((~changed).astype(np.uint8),cv2.DIST_L2,5)
    t=np.clip((15-distance)/9,0,1)
    correction=cv2.GaussianBlur(delta,(0,0),3.2)/np.maximum(.38,cv2.GaussianBlur(mask,(0,0),3.2))
    correction[roads]=delta[roads]
    # Preserve the lake, terraces and level landmark pads. Other foundations
    # stay unchanged except where a mapped lane itself crosses the footprint.
    correction[(protection==2)|((protection>0)&(pavement==0))|open_water|((water>0)&~roads)]=0
    ground+=correction*t*t*(3-2*t)
    fit_walks(ground,protection,water,open_water,lanes)
    terraces(ground,protection,water,lanes)

if __name__=='__main__':
    surface = interpolate()
    protection = np.zeros(surface.shape,np.uint8)
    water,open_water = water_masks()
    ground = roadbeds(foundations(surface,protection),open_water)
    landscape(ground,protection)
    fit_grades(ground,surface,protection,water,open_water)
    print('NAVD88 range',ground.min(),ground.max())
    encoded=np.rint((ground-210)*100).astype('<u2')
    encoded[:,1:]=encoded[:,1:]-encoded[:,:-1]
    (out/'elevation.bin').write_bytes(gzip.compress(encoded.tobytes(),compresslevel=7,mtime=0))
