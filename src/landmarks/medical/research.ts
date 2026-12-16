import { aluminum, type Block, type Point, rect, shadow, stone } from './geometry'
import { bridge, entrance, parkingRow, rooftopPlant } from './features'
import { brick, deck, dichroic, glass, masonry, panel } from './surfaces'

const clay=0xac5943
const clinker=0x9e5d4d
const cream=0xe2dbcd

function chiller(block: Block) {
  const {core:m,detail:d}=block
  const footprint=block.outline('chiller')
  if(!footprint.length)return
  block.levelAt(-164,-7)
  const faces=m.prism(footprint,block.ground,38.62,wall=>panel(0xf0eee8,Math.round(wall.length/2.12),4),0xbcbcb5)
  // The freestanding plant has a precast shell and projecting dichroic
  // glass fins. Cluster the fins around the stairs and individual slots.
  for(const [side,wall] of faces.entries()){
    const n=wall.length>30?36:16
    const pitch=wall.length/n
    const trim=d.wall(wall.a,wall.b)
    for(let row=0;row<4;row++){
      for(let i=0;i<n;i++){
        const k=(i*53+row*37+side*23+i*i*3)%41
        if(k>(row===3?28:13))continue
        const u=(i+.5)*pitch
        const lo=.32+9.5*row+(k%5)*.46
        const hi=(row+1)*9.55-(k%4)*.52
        const w=(.22+(k%4)*.119)*pitch
        wall.face(u,w,lo,hi,.105,row===3?shadow:glass(1,2,0x27495a,.26))
        if((k+i)%5===0||((row===1||row===2)&&k<7)){
          wall.project(u+.35,.084,lo-.09,hi+.08,1.21,dichroic)
          trim.face(u+.35,.139,lo,hi,1.25,aluminum)
        }
      }
    }
    if(wall.length>30){
      const u=wall.length*(side===2?.4:.63)
      wall.face(u,10.62,10.27,22.44,.145,glass(6,5,0x294754,.26))
      wall.face(wall.length*.3,6.82,-.11,6.37,.145,glass(4,3,0x324449,.31))
    }
    trim.strip(38.57,38.8,.056,0xe4e3dc)
  }
  // The rooftop fan array is deliberately visible from the hospital.
  for(let i=0;i<6;i++){
    const [x,z]=faces[0].at(5.52+i*9.27,-5.86)
    m.drum(x,z,3.54,38.58,40.54,0xc4c6c1,14)
    d.drum(x,z,3.03,40.55,40.61,shadow,14)
    if(i>=3){
      m.drum(x-11,z-.55,3.54,38.58,40.54,0xc4c6c1,14)
      d.drum(x-11,z-.55,3.03,40.55,40.61,shadow,14)
    }
  }
}

function laboratories(block: Block) {
  const {core:m,detail:d}=block
  block.levelAt(-125,30)
  const parks=block.outline('parks')
  if(parks.length){
    const podium=m.prism(parks,block.ground,8.4,w=>w.length>11?
      masonry(clay,Math.round(w.length/2.64),1,.51,.42):brick(clay))
    for(const wall of podium)wall.strip(7.97,8.43,.14,stone)
    const upper=m.prism([[-140.4,-48.5],[-119.7,-47.1],[-123.8,20.4],[-144,19.11]],
      8.39,20.23,(wall,index)=>index%2===1?
        masonry(cream,Math.round(wall.length/2.73),3,.89,.68):brick(clay))
    upper[2].face(5.76,3.44,8.4,19.82,.092,glass(2,3,0x263646))
    m.box(-140,-39,-124,15.3,20.22,25.62,panel(0xd5cfc3,8,3))
    m.box(-136.86,-10,-125.81,15,25.59,30.85,panel(0xded8d3,4,3))
    rooftopPlant(d,-139,-36,25.59,12,6.3,2.26)
  }
  const riffe=block.outline('riffe')
  if(riffe.length){
    m.prism(riffe,block.ground,11.13,w=>w.length>13?
      glass(Math.floor(w.length/2.42),2,0x39606a,.54):brick(clinker))
    const tower=m.box(-106.85,-40.67,-75.32,-11.27,11.1,40.31,
      (wall,i)=>i===0?masonry(cream,Math.round(wall.length/2.49),7,.94,.7):
        masonry(clinker,Math.round(wall.length/3.56),7,.5,.59))
    tower[0].strip(39.96,40.35,.15,stone)
    m.box(-102.3,-33.5,-76.7,-13.6,40.3,48.1,brick(clinker))
    m.box(-91.4,-28.3,-78,-16.8,48.03,49.73,0xbbb6ae)
    rooftopPlant(d,-101,-31,48.08,7.8,14.8,1.89)
  }
  const bio=block.outline('bioscience')
  if(bio.length){
    const walls=m.prism(bio,block.ground,46.81,(wall,i)=>i%2===0?
      masonry(0xcbc8bc,Math.round(wall.length/2.45),11,.81,.68):brick(0xaf664d))
    for(const i of [0,2]){
      const wall=walls[i]
      for(let n=0;n<23;n++)wall.project((n+.5)*wall.length/23,.139,4.19,46.95,.153,cream)
      wall.strip(45.68,46.78,.15,0x928e87)
    }
    m.box(-74,14,-49,19.33,46.77,49.32,0xb7ac9e)
    rooftopPlant(d,-64,-29,46.8,13.14,6.6,2.39)
    rooftopPlant(d,-70,3,46.8,15.33,5.73,2.91)
  }
}

