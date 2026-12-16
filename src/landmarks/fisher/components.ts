import { ShapeUtils, Vector2 } from 'three'
import type { Bay, Batch, Point } from '../stadium/geometry'
import { brick, stone, base, soffit, copper, iron, faces,
         type Front, type Studio, type XY } from './studio'

export function slab(layer: Batch, p:XY[], y:number,color:number, holes:XY[][]=[]) {
  const ring=(r:XY[])=>r.map(([x,z])=>new Vector2(x,z))
  const all=[...p,...holes.flat()].map(([x,z]):Point=>[x,y,z])
  for(const [i,j,k] of ShapeUtils.triangulateShape(ring(p),holes.map(ring))) {
    layer.quad(all[k],all[j],all[i],all[i],color)
  }
}

export function shell(s:Studio,p:XY[],h:number,skip:number[]=[],color=brick) {
  const walls=faces(p)
  walls.forEach(({f,width:w},i)=>{
    if(skip.includes(i))return
    s.wall.panel(f,0,h/2-.8,0,w,h+1.6,color)
    s.core.panel(f,0,-.5,.017,w,1.67,base)
    s.core.box(f,0,h-.03,0,w+.16,.16,.3,stone)
    s.core.panel(f,0,h-1.87,.028,w,.16,stone)
    if(w<5)return
    s.wall.box(f,0,h-1.02,.01,w,.67,.154,0x8b432e)
    const count=Math.floor(w/.49)
    for(let j=0;j<count;j++){
      s.fine.panel(f,((j+.5)/count-.5)*w,h-1.02,.094,.26,.48,0x713826)
      if((j+4)%8===0){
        s.fine.box(f,((j+.5)/count-.5)*w,h-1.02,.084,.43,.44,.12,stone)
        s.fine.panel(f,((j+.5)/count-.5)*w,h-1.02,.155,.26,.28,0x77452f)
      }
    }
  })
  slab(s.core,p,h-.09,0x795746)
  return walls
}

// Seamed metal pitched around a ridge, or a flat mechanical court.
export function hip(s:Studio,f:Bay,x:number,z:number,w:number,d:number,y:number,rise:number,
                    inset=Math.min(w,d)/2,color=copper) {
  const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,a=y+rise
  const out=[f(x0,y,z0),f(x1,y,z0),f(x1,y,z1),f(x0,y,z1)]
  const top=[f(x0+inset,a,z0+inset),f(x1-inset,a,z0+inset),f(x1-inset,a,z1-inset),f(x0+inset,a,z1-inset)]
  for(let i=0;i<4;i++) {
    const j=(i+1)%4
    s.roof.quad(out[i],top[i],top[j],out[j],color)
  }
  if(inset<Math.min(w,d)*.5)s.core.quad(top[0],top[3],top[2],top[1],0x847267)
  s.core.box(f,x,y-.21,z,w,.42,d,soffit)
}

export function hvac(s:Studio,f:Bay,x:number,z:number,y:number,w:number,d:number,h:number) {
  s.core.box(f,x,y+h/2,z,w,h,d,0xacada8)
  s.core.box(f,x,y+h,z,w+.15,.14,d+.15,0xd0cfc3)
  const count=Math.max(1,Math.floor(w/1.65))
  for(let i=0;i<count;i++){
    const dx=x+(i-(count-1)/2)*w/count
    s.fine.box(f,dx,y+h+.095,z,1.04,.08,Math.min(1.16,d*.8),0x484e50)
    for(let v=-2;v<=2;v++)s.fine.panel(f,dx,y+h*.56+v*h*.12,z+d/2+.025,w/count*.73,.056,0x505352)
  }
}

export function column(layer:Batch,f:Bay,x:number,z:number,bottom:number,top:number,
                       r:number,color:number,cap=r,count=10) {
  const turn=2*Math.PI/count
  for(let i=0;i<count;i++){
    const a=i*turn,b=a+turn
    layer.quad(f(x+r*Math.sin(a),bottom,z+r*Math.cos(a)),
               f(x+r*Math.sin(b),bottom,z+r*Math.cos(b)),
               f(x+cap*Math.sin(b),top,z+cap*Math.cos(b)),
               f(x+cap*Math.sin(a),top,z+cap*Math.cos(a)),color)
  }
}

