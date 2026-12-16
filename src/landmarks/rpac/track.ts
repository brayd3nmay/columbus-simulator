import { type Point } from '../stadium/geometry'
import { gunmetal, type Site } from './geometry'
import type { Batches } from './materials'

// The suspended running track sweeps out of the glass corner, crossing the
// pedestrian mall on an arc and entering the upper floor of the east block.
function centerline(x:number):Site {
  if(x< -9) return [x,-104.8-(x+9)*.467]
  if(x<32) {
    const t=(x+9)/41
    return [x,-104.8-19.5*t+7.95*t*t]
  }
  return [x,-116.35+.078*(x-32)]
}

export function track(m:Batches) {
  const low=10.64, high=14.42
  const count=64
  const x=(i:number)=>-49+(136*i)/count
  function at(i:number,y:number,side:number):Point {
    const [u,v]=centerline(x(i))
    const [p,q]=centerline(x(i+.01))
    const a=Math.atan2(q-v,p-u)
    return [u+Math.sin(a)*side,y,v-Math.cos(a)*side]
  }
  for(const end of [0,count]){
    m.metal.quad(at(end,low-.44,-1.65),at(end,low-.44,1.65),at(end,high,1.65),at(end,high,-1.65),gunmetal)
  }
  for(let i=0;i<count;i++) {
    const j=i+1
    const panel=(d:number,y:number,h:number,color:number)=>{
      m.metal.quad(at(i,y,d),at(j,y,d),at(j,y+h,d),at(i,y+h,d),color)
    }
    const plane=(y:number,width:number,color:number)=>{
      m.metal.quad(at(i,y,-width),at(j,y,-width),at(j,y,width),at(i,y,width),color)
    }
    for(const sign of [-1,1]) {
      const d=sign*1.57
      m.track.quad(at(i,low,d),at(j,low,d),at(j,high,d),at(i,high,d),0xb89fa7,[0,0,.24,1])
      panel(d*1.04,low-.44,.5,0x75757b)
      panel(d*1.04,high-.15,.21,gunmetal)
      panel(d*1.02,low+.82,.062,0x562e32)
      panel(d*1.02,high-.56,.083,0x4d2729)
      // Sign-reversed diagonal truss members and a slim vertical at the joint.
      const e=d*1.036, bottom=i%2?low:high, top=i%2?high:low
      m.metal.quad(at(i,bottom-.23,e),at(j,top-.23,e),at(j,top+.23,e),at(i,bottom+.23,e),0x492529)
      m.metal.quad(at(j-.052,low,e),at(j,low,e),at(j,high,e),at(j-.052,high,e),gunmetal)
    }
    plane(low-.44,1.65,0x544e4b)
    plane(high+.065,1.64,0x9e4d42)
    plane(low+.05,1.64,gunmetal)
  }
}
