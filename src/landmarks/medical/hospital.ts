import { aluminum, type Block, type Point, rect, roof, stone, type Wall } from './geometry'
import { arrivalGarden } from './plazas'
import { blockO, bridge, entrance, helipad, identification, parkingRow, rooftopPlant } from './features'
import { brick, deck, glass, glow, jamesGlass, masonry, metalScreen, panel } from './surfaces'

const podium=0xaa5d45
const blue=0x365c76

// Mocha limestone fins stand proud of the glass. Where the public lobby
// opens up, every other pier continues down to the entrance level.
function fins(b: Block,wall: Wall,bays: number,low: number,high: number,foot = low) {
  const pitch=wall.length/bays
  const near=b.detail.wall(wall.a,wall.b)
  for(let i=0;i<bays;i++){
    const u=pitch*(i+.5)
    const y=i%2===0?foot:low
    const finish=panel(0xede0cd,1,Math.round((high-y)/1.12))
    wall.face(u,pitch*.385,y,high,.205,finish)
    // Thin sides on close views and deeper supports under the cantilever.
    for(const side of [-1,1]){
      const x=u+side*pitch*.1925
      const a=near.at(x,side<0?-.03:.205)
      const c=near.at(x,side<0?.205:-.03)
      b.detail.wall(a,c).strip(low,high,0,0xcabfae)
    }
    if(y<low)wall.project(u,pitch*.384,y,low,.198,stone,-2.65)
  }
  for(let y=low; y<high-.5; y+=13.6)
    wall.strip(y,y+.256,.25,0xe9ebdf)
  near.strip(high-.12,high,.26,aluminum)
}

function northWing(b: Block) {
  const {core:m,detail:d}=b
  // The silver wing cantilevers above the service court off Upham Drive.
  const upper=b.outline('university')
  const north: Point[]=[...(upper.length>=10?upper.slice(1,9):
    [[-59,-96],[-42,-119],[-38,-120],[0,-106]] as Point[]), [0,-61],[-65,-61],[-65,-88]]
  m.prism(north,10.2,25.2,w=>panel(0xc5c9d0,Math.round(w.length/2.6),14),roof)
  for(const [x,z] of [[-39,-108],[-10,-97]]){
    m.drum(x,z,3.9,b.ground,10.2,0xaa9d90,16)
    d.drum(x,z,4.15,9.68,10.3,0x857a72,16)
  }
  m.box(-49,-95,-7,-61,b.ground,10.18,brick(0x864c39))
  m.box(-47,-86,-8,-63,25.18,29.9,panel(0x7a858c,12,6))
  m.box(-43,-103,-6,-87,25.17,26.35,0xadacaa)
  for(let i=0;i<4;i++)rooftopPlant(d,-43+i*9,-71,29.89,7,4.2,1.12)

  const footprint: Point[]=[
    [-84.4,-57],[-83.5,-65],[-81.7,-71.5],[-78.7,-78],[-59.5,-103.4],
    [-56,-104.8],[-42,-100],[-40,-91],[-40,-12.3],[-84.4,-12.3],
  ]
  const walls=m.prism(footprint,9.25,106.75,wall=>glass(Math.ceil(wall.length/1.54),22,blue,.74),0xdeddd8)
  for(const [i,n] of [[0,2],[1,2],[2,2],[3,7],[9,10],[7,16]]){
    const wall=walls[i]
    fins(b,wall,n,12.69,106.75,9.23)
    wall.strip(28.38,30.66,.09,0x1b2631)
  }
  walls[5].strip(30,106.72,.09,glass(8,17,0x2a546f))
  m.box(-52,-94,-40.4,-36,106.73,107.8,0xb2b5b8)
  m.box(-54,-37,-40.9,-21,106.74,112.35,panel(0xe8e5dd,8,3))
  m.box(-83,-20,-42,-12,106.69,108.46,0xe3e5e2)
  m.box(-80,-66,-56,-43,106.71,107.05,0xacaeaa)
  helipad(m,-68,-54.5,107.3,10.3,0xe56446)
  for(let i=0;i<4;i++)rooftopPlant(d,-80+i*6,-38,106.72,4.35,6,1.2)
  for(const z of [-81,-45,-19])d.drum(-56,z,.11,106.5,110,0x62686d,6)
}

