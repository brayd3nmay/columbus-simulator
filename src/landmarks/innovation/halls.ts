import { type Wall } from '../medical/geometry'
import { brick, glass, masonry, panel } from '../medical/surfaces'
import { type Lot, steel, silver, snow, entry } from './frame'

const sand=0xb69c79
const cocoa=0x957553
const chocolate=0x705648
const mortar=0xada395
const brown=0x5f514c
const roof=0x97989a

// The paired entrances, deeply inset glazing and uninterrupted brick fascia
// are the most conspicuous parts of the low Pressey Hall envelope.
export function pressey(l:Lot){
  const m=l.core,d=l.near
  const base=m.box(-30.697,-29.129,30.695,29.169,l.foot,3.731,
    w=>glass(Math.round(w.length/1.49),1,0x3e494d,.547))
  for(const [i,w] of base.entries()){
    const near=d.near(w),n=8,pitch=w.length/n
    w.strip(-.478,.383,.083,brick(0x91806c))
    for(let j=0;j<=n;j++){
      const u=j*pitch
      const width=j===0||j===n?1.159:1.273
      w.project(u,width,-.314,3.77,.538,brick(sand),-.396)
      const center=(j+.5)*pitch
      if(j<n){
        near.project(center,pitch-width-.057,.088,.421,.958,0xb6af9d)
        near.face(center,pitch-width,.478,.599,.102,0xcfc9bc)
        near.face(center,pitch-width,3.23,3.509,.141,brown)
      }
    }
    const main=i===0||i===2
    const u=main?w.length*.5:(i===1?.754:.75)*w.length
    entry(l,w,u,main?'PRESSEY HALL':'',main?6.128:4.181,1.576,0,.609,brown)
    near.strip(-.618,.168,.23,mortar)
  }
  const upper=m.box(-31.83,-30.114,31.819,30.035,3.519,5.418,brick(sand),roof)
  for(const edge of upper){
    edge.strip(5.375,5.534,.077,0x706b65)
    edge.strip(3.519,3.598,.069,0xc7b99d)
  }
  l.plant(-25,19,5.425,10.215,4.962,1.13)
  l.plant(-27.096,14.55,5.425,5.145,3.128,1.425)
  l.plant(18.371,14.11,5.425,6.543,2.4)
  l.plant(-24.083,-19.622,5.415,6.072,3.247,1.298)
  d.box(3.18,-25.786,4.041,18.71,5.395,5.578,brown)
  d.box(-22.313,17.975,3.641,18.623,5.396,5.576,brown)
  m.box(4.082,-29.672,9.403,-24.495,5.362,6.981,brick(cocoa))
  for(const z of [-34.576,29.038])l.pad(-11.728,z,9.073,z+5.328)
  l.pad(-34.975,-31.021,-30.976,31.197)
  l.pad(30.844,-31.031,34.927,31.192)
}

export function mount(l:Lot){
  const m=l.core,d=l.near
  const walls=m.prism(l.outline,l.foot,13.345,w=>w.length>15
    ?masonry(0x957055,Math.round(w.length/6.57),3,.36,.511,.78)
    :brick(cocoa),0xbdb9ae)
  for(const w of walls){
    w.strip(13.264,13.463,.092,steel)
    if(w.length>11)d.near(w).strip(-.221,.505,.134,0x786e67)
  }
  const entryWing=m.box(-5.87,19.037,6.348,20.004,l.foot,13.663,brick(0x825b3e),0xadaba6)
  const w=entryWing[2]
  w.face(6.109,10.309,4.647,11.348,.052,glass(7,2,0x47494b))
  w.project(6.147,10.677,11.379,13.981,.268,panel(0x655957,19,1))
  const threshold=l.b.grade(...l.at([.21,20.67]))-l.b.core.level
  entry(l,w,6.121,'MOUNT HALL',7.108,3.061,threshold)
  for(const j of [-1,1])d.round(.23+j*4.021,22.539,.126,-.156,3.586+threshold,steel)
  l.pad(-4.782,19.088,4.752,30.894)
  for(let j=0;j<7;j++){
    const x=-12.613+j*.625
    for(const z of [24.106,25.127])l.ground.round(x,z,.036,.047,.915,steel,5)
    l.ground.box(x-.033,24.106,x+.032,25.128,.877,.939,steel)
  }
  const east=m.wall([34.142,-8.36],[34.142,8.535])
  for(const u of [1.863,14.952])entry(l,east,u,'',3.56,.95)
  m.box(-6.084,-10.553,5.811,10.042,13.338,16.574,panel(0x908d81,8,2))
  l.plant(-17.016,-8.15,13.366,5.067,16.398,1.297)
  l.plant(7.853,-8.712,13.37,5,16.007,1.541)
  l.plant(16.9,-13.026,13.36,10,3.77,.936)
  d.box(-11.62,6.241,8.124,7.062,13.35,13.97,0x858587)
}

