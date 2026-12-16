import type { Building } from '../../data'
import { bay, type Bay } from '../stadium/geometry'
import { angle, eastBay, southBay } from './arcades'
import { column, entrance, slab } from './components'
import { iron, local, outline, segment, xy, type Studio, type XY } from './studio'

const white=0xe7e4dc, concrete=0xb7b4aa, dark=0x353635

// The five seven-metre classical orders are freestanding on the west patio.
// Vary the fluting, shafts, volutes and crown on the individual capitals.
function orders(s:Studio,f:Bay) {
  s.fine.box(f,-117,.025,-25.45,18,.053,6.76,0x9e958a)
  for(let i=0;i<5;i++){
    const x=-110.9-3.05*i,z=-24.95
    s.core.box(f,x,.095,z,1.31,.18,1.31,white)
    for(const [bottom,top,r0,r1] of [[.18,.32,.59,.56],[.32,.43,.54,.49],[.43,6.04,.48,.4],[6.04,6.16,.47,.47],[6.16,6.77,.43,.65]]){
      column(s.core,f,x,z,bottom,top,r0,white,r1,16)
    }
    const count=16
    for(let j=0;j<count;j++){
      const a=j*2*Math.PI/count
      const radial=local(f,x,z,a)
      if(i<4)s.fine.quad(radial(-.039,.51,.485),radial(.039,.51,.485),
                          radial(.033,6.07,.401),radial(-.033,6.07,.401),0xb8b2a6)
      if(i<2&&j%2===0)s.fine.box(radial,0,6.43,.544,.146,.295,.18,0xd1c9bb)
      if(i<=2&&j%4===0)for(const side of [-1,1]){
        column(s.fine,radial,.401*side,.532,6.53,6.81,.162,0xd8d3c7,.17,8)
      }
    }
    s.core.box(f,x,6.856,z,1.43,.18,1.43,white)
    s.fine.box(f,x,6.982,z,1.52,.069,1.52,0xbbb8af)
  }
}

/** Sculpted east portico and cylinder through the canopy slab. */
function patio(s:Studio,f:Bay,hole:XY[]) {
  const wall=local(f,-eastBay,-southBay*.5,Math.PI/2)
  s.marble.box(wall,0,7.59,-.21,southBay,18.14,.42,white)
  for(const [x,w] of [[-10.61,.93],[-9.13,.56],[-7.27,.84],[-5.66,.67],[-1.87,1.18],[.28,.52],[1.7,.91],[5.01,2.63],[9.21,.98]]){
    s.curtain(wall,x,5.12,.081,w,10.38,1,4,0x384950)
    if(x!==.28&&x!==-7.27&&x!==1.7)s.curtain(wall,x,13.95,.085,w,4.95,1,2,0x435b66)
  }
  s.curtain(f,-eastBay/2,8.14,-southBay,eastBay,16.78,11,9,0x506572)
  for(const y of [4.21,9.16,13.62])s.core.box(f,-eastBay/2,y,-southBay+.095,eastBay,.59,.31,iron)
  entrance(s,f,-10.52,-southBay+.09,'KNOWLTON HALL',2,false)
  for(const [x,z] of [[-13.23,-2.13],[-7.87,-3.22],[-2.47,-1.67],[-3.16,-17.84]]){
    column(s.core,f,x,z,-.72,16.58,.48,concrete,.48,16)
  }
  const corners:XY[]=[[-eastBay,-southBay],[0,-southBay],[0,0],[-eastBay,0]]
  slab(s.core,corners.map(([x,z])=>xy(f(x,0,z))),16.52,0xb3afa1,[hole])
  for(let i=0;i<hole.length;i++){
    const {f:edge,width}=segment(hole[(i+1)%hole.length],hole[i])
    s.core.panel(edge,0,19.41,0,width,5.86,0xc5c0b5)
    s.fine.box(edge,0,22.24,0,width+.028,.25,.22,0xdbd7ca)
  }
  const east=local(f,0,0,Math.PI/2)
  s.marble.panel(east,southBay/2,19.34,0,southBay,5.69,white)
  s.marble.panel(f,-eastBay/2,19.34,0,eastBay,5.69,white)
  s.marble.panel(east,30.56,12.61,0,13.92,19.12,white)
  s.core.box(east,30.56,3.07,-1.63,13.91,.21,3.26,concrete)
  s.curtain(east,30.56,1.21,-3.1,13.91,3.8,8,2)
  for(let i=0;i<3;i++)column(s.core,east,26+4*i,-1.29,-.73,3.16,.39,concrete)
}

