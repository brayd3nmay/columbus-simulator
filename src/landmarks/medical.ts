import { Group } from 'three'
import type { City } from '../data'
import type { Lighting } from '../sky'
import { Block, Lettering } from './medical/geometry'
import { campusMaterial } from './medical/surfaces'
import { buildings } from './medical/sites'
import { universityHospital } from './medical/hospital'
import { eastHospitals } from './medical/east'
import { researchBuildings } from './medical/research'
import { tenthAvenue } from './medical/south'

export const medicalIds: string[] = Object.values(buildings)
const hospitalGrid=[-725.1,-1078.8,3.17] as const

// A former tree line is now occupied by the covered patient drop-off.
// Retain the trees in the center planting islands on either side of the path.
export function prepareMedical(city: City) {
  const [originX,originZ,angle]=hospitalGrid
  const c=Math.cos(angle*Math.PI/180), s=Math.sin(angle*Math.PI/180)
  for(let i=0;i<city.trees.length;i+=3){
    const dx=city.trees[i]-originX,dz=city.trees[i+1]-originZ
    const x=dx*c+dz*s,z=dz*c-dx*s
    const row=x>55 && x<105 && z>0 && z<4
    const corner=x>-44 && x<-39 && z>14 && z<20
    if(!row&&!corner)continue
    const target=row?x:-11
    city.trees[i]=originX+target*c-33*s
    city.trees[i+1]=originZ+target*s+33*c
  }
}

/**
 * Wexner Medical Center. OSM ground outlines, USGS Ohio lidar profiles,
 * 2025 Franklin County orthophotography and the public OSU building gallery
 * guide the massing. For the 2026 tower the height and facades follow OSU
 * and HDR's completed-building photographs and overhead illustration.
 *
 * https://www.hdrinc.com/ca/portfolio/ohio-state-university-hospital
 * https://maps.osu.edu/
 * https://www.archdaily.com/408850/south-campus-chiller-plant-at-osu-ross-barney-architects
 * https://wexnermedical.osu.edu/mediaroom/pressreleaselisting/ohio-state-opens-new-university-hospital-today
 */
export function createMedical(city: City, lighting?: Lighting): Group {
  const group=new Group()
  group.name='Wexner Medical Center'
  const styles={mass:campusMaterial(lighting), signs:new Lettering()}
  const sites=new Map(city.buildings.filter(b=>medicalIds.includes(b.id)).map(b=>[b.id,b]))
  // Three distinct street grids meet here. The two groups on the new
  // hospital grid share local coordinates on either side of 10th Avenue.
  const west=new Block(group,sites,styles,'University Hospital and The James',...hospitalGrid)
  universityHospital(west)
  west.finish(462)
  const east=new Block(group,sites,styles,'Ross, Rhodes, Doan and Pavilion',-590.6,-1084.4,-8.54)
  eastHospitals(east)
  east.finish(411)
  const research=new Block(group,sites,styles,'Twelfth Avenue laboratories',-630,-1280,-8.16)
  researchBuildings(research)
  research.finish(398)
  const south=new Block(group,sites,styles,'Tenth Avenue and Dodd',...hospitalGrid)
  tenthAvenue(south)
  south.finish(437)
  return group
}