export function scott(l:Lot){
  const m=l.core
  const walls=m.prism(l.outline,l.foot,6.443,brick(0xb0926f),0xafaeb1)
  for(const w of walls){
    if(w.length>16){
      w.face(w.length*.5,w.length-2.32,1.034,3.42,.08,glass(Math.floor(w.length/2.6),1,0x3b3637,.427))
      w.project(.5*w.length,w.length-2.016,3.31,3.64,.739,chocolate)
    }
  }
  m.box(-20.102,-13.161,18.379,-2.837,6.419,9.539,brick(sand),roof)
  m.box(-20.624,17.613,17.315,28.283,6.401,9.564,brick(sand),roof)
  const core=m.box(-11.927,-2.838,11.343,28.327,6.361,12.142,brick(sand),0x938c80)
  for(const w of core)w.strip(11.959,12.353,.064,0x62584f)
  m.box(11.327,-3.723,20.539,18.431,6.37,8.93,brick(cocoa),roof)
  const wall=m.wall([20.877,-3.311],[20.877,17.302])
  entry(l,wall,13.4,'SCOTT HALL',5.331,2.34)
  l.pad(20.494,4.95,24.128,15.904)
  l.plant(-10.981,-27.542,6.463,15.213,12.287,.936)
  l.plant(13.21,2.687,8.958,5.241,10.447,1.376)
}

export function rightmire(l:Lot){
  const m=l.core
  m.prism(l.outline,l.foot,4.081,brick(cocoa),roof)
  const wings=m.box(-25.481,-32.24,17.694,32.482,4.061,8.78,brick(sand),0xb5b1ac)
  for(const [idx,w] of wings.entries()){
    w.strip(8.67,8.897,.074,0x635e55)
    if(idx%2===1){
      const u=w.length*.5
      w.face(u,28.312,4.46,8.132,.078,glass(17,1,0x333837))
      for(let i=-3;i<=3;i++)w.project(u+i*4.753,.665,4.153,8.764,.19,brick(cocoa))
    }else{
      for(const u of [8.22,34.333])w.face(u,1.659,4.026,8.331,.047,glass(1,1,0x415664))
    }
  }
  const entryWing=m.box(17.639,-2.631,24.031,21.667,-1.871,4.238,w=>glass(Math.ceil(w.length/1.341),1,0x243035),0x655f58)
  entry(l,entryWing[1],17.449,'RIGHTMIRE HALL',5.68,2.12,0,1.724,0x3e4143)
  m.box(16.428,8.51,26.038,12.591,3.698,5.177,brick(sand))
  m.box(14.307,7.721,18.365,10.096,-.383,11.664,brick(sand))
  l.pad(23.664,9.87,34.831,20.8)
  for(const z of [10.21,20.17]){
    l.ground.box(25.64,z,32.187,z+.33,.069,.47,brick(sand))
    l.ground.box(25.594,z-.014,32.256,z+.359,.446,.57,mortar)
  }
  m.box(-25.101,-13.726,-13.053,15.988,8.769,13.27,brick(cocoa),0x494d56)
  for(const z of [-12.354,-3.047,6.761]){
    l.plant(-10.076,z,8.778,9.637,7.75,1.395)
    l.plant(3.781,z,8.827,6.947,6.03,1.331)
  }
  l.near.box(.272,-14.873,1.538,16.425,8.765,9.424,0x64717c)
}

