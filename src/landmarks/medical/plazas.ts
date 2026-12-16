import { aluminum, type Block, type MeshBuilder, rect, shadow, stone } from './geometry'
import { glow, paving } from './surfaces'

// Small paving patches let the pedestrian apron follow the terrain. Keep the
// vehicle lanes and curb cuts on the same road alignment as the city layer.
function apron(m: MeshBuilder,x0: number,z0: number,x1: number,z1: number,light = 0) {
  const finish=paving(0xcfc8b8,2.23,1.74,light)
  for(let x=x0;x<x1-.001;x+=5)
    for(let z=z0;z<z1-.001;z+=4)
      m.cap(rect(x,z,Math.min(x1,x+5),Math.min(z1,z+4)),.111,finish)
}

function bench(m: MeshBuilder,x: number,z: number) {
  for(const end of [-1,1])m.box(x+end*.86-.08,z-.235,x+end*.86+.08,z+.235,.08,.52,shadow)
  for(let i=0;i<4;i++)m.box(x-1.22,z-.302+i*.153,x+1.22,z-.17+i*.153,.505,.57,0x9a5c34)
  for(let i=0;i<3;i++)m.box(x-1.23,z+.236,x+1.23,z+.322,.616+i*.146,.74+i*.146,0x995b33)
  for(const end of [-1,1])m.box(x+end*1.02-.056,z+.2,x+end*1.02+.06,z+.269,.42,1.06,shadow)
}

function bollard(m: MeshBuilder,x: number,z: number) {
  m.drum(x,z,.123,.09,1.01,0x7e888c,6)
  m.drum(x,z,.126,1.02,1.09,0xe8dcb0,6)
}

function planter(m: MeshBuilder,x: number,z: number,w: number,d: number) {
  m.box(x,z,x+w,z+d,.082,.52,0xb6aa95)
  m.box(x+.13,z+.13,x+w-.13,z+d-.13,.517,.579,0x524230)
  const count=Math.floor(w/.67)
  for(let i=0;i<count;i++){
    const t=x+(i+.5)*w/count
    const y=.88+.14*Math.sin(i*2.63)
    m.drum(t,z+d*.5,.43,.54,y,i%2?0x497537:0x669342,6)
    if(i%3===1)m.drum(t,z+d*.5,.221,y-.01,y+.09,0xbc4640,6)
  }
}

export function arrivalGarden(b: Block) {
  const m=b.pavement
  apron(m,-34,-.34,128.5,14.55,.59)
  apron(m,-34,14.55,128.5,19.34,.12)
  apron(m,-45,-.34,-34,24.67,.42)
  apron(m,-48.9,24.67,-39,39.12,.11)
  apron(m,-34,19.34,-30.4,32.19,.07)
  for(let i=0;i<25;i++){
    const x=-26.6+i*6.18
    if(i%4!==1)bollard(m,x,13.54)
  }
  for(const x of [-18,-4,24,57,86,111]){
    bench(m,x,8.17)
    planter(m,x+1.72,7.61,4.41,1.12)
  }
  for(const x of [1,16,32.5,66.5,80.6,98.2]){
    m.box(x,1.02,x+.34,1.34,.09,3.98,0x757e86)
    m.box(x-.112,.85,x+.43,1.52,2.58,3.84,0xac2630)
  }
  // Raised beds separate the main walkway from the drop-off. Small gaps
  // line up with the marked crossing and the public driveway.
  for(const [x,w] of [[-22,13],[-5,19],[17,22],[51,26],[81,19],[106,8]]){
    m.cap(rect(x,16,x+w,18.4),.15,0x726046)
    m.box(x,15.97,x+w,16.18,.139,.27,0xc8bda4)
    m.box(x,18.24,x+w,18.43,.139,.27,0xc8bda4)
    m.box(x+.22,16.24,x+w-.22,18.2,.149,.383,0x748843)
  }
  // Linear downlights sit flush under the two covered entrances.
  for(let x=-31;x<0;x+=6.65)
    b.detail.box(x,4.37,x+4.4,4.63,6.414,6.53,glow(0xffeac1))
  for(const x of [-38,5,47.7,103]){
    const p=x===-38?19.4:16.84
    m.box(x-.18,p-.16,x+.18,p+.16,.11,1.14,shadow)
    m.box(x-.142,p-.132,x+.14,p+.14,1.13,1.33,glow(0xffedba))
    m.box(x-.18,p-.16,x+.18,p+.16,1.32,1.37,shadow)
  }
}

// Pleats and a descending free edge give these small flags the relaxed
// drape seen on the lawn outside Ross. Vertex pairs share each crease.
function flags(m: MeshBuilder) {
  const red=0xba2a39,white=0xf5f3ea,blue=0x2b4365
  m.cap(rect(89.5,74.72,105.6,77.25),.127,stone)
  for(const [i,x] of [93,97.5,102].entries()){
    const z=76,y=i===1?13.42:12.18
    m.drum(x,z,.247,.05,.65,stone,8)
    m.drum(x,z,.073,.62,y,aluminum,8)
    m.drum(x,z,.127,y-.024,y+.15,0xc8a358,8)
    const point=(u:number,v:number):[number,number,number]=>{
      const r=i===2 ? 1-.41*(1-Math.abs(2*v-1)) : 1
      const t=u*r
      return [x+1.92*t-.46*t*v,y-.39-v*1.34-t*(1.14+.1*Math.sin(7*t)),z+.28*t+.21*t*Math.sin(13*t+v)]
    }
    const rows=i===1?13:5
    for(let a=0;a<12;a++)for(let j=0;j<rows;j++){
      const u=a/12,v=j/rows
      const canton=(i===1&&j<7&&a<5) || (i===2&&a<6-Math.abs(j-2)*2)
      const color=i===0 ? (j===2&&a>=3&&a<9?red:0xd1d5d5) : canton?blue:j%2?white:red
      const patch=[point(u,v),point(u+1/12,v),point(u+1/12,v+1/rows),point(u,v+1/rows)]
      m.face(patch,color)
      m.face(patch.reverse(),color)
    }
  }
}

export function rossPlaza(b: Block) {
  const m=b.pavement
  apron(m,69.28,-8.87,75.24,44,.3)
  apron(m,75.24,-10.4,131,-1.24,.2)
  apron(m,69.4,44,74.87,72.2)
  apron(m,208,-34.71,222,-30.2,.32)
  apron(m,224.82,-52.78,254.14,-38.74,.18)
  apron(m,229.38,-38.74,233,-34.27,.06)
  apron(m,145.9,44.9,164,47.45,.12)
  for(const x of [86,94.25,104.25,124.2]){
    bollard(m,x,-3.5)
    bollard(m,x+1.76,-3.5)
  }
  for(const x of [83.87,96,118.7]){
    bench(m,x,-6.14)
    planter(m,x+1.55,-6.64,3.62,1.2)
  }
  for(let i=0;i<8;i++)
    b.detail.box(70.9,2.5+4.3*i,74.6,2.76+4.3*i,4.12,4.21,glow(0xffeabe))
  flags(m)
}
