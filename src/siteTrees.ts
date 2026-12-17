import { shopEntrance } from './directory.ts'
import type { City } from './data.ts'

// A LiDAR crest can sit above a pavement even when its trunk is in a
// planter. Reserve the aligned doors before indexing both drawing and
// collision. Site models also add plants missing in the older surveys.
export function clearTrees(city: City) {
  const trees=city.trees
  const key=(u:number,v:number)=>u*2048+v
  const points=new Map<number,number[]>()
  function reserve(x:number,z:number,r:number){
    const k=key(Math.floor(x/8),Math.floor(z/8))
    if(!points.has(k))points.set(k,[])
    points.get(k)!.push(x,z,r*r)
  }
  // Two lake willows have their own weeping branches and trunks.
  reserve(-180,-1473.6,4.3)
  reserve(-174.1,-1429.2,4.3)
  reserve(186,-1593,1)  // Page Hall terrace
  for(const shop of city.venues??[]){
    const front=shopEntrance(shop)
    if(!front)continue
    const [x,z,nx,nz]=front
    reserve(x+nx*.75,z+nz*.75,1.36)
    reserve(x+nx*1.95,z+nz*1.95,1.38)
  }
  function blocked(x:number,z:number){
    for(let u=Math.floor((x-4.3)/8);u<=Math.floor((x+4.3)/8);u++)
      for(let v=Math.floor((z-4.3)/8);v<=Math.floor((z+4.3)/8);v++){
        const p=points.get(key(u,v))
        if(!p)continue
        for(let k=0;k<p.length;k+=3)if((x-p[k])**2+(z-p[k+1])**2<p[k+2])return true
      }
    return false
  }
  let write=0
  for(let i=0;i<trees.length;i+=3){
    const x=trees[i],z=trees[i+1],h=trees[i+2]
    if(blocked(x,z))continue
    // Inventory triples come first. Reject later plantings at the same site.
    reserve(x,z,2.4)
    trees[write++]=x
    trees[write++]=z
    trees[write++]=h
  }
  trees.length=write
}
