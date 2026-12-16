import { random } from '../../data'
import { aluminum, type Point, rect, shadow, type Wall } from '../medical/geometry'
import { parkingRow } from '../medical/features'
import { brick, deck, glass, glow, panel } from '../medical/surfaces'
import { coping, door, framed, type Parcel, ribs } from './parcel'

const concrete=0xcac6bd, asphalt=0x9a9991
const russet=0xa95c43

// Deep, shadowed entrance bays and bright transverse lamps. Each opening
// lines up with its service lane, with the OSM garage boundary kept solid.
function portal(s:Parcel,edge:Wall,u:number,y:number,w=7.6,double=false) {
  const near=s.near(edge)
  edge.face(u,w+.3,y-1.3,y+3.27,.248,0x14191e)
  near.project(u,w+.93,y+3.24,y+3.49,.68,concrete)
  near.face(u,w-.2,y+2.38,y+3.08,.29,0x333940)
  near.face(u,w-.46,y-.04,y+.58,.31,0x525353)
  const lanes=double?2:1
  for(let i=0;i<lanes;i++){
    const center=u+((i+.5)/lanes-.5)*w
    near.face(center,w/lanes-.52,y+2.54,y+2.72,.35,shadow)
    near.face(center,w/lanes-1.22,y+2.61,y+2.724,.39,glow(0xf2d8a1,.55))
    near.face(center,w/lanes-.29,y+3.17,y+3.22,.4,0xf8c94c)
    near.face(center,.49,y+2.91,y+3.11,.417,glow(i?0xe63d2a:0x6de294))
  }
  for(let i=0;i<=lanes;i++){
    const x=u+(i/lanes-.5)*w
    near.project(x,.33,y-1.1,y+3.34,.41,concrete)
    near.project(x,.58,y-.32,y+.19,1.04,0x959692)
    near.project(x,.147,y+.18,y+1.09,.94,0xedbe3a,.77)
  }
}

function railing(edge:Wall,height:number) {
  const n=Math.max(1,Math.round(edge.length/4.1))
  edge.project(edge.length/2,edge.length,height-.12,height+.29,.084,concrete,-.27)
  edge.project(edge.length/2,edge.length,height+.95,height+1.027,.049,shadow,-.034)
  edge.strip(height+.59,height+.64,.022,shadow)
  for(let i=0;i<n;i++)edge.project(edge.length*i/n,.08,height+.24,height+1.03,.086,shadow,-.035)
}

// Fins and perforated aluminum screens across the Ninth Avenue frontage.
// https://maps.osu.edu/components/building_photos/building-image-875.jpg
function metalScrim(s:Parcel,edge:Wall) {
  const n=Math.round(edge.length/1.37),w=edge.length/n
  const near=s.near(edge),rng=random(975)
  const palette=[0x6b747c,0x788392,0x505b68,0x949eaa,0x64717f,0x888e9b]
  for(let j=0;j<n;j++){
    const u=(j+.5)*w
    const tint=palette[Math.floor(rng()*palette.length)]
    edge.face(u,w-.049,3.52,17.62,.223,panel(tint,6,4))
    for(let row=0;row<4;row++){
      if(rng()<.61)continue
      const y=3.52+row*3.524
      near.face(u,w-.084,y+.05,y+3.42,.266,panel(palette[Math.floor(rng()*palette.length)],6,1))
    }
    near.project(u-w*.5,.057,3.48,17.72,.36,0x8b979e,.18)
  }
  near.project(edge.length/2,edge.length,17.76,17.95,.49,aluminum,-.28)
  near.project(edge.length/2,edge.length,18.25,18.39,.45,aluminum,-.16)
  ribs(near,17.49,18.35,Math.ceil(edge.length/3.73),aluminum,.39)
}

