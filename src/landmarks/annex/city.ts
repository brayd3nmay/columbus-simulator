import { E,N,S,W, cream, iron, metal, positions, red, stone, type Face } from '../healthCampus/site'
import type { Site } from './model'

function lintel(m:Site,f:Face,x:number,y:number,r:number,h:number,d:number) {
  const point=(k:number)=>f(x+r*Math.cos(k*Math.PI/12),y+h*Math.sin(k*Math.PI/12),d)
  for(let i=0;i<12;i++) {
    const a=point(i),b=point(i+1)
    const c=f(x+r*Math.cos((i+1)*Math.PI/12),y+h+.16,d)
    const e=f(x+r*Math.cos(i*Math.PI/12),y+h+.16,d)
    m.solid.quad(a,b,c,e,cream)
    m.fine.quad(a,b,f(x+r*Math.cos((i+1)*Math.PI/12),y+h*Math.sin((i+1)*Math.PI/12),.07),
      f(x+r*Math.cos(i*Math.PI/12),y+h*Math.sin(i*Math.PI/12),.07),stone)
  }
}

// The paired vertical reveals and arched heads at 250 East Town.
export function town(m:Site) {
  m.shell(14.12,0xae6149,0x93918c)
  for(let i=0;i<4;i++){
    const f=m.osmEdge(i)
    const n=i%2?5:2,step=f.w/n
    for(const x of positions(n,step))for(const side of [-1,1]){
      const u=x+side*1.27
      m.panel(f,u,.45,.041,1.58,12.74,0x693e34)
      m.windows(f,'office',[u],[.79,4.04,7.36,10.71],1.28,1.97,.079,false)
      lintel(m,f,u,12.62,.89,.42,.51)
      m.fine.box(f,u,13.18,.27,1.88,.14,.56,cream)
      for(const s of [-1,1])m.fine.box(f,u+s*.84,6.74,.122,.16,12.86,.32,0x90503f)
    }
    m.ribbon(f,13.87,.34,.41,cream)
    m.ribbon(f,.42,.23,.29,stone)
    const count=Math.round(f.w/.47)
    for(const x of positions(count,f.w/count))m.fine.box(f,x,13.52,.17,.19,.19,.24,0xa35c46)
  }
  const front=m.face(11.72,8.42,S,8.87)
  m.solid.box(front,0,3.78,1.47,9.06,.48,3.57,cream)
  m.doors(front,0,.03,.46,4.57,false)
  m.text(front,0,3.52,3.28,5.24,.55,iron)
  for(const s of [-1,1]){
    m.solid.box(front,s*4.15,1.79,2.89,.69,4.01,.77,cream)
    m.solid.box(front,s*3.91,3.21,2.89,.83,.68,.77,cream)
    m.solid.box(front,s*3.63,3.39,2.89,.75,.42,.77,cream)
  }
  m.paving(front,0,.23,8.41,4.09)
  m.air(9.4,-3.37,14.18,4.03,3.46,1.09)
}

// The low service wing surrounds an open garden. The long slab tower is
// set back from it at an angle to the short east-facing stair projection.
export function thurber(m:Site) {
  m.shell(4.17,red,0x938f86)
  m.block(3.97,-.04,18.41,67.39,20.51,0x966149,4.14,0xe7e5df)
  for(const s of [-1,1]){
    const f=m.face(s===1?13.21:-5.29,0,s===1?E:W,67.37)
    for(const x of positions(8,8.08)) {
      m.panel(f,x,4.24,.059,6.07,15.76,0xe7e2d9)
      for(let i=0;i<6;i++){
        const y=4.45+2.61*i
        m.light(f,'picture',x,y,.17,5.87,1.57)
        m.solid.box(f,x,y-.11,.11,6.21,.21,.39,cream)
      }
      const atLowWing=s>0?x<10.8&&x>-2.9:x>-23.7&&x<7.9
      if(!atLowWing)m.light(f,'curtain',x,.36,.18,5.31,2.89)
    }
    m.ribbon(f,20.17,.39,.4,cream)
    const end=m.face(4,s*33.73,s>0?S:N,18.36)
    m.panel(end,1.76,4.31,.091,5.11,15.62,0xe1dfd6)
    m.windows(end,'picture',[1.76],positions(6,2.61,10.95),4.97,1.47,.164)
    m.ribbon(end,20.24,.36,.29,cream)
  }
  const wing=m.osmEdge(15)
  m.windows(wing,'office',positions(7,4.33),[.71],2.55,2.39,.089)
  m.ribbon(wing,3.92,.31,.46,stone)
  m.curtain(m.osmEdge(4),.31,3.79,1)
  const entry=m.face(8.53,33.76,S,7.31)
  m.doors(entry,0,.08,.26,4.75)
  m.solid.box(entry,0,4.23,1.53,7.67,.36,3.29,cream)
  for(const s of [-1,1])m.fine.box(entry,s*3.42,1.98,3,.211,4.32,.21,metal)
  m.paving(entry,0,.17,7.13,4.32)
  m.hedge(entry,-7.96,2.15,7.21,.87,1.81)
  m.air(4.6,1.81,20.53,8.87,13.71,2.97)
  m.air(1.76,1.74,23.54,3.17,6.68,2.95)
}

