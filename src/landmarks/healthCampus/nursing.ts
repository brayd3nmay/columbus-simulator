import { N,S, cream, iron, metal, positions, rose, stone, type Pair, type Face, type Site } from './site'

function medallion(m:Site,f:Face,x:number,y:number,d:number,r:number) {
  // Inlaid red and limestone rings on the entrance piers.
  const p=(i:number,k:number)=>f(x+r*k*Math.cos(i*Math.PI/12),y+r*k*Math.sin(i*Math.PI/12),d)
  for(let i=0;i<24;i++) {
    for(const [u,v,c] of [[0,.43,stone],[.43,.58,0x872f32],[.58,.91,cream],[.91,1,0x712f33]]){
      m.fine.quad(p(i,u),p(i,v),p(i+1,v),p(i+1,u),c)
    }
  }
  const p0=(u:number,v:number)=>f(x+u*r,y+v*r,d+.016)
  // Abstract book, torch and laurel. The real institutional seal is
  // replaced with this simplified stone relief.
  for(const s of [-1,1]){
    m.fine.quad(p0(0,-.24),p0(s*.36,-.13),p0(s*.36,.052),p0(0,-.066),0x823134)
    m.fine.quad(p0(0,-.05),p0(s*.11,.14),p0(0,.36),p0(0,-.05),0x823134)
    for(let i=0;i<11;i++){
      const a=i*.241+.28,v=Math.cos(a),u=s*Math.sin(a)
      m.fine.quad(p0(u*.65,v*.65),p0(u*.788+.08*s*v,v*.788-.08*s*u),
        p0(u*.78,v*.78),p0(u*.65,v*.65),0x8b5d4a)
    }
  }
}

export function meiling(m:Site) {
  const concrete=0xcac5b8
  m.solid.box(m.base,0,4.18,0,53.35,11.29,53.41,iron)
  m.deck(0,0,54.72,54.68,10.31,0xbdbab5)
  m.solid.box(m.base,.2,12.53,-.24,20.91,4.56,21.03,0x727478)
  m.deck(.2,-.24,21.05,21.16,14.96,0x888886)
  m.deck(.24,-.22,11.63,11.93,15.09,0xbdbcb4)
  for(let i=0;i<4;i++){
    const f=m.face(0,0,i*Math.PI/2,54.58)
    for(const x of positions(10,5.34)){
      m.light(f,'curtain',x,1.06,26.72,5.36,8.29,0xdadee2)
      m.fine.box(f,x,4.52,26.77,5.37,.13,.13,metal)
    }
    m.solid.box(f,0,.08,26.72,53.51,1.96,.24,concrete)
    for(const x of positions(11,5.34)){
      m.solid.box(f,x,5.16,26.79,.18,8.42,.23,metal)
    }
    for(const x of [-24.97,-8.03,8.03,24.97]){
      m.solid.box(f,x,4.14,27.04,1.39,11.41,1.13,concrete)
    }
    m.solid.box(f,0,9.82,27.24,55.29,1.12,1.33,concrete)
    for(const x of positions(22,2.42)){
      m.fine.box(f,x,9.24,27.28,.09,.109,1.35,iron)
    }
    if(i===0){
      m.stairs(f,0,26.9,17.25,1.15,7)
      m.paving(f,0,29.9,20.31,7.93)
      m.hedge(f,13.9,28.77,8.41,.7,1.65)
      m.hedge(f,-13.9,28.77,8.41,.7,1.65)
      m.solid.box(f,0,9.72,28.68,17.47,1.28,4.18,concrete)
      m.solid.box(f,0,5.65,26.98,3.55,3.36,.48,concrete)
      medallion(m,f,0,5.7,27.27,1.34)
      for(const s of [-1,1]) {
        m.doors(f,s*1.96,1.07,27.19,3.92,false)
        m.solid.box(f,s*5.86,3.17,26.81,1.81,4.12,.13,0x8c2e35)
        m.fine.box(f,s*5.86,5.27,26.92,2.17,.095,.18,iron)
      }
      m.text(f,0,9.19,30.82,6.75,1.04,iron)
    }else if(i===2){
      for(const s of [-1,1]){
        m.doors(f,s*19.51,.49,27.08,4.01,false)
        m.stairs(f,s*19.51,27.1,4.95,.51,3)
      }
    }
  }
}