function roofGarden(s:Studio,f:Bay,outer:XY[],hole:XY[]){
  slab(s.sedum,outer,22.09,0x898161,[hole])
  for(let i=0;i<outer.length;i++){
    const {f:edge,width:w}=segment(outer[i],outer[(i+1)%outer.length])
    s.core.box(edge,0,22.19,-.118,w+.032,.21,.27,0xc3c5b9)
  }
  // Parapets and pale equipment curbs across the planted roof.
  for(const [x,z,w,d] of [[-88.45,-18.34,24.82,1.04],[-100.65,-14.72,.94,7.6],
      [-76.58,-24.93,.86,13.11],[-70.27,-30.61,13.34,1.1],[-63.89,-24,.84,14.04],
      [-43.16,-17.59,9.86,.93],[-38.71,-13.07,1.04,9.85],[-31.81,-25.55,20.32,.94]]){
    s.core.box(f,x,22.51,z,w,.79,d,0xcac7bc)
  }
  for(const x of [-99,-72,-26]){
    s.core.box(f,x,22.94,-19.95,5.36,1.67,6.06,0x676559)
    s.core.box(f,x,23.87,-19.95,5.47,.22,6.18,0x495053)
  }
  // Raised glazed monitor above the third floor reading room.
  s.core.box(f,-30.53,22.95,-29.86,59.62,1.70,11.61,dark)
  s.curtain(local(f,-30.53,-35.721,Math.PI),0,23.18,0,59.61,1.53,39,1,0x759192)
  s.core.box(f,-30.53,24.02,-29.86,59.72,.28,11.76,0x999583)
}

