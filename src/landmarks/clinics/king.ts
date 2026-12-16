import { aluminum, type Point, rect, shadow, stone, type Wall } from '../medical/geometry'
import { rooftopPlant } from '../medical/features'
import { brick, glass, panel } from '../medical/surfaces'
import { coping, door, framed, louver, type Parcel, pilasterSign, ribs } from './parcel'

// Cannon Drive. The southern half of the mapped outline is the walled
// service court, roughly 5.5 metres below the cornice of the brick hall.
export function pumpHouse(s:Parcel) {
  const {core:m,detail:d}=s
  const clay=0xae7253
  const walls=m.box(-9.41,-16.64,9.45,1.38,-1.33,7.78,brick(clay))
  const paint=0x35383b
  for(const [i,edge] of walls.entries()) {
    const near=s.near(edge)
    coping(near,8.12,stone,.19,.18)
    edge.project(edge.length*.5,edge.length+.04,7.65,8.03,.058,brick(clay),-.34)
    edge.project(edge.length*.5,edge.length+.11,6.85,7.21,.16,0xe4d7c4,-.12)
    if(i%2===0){
      louver(near,9.3,4.14,4.09,1.62,0x675a52)
      continue
    }
    for(let j=0;j<4;j++){
      const u=8.89+j*2.77
      framed(edge,u,1.92,2.54,5.87,glass(3,2,0x425863,.14),paint,.054,.099)
      near.project(u,.117,2.56,5.86,.142,paint)
      near.project(u,2.13,5.91,6.21,.106,panel(0x8b5039,17,1))
      near.project(u,1.94,3.96,4.12,.142,paint)
      for(const y of [2.53,3.15,3.58,4.59,5.13])near.face(u,1.84,y,y+.041,.147,paint)
    }
  }
  const east=walls[1],near=s.near(east)
  for(const [u,w,h] of [[4.21,3.82,5.92],[8.89,1.04,2.27]]){
    east.project(u,w+.06,-.51,h,.079,panel(0x292d35,w>2?2:1,w>2?4:1))
    near.project(u,w+.4,h,h+.31,.12,panel(0x9c6246,Math.ceil(w/.14),1))
    near.project(u,.23,h+.37,h+.52,.22,paint)
  }
  near.label('1010',7.36,.75,1.42,.33,.16,'white','#674e4b')
  s.pad(9.34,-14.98,17.45,-6.1)
  m.box(4.8,-16.67,9.33,-12.36,7.74,8.86,panel(0xaeaca6,5,3))
  const fence:Point[]=[[-9.42,-16.43],[-9.42,-18.97],[9.46,-18.97],[9.46,-16.43]]
  for(const path of [fence,[[9.32,1.38],[9.32,18.93],[-7.31,18.93],[-7.31,1.38]] as Point[]]){
    for(let j=0;j<3;j++){
      const wall=m.wall(path[j],path[j+1]),w=wall.length
      wall.project(w*.5,w,-.9,2.46,.061,panel(0x837d73,Math.ceil(w/.34),1),-.104)
      coping(s.near(wall),2.46,0x696057,.084,.081)
    }
  }
  m.cap(rect(-7.31,1.24,9.34,18.95),.166,0x99968e)
  d.box(-1.24,2.02,5.71,8.76,.16,.31,0x787b7a)
}

function steelDoor(wall:Wall,u:number,w:number,y:number) {
  wall.project(u,w+.19,-.72,y,.091,0x565454)
  wall.face(u,w,-.4,y-.072,.117,panel(0x989590,w>2?2:1,1))
  wall.face(u+.32,.046,.86,1.25,.136,aluminum)
}

export function substation(s:Parcel){
  const {core:m,detail:d}=s
  const trim=0xd2b491,skin=0xbda480
  const shell=m.prism(s.plan,-1.12,4.25,wall=>panel(skin,Math.ceil(wall.length/.34),1))
  for(const w of shell){
    const face=s.near(w)
    w.strip(-.46,.35,.06,0x908d87)
    face.project(w.length/2,w.length,3.03,3.29,.182,trim)
    ribs(face,.12,3.97,Math.round(w.length/8.18),trim,.194,.22)
    for(let j=.24;j<w.length;j+=1.87)face.project(j,.128,3.64,4.23,.53,trim)
  }
  const x=19.67,z=9.26
  m.face([[-x,4.21,-z],[-x,5.41,0],[x,5.41,0],[x,4.21,-z]],0xe5d4b9)
  m.face([[-x,5.41,0],[-x,4.21,z],[x,4.21,z],[x,5.41,0]],0xd6c5ae)
  for(const edge of [shell[1],shell[3]])d.face([edge.vertex(0,4.22,0),edge.vertex(8.9,5.39,0),edge.vertex(17.8,4.22,0)],trim)
  for(const side of [-1,1])m.box(-x,side*z-.05,x,side*z+.07,4.08,4.26,trim)
  steelDoor(s.near(shell[0]),10.3,1.09,3)
  steelDoor(s.near(shell[0]),33.2,3.13,3)
}