export function ninthEast(s:Parcel) {
  const {core:m,detail:d}=s
  const walls=m.prism(s.plan,-2,16.44,(edge)=>deck(Math.max(1,Math.round(edge.length/8.9)),5),asphalt)
  for(const i of [3,4,9,10,11]){
    const wall=walls[i]
    if(i===4||i===3)metalScrim(s,wall)
    else{
      railing(s.near(wall),16.44)
      if(i===9)metalScrim(s,m.wall(wall.a,wall.at(7.25)))
    }
  }
  const north=walls[4]
  north.strip(-.8,3.49,.12,panel(concrete,21,1))
  portal(s,north,72.44,.08,8.46,true)
  north.label('PARKING',72.13,9.82,4.48,1.68,.51,'#f5f4f0')
  portal(s,walls[1],5.95,-.1,9.19,true)
  portal(s,walls[9],32.94,.13,7.1)
  for(const [id,x0,z0,x1,z1] of [
    ['a739202734',42.28,-25.68,47.39,-15.64],
    ['a739202730',-44.45,-22.04,-34.64,-17.17],
  ] as const) {
    const p=s.part(id)
    if(!p.length)continue
    const tower=m.prism(p,-1.5,20.82,edge=>glass(Math.ceil(edge.length/1.87),6,0x69879a,.88))
    const front=tower[id==='a739202734'?2:0]
    for(const edge of tower){
      if(edge.length<3)continue
      const near=s.near(edge)
      for(let j=0;j<6;j++){
        const y=3.28+j*3.24
        near.project(edge.length/2,edge.length+.066,y,y+(j===0?.45:.166),.123,aluminum)
      }
      ribs(near,.1,20.85,Math.ceil(edge.length/3.55),0xc3ccd1)
      near.strip(.08,.61,.17,concrete)
    }
    door(s,front,front.length*.5,2.53,.095)
    m.box(x0-.34,z0-.32,x1+.33,z1+.29,20.79,21.08,aluminum)
    for(let i=0;i<5;i++)
      d.box(x0+.08,z0+.31+i*(z1-z0-.62)/4,x1-.1,z0+.423+i*(z1-z0-.62)/4,20.89,21.84,aluminum)
    d.box(x1-.17,z0-.13,x1+.04,z1+.14,21.81,21.95,aluminum)
  }
  // Raised centre island and the longitudinal ramp down to the lower slab.
  m.box(-13.4,-7.2,17.93,9.19,16.41,17.95,concrete,asphalt)
  d.box(-16.47,-7.5,-12.63,9.38,16.4,18.84,concrete,shadow)
  d.box(8.66,9.3,9.37,26.21,16.43,19.16,concrete)
  for(const x of [-32,-15,1.1,17.4,32.4]){
    parkingRow(d,x,-25.44,16.44,5)
    if(x< -20||x>20)parkingRow(d,x,-8.45,16.44,11)
  }
  for(const x of [-11,9.65])parkingRow(d,x,-6.89,17.95,5)
  s.pad(42.6,-29.8,49.23,-25.59)
}

// The two halves of the West garage are staggered by half a floor.
export function ninthWest(s:Parcel) {
  const {core:m,detail:d}=s
  const left=s.plan,deckSplit=-7.31
  const west:Point[]=[left[0],left[1],[deckSplit,28.69],left[13],left[14],left[15],left[16],left[17]]
  const east:Point[]=[...left.slice(1,14)]
  for(const [outline,y] of [[west,15.82],[east,17.42]] as const){
    const walls=m.prism(outline,-1.9,y,(edge)=>deck(Math.max(1,Math.round(edge.length/10.29)),5),asphalt)
    for(const wall of walls) {
      if(wall.length<18||Math.abs(wall.dz)>.94&&Math.abs(wall.a[0])<8)continue
      const near=s.near(wall)
      for(let i=0;i<=5;i++){
        const level=y-(5-i)*3.21
        near.project(wall.length/2,wall.length,level-.23,level+.72,.19,concrete,-.17)
      }
      ribs(near,-1.4,y+.76,Math.round(wall.length/10.2),0xb5b3ac,.227,.36)
    }
    if(y<16){
      portal(s,walls[0],9.23,.13,7.5)
      portal(s,walls[7],36.24,-.14,7.69)
    }else{
      portal(s,walls[3],23.1,.35,7.17)
      portal(s,walls[7],9.84,.02,7.24)
    }
  }
  for(const [id,height] of [['a739202722',20.98],['a739202726',21.49]] as const){
    const p=s.part(id)
    if(!p.length)continue
    const tower=m.prism(p,-1.68,height,brick(0xbb846d))
    for(const edge of tower){
      if(edge.length<3)continue
      if(id==='a739202726'||edge.length>5)framed(edge,edge.length*.5,Math.max(1,edge.length-1.86),.38,height-1.52,glass(3,6,0x365364,.54))
      coping(s.near(edge),height,0x665456)
    }
    if(id==='a739202722'){
      const lift=m.box(-5.23,-43.42,1.72,-39.58,20.91,23.48,brick(0xb87c64))
      for(const edge of lift)coping(s.near(edge),23.48,0x625151)
      door(s,tower[2],3.4,3.21,.87,0x554f4b)
      s.pad(-5.28,-45.2,1.84,-43.28)
    }else door(s,tower[2],5.47,3.87,-.09)
  }
  const annex=s.part('a740540262')
  if(annex.length){
    const wing=m.prism(annex,-1.75,4.44,brick(0xa16951))
    wing[0].strip(1.34,3.83,.09,glass(10,1,0x476271,.69))
    door(s,wing[0],4.21,3.42,.96)
    coping(s.near(wing[0]),4.43)
  }
  for(const x of [-39.15,-26.96,-21.52,-6.74,9.69,15.04,31.34])
    parkingRow(d,x,x===-6.74?-32:-34.13,x< -7?15.82:17.42,x===-6.74?20:24)
  d.box(-9.13,-14.94,1.17,-8.29,15.77,18.64,0xbebbb6,0x757571)
}