// Repeated precast frames with paired, narrow lights between the
// buff-red brick spandrels appear at both Graves and Newton.
function teaching(m:Site,f:Face,n:number,graves:boolean) {
  const top=graves?19.51:12.89, h=graves?7.21:7.64
  const step=f.w/n,clay=graves?0xce8b65:rose
  const xs=positions(n,step)
  m.panel(f,0,-1.49,.046,f.w,5.41,iron)
  m.panel(f,0,3.62,.049,f.w,top-3.62,0xcac1af)
  m.ribbon(f,3.97,.68,.44,cream)
  m.ribbon(f,top-.43,.83,.34,stone)
  for(const x of xs) {
    m.light(f,'office',x,.26,.16,step*.48,3.41,0x919b9f)
    m.solid.box(f,x+step*.49,1.14,.17,.45,5.58,.48,stone)
    for(const y of graves?[4.55,11.72]:[4.34]) {
      const w=step-2.57
      m.masonry(f,x,y,.247,w,h-.37,clay)
      m.fine.box(f,x,y-.01,.19,w+.1,.125,.3,0x86665b)
      for(const s of [-1,1]){
        const u=x+s*(step*.5-.64)
        m.light(f,'sash',u,y+.42,.18,.87,h-1.39)
        m.fine.box(f,u,y+.34,.27,.97,.132,.24,cream)
        m.fine.panel(f,u,y+.52,.25,.83,.057,cream)
      }
    }
  }
}

export function graves(m:Site) {
  // The eastern low link to Newton shares the OSM outline. Its roof
  // is fourteen metres below that of the main classroom block.
  const plan:Pair[]=[[-65,-20.1],[26.9,-14.3],[24.8,17.9],[-67.1,11.9]]
  const low:Pair[]=[[26.1,-12.38],[67.65,-17.71],[70.31,2.71],[25.34,8.56]]
  m.walls(plan,19.51,rose,-2.05,0x53555a)
  m.walls(low,5.11,rose,-1.93,0x938f84)
  for(let i=0;i<4;i++){
    teaching(m,m.edge(plan[i],plan[(i+1)%4]),i%2?4:12,true)
  }
  for(const i of [0,2]){
    const edge=m.edge(low[i],low[i+1])
    m.ribbon(edge,4.86,.42,.36,stone)
    m.windows(edge,'office',positions(7,5.74),[.91],3.28,2.41,.07)
    m.doors(edge,i===0?-17.33:8.31,.08,.27,3.21,false)
  }
  const roof:Pair[]=[[-58.61,-13.89],[18.13,-9.04],[16.87,10.87],[-59.76,5.98]]
  m.walls(roof,23.46,0xc0b9ae,19.49,0xc3c1b9)
  for(const i of [0,2]){
    const side=m.edge(roof[i],roof[(i+1)%4])
    for(const x of positions(6,12.12))m.light(side,'louver',x,20.09,.08,11.41,2.39)
  }
  m.air(-29.12,-3.08,23.49,11.01,9.44,3.75)
  for(const x of [-19.67,-11.41,-3.17,5.09])m.air(x,.06*x-.21,23.5,7.74,5.81,3.41)
  m.block(-34.07,17.16,10.56,4.96,4.94,rose,-1.89,0x666569)
  const south=m.face(-34.07,19.68,S,10.61)
  m.curtain(south,.13,4.7,1)
  m.doors(south,0,0,.49,5.85)
  m.marker(south,5.81,4.84)
  for(const s of [-1,1])m.hedge(south,s*10.77,1.94,7.76,.83,1.89)
  m.doors(m.edge(plan[0],plan[1]),8.42,0,.43,5.17)
  m.doors(m.edge(plan[3],plan[0]),10.56,0,.43,4.13,false)
}

