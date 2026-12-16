import { chapters } from './landmarks/greek/chapters.ts'
import type { City, Venue } from './data.ts'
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
      p.district='Inside '+complex.name
      p.aliases+=' '+complex.name
      if(complex.room==='market'||complex.room==='union'||complex.room==='sel')p.parent=complex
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

export function directory(city:City){
  const venues = (city.venues??[]).map(venuePlace)
  const known = new Set([...places,...greek,...venues].map(p=>p.building))
  const other: Place[]=[]
  for(const b of city.buildings){
    if(!b.name||known.has(b.id)||historic.has(b.id))continue
    // Aim the camera at the centre, while putting the walker outside a wall.
    const n=b.holes[0]??b.p.length/2
    let x=0,z=0
    for(let j=0;j<n;j++){x+=b.p[2*j];z+=b.p[2*j+1]}
    x/=n;z/=n
    other.push({name:b.name,district:near(x,z),eye:[x+75,b.h+65,z+97],target:[x,b.h*.45,z],
      walk:[b.p[0]+7,b.p[1]+10,x,z],building:b.id})
  }
  return {venues,other,greek}
}

// A spatial lookup keeps the per-frame checks local, even with thousands of
// entrances. Only activate an entrance with a walkable approach from outside.
export function streetDoors(venues: Place[],walkable:(x:number,z:number)=>boolean){
  const cells=new Map<number,Place[]>()
  const key=(x:number,z:number)=>Math.floor(x/24)*512+Math.floor(z/24)
  const vacant:Place[]=[]
  for(const p of venues){
    if(!p.business?.front||!p.doors)continue
    const [a,b,nx,nz]=shopEntrance(p.business)!
    let distance=0
    for(let t=1.52;t<6.4;t+=.16){
      if(!walkable(a+nx*t,b+nz*t))break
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
