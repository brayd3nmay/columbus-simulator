import type { Group } from 'three'
import type { City } from '../data'
import { Site } from './healthCampus/site'
import { sites, type Key } from './annex/sites'
import { captions, type Site as Annex } from './annex/model'
import { persons, scholars, highland, west33 } from './annex/highland'
import { west45, west53, west75, knight, east237, dodridge } from './annex/houses'
import { graham, east420, family, extension } from './annex/schools'
import { town, thurber } from './annex/city'
import { lazarus } from './annex/lazarus'

const models:Record<Key,(m:Annex)=>void>={
  persons, scholars, highland, west33, west45, west53, west75, knight, east237,
  graham, east420, lazarus, town, family, thurber, dodridge, extension,
}
const keys=Object.keys(sites) as Key[]
export const annexIds=keys.map(key=>sites[key][0])

export function prepareAnnex(city:City) {
  // A generated tree on the edge of the back porch at 53 W 11th.
  for(let i=city.trees.length-3;i>=0;i-=3){
    if(city.trees[i]===274.2&&city.trees[i+1]===-1116.7)city.trees.splice(i,3)
  }
}

export function createAnnex(city:City):Group {
  const ids=new Set(annexIds)
  const byId=new Map(city.buildings.filter(b=>ids.has(b.id)).map(b=>[b.id,b]))
  const district:Annex=new Site(captions)
  for(const key of keys){
    const [id,,,x,z,yaw,area,datum]=sites[key]
    const b=byId.get(id)
    if(!b)continue
    district.start(key,b,[x,z,yaw,area,datum])
    models[key](district)
  }
  return district.finish('University annexes and associated sites')
}
