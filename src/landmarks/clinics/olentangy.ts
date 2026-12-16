import { aluminum, type Point, shadow, stone, type Wall } from '../medical/geometry'
import { identification, rooftopPlant } from '../medical/features'
import { brick, glass, glow, masonry, panel, paving } from '../medical/surfaces'
import { coping, door, framed, type Parcel, ribs } from './parcel'

const oxide=0xb25e45

function curtain(s:Parcel,edge:Wall,start:number,top:number,lines:number,tint:number) {
  const n=Math.ceil(edge.length/1.69)
  edge.strip(start,top,.13,glass(n,Math.round(lines/5),tint,.44))
  const near=s.near(edge)
  for(let j=0;j<=lines;j++){
    const y=start+j*(top-start)/lines
    near.strip(y-.036,y+.044,.174,j%5===0?0xe2ebee:0xb5cbcf)
  }
  for(let j=0;j<=n;j++)near.face(j*edge.length/n,.037,start,top,.168,0x687c88)
  edge.strip(top-.088,top+.029,.184,aluminum)
}

// Freestanding slats continue the glazing grid past its southern edge.
function screen(s:Parcel,e:Wall) {
  const near=s.near(e)
  for(let i=0;i<19;i++){
    const h=4.51+i*.779
    const w=2.15+i*.115
    near.project(e.length+w*.5,w+.142,h,h+.099,.285,aluminum,.015)
  }
  for(let i=0;i<3;i++){
    const a=e.length+.36+i*.83,b=e.length+.36+i*1.84
    s.detail.face([near.vertex(a,4.49,.21),near.vertex(b,18.63,.21),
      near.vertex(b+.113,18.63,.21),near.vertex(a+.113,4.49,.21)],aluminum)
  }
}

// Real tenants retain their own street door. The restaurant's frontage is
// measured along the curved building's straight central east section.
function bistro(s:Parcel,edge:Wall) {
  const near=s.near(edge)
  const u=10.13
  near.project(u,12.83,-.44,3.87,.147,0x443637)
  framed(near,u,12.65,.23,3.23,glass(9,1,0x587481,1.31),0xa59882,.186)
  door(s,edge,u,3.46,0,0xcebea6,.28)
  for(const sign of [-1,1]){
    for(let k=0;k<3;k++)near.project(u+sign*(2.45+1.51*k),.07,.21,3.31,.327,0x9c8775,.21)
    near.project(u+sign*4.02,4.13,.63,.69,.43,0xb49779,.18)
  }
  near.project(u,12.9,3.05,3.71,1.21,0x862737)
  near.label('Bistroh!',u,3.67,3.413,.619,1.26)
  near.face(u,12.84,3.04,3.099,1.234,glow(0xf8d7a5))
  // The sidewalk drops half a metre at the drive. Sample across the slope
  // so the middle of the apron follows the ground beneath the doorway.
  const finish=paving(0xddd8ce,1.63,.96)
  for(let j=-4;j<4;j++)for(let k=0;k<4;k++){
    const a=u+j*1.63,b=a+1.63,x=k*.96-.14,z=x+.96
    s.pavement.cap([edge.at(a,z),edge.at(b,z),edge.at(b,x),edge.at(a,x)],.119,finish)
  }
}