export function sash(s:Studio,f:Bay,x:number,y:number,z:number,w:number,h:number,color=0x657982) {
  s.core.panel(f,x,y,z+.023,w+.18,h+.19,0x372a24)
  s.pane(f,x,y,z+.048,w,h,color)
  s.fine.panel(f,x,y,z+.073,.069,h,iron)
  for(const a of [-.33,.342])s.fine.panel(f,x,y+a*h,z+.074,w,.073,iron)
  s.fine.box(f,x,y-h/2-.085,z+.06,w+.25,.13,.18,stone)
}

// Standard Fisher precast and face brick module. A broad shared transom
// links the lower two office floors on the north, west and south wings.
export function bays(s:Studio,wall:Front,n:number,x=0,w=wall.width,linked=true,skip:number[]=[]) {
  const cell=w/n, f=wall.f, size=Math.min(2.23,cell*.66)
  for(let j=0;j<n;j++){
    if(skip.includes(j))continue
    const center=x+cell*(j-(n-1)/2)
    sash(s,f,center,12.54,0,size,2.91)
    if(linked){
      s.core.panel(f,center,5.09,.033,size+.13,9.06,iron)
      for(const y of [2.51,7.51]){
        s.pane(f,center,y,.071,size,3.94)
        s.fine.panel(f,center,y,.088,.075,3.96,iron)
        s.fine.panel(f,center,y+.99,.093,size,.076,iron)
      }
      s.fine.box(f,center,5.03,.072,size+.08,.87,.086,0x43433f)
      s.fine.panel(f,center,4.91,.14,size,.057,base)
      s.fine.box(f,center,.52,.069,size+.29,.15,.21,stone)
    } else {
      for(const y of [2.46,7.47])sash(s,f,center,y,0,size,3.27)
    }
  }
}

export function entrance(s:Studio,f:Bay,x:number,z:number,text:string,pairs=2,band=true) {
  const w=2.26*pairs+.16
  s.core.box(f,x,1.51,z+.077,w+.27,3.48,.18,0x352f2c)
  for(let i=0;i<2*pairs;i++){
    const dx=x+(i-(pairs-.5))*1.13
    s.fine.panel(f,dx,1.27,z+.204,1.055,2.51,0x4b4d4b)
    for(const shift of [-.207,.207])s.pane(f,dx+shift,1.44,z+.239,.325,1.91,0x3a4e58)
    const lever=dx+(i%2?-.365:.365)
    s.fine.box(f,lever,1.15,z+.27,.043,.52,.12,0xc2b9a4)
    s.pane(f,dx,2.91,z+.203,1.053,.57)
  }
  if(!text)return
  if(band){
    s.core.box(f,x,3.71,z+.13,w+.35,.91,.35,stone)
    s.signs.write(f,text,x,3.71,z+.326,w-.13,.52,0x483e34)
  } else {
    s.signs.write(f,text,x,3.52,z+.29,w,.48)
  }
}

export function portico(s:Studio,wall:Front,count:number,text:string) {
  const {f,width:w}=wall
  const unit=w/count
  s.core.box(f,0,8.1,-.58,w,16.2,.24,0x292627)
  s.curtain(f,0,9.94,-.37,w-.18,10.44,count*2,4)
  s.core.box(f,0,4.35,.02,w,.47,1.45,stone)
  s.core.box(f,0,3.94,0,w,.34,1.28,0x854530)
  for(let i=0;i<=count;i++){
    const x=i*unit-w/2
    s.wall.box(f,x,1.78,.01,.86,4.27,1.21,brick)
    column(s.core,f,x,.03,4.55,15.96,.505,0xc3b7a5,.484,12)
    for(const y of [4.65,15.72])s.fine.box(f,x,y,0,1.17,.28,1.17,stone)
  }
  s.core.box(f,0,15.97,-.09,w+3.05,.37,4.72,0x28292a)
  s.core.box(f,0,16.19,-.09,w+3.28,.14,4.89,copper)
  for(let j=0;j<count;j++){
    const x=(j-(count-1)/2)*unit
    s.lamps.panel(f,x,3.61,.053,.41,.088)
    if(j===Math.floor(count/2))entrance(s,f,x,-.31,text,1)
    else s.curtain(f,x,1.91,-.311,unit-.73,3.65,2,2,0x536473)
  }
}

export function raked(s:Studio,f:Bay,x:number,z:number,w:number,h:number) {
  s.wall.box(f,x,h/2,z,w,h,.18,brick)
  for(let y=.35;y<h;y+=.415)s.fine.panel(f,x,y,z+.102,w,.054,0x62311f)
}