export function newton(m:Site){
  m.shell(12.94,rose,0xb3b2ac)
  for(let i=0;i<4;i++)teaching(m,m.osmEdge(i),i%2?3:10,false)
  m.solid.box(m.base,-4.14,14.63,-1.7,12.27,3.57,37.82,stone)
  m.deck(-4.14,-1.7,12.48,37.87,16.62,0xa9a9a4)
  m.air(.57,-16.92,16.66,2.48,6.33,1.43)
  m.air(5.55,-4.56,13,4.93,12.86,2.26)
  m.air(-4.95,28.04,13,4.65,5.15,1.29)
  const street=m.osmEdge(0)
  m.curtain(m.face(10.73,-3.58,Math.PI/2,12.34),.09,3.89,1,'curtain',.36)
  m.solid.box(street,3.58,8.32,.35,4.13,7.67,.29,iron)
  medallion(m,street,3.58,9.89,.57,1.57)
  m.solid.box(street,3.58,4.28,3.09,12.94,.69,6.28,iron)
  m.solid.box(street,3.58,3.92,3,12.64,.12,6.01,cream)
  m.text(street,3.58,3.99,6.26,5.72,.51)
  m.marker(street,-5.77,7.35)
  m.paving(street,3.58,.48,11.43,7.01)
  m.paving(street,3.58,7.48,3.97,6.94)
  for(const x of [-11.21,18.37])m.hedge(street,x,1.43,8.11,.67,1.67)
  m.doors(street,3.58,0,.67,5.18,false)
  for(const s of [-1,1]){
    m.solid.box(street,3.58+s*4.64,1.93,4.64,.29,4.04,.31,metal)
    m.fine.box(street,3.58+s*2.41,.38,2.25,.12,1.08,.12,iron)
  }
  const door=m.face(-1.15,-36.33,N,9.32)
  m.doors(door,0,.07,.67,5.35)
}

export function heminger(m:Site){
  m.shell(14.49,0xbc704b,0xdedbd5)
  for(const i of [4,5,6,7,8]) {
    const f=m.osmEdge(i)
    const n=Math.max(2,Math.round(f.w/4.5)),step=f.w/n
    for(const x of positions(n,step)) {
      const w=i===4?step:step*.73
      m.panel(f,x,.06,.072,w,14.27,iron)
      m.windows(f,'office',[x],[.21,5.03,9.64],w-.03,3.85,.153,false)
      m.fine.box(f,x,7.17,.21,.09,14.14,.19,metal)
      for(const s of [-1,1])m.solid.box(f,x+s*(w/2),7.08,.16,.13,14.61,.37,0x555658)
    }
    m.ribbon(f,14.29,.31,.27,iron)
  }
  const f=m.osmEdge(4)
  m.solid.box(f,-1.12,2.37,.99,4.48,4.82,2.03,iron)
  m.solid.box(f,-1.12,4.55,1.07,4.66,.44,2.43,metal)
  m.doors(f,-1.12,.23,2.09,3.85,false)
  m.stairs(f,-1.12,2.09,4.36,.31,2)
  m.paving(f,0,1.46,10.19,9.01)
  m.hedge(f,-4.51,6.12,1.27,.57,6.58)
  const marker=m.osmEdge(5)
  m.solid.box(marker,0,1.57,.36,10.18,4.19,.71,0xd2cec3)
  m.text(marker,-.91,1.42,.81,7.23,1.09,iron)
  medallion(m,marker,3.41,2.09,.81,.71)
  m.air(-5.83,4.25,14.53,7.61,6.01,1.63)
  for(const x of positions(5,2.81,-6.47))m.air(x,1.87,14.53,2.59,2.39,1.77)
}

