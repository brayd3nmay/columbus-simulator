import { brick, curtain, door, single, steel, stone, tall, vent, window } from './atlas'
import { back, clay, cream, frame, iron, left, lintel, right, sides, slate, trim, type District, type Site } from './geometry'

/** Veterinary Medical Center, the attached Galbreath pavilion and the
 * light-coloured reception wing off Vernon L. Tharp Street. */
function hospital(s:Site){
  s.outline(5.102)
  s.block(25.461,-23.412,56.539,22.062,11.172,brick,5.077)
  s.block(37.527,7.752,32.383,41.119,10.848,brick,5.087)
  s.block(1.824,-.58,9.215,49.844,10.817,steel,5.084)
  s.block(10.022,23.502,24.108,8.947,10.754,steel,5.093)
  s.coping(25.461,-23.412,56.539,22.062,11.189)
  s.coping(37.527,7.752,32.383,41.119,10.869)
  s.block(59.08,-2.539,11.645,21.186,7.452,steel,5.086)
  for(let i=0;i<6;i++)s.air(1.728,-29.522+8.907*i,11.22,5.092,6.845,.984)
  s.air(14.495,2.887,5.116,7.314,21.843,4.281)
  s.air(19.274,-27.545,11.177,7.324,3.832,1.258)
  s.air(40.663,-31,11.177,6.176,2.861,1.102)
  s.air(28.363,23.914,10.884,6.34,3.724,1.171)
  for(const v of [-28,2.52,15.73])s.air(-30.207,v,5.107,3.469,2.194,.87)
  s.windows(s.face(-30.17,-46.563,back),5,22.629,1.133,2.27,1,0,window,.761,.978)
  s.windows(s.face(4.179,43.555),3,13.726,1.413,1.946)
  s.windows(s.face(40.074,53.125),11,47.672,1.343,2.016,1,0,tall,.586)
  s.windows(s.face(96.455,-21.279,right),12,46.92,1.313,2.112,1,0,tall,.717,1.53)
  const north=s.face(25.736,-34.542,back)
  s.label(north,'VETERINARY MEDICAL CENTER',-8.822,7.931,.145,23.417,1.899)
  for(const k of sides){
    s.near.box(north,27.968*k,8.114,.115,.327,6.197,.38,clay)
  }
  const lobby=s.face(47.861,-47.674,back)
  s.main.strip(lobby,0,.354,.134,66.514,4.068,curtain,9)
  s.main.box(lobby,0,4.571,1.257,67.371,.463,3.044,trim)
  for(let j=-7;j<=7;j++)s.near.box(lobby,j*4.337,1.799,.235,.169,5.168,.327,iron)
  s.portal(frame(lobby,-.734,.31),'SMALL ANIMAL HOSPITAL',7.637,.098,2.356)
  s.sideDoor(s.face(8.672,-45.528,back),3.034)
  s.sideDoor(s.face(7.877,45.176))
  // Staggered edges of the covered drop-off.
  for(const v of [0,.324]){
    s.main.quad(lobby(-6.302,4.626+v,2.245),lobby(5.34,4.626+v,2.245),lobby(4.844,5.996+v,13.982),lobby(-1.672,5.996+v,13.982),0xd5dadd)
  }
  s.main.box(lobby,1.586,6.151,13.974,6.623,.338,.181,trim)
  for(const x of [-.821,4.092]){
    s.near.box(lobby,x,2.464,12.433,.243,6.657,.244,iron)
    s.near.slat(lobby(x,3.573,12.433),lobby(x,5.938,13.866),.236,trim)
  }
  s.path(lobby,8.673,16.947)
  for(let j=0;j<23;j++){
    const x=-25.671+j*2.299
    if(Math.abs(x)<5.344)continue
    s.shrub(lobby,x,4.721+3.164*Math.cos(x*.164),.97+.163*Math.sin(x),j%4===0)
    s.shrub(lobby,x+1.025,4.689+3.241*Math.cos(x*.158),.782)
  }

  const equine=s.face(-68.938,-59.592,back)
  s.block(-68.737,-31.696,9.311,53.772,8.544,brick,5.071)
  s.block(-56.882,-32.065,10.063,53.47,8.657,brick,5.093)
  for(const x of [-68.768,-56.872])s.ridge(x,-32.072,10.784,54.895,8.688,10.484,steel,slate)
  for(const z of [-54.124,-12.087]){
    s.block(-80.412,z,34.328,9.414,5.907,brick,5.065)
    s.ridge(-80.412,z,9.48,34.517,5.907,7.862,steel,slate,brick,right)
  }
  s.main.strip(equine,0,.066,.126,6.833,6.134,vent)
  s.label(equine,'GALBREATH EQUINE CENTER',0,6.375,.141,8.576,.992)
  s.path(equine,10.46,9.481,.141)
  for(const k of [-1,0,1]){
    const x=k*5.493,r=k?1.106:3.369,y=k?3.285:5.427
    if(k)s.main.strip(equine,x,.037,.149,2.008,3.873,door)
    for(let j=0;j<10;j++){
      const a=j*Math.PI/10,b=(j+1)*Math.PI/10
      const at=(t:number,q:number)=>equine(x+(r+q)*Math.cos(t),y+(k?.783:.929)*Math.sin(t)+q*.6,.218)
      s.near.quad(at(a,0),at(b,0),at(b,.272),at(a,.272),clay)
    }
    for(const sign of sides)s.near.box(equine,x+sign*r,y/2,.203,.271,y,.316,clay)
  }
  s.ribbon(frame(equine,16.346,.028),21.215,2.714,1.591)
  s.ribbon(s.face(-97.82,-33.43,left),45.75,2.231,1.496)
}

