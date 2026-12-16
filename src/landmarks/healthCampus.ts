import type { Group } from 'three'
import type { City } from '../data'
import { Site } from './healthCampus/site'
import { sites, type Key } from './healthCampus/sites'
import { campbell, jennings } from './healthCampus/historic'
import { aronoff, biosci } from './healthCampus/research'
import { garage, transit } from './healthCampus/transit'
import { optometry, postle } from './healthCampus/dental'
import { starling, hamilton } from './healthCampus/medicine'
import { meiling, graves, newton, heminger } from './healthCampus/nursing'
import { bagels, diner, pizza } from './healthCampus/neil'

const build:Record<Key,(m:Site)=>void>={
  campbell, jennings, aronoff, biosci, garage, shelter:transit,
  postle, optometry, starling, hamilton, meiling, graves, newton, heminger,
  diner, bagels, pizza,
}

const keys=Object.keys(sites) as Key[]
export const healthCampusIds:string[]=keys.map(key=>sites[key][0])

export function prepareHealthCampus(city:City) {
  // Two trunks intersect the walls at Jennings and Campbell. Two more
  // automatically generated trees sit in the storefronts' paved aprons.
  const trees=city.trees
  for(let i=trees.length-3;i>=0;i-=3){
    if((trees[i]===-318&&trees[i+1]===-1403)||(trees[i]===-317&&trees[i+1]===-1319)||
      (trees[i]===-215.4&&trees[i+1]===-1115.9)||(trees[i]===-206.1&&trees[i+1]===-1061.3))trees.splice(i,3)
  }
}

export function createHealthCampus(city:City):Group {
  const models=new Site()
  const ids=new Set(healthCampusIds)
  const buildings=new Map(city.buildings.filter(b=>ids.has(b.id)).map(b=>[b.id,b]))
  for(const key of keys) {
    const b=buildings.get(sites[key][0])
    if(!b)continue
    models.start(key,b)
    build[key](models)
  }
  return models.finish()
}

