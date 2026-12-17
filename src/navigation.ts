import type { Building, City, Footprint } from './data.ts'
import { halfLength,halfWidth } from './data.ts'
import { landingSites } from './landing.ts'
import { elevation } from './elevation.ts'
import { knowltonArcade, masonArcade } from './landmarks/fisher/arcades.ts'
import { transitIds } from './landmarks/transit/sites.ts'
import { riverParkIds } from './landmarks/riverParks/sites.ts'

export function contains({p,holes}:Footprint,x:number,z:number,radius=0){
  let inside=false, start=0
  for(let ring=0;ring<=holes.length;ring++){
    const end=holes[ring]??p.length/2
    for(let i=start,j=end-1;i<end;j=i++){
      const a=p[i*2],b=p[i*2+1],c=p[j*2],d=p[j*2+1]
      if(radius>0){
        const dx=c-a,dz=d-b
        const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
        if((x-a-dx*t)**2+(z-b-dz*t)**2<radius*radius)return true
      }
      if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside
    }
    start=end
  }
  return inside
}

export { onField } from './field.ts'

// The two Iuka wings share one OSM polygon. Its upper storeys span an
// open driveway. Reserve the side clearance here, keep the roof for flying.
function iukaPassage(x:number,z:number){
  const u=x-632.76,v=z+1950.81
  const along=u*.71934+v*.69466
  return along>-.9&&along<8&&Math.abs(u*.69466-v*.71934)<1.92
}

