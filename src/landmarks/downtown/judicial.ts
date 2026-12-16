import { elevation } from '../../elevation.ts'
import { lit, Masonry, type Point, type Wall, windows } from './masonry.ts'

const bronze=0x6d4d39, brass=0xb38d65, dark=0x302621, limestone=0xe3dfd8
const glow=lit(0xf7e5b1,0xffd272)

// Fluted jambs, inset bronze relief panels and transom grille at the three
// doors facing Civic Center Drive. https://www.courtnewsohio.gov/inDepth/2022/August/default.asp
export function bronzeDoors(wall:Wall,u:number) {
  wall.relief(u,2.71,0,3.67,0.19,0xb2aa9c)
  wall.panel(u,2.41,0,3.47,0.22,dark)
  for(const s of [-1,1]){
    const leaf=u+0.564*s
    wall.panel(leaf,1.08,0.17,3.36,0.24,bronze)
    wall.relief(u+s*1.23,0.12,0,3.49,0.32,brass)
    wall.panel(u+s*0.99,0.11,0.18,3.31,0.275,brass)
    for(let j=0;j<3;j++){
      const y=0.28+j*1.02
      wall.panel(leaf,0.8,y,y+0.91,0.26,dark)
      wall.panel(leaf,0.7,y+0.06,y+0.86,0.28,0x936c4e)
      wall.panel(leaf,0.61,y+0.14,y+0.81,0.29,bronze)
      wall.disk(leaf,y+0.48,0.2,0.306,brass,8)
      wall.disk(leaf,y+0.48,0.144,0.318,bronze,8)
    }
    wall.relief(u+s*0.13,0.09,0.95,1.46,0.41,brass)
    wall.disk(u+s*0.13,1.38,0.11,0.425,0xc09765,8)
  }
  for(let j=-2;j<=2;j++){
    wall.panel(u+j*0.532,0.066,4.17,13.46,0.18,dark)
    for(const y of [6.06,9.17,11.21])wall.disk(u+j*0.532,y,0.14,0.2,bronze,6)
  }
  for (const y of [6.06,9.17,11.21])wall.panel(u,3.24,y-0.05,y+0.05,0.19,dark)
}

// Front Street is 5.7 metres above Civic Center Drive. The eastern
// threshold opens onto the higher sidewalk, one level above the west doors.
export function mainCourtEntry(wall:Wall) {
  const y=5.66
  wall.panel(0,18.37,y-0.24,y+8.31,0.19,0x3d3532)
  wall.relief(0,19.8,y+8.24,y+9.11,0.68,limestone)
  for(let j=-1;j<=1;j++){
    const u=j*5.33
    wall.panel(u,4.41,y+0.16,y+5.67,0.24,windows(dark,4,2,0.89,0.91,0x314352))
    wall.panel(u,3.4,y+5.73,y+7.92,0.25,windows(bronze,7,3,0.7,0.8,0x9c7249,0.85))
    wall.relief(u,4.58,y+4.37,y+4.63,0.31,brass)
    wall.relief(u,0.091,y,y+4.37,0.29,bronze)
    wall.lamp(u,y+6.17,0.77,6.1,0xf7bc6d,0.21)
  }
  for(const u of [-8.5,-2.67,2.67,8.5]){
    wall.relief(u,1.16,0,y+8.63,0.58,limestone)
    wall.relief(u,0.43,y+2.31,y+4.59,0.77,dark)
    wall.panel(u,0.27,y+2.59,y+4.41,0.83,glow)
  }
  wall.label('THE SUPREME COURT OF OHIO',y+8.69,12.02,0.81,0.77,'#795839')
}

// Match the OSM reflecting pool's plane in waterways.ts. Each point is a
// surveyed corner of the south pool. The sound block extends into the water.
export function southPoolLevel() {
  return Math.min(elevation(836.4,2812.6),elevation(841.9,2850.1),
    elevation(831.9,2851.5),elevation(826.5,2814)) - 0.26
}

// Stainless-steel gavel on the south plaza. The turned head and handle use
// perpendicular axes, tilted to rest on the block and the water.
// https://www.loc.gov/item/2016632631/
export function courtGavel(m:Masonry) {
  const steel={base:0xb8c0c9, polished:true}, shade={base:0x636d76, polished:true}
  const s=0.274,c=Math.sqrt(1-s*s)
  m.round(0,0,1.82,-0.38,0.31,shade,24)
  m.round(0,0,1.88,0.3,0.42,steel,24,1.72)
  m.round(0,0,1.69,0.41,0.61,steel,24,1.52)
  const origin=2.47
  type Vertex=[number,number,number]
  function turn(profile:Point[],segments:number,handle=false) {
    const p=(i:number,j:number):Vertex=>{
      const [length,radius]=profile[i], angle=j*Math.PI*2/segments
      const x=radius*Math.cos(angle), t=radius*Math.sin(angle)
      return handle?[x,origin-s*length+t*c,-c*length-t*s]:
        [x,origin+c*length+t*s,-s*length+t*c]
    }
    const tints=[0x656c76,0x939da9,0xc6c9c9,0xe7e5d7,0x8e949c,0x6a747a,
      0x928b83,0xd3c8b9,0xa6adb3,0x596672,0xa3bbcb,0xd8e1e7]
    for(let i=1;i<profile.length;i++)for(let j=0;j<segments;j++){
      const color=tints[Math.floor(12*j/segments)]
      m.face([p(i-1,j),p(i,j),p(i,j+1),p(i-1,j+1)],{base:color,polished:true,bottom:0x272429,top:0x474140})
    }
    for(const i of [0,profile.length-1]){
      const cap=Array.from({length:segments},(_,j)=>p(i,j))
      m.face(i?cap.reverse():cap,steel)
    }
  }
  turn([[-1.67,0.74],[-1.58,0.91],[-1.48,0.98],[-1.27,0.98],[-1.18,0.89],
    [-1.12,0.77],[-1.01,0.77],[-0.97,0.85],[-0.89,0.85],[-0.84,0.79],
    [0.84,0.79],[0.89,0.85],[0.97,0.85],[1.01,0.77],[1.12,0.77],[1.18,0.89],
    [1.27,0.98],[1.48,0.98],[1.58,0.91],[1.67,0.74]],24)
  turn([[0.65,0.29],[0.93,0.36],[1.08,0.37],[1.23,0.26],[3.19,0.22],[5.98,0.3],
    [7.85,0.37],[8.09,0.32],[8.18,0.28]],16,true)
}
