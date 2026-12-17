import { bar } from '../northCampus/structure'
import { cream, iron, metal, positions, shadow, slate, stone, type Face } from '../healthCampus/site'
import type { Site } from './model'

// A street-facing gable with closed ends and projecting fascia. Positive
// depth is towards the viewer, so the ridge recedes into the parcel.
export function gable(m:Site,f:Face,x:number,y:number,d:number,w:number,depth:number,
  rise:number,fill:number,roof=slate,trim=cream) {
  const r=w/2
  for(const out of [d,d-depth]){
    m.solid.quad(f(x-r,y,out),f(x+r,y,out),f(x,y+rise,out),f(x,y+rise,out),fill)
  }
  for(const sign of [-1,1]){
    const u=x+sign*(r+.17)
    m.solid.quad(f(u,y-.1,d+.22),f(u,y-.1,d-depth-.21),f(x,y+rise,d-depth-.21),
      f(x,y+rise,d+.22),roof)
    bar(m.solid,f(x,y+rise,d+.22),f(u,y-.1,d+.22),.125,trim)
    bar(m.fine,f(x,y+rise,d+.31),f(u,y-.1,d+.31),.04,shadow)
    m.solid.box(f,u,y-.16,d-depth/2,.16,.22,depth+.49,trim)
  }
  m.fine.box(f,x,y+.01,d+.13,w,.16,.33,trim)
}

export function chimney(m:Site,x:number,z:number,bottom:number,top:number,w=1.23) {
  m.solid.box(m.base,x,(bottom+top)/2,z,w,top-bottom,.89,0x924f41)
  m.solid.box(m.base,x,top,z,w+.21,.23,1.12,stone)
  m.fine.box(m.base,x,top+.14,z,w-.34,.22,.6,iron)
}

export function entry(m:Site,f:Face,x:number,h:number,d=.21,w=1.51) {
  const wood=0x543729
  m.solid.box(f,x,h+1.24,d,w+.31,2.52,.23,wood)
  m.light(f,'sash',x,h+.82,d+.13,w-.17,1.42)
  for(const s of [-1,1]) {
    m.fine.box(f,x+s*(w/2+.04),h+1.29,d+.19,.117,2.71,.14,wood)
    m.fine.box(f,x+s*.242,h+.41,d+.143,.37,.55,.053,0x3f2921)
  }
  m.fine.box(f,x+w*.366,h+1.14,d+.21,.074,.29,.087,0xc8a15d)
  m.solid.box(f,x,h+2.56,d+.13,w+.47,.19,.42,stone)
}

export function porch(m:Site,f:Face,x:number,h:number,w:number,top:number,
  d=2.03,finish=cream) {
  m.solid.box(f,x,top,d*.48,w+.34,.29,d+.47,finish)
  m.fine.box(f,x,top-.18,d*.5,w+.11,.16,d+.18,shadow)
  for(const s of [-1,1]) {
    const u=x+s*(w*.5-.31)
    m.solid.box(f,u,(h+top)/2,d-.12,.22,top-h,.22,finish)
    for(const y of [h+.18,top-.41])m.fine.box(f,u,y,d-.12,.34,.36,.32,finish)
    m.fine.box(f,u,top-.26,d-.12,.47,.12,.49,finish)
  }
}

export function ironStair(m:Site,f:Face,x:number,d:number,w:number,levels:number,step:number) {
  const bottom=.18
  for(const u of [x-w/2,x+w/2])m.fine.box(f,u,(step*levels+1)/2,d,.079,step*levels+1.33,.079,iron)
  for(let k=0;k<levels;k++){
    const y=bottom+k*step
    m.solid.box(f,x,y+step,d*.49,w+.17,.17,d+.2,iron)
    for(const u of positions(12,w/11,x)){
      m.fine.box(f,u,y+step+.53,d,.044,1.05,.044,iron)
    }
    m.fine.box(f,x,y+step+1.04,d,w,.057,.055,iron)
    const s=k%2?1:-1
    for(let j=1;j<17;j++)m.fine.box(f,x+s*w*.41*(2*j/17-1),y+step*j/17,d*.5,.27,.071,d*.67,iron)
    for(const depth of [d*.16,d*.84]) {
      bar(m.solid,f(x-s*w*.41,y,depth),f(x+s*w*.41,y+step,depth),.078,iron)
      bar(m.fine,f(x-s*w*.41,y+.85,depth),f(x+s*w*.41,y+step+.85,depth),.027,metal)
    }
  }
}

export function cornice(m:Site,f:Face,h:number,trim=cream) {
  m.ribbon(f,h-.39,.18,.32,trim)
  m.ribbon(f,h,.23,.59,trim)
  const n=Math.max(1,Math.round(f.w/.65))
  for(const x of positions(n,f.w/n))m.fine.box(f,x,h-.24,.29,.16,.26,.26,trim)
}