export function network(s:Parcel) {
  const {core:m,detail:d}=s
  const walls=m.prism(s.plan,s.ground,6.92,brick(0x895744),0x525358)
  for(const wall of walls){
    const near=s.near(wall)
    wall.strip(-1.4,2.72,.053,panel(0x9e9078,Math.round(wall.length/.23),1))
    wall.strip(2.71,3.38,.08,panel(0xb0916a,Math.round(wall.length/3.45),1))
    for(let u=2.1;u<wall.length;u+=3.53)near.face(u,.048,3.34,6.89,.067,0x573d33)
    coping(near,6.97,0x5e5042)
  }
  const south=walls[2]
  for(const [u,width] of [[1.81,2.55],[40.7,3.92]]) {
    door(s,south,u,width,-.03,0x514b43)
    south.project(u,width+.69,2.68,2.94,.92,0x4e4741)
    for(const side of [-1,1]) {
      const x=23.2-u+side*(width/2+.24)
      d.box(x-.04,15.23,x+.04,17.52,.96,1.02,shadow)
      for(let j=0;j<9;j++)d.box(x-.019,15.23+j*.27,x+.019,15.27+j*.27,.075,.97,shadow)
    }
  }
  pilasterSign(s,south,6.12,2.56,'Network Center')
  steelDoor(s.near(walls[0]),31,4.41,3.29)
  s.pad(-22.12,14.9,23.77,18.09,0xb87961,.45)
  for(let j=0;j<3;j++)rooftopPlant(d,6.41+j*2.42,-1.87,6.92,2.37,3.81,1.82)
  d.box(-23.2,-9.86,23.22,-9.68,6.88,7.09,0x979385)
}

// Robert Evans Hall on King Avenue, distinct from Evans Laboratory on
// College Road. The shallow east addition has the lower, 3.4 m roof.
export function evans(s:Parcel){
  const {core:m,detail:d}=s
  const clay=0xb36144
  const side=m.box(-15.85,-25.89,13.11,25.88,-1.38,8.08,brick(clay),0xc5c2b9)
  for(const w of side){
    w.strip(-1.07,.43,.057,0x9b9183)
    w.project(w.length/2,w.length+.65,5.85,8.15,.39,brick(clay),-.25)
    coping(s.near(w),8.25,0xafa99f,.42,.127)
  }
  // The Street View image from October 2026 shows a single high story
  // with two recessed window bands on the west end of the King façade.
  for(const [i,offset,count] of [[0,1.07,3],[1,1.34,5],[2,9.79,2],[3,1.24,5]]){
    const wall=side[i]
    for(let j=0;j<count;j++) {
      const u=offset+j*9.32+4.22
      framed(wall,u,8.58,4.05,5.92,glass(6,1,0x202a31,.12),0x392f29,.063,.16)
      wall.project(u,8.72,3.98,4.13,.26,0x8d4938)
      wall.project(u+4.61,.73,-.53,5.91,.33,brick(clay))
    }
  }
  side[2].label('520',22.8,1.76,3.29,.87,.15)
  const wing=m.box(13.03,-4.46,15.84,14.49,-1.1,3.43,brick(clay))
  wing[1].strip(.6,2.68,.08,glass(10,1,0x39576a,.37))
  door(s,wing[1],16.72,3.1)
  door(s,side[0],14.15,4.22)
  side[0].project(14.12,7.51,2.99,3.34,2.23,shadow)
  side[0].label('Evans Hall',14.17,4.25,3.65,.48,.19,'#f5ebdc')
  s.pad(-4.96,-29.39,1.5,-25.81,0xbe896e,.45)
  s.pad(15.7,10.91,18.03,14.28)
  rooftopPlant(d,-4,16.67,8.08,7.72,6.49,1.04)
  d.box(-14.28,-22.48,-7.05,-7.54,8.09,8.16,0x606260)
  rooftopPlant(d,-13.97,-13.39,8.09,5.51,4.28,.63)
}
