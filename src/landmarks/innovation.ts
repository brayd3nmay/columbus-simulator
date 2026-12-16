import { Group } from 'three'
import type { City } from '../data'
import type { Lighting } from '../sky'
import { Block, Lettering } from './medical/geometry'
import { campusMaterial } from './medical/surfaces'
import { sites, type Name } from './innovation/sites'
import { Lot } from './innovation/frame'
import { beds, pelotonia } from './innovation/pelotonia'
import { energy } from './innovation/energy'
import { garage, james } from './innovation/james'
import { bevis, blankenship, mount, pressey, rightmire, scott } from './innovation/halls'

import { andelyn, biotech, edison, greenhouse, recreation } from './innovation/lane'

import { tower, concourse, pavilion, outpatient, integrative } from './innovation/morehouse'

type Model=(l:Lot)=>void
type District=[name:string,origin:Name,range:number,models:Partial<Record<Name,Model>>]
const districts:District[]=[
  ['Innovation District · research plaza','pelotonia',428,{pelotonia}],
  ['Energy Advancement and Innovation Center','energy',397,{energy}],
  ['James Outpatient Care','james',422,{james,garage}],
  ['Mount Hall','mount',268,{mount,support:recreation}],
  ['Carmack Road · research halls','pressey',396,{pressey,scott,rightmire,bevis,biotech,greenhouse,service:recreation}],
  ['Blankenship Hall','blankenship',224,{blankenship}],
  ['West Lane · EWI','edison',283,{edison}],
  ['West Lane · Andelyn','andelyn',326,{andelyn}],
  ['Morehouse Medical Plaza','pavilion',352,{pavilion,tower,concourse}],
  ['Kenny Road · clinics','outpatient',230,{outpatient,integrative}],
]
export const innovationIds:string[]=districts.flatMap(([, , ,group])=>
  (Object.keys(group) as Name[]).map(k=>sites[k][0]))

export function prepareInnovation(city:City){
  // Tree islands visible in the 2025 aerial alongside the Carmack footpaths.
  for(const [x,z,h] of [[-1828,-1969,11],[-1842,-1967,13],[-1845,-1964,9],[-1836,-1894,10],
    [-1816,-1902,12],[-1901,-1952,13],[-1899,-1917,13],[-2124,-2083,11],[-2115,-2089,8],
    [-2143,-2082,13],[-2130,-2149,13],[-2197,-2059,14],[-2179,-2059,15],[-2217,-2051,12],
    [-2254,-2058,12],[-2249,-2022,10],[-2257,-2002,9],[-2302,-2081,15],[-2265,-2086,10],
    [-2291,-2093,11],[-2169,-2139,11],[-2170,-2112,14],[-2176,-2099,12],[-2214,-1956,9]]){
    let room=true
    for(let i=0;i<city.trees.length;i+=3){
      const dx=city.trees[i]-x,dz=city.trees[i+1]-z
      if(dx*dx+dz*dz<13){room=false;break}
    }
    if(room)city.trees.push(x,z,h)
  }
  const [,x,z,yaw]=sites.pelotonia, t=yaw*Math.PI/180,c=Math.cos(t),s=Math.sin(t)
  for(const [u,v] of beds)city.trees.push(x+u*c-v*s,z+v*c+u*s,4.26+.61*Math.cos(u))
}

/**
 * OSM ground footprints stay in place for navigation and search. The campus
 * map gallery, Columbus 2025 orthophotos and USGS Ohio 3DEP roof elevations
 * informed these exteriors. Newer facilities use published project photographs.
 * https://maps.osu.edu/
 * https://fdc.osu.edu/projects/interdisciplinary-research-facility
 * https://fdc.osu.edu/news/2023/10/30/slideshow-energy-advancement-and-innovation-center
 * https://fdc.osu.edu/news/2023/03/16/slideshow-james-outpatient-care
 */
export function createInnovation(city:City,sky?:Lighting):Group{
  const group=new Group()
  group.name='West Campus · Innovation District'
  const records=new Map(city.buildings.filter(b=>innovationIds.includes(b.id)).map(b=>[b.id,b]))
  const mass=campusMaterial(sky)
  const north=new Lettering(),south=new Lettering()
  for(const [name,origin,range,models] of districts){
    const [,x,z]=sites[origin]
    const signs=z< -1850?north:south
    const district=new Block(group,records,{mass,signs},name,x,z,0)
    for(const key of Object.keys(models) as Name[]){
      const b=records.get(sites[key][0])
      if(b)models[key]!(new Lot(district,b,key))
    }
    district.finish(range)
  }
  return group
}