function arena(s:Site) {
  s.outline(4.186,steel,0x6c7276)
  const f=s.face(-.033,5.294,8)
  const w=28.147,d=40.476
  for(const k of sides){
    s.main.facade(frame(f,k*w/2,0,k*90),0,0,d,3.912,7.445,steel,0x6a7175)
    s.main.facade(frame(f,0,k*d/2,k===1?0:back),0,0,w,3.913,7.449,steel,0x5a666d)
    const side=frame(f,k*w*.5,0,k*90)
    for(let i=-3;i<=3;i++)s.near.box(side,i*5.417,3.435,.152,.267,8.432,.386,iron)
    s.main.strip(side,0,0,.295,6.276,5.457,vent)
    s.main.box(side,0,5.603,.932,7.374,.251,2.244,slate)
  }
  s.ridge(-.033,5.294,28.211,40.883,7.436,10.303,steel,0xe4e6e4,steel,8)
  s.label(frame(f,w/2,-10,right),'EQUINE ARENA',0,3.491,.376,5.265,.795)
}

function stanton(s:Site) {
  s.outline(4.511,brick)
  s.block(-1.233,1.138,27.351,58.976,9.677,brick,4.456)
  s.coping(-1.233,1.138,27.351,58.976,9.714,trim)
  const f=s.face(-14.88,1.176,left)
  s.ribbon(f,56.258,.144,4.081,.184,curtain)
  for(const x of [-24.426,-18.329,-7.645,6.281,14.897,24.537]){
    s.main.strip(f,x,4.78,.163,x< -10?3.714:2.371,4.692,tall)
  }
  s.main.box(f,0,4.465,.667,59.092,.475,1.638,iron)
  const entry=frame(f,-.234,.28)
  s.portal(entry,'',5.482,.06,1.45)
  const north=s.face(3.266,-29.223,back)
  s.main.box(north,0,2.102,-.256,7.892,4.596,1.472,0x293641)
  s.portal(frame(north,0,.498),'',4.396,.091,1.545)
  s.path(north,5.372,9.184)
  s.path(entry,4.056,10.715)
  for(let i=0;i<5;i++)s.shrub(f,-5.582-1.478*i,1.894,.716)
  for(const k of sides){
    s.main.box(f,k*27.33,6.904,.189,4.581,4.956,.811,trim)
    s.main.strip(f,k*27.33,4.846,.624,4.139,4.256,tall)
    s.near.box(f,k*24.938,4.739,.389,.18,9.771,.758,iron)
  }
  s.label(f,'FRANK STANTON VETERINARY CLINIC',-1.948,6.731,.276,12.455,1.334)
  for(const k of sides){
    const end=s.face(-1.288,k>0?30.659:-28.451,k===1?0:back)
    s.main.strip(end,8.54*k,.862,.067,8.725,8.528,curtain)
    s.main.box(end,8.892*k,4.469,.426,9.34,.482,1.09,iron)
  }
  s.windows(s.face(12.536,1.146,right),9,51.24,5.052,3.922,1,0,tall,.505)
  for(const z of [-17.269,1.461,14.743])s.air(1.098,z,9.689,3.946,2.745,.981)
}

