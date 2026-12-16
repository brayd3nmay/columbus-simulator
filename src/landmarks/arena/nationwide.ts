import * as T from 'three'
import { Model, sign, type P, type XZ } from './model'

// Align the long axis of the bowl to the curb of Nationwide Boulevard.
// The surrounding wings follow the OSM perimeter in this local frame.
export function nationwide(g:Model, board:T.MeshLambertMaterial) {
  const {brick,glass,blue,metal,lights} = g.m
  const trim=0xcfc4ac, stone=0x9f9283, iron=0x303f4b, white=0xffffff
  const footprint:XZ[]=[[-93,17],[-93,-54],[-89,-66],[-63,-66],[-63,-70],
    [-32,-64],[-32,-70],[96,-45],[96,-36],[104,-40],[102,56],[61,63],
    [61,69],[-51,69],[-51,42],[-78,35]]
  const flat = (edges:XZ[],y:number,tint:number) => {
    const vertices=edges.map(([x,z])=>new T.Vector2(x,z))
    for (const tri of T.ShapeUtils.triangulateShape(vertices,[])) {
      const [a,b,c]=tri.map((i):P=>[edges[i][0],y,edges[i][1]])
      // Map the membrane in local meters so adjacent roof triangles match.
      g.roofFace(a,b,c,tint)
    }
  }
  function building(edges:XZ[],y:number,color:number) {
    for(let i=0;i<edges.length;i++) {
      const a=edges[i],b=edges[(i+1)%edges.length]
      g.wall(a,b,0,1.3,stone)
      g.wall(a,b,1.3,y-1,color,brick)
      g.wall(a,b,y-1,y,trim)
      g.beam([a[0],y,a[1]],[b[0],y,b[1]],.42,iron)
    }
    flat(edges,y,0x827e7a)
  }
  building(footprint,18.3,white)
  building([[74,62],[102,56],[121,60],[121,69],[74,69]],13.3,white)
  building([[104,-44],[136,-38],[123,29],[102,24]],15.4,0xffeee0)

  // Ice Haus annex, rooftop plant, exhaust runs and louvered penthouses.
  const service = (x:number,z:number,y:number,along=false) => {
    const dx=along?1:0,dz=1-dx
    g.box(x+.23,y+.05,z+.29,along?7.6:3.75,.1,along?3.8:7.6,0x575658)
    g.box(x,y+.75,z,along?7:3.3,1.5,along?3.3:7,0xb5b6b2)
    for (let i=-1;i<=1;i++) {
      g.box(x+i*2*dx,y+1.55,z+i*2*dz,1.75,.14,1.75,0x424955)
      for(let j=-2;j<=2;j++)
        g.box(x+i*2*dx,y+1.65,z+i*2*dz+j*.31,1.76,.08,.057,0xc4c7cb)
    }
  }
  for(let x=-82;x<=81;x+=9) {
    if(x < -53 || (x>65 && x<79)) continue
    if(x < 55) service(x,60,18.3,true)
    if(x<0) service(x,-57,18.3,true)
  }
  for(let z=-30;z<25;z+=10) {
    service(90,z,18.3)
    service(-86,z,18.3)
    if (z<17) service(113,z,15.4)
  }
  g.box(116.8,15.95,-7,15.3,1,59,0xd2d3ca,metal,-.188)
  g.wall([123.3,29],[135.9,-37],4,10.7,white,glass)
  g.wall([128.5,4],[131.9,-14],11,14.2,white,board,sign(15))
  for(let i=0;i<9;i++) {
    const z=27-i*7.8
    g.box(124.1+i*1.49,6,z,.9,12,.95,trim)
  }

  // Barrel-vaulted steel roof. Clip the corners back over the lower concourse
  // and carry the standing seams and arched mullions down to each spring line.
  const z0=-3
  const edge = (t:number) => 79.8 - 13.5 * Math.pow(Math.abs(t),4)
  const arch = (t:number) => 34.6 - 8.1*t*t
  const at = (s:number,t:number,rise=0):P => [s*edge(t),arch(t)+rise,z0+47*t]
  const strip=0xdde1e2
  const u=(t:number)=>edge(t)/11
  for(let i=0;i<36;i++) {
    const a=i/18-1,b=(i+1)/18-1
    g.quad(at(-1,a),at(1,a),at(1,b),at(-1,b),white,metal,[-u(a),-a*4,u(a),-b*4])
    for(const side of [-1,1]) {
      const p=at(side,a),q=at(side,b)
      const low = (v:P,h:number):P => [v[0],h,v[2]]
      g.quad(p,q,low(q,22),low(p,22),0xc0c6c9,metal,[i*.26,1,(i+1)*.26,.1])
      g.quad(low(p,22),low(q,22),low(q,18.3),low(p,18.3),white,glass,[i*.26,1,(i+1)*.26,.5])
      g.beam(p,q,.93,0xa3a9af)
      g.beam(at(side,a,.55),at(side,b,.55),.36,white)
      if(!(i%2))g.beam(low(p,18.3),p,.33,strip)
      g.beam(at(side*.992,a,.35),at(side*.992,b,.35),.14,0xc7dded,blue)
    }
    for(let j=-8;j<=8;j++) {
      g.beam(at(j/9,a,.08),at(j/9,b,.08),.18,strip)
    }
  }
  for(const side of [-1,1]) {
    const z=z0+side*47,w=edge(side)
    g.wall([-w,z],[w,z],18.25,23,white,glass)
    g.wall([-w,z],[w,z],23,26.45,0xb4b6b8,metal)
    for(let j=-8;j<=8;j++) g.box(j*w/8,22.25,z,.56,8.3,.68,strip)
    g.box(0,26.5,z,2*w+1,1.1,1.8,strip)
    g.box(0,25.74,z+side*.8,2*w,.23,.24,0x9ec9ee,blue)
  }

  // Brick pilasters, limestone courses and individual glazed ground-floor
  // entries give the long south facade readable scale on foot.
  for(let j=0;j<14;j++) {
    const x=-47+j*8
    g.box(x,9.3,69.2,1.05,17.9,.9,0xfff7ed,brick)
    g.box(x,1.1,69.3,1.4,2.2,1.1,trim)
    if (j===13)continue
    for(const [y,h] of [[.15,4.1],[6.5,3.9],[12.2,3.3]]) {
      g.wall([x+.75,69.08],[x+7.25,69.08],y,y+h,white,glass,[0,1,1,.5])
      g.box(x+4,y+h+.14,69.2,6.9,.28,.45,trim)
    }
  }
  for(const y of [5.1,11.4,17.35])g.box(5,y,69.67,112.2,.48,1.02,trim)
  for(const x of [-46,55]){
    g.box(x,10.45,66.4,9.25,20.9,6.9,0xf4e5de,brick)
    g.box(x,21,66.4,9.8,.62,7.6,trim)
    g.wall([x-3.5,70],[x+3.5,70],6,19.5,white,glass,[0,1,.6,0])
    g.wall([x-2.8,70.1],[x+2.8,70.1],10.7,16.4,white,board,sign(2))
    g.box(x,5.2,71.2,9.1,.53,4.2,iron)
  }
  g.box(5,16.9,70,55,5.3,.68,iron)
  g.wall([-22.1,70.4],[32.1,70.4],14.48,19.3,white,board,sign(0))
  g.box(5,5.3,71.2,32,.6,4.9,iron)
  g.box(5,5.35,73.7,31.9,.23,.1,white,lights)
  for (let i=0;i<5;i++) {
    const x=77.5+9.4*i
    g.wall([x-3.2,69.1],[x+3.2,69.1],.05,9.1,white,glass)
    g.box(x,9.4,69.4,7,.67,1.3,trim)
  }

  g.wall([121.08,68.6],[121.08,60.6],2,10.7,white,glass)
  g.wall([121.22,67.1],[121.22,62.5],3.4,8,white,board,sign(2))
  for(const z of [61,68])g.box(121.14,6,z,.6,12,.66,trim)
  g.wall([61.3,69],[73.8,67.7],2.1,14.43,0xeff4f4,glass)
  for (const h of [4,9.4,14.4])g.beam([61.2,h,69.1],[73.8,h,67.8],.36,trim)
  g.box(68,14.58,66,14,.3,6.1,iron,g.m.solid,.098)
  g.box(68,1.01,66,14,2.02,6.1,stone,g.m.solid,.098)

  // The glazed west rotunda sits just beyond the arena's main footprint.
  const circle = (i:number,r:number):XZ=>[-91.2+Math.cos(i*Math.PI/18)*r,33.2+Math.sin(i*Math.PI/18)*r]
  const top:XZ[]=[]
  for(let i=0;i<36;i++) {
    const a=circle(i,15.4),b=circle(i+1,15.4)
    g.wall(a,b,0,24,white,glass,[0,2,.24,0])
    g.wall(circle(i,15.7),circle(i+1,15.7),24,25.55,iron)
    for(const h of [5.2,11.3,17,23.7,25.5]) {
      g.beam([a[0],h,a[1]],[b[0],h,b[1]],.66, h===23.7?0x90bdff:trim,h===23.7?blue:g.m.solid)
    }
    if(i%2===0)g.box(a[0],12.1,a[1],.68,24.2,.68,trim)
    top.push(circle(i,15.7))
  }
  flat(top,25.55,0xc4c4bc)
  for(let i=0;i<2;i++)service(-95+i*7,33.5,25.55)
  for(let j=0;j<10;j++) {
    const z=-60+j*8
    g.wall([-93.1,z],[-93.1,z+6],2,14.8,white,glass)
    g.box(-93.4,8,z,.82,16,1,trim)
  }

  // Battelle Plaza entrance with a deep steel and glass marquee.
  g.box(101,11.4,38,11.7,22.8,37.5,0xfff5e9,brick)
  g.box(101,22.9,38,13,.7,39,trim)
  g.wall([107,53],[107,23],0,20.75,white,glass)
  for(let z=23;z<=53;z+=5) {
    g.box(107.15,10.7,z,.6,21.4,.58,trim)
    g.beam([107.3,9,z],[113,5.8,z],.17,iron)
  }
  g.box(110.2,5.45,38,6.9,.63,32,iron)
  g.box(113.68,5.45,38,.22,.32,31.9,white,lights)
  g.wall([107.6,53.5],[107.6,22.5],16,20.1,white,board,sign(0))
  g.wall([107.6,50],[107.6,26],10.7,13.9,white,board,sign(1))

  // Recessed glass doors, ticket windows, poster cases and plaza fittings.
  for(let door=0;door<6;door++) {
    const z=25.5+door*5
    g.box(107.47,1.61,z,.3,3.22,4,iron)
    g.wall([107.64,z+1.87],[107.64,z-1.87],.12,3,0xb1d1db,glass,[0,.5,.25,0])
    for (const h of [1.06,2.38])g.box(107.78,h,z,.17,.076,3.85,trim)
    for (const d of [-.22,.22])g.box(107.86,1.18,z+d,.11,.72,.052,white)
    g.box(107.78,1.5,z,.12,3.04,.1,iron)
    g.box(109.9,5.1,z,3.9,.18,.21,white,lights)
    g.wash(110.1,.135,z,11,10.8,0xffbb68)
  }
  // A ribbon of steel ticket barriers between the two main entrance bays.
  for (const z of [31,34,42,45,48]) {
    for (const x of [110.5,115.5])g.box(x,.54,z,.1,1.08,.1,iron)
    g.box(113,1.05,z,5.1,.1,.1,iron)
  }
  for(const z of [31,50.4]) {
    g.box(121.6,.36,z,4.4,.72,1.9,stone)
    g.box(121.6,.76,z,4.58,.15,2.1,trim)
    g.box(121.6,1.04,z,4.06,.65,1.7,0x456640)
  }
  for (let j=0;j<5;j++) {
    const x=125+3.8*j
    g.box(x,4.25,32.3,.21,8.5,.21,iron)
    g.box(x,8.48,32.3,.36,.14,.36,trim)
    g.box(x,7.9,33,.15,.12,1.7,iron)
    g.wall([x,33.93],[x,32.48],4.25,7.86,white,board,sign(2))
    g.box(x,3.98,33.3,.1,.46,1.46,0x18345c)
    g.box(x,3.7,33.3,.16,.08,1.6,white,lights)
    g.wash(x,.15,33.4,8.4,7,0xffb66f)
  }
  // The two side facades turn the corner into the plaza.
  for(let j=0;j<4;j++) {
    const x=107.7+j*3.7, z=25.15+j*.76
    g.wall([x,z],[x+3.42,z+.67],.25,10.8,white,glass)
    g.box(x+1.7,6,z+.42,1.85,3.9,.66,iron)
    g.wall([x+.8,z+.8],[x+2.6,z+.8],4.23,7.77,white,board,sign(2))
    g.box(x,5.66,z,.37,11.32,.4,trim)
  }
  g.box(114.5,4.37,27.7,15,.34,2.2,iron,g.m.solid,-.2)
  for(let j=0;j<3;j++) {
    const x=107.1+j*4.4, z=56.9+j*.926
    g.wall([x+4,z+.85],[x,z],.5,9.94,white,glass)
    g.box(x,5.2,z,.53,10.4,.53,trim)
  }
  for (const z of [29.5,52.9]) {
    for(let i=0;i<3;i++) {
      const x=130+i*5.5
      g.box(x,.46,z,3.8,.19,.83,0x8e5e41)
      g.box(x,.74,z+.4,3.8,.6,.12,0xb5835b)
      for(const dx of [-1.4,1.4])g.box(x+dx,.2,z,.26,.4,.69,iron)
    }
  }
  for(const x of [-46,55]) {
    g.wash(x,.13,72,15,7,0xffc47a)
    g.quad([x-5,18,70.09],[x+5,18,70.09],[x+5,0,70.09],[x-5,0,70.09],0xfc9b45,g.m.pool)
  }

  return g.finish('Nationwide Arena',489,1751,.144)
}
