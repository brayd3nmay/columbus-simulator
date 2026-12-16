import { Group } from 'three'
import type { City } from '../data'
import { Studio } from './fisher/studio'
import { fisher, gerlach, mason, pfahl, schoenbaum } from './fisher/college'
import { converse } from './fisher/converse'
import { blackwell, daley } from './fisher/hotel'
import { knowlton } from './fisher/knowlton'
import { plaza, shelter } from './fisher/plaza'

const buildings = {
  a317485006: fisher,
  a308409450: gerlach,
  a308409528: mason,
  a308409474: schoenbaum,
  a308409618: pfahl,
  a308409358: blackwell,
  a2599799156: daley,
  a308408772: converse,
  a17327319: knowlton,
  a1108709138: shelter,
  a1108709140: shelter
}
export const fisherIds:string[] = Object.keys(buildings)

export function createFisher(city:City):Group {
  const group = new Group()
  group.name = 'Fisher College, Converse and Knowlton'
  const s=new Studio()
  for(const b of city.buildings) {
    const build=buildings[b.id as keyof typeof buildings]
    if(!build)continue
    s.start(b.base??0)
    build(s,b)
  }
  plaza(s)
  s.addTo(group)
  return group
}

// Clear the measured stone inscription and Fisher's entrance apron before
// the scene instantiates lamps and trees or derives their walking clearances.
export function prepareFisher(city:City) {
  const move=(layer:number[],x:number,z:number,toX:number,toZ:number)=>{
    for(let i=0;i<layer.length;i+=3){
      if(Math.hypot(layer[i]-x,layer[i+1]-z)<.23){
        layer[i]=toX
        layer[i+1]=toZ
        return
      }
    }
  }
  move(city.lamps,-331.6,-2140.7,-340.8,-2138.9)
  move(city.trees,-344,-2186,-281.4,-2196.4)
  move(city.trees,-306.9,-2122.9,-297.7,-2123.9)
}