function southWing(b: Block) {
  const {core:m,detail:d}=b
  const lobby: Point[]=[
    [-83.5,-8],[-47,-8],[-49,28],[-52,37],[-59,49],
    [-73.5,67.5],[-79,67.5],[-83.5,64],
  ]
  m.prism(lobby,b.ground,18.35,w=>glass(Math.round(w.length/1.57),4,0x3a6173,.93))
  // The eastern wall bows above the entry gardens before turning back
  // towards the narrow glass tip at the hospital's south corner.
  const wing: Point[]=[
    [-86.2,-7.4],[-47.5,-7.4],[-47.5,26],[-48.3,32],[-50.2,38],[-53.17,44],
    [-74.7,74.86],[-83.28,69.1],[-85.18,67.52],[-86.2,65.14],
  ]
  const walls=m.prism(wing,18.35,99.95,w=>glass(Math.ceil(w.length/1.52),19,0x4b6b80,.89),0xdfe0df)
  for(const [i,n] of [[1,7],[2,1],[3,1],[4,1],[5,8],[9,15]]){
    const wall=walls[i]
    fins(b,wall,n,18.35,99.96, i===9?9.28:b.ground)
    wall.strip(28.25,30.58,.12,0x1d2932)
  }
  const tip: Point[]=[[-85,58],[-75,65],[-74.7,74.86],[-83.28,69.1],[-85.18,67.52],[-86.5,65.14]]
  const tipWalls=m.prism(tip,b.ground,18.34,w=>glass(Math.max(1,Math.round(w.length/1.4)),4,0x294a60,1.2))
  for(const wall of tipWalls.slice(2)){
    const trim=d.wall(wall.a,wall.b)
    for(let i=0;i<20;i++){
      const y=11.6+i*4.41
      trim.strip(y,y+.184,.217,glow(0xf2edae,.52))
      trim.strip(y-.7,y-.04,.21,0x334553)
    }
  }
  const pent=m.prism(wing,99.95,107.66,w=>glass(Math.max(1,Math.round(w.length/1.32)),2,0x335270,.04),0xdcdcd8)
  identification(pent[9],22,103.75,34,5.1)
  m.box(-80,1,-75,45,107.65,109.1,0xdeddd8)
  for(let i=0;i<5;i++) rooftopPlant(d,-74,3+8.7*i,107.6,7.65,5.8,1.65)
  for(const x of [-83,-78]){
    d.drum(x,65,.082,107.55,110.5,0x6c7275,6)
    d.drum(x,65,.13,110.5,110.74,0xe53c30,6)
  }
}

function crown(b: Block) {
  const {core:m,detail:d}=b
  const spine=m.box(-96,-12.27,-39,-7.46,9.1,112.85,w=>glass(Math.max(2,Math.round(w.length/1.55)),23,0x225963,.53))
  m.box(-55,-27,-40,-10,10,109,panel(0x79858c,8,22))
  m.box(-84,-17,-46,-5,107.2,114,0x547789)
  const sail=m.box(-96.13,-12.33,-39,-9.55,112.8,124.97,
    w=>glass(Math.max(2,Math.round(w.length/1.62)),6,0x1a384b,.13),0x547384)
  // Thirty feet tall, set within the blade of glass seen from the river.
  for(const [i,u] of [[0,7.55],[2,49.58]]){
    blockO(sail[i],u,118.25,9.14,.09)
    const wall=d.wall(sail[i].a,sail[i].b)
    for(let t=1;t<8;t++)wall.face(u+(t-4)*1.54,.066,113.17,124.21,.18,0x345362)
  }
  for(const wall of [spine[0],spine[2]])wall.strip(111.8,112.25,.14,0x344955)
  m.box(-96.24,-12.46,-38.8,-9.45,124.84,125,0x4a6677)
}

