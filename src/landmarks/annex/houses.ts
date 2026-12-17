import { E,N,S,W, brick, cream, iron, positions, shadow, slate, stone, type Face } from '../healthCampus/site'
import { bar } from '../northCampus/structure'
import { chimney, cornice, entry, gable, ironStair, porch } from './detail'
import type { Site } from './model'

const white=0xf0ebe1,oak=0x574138

function returnWall(m:Site,f:Face,n:number,base=.97) {
  const step=f.w/n
  m.panel(f,0,-.77,.02,f.w,.77+base,stone)
  m.windows(f,'sash',positions(n,step),[base+.69,base+3.73],Math.min(step*.52,1.24),1.9,.075)
  m.ribbon(f,base,.13,.21,cream)
  m.ribbon(f,base+6.26,.14,.27,shadow)
}

// This address has its own projected Buckeye Bargains shop. Keep the
// first 4.3 m of the OSM street plane clear for the shop and awning.
export function west53(m:Site) {
  m.shell(7.45,0x994c3c,slate)
  m.hip(-1.8,-.96,10.17,16.35,7.51,3.44,0x554c47)
  m.hip(1.25,.08,10.82,5.97,7.56,2.54,slate)
  m.hip(-2.53,6.42,6.46,5.26,7.53,2.21,slate)
  chimney(m,-3.64,2.58,7.48,11.61)
  const front=m.osmEdge(0)
  m.windows(front,'sash',[-2.8,1.58,2.91],[4.86],1.1,1.91)
  cornice(m,front,7.47,oak)
  m.fine.box(front,0,4.55,.21,8.92,.23,.48,oak)
  for(const x of positions(16,.56))m.fine.box(front,x,4.41,.22,.132,.16,.23,oak)
  for(const i of [1,3,5,8,11]){
    const edge=m.osmEdge(i)
    returnWall(m,edge,Math.max(1,Math.round(edge.w/3.18)))
  }
  const back=m.osmEdge(8)
  entry(m,back,.88,.93,.18,1.12)
  m.stairs(back,.88,.25,2.68,.94,6)
  m.marker(front,-5.72,3.53)
}

export function west45(m:Site) {
  m.shell(7.64,0xb75a43,slate)
  m.hip(-1.01,.14,8.51,15.11,7.68,3.24,slate)
  m.hip(1.99,-.11,6.61,7.71,7.7,2.89,slate)
  const front=m.osmEdge(0)
  m.panel(front,0,-1.08,.05,front.w,2.02,stone)
  m.ribbon(front,.98,.16,.28,cream)
  m.windows(front,'sash',[-2.68,-1.37,2.37],[4.71],1.06,1.88)
  m.windows(front,'sash',[-2.69],[1.6],1.08,1.81)
  m.panel(front,1.73,1.38,.101,2.76,1.49,iron)
  m.light(front,'arch',1.73,1.38,.145,2.76,2.86)
  for(let i=0;i<17;i++){
    const point=(u:number,r:number)=>front(1.73+r*Math.cos(u*Math.PI/17),2.82+r*Math.sin(u*Math.PI/17),.25)
    m.fine.quad(point(i,1.38),point(i+1,1.38),point(i+1,1.66),point(i,1.66),i%2?stone:cream)
  }
  m.fine.box(front,1.73,1.32,.22,2.97,.13,.33,cream)
  m.fine.box(front,1.73,2.87,.22,2.83,.11,.12,oak)
  m.fine.box(front,1.73,6.83,.18,2.94,.22,.31,cream)
  m.fine.box(front,-2.6,6.83,.18,1.79,.22,.31,cream)
  entry(m,front,-1.13,.91,.16,1.02)
  m.text(front,-1.13,3.49,.176,.77,.31,cream,'doors')
  m.stairs(front,-1.13,.27,1.88,.92,5)
  gable(m,front,1.47,7.55,.37,4.67,6.23,3.53,0x826f5d,slate,oak)
  m.light(front,'office',1.39,7.75,.41,1.74,1.53)
  for(const i of [1,3,5,6,7]){
    const f=m.osmEdge(i)
    returnWall(m,f,Math.max(1,Math.round(f.w/3.44)),.89)
  }
  ironStair(m,m.osmEdge(3),0,1.08,4.26,2,3.47)
  chimney(m,-2.36,2.72,7.65,10.97)
}

