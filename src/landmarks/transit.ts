import { Group } from 'three'
import type { City } from '../data'
import type { Lighting } from '../sky'
import { Builder, surfaces } from './transit/build'
import { shelter } from './transit/shelter'
import { sites, transitIds, type Site } from './transit/sites'

export { transitIds }

export function prepareTransit(city: City) {
  const heights=new Map(sites.map(s=>[s.id,s.style==='express'?3.98:s.style==='city'?3.34:3.55]))
  for(const b of city.buildings){
    const height=heights.get(b.id)
    if(height!==undefined)b.h=height
    else if(b.id==='a2725538536'||b.id==='a2900319236')b.h=2.78
  }
  // The building bake skips mapped roofs. Remove a street tree only if its
  // trunk intersects an actual shelter or blocks the boarding edge.
  const trees=city.trees
  for(const s of sites){
    const c=Math.cos(s.angle),n=Math.sin(s.angle)
    for(let j=trees.length-3;j>=0;j-=3){
      const dx=trees[j]-s.x,dz=trees[j+1]-s.z
      if(Math.abs(dx)>8||Math.abs(dz)>8)continue
      const u=Math.abs(dx*c-dz*n),v=dx*n+dz*c
      if(u<s.width/2+.45&&v> -s.depth/2-.58&&v<s.depth/2+1.23)trees.splice(j,3)
    }
  }
}

export function createTransit(_city: City,_lighting?:Lighting) {
  const group=new Group()
  group.name='Campus and city bus shelters'
  const materials=surfaces()
  const clusters:Site[][]=[]
  for(const s of sites){
    const cluster=clusters.find(([a])=>Math.hypot(s.x-a.x,s.z-a.z)<430)
    if(cluster)cluster.push(s)
    else clusters.push([s])
  }
  for(const stops of clusters){
    const batch=new Builder()
    const x=stops.reduce((sum,s)=>sum+s.x,0)/stops.length
    const z=stops.reduce((sum,s)=>sum+s.z,0)/stops.length
    let radius=0
    for(const s of stops){
      radius=Math.max(radius,Math.hypot(s.x-x,s.z-z))
      shelter(batch,s,sites.indexOf(s))
    }
    group.add(batch.finish(materials,x,z,radius))
  }
  return group
}