function goss(s:Site) {
  s.outline(7.189)
  s.block(-.406,13.016,50.472,26.618,10.257,brick,7.167)
  s.block(14.685,-5.768,20.914,15.597,10.314,brick,7.17)
  s.block(-23.109,-5.534,11.813,12.447,10.294,brick,7.152)
  s.block(11.848,17.325,9.528,6.995,14.246,steel,10.212)
  s.coping(-.406,13.016,50.472,26.618,10.29)
  s.air(-13.063,19.518,10.284,4.716,4.268,1.443)
  s.air(-15.861,-20.399,7.217,4.669,4.069,1.314)
  const east=s.face(28.938,.983,right)
  s.block(26.517,.985,5.265,6.544,10.697,stone,7.116)
  s.main.strip(east,0,3.201,.316,5.866,6.936,curtain)
  for(const k of sides)s.main.box(east,k*.978,6.683,.43,.763,7.144,.578,cream)
  s.portal(frame(east,0,.362),'GOSS LABORATORY',4.254,.115,.813)
  s.path(east,3.284,12.833)
  s.sideDoor(s.face(-25.824,2.04,left))
  s.sideDoor(s.face(-18.52,-26.573,back))
  s.sideDoor(s.face(16.784,-13.743,back))
  for(let i=0;i<3;i++)for(const k of sides)s.shrub(east,k*(4.215+1.564*i),.73,.766)
  const flank=s.face(25.121,4.681,right)
  for(const k of sides)s.windows(frame(flank,k*11.389,0),4,13.363,1.828,2.061,2,3.96,single,.529,.124)
  s.windows(s.face(-.5,26.415),12,46.841,.942,2.245,2,4.1,single,.431)
  s.windows(s.face(-25.791,13.39,left),6,22.576,1.331,2.037,2,4.06,single,.444)
  s.windows(s.face(12.193,-13.577,back),6,22.146,1.287,2.417,2,4.152,single,.457)
}

function sisson(s:Site) {
  s.outline(7.603)
  s.block(-21.576,-2.817,7.834,49.004,9.283,brick,7.525)
  s.ridge(-21.576,-2.817,8.167,49.327,9.262,10.984,steel,slate)
  s.coping(3.581,-1.11,43.242,46.567,7.66)
  const f=s.face(-25.553,-2.79,left)
  const entry=frame(f,-8.79,0)
  s.windows(frame(f,-18.041,0),3,11.526,2.734,2.259,1,0,tall,.745)
  s.windows(frame(f,9.007,0),8,28.166,2.734,2.259,1,0,tall,.745)
  for(const k of sides){
    s.main.box(entry,k*3.135,4.609,.349,.615,10.334,.836,clay)
    s.main.box(f,k*16.668,7.561,-1.531,1.745,8.449,1.995,clay)
    s.near.box(f,k*16.668,11.664,-1.531,1.977,.292,2.224,lintel)
  }
  for(const y of [1.353,7.356,9.196])s.main.box(f,0,y,.117,49.57,.252,.369,cream)
  s.main.strip(entry,0,3.544,.243,5.577,4.49,tall)
  s.ridge(-22.572,-11.581,6.536,6.921,9.206,11.859,steel,slate,brick,left)
  s.portal(frame(entry,0,.521),'SISSON HALL',3.836,1.577,.98)
  s.path(entry,3.482,5.682)
  for(let i=0;i<12;i++){
    const x=(i-5.5)*3.29
    if(Math.abs(x+8.79)>3.72)s.shrub(f,x,1.606,.727)
  }
  s.windows(s.face(25.511,1.728,right),10,45.881,2.145,2.262,1,0,window,.673)
  s.windows(s.face(3.287,-24.568,back),9,39.118,2.247,2.226)
  s.windows(s.face(-7.348,22.332),6,23.749,2.247,2.22)
  s.sideDoor(s.face(-5.865,-24.771,back))
  s.sideDoor(s.face(25.725,9.121,right))
  for(const z of [-16.663,-8.821,-1.568])s.air(12.976,z,7.639,4.923,6.11,2.455)
  s.air(3.953,-4.257,7.655,7.137,8.719,4.527)
}