// https://fdc.osu.edu/old-cannon-garage
// The exposed slabs sit at 20.5 m. The large 29.7 m headhouse accounts
// for the much higher roof return on the Old Cannon Drive corner.
export function oldCannon(s:Parcel) {
  const {core:m,detail:d}=s
  const slab=20.52
  const walls=m.prism(s.plan,-1.5,17.46,0x252830,0x636365)
  for(const [i,wall] of walls.entries()){
    const near=s.near(wall)
    wall.strip(-1.5,slab,.031,0x252830)
    const count=i===5?8:i===0||i===2?4:i===1?1:9
    const w=wall.length/count
    for(let k=0;k<=6;k++){
      const y=slab-(6-k)*3.34
      const top=k===6?y+.21:y+.83
      wall.strip(y-.49,top,.115,k<3?brick(russet):concrete)
      if(k!==6)near.strip(top-.11,top,.15,k<3?0xbb927c:0xe2dfd6)
    }
    for(let j=0;j<=count;j++){
      const u=j*w
      wall.project(u,1.31,-1.5,7.64,.216,brick(russet))
      wall.project(u,.93,7.64,slab+.12,.207,concrete)
      if(j===count)continue
      for(let k=0;k<6;k++){
        const y=slab-(6-k)*3.34
        near.face(u+w/2,w*.49,y+2.23,y+2.32,.074,glow(0x96856b,1.14))
      }
    }
    railing(near,slab)
  }
  // The ramp well is open at the upper deck. Adjacent flights slope towards
  // opposite ends and meet at the southern turning lane.
  const pad=(x:number,z:number,u:number,v:number)=>m.cap(rect(x,z,u,v),slab,asphalt)
  pad(-37.26,-31.94,-19.06,37.28)
  pad(18.97,-37.24,37.25,37.28)
  pad(-19.06,-31.94,.51,-13.43)
  pad(.51,-37.26,18.97,-13.43)
  pad(-19.06,29.49,18.97,37.28)
  for(const [x,a,b] of [[-19.06,17.58,19.07],[0,20.52,19.07]]){
    const end=x<0?0:18.97
    m.face([[x,a,-13.43],[x,b,29.49],[end,b,29.49],[end,a,-13.43]],0x9f9d97)
    for(const p of [x+.25,end-.25])
      d.face([[p,a+.05,-13.43],[p,b+.05,29.49],[p+.132,b+.05,29.49],[p+.132,a+.05,-13.43]],0xe4ddbb)
  }
  for(const x of [-19.06,0,18.97])m.box(x-.19,-13.65,x+.19,29.59,17.33,21.17,concrete)
  m.box(-19.05,29.49,18.99,29.68,17.41,20.52,concrete)
  m.box(-19.08,-13.58,.02,-13.42,17.4,20.55,concrete)
  const main=m.box(-37.88,-32.29,-26.3,-20.35,-1.6,23.63,brick(russet))
  const crown=m.box(-37.16,-31.61,-26.92,-20.93,23.6,29.61,
    edge=>panel(0x555c61,Math.round(edge.length/.37),1),0x90908e)
  for(const w of crown)coping(s.near(w),29.61,0x747b7e)
  framed(main[3],4.18,3.78,.55,21.9,glass(3,7,0x364d5d,.47))
  framed(main[0],7.89,2.17,.5,21.43,glass(2,7))
  const glassBay=m.box(-38.69,-33.08,-33.19,-28.69,-1.2,22.32,w=>glass(Math.ceil(w.length/1.41),7,0x62868d,.54))
  for(const i of [0,3]){
    const front=glassBay[i]
    for(let j=1;j<7;j++)front.strip(j*3.22-.11,j*3.22+.12,.12,shadow)
    ribs(s.near(front),.36,22.29,4,shadow)
  }
  door(s,glassBay[3],2.25,3.3)
  glassBay[3].project(2.19,4.65,3.01,3.33,2.31,shadow)
  glassBay[3].label('Old Cannon Garage',2.16,4.18,3.169,.28,2.37)
  const secondary=m.box(-37.86,22.2,-27.4,37.37,-1.21,21.13,brick(russet))
  const west=secondary[3]
  framed(west,7.91,12.24,3.53,19.64,glass(7,5,0x637987,.46))
  m.box(-38.31,21.94,-35.82,24.68,-1.3,23.64,brick(russet))
  portal(s,west,7.24,0,10.49,true)
  west.label('Old Cannon Drive',10.9,3.13,3.736,.291,.45,'#efefec','#33363a')
  const east=m.box(28.07,-37.59,37.46,-28.46,-1.45,22,brick(russet))
  framed(east[0],4.67,5.24,.33,20.61,glass(3,6))
  for(const x of [-36.28,-24.03,19.94,31.35])
    parkingRow(d,x,x<0?-19.46:-27.6,slab,x<0?14:21)
  s.pad(-42.63,-33.3,-38.29,-27.89)
}