// Keep the upper-floor silhouette for orbit and flight. At walking height,
// walls and piers in covered public spaces are indexed from the 3D models.
const openStructures=new Set(['a347698436','a325765420','a325765422','a1077194156','a308408944','a1108709138','a1108709140','a308408894','a1382867942',...transitIds,...riverParkIds])
const c=Math.cos(.1487),s=Math.sin(.1487)
const pageCos=Math.cos(.78643),pageSin=Math.sin(.78643)
// Page Hall's raised entry and College Road stair are outside the OSM
// facade. Their underside is solid, even between the mesh's vertical faces.
function pageStairs(x:number,z:number){
  const dx=x-201.255,dz=z+1573.126
  const u=-dx*pageCos+dz*pageSin+.56,v=-dx*pageSin-dz*pageCos
  return Math.abs(u)<7.3&&v>14.8&&v<25.82
}
const chemistryUtility:Footprint={p:[50.9,-1962.6,49.8,-1969.8,57.4,-1971,59.3,-1967.7,52.9,-1959.7],i:[],holes:[]}
function throughPassage(id:string,x:number,z:number){
  if(openStructures.has(id))return true
  if(id==='a17327319')return knowltonArcade(x,z)
  if(id==='a308409528')return masonArcade(x,z)
  if(id==='a1387818342')return z> -1726.6-.149*(x-168)
  if(id==='a308409266')return x> -339.2&&x< -334.9&&z> -1522.2&&z< -1515.7
  if(id==='a601685412'){
    const dx=x+343.75,dz=z+1908.65
    const u=dx*c-dz*s,v=dx*s+dz*c
    return u>1.1&&u<9.3&&v>1.15&&v<9.6
  }
  if(id==='a1075077694'){
    // Wexner Center's public east–west passage and its eastern arcade.
    return Math.abs(z+1694.83-.07159*(x-189.04))<1.68||x>224.94-.07159*(z+1664.09)-1.91
  }
  if(id==='a663865190'){
    const dx=x+110.97,dz=z+2045.98
    const u=dx*c-dz*s,v=dx*s+dz*c
    return u>14&&v<6.5&&!(u>14.3&&u<24.5&&v> -13.5&&v<2.6)
  }
  if(id==='a274463510')return .14436*(x-850)+.98953*(z-1450)>272.9
  if(id==='a1769411296')return x> -723.2&&z< -1162
  if(id==='a29229305'||id==='a80955220'){
    // Convention Center Drive and the shared-use trail pass below the hall.
    const dx=x-889.6,dz=z-1591.2
    const u=-.819152*dx+.573576*dz,v=-.573576*dx-.819152*dz
    return u> -62&&u<60&&v> -11.4&&v<10
  }
  if(id==='a1139011980')return iukaPassage(x,z)
  if(id==='a308409358')return x< -407&&z> -2195&&z< -2179
  if(id==='a1194956150')return z>3356.5+(x-544.8)*4.7/15&&x>541&&x<560
  if(id==='a4150867'){
    const dx=x+183,dz=z+1923
    const u=dx*c-dz*s,v=dx*s+dz*c
    return u> -10&&u<14.36&&v>6.8&&v<14.7
  }
  if(id==='a308409612'){
    const dx=x+114.5,dz=z+1848.5
    const u=dx*c-dz*s,v=dx*s+dz*c
    if(u>17.35&&u<22.95&&v> -17.3&&v<16.72)return true
    if(u>18.75&&u<21.84&&v> -19.45&&v<18.75)return true
    if(u>22.65&&u<24.5){
      const a=Math.abs(v+.39)
      return a<1.57||Math.abs(a-6.18)<.92||Math.abs(a-10.42)<.92||Math.abs(a-14.66)<.92
    }
  }
  return false
}
function key(x:number,z:number){return Math.floor(x/64)*256+Math.floor(z/64)}
export type Obstacles=((x:number,z:number)=>boolean)&{ceiling?:(x:number,z:number,radius:number)=>number}
export function navigation(city:City, occupied?:Obstacles){
  const cells=new Map<number,Building[]>()
  for(const b of city.buildings){
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
    for(let i=0;i<b.p.length;i+=2){
      left=Math.min(left,b.p[i]);right=Math.max(right,b.p[i])
      top=Math.min(top,b.p[i+1]);bottom=Math.max(bottom,b.p[i+1])
    }
    for(let x=left-4;x<right+68;x+=64)for(let z=top-4;z<bottom+68;z+=64){
      const id=key(x,z)
      if(!cells.has(id))cells.set(id,[])
      cells.get(id)!.push(b)
    }
  }
  // The field is a hole in the stands for walking and flying but is still
  // part of the stadium when selecting it from above.
  const stadium=city.buildings.find(b=>b.id==='a3278381')
  const bowl=stadium?.holes.length?{p:stadium.p.slice(0,stadium.holes[0]*2),holes:[],i:[]}:undefined
  function building(x:number,z:number,y?:number,ground=0) {
    const candidates=cells.get(key(x,z))
    if(!candidates)return
    if(y===undefined)return candidates.find(b=>contains(b,x,z))
    // Baked heights describe ordinary roofs. Also sample the same 1 m
    // height field as flight to catch towers, upper decks and scoreboards.
    const detail=ground+(occupied?.ceiling?.(x,z,0)??0)
    for(const b of candidates){
      const bottom=b.base??ground
      if(b.minHeight&&y<bottom+b.minHeight)continue
      if(y<=Math.max(bottom+b.h,detail)&&contains(b,x,z))return b
      if(b===stadium&&bowl&&y<=Math.max(ground+.5,detail)&&contains(bowl,x,z))return b
    }
  }
  function airspace(x:number,z:number,radius=1.2){
    const ground=elevation(x,z)
    let h=ground+(occupied?.ceiling?.(x,z,radius)??0)
    const list=cells.get(key(x,z))
    if(list)for(const b of list){
      const top=(b.base??0)+b.h+(b.gable?2:1.6)
      if(h<top&&contains(b,x,z,radius))h=top
    }
    return Math.max(h+1.52,ground+1.68)
  }
  const bridges=city.roads.concat(city.paths).filter(r=>r.bridge)
  function overBridge(x:number,z:number) {
    for(const {p,w} of bridges){
      for(let i=2;i<p.length;i+=2){
        const a=p[i-2],b=p[i-1],dx=p[i]-a,dz=p[i+1]-b
        const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
        if((x-a-dx*t)**2+(z-b-dz*t)**2<=(w*.5+1)**2)return true
      }
    }
    return false
  }
  const waters=city.water.map(f=>{
    const xs=f.p.filter((_,i)=>!(i%2)),zs=f.p.filter((_,i)=>i%2)
    return {f,left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...zs),bottom:Math.max(...zs)}
  })
  function walkable(x:number,z:number) {
    if(Math.abs(x)>halfWidth-2||Math.abs(z)>halfLength-2)return false
    if(x>175&&x<197&&z> -1598&&z< -1577&&pageStairs(x,z))return false
    if(x>49&&x<60&&z> -1972&&z< -1959&&contains(chemistryUtility,x,z,.46))return false
    if(cells.get(key(x,z))?.some(b=>(b.minHeight??0)<2.2&&contains(b,x,z,.48)&&!throughPassage(b.id,x,z))||occupied?.(x,z)||Math.hypot(x+165.72,z+1596.54)<1.6)return false
    return !waters.some(w=>x>w.left&&x<w.right&&z>w.top&&z<w.bottom&&contains(w.f,x,z))||overBridge(x,z)
  }
  return {building,walkable,airspace,...landingSites(city.paths,walkable,airspace)}
}
