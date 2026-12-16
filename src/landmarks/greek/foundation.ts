import { BufferAttribute, MathUtils, type Group, type Mesh } from 'three'
import type { Building } from '../../data'
import { elevation } from '../../elevation'
import { Batch } from '../stadium/geometry'

// The exterior approaches can be several metres below the building at the
// curb. Keep the porch and its lettering rigid, then blend retaining walls
// towards the grade of the detached lawn. Use a continuous weight across
// each edge so the letter strokes never snap between datums.
function onLawn({p}:Building,x:number,z:number) {
  let inside=false, nearest=100
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2) {
    const dx=p[i]-p[j],dz=p[i+1]-p[j+1]
    const u=x-p[j],v=z-p[j+1]
    if((p[j+1]>z)!==(p[i+1]>z) && u<dx*v/dz)inside=!inside
    const t=Math.min(1,Math.max(0,(u*dx+v*dz)/(dx*dx+dz*dz||1)))
    const d=(u-dx*t)**2+(v-dz*t)**2
    if(d<=36)return 0
    nearest=Math.min(nearest,d)
  }
  return inside?0:MathUtils.smoothstep(nearest,36,87)
}

export type Foundation = {base:number; building?:Building; stair?:{top:number;bottom:number}}

/**
 * Keep one draw call per finish across several houses. Each contiguous run
 * of quads records its own level foundation. Site placement consumes the
 * correction after the collision index has seen the original local heights.
 */
export class SiteBatch extends Batch {
  private runs:{first:number;site:Foundation}[]=[]
  private count=0

  start(site:Foundation) {
    this.runs.push({first:this.count,site})
  }

  override quad(...args:Parameters<Batch['quad']>) {
    super.quad(...args)
    this.count+=4
  }

  override addTo(group:Group,name:string) {
    if(!this.count)return
    super.addTo(group,name)
    const mesh=group.children[group.children.length-1] as Mesh
    const geometry=mesh.geometry, p=geometry.getAttribute('position')
    const heights=this.material.userData.pattern?new Float32Array(p.count):undefined
    const offsets=this.material.userData.garden?undefined:new Float32Array(p.count)
    for(let j=0;j<this.runs.length;j++) {
      const {first,site:{base,building,stair}}=this.runs[j]
      const last=this.runs[j+1]?.first??p.count
      for(let i=first;i<last;i++) {
        const y=p.getY(i)
        if(heights)heights[i]=y
        // Walks, beds and wall footings follow the lawn. Above the plinth
        // the house is level, and detached yard features can have their own
        // local datum. Grade changes only affect the rise between treads.
        if(!offsets||y<=.09&&!stair)continue
        const x=p.getX(i),z=p.getZ(i),terrain=elevation(x,z)
        if(stair) {
          if(y>.001)offsets[i]=stair.bottom+(base-stair.bottom)*Math.min(1,y/stair.top)-terrain
          continue
        }
        const delta=base-terrain
        const lawn=building&&y<3.6 ? onLawn(building,x,z)*(1-MathUtils.smoothstep(y,2.7,3.6)) : 0
        offsets[i]=delta*MathUtils.smoothstep(y,.09,.22)*(1-lawn)
      }
    }
    if(heights)geometry.setAttribute('houseY',new BufferAttribute(heights,1))
    if(offsets)geometry.setAttribute('groundOffset',new BufferAttribute(offsets,1))
  }
}
