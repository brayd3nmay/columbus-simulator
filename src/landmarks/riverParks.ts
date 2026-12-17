import { Group } from 'three'
import type { City } from '../data'
import type { Lighting } from '../sky'
import { arrangeCommons,commons } from './riverParks/commons'
import { preparePromenade,promenade } from './riverParks/promenade'
import { bicentennial } from './riverParks/bicentennial'
import { parkHeights } from './riverParks/sites'
import { Park, palette } from './riverParks/geometry'
import { dorrian, grandview, lincoln, northBank } from './riverParks/shelters'

export { riverParkIds } from './riverParks/sites'

export function prepareRiverParks(city:City) {
  for(const building of city.buildings){
    const h=parkHeights[building.id]
    if(h!==undefined)building.h=h
  }
  arrangeCommons(city)
  preparePromenade(city)
  const trees=city.trees
  for(let i=trees.length-3;i>=0;i-=3){
    const x=trees[i],z=trees[i+1]
    if((x> -773&&x< -758&&z> -1519&&z< -1499)||
       (x> -2426&&x< -2415&&z>935&&z<967)||
       (x>161&&x<216&&z>2194&&z<2216)||
       (Math.abs(x-326)<7&&Math.abs(z-2834)<7)||
       (Math.abs(x-322)<6&&Math.abs(z-2805)<7))trees.splice(i,3)
  }
}

export function createRiverParks(_city:City,lighting?:Lighting){
  const group=new Group()
  group.name='Riverfront parks and athletic shelters'
  const materials=palette(lighting)
  function add(name:string,x:number,z:number,radius:number,build:(b:Park)=>void){
    const batch=new Park()
    build(batch)
    const lod=batch.finish(materials,x,z,radius)
    lod.name=name
    group.add(lod)
  }
  add('Lincoln Tower Park sideline',-768,-1509,334,lincoln)
  add('Grandview Heights pool shelter',-2421,952,170,grandview)
  add('Dorrian Green sunshades',324,2820,305,dorrian)
  add('North Bank Pavilion',184,2205,796,northBank)
  add('John F. Wolfe Columbus Commons',1127,2918,1040,commons)
  add('Scioto Mile Promenade',752,2792,476,promenade)
  add('Bicentennial Park',679,3184,633,bicentennial)
  return group
}
