import { Group, LOD } from 'three'
import type { City, Venue } from '../data'
import { Palette } from './campusShops/glass'
import { Shop, type Builder } from './nightlife/shop'
import * as lane from './nightlife/lane'
import * as coffee from './nightlife/coffee'
import * as retail from './nightlife/retail'
import * as patios from './nightlife/patios'
import * as gateway from './nightlife/gateway'
import * as oldNorth from './nightlife/oldNorth'

// Distances left/right of each entrance, in metres. A limit wider than the
// measured OSM wall is clipped at that wall. For shared buildings these are
// the boundaries between neighbouring retail bays.
type Site=[string,string,Builder,number,number,number?]
const sites:Site[]=[
  ['a1160004872','Insomnia Cookies',coffee.insomnia,6.011,3.458,7.455],
  ['a322616840','Panera Bread',coffee.panera,4.48,3.941,4.837],
  ['a36233973','Daydreamer Coffee',coffee.daydream,6.633,6.837],
  ['a36233973','Bagels & Co',coffee.bagels,7.511,3.411],
  ['a36233973','Uncle Frico’s Pizza',coffee.frico,3.841,3.909],
  ['a1232827692','Cuppa Cha',coffee.cha,4.751,4.884],
  ['a961480502','7 Brew',retail.brew,5.834,3.08],
  ['a961480496','United Dairy Farmers',retail.dairy,9,9,3.75],
  ['a1054070080','Donatos Pizza',retail.donatos,10,4,7.57],
  ['a1054070114',"Dirty Frank's",retail.frank,4.174,3.24],
  ['a16411007','Target',retail.target,11.32,7.06,5.33],
  ['a1540944824','Ohio State Team Shop',retail.apparel,7.391,7.82,5.34],
  ['a3121854264','Waffle House',retail.row,4.965,4.612,5.89],
  ['a3121854264',"Dunkin'",retail.row,4.59,4.043,5.89],
  ['a3121854264','Blaze Pizza',retail.row,4.032,3.163,5.89],
  ['a783201286','United Dairy Farmers',retail.dairy,5.2,8.65,4.09],
  ['a960627110','Clothing Underground',retail.apparel,6.48,6.214,7.22],
  ['a783202664',"Raising Cane's",retail.canes,6.89,3.41,5.011],
  ['a1234560520','Maya Café & Hookah',patios.maya,4,5.91,7.08],
  ['a2452741168','Joey’s Place',patios.joey,5.33,5.34,4.68],
  ['a2449293980','Cazuelas Mexican Cantina',patios.cazuelas,5.63,19,4.61],
  ['a782891400','Cazuelas Gateway',patios.cazuelas,3.51,10.887,5.12],
  ['a960627114','Plaza Mexican Grill',gateway.plaza,9.3,4.17],
  ['a783202664','Leo’s on the Alley',gateway.leos,5.12,6.14,4.92],
  ['a772154286','Barnes & Noble',gateway.books,3.25,9.59,10.98],
  ['a772154286','Eupouria',gateway.eupouria,3.055,8.31,4.97],
  ['a772154286','Dog Haus Biergarten',gateway.dog,9.78,4.29,5.06],
  ['a782891400','Game Arena',gateway.arena,7.52,8.33,11.36],
  ['a782891400','The Torpedo Room',gateway.gateway,5.696,6.031,11.94],
  ['a782891400','Jimmy John’s',lane.jimmy,4,4.74,4.97],
  ['a2695796836','The Village Idiot',gateway.idiot,3.59,5.21],
  ['a1095491626','The Spacebar',oldNorth.spacebar,10,8,7.33],
  ['a1095491632','Old North Arcade',oldNorth.arcade,4,4,4.53],
  ['a1093732622','Dirty Dungarees',oldNorth.laundry,8,3.22,3.8],
  ['a1095491630',"Jack & Benny's",oldNorth.jack,5,6.51,5.28],
  ['a1234560622','The Blue Danube',oldNorth.dube,9,3.4,5.79],
  ['a1234560632','Dick’s Den',oldNorth.den,7.4,3.7,7.59],
  ['a1095491622','Kafe Kerouac',oldNorth.kerouac,3.49,3.19,8.59],
  ['a1160004870','Threes Above High',lane.threes,8,8,6.5],
  ['a322620728','The O on Lane',lane.onLane,5,21,4.34],
  ['a752513160','The Library Bar',lane.library,7,4,4.59],
  ['a752513156','Cottage Inn Pizza',lane.cottage,4,4,4.8],
  ['a752513164','Jimmy John’s',lane.jimmy,3,3,4.8],
  ['a36233973','Victory Lap',lane.victory,3.08,8.15],
  ['a752513168','The Horseshoe Country Bar',lane.horseshoe,7,9,5.95],
  ['a752513152','Buffalo Wild Wings',lane.wings,4,4,5.55],
]
const key=(v:Venue)=>v.building+'|'+v.name
const selectedBuildings=new Set(sites.map(site=>site[0]))
const locations=new Map(sites.map(site=>[site[0]+'|'+site[1],site]))
export const isNightlifeShop=(v:Venue)=>!!v.front&&locations.has(key(v))

export function createNightlife(city:City):Group {
  const group=new Group()
  group.name='High Street and Lane Avenue'
  const found=new Map(city.venues?.filter(isNightlifeShop).map(v=>[key(v),v]))
  if(!found.size)return group
  const buildings=new Map(city.buildings.filter(b=>selectedBuildings.has(b.id)).map(b=>[b.id,b]))
  let atlas=new Palette(),material=atlas.material()
  for(const [address,[id,name,make,left,right,top]] of locations){
    const v=found.get(address),b=buildings.get(id)
    if(!v?.front||!b)continue
    let shop=new Shop(v,atlas,b,left,right,top)
    try {
      make(shop)
    } catch(error) {
      // One texture page fits today's inventory. If an edit fills the page,
      // restart just this storefront on the next one, retaining prior shops.
      if(!(error instanceof Error)||error.message!=='Campus storefront texture page is full')throw error
      atlas=new Palette()
      material=atlas.material()
      shop=new Shop(v,atlas,b,left,right,top)
      make(shop)
    }
    // One shared atlas material and one draw per visible shop. Leave the OSM
    // shell and its collision boundary intact when details fall out of view.
    const mesh=shop.mesh(v,material),lod=new LOD()
    lod.name=name
    lod.position.copy(mesh.position)
    lod.userData.elevationAnchor=mesh.userData.elevationAnchor
    mesh.position.set(0,0,0)
    delete mesh.userData.elevationAnchor
    lod.addLevel(mesh,0)
    lod.addLevel(new Group(),200,.025)
    group.add(lod)
  }
  return group
}
