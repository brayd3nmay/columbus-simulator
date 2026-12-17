import { chapters } from './landmarks/greek/chapters.ts'
import type { Building, City, Venue } from './data.ts'
import { exteriorView, type approaches } from './approaches.ts'
import { near, places, type Place } from './places.ts'

// Current chapter houses replace historic labels on the same OSM buildings.
const historic = new Set(['a1139011210','a464147332','a1066142426','a1066142936','a756349568','a1139429004','a1549934584'])
const nicknames:Record<string,string>={
  'ΠΚΑ':'pike','ΣΦΕ':'sig ep sigep','ΑΧΩ':'axo','ΔΤΔ':'delts','ΣΑΕ':'sae','ΒΘΠ':'beta',
  'ΑΞΔ':'axid','ΔΓ':'dee gee','ΚΚΓ':'kappa','ΦΚΤ':'phi tau','ΔΔΔ':'delta delta delta tri delt',
  'ΦΓΔ':'fiji', 'ΑΕΠ':'aepi','ΑΦ':'a phi','ΣΧ':'sig chi'
}
export const greek: Place[] = chapters.map(({name,id,kind,walk,letters}) => {
  const [x,z,a,b] = walk
  return {name,building:id,walk,district:letters+' · '+kind,
    eye:[x+.3*(x-a),8,z+.3*(z-b)],target:[a,4,b],
    aliases:letters+' '+name.split(' ').map(s=>s[0]).join('')+' '+kind+' Greek life chapter house '+(kind==='Sorority'?'srat sororities':'frat fraternities')+' '+(nicknames[letters]??''),
    category:'Greek'}
})