// https://cancer.osu.edu/locations/stefanie-spielman-comprehensive-breast-center
// The narrow southern wing drops to one and two stories. The angled screen
// and the terracotta clad north block surround a recessed west entrance.
export function spielman(s:Parcel) {
  const {core:m,detail:d,plan:p}=s
  const base=m.prism(p,-1.31,4.48,w=>w.length>6?
    masonry(oxide,Math.round(w.length/3.64),1,.72,.59,.47):brick(oxide))
  const plate=[...p.slice(0,5),p[10],...p.slice(11)]
  const upper=m.prism(plate,4.477,17.52,edge=>panel(0xaf5839,Math.ceil(edge.length/4.18),14),0xe2e0d9)
  for(const [i,edge] of upper.entries()){
    if(i===2||i===4||i===5)continue
    if(edge.length>9){
      const n=Math.round(edge.length/4.26)
      for(let j=0;j<n;j++){
        const u=(j+.5)*edge.length/n
        if(j%4===2)continue
        for(let k=0;k<3;k++){
          const y=5.59+3.98*k
          framed(s.near(edge),u,j%4===1?1.05:2.61,y,y+1.85,glass(2,1,0x557a92),0xbf9577,.13,.074)
        }
      }
    }
    coping(s.near(edge),17.57,0x8d5647)
  }
  const glassFront=upper[2]
  curtain(s,glassFront,4.48,17.6,15,0x739fbb)
  curtain(s,upper[5],4.51,17.53,15,0x648fae)
  for(let j=0;j<4;j++){
    const y=5.25+4.12*j
    glassFront.strip(y,y+.37,.155,glass(21,1,0xaccadc,.29))
  }
  screen(s,glassFront)
  identification(glassFront,31.8,15.91,15.42,1.53,.372)
  glassFront.label('The James',32.72,7.59,17.22,.762,.426)
  glassFront.label('Stefanie Spielman',7.91,8.88,16.11,.814,.432)
  glassFront.label('Comprehensive Breast Center',7.91,13.47,15.26,.81,.432)
  for(let j=0;j<5;j++){
    const u=17.39+j*5.84
    const [x,z]=glassFront.at(u,.215)
    d.drum(x,z,.24,-.36,4.62,0xd8d3c7)
  }
  const north=upper[0]
  north.label('1145',6.04,4.61,16.11,1.42,.259)
  north.face(23.31,13.86,4.51,16.74,.23,glass(8,3,0x45748e,.63))
  upper[4].label('1145',13.1,3.87,16.27,1.23,.19)
  const low:Point[]=[p[10],p[4],p[5],p[6],p[7],p[8],p[9]]
  const wing=m.prism(low,4.46,5.06,brick(oxide),0xdadbd4)
  const wingWest=m.prism([p[10],[2.15,15.83],[2.05,28.1],[-11.8,28.21],p[7],p[8],p[9]],
    5.042,9.13,wall=>wall.length>8?masonry(oxide,3,1,.68,.53):brick(oxide))
  const projection=wingWest[4]
  door(s,base[10],4.54,4.4)
  base[10].project(4.43,8.51,3.36,3.82,5.16,shadow)
  projection.strip(8.61,9.24,.146,0x945036)
  for(const wall of [wing[1],wing[3]]){
    wall.project(wall.length*.5,wall.length,5.035,8.92,.052,brick(oxide),-.39)
    coping(s.near(wall),9,stone)
  }
  s.near(wing[1]).face(19.3,31.64,5.46,8.58,.19,glass(18,1,0x507588,.21))
  for(const [x,z,h] of [[-13.46,-43.61,16.73],[-10.14,-21.47,23.55]]){
    m.box(x,z,x+9.03,z+h,17.49,20.87,e=>panel(0xb6bec0,Math.round(e.length/1.72),3),0xd6d8d1)
    rooftopPlant(d,x+1.58,z+2.21,20.87,5.93,4.14,.76)
  }
  bistro(s,base[2])
}