function podiumAndCourt(b: Block) {
  const {core:m,detail:d}=b
  const base=m.prism([[-97.26,-95.95],[-58,-95.95],[-58,-8],[-83.45,-8],[-83.45,66.02],[-97.26,66.02]],
    b.ground,9.31,brick(podium),0xcac8c1)
  const west=base[5]
  west.strip(7.9,9.28,.085,stone)
  west.strip(-.45,1.12,.09,0xe3d7c4)
  for(let i=0;i<16;i++){
    const u=5.08+i*10.12
    if(i===7){
      west.face(u,7.9,0,7.94,.13,0x4a3933)
      west.face(u,5.85,0,5.3,.16,glass(5,2,0x31475a,.38))
      continue
    }
    for(let k=-1;k<=1;k++){
      west.face(u+k*2.21,.966,1.35,6.84,.12,0x363434)
      const panel=d.wall(west.a,west.b)
      panel.face(u+k*2.21,.135,1.28,6.83,.18,0x774d40)
    }
    d.wall(west.a,west.b).project(u-4.63,.67,.83,8.63,.345,0x9b533d)
  }
  for(let i=0;i<12;i++)rooftopPlant(d,-94.9,-77+i*11.4,9.31,4,2.7,.68)
  m.box(-58,-94,-39,-7,b.ground,10,brick(0x914b3d))
  m.box(-41,-62,-.08,0,b.ground,15.72,w=>glass(Math.ceil(w.length/1.64),3,0x3d5a68,.83))
  m.box(-41,-63,-.035,-33,15.7,37.5,w=>jamesGlass(Math.ceil(w.length/1.45),5),0xaeb3b4)
  m.box(-41,-29,-.07,-9,15.68,44.56,w=>jamesGlass(Math.ceil(w.length/1.4),7))
  m.box(-42,-34,-11,-17,44.52,47.2,0x707f8b)

  const curve: Point[]=[[-51,-8],[0,-8],[0,0],[-32.8,0],[-34.7,6.9],[-37.8,10.8],
    [-41.6,13.5],[-44,16.5],[-44,33.5],[-44.5,35],[-45.7,35.7],[-51,35.7]]
  const wall=m.prism(curve,13.51,25.38,(edge,i)=>i>1&&i<9&&edge.length>4
    ?masonry(podium,Math.round(edge.length/2.32),2,.50,.54,.66):brick(podium))[2]
  const lobby=m.prism([[-50,-6],[0,-6],[0,.02],[-25,.02],[-32,1.9],[-37,6],[-41,10],
    [-45,15.1],[-47,22],[-47,27],[-50,27]],b.ground,13.5,
    w=>glass(Math.ceil(w.length/1.65),3,blue,.97))
  entrance(b,lobby[2],17,'UNIVERSITY HOSPITAL',8,0)
  wall.label('University Hospital',15,22,24.59,1.01,.22)
  for(const z of [14,23,32])m.box(-46.72,z-1,-45.04,z+1,b.ground,13.57,panel(stone,1,12))
  // Broad porte-cochère linking the two public entrances.
  m.prism([[-41,5.7],[-34,.05],[1,.05],[1,14],[-23.8,14],[-29.7,15.4],[-34,18.5],[-36,24.5],
    [-43.3,24.5],[-43.3,11.1]],6.51,7.06,0xc6cece,0xe0e1da)
  for(const [x,z] of [[-38.3,19.5],[-31.4,10.3],[-20.5,10.3],[-8.5,10.3]]){
    m.drum(x,z,.238,b.ground,6.55,aluminum,8)
    d.drum(x,z,.386,6.09,6.56,0xb4babb,8)
  }
}

