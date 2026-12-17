import type { Building, City, Road } from './data.ts'
import { elevation } from './elevation.ts'
import type { Place } from './places.ts'
import type { navigation } from './navigation.ts'

type Navigation=ReturnType<typeof navigation>
type Walk=Place['walk']
type View=Pick<Place,'eye'|'target'>

// These sight lines were checked against the modelled stairs, arcades and
// foyers. Coordinates are in the same X (east), Z (south) frame as OSM.
const walks:Record<string,Walk>={
  a308409246:[177.1,-1596.3,189.6,-1584.7],
  a663865190:[-81,-2005,-99,-2011], a308408714:[20,-1917,16,-1944],
  a17327319:[-343,-2061,-351.5,-2079.6],
  a308409648:[-905,-3062,-963,-3064], a1143408296:[-1181,-2760,-1223,-2713],
  a1143408290:[-1299,-3089,-1381,-3025], a308409528:[-307,-2202,-299,-2178],
  a909924710:[-68,-2215,-67,-2240], a751457790:[77,-2109,87,-2124],
  a321252484:[-211,-2153,-197,-2145],a308409640:[-23,-2220,-7,-2238],
  a909924702:[-12,-2148,-13,-2194],a793548048:[-560,-2396,-548,-2436],
  a308408886:[-334,-2056,-305,-2060], a317405262:[-335,-1580,-358,-1601],
  a308409362:[-274,-1639,-312,-1640], a4150873:[-275.47,-1429.98,-293.66,-1423.16],
  a747411226:[-263.44,-1313.71,-280.24,-1311.09],
  a308409516:[-322.56,-1104.66,-290.46,-1106.44],
  a121645640:[-1305.1,-1990.1,-1293.4,-1989.4], a308408902:[-1372.5,-2004.7,-1373.1,-1993.1],
  a121645638:[-1219.9,-2075.3,-1231.6,-2076.1], a308409602:[-1386.8,-2094.8,-1398.5,-2095.5],
  a308409454:[-1100.3,-2202.4,-1099.7,-2214.1], a321001230:[-1337.3,-2242.5,-1325.6,-2241.7],
  a308409662:[-1723,-1989.1,-1722.3,-2000.8], a308408848:[-1309.1,-1821.2,-1309.7,-1811.2],
  a1007667338:[-1201.2,-1684.3,-1189.5,-1683.7],a308408896:[-1417.4,-1863.2,-1416.6,-1874.9],
  a2894090252:[-2520.9,-2762.4,-2532.6,-2763], a2107444928:[-2428.8,-3059.5,-2417.2,-3058.8],
  a721878236:[-664.4,-3762,-653.9,-3767.2], a721878246:[-623,-3904,-581,-3904],
}
const views:Record<string,View>={
  a308409246:{eye:[137,21,-1623],target:[201,7,-1573]},
  a663865190:{eye:[-68,16,-1991],target:[-107,12,-2038]},
  a17327319:{eye:[-305,20,-2020],target:[-361,10,-2064]},
  a308408714:{eye:[20,2.35,-1917],target:[21,9,-1947]},
  a308409134:{eye:[-262.8,86,-1717.6],target:[-410,11,-1799]},
  a308409648:{eye:[-976,109,-2752],target:[-1086,8,-2967]},
  a1143408296:{eye:[-1068,100,-2818],target:[-1209,3,-2738]},
  a1143408290:{eye:[-1183,118,-2867],target:[-1334,6,-3036]},
  a1058976796:{eye:[-1262,37,-3102],target:[-1344,6,-3193]},
  a2230566516:{eye:[-1084,101,-3113],target:[-1191,4,-3231]},
  a4150873:{eye:[-261.67,7,-1418.9],target:[-293.67,6.9,-1423.2]},
  a747411226:{eye:[-244.16,11,-1306.49],target:[-280.25,8.9,-1311.19]},
  a308409516:{eye:[-336.06,6,-1093.54],target:[-288.49,7,-1106.73]},
}

type Segment={x:number; z:number; dx:number; dz:number; length2:number; width:number}
const key=(x:number,z:number)=>Math.floor(x/32)*512+Math.floor(z/32)

