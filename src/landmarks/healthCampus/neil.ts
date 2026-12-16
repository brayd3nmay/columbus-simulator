import { bay } from '../stadium/geometry'
import { bar } from '../northCampus/structure'
import { S, cream, iron, positions, red, stone, type Face, type Site } from './site'

const scarlet=0xa43337,ink=0x2d2e30,white=0xede7d8

function canopy(m:Site,f:Face,x:number,w:number,h:number,color:number,stripe=false) {
  const n=stripe?19:1
  for(let i=0;i<n;i++) {
    const a=x+w*(i/n-.5),b=a+w/n
    const c=i%2?cream:color
    m.solid.quad(f(a,h,.21),f(b,h,.21),f(b,h-.47,1.23),f(a,h-.47,1.23),c)
    m.solid.panel(f,(a+b)*.5,h-.57,1.23,b-a,.21,c)
  }
  for(const s of [-1,1])bar(m.fine,f(x+s*(w*.5-.14),h-.98,.21),f(x+s*(w*.5-.14),h-.47,1.22),.028,ink)
}

function blade(f:Face,x:number,s:number,d:number) {
  const [a,,b]=f(x,0,d),[u,,v]=f(x+s,0,d)
  return bay(a,b,Math.atan2(u-a,v-b))
}

// Two separate storefronts and pitched rear wings occupy 1652–1646 Neil.
// The older OSM building name still refers to a previous tenant.
export function diner(m:Site) {
  const wall=0x9d5e46
  m.walls([[-10.53,-12.41],[-1.41,-12.54],[-1.41,12.6],[-9.96,12.59]],
    11.44,wall,-1.81,0x666463)
  for(const s of [-1,1]){
    m.block(4.13,s*6.29,12.53,10.05,8.04,wall)
    m.hip(4.13,s*6.29,13.17,10.61,8.13,2.72,0x736f69)
    m.windows(m.face(4.07,s*11.41,s===1?S:Math.PI,12.3),'sash',positions(4,2.98),[1.13,4.82],1.11,2.03,.09)
  }
  const f=m.osmEdge(6)
  m.paving(f,0,.1,f.w,5.91)
  m.masonry(f,0,-1.59,.056,f.w,13.17,wall)
  for(const y of [3.87,4.16,7.56,10.85,11.54])m.ribbon(f,y,.19,.33,cream)
  const xs=positions(9,2.65)
  m.windows(f,'office',xs,[4.73,8.25],1.46,2.12,.17)
  for(const x of [xs[1],xs[4],xs[8]]) {
    m.fine.box(f,x,5.07,.46,1.01,.54,.71,stone)
    m.light(f,'louver',x,4.91,.84,.92,.39)
  }
  m.panel(f,-6.23,-.45,.137,12.34,4.07,0x495f5b)
  m.light(f,'curtain',-4.04,.54,.22,7.48,2.33,0x747d7a)
  m.doors(f,-8.3,.03,.22,1.76,false)
  m.solid.box(f,-5.92,3.37,.4,10.56,.8,.59,ink)
  m.text(f,-5.93,2.99,.72,9.81,.86,white,'neighbour')
  m.masonry(f,6.19,-.37,.133,12.44,3.81,white)
  const yellow=0xf3b735
  m.solid.box(f,8.01,1.59,.21,6.93,3.01,.24,yellow)
  m.light(f,'curtain',8.01,.27,.36,6.57,2.69,0xb3b0a6)
  for(const u of positions(5,1.67,8.01))m.solid.box(f,u,1.62,.39,.102,2.78,.101,yellow)
  for(const h of [.24,1.13,2.02,2.92])m.solid.box(f,8.01,h,.391,6.71,.11,.11,yellow)
  m.solid.box(f,3.16,1.56,.22,2.07,3.29,.24,scarlet)
  m.doors(f,3.16,0,.27,1.52,false)
  for(const s of [-1,1])m.fine.box(f,3.16+s*.79,1.54,.411,.144,3.11,.13,scarlet)
  m.fine.box(f,3.16,.32,.41,1.69,.64,.14,scarlet)
  m.solid.box(f,6.41,3.48,1.04,11.96,.32,2.08,white)
  m.solid.box(f,6.41,3.78,1.95,8.46,.83,.34,ink)
  m.text(f,6.41,3.32,2.15,8.47,.96,white)
  for(const s of [-1,1]) {
    const face=blade(f,1.07,s,1.61)
    m.fine.box(face,0,5.76,0,2.68,2.04,.15,ink)
    m.text(face,0,5.94,.101,2.61,.47,white)
    m.text(face,0,5.55,.101,2.36,.35,white,'food')
    m.text(face,0,5.21,.101,2.36,.35,white,'drink')
    m.text(face,0,4.88,.101,2.36,.35,white,'soda')
  }
  for(const y of [4.93,6.71])m.fine.box(f,1.07,y,1.03,.12,.089,2.11,ink)
  m.air(-6.32,1.71,11.46,2.69,3.88,1.08)
}

