import { Group } from 'three'
import type { City } from '../data'
import { District } from './westCampus/geometry'
import { ackerman } from './support/ackerman'
import { northernOffices } from './support/clinics'
import { maintenance } from './support/kenny'
import { logistics } from './support/logistics'
import { surfaces } from './support/materials'
import { sites } from './support/sites'
import { village } from './support/village'

export const supportIds:string[]=Object.values(sites).map(([id])=>id)

export function prepareSupport(city:City){
  // These four rounded canopy centres put trunks through walls or doorways at
  // 700 Ackerman, the Service Building Annex, Child Care and Jameson Crane.
  const trees=city.trees
  for(let j=trees.length-3;j>=0;j-=3){
    const x=trees[j],z=trees[j+1]
    if(x> -1300||z> -3000)continue
    if((x===-1828&&z===-3896)||(x===-2017&&z===-3071)||
      (x===-1368&&z===-3476)||(x===-1672&&z===-3670))trees.splice(j,3)
  }
}

/**
 * OSM footprints, FITS entry points, USGS 3DEP elevations, 2025 city and
 * 2026 campus aerials. Exterior proportions use the public campus building
 * photo series keyed by building number. Concealed walls, signage and newer
 * additions are estimates. All geometry and material maps are generated here.
 * https://gissvc.osu.edu/arcgis/rest/services/Apps/Campusmap_Buildings_POI/MapServer/1
 * https://gissvc.osu.edu/arcgis/rest/services/Imagery/OSU_Columbus_Leaf_Off_2026/MapServer
 * https://maps.columbus.gov/arcgis/rest/services/Imagery/Imagery2025/MapServer
 * https://maps.osu.edu/components/building_photos/building-image-1004.jpg
 * https://fdc.osu.edu/news/2020/12/11/slideshow-central-sterile-supply-building
 * https://library.osu.edu/book-depository
 * https://www.loopnet.com/Listing/921-Chatham-Ln-Columbus-OH/37187783/
 * https://trustees.osu.edu/sites/default/files/documents/2025/12/00.%20Public%20Materials%20-%20FI%20-%2012.04.25.pdf#page=73
 */
export function createSupport(city:City):Group{
  const root=new Group(),atlas=surfaces()
  root.name='Ackerman and Kenny campus facilities'
  function add(name:string,x:number,z:number,range:number,draw:(district:District)=>void){
    const district=new District(atlas,city,x,z)
    draw(district)
    root.add(district.finish(name,range))
  }
  add('Ackerman offices and shelter house',-1620,-3830,460,ackerman)
  add('Chatham Lane and Central Sterile Supply',-2115,-3650,405,northernOffices)
  add('Buckeye Village and Jameson Crane',-1420,-3510,525,village)
  add('Library Book Depository and Receiving',-2024,-3205,460,logistics)
  add('Kenny service yards and Print Facility',-1880,-2830,465,maintenance)
  return root
}