const palette = ['#832132','#11455a','#6f311d','#016957','#723949','#153565','#ab4221','#8c1f30','#2e4249','#176650']
export function storefrontColor(name:string){
  if(/Starbucks|sweetgreen/i.test(name))return '#08664c'
  if(/Chipotle/i.test(name))return '#933327'
  if(/Target|Donatos|Chick-fil-A|CVS|Buckeye|Wendy|Can[e']s|Dave.s Hot/i.test(name))return '#ba1631'
  if(/Waffle House|Buffalo Wild Wings/i.test(name))return '#ce9421'
  if(/McDonald/i.test(name))return '#9d171f'
  let h=0
  for(const ch of name)h=(Math.imul(31,h)+ch.charCodeAt(0))>>>0
  return palette[h%palette.length]
}

export function venuePlace(v:Venue):Place {
  v.accent ||= storefrontColor(v.name)
  const {name,building,kind}=v
  const [a,b,nx,nz]=shopEntrance(v)??[v.x,v.z,0,1]
  const area=near(a,b)
  const district=(kind==='Cafe'?'Café':kind)+' · '+(v.address||area)
  const p:Place={name,district,building,category:kind,business:v,aliases:[v.aliases,area,v.address,v.cuisine,v.subtype,kind].join(' '),
    walk:[a+nx*6,b+nz*6,a,b],eye:[a+nx*13+nz*3,4.1,b+nz*13-nx*3],target:[a,2.6,b]}
  if(v.front){
    p.doors=[[a+nx*.24,b+nz*.24]]
    if(building==='a783201284'&&name==='Newport Music Hall')p.venueRoom='newport'
    if(building==='a961480500'&&name==='Out-R-Inn')p.venueRoom='outrinn'
    if(building==='a793363632'&&name==='Ethyl & Tank')p.venueRoom='ethyl'
    // See the projecting neon blade and awning together from the corner.
    if(isBuckeyeDonuts(v)){
      p.venueRoom='donuts'
      p.eye=[a+14*nx-7*nz,1.82,b+14*nz+7*nx]
      p.target=[a,3.4,b]
    }
  }else{
    const complex=places.find(p=>p.building&&p.building===building)
    if(complex){
      p.eye=complex.eye;p.walk=complex.walk;p.target=complex.target
      p.district=v.section?'GCCC · '+v.section:'Inside '+complex.name
      p.aliases+=' '+complex.name
      if(complex.room==='market'||complex.room==='union'||complex.room==='sel'||
          (complex.room==='convention'&&v.section==='South Café & Marketplace'))p.parent=complex
      return p
    }
    p.eye=[a+57,(v.height??36)+38,b+54]
    p.target=[a,5,b]
  }
  return p
}

// The single door of Buckeye Donuts is left of the window, while the fascia
// spans the entire bay. Keep the facade origin independent of the threshold.
export function isBuckeyeDonuts(v:Venue) {
  return v.building==='a783199046'&&v.name==='Buckeye Donuts'
}

export function shopEntrance(v:Venue):Venue['front'] {
  if(!v.front)return v.front
  const offset=isBuckeyeDonuts(v)?1.5:
    v.building==='a3121854264'&&v.name==='Waffle House'?-2.73:
    v.building==='a3121854264'&&v.name==='Blaze Pizza'?.95:
    v.building==='a783199046'&&v.name==="Moy's Chinese Restaurant"?-1.8:
    v.building==='a3121807168'&&v.name==='Millions of Milk Tea'?2.16:0
  if(!offset)return v.front
  const [x,z,nx,nz,w]=v.front
  return [x-offset*nz,z+offset*nx,nx,nz,w]
}

export function directory(city:City,sites:ReturnType<typeof approaches>){
  const venues = (city.venues??[]).map(venuePlace)
  const known = new Set([...places,...greek].map(p=>p.building))
  const tenants = new Set(venues.map(p=>p.building+'|'+p.name.toLowerCase()))
  const campus=new Map<string,NonNullable<Building['campus']>>()
  const other: Place[]=[]
  for(const b of city.buildings){
    if(b.campus)campus.set(b.id,b.campus)
    if(!b.name||known.has(b.id)||historic.has(b.id))continue
    if(!b.campus&&tenants.has(b.id+'|'+b.name.toLowerCase()))continue
    known.add(b.id)
    const n=b.holes[0]??b.p.length/2
    let x=0,z=0
    for(let j=0;j<n;j++){x+=b.p[2*j];z+=b.p[2*j+1]}
    x/=n;z/=n
    const walk=sites.choose(b)
    other.push({name:b.name,district:b.campus?.district??near(x,z),...exteriorView(b,walk,x,z),walk,building:b.id})
  }
  // A café or shop inside an academic building may not have a separate
  // street entrance. Route people to the host instead of its parcel centre.
  const hosts=new Map(other.map(p=>[p.building,p]))
  for(const p of venues){
    if(p.business?.front||p.parent)continue
    const host=hosts.get(p.building)
    if(!host)continue
    p.walk=host.walk
    p.eye=host.eye
    p.target=host.target
    p.district='Inside '+host.name
    p.aliases+=' '+host.name
  }
  return {venues,other,greek,campus}
}

// A spatial lookup keeps the per-frame checks local, even with thousands of
// entrances. Only activate an entrance with a walkable approach from outside.
export function streetDoors(venues: Place[],walkable:(x:number,z:number)=>boolean,inRoad:(x:number,z:number,clearance:number)=>boolean){
  const cells=new Map<number,Place[]>()
  const key=(x:number,z:number)=>Math.floor(x/24)*512+Math.floor(z/24)
  const vacant:Place[]=[]
  for(const p of venues){
    if(!p.business?.front||!p.doors)continue
    const [a,b,nx,nz]=shopEntrance(p.business)!
    let distance=0
    for(let t=1.52;t<6.4;t+=.16){
      const x=a+nx*t,z=b+nz*t
      if(!walkable(x,z)||t>2.5&&inRoad(x,z,.6))break
      distance=t
    }
    if(distance<1.6)continue
    p.walk=[a+nx*distance,b+nz*distance,a,b]
    p.room='shop'
    for(let u=a-12;u<=a+36;u+=24)for(let v=b-12;v<=b+36;v+=24){
      const k=key(u,v)
      if(!cells.has(k))cells.set(k,[])
      cells.get(k)!.push(p)
    }
  }
  return (x:number,z:number)=>cells.get(key(x,z))??vacant
}
