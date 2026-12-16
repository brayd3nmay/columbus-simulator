import * as T from 'three'
import { Batch, bay, type Bay, type Point } from '../stadium/geometry'
import type { Batches } from './materials'

export type Site=[number,number]
export const base=bay(0,0,0)
export const stone=0xc4b9a6
export const gunmetal=0x3d4855
export const silver=0xa6adb2

// x,z are metres in the local frame, where the long sides of the natatorium
// and the two walls of the pedestrian mall are approximately north-south.
export function wall(a:Site,b:Site) {
  const width=Math.hypot(a[0]-b[0],b[1]-a[1])
  const frame=bay((a[0]+b[0])*.5,(a[1]+b[1])*.5,Math.atan2(b[1]-a[1],a[0]-b[0]))
  return {width,frame}
}
export type Wall=ReturnType<typeof wall>

export function sheet(surface:Batch, {frame,width}:Wall, y:number,h:number,d:number,
  color:number, repeat:number, levels:number, start=0) {
  surface.quad(frame(-width/2,y,d),frame(width/2,y,d),frame(width/2,y+h,d),
    frame(-width/2,y+h,d),color,[start,0,start+repeat,levels])
}

export function band(batch:Batch, side:Wall, y:number,h:number,d:number,color:number) {
  batch.box(side.frame,0,y,d*.28,side.width+.015,h,d,color)
}

export function stoneWall(m:Batches, side:Wall, height:number, color=stone, bottom=0) {
  sheet(m.cladding,side,bottom,height-bottom,0,color,side.width/12,(height-bottom)/10)
  band(m.metal,side,height,.14,.31,silver)
  if(!bottom) band(m.metal,side,.24,.48,.13,0x827e74)
}

export function glassWall(m:Batches, side:Wall,height:number,
  bottom=0, pool=false, offset=.06) {
  const h=height-bottom
  const {frame,width}=side
  const n=Math.max(1,Math.round(width/6.3))
  sheet(pool?m.water:m.glass,side,bottom,h,offset,0xffffff,n/4,h/17)
  for(let i=0;i<=n;i++) {
    m.metal.box(frame,width*(i/n-.5),bottom+h*.5,offset+.065,.106,h,.15,gunmetal)
  }
  band(m.metal,side,height,.22,.38,gunmetal)
  band(m.metal,side,bottom+.11,.24,.45,silver)
}

export function doorway(m:Batches, frame:Bay, width:number, pool=false) {
  const n=Math.round(width/1.8)
  const step=width/n
  m.metal.box(frame,0,1.59,.24,width+.32,3.22,.32,gunmetal)
  m.metal.box(frame,0,3.28,.64,width+.74,.23,1.62,gunmetal)
  m.light.box(frame,0,3.15,1.02,width-.7,.032,.086)
  for(let i=0;i<n;i++) {
    const mid=step*(i+.5-n/2)
    const section:Bay=(u,y,d)=>frame(mid+u,y,d)
    const glass={frame:section,width:step-.15}
    sheet(pool?m.water:m.glass,glass,.09,2.88,.422,0xffffff,.096,.23)
    m.metal.box(frame,mid,1.36,.46,.074,2.74,.1,silver)
    m.metal.box(frame,mid,1.07,.55,step-.36,.049,.071,stone)
    m.metal.box(frame,mid,2.57,.47,step,.085,.11,silver)
  }
}

export function slab(batch:Batch,plan:Site[],height:number,color:number) {
  const xy=plan.map(([x,z])=>new T.Vector2(x,z))
  const v:Point[]=plan.map(([x,z])=>[x,height,z])
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(xy,[])){
    batch.quad(v[a],v[b],v[c],v[a],color)
  }
}

export function roof(m:Batches,x:number,z:number,w:number,d:number,y:number,color:number) {
  const point=(u:number,v:number):Point=>[x+u*w/2,y,z+v*d/2]
  m.cladding.quad(point(-1,1),point(1,1),point(1,-1),point(-1,-1),color,[0,0,w/26,d/32])
  for(const sign of [-1,1]) {
    m.metal.box(base,x+sign*w/2,y+.1,z,.23,.25,d+.3,silver)
    m.metal.box(base,x,y+.1,z+sign*d/2,w,.25,.23,silver)
  }
}

export function vent(m:Batches,x:number,z:number,y:number,width=2.4) {
  m.metal.box(base,x,y+.11,z,width+.18,.25,width+.14,0x565a5b)
  m.metal.box(base,x,y+.64,z,width,1.04,width,0xc3c0b7)
  m.metal.box(base,x,y+1.19,z,width-.26,.07,width-.26,0x464b4b)
  for(let i=-3;i<=3;i++) m.metal.box(base,x+i*(width-.25)/7,y+1.25,z,.081,.09,width-.26,silver)
}