function james(b: Block) {
  const {core:m,detail:d}=b
  const shell=b.outline('james')
  if(shell.length===0)return
  m.prism(shell,b.ground,13.48,wall=>glass(Math.ceil(wall.length/1.66),3,0x3e5c6c,.91))
  m.prism(shell,13.48,25.35,w=>w.length>7&&w.length<120?masonry(podium,Math.round(w.length/2.25),2,.53,.64):brick(podium))
  const front=m.wall([129.37,0],[.02,0])
  // Irregular paired windows across the two brick floors over the glazed lobby.
  for(let i=0;i<17;i++){
    const u=(i+.5)*7.6
    for(const [offset,w] of [[-2.3,1.25],[-.48,1.21],[1.9,1.86]]){
      front.face(u+offset,w,15.02,18.68,.224,glass(1,1,0x445f73,.89))
      front.face(u+offset,w,20.25,23.06,.222,glass(1,1,0x4b6680,.78))
    }
  }
  front.label('The James Cancer Hospital and Solove Research Institute',64,80,24.33,1.66,.35)
  front.strip(12.78,13.48,.36,aluminum)
  front.strip(25.05,25.48,.31,0xdad6ca)
  for(let i=0;i<14;i++){
    const x=i*9.69+1.57
    m.box(x-.39,-1.57,x+.39,.67,b.ground,13.48,0xd5d5cc)
  }
  const canopy=m.box(0,.4,125,14.02,6.52,7.05,0x9aa7ae,0xdbe0df)
  for(let i=0;i<11;i++){
    const x=3.5+i*11.82
    m.drum(x,10.25,.2,b.ground,6.52,aluminum,8)
    d.box(x-.15,.4,x+.15,14.15,6.32,6.66,0x929ca4)
    if(i<10){
      d.box(x,.84,x+11.74,13.54,7.031,7.134,panel(0xb7c4c7,5,5),0xb5c3c8)
      d.box(x-.12,.4,x+.12,14.04,7.048,7.24,aluminum)
      d.box(x+5.79,.4,x+5.98,14.03,7.049,7.22,aluminum)
    }
    for(const z of [3,9])d.box(x+1.2,z,x+9,z+.23,6.41,6.55,glow(0xffeac7))
  }
  for(let i=0;i<5;i++)d.box(.16,1.25+2.97*i,124.97,1.38+2.97*i,7.126,7.235,aluminum)
  canopy[2].label('The James',74,13,6.81,.47,.125)
  entrance(b,front,75,'THE JAMES',8.65,0)
  entrance(b,front,17,'EMERGENCY',7.7,0)

  m.box(.05,-63.35,126.8,-37.5,25.34,35.2,
    w=>masonry(0x945449,Math.max(1,Math.round(w.length/3.7)),2,.85,.54),0xbdbab3)
  m.box(126.84,-65.29,143.55,-40.51,25.31,54.42,brick(0xa35a46))
  m.box(1,-62.1,126,-43,35.14,38.55,panel(0xb1bcc3,36,5))
  for(let i=0;i<8;i++)rooftopPlant(d,6+14*i,-57,38.53,10,7,1.04)

  // The two offset patient bars alternate projecting end walls and shallow
  // rooftop setbacks. The central bay carries the original hospital lettering.
  const tower: Point[]=[[0,-38.5],[34,-38.5],[34,-31.8],[60,-31.8],[60,-38.4],
    [100,-38.4],[100,-32.5],[130,-32.5],[130,-.8],[94,-.8],[94,-7.8],
    [68,-7.8],[68,-.75],[31,-.75],[31,-7.8],[0,-7.8]]
  const sides=m.prism(tower,25.35,85.51,(wall,i)=>
    [1,3,5,9,11,13].includes(i)?brick(0xa45442):jamesGlass(Math.ceil(wall.length/1.37),15),0xdbdcd9)
  for(const i of [8,10,12,14,0,2,4,6]){
    const wall=sides[i]
    wall.strip(84.89,85.5,.095,0xbfc9cb)
    if(i!==10&&i!==14)wall.strip(25.43,26,.125,0x354754)
    for(const ratio of [.035,.96]){
      wall.face(wall.length*ratio,1.63,25.61,85.3,.115,glass(1,15,0x345779,.81))
    }
  }
  identification(sides[12],19,82.35,28,4.2)
  m.box(31.17,-28.2,67.3,-11.12,85.45,90.95,panel(0xc4cacc,18,4),0xd9dddc)
  m.box(25.2,-38,33.87,-28.12,85.45,86.4,0xc9c9c2)
  m.box(95.28,-31.2,122,-13,85.45,86.86,0xd1d4d1)
  for(let i=0;i<4;i++)rooftopPlant(d,2.43+i*8.7,-27.4,85.52,6.69,5.3,1.84)
  for(let i=0;i<5;i++)rooftopPlant(d,70+i*10.6,-18,i<3?85.5:86.83,6.61,4.7,1.17)
  for(const x of [0,69.1]){
    m.box(x+.4,-7.68,x+24.33,-.23,25.33,49.4,w=>jamesGlass(Math.round(w.length/1.37),6),0xadb9bc)
  }
}

