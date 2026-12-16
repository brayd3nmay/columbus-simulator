import { BufferGeometry, Float32BufferAttribute } from 'three'

/** A nested grid keeps one-metre detail by the camera, without submitting
 * millions of distant triangles. Join each coarser cell to both cells on
 * the fine side of a boundary so even steep slopes are watertight. */
export function relief() {
  const positions:number[]=[],indices:number[]=[]
  const size=48
  for(let step=1;step<=256;step*=2){
    const hole=step===1?0:size/2
    const vertex=(x:number,z:number)=>{
      positions.push(x*step,0,z*step)
      return positions.length/3-1
    }
    const start=positions.length/3
    for(let z=-size;z<=size;z++)for(let x=-size;x<=size;x++)vertex(x,z)
    for(let z=-size;z<size;z++)for(let x=-size;x<size;x++){
      if(z>=-hole&&z<hole&&x>=-hole&&x<hole)continue
      const a=start+(z+size)*(size*2+1)+x+size,b=a+1,d=a+size*2+1,c=d+1
      if(hole&&z>=-hole&&z<hole&&x===hole){
        const e=vertex(x,z+.5)
        indices.push(a,e,b, e,c,b, e,d,c)
      }else if(hole&&z>=-hole&&z<hole&&x===-hole-1){
        const e=vertex(x+1,z+.5)
        indices.push(a,d,e, a,e,b, e,d,c)
      }else if(hole&&x>=-hole&&x<hole&&z===hole){
        const e=vertex(x+.5,z)
        indices.push(a,d,e, e,d,c, e,c,b)
      }else if(hole&&x>=-hole&&x<hole&&z===-hole-1){
        const e=vertex(x+.5,z+1)
        indices.push(a,d,e, a,e,b, e,c,b)
      }else indices.push(a,d,b,b,d,c)
    }
  }
  const mesh=new BufferGeometry()
  mesh.setAttribute('position',new Float32BufferAttribute(positions,3))
  mesh.setIndex(indices)
  return mesh
}
