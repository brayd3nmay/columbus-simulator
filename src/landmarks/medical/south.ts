import { aluminum, type Block, shadow, stone } from './geometry'
import { entrance, parkingRow, rooftopPlant } from './features'
import { brick, deck, glass, masonry, panel } from './surfaces'

const warm=0xb86c52

function mcCampbell(b: Block) {
  const {core:m,detail:d}=b
  const site=b.outline('mccampbell')
  if(!site.length)return
  b.levelAt(18,123)
  m.prism(site,b.ground,3.47,w=>w.length>6?glass(Math.ceil(w.length/1.84),1,0x405a63,.62):brick(warm))
  const lower=m.prism(site,3.46,16.23,brick(warm))
  for(const i of [0,2]){
    const wall=m.wall(i?[18.4,162.5]:[-14.7,88.8],i?[-14.5,162.5]:[18.3,88.8])
    wall.face(16.56,20.99,3.43,14.34,.167,glass(10,3,0x4d5e68))
    for(let j=0;j<9;j++)wall.project(6.11+j*2.6,.385,3.4,14.41,.52,stone)
  }
  for(const edge of lower){
    if(edge.length>14&&edge.length<31.5)edge.strip(4.71,14.13,.146,masonry(warm,6,2,.42,.57))
  }
  const front=m.wall([19.73,109],[19.73,139.28])
  front.project(15.08,31.47,3.49,19.77,.26,glass(17,4,0x68747f,.68))
  for(let j=0;j<17;j++)front.project(.9+j*1.79,.375,3.28,19.76,.61,stone,.22)
  for(const u of [-1.61,32]){
    front.project(u,3.2,b.ground,21.72,1.38,panel(0xd9c9ad,2,8))
  }
  entrance(b,front,16.5,'MCCAMPBELL HALL',6,2.23)
  const cap=m.prism(site,16.22,21.71,w=>panel(0xb06155,Math.round(w.length/2.12),8))
  for(const edge of cap){
    if(edge.length>7){
      edge.strip(17.13,19.24,.089,glass(Math.round(edge.length/2.36),1,0x556378))
      edge.strip(20.46,21.79,.08,aluminum)
    }
  }
  m.box(-7.5,104,8.6,144,21.69,22.17,0xb2aea5)
  rooftopPlant(d,-11.46,94,21.68,12,4.3,.89)
}

function atwell(b: Block) {
  const {core:m,detail:d}=b
  b.levelAt(138,104)
  const a=b.outline('atwell')
  if(a.length){
    m.prism(a,b.ground,8.28,w=>w.length>8?masonry(warm,Math.round(w.length/3.5),2,.56,.56):brick(warm))
    const wings=m.box(142.49,69.28,163.05,143.18,8.19,19.75,(_,i)=>i%2?
      masonry(warm,14,3,.42,.53):masonry(warm,5,3,.31,.49))
    for(const w of wings)w.strip(19,19.85,.13,0xd3bba1)
    for(let i=0;i<6;i++){
      const z=77.45+i*7.42
      m.box(162.87,z,165.17,z+5.33,8.21,22,brick(0xa5604d))
      d.box(164.86,z-.09,165.25,z+5.36,20.15,21.75,shadow)
    }
    m.box(144,76,156.14,132.8,19.7,23.62,brick(0xa75842))
    for(let i=0;i<4;i++)rooftopPlant(d,145,80+i*13.6,23.6,7.31,8.42,2.85)
    entrance(b,m.wall([138.42,150],[138.42,76.8]),36,'ATWELL HALL',6.12)
  }
  const ibm=b.outline('behavioral')
  if(ibm.length){
    const walls=m.prism(ibm,b.ground,22.37,brick(0xad6755))
    for(const wall of walls){
      wall.strip(21.47,22.43,.1,stone)
      if(wall.length>17){
        const count=Math.round(wall.length/6.66)
        for(let i=1;i<count;i++)wall.project(wall.length*i/count,.255,1.24,22.52,.39,0x985440)
        wall.strip(.21,2.06,.12,0x3e4952)
      }
    }
    m.box(146.76,165.82,151.05,170,0,27.17,brick(0xb16553))
    m.box(154.96,166.04,158.85,169.5,0,27.19,brick(0xb16553))
    m.box(147.8,175.2,159,199.7,22.33,26.62,0x8d7e70)
    rooftopPlant(d,149,179,26.61,7.11,8.62,.89)
  }
}

function safeAuto(b: Block) {
  const {core:m,detail:d}=b
  const site=b.outline('safeAuto')
  if(!site.length)return
  b.levelAt(213,95)
  m.prism(site,b.ground,3.81,w=>w.length>21?
    masonry(0xaa705b,Math.round(w.length/7),1,.78,.71):brick(0xaa705b))
  const walls=m.prism(site,3.76,27.83,w=>deck(Math.ceil(w.length/8.96),8),0xb0aea7)
  for(const edge of walls){
    if(edge.length<20)continue
    const near=d.wall(edge.a,edge.b)
    const count=Math.round(edge.length/5.7)
    for(let i=0;i<count;i++)
      edge.face((i+.5)*edge.length/count,.3,3.79,28.1,.23,0xf1f0e9)
    for(let i=0;i<17;i++)near.strip(4+i*1.45,4.088+i*1.45,.268,aluminum)
    edge.strip(27.53,27.94,.149,stone)
  }
  m.box(181,112,214,149,27.78,28.29,0xa8a8a5)
  m.box(183,136,188.95,145.24,28.26,30.9,0xcac9c5)
  for(const x of [182,200.1,208.33]){
    parkingRow(d,x,87,27.83,8)
    if(x>190)parkingRow(d,x,112.25,28.29,12)
    parkingRow(d,x,149.46,27.83,10)
  }
  for(const edge of walls)edge.project(edge.length/2,edge.length,27.81,28.84,.057,aluminum,-.172)
}

function rehabilitation(b: Block) {
  const {core:m,detail:d}=b
  b.levelAt(44,185)
  const dodd=b.outline('dodd')
  if(dodd.length){
    m.prism(dodd,b.ground,14.84,w=>w.length>14?
      masonry(0xa49c92,Math.round(w.length/2.56),4,.93,.51):brick(0xa45641))
    const entry=m.box(43.45,184.55,61.87,195.3,b.ground,18.44,brick(0x9f5748))[0]
    entry.label('Dodd Rehabilitation',9.25,15.71,12.12,1.35,.143)
    entry.label('Hospital',12.68,8.54,10.45,1.37,.143)
    entrance(b,entry,10.63,'DODD HALL',9,6.46)
    m.box(35,192.8,87,205.77,14.82,18.52,panel(0xacaaa5,12,4))
    for(let i=0;i<4;i++)rooftopPlant(d,39+i*11.89,194,18.51,9.6,7.43,2.41)
  }
  const davis=b.outline('davis')
  if(davis.length){
    const walls=m.prism(davis,b.ground,7.62,w=>masonry(0xd9cdbc,Math.max(1,Math.round(w.length/2.3)),2,.98,.494))
    for(const wall of walls){
      if(wall.length>14){
        wall.strip(6.79,7.68,.102,0xdad4be)
        for(let j=4;j<wall.length;j+=7.12)wall.project(j,.229,b.ground,7.72,.28,stone)
      }
    }
    m.box(34,215,65,228.23,7.59,13.29,panel(0xbeafa1,13,5))
    rooftopPlant(d,40,216.68,13.2,18.76,8.23,1.21)
  }
}

export function tenthAvenue(block: Block) {
  mcCampbell(block)
  atwell(block)
  safeAuto(block)
  rehabilitation(block)
}