function biomedical(b: Block) {
  const {core:m,detail:d}=b
  b.levelAt(-8,38)
  // Broad silver glazed faces meet a much narrower red masonry end wall
  // on 12th Avenue. The high mechanical level is screened behind the crown.
  const tower=b.outline('biomedical')
  if(tower.length){
    const walls=m.prism(tower,b.ground,58.42,(_,i)=>i%2===0?
      glass(38,12,0x668189,.64):brick(0xa85041))
    for(const i of [0,2]){
      const wall=walls[i]
      for(let j=0;j<12;j++){
        const y=j*4.63+1.45
        wall.strip(y,y+.91,.168,0xcbccca)
        wall.strip(y+.89,y+1.07,.194,0xf3f1eb)
      }
      wall.strip(55.94,58.46,.164,aluminum)
      wall.face(2.28,4.74,.07,58.47,.21,brick(0xa54f42))
      for(let j=2;j<37;j++)
        d.wall(wall.a,wall.b).face(j*wall.length/38,.11,1.07,56,.213,0xd9ded8)
    }
    for(const i of [1,3]){
      const wall=walls[i]
      wall.face(15.73,27.87,2.48,49.61,.14,masonry(0xaa5341,5,10,.77,.66))
      for(let j=0;j<6;j++)wall.project(1.92+j*5.58,.324,1.33,58.46,.24,brick(0x934532))
      for(let j=1;j<11;j++)wall.strip(j*4.71+1.28,j*4.71+1.55,.264,0x82412f)
    }
    entrance(b,walls[1],22.41,'BIOMEDICAL RESEARCH TOWER',9)
    m.box(-16.8,-8,-4,17.23,58.38,63.29,panel(0xd2d2ce,6,4))
    for(let i=0;i<3;i++)rooftopPlant(d,-14,-6+i*7,63.23,7.46,4.83,1.76)
    for(let i=0;i<5;i++)rooftopPlant(d,.24,-32+i*12,58.33,7.27,5.7,2.31)
    for(let i=0;i<8;i++){
      const z=-31+i*9.31
      m.drum(14,z,.72,58.37,64.8,0xc7caca,8)
      d.drum(14,z,.78,64.58,64.95,0x727f83,8)
    }
  }
  const tz=b.outline('tzagournis')
  if(tz.length){
    const walls=m.prism(tz,b.ground,28.44,w=>w.length>17?
      glass(Math.round(w.length/1.56),7,0x426476,.66):brick(clay))
    for(const edge of walls){
      if(edge.length>17){
        edge.face(2.47,4.93,0,28.5,.143,brick(clay))
        edge.face(edge.length-2.47,4.93,0,28.5,.143,brick(clay))
      }
      edge.strip(4.54,4.92,.174,stone)
      edge.strip(27.74,28.43,.15,stone)
    }
    m.box(40,-1,62.79,38.99,28.37,33.1,panel(0xd5d3ce,11,4))
    m.box(50.43,7,58,24,33.04,36.26,0xb8b6b0)
    rooftopPlant(d,51.26,7.64,36.22,4.96,8.49,1.45)
    for(const [x,z] of [[44,27],[46,30],[58,-1]])m.drum(x,z,.47,32.91,38.24,0xe1e2db,9)
  }
  const wiseman=b.outline('wiseman')
  if(wiseman.length){
    m.prism(wiseman,b.ground,8.28,w=>w.length>6?glass(Math.round(w.length/2.14),2):brick(0x9c523f))
    const east=m.box(80,-33.81,115.82,39.01,5.12,18.69,
      w=>panel(0x615956,Math.ceil(w.length/3.14),5))
    for(const e of east)e.strip(8.87,9.83,.12,0x31393d)
    m.box(71.28,20.19,101.24,37.65,8.11,23.45,panel(0x69716d,9,5))
    m.box(71.15,31.32,116.8,39.48,8.14,18.81,panel(0x524f4c,14,4))
    for(let i=0;i<5;i++)rooftopPlant(d,83,-26+i*11,18.68,21.55,8,1.87)
  }
}