// The 2025 aerial and the OSU building photograph show a boarded house.
export function west75(m:Site){
  m.shell(7.45,0x9c4438)
  m.hip(.01,-.73,10.41,11.71,7.55,2.73,slate)
  m.hip(-.39,4.77,5.51,4.24,7.54,1.92,slate)
  const street=m.osmEdge(0)
  gable(m,street,0,7.45,.06,5.34,6.06,3.77,0xc4af91,slate,cream)
  m.panel(street,0,7.83,.114,1.15,1.48,0x413a39)
  gable(m,m.osmEdge(2),0,7.45,-1.92,2.36,3.74,2.53,cream)
  for(const i of [0,2,3,6,9]){
    const f=m.osmEdge(i)
    const n=Math.max(1,Math.round(f.w/4.66))
    const xs=positions(n,f.w/n)
    for(const x of xs)for(const y of [1.47,4.78]) {
      m.panel(f,x,y,.092,1.94,2.19,0x583e35)
      m.fine.box(f,x,y-.06,.13,2.12,.17,.23,stone)
      for(const a of [-.48,.14,.73])m.fine.panel(f,x+a,y+1.11,.107,.041,2.13,0x37271f)
    }
    m.ribbon(f,1.01,.22,.2,stone)
    cornice(m,f,7.47,stone)
  }
  const side=m.osmEdge(2)
  m.solid.box(side,0,3.94,.073,4.64,.59,.23,stone)
  m.solid.box(side,.82,2.1,.159,1.31,2.47,.09,oak)
  m.fine.box(side,.82,2.64,.21,.57,.56,.081,0x9f2026)
  m.stairs(side,.91,.13,2.91,1.09,7)
  m.hedge(street,.02,2.29,4.81,1.37,1.82)
}

// Knight House faces south towards East 15th. Its back half is a low
// flat-roofed extension, while the main timber gables reach twelve metres.
export function knight(m:Site){
  const wall=0xac5a45
  m.block(0,-8.51,13.93,10.61,4.62,wall,-1.44,0xb6b2a8)
  m.block(.03,5.23,13.97,17.26,7.81,wall)
  const f=m.face(0,13.87,S,14.06)
  m.hip(-.11,4.9,14.53,17.57,7.91,3.66,slate)
  gable(m,f,1.26,7.92,.28,10.28,9.78,4.37,cream,slate,white)
  gable(m,f,3.47,7.78,.71,6.08,5.2,2.94,0xdac9ad,slate,white)
  for(const x of [-1.14,.18,1.3,2.74,4.15]) {
    const dy=3.97-Math.abs(x-1.3)*.78
    m.fine.box(f,x,7.98+dy*.5,.36,.164,dy,.18,oak)
  }
  m.fine.box(f,3.52,8.15,.77,5.64,.21,.32,oak)
  m.light(f,'louver',1.26,10.16,.409,.96,.73)
  m.light(f,'office',3.47,8.31,.78,2.32,1.11)
  m.windows(f,'stone',[3.61],[1.27,4.87],3.77,1.92,.117)
  m.windows(f,'office',[-4.04],[1.29,5.04],3.03,2.06,.103)
  for(const u of [-4.03,3.61])m.fine.box(f,u,3.31,.17,3.83,.19,.26,stone)
  m.ribbon(f,.74,.19,.24,stone)
  entry(m,f,-.82,.45,.19,1.72)
  m.stairs(f,-.82,.41,3.16,.46,3)
  m.paving(f,-.82,2.01,1.61,14.23)
  m.text(f,-.86,3.24,.14,2.87,.46,cream)
  m.hedge(f,4.16,1.31,4.07,.92,1.56)
  m.marker(f,-4.8,4.03)
  chimney(m,6.42,8.81,7.14,12.29,1.32)
  for(const s of [-1,1]){
    const side=m.face(s*7,5.19,s===1?E:W,17.14)
    returnWall(m,side,4,.67)
    m.windows(m.face(s*7,-8.56,s===1?E:W,10.61),'office',[-2.27,2.27],[1.23],2.39,1.92)
    if(s>0)ironStair(m,side,3.14,1.04,4.33,2,3.41)
  }
  m.windows(m.face(0,-13.94,N,13.97),'office',positions(3,4.14),[1.24],2.62,1.79)
  m.air(-3.19,-8.14,4.67,4.45,2.25,.93)
}

