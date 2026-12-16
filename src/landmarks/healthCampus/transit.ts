import { random } from '../../data'
import { E,N,S,W, cream, iron, metal, positions, stone, zinc, type Face, type Site } from './site'

const deck=17.06
const concrete=0xacaa9e

function parked(m:Site){
  // Angled bays on six rows and the narrower cross-row at the east end.
  const rand=random(287)
  const paint=[0x32435a,0x963838,0x414043,0x908d89,0xe2e4ed,0x26272c,0xabb9b9,0xf0eeeb]
  const car=(x:number,z:number,dir:number)=>{
    const f=m.face(x,z,dir,1.82)
    m.fine.quad(f(-1.37,deck+.038,-2.4),f(-1.37,deck+.038,2.4),
      f(-1.31,deck+.038,2.4),f(-1.31,deck+.038,-2.4),cream)
    if(rand()<.36)return
    const color=paint[Math.floor(rand()*paint.length)],suv=rand()<.4
    const y=deck+(suv?1.52:1.27),rear=suv?-1.69:-.88
    m.fine.box(f,0,deck+.42,0,1.78,.77,4.25,color)
    m.fine.box(f,0,deck+.07,0,1.63,.13,4.13,0x292b2d)
    m.fine.quad(f(-.77,y,rear),f(-.77,y,.61),f(.77,y,.61),f(.77,y,rear),color)
    for(const s of [-1,1]){
      const t=s<0?rear:.61,k=s<0?rear-.39:1.31
      m.fine.quad(f(s*.77,y,rear),f(s*.77,y,.61),f(s*.87,deck+.81,1.31),f(s*.87,deck+.81,rear-.39),0x263748)
      m.fine.quad(f(-.77,y,t),f(.77,y,t),f(.87,deck+.81,k),f(-.87,deck+.81,k),0x334052)
      m.fine.panel(f,s*.64,deck+.64,2.14,.35,.11,cream)
      m.fine.panel(f,s*.64,deck+.64,-2.14,.37,.14,0x952423)
    }
  }
  for(const [z,n,x,s] of [[-22.61,26,-7.7,-1],[-9.56,24,-9.7,1],[-4.14,24,-9.7,-1],
    [3.64,23,-10.93,1],[9.07,23,-10.93,-1],[22.74,28,-3.81,1]]){
    for(const u of positions(n,2.79,x))car(u,z,s===1?.151:Math.PI+.151)
  }
  for(const z of positions(13,2.93,3.53))car(35.97,z,E)
}

function garageSide(m:Site,f:Face,n:number) {
  const w=f.w/n
  for(let j=0;j<5;j++){
    const y=j*3.4
    for(const x of positions(n,w))m.light(f,'garage',x,y+.27,.043,w+.022,2.36)
    m.solid.box(f,0,y+2.99,.15,f.w,.92,.62,concrete)
    m.fine.box(f,0,y+2.48,.23,f.w,.14,.74,0x6d6e6a)
    m.fine.box(f,0,y+1.04,.23,f.w,.072,.11,metal)
  }
  for(const x of positions(n+1,w))m.solid.box(f,x,8.28,.22,.47,17.69,.67,stone)
  for(const y of [17.32,17.91])m.solid.box(f,0,y,0,f.w,.09,.12,zinc)
  for(const x of positions(n*3+1,w/3))m.fine.box(f,x,17.54,.04,.056,.95,.066,iron)
}

export function garage(m:Site) {
  m.solid.box(m.base,-2.87,7.26,-.05,84.42,19.4,52.42,0x515454)
  m.deck(-2.89,0,84.48,52.54,deck,0x797979)
  for(const s of [-1,1]){
    garageSide(m,m.face(-2.88,s*26.31,s>0?S:N,84.56),11)
    garageSide(m,m.face(s>0?39.44:-45.17,s>0?5.11:-.04,s>0?E:W,s>0?42.36:52.58),s>0?5:6)
  }
  parked(m)
  // Glass lift enclosure on the projecting northeast corner.
  m.solid.box(m.base,42.14,10.46,-21.17,6.29,23.04,10.1,0xcac6ba)
  const end=m.face(45.33,-21.19,E,10.11)
  m.curtain(m.face(45.36,-20.04,E,6.57),.17,18.52,5)
  m.curtain(m.face(43.84,-26.27,N,2.68),2.63,18.45,4)
  m.doors(end,-1.3,.07,.33,2.58)
  m.paving(end,-.74,.12,8.46,7.81)
  m.marker(end,2.51,4.09)
  for(const u of [-3.17,-2.16,.02,1.03]){
    m.fine.box(end,u,.56,2.25,.16,1.22,.16,iron)
    m.fine.box(end,u,1.14,2.25,.18,.11,.19,cream)
  }
  for(const y of [1.15,4.56,7.96,11.36,14.76,18.16,21.56]) {
    m.fine.panel(end,0,y,.047,10.07,.037,0x73746f)
    m.fine.box(end,.06,y,-2.97,.056,.071,6.13,0x777470)
  }
  m.solid.box(m.base,-42.01,17.97,23.54,6.37,3.28,5.85,concrete)
  m.light(m.face(-42,26.51,S,6.4),'door',0,16.99,.09,2.46,2.57)
  m.deck(-42,23.54,6.53,6.08,19.62)
}

export function transit(m:Site) {
  // Open Herrick Drive platform. The wind screens alternate with 2 m gaps.
  const black=0x323537
  m.fine.box(m.base,-1.7,-.043,0,8.42,.2,56.2,0xc9c0af)
  m.solid.box(m.base,-2,4.14,-.04,7.86,.121,56.04,0xe2ded4)
  for(const x of [-5.68,-2.14,1.81]){
    m.solid.box(m.base,x,4.03,-.04,.17,.22,56.15,black)
    for(const z of positions(13,4.52)) {
      if(x< -5&&Math.abs(z)<20)continue
      m.solid.box(m.base,x,1.91,z,.148,4.46,.148,black)
    }
  }
  for(const z of positions(38,1.49))m.solid.box(m.base,-1.99,4.08,z,7.88,.21,.105,iron)
  for(const z of positions(7,3.92,8.34)){
    m.solid.box(m.base,5.76,1.77,z,.141,4.13,.172,iron)
    if(z> -3.21)m.light(m.face(5.8,z-1.96,E,3.92),'curtain',0,.22,.021,3.81,3.41)
  }
  m.solid.box(m.base,3.88,3.96,8.24,4.16,.22,24.85,zinc)
  for(const z of [-18.5,-10.84,-1.72,7.7,16.82,24.68]){
    for(let i=0;i<5;i++) {
      m.fine.box(m.base,-2.92+.129*i,.48,z,.107,.094,3.12,0xab7551)
      m.fine.box(m.base,-2.32,.58+.11*i,z,.072,.082,2.36,0x926444)
    }
    for(const s of [-1,1])m.solid.box(m.base,-2.68,.227,z+s*1.19,.52,.54,.091,metal)
  }
  const side=m.face(-5.8,0,W,56.2)
  m.solid.box(side,0,3.69,.061,7.81,.83,.18,black)
  m.text(side,0,3.31,.16,7.6,.75)
}
