import { random } from '../../data'
import { aluminum, type Block, type MeshBuilder, type Point, roof, shadow, type Wall } from './geometry'
import { glass, glow, panel } from './surfaces'

// Cut corners on both the illuminated outline and the red enamel insert.
// The inner opening stays transparent to show the curtainwall behind it.
export function blockO(wall: Wall, u: number, y: number, h: number, out: number) {
  const edge=(x: number,z: number,b: number) =>
    [[-x+b,-z],[x-b,-z],[x,-z+b],[x,z-b],[x-b,z],[-x+b,z],[-x,z-b],[-x,-z+b]]
  const path=[edge(.44,.5,.157),edge(.399,.461,.14),edge(.212,.288,.06),edge(.173,.25,.043)]
  for(let i=0;i<3;i++){
    const color=glow(i===1?0xe30f2e:0xfff9ee,i===1?1.68:.62)
    const vertex=(p: number,q: number)=>{
      const [x,z]=path[p][q%8]
      return wall.vertex(u-x*h,y+z*h,out)
    }
    for(let j=0;j<8;j++)
      wall.layer.face([vertex(i,j),vertex(i,j+1),vertex(i+1,j+1),vertex(i+1,j)],color)
  }
}

export function identification(wall: Wall,u: number,y: number,w: number,h: number,out = .12) {
  wall.face(u,w+.5,y-h*.58,y+h*.58,out,shadow)
  blockO(wall,u+(w-h)*.5,y,h,out+.05)
  const textWidth=w-h*1.25
  const center=u-h*.63
  wall.label('THE OHIO STATE UNIVERSITY',center,textWidth,y+h*.235,h*.5,out+.13)
  wall.face(center,textWidth,y-.014*h,y+.014*h,out+.12,glow(0xe2e1df))
  wall.label('WEXNER MEDICAL CENTER',center,textWidth,y-h*.258,h*.45,out+.13)
}

export function entrance(block: Block,edge: Wall,u: number,name: string,w = 6,canopy = 3.8) {
  const wall=block.detail.wall(edge.a,edge.b)
  wall.project(u,w+.8,-.4,3.46,.15,0x35414e)
  wall.face(u,w,.12,3.36,.185,glass(4,1,0x537581,1.36))
  for(let i=-2;i<=2;i++){
    const t=u+i*w/4
    wall.project(t,.087,-.1,3.43,.258,aluminum,.17)
    if(Math.abs(i)===1)wall.face(t,.054,.74,1.48,.27,glow(0xe7dfb9))
  }
  wall.face(u,w,.96,1.005,.285,0xd6e0e7)
  wall.face(u,w,2.62,2.71,.262,aluminum)
  wall.project(u,w+.35,3.42,4.04,.26,0x91343a)
  wall.label(name,u,w-.35,3.74,.49,.32)
  if(canopy>0){
    wall.project(u,w+1.6,4.14,4.39,canopy,0xbcc3c8)
    wall.project(u,w+1.6,4.39,4.43,canopy,shadow)
    for(const side of [-1,1]){
      const p=u+side*(w*.5+.39)
      wall.project(p,.143,3.97,4.16,canopy-.21,shadow)
      wall.project(p-side*.53,.24,4.079,4.15,canopy-.69,glow(0xffe2ae),.56)
    }
  }
}

export function rooftopPlant(m: MeshBuilder,x: number,z: number,y: number,w: number,d: number,h: number) {
  m.box(x,z,x+w,z+d,y-.15,y+h,(wall)=>panel(0xb1b9be,Math.ceil(wall.length/1.8),2),roof)
  const fans=Math.max(1,Math.floor(w/(d+.4)))
  const radius=Math.min(w/fans,d)*.37
  for(let i=0;i<fans;i++){
    const a=x+(i+.5)*w/fans,b=z+d*.5
    m.drum(a,b,radius,y+h-.024,y+h+.08,shadow,10)
    m.drum(a,b,radius*.24,y+h+.08,y+h+.2,aluminum,8)
  }
}

export function helipad(m: MeshBuilder, x: number,z: number,y: number,radius: number,fill: number) {
  const r=radius
  m.box(x-r,z-r,x+r,z+r,y-.27,y,fill)
  const count=36
  const p=(i: number,s: number): Point=>{
    const angle=2*Math.PI*i/count
    return [x+Math.cos(angle)*r*s,z+Math.sin(angle)*r*s]
  }
  for(let i=0;i<count;i++){
    m.cap([p(i,.815),p(i+1,.815),p(i+1,.757),p(i,.757)],y+.026,0xf4c851)
  }
  m.box(x-r*.57,z-r*.195,x+r*.57,z+r*.195,y+.03,y+.05,0xfaf9ed)
  m.box(x-r*.194,z-r*.57,x+r*.194,z+r*.57,y+.04,y+.065,0xfaf9ed)
  m.box(x-r*.18,z-r*.257,x-r*.093,z+r*.257,y+.066,y+.086,0xb43633)
  m.box(x+r*.093,z-r*.257,x+r*.18,z+r*.257,y+.066,y+.086,0xb43633)
  m.box(x-r*.1,z-r*.036,x+r*.1,z+r*.036,y+.066,y+.091,0xb43633)
}

// The survey records the open parking slabs below the outer screens.
// Keep cars and markings within the usable portion of each roof.
export function parkingRow(m: MeshBuilder,x: number,z: number,y: number,count: number) {
  const rng=random(Math.floor(71*x+203*z))
  const tones=[0xedeae4,0x41627e,0x932e35,0x38414d,0xbbbcb9,0xc4d2dd]
  for(let i=0;i<=count;i++){
    const a=z+i*2.84
    m.cap([[x,a],[x+4.75,a],[x+4.75,a+.094],[x,a+.094]],y+.037,0xece6d9)
    if(i===count||rng()>.242)continue
    const paint=tones[Math.floor(rng()*tones.length)]
    const high=rng()>.59
    const t=high?1.53:1.29
    m.box(x+.12,a+.52,x+4.54,a+2.4,y+.164,y+.866,paint)
    m.box(x+.72,a+.564,x+3.89,a+2.356,y+.846,y+t-.085,0x364752)
    m.box(x+.88,a+.66,x+3.65,a+2.26,y+t-.093,y+t+.084,paint)
    m.cap([[x+.06,a+.41],[x+4.68,a+.41],[x+4.68,a+2.46],[x+.06,a+2.46]],y+.057,0x575754)
  }
}

export function bridge(block: Block,outline: Point[],bottom: number,top: number,tint = 0x496474) {
  if(!outline.length)return
  const {core,detail}=block
  core.prism(outline,bottom,bottom+.41,0x757f87)
  const walls=core.prism(outline,bottom+.41,top-.37,
    wall=>glass(Math.max(1,Math.round(wall.length/1.55)),1,tint,.95))
  core.prism(outline,top-.37,top,0xbcc1c2)
  for(const edge of walls){
    if(edge.length<6)continue
    const wall=detail.wall(edge.a,edge.b)
    wall.strip(bottom+1.46,bottom+1.53,.075,aluminum)
    wall.strip(top-1.33,top-1.26,.075,aluminum)
    const n=Math.round(wall.length/3)
    for(let i=1;i<n;i++)wall.project(i*wall.length/n,.11,bottom+.39,top-.33,.16,aluminum)
  }
  return walls
}