export function bevis(l:Lot){
  const m=l.core
  const walls=m.prism(l.outline,l.foot,13.17,w=>w.length>=6.84
    ?masonry(0xb87557,Math.max(2,Math.round(w.length/3.587)),3,.42,.439,.56)
    :brick(0xb87557),0xa8a59d)
  for(const w of walls){
    w.strip(.015,2.37,.086,brick(0xcebc9c))
    w.strip(13.012,13.236,.103,snow)
  }
  m.box(1.04,-15.076,21.144,13.234,13.161,17.093,brick(0xab694e),0xb7afa9)
  for(const z of [-20.36,13.118])m.box(-13.98,z,12.848,z+6.449,13.155,15.951,brick(0x915b4a),0x666768)
  for(const q of [-1,1]){
    for(const side of [-1,1]){
      const z=q*12.251,x=21.835*side
      const w=m.wall([x,z-side*3.629],[x,z+side*3.629])
      w.project(3.629,6.196,l.foot,13.831,.49,0xd7ccbc,-1.989)
      w.face(3.629,5.487,3.457,13.47,.561,glass(3,2,0x374653,.554))
      for(const offset of [-1.132,1.132])w.project(3.629+offset,.572,3.203,13.678,.781,0xddd4c4)
      entry(l,w,3.629,'BEVIS HALL',4.427,2.289,0,.653)
      if(side===1)m.box(15.25,z-3.084,21.13,z+3.088,13.088,20.49,brick(0xa26a50),0x9b9586)
    }
  }
  l.plant(-11.986,-8.351,13.19,9.789,17.237,1.213)
}

function ribbons(l:Lot,w:Wall){
  if(w.length<10)return
  const n=Math.max(2,Math.round(w.length/10.461)),pitch=w.length/n
  for(let i=0;i<n;i++){
    const u=(i+.5)*pitch
    for(const y of [.645,4.488]){
      w.face(u,pitch-.605,y,y+1.257,.05,glass(5,1,0x292928,.68))
      l.near.near(w).project(u,pitch-.548,y-.113,y+.041,.209,0x7a7369)
    }
  }
}

export function blankenship(l:Lot){
  const m=l.core,d=l.near
  const main=m.box(-30.715,-20.411,24.671,26.517,l.foot,7.39,brick(cocoa),0xc9c8c0)
  for(const w of main){ribbons(l,w);w.strip(7.259,7.497,.085,0x585353)}
  const porch=m.box(-3.12,-26.515,6.58,-19.938,l.foot,4.231,brick(0x9a7954),brown)[0]
  porch.project(4.85,7.584,-.24,3.452,.133,0x29292c)
  entry(l,porch,4.851,'BLANKENSHIP HALL',6.441,1.307,0,.193,brown)
  porch.project(4.85,10.041,3.644,4.518,.82,0x564d44)
  const side=m.box(24.52,-3.841,30.814,9.881,l.foot,4.23,brick(cocoa),0xc6c5bd)[1]
  entry(l,side,3.236,'',4.039,1.479)
  l.pad(-4.455,-33.046,7.71,-26.134)
  for(const x of [-10.38,9.33,16.227]){
    const p=l.ground
    for(let j=0;j<6;j++){
      const a=x+j*.783
      p.round(a,-25.95,.517,.1,.612+Math.sin(a)*.074,j%2?0x417028:0x4e792e)
    }
  }
  for(const [x,z] of [[-17.744,9.845],[2.113,8.371],[10.437,-10.111]])l.plant(x,z,7.437,5.07,3.151,1.328)
  d.round(9.063,-29.882,.093,l.foot,9.63,silver)
  d.round(9.063,-29.882,.139,9.607,9.779,0xd9b669)
  const flag=d.wall([9.194,-29.886],[11.614,-30.208])
  const back=d.wall(flag.b,flag.a)
  for(let j=0;j<13;j++)for(const w of [flag,back])w.strip(7.744+j*.119,7.744+(j+1)*.119,.016,j%2?snow:0xaf3240)
  flag.face(.562,1.108,8.455,9.291,.032,0x263f66)
  back.face(back.length-.562,1.108,8.455,9.291,.032,0x263f66)
}
