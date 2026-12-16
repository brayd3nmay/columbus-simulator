import { E,N,S,W, cream, metal, positions, rose, shadow, stone, zinc, type Site } from './site'

export function aronoff(m:Site) {
  m.shell(25.37,rose,0xbab9b2)
  // Small paired windows along the east-facing elevation, with a glazed
  // stair and laboratory strip turning the corner onto West 12th.
  for(const s of [-1,1]){
    const f=m.face(s>0?15.32:-10.37,9.02,s>0?E:W,54.06)
    const xs=positions(6,7.4,-3*s).flatMap(x=>[x-1.07,x+1.07])
    m.windows(f,'office',xs,[10.42,15.44,20.44],1.46,1.72,.09)
    m.windows(f,'sash',positions(13,3.52),[5.64],1.22,1.54,.105)
    m.panel(f,0,-1.23,.057,53.99,4.78,stone)
    m.windows(f,'sash',positions(9,4.61),[1.33],1.17,1.23,.11)
    m.ribbon(f,24.92,.37,.32,metal)
    for(const u of [-12,-1.8,8.4,18.6]){
      m.solid.box(m.base,s>0?13.97:-9.17,26.41,u,.44,2.19,.49,metal)
    }
  }
  m.curtain(m.face(18.92,-26.96,E,18.04),.33,25.69,5,'blue')
  const front=m.face(2.55,36.13,S,25.51)
  m.curtain(front,.36,25.33,5,'blue')
  m.masonry(front,-3.66,.11,.21,9.16,25.38,rose)
  m.windows(front,'sash',[-3.6],[6.06,11.16,16.19,21.24],1.58,1.71,.268)
  m.doors(front,6.76,.38,.43,6.92)
  m.stairs(front,6.76,.61,7.69,.42,3)
  m.marker(front,-1.23,4.16)
  m.hedge(front,-6.22,1.54,9.72,.86,1.38)
  const end=m.face(4.15,-36.16,N,29.04)
  m.windows(end,'ribbon',[-6.74,6.74],[1.1,5.94,10.93,15.86,20.87],11.53,2.16)
  m.curtain(m.face(15.45,32.48,E,7.21),.38,26.1,5,'blue')
  m.deck(12.1,32.46,7.16,7.81,26.21,metal)
  m.air(-4.26,-26.66,25.41,9.65,8.21,3.72)
  m.air(6.05,-9.23,25.43,4.69,15.13,3.43)
  m.air(4.47,18.34,25.49,5.48,13.59,2.79)
}

export function biosci(m:Site){
  m.shell(5.62,0xb3533c)
  for(const s of [-1,1]){
    const f=m.face(0,s*4.21,s===1?S:N,19.41)
    m.panel(f,0,-.67,.12,f.w,2.43,stone)
    m.ribbon(f,5.44,.46,.37,cream)
    for(const x of positions(4,5.16))m.fine.box(f,x,3.69,.18,.32,3.56,.36,shadow)
  }
  const f=m.face(9.76,0,E,8.24)
  m.panel(f,0,-.4,.14,8.24,2.09,stone)
  m.panel(f,0,.18,.2,1.68,2.64,zinc)
  m.light(f,'louver',0,3.01,.16,1.64,1.64)
  m.air(0,.08,5.69,14.81,5.91,.84)
}