export function east237(m:Site){
  m.shell(7.61,0xf6f2e8,slate)
  m.hip(-.77,2.42,12.79,10.33,7.69,3.49,0x685d53)
  m.hip(4.56,-.57,5.21,14.31,7.65,2.92,slate)
  for(const [i,n] of [[0,2],[2,1],[3,1],[4,4],[5,4],[6,3]]) {
    const f=m.osmEdge(i)
    m.panel(f,0,-.47,.031,f.w,1.43,stone)
    const step=f.w/n
    m.windows(f,'sash',positions(n,step),[1.52,4.91],1.31,2.01)
    for(const x of positions(n,step))for(const s of [-1,1]){
      for(const y of [1.52,4.91])m.fine.box(f,x+s*.86,y+1.03,.083,.31,2.04,.121,iron)
    }
    cornice(m,f,7.69,white)
  }
  const entryFace=m.osmEdge(1)
  // The two wings share a cut-off corner with a dormer and matching portico.
  gable(m,m.osmEdge(3),0,7.72,.15,5.24,7.09,2.97,0xf4efe4,slate,white)
  m.solid.box(entryFace,0,8.41,-1.14,2.38,1.87,2.77,white)
  m.solid.box(entryFace,0,9.32,-1.13,2.68,.19,3.06,slate)
  m.light(entryFace,'sash',0,7.97,.271,1.27,1.01)
  m.light(entryFace,'sash',0,5.31,.094,1.27,1.47)
  for(const s of [-1,1])m.fine.box(entryFace,s*.82,6.04,.1,.32,1.51,.11,iron)
  m.solid.box(entryFace,0,5.07,.17,1.79,.41,.27,white)
  m.text(entryFace,0,4.89,.32,1.15,.34,iron,'number237')
  porch(m,entryFace,0,.73,2.69,3.81,1.42,white)
  gable(m,entryFace,0,3.97,1.61,2.95,1.68,.85,stone,slate,white)
  entry(m,entryFace,0,.74,.11,1.47)
  m.stairs(entryFace,0,1.25,2.86,.76,4)
  m.paving(m.face(-1.21,-5.67,N+.21,1.62),0,0,1.62,16.33)
  m.hedge(m.osmEdge(0),.11,1.47,4.26,1.03,1.47)
  m.hedge(m.osmEdge(3),-.14,1.62,3.48,.89,1.41)
  const pole=m.face(-.11,-6.47,N,1)
  m.fine.box(pole,0,5.12,0,.09,10.64,.09,stone)
  bar(m.fine,pole(0,10.4),pole(0,10.7),.079,cream)
  const flag=(u:number,v:number)=>pole(-u*1.83,10.39-.96*v-.29*u,.16*Math.sin(u*7))
  for(let i=0;i<8;i++){
    const a=i/8,b=(i+1)/8
    for(let j=0;j<13;j++) {
      const color=i<3&&j<7?0x344966:j%2?white:0xb3353b
      m.fine.quad(flag(a,j/13),flag(a,(j+1)/13),flag(b,(j+1)/13),flag(b,j/13),color)
    }
  }
}

export function dodridge(m:Site){
  m.shell(6.93,brick,0x60615d)
  for(const s of [-1,1]) {
    returnWall(m,m.face(s*6.84,.05,s>0?E:W,16.71),4,.36)
    const f=m.face(0,s*8.39,s===1?S:N,13.45)
    m.windows(f,'office',[-4.38,-1.51,1.51,4.38],[4.07],1.59,1.91,.131)
    m.windows(f,'office',[-2.03,2.03],[1.06],2.45,1.81,.138)
    cornice(m,f,6.98,0x964733)
    for(const x of [-4.77,4.77]) {
      entry(m,f,x,.78,.24,1.15)
      m.stairs(f,x,s<0?1.12:.49,2.19,.78,5)
      if(s<0){
        m.solid.box(f,x,2,.38,1.15,2.4,.11,white)
        m.light(f,'sash',x,1.67,.45,.81,1.37)
        m.paving(f,x,3.43,1.69,4.06)
      }
    }
    if(s===-1){
      const sage=0x859287
      porch(m,f,0,.68,12.97,3.56,2.16,white)
      m.solid.box(f,0,3.59,2.32,13.34,.27,.24,sage)
      m.solid.box(f,0,.28,1.05,12.84,.91,2.19,sage)
      m.solid.box(f,0,1.1,2.09,7.04,.83,.18,sage)
      m.fine.box(f,0,1.56,2.08,7.14,.092,.27,white)
      for(const x of [-3.46,0,3.46])m.fine.box(f,x,2.43,2.04,.17,1.97,.17,white)
      for(const x of positions(20,.652))m.fine.box(f,x,6.59,.18,.27,.31,.3,0x874336)
      for(const x of [-6.33,-3.3,0,3.3,6.33]){
        m.solid.box(f,x,7.01,-.03,.51,.52,.57,0x9b5039)
        gable(m,f,x,7.26,.28,.48,.65,.18,brick,0xa25c42,0xa25c42)
      }
      m.hedge(f,0,2.86,5.9,1.17,1.67)
    }
  }
}