function garage(b: Block) {
  const {core:m,detail:d}=b
  const foot=b.outline('garage')
  if(!foot.length)return
  b.levelAt(-74,98)
  const lower=m.prism(foot,b.ground,8.43,w=>deck(Math.max(1,Math.ceil(w.length/10.16)),3))
  const upper=m.prism(foot,8.42,20.82,w=>deck(Math.ceil(w.length/10),4),0xa4a4a1)
  for(const edge of upper){
    edge.strip(8.45,24.24,.1,metalScreen(Math.max(1,Math.round(edge.length/1.32)),3))
    m.wall(edge.b,edge.a).strip(20.83,24.24,.028,0x786459)
    edge.strip(23.96,24.27,.141,0x8f7767)
  }
  for(const [i,edge] of lower.entries()){
    if(edge.length<19)continue
    const count=Math.max(1,Math.round(edge.length/10.16))
    const wall=d.wall(edge.a,edge.b)
    for(let j=0;j<=count;j++)
      wall.project(Math.max(.5,Math.min(edge.length-.5,j*edge.length/count)),1.35,b.ground,8.58,.31,brick(podium))
    upper[i].strip(8.43,8.77,.139,0x7a5040)
    const screen=d.wall(edge.a,edge.b)
    for(let j=0;j<count*3;j++)
      screen.project((j+.5)*screen.length/(count*3),.064,8.46,24.25,.187,0x8c6959)
  }
  const front=upper[0]
  front.label('Wexner Medical Center Garage',28,42,15.65,1.71,.28,'#f4e5c8')
  upper[upper.length-1].label('Wexner Medical Center',79,95,15.85,4.9,.28,'#efcba780')
  for(const z of [111,178,237])m.box(-95,z,-86,z+10,20.81,27.65,panel(0xaaa9a5,4,3))
  for(const x of [-82.4,-77.5,-65.4,-60.5,-46.6])parkingRow(d,x,103,20.82,51)
  for(const x of [-86,-52.3]){
    for(const z of [126,170,214]){
      d.drum(x,z,.119,20.82,25.52,0x676868,6)
      d.box(x-.48,z-.22,x+.49,z+.23,25.43,25.68,glow(0xffedc1))
    }
  }
  for(const i of [0,upper.length-1]){
    const edge=lower[i],u=i===0?5.23:edge.length-5.15
    edge.face(u,8.43,-.15,7.71,.13,glass(5,2,0x365561,.49))
  }
  b.levelAt(-78,82)
  const link=bridge(b,rect(-82,58,-74,96.5),7.15,14.28,0x426578)
  if(link)identification(link[3],13.51,10.9,14.88,2.32)
}

export function universityHospital(b: Block) {
  b.levelAt(-16,7)
  podiumAndCourt(b)
  northWing(b)
  southWing(b)
  crown(b)
  james(b)
  arrivalGarden(b)
  garage(b)
}
