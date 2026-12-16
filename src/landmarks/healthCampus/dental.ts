import { arch } from './historic'
import { E,N,S,W, brick, cream, iron, positions, rose, shadow, stone, type Face, type Site } from './site'

// The rear clinical and classroom wings of Postle have lower, staggered
// roof levels than the four-storey addition facing Neil Avenue.
export function postle(m:Site){
  const clay=0xa45b46
  m.block(-3.65,-33.01,171.22,15.33,15.34,clay,-1.85,0x5f6063)
  m.block(-47.54,-14.21,76.94,22.67,16.49,clay,-1.86,0xbebbb4)
  m.block(64.19,-20.88,31.12,10.02,17.57,clay)
  m.block(41.96,-23.72,13.85,3.68,15.39,clay)
  m.air(-32.61,-33.17,15.4,34.07,6.79,3.61)
  m.air(-15.12,-13.9,16.48,10.91,18.14,4.14)
  m.air(-79.21,-17.63,16.48,9.72,10.56,2.05)
  m.air(44.66,-34.61,15.34,21.07,6.36,1.22)
  m.air(65.72,-20.46,17.56,21.02,5.84,1.96)

  function lab(f:Face,levels=4){
    const n=Math.max(1,Math.floor(f.w/4.05))
    const cols=positions(n,f.w/n)
    m.panel(f,0,-.8,.032,f.w,1.4,stone)
    m.windows(f,'office',cols,positions(levels,3.55,1.02+1.775*(levels-1)),2.61,2.31)
    for(const y of [.76,4.13,14.89])m.ribbon(f,y,.18,.28,cream)
    for(let i=1;i<n;i+=3)m.fine.box(f,cols[i]-f.w/n*.5,7.79,.121,.51,13.86,.25,0x974f3e)
  }
  const north=m.face(-3.65,-40.68,N,171.22),rear=m.face(-47.54,-2.87,S,76.94)
  lab(north)
  lab(rear)
  lab(m.face(13,-25.35,S,43.89))
  lab(m.face(-86.01,-14.21,W,22.67))
  lab(m.face(81.96,-33.01,E,15.33))
  lab(m.face(-89.27,-33.01,W,15.33))
  lab(m.face(-9.07,-14.21,E,22.67))
  for(const [face,x] of [[north,62.21],[rear,35.03]] as const) {
    m.solid.box(face,x,2.46,.29,6.15,5.21,.61,stone)
    m.doors(face,x,0,.68,4.74)
  }
  m.doors(m.face(28.33,-25.28,S,3.23),0,0,.39,2.38,false)
  m.doors(m.face(79.77,-21.74,E,7.8),0,.12,.22,4.6)
  m.block(67.33,9.15,41.94,50.33,19.03,brick,-1.85,0xe3e1da)
  m.block(67.12,37.41,25.79,6.56,18.69,brick,-1.85,0xd5d4cb)
  for(const s of [-1,1]){
    const east=s===1
    const main=m.face(east?88.31:46.35,9.09,east?E:W,36.08)
    m.hedge(main,0,1.12,31.96,.59,1.29)
    m.ribbon(main,1.49,.27,.28,stone)
    m.ribbon(main,8.02,.39,.53,cream)
    m.ribbon(main,17.93,.32,.31,cream)
    for(const x of positions(5,7.05)){
      m.panel(main,x,8.39,.06,5.6,8.73,iron)
      m.windows(main,'picture',[x],[8.57,13.33],5.43,3.71,.16,false)
      for(const a of [-1,1]){
        m.fine.box(main,x+a*.93,12.96,.24,.135,8.42,.24,iron)
        m.fine.box(main,x+a*2.71,17.14,.19,.36,.56,.21,cream)
      }
      m.fine.box(main,x,17.4,.18,5.84,.24,.29,cream)
      m.solid.box(main,x,18.98,.02,1.26,.71,.38,0x965443)
      m.light(main,'arch',x,.75,.09,5.17,6.68)
      arch(m,main,x,4.85,.31,2.59,.33)
      for(const a of [-1,1])m.fine.box(main,x+a*2.66,2.85,.23,.18,4.06,.27,stone)
    }
    for(const q of [-1,1]){
      const x=east?87.86:46.86,z=9.16+q*21.61
      m.block(x,z,2.88,7.13,19.46,clay,-1.85,0xd5d5cc)
      const pier=m.face(x+s*1.44,z,east?E:W,7.13)
      m.windows(pier,'office',[0],[1.84,5.11,8.71,13.37],2.6,2.48,.08)
      for(const y of [1.54,7.92,17.89])m.ribbon(pier,y,.26,.34,cream)
      for(const a of [-1,1])m.solid.box(pier,a*2.99,10.36,.1,.6,18.53,.28,0x8a4838)
    }
    m.windows(m.face(67.25+16.77*s,34.37,S,7.42),'office',[0],[1.56,5.43,9.45,13.8],3.05,2.86,.15)
  }
  const front=m.face(67.12,40.7,S,25.79)
  m.curtain(front,.13,17.76,4,'blue')
  for(const x of positions(5,6.25))m.solid.box(front,x,9.34,.3,1.2,18.7,.67,0x9c533d)
  // Approach from the courtyard on the west. The south walkway reaches
  // the building on the uphill side of the retaining wall.
  m.solid.box(front,0,.38,.83,4.72,1.4,.63,stone)
  m.doors(front,0,1.09,.93,4.43)
  m.paving(front,0,.61,10.63,4.71)
  m.solid.box(front,0,5.29,1.29,10.51,.4,3.48,stone)
  const lobby=m.face(54.19,36.89,W,4.97)
  m.doors(lobby,0,.53,.16,3.96)
  m.paving(lobby,0,.12,5.06,4.92)
  m.marker(lobby,3.84,3.49)
  m.air(67,33.11,19.1,6.49,4.51,1.17)
}