export function knowlton(s:Studio,b:Building){
  const f=bay(...outline(b)[18],angle)
  const at=([x,z]:XY)=>xy(f(x,0,z))
  const cut=(a:XY,b:XY)=>segment(at(a),at(b))
  const west:XY[]=[[-132.04,.18],[-141.33,.18]]
  const north:XY[]=[[-131.33,-29.21],[-122.28,-42.14]]
  // Rounded outer corners at Tuttle and at Woodruff, with a sloping
  // transition between the northern gallery and the reading room.
  for(let i=1;i<=16;i++){
    const a=Math.PI*.74*i/16
    west.push([-141.33-4.55*Math.sin(a),-4.37+4.55*Math.cos(a)])
    const r=1.06*i/16
    north.push([-116.29-6.83*Math.sin(1.06-r),-38.89-6.83*Math.cos(1.06-r)])
  }
  west.push([-139.82,-12.67],[-134.85,-21.83],[-105,-21.83],[-105,-29.21])
  north.push([-103.21,-44.15],[-72.22,-38.74],[-60.04,-35.89],[-55.82,-35.20],
    [-52.84,-35.03],[-50.81,-35.31],[-43.08,-38.59],[-39.23,-39.83],
    [-36.72,-40.14],[-33.28,-40.21],[-25.59,-39.84],[-25.59,-37.47],[0,-37.47])
  const boundary:XY[]=[...west,...north,[0,0],[-47.76,0],[-47.76,-14.96],
    [-70.73,-14.96],[-70.73,.18]]
  const hole=Array.from({length:40},(_,i)=>at([-6.57+1.64*Math.sin(i*Math.PI/20),-6.89+1.64*Math.cos(i*Math.PI/20)]))
  roofGarden(s,f,boundary.map(at),hole)
  patio(s,f,hole)
  orders(s,f)

  // North facade is lifted from the glazed ground level. Close the recess
  // at each end without spanning the public gallery with a solid wall.
  const inset:XY[]=[[-127.55,-29.21],[-119.39,-40.65],[-115.77,-42.14],
    [-103.18,-40.88],[-72.13,-35.5],[-59.8,-32.71],[-52.38,-32.29],
    [-41.87,-35.52],[-34.83,-36.91],[-25.57,-36.9],[-3.1,-34.03],[-3.1,-23.63]]
  const gallery:XY[]=[[-127.55,-29.21],...inset.slice(1,-1),[0,-34.03],[0,-37.47],...north.slice(0,-1).reverse()]
  slab(s.core,gallery.map(at),3.13,concrete)
  for(let i=0;i<inset.length-1;i++){
    const {f:frame,width:w}=cut(inset[i],inset[i+1])
    s.curtain(frame,0,1.21,0,w,3.81,Math.ceil(w/1.55),2,0x445860)
    if(i<inset.length-2){
      for(let x=2.2;x<w;x+=6.8)column(s.core,frame,x-w/2,1.66,-.79,3.25,.34,concrete)
    }
  }
  for(let i=0;i<north.length-1;i++){
    const {f:edge,width:w}=cut(north[i],north[i+1])
    if(i<20){
      s.marble.panel(edge,0,5.34,0,w,4.46,white)
      s.core.box(edge,0,7.48,-1.13,w+.03,.17,2.41,concrete)
      s.curtain(edge,0,9.22,-1.56,w+.02,3.57,Math.ceil(w/2.04),2,0x3a474f)
      s.core.box(edge,0,10.87,-1.13,w+.03,.18,2.41,concrete)
      s.marble.panel(edge,0,16.49,0,w,11.28,white)
      for(let x=2.63;x<w;x+=6.34)column(s.core,edge,x-w/2,-.67,7.35,11.13,.37,concrete)
    } else {
      const top=i<26?19.72:22.13
      s.marble.panel(edge,0,(top+3.08)*.5,0,w,top-3.08,white)
      if(top<22)s.curtain(edge,0,20.91,0,w,2.4,Math.ceil(w/1.73),1)
      if(w>6.43) s.curtain(edge,-w*.41,12.38,.06,.76,18.57,1,8,0x3d484d)
    }
  }
  for(let i=0;i<west.length;i++){
    const {f:edge,width:w}=cut(west[i],west[i+1]??north[0])
    if(i<19) {
      if(i!==0)s.marble.panel(edge,0,2.17,0,w,11.45,white)
      if(i>0&&i<18)s.core.box(edge,0,-1.67,.042,w+.019,3.62,.27,concrete)
      s.core.box(edge,0,7.84,-1.68,w+.13,.19,3.46,concrete)
      s.core.panel(edge,0,9.48,-3.15,w+.034,3.19,0x35332e)
      s.core.box(edge,0,11.06,-1.68,w+.13,.16,3.46,concrete)
      s.marble.panel(edge,0,16.65,0,w,11.02,white)
      if(i===0||i===9||i===18)column(s.core,edge,0,-.51,7.81,11.19,.35,concrete)
    } else {
      s.curtain(edge,0,10.71,0,w,22.83,Math.ceil(w/1.81),10,0x536f7e)
      s.core.panel(edge,0,-1.93,.04,w,3.61,concrete)
    }
  }
  // Facing the south courtyard, full-height curtain walls flank an open
  // garden. The low dark fins follow the street side of the east wing.
  for(const [a,b] of [[[-47.76,0],[-47.76,-14.96]],[[-47.76,-14.96],[-70.73,-14.96]],
                     [[-70.73,-14.96],[-70.73,.18]]] as [XY,XY][]){
    const {f:edge,width:w}=cut(a,b)
    s.curtain(edge,0,10.7,0,w,22.89,Math.ceil(w/1.64),11,0x5f767c)
    for(const y of [4.23,9.3,13.99,19.66])s.core.box(edge,0,y,.05,w,.42,.24,0x51534f)
  }
  s.marble.panel(f,-32.105,16.45,0,31.31,11.38,white)
  s.curtain(f,-32.105,5.03,-.05,31.31,11.55,19,5,0x394a51)
  for(let i=0;i<20;i++)s.core.box(f,-47.68+i*1.64,5.33,.15,.32,10.82,.61,0x353838)
  s.marble.panel(f,-101.38,15.49,.18,61.32,9.28,white)
  s.curtain(f,-101.38,21.09,.18,61.32,2.06,36,1)
  s.curtain(f,-85.42,5.06,.18,29.41,11.65,20,5,0x47575d)
  // The curved southwest end narrows to a concrete opening under the
  // wall. Its setback, soffit and closed service gate sit above the curb.
  s.core.box(f,-132.04,9.46,-1.49,.18,3.28,3.49,concrete)
  s.marble.panel(f,-139.3,2.17,.18,4.06,11.45,white)
  s.marble.panel(f,-134.65,5.87,.18,5.24,4.09,white)
  s.marble.panel(f,-130.77,7.36,.18,2.54,7.15,white)
  s.marble.panel(f,-114.8,3.66,.18,29.41,14.52,white)
  s.core.box(f,-133.39,3.84,-1.29,7.93,.21,3.13,concrete)
  for(const x of [-137.24,-129.57])s.core.box(f,x,.31,-1.31,.19,7.05,3.03,concrete)
  s.core.box(f,-133.39,.32,-2.94,7.91,7.03,.29,dark)
  s.core.box(f,-138.31,-1.66,.164,6.17,3.62,.44,concrete)
  for(let j=0;j<21;j++)s.fine.panel(f,-133.39,-.56+j*.201,-2.773,7.51,.063,0x242528)
  for(let j=0;j<4;j++)s.fine.box(f,-136.46+2.01*j,.23,-.07,.18,1.67,.18,iron)
  s.core.panel(f,-113.48,3.01,.243,19.28,1.56,0x272827)
  for(let i=0;i<10;i++)s.fine.box(f,-113.48,2.36+i*.151,.276,19.33,.054,.117,0x646363)
  for(const x of [-132,-100.19])s.curtain(f,x,14.6,.27,.86,14.98,1,6,0x30393a)
}
