import { Group } from 'three'
import type { City, Venue } from '../data'
import { Front } from './campusShops/mesh'
import { Palette } from './campusShops/glass'
import { donuts } from './campusShops/donuts'
import { milkTea, zupas } from './campusShops/eighteenth'
import { moys, ethyl, midway } from './campusShops/high'
import { newport, neighbors } from './campusShops/newport'
import { outRInn, varsity } from './campusShops/pubs'

type Builder=(f:Front,p:Palette,width:number)=>void

// Restrict even the chains and duplicate names to these OSM storefronts.
// Each local X origin is the storefront centre from Venue.front.
const sites=new Map<string,[string,Builder]>([
  ['Out-R-Inn',['a961480500',outRInn]],
  ['Varsity Club',['a322616638',varsity]],
  ['Midway on High',['a793363630',midway]],
  ['Ethyl & Tank',['a793363632',ethyl]],
  ['Newport Music Hall',['a783201284',newport]],
  ['The Big Bar & Grill',['a783201284',(f,p)=>neighbors(f,p,true)]],
  ['Chipotle',['a783201284',(f,p)=>neighbors(f,p,false)]],
  ['Cafe Zupas',['a1054070118',zupas]],
  ['Millions of Milk Tea',['a3121807168',milkTea]],
  ['Buckeye Donuts',['a783199046',donuts]],
  ["Moy's Chinese Restaurant",['a783199046',moys]],
])

export const specialShops=new Set(sites.keys())

export function isCampusShop(v:Venue){
  return !!v.front && !!v.building && sites.get(v.name)?.[0]===v.building
}

export function createCampusShops(city:City):Group {
  const group=new Group()
  group.name='Campus storefronts'
  const palette=new Palette(),material=palette.material()
  // A fixed packing order keeps the texture layout independent of POI order.
  const found=new Map(city.venues?.filter(isCampusShop).map(v=>[v.name,v]))
  for(const [name,[,build]] of sites){
    const v=found.get(name)
    if(!v?.front)continue
    const f=new Front()
    build(f,palette,v.front[4])
    group.add(f.mesh(v,material))
  }
  return group
}

// A single curb tree outside the northern window of Moy's. Register
// it before foliage and route planning so its trunk is solid for walkers.
export function prepareCampusShops(city:City) {
  const facade=city.venues?.find(v=>v.building==='a783199046'&&v.name==='Buckeye Donuts')?.front
  if(!facade)return
  const [x,z,nx,nz]=facade
  const east=x+6.24*nz+1.65*nx,south=z-6.24*nx+1.65*nz
  for(let i=0;i<city.trees.length;i+=3){
    if((city.trees[i]-east)**2+(city.trees[i+1]-south)**2<4)return
  }
  city.trees.push(east,south,9.65)
}