// Used only while choosing starting positions. The temporary index can be
// reclaimed before play starts, independently of the collision index.
function surface(roads:Road[]) {
  const cells=new Map<number,Segment[]>()
  for(const {p,w} of roads){
    for(let j=2;j<p.length;j+=2){
      const x=p[j-2],z=p[j-1],dx=p[j]-x,dz=p[j+1]-z
      const segment={x,z,dx,dz,length2:dx*dx+dz*dz||1,width:w*.5}
      const border=segment.width+1.2
      const xmax=Math.floor((Math.max(x,p[j])+border)/32)
      const zmax=Math.floor((Math.max(z,p[j+1])+border)/32)
      for(let a=Math.floor((Math.min(x,p[j])-border)/32);a<=xmax;a++){
        for(let b=Math.floor((Math.min(z,p[j+1])-border)/32);b<=zmax;b++){
          const id=a*512+b
          let cell=cells.get(id)
          if(!cell)cells.set(id,cell=[])
          cell.push(segment)
        }
      }
    }
  }
  return (x:number,z:number,margin=0)=>{
    const list=cells.get(key(x,z))
    if(!list)return false
    for(const s of list){
      const a=x-s.x,b=z-s.z
      const t=Math.max(0,Math.min(1,(a*s.dx+b*s.dz)/s.length2))
      if((a-t*s.dx)**2+(b-t*s.dz)**2<(s.width+margin)**2)return true
    }
    return false
  }
}

// Return the nearest segment of the outer boundary, with its unit exterior
// normal. The bake orients all outer rings counter-clockwise in X and Z.
function wall(b:Building,x:number,z:number) {
  const p=b.p,n=(b.holes[0]??p.length/2)*2
  let best=Infinity,nx=0,nz=1
  for(let i=0,j=n-2;i<n;j=i,i+=2){
    const dx=p[i]-p[j],dz=p[i+1]-p[j+1],length2=dx*dx+dz*dz
    if(length2<.01)continue
    const a=x-p[j],c=z-p[j+1]
    const t=Math.max(0,Math.min(1,(a*dx+c*dz)/length2))
    const d=(a-t*dx)**2+(c-t*dz)**2
    if(d>=best)continue
    best=d;nx=dz/Math.sqrt(length2);nz=-dx/Math.sqrt(length2)
  }
  return [nx,nz]
}

export function approaches(city:City,nav:Navigation) {
  const inRoad=surface(city.roads),onPath=surface(city.paths)
  function choose(b:Building):Walk {
    const marked=walks[b.id]
    if(marked&&nav.walkable(marked[0],marked[1]))return marked
    const p=b.p,n=(b.holes[0]??p.length/2)*2
    let best=-Infinity,walk:Walk|undefined
    function check(x:number,z:number,nx:number,nz:number,bonus:number){
      let start=0,paved=0
      const base=elevation(x,z)
      for(let t=1.6;t<17;t+=1.15){
        const a=x+t*nx,c=z+t*nz
        if(!nav.walkable(a,c)){
          if(start||t>=5)break
          continue
        }
        if(inRoad(a,c,.65))break
        if(!start)start=t
        const foot=onPath(a,c,.5)
        if(foot)paved++
        if(t<4)continue
        const score=bonus+t*.55+paved*.48+(foot?3:0)-start-Math.abs(elevation(a,c)-base)
        if(score>best){
          walk=[a,c,x,z]
          best=score
        }
      }
    }
    const doors=b.campus?.entrances
    if(doors)for(let i=0;i<doors.length;i+=2){
      const x=doors[i],z=doors[i+1],[nx,nz]=wall(b,x,z)
      check(x,z,nx,nz,3)
      // Navigable paths often meet a setback entrance at an angle.
      for(const d of [-.5,.5])check(x,z,nx*.866-nz*d,nz*.866+nx*d,0)
    }
    if(walk)return walk
    // When there is no public door record, frame a facade from a clear
    // sidewalk. Never advertise a synthetic wall midpoint as an entrance.
    const edges=[]
    for(let i=0,j=n-2;i<n;j=i,i+=2){
      const dx=p[i]-p[j],dz=p[i+1]-p[j+1],length=Math.hypot(dx,dz)
      if(length>.2)edges.push({x:p[j]+dx*.5,z:p[j+1]+dz*.5,nx:dz/length,nz:-dx/length,length})
    }
    edges.sort((a,b)=>b.length-a.length)
    for(const edge of edges.slice(0,6))check(edge.x,edge.z,edge.nx,edge.nz,Math.min(5,edge.length/7))
    if(walk)return walk
    const e=edges[0]
    const point=nav.landing(e?e.x+e.nx*3:p[0],e?e.z+e.nz*3:p[1])
    return [point.x,point.z,e?.x??p[0],e?.z??p[1]]
  }
  return {inRoad,choose}
}

export function exteriorView(b:Building,walk:Walk,x:number,z:number):View {
  if(views[b.id])return views[b.id]
  const [a,c,u,v]=walk
  const angle=Math.atan2(a-u,c-v)+.31
  let radius=6
  const end=(b.holes[0]??b.p.length/2)*2
  for(let j=0;j<end;j+=2)radius=Math.max(radius,Math.hypot(x-b.p[j],z-b.p[j+1]))
  const d=Math.max(24,radius*2.1,b.h*1.48)
  return {eye:[x+d*Math.sin(angle),b.h*.83+radius*.58,z+d*Math.cos(angle)],target:[x,b.h*.42,z]}
}