function twelfth(b: Block) {
  const {core:m,detail:d}=b
  b.levelAt(163,40)
  const garage=b.outline('twelfthGarage')
  if(garage.length){
    const walls=m.prism(garage,b.ground,22.28,w=>deck(Math.ceil(w.length/12.67),6))
    for(const wall of walls){
      if(wall.length>17)wall.strip(20.59,26.55,.1,brick(0x955040))
    }
    m.box(138.16,-22.38,194.56,32.34,22.27,26.37,
      (w,i)=>i===2?deck(Math.floor(w.length/10),1):brick(clay))
    m.box(164.82,36.86,173.77,46.79,b.ground,27.43,brick(clay))
    const stair=m.box(181,-23,201.5,-13.1,22.19,30.9,brick(clinker))
    stair[0].strip(24.62,28.6,.071,glass(8,2))
    m.wall([173.79,46.92],[164.8,46.92]).label('12th Ave Garage',4.56,8,5.2,.69,.23)
    for(const x of [140,154,159,174])parkingRow(d,x,-20,26.37,17)
    for(const edge of walls)if(edge.length>24)edge.project(edge.length/2,edge.length,26.41,27.28,.06,0xb27b62,-.18)
  }
  b.levelAt(169,55)
  bridge(b,rect(167.37,46.75,171.22,61.83),5,9.4)
  const entrance=rect(167.11,61.26,174.96,68.31)
  m.prism(entrance,b.ground,11.56,brick(clinker))
  for(let i=0;i<4;i++){
    const [x,z]=entrance[i],[X,Z]=entrance[(i+1)%4]
    m.face([[x,11.55,z],[171.03,13.95,64.79],[X,11.55,Z]],0x757577)
  }
}

function institutes(b: Block) {
  const {core:m,detail:d}=b
  b.levelAt(-4,68)
  const footprint=b.outline('davisInstitute')
  if(footprint.length){
    m.prism(footprint,b.ground,9.31,w=>masonry(clay,Math.max(1,Math.round(w.length/3.86)),2,.51,.54))
    const walls=m.box(-18.5,68,15.14,115.52,9.18,28.01,
      w=>masonry(clay,Math.round(w.length/4.24),5,.69,.64))
    for(const w of walls){
      for(const y of [9.23,13.26,17.18,21.23,24.96,27.7])w.strip(y,y+.287,.119,stone)
      for(const u of [1.78,w.length-1.78])w.project(u,.47,9.18,28.07,.25,0xa26049)
    }
    m.box(-9,65.8,-1.81,68.52,b.ground,33.68,brick(clay))
    m.box(-12.84,68,14.82,115.33,27.92,33.36,panel(0x817977,11,5))
    m.box(-11,68.08,10.8,72.78,27.92,33.52,brick(clay))
    for(let i=0;i<4;i++)rooftopPlant(d,-8,70+i*9.7,33.35,7.16,5.31,2.8)
    const entry=m.wall([-18.6,68],[15.1,68])
    entrance(b,entry,26.4,'DAVIS HEART AND LUNG',6,2.43)
  }
  const harding=b.outline('harding')
  if(harding.length){
    m.prism(harding,b.ground,8.44,w=>w.length>6?glass(Math.round(w.length/2.3),2):brick(clinker))
    const tower:Point[]=[[-92,77],[-80,77],[-77,63],[-67,60.41],[-63,66.4],[-60,72.5],
      [-53.33,62],[-46,61],[-43,69.8],[-40.4,79.5],[-45.1,101.1],[-76.3,95.4],[-91,91]]
    m.prism(tower,8.39,19.85,(w,i)=>i%2?
      masonry(clay,Math.round(w.length/3.1),3,.77,.55):brick(clay))
    const central=m.box(-79.67,78,-47.49,99.4,8.4,25.86,w=>masonry(cream,Math.ceil(w.length/2.61),4,.94,.69))
    for(const edge of central)for(const u of [1,edge.length-1])edge.project(u,1.45,8.35,25.92,.28,brick(clay))
  }
  b.levelAt(4,53)
  bridge(b,b.outline('biomedicalLink'),5.2,10.3)
  b.levelAt(-13,130)
  bridge(b,b.outline('instituteLink'),7.8,14.6)
}

export function researchBuildings(b: Block) {
  chiller(b)
  laboratories(b)
  biomedical(b)
  twelfth(b)
  institutes(b)
}
