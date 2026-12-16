import { Group, LOD, Mesh } from 'three'
import type { City } from '../data'
import type { Lighting } from '../sky'
import { Lettering } from './medical/geometry'
import { campusMaterial } from './medical/surfaces'
import { Parcel } from './clinics/parcel'
import { ninthEast, ninthWest, oldCannon } from './clinics/parking'
import { evans, network, pumpHouse, substation } from './clinics/king'
import { franklinton, havener, spielman } from './clinics/olentangy'
import { fifth, grandview, histology, reach } from './clinics/offices'
import { mershon, pennsylvania } from './clinics/commons'

// OSM ids, origins in the city grid, clockwise degrees, street detail range.
// Names, entrances and visual references follow the university map gallery,
// https://maps.osu.edu/ . Roof levels are relative to the building's origin
// using the USGS Ohio survey and Franklin County's leaf-on 2025 imagery.
type Site=[id:string,x:number,z:number,angle:number,range:number,build:(s:Parcel)=>void]
const sites:Site[]=[
  ['a739202708',-307.1,-886.75,2.665,294,ninthEast],
  ['a739202710',-397.18,-859.39,2.646,276,ninthWest],
  ['a739202716',-275.7,-831.68,2.662,157,network],
  ['a740540260',-686.87,-673.78,2.814,201,evans],
  ['a745789766',-899.9,-1302.2,9.143,147,substation],
  ['a750811948',-756,3059.85,-8.358,242,franklinton],
  ['a772153278',-952.14,167.93,-2.85,353,spielman],
  ['a948791398',-951.89,707.82,-10.772,354,havener],
  ['a1159301166',-1246.85,778.16,-11.657,361,grandview],
  ['a1398422860',-889.73,-766.02,2.928,211,pumpHouse],
  ['a1434608928',-201.56,-758.33,-8.127,208,mershon],
  ['a1495772180',-563.96,1413.75,3.066,262,reach],
  ['a1552452892',-3051.85,-954.72,3.291,201,histology],
  ['a1581836990',-3068.36,-476.08,2.064,158,fifth],
  ['a1654161796',-237.4,-718.44,-44.208,191,pennsylvania],
  ['a1821789306',-671.28,-749.91,3.366,289,oldCannon],
]

// Five unnamed polygons make up the two Ninth Avenue garages' stair towers
// and the projecting wing on the north face of Ninth West.
const garageParts=['a739202730','a739202734','a739202722','a739202726','a740540262']
export const clinicsIds:string[]=[...sites.map(([id])=>id),...garageParts]

export function prepareClinics(city:City) {
  // The eastern garage's exterior stair towers rise past the parking decks.
  // OSM has a single level for these, so use the survey's roof elevations.
  for(const b of city.buildings){
    if(b.id==='a739202730'||b.id==='a739202734'){
      b.h=21
      b.l=6
    }
  }
}

export function createClinics(city:City,lighting?:Lighting):Group {
  const group=new Group()
  group.name='Medical campus and outpatient buildings'
  const styles={mass:campusMaterial(lighting),signs:new Lettering()}
  const ids=new Set(clinicsIds)
  const records=new Map(city.buildings.filter(b=>ids.has(b.id)).map(b=>[b.id,b]))
  for(const [id,x,z,angle,range,draw] of sites){
    const site=records.get(id)
    if(!site)continue
    const parcel=new Parcel(group,records,styles,site,x,z,angle)
    draw(parcel)
    parcel.finish(range)
  }
  // Cull the sign atlas beyond reading distance. Keep each label on the
  // same rigid foundation as the facade, even for parcels on a steep site.
  for(const holder of group.children){
    const signs=holder.children.find(o=>o instanceof Mesh&&o.material===styles.signs.material)
    if(!signs)continue
    const labels=new LOD()
    labels.addLevel(signs,0)
    labels.addLevel(new Group(),540,.08)
    holder.add(labels)
  }
  // The world suppresses generic storefronts on all handmade shells. Restore
  // the actual venue front on the dedicated east-facing Bistroh storefront.
  const bistro=city.venues?.find(v=>v.building==='a772153278'&&v.name.startsWith('Bistroh'))
  if(bistro)bistro.front=[-931.46,152.21,.99901,.04456,12.92]
  return group
}