export function bagels(m:Site){
  m.shell(4.28,red,0x6d6d67)
  const f=m.osmEdge(3)
  m.paving(f,0,.07,f.w,5.86)
  m.solid.box(f,0,3.72,.24,10.19,1.33,.69,white)
  m.solid.box(f,0,4.58,.33,10.49,.41,1.05,cream)
  for(const x of positions(5,2.47))m.solid.box(f,x,4.32,.61,.29,.5,.59,white)
  for(const x of positions(4,3.22)) {
    m.masonry(f,x,-.56,.46,.51,3.75,red)
    m.fine.box(f,x,.23,.32,.64,.48,.49,stone)
  }
  m.solid.box(f,-3.04,1.53,.01,2.64,3.17,.12,scarlet)
  m.doors(f,-3.02,.04,.12,1.87,false)
  m.solid.box(f,-3.02,.28,.27,1.92,.47,.09,scarlet)
  m.windows(f,'office',[.01,3.22],[.45],2.69,2.55,.14)
  m.text(f,0,3.43,.63,9.31,.85,ink)
  m.fine.box(f,0,3.23,.64,3.55,.42,.16,scarlet)
  m.text(f,0,3.01,.74,3.31,.41,white,'ribbon')
  for(const x of positions(4,2.62)) {
    bar(m.fine,f(x,4.16,.54),f(x,4.43,1.13),.033,iron)
    m.fine.box(f,x,4.32,1.13,.12,.19,.12,ink)
    m.fine.box(f,x,4.19,1.13,.25,.12,.23,ink)
  }
  const disk=blade(f,-4.57,1,1.1)
  for(let i=0;i<18;i++) {
    const p=(k:number)=>disk(Math.cos(k*Math.PI/9)*.51,3.57+.51*Math.sin(k*Math.PI/9))
    m.fine.quad(disk(0,3.57),p(i),p(i+1),disk(0,3.57),scarlet)
  }
  for(const s of [-1,1])m.text(blade(f,-4.57,s,1.1),0,3.44,.03,.98,.21,white)
  m.air(-2.1,-.01,4.32,4.23,2.11,.99)
  m.air(7.52,2.17,4.32,4.03,2.34,1.19)
}

export function pizza(m:Site) {
  m.shell(7.25,red,0x48494b)
  const f=m.osmEdge(1),g=m.osmEdge(2)
  m.paving(g,0,.04,g.w,5.77)
  m.paving(f,0,.04,f.w,3.28)
  for(const face of [f,g]) {
    m.ribbon(face,6.84,.164,.34,stone)
    m.ribbon(face,7.19,.19,.37,iron)
    m.ribbon(face,4.24,.097,.31,stone)
  }
  // The red awnings face 10th. The timber dining rail wraps onto Neil.
  for(const [x,w] of [[-11.28,4.76],[.23,7.45],[8.21,3.72]]) {
    m.solid.box(f,x,1.83,.03,w+.4,4.08,.21,iron)
    m.light(f,'picture',x,.32,.16,w,2.48,0x9f9c8d)
    m.fine.box(f,x,3.78,.24,w+.32,.18,.41,iron)
  }
  m.doors(f,2.47,.01,.14,1.98,false)
  m.doors(f,8.5,.03,.14,1.84,false)
  for(const x of [-11.28,-1.41,2.08])canopy(m,f,x,x===-11.28?4.14:3.1,3.04,scarlet)
  canopy(m,f,8.41,3.08,3.07,ink)
  m.text(f,.11,3.02,.35,6.46,.79,white)
  m.text(f,8.4,3.1,.35,3.51,.61,white,'flower')
  m.windows(f,'sash',[-11.39,-7.87,-4.69,-3.39,-.64,1.92,3.19,7.52,9.39,12.53],[4.75],1.02,1.54,.089)
  m.windows(g,'sash',[-4.4,-3.14,.03,3.14,4.4],[4.73],1.07,1.75,.09)
  m.panel(g,0,.04,.056,g.w,4.08,iron)
  m.light(g,'picture',0,.47,.14,g.w-.96,2.47)
  canopy(m,g,3.13,6.32,3.59,0x903940,true)
  canopy(m,g,-3.11,5.83,3.43,0x843e3a)
  for(const x of positions(6,2.52))m.fine.box(g,x,.58,2.17,.17,1.21,.19,0x725946)
  for(let i=0;i<7;i++)m.fine.box(g,0,.22+i*.136,2.14,12.76,.119,.12,0x98674b)
  m.fine.box(g,0,1.15,2.14,12.99,.12,.32,0x795135)
  m.fine.box(g,5.52,4.41,1.12,.13,1.05,1.89,iron)
  for(const s of [-1,1]){
    const sign=blade(g,5.52,s,1.13)
    m.text(sign,0,4.12,.081,1.82,.55,cream,'banner')
  }
  for(const [x,z] of [[-7.6,1.84],[4.03,-3.21],[7.44,-2.72],[6.03,2.38]])m.air(x,z,7.27,2.79,1.74,.86)
  m.doors(m.osmEdge(0),-5.55,.02,.09,1.51,false)
}