// The two street walls turn through a shallow angle at the stone portal.
export function optometry(m:Site){
  m.shell(25.95,rose,0xd9d8d0)
  function wall(f:Face,n:number,storefront:boolean){
    const step=f.w/n
    m.ribbon(f,.18,.58,.14,iron)
    m.ribbon(f,9.6,.58,.29,cream)
    m.ribbon(f,10.11,.19,.42,cream)
    m.ribbon(f,25.29,.37,.39,cream)
    for(const x of positions(n,step)){
      const w=step*.68
      m.panel(f,x,10.67,.06,w,13.94,iron)
      m.windows(f,'office',[x],[10.77,15.67,20.56],w-.08,3.59,.113,false)
      m.panel(f,x,.43,.06,w,8.66,iron)
      m.windows(f,storefront?'curtain':'office',[x],[.53,5.43],w-.08,3.39,.117,false)
      m.fine.box(f,x,10.44,.18,w+.17,.14,.32,cream)
      if(storefront) {
        m.fine.box(f,x-w/2-.39,2.13,.21,.26,.93,.27,iron)
        m.fine.panel(f,x-w/2-.39,2.11,.36,.144,.79,cream)
      }
    }
  }
  wall(m.osmEdge(1),11,true)
  wall(m.osmEdge(2),4,true)
  wall(m.osmEdge(3),2,true)
  wall(m.osmEdge(4),1,true)
  wall(m.osmEdge(5),9,false)
  wall(m.osmEdge(6),4,true)
  wall(m.osmEdge(7),2,false)
  const hall=m.osmEdge(5)
  const x=hall.w/2-5.6
  m.solid.box(hall,x,3.94,.32,9.59,8.27,.68,cream)
  m.light(hall,'picture',x,7.36,.79,9.47,1.74)
  m.solid.box(hall,x,5.34,.66,5.63,1.78,.57,stone)
  m.doors(hall,x,.09,.75,3.39,false)
  m.paving(hall,x,.21,9.86,4.02)
  m.text(hall,x,4.79,.994,5.16,1.17,shadow)
  for(const s of [-1,1]){
    m.fine.box(hall,x+s*2.01,2.05,.81,.32,4.06,.55,stone)
    m.fine.box(hall,x+s*3.53,1.74,.75,1.97,2.67,.27,iron)
  }
  m.air(1.66,.98,25.97,49.76,6.11,3.43)
  m.air(-16.17,5.99,25.97,7.6,3.78,1.17)
  m.air(1.21,4.97,25.97,10.44,2.62,1.23)
}

