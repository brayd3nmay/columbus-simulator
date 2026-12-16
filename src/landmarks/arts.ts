import { Group } from 'three'
import type { City } from '../data'
import { finishes } from './arts/fabric'
import { grounds } from './arts/grounds'
import { arps, stillman } from './arts/historic'
import { music, theatre } from './arts/performance'
import { ramseyer } from './arts/ramseyer'
import { Site, site, yaw } from './arts/site'
import { chiller, garage } from './arts/utility'

export const artsIds:string[]=[
  'a1075077692','a1387818342','a1387818340','a312675338',
  'a308409346','a60344696','a1022360368','a308409270',
]

export function prepareArts(city:City){
  const trees=city.trees
  const [u,,v]=site(-30.8,0,36.8)
  for(let i=trees.length-3;i>=0;i-=3)
    if(Math.hypot(trees[i]-u,trees[i+1]-v)<.9)trees.splice(i,3)
  for(const [x,z,h] of [[-36.2,33,6.6],[-36.2,61,6.3],[-36.2,110,6.7],
    [-36.2,129,5.9],[-36.2,154,6.8],[-12.82,75.07,5.54],[8.89,74.32,5.4]]){
    const [a,,b]=site(x,0,z)
    trees.push(a,b,h)
  }
}

// Coordinates in metres along College Road. Wall outlines use OpenStreetMap.
// Roof breaks and parapets are estimated from USGS 2022 laser returns and the
// Franklin County 2025 leaf-on imagery. The OSU map photos, DLR's Arts District
// portfolio and the Architectural Record chiller study inform the elevations.
export function createArts(_city:City):Group {
  const group=new Group(),finish=finishes()
  group.name='Arts District'
  group.position.set(160,0,-1900)
  group.rotation.y=yaw
  function add(name:string,x:number,z:number,draw:(m:Site)=>void,graded=false) {
    const m=new Site(finish)
    draw(m)
    group.add(m.build(name,x,z,graded))
  }
  add('Timashev Family Music Building and Weigel Hall',-11.4,130.9,music)
  add('Theatre, Film and Media Arts Building',-7.1,37.8,theatre)
  add('Arps Hall',52.8,27.5,arps)
  add('Stillman Hall',-77.6,13.8,stillman)
  add('Arps Garage',23.9,-72.5,garage)
  add('East Regional Chilled Water Plant',80.4,-48.9,chiller)
  add('Ramseyer Hall',61.3,-126.6,ramseyer)
  add('Arts walk and forecourts',-9,49,grounds,true)
  return group
}

