import { E,N,S,W, brick, cream, iron, positions, red, shadow, slate, stone, type Face } from '../healthCampus/site'
import { cornice, entry, gable, ironStair, porch } from './detail'
import type { Site } from './model'

export function persons(m:Site) {
  const white=0xe9e1d1
  m.shell(8.13,red,0x6d6965)
  const f=m.osmEdge(5)
  m.masonry(f,0,-.64,.07,f.w,8.97,0xfff6e6)
  cornice(m,f,8.32,white)
  m.solid.box(f,0,8.41,.09,f.w,.44,.46,white)
  m.text(f,0,8.11,.34,4.23,.49,shadow)
  for(const u of [-3.37,2.94]){
    m.windows(f,'office',[u],[1.43,4.97],2.04,2.32,.176)
    for(const y of [1.23,4.66,7.46])m.fine.box(f,u,y,.22,2.38,.19,.29,white)
  }
  // Projecting upstairs bay, glass block over the small canvas awning.
  m.solid.box(f,-3.37,4.35,.36,2.79,6.29,.59,white)
  m.windows(f,'sash',[-3.97,-2.79],[1.54,4.74],.96,2.37,.71)
  m.fine.box(f,-3.37,4.36,.67,2.78,.63,.17,stone)
  m.fine.box(f,-3.37,7.58,.47,3.06,.16,.93,white)
  m.light(f,'blue',-.25,4.16,.15,1.11,2.51,0xbecbcd)
  for(const y of positions(10,.247,5.4))m.fine.panel(f,-.25,y,.182,1.16,.036,white)
  entry(m,f,.43,.82,.17,1.12)
  m.stairs(f,.43,.43,3.07,.83,5)
  m.solid.box(f,.43,3.62,1.08,2.19,.22,2.15,ink)
  m.hedge(f,-2.8,1.59,2.59,1.15,1.67)
  m.hedge(f,3.79,1.48,1.92,.74)
  for(const i of [2,4,6,9]){
    const edge=m.osmEdge(i)
    const n=Math.floor(edge.w/3.6)
    m.windows(edge,'sash',positions(n,edge.w/n),[1.37,4.67],1.16,2.13)
  }
  m.air(1.37,-1.71,8.17,2.26,1.97,.83)
  m.air(-4.57,-1.78,8.17,1.63,1.88,.84)
}

const ink=0x353436

export function scholars(m:Site) {
  m.shell(10.16,brick,0x646262)
  for(const i of [0,1,2,3,4,5]) {
    const f=m.osmEdge(i)
    m.panel(f,0,-.76,.046,f.w,4.03,0xb6a588)
    m.ribbon(f,3.32,.2,.29,stone)
    m.ribbon(f,9.93,.28,.32,shadow)
    const n=Math.max(1,Math.floor(f.w/3.79))
    for(const x of positions(n,f.w/n)) {
      for(const y of [1.13,4.18,7.27]) {
        if(i===0||i===4)m.light(f,'sash',x,y,.106,1.08,1.93,0x796b62)
        else{
          m.panel(f,x,y,.074,1.17,1.91,0x724338)
          m.fine.panel(f,x,y+.95,.085,1.05,1.78,0x643831)
        }
        m.fine.box(f,x,y+1.99,.17,1.32,.18,.28,0xbb7251)
      }
    }
  }
  const front=m.osmEdge(1)
  ironStair(m,front,.18,2.15,3.01,2,3.26)
  m.panel(front,.51,.11,.137,1.37,2.55,0x573c31)
  m.fine.box(front,1.77,1.57,.149,.84,.39,.14,cream)
  m.text(front,1.77,1.34,.238,.71,.42,ink,'hill')
  m.air(-2.91,2.15,10.18,2.37,2.21,.84)
}

export function highland(m:Site) {
  m.shell(7.36,0xc27d61)
  gable(m,m.face(0,-13.33,N,9.26),0,7.37,.18,9.77,26.84,1.52,0xb36c54,slate,ink)
  for(const i of [1,3]){
    const f=m.osmEdge(i)
    m.ribbon(f,.47,.22,.24,stone)
    m.windows(f,'office',[-11.27,-7.75,-4.03,4.03,7.75,11.27],[.71,3.11,5.54],2.24,1.26)
    m.windows(f,'sash',[0],[5.55],1.29,1.23)
    entry(m,f,0,.41,.22,1.39)
    m.stairs(f,0,.4,2.55,.42,3)
    porch(m,f,0,.41,2.91,3.23,1.56)
    gable(m,f,0,3.34,1.78,3.23,1.72,.77,cream,slate,stone)
    for(const s of [-1,1]){
      m.hedge(f,6.58*s,1.57,7.68,.66,1.23)
      m.fine.box(f,12.33*s,3.48,.084,.092,7.26,.18,iron)
    }
  }
  m.windows(m.osmEdge(0),'sash',[-2,2],[.71,3.11,5.57],1.11,1.36)
  m.windows(m.osmEdge(2),'sash',[-2,2],[.71,3.11,5.57],1.11,1.36)
}

function mullions(m:Site,f:Face,n:number) {
  const width=f.w/n
  m.panel(f,0,.07,.09,f.w,11.43,0xcacac3)
  for(const x of positions(n,width)) {
    m.windows(f,'sash',[x],[.68,4.69,8.64],width-.2,2.46,.164,false)
    for(const y of [3.3,7.29,11.27])m.fine.panel(f,x,y,.19,width-.17,.16,iron)
  }
  for(const x of positions(n+1,width))m.solid.box(f,x,5.69,.32,.166,11.94,.67,cream)
  m.ribbon(f,11.81,.29,.74,0xc3c3bd)
}

export function west33(m:Site) {
  const clay=0xb36d56
  m.block(6.58,2.96,18.02,31.55,11.84,clay,-1.61,0x96958e)
  m.block(-10.55,-11.49,10.34,14.47,5.04,clay)
  m.block(-3.87,-9.03,3.66,11.86,4.95,clay)
  for(const s of [-1,1]){
    mullions(m,m.face(s===1?15.61:-2.49,2.86,s===1?E:W,27.84),18)
    mullions(m,m.face(6.62,s===1?18.79:-12.86,s===1?S:N,7.42),5)
    m.windows(m.face(-10.54,s===1?-4.22:-18.74,s===1?S:N,10.29),'office',
      [-2.41,2.41],[1.01],3.86,2.5)
  }
  const north=m.face(-3.94,-14.97,N,4.01)
  m.doors(north,0,.1,.12,3.36,false)
  m.solid.box(north,0,3.68,1.03,4.87,.34,2.53,cream)
  m.marker(north,4.89,2.01)
  m.doors(m.face(-3.87,-3.07,S,3.66),0,0,.16,3.04,false)
  m.doors(m.face(3.52,18.81,S,4.13),0,0,.63,3.27,false)
  m.air(6.79,9.84,11.86,6.09,8.24,1.41)
  m.air(9.84,12.93,11.86,1.74,1.81,1.13)
}