// The shallow bow of the Eye and Ear Institute follows the OSM break
// points along Olentangy River Road, above a narrow colonnade.
export function havener(s:Parcel) {
  const {core:m,detail:d,plan:p}=s
  const base=m.prism(p,-1.27,4.26,w=>w.length>5?
    glass(Math.ceil(w.length/1.61),1,0x4a6c72,.86):brick(oxide))
  const walls=m.prism(p,4.24,21.54,(w,i)=>[5,9,16,20].includes(i)?
    masonry(oxide,Math.ceil(w.length/3.54),4,.6,.53):brick(oxide),0xd9dbd8)
  let column=1.53
  for(const i of [6,7,8]){
    const w=walls[i],b=base[i]
    curtain(s,w,4.14,21.59,18,0x699dc0)
    while(column<w.length){
      const [x,z]=w.at(column,.16)
      d.drum(x,z,.39,-.32,4.21,stone)
      column+=8.72
    }
    column-=w.length
    b.strip(-.24,.63,.127,0xae8574)
    for(let j=0;j<4;j++)b.strip(1.25+j*.81,1.31+j*.81,.14,aluminum)
  }
  for(const i of [0,1,2,3,4,12,13,18])curtain(s,walls[i],4.36,21.52,17,0x53819b)
  const east=walls[8]
  identification(east,25.78,19.12,17.39,2.19,.276)
  walls[6].label('Eye and Ear Institute',9.44,13.71,19.16,1.38,.288)
  for(const i of [6,8]){
    const wall=s.near(walls[i]),u=i===8?25.04:9.42
    for(let j=-3;j<=3;j++)wall.project(u+j*1.89,.081,18.58,21.83,.23,shadow,.164)
  }
  const left=m.wall(p[21],p[0]), right=m.wall(p[15],p[16])
  for(const wall of [left,right]){
    wall.strip(4.36,20.92,.13,glass(7,4,0x61859e,.63))
    ribs(s.near(wall),4.38,21.06,4,aluminum,.2)
  }
  const rear=base[18]
  door(s,rear,4.87,5.18)
  rear.project(4.8,9.72,3.23,3.81,3.51,0xbcb4a9)
  rear.label('Eye and Ear Institute',4.85,6.4,3.55,.494,3.59,'#202f39')
  m.box(-10.38,-17.22,10.16,30.84,21.5,22.69,w=>panel(0xcbcac3,Math.ceil(w.length/2.71),1))
  for(const z of [-14.72,-4.62,7.63,18.28])rooftopPlant(d,-6.13,z,22.69,11.62,6.44,1.89)
}

// Medical Offices 2 on the Mount Carmel West site.
export function franklinton(s:Parcel){
  const {core:m,detail:d}=s
  const walls=m.prism(s.plan,-1.21,19.27,0xe2d9ca,0x62605b)
  for(const [i,edge] of walls.entries()){
    const near=s.near(edge)
    edge.strip(-.36,2.72,.077,0xafa69b)
    const n=i%2===0?7:6
    for(let j=0;j<n;j++){
      const u=(j+.5)*edge.length/n
      framed(edge,u,2.32,.11,18.36,glass(2,5,0x30404a,.45),0x665d51,.126,.083)
      for(let k=0;k<5;k++)near.face(u,2.32,2.71+k*3.47,2.83+k*3.47,.182,0x81796c)
    }
    edge.strip(18.27,19.29,.159,panel(stone,n*3,1))
    coping(near,19.38,stone)
  }
  const front=walls[1],u=1.44
  front.label('Medical',u,2.12,15.08,.558,.192,'#453f3b')
  front.label('Offices',u,2.12,14.51,.557,.192,'#453f3b')
  const disc=Array.from({length:22},(_,i)=>front.vertex(u+Math.sin(i*Math.PI/11)*.83,13.18+Math.cos(i*Math.PI/11)*.83,.211))
  m.face(disc,0x75a58c)
  front.label('2',u,.87,13.13,.953,.258)
  front.label('777 West State',u,2.24,12.02,.33,.242,'#393536')
  door(s,front,19.69,4.89)
  front.project(19.7,6.38,2.84,3.82,2.29,0x604f46)
  s.pad(-6.45,16.14,1.72,21.68)
  m.box(-4.62,-4.28,5.56,6.53,19.2,23.5,panel(0xaba49e,7,3),0x6e6a65)
  rooftopPlant(d,-4.13,2.17,23.5,6.2,2.27,1.02)
}
