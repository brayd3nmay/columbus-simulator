import { Group } from 'three'
import type { City } from '../data'
import type { Lighting } from '../sky'
import { makeAtlas } from './construction/atlas'
import { blume, intro, pearl } from './construction/campus'
import { merchant } from './construction/merchant'
import { greenhouse, peninsula } from './construction/river'
import { deck, michael, office } from './construction/grandview'
import { madison, michigan, patent, xander } from './construction/infill'
import { Site } from './construction/shell'

export const constructionIds:string[]=[
  'a1193275044','a2972744024','a2276891936',
  'a2908052322','a2908052326','a2908053196','a2725975932','a1900282122',
  'a1748948376','a1748948378','a1748948382','a1748948390','a23819599',
  'a2470213544','a2640910980','a33788543','a1578681618',
]

// The two revised footprints are baked with their original OSM site IDs.
// Filter only the trees now overlapping a wall or blocking its entrance.
export function prepareConstruction(city:City) {
  for(let j=city.trees.length-3;j>=0;j-=3){
    const x=city.trees[j],z=city.trees[j+1]
    if((x>478&&x<549&&z> -1868&&z< -1801.1)||
       Math.hypot(x+2252.5,z-1331.1)<.5||Math.hypot(x-1375,z-899)<.5)
      city.trees.splice(j,3)
  }
}

/**
 * December 2026 snapshot. OSU and downtown development records, floor plans
 * and photos are linked by OSM ID in scripts/data/construction.json. The
 * 2025 municipal orthophoto gives the as-built rear wings and light courts.
 * Floor spacing, window divisions and unphotographed faces are estimates.
 */
export function createConstruction(_city:City,lighting?:Lighting) {
  const root=new Group()
  root.name='Recent construction'
  const atlas=makeAtlas(lighting)
  function add(name:string,x:number,z:number,heading:number,build:(site:Site)=>void,range?:number){
    const site=new Site(atlas,x,z,heading)
    build(site)
    root.add(site.finish(name,range))
  }
  add('The Merchant Building',707,1464,8.1,merchant,658)
  add('INTRO Columbus',426,-852,-2.35,intro)
  add('Blume on 16th',512,-1830,0,blume)
  add('University Square • Pearl',451,-1729,8.5,pearl,275)
  add('Two at the Peninsula',186,2767,8.4,peninsula)
  add('GreenHouse Columbus',-145,2790,8.55,greenhouse)
  add('Grandview Crossing • BMW Financial Services',-2461,1267,-10.35,office)
  add('Grandview Crossing • parking',-2440.9,1196.95,-10.35,deck)
  add('The Michael • City View',-2250,1302,-10.35,s=>michael(s,false))
  add('The Michael • Railside',-2237,1234,-10.35,s=>michael(s,true))
  add('Madison North',979,2295,8.5,madison)
  add('Michigan and Buttles',-404,782,-3.7,michigan,235)
  add('The Patent at Jeffrey Park',1352,897,-2.25,patent)
  add('Xander on State',1611.4,2711,8.6,xander)
  return root
}
