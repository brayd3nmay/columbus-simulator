import { Group, LOD, MathUtils } from 'three'
import type { City } from '../data.ts'
import type { Lighting } from '../sky.ts'
import { churchMaterial } from './churches/surfaces.ts'
import { Church } from './churches/architecture.ts'
import { broadMethodist, broadPresbyterian, central, firstCongregational, moundStreet, stJoseph } from './churches/broadStreet.ts'
import { holyCross, holyFamily, oldTrinity, sacredHeart, stFrancis, stJohn, stMary, stPatrick } from './churches/parishes.ts'
import { annunciation, guadalupe, indianola, kingAvenue, stGregory, stNicholas, stStephen } from './churches/university.ts'

// X/Z in the city's east/south metre grid. Yaw turns a local -Z street front.
// OSM walls, 2025 Columbus orthophotos and OH_StatewideP3_5_B21 surface returns
// locate towers independently of nave ridges. Heights include estimated finials.
type Site = [id:string, name:string, x:number, z:number, yaw:number, peak:number, build:(m:Church)=>void]
const sites:Site[]=[
  ['a1110515902', "Saint Mary's Catholic Church",1465.97,4035.51,97.44,60,stMary],
  ['a1252331830', 'Broad Street Presbyterian Church',2721.32,2224.04,176.8,46.2,broadPresbyterian],
  ['a586952364', 'First Congregational Church',1974.32,2304,188.58,43,firstCongregational],
  ['a926993482','Saint Joseph Cathedral',1452.31,2408.61,188.74,36.4,stJoseph],
  ['a1613785518','Holy Family Catholic Church',-392.35,2710.5,189.54,33,holyFamily],
  ['a1257554502','Sacred Heart Roman Catholic Church',1014.09,451.18,-92.23,29.4,sacredHeart],
  ['a161351926','Trinity Evangelical Lutheran Church',1371.07,3442.63,98.41,45,oldTrinity],
  ['a1001000500','Greek Orthodox Church of the Annunciation',708.9,1307.19,98.6,26.4,annunciation],
  ['a1654214870','King Avenue United Methodist Church',-183.24,-578.57,7.8,26.3,kingAvenue],
  ['a1054359064','Indianola Presbyterian Church',586.03,-2021.23,213.8,21.2,indianola],
  ['a1660122804','St. Nicholas the Wonderworker Orthodox Church',29.93,-561.84,-1.53,20.2,stNicholas],
  ['a498608558','Our Lady of Guadalupe Catholic Church',500.98,-2789.28,177.22,24.3,guadalupe],
  ['a161351716',"St. John's Evangelical Protestant Church",1250.47,3360.72,8.61,27,moundStreet],
  ['a2349809160','St. Gregory of Nyssa Orthodox Church',946.75,-2644.9,-92.78,12.8,stGregory],
  ['a15618711',"Saint Stephen's Episcopal Church",203.64,-2121.65,177.03,17.7,stStephen],
  ['a462462954','Holy Cross Catholic Church',1613.55,2948.61,98.4,45.4,holyCross],
  ['a462464806','Former Central Presbyterian Church',1285.79,2809.94,98.57,34.5,central],
  ['a462474056','Broad Street United Methodist Church',2108.98,2419.22,7.8,35.1,broadMethodist],
  ['a2374084240','Saint Patrick Catholic Church',1727.45,1780.49,87.89,19.2,stPatrick],
  ['a1257554508','St. John the Baptist Italian Catholic Church',1104.77,842.71,177.2,26,stJohn],
  ['a1528793018','Saint Francis of Assisi Catholic Church',-193.5,786.83,176.99,20,stFrancis],
]

export const churchesIds=sites.map(([id])=>id)
const byId=new Map(sites.map(site=>[site[0],site]))

export function prepareChurches(city:City){
  for(const b of city.buildings){
    const site=byId.get(b.id)
    if(!site)continue
    b.name ||= site[1]
    b.h=site[5]
  }
}

export function createChurches(city:City,lighting?:Lighting):Group{
  const result=new Group()
  result.name='Churches of Columbus'
  const material=churchMaterial(lighting)
  for(const b of city.buildings){
    const site=byId.get(b.id)
    if(!site)continue
    const [,name,x,z,yaw,peak,build]=site
    const lod=new LOD()
    lod.name=name
    lod.position.set(x,0,z)
    lod.rotation.y=MathUtils.degToRad(yaw)
    lod.userData.elevationAnchor=[x,z]
    for(const detail of [true,false]){
      const model=new Church(detail)
      build(model)
      const mesh=model.mesh(material)
      mesh.name=detail?name:name+' · skyline'
      // Only the full shell contributes collision slices before the first frame.
      mesh.visible=detail
      lod.addLevel(mesh,detail?0:190+peak*2,.1)
    }
    result.add(lod)
  }
  return result
}