function academic(s:Site) {
  s.outline(4.868)
  // The connectors stay low where they reach Goss and Sisson. The central
  // ridge is over 26 m above the courtyard in the 2022 LiDAR profile.
  s.block(6.308,14.314,67.914,23.384,19.447,brick,4.846)
  s.ridge(6.308,14.314,24.03,68.715,19.387,26.781,steel,slate,brick,right)
  for(const [x,z,w,d] of [[-26.642,-8.019,23.219,21.892],[39.886,-8.546,23.691,20.496]]){
    s.block(x,z,w,d,6.335,brick,4.819)
    s.ridge(x,z,w+.123,d+.184,6.334,10.452,steel,slate)
    s.windows(s.face(x,z-d/2-.136,back),5,w-2.219,1.513,2.056,1,0,tall,.766)
  }
  s.windows(s.face(-53.589,-19.497,back),7,24.394,1.973,1.998,1,0,tall,.696)
  s.sideDoor(s.face(-37.464,7.288,-35))
  s.sideDoor(s.face(50.173,7.761,42))
  const north=s.face(6.316,2.53,back)
  const south=s.face(6.293,26.166)
  s.windows(s.face(1.978,28.782),7,35.481,.952,2.634,1,0,tall,.728)
  s.windows(s.face(30.287,31.272),4,18.433,1.123,2.721,1,0,tall,.74)
  for(const front of [north,south]){
    const sign=front===south?1:-1
    const entry=frame(front,sign*19.727,sign<0?.242:4.156)
    for(let j=-5;j<=5;j++){
      const x=j*5.896
      if(Math.abs(x-sign*19.727)<5.4)continue
      s.windows(frame(front,x,0),1,5.476,6.794,2.139,3,3.769,window,.92,.125)
      s.main.strip(front,x,.476,.152,4.939,5.349,curtain)
      s.main.box(front,x+2.872,9.274,.215,.446,20.017,.615,clay)
    }
    s.main.box(entry,0,9.226,.754,9.221,20.497,1.851,clay)
    if(sign>0)s.main.box(entry,0,11.912,-1.763,9.221,15.176,5.056,clay)
    const span=sign>0?14.432:10.844
    s.ridge(26.022,sign>0?24.774:5.969,9.27,span,19.448,24.013,steel,slate)
    s.near.strip(entry,0,18.437,1.731,.27,2.118,stone)
    s.main.box(entry,0,7.327,1.773,7.216,15.842,.311,cream)
    s.main.strip(entry,0,3.568,1.977,6.442,11.038,curtain)
    s.portal(frame(entry,0,2.006),'VETERINARY MEDICINE',5.068,.342,.906)
    s.path(entry,3.633,sign>0?4.172:24.527,3.266)
    for(let j=0;j<14;j++)s.shrub(front,sign*(12.754-j*1.684),sign>0?4.13:2.822,.833,j%4===0)
    for(const k of sides){
      s.main.box(front,k*31.842,20.243,-9.172,2.081,7.717,1.519,clay)
      s.near.box(front,k*31.842,24.208,-9.172,2.375,.217,1.783,cream)
    }
    s.near.box(front,0,19.272,.11,68.563,.353,.611,lintel)
  }
  for(const k of sides)s.windows(s.face(6.308+34.065*k,14.32,k*90),4,20.317,3.561,2.135,4,3.788,tall,.627)
}

export function veterinary(d:District) {
  hospital(d.parcel('hospital'))
  arena(d.parcel('arena'))
  stanton(d.parcel('stanton'))
  goss(d.parcel('goss'))
  sisson(d.parcel('sisson'))
  academic(d.parcel('academic'))
}
