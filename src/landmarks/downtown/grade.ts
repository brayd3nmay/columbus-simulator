import { BufferAttribute, MathUtils, type BufferGeometry, type Matrix4 } from 'three'
import { elevation, step } from '../../elevation.ts'

type Vertex = [number, number, number]

// Cut wide plaza slabs to the elevation grid spacing. Sampling just their corners
// can put the centre of a walk under a hill, especially along the Scioto.
export function groundPanels(vertices: Vertex[], emit: (p: Vertex[]) => void) {
  function divide(points: Vertex[], axis: 0 | 2) {
    let min=Infinity, max=-Infinity
    for (const p of points) {
      min=Math.min(min,p[axis])
      max=Math.max(max,p[axis])
    }
    const split=step*Math.round((min+max)/(2*step))
    if (max-min<=step || split<=min+0.001 || split>=max-0.001) {
      if (axis===0) divide(points,2)
      else emit(points)
      return
    }
    const first:Vertex[]=[],second:Vertex[]=[]
    const other=axis===0?2:0
    let a=points[points.length-1]
    for (const b of points) {
      const d=a[axis]-split, e=b[axis]-split
      if (d*e<0 && Math.abs(d)>0.0001 && Math.abs(e)>0.0001) {
        const t=d/(d-e)
        const u=a[other]+(b[other]-a[other])*t
        const y=a[1]+(b[1]-a[1])*t
        const v:Vertex=axis===0?[split,y,u]:[u,y,split]
        first.push(v)
        second.push(v)
      }
      if (e<=0.0001) first.push(b)
      if (e>=-0.0001) second.push(b)
      a=b
    }
    if (first.length>=3) divide(first,axis)
    if (second.length>=3) divide(second,axis)
  }
  divide(vertices,0)
}

// Site placement runs after the collision and ceiling scans, so the local
// heights used for walking stay intact. Keep loosely placed garden elements
// at street level and level the tower floors, roof trim, lettering and lights.
export type Foundation = 'grade' | 'terrace' | 'lobby' | 'deep' | 'judicial' | number | { door: [number,number] }
export function foundation(matrix: Matrix4, style: Foundation) {
  const origin=matrix.elements
  const level=style==='lobby' ? elevation(1088.43,3455.44) : elevation(origin[12],origin[14])
  const retainingWall=style==='terrace'
  const entrance=typeof style==='object' ? style.door : undefined
  const threshold=entrance ? elevation(...entrance) : 0
  const offset=(x:number,y:number,z:number)=>{
    if (typeof style==='number') return style-elevation(x,z)
    if (y<=0) return style==='lobby' || style==='deep' || style==='judicial' ? -6.5 : -2.75
    const lift=0.085*(1-MathUtils.smoothstep(y,0.14,0.49))
    // 373 S High shares one threshold and two revolving doors on a steep
    // transition from the terrace to the sidewalk. Keep both cylinders true.
    if (style==='lobby' || style==='judicial') return level-elevation(x,z)
    const rise=MathUtils.smoothstep(y,1.2,8.8)
    // The Hyatt's High Street entrance sits on the high side of its hill.
    // Level the crossbars and signs, easing into the surrounding wall.
    if (entrance && y<8.8) {
      const d=Math.hypot(x-entrance[0],z-entrance[1])
      const ground=MathUtils.lerp(threshold,elevation(x,z),MathUtils.smoothstep(d,5.1,10.9))
      return lift+MathUtils.lerp(ground,level,rise)-elevation(x,z)
    }
    if (y<1.2 && !retainingWall) return lift
    const change=level-elevation(x,z)
    // The Veterans Memorial occupies a raised circular terrace. At its
    // west edge, expose the retaining wall instead of bending the floor.
    if (retainingWall && change>0) return change+lift
    return lift+rise*change
  }
  function apply(geometry:BufferGeometry, transform:Matrix4) {
    const p=geometry.getAttribute('position')
    const values=new Float32Array(p.count)
    const m=transform.elements
    for(let i=0;i<p.count;i++){
      const x=p.getX(i), y=p.getY(i), z=p.getZ(i)
      values[i]=offset(x*m[0]+y*m[4]+z*m[8]+m[12],
        x*m[1]+y*m[5]+z*m[9]+m[13],x*m[2]+y*m[6]+z*m[10]+m[14])
    }
    geometry.setAttribute('groundOffset',new BufferAttribute(values,1))
  }
  return {apply,offset}
}
