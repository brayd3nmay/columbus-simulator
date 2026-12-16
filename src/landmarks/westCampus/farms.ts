import { band, curtain, door, solar, steel, vent } from './atlas'
import { back, cream, frame, iron, left, lintel, right, sides, slate, trim, type District, type Site } from './geometry'

/** Waterman farm roofs north of the classroom complex. The pump house
 * and enCORE use different sites, but share the same shed details. */
export function pump(s:Site){
  s.block(0,0,9.944,12.59,4.257,steel,-1.661,0xe1c9a2)
  s.ridge(0,0,10.291,12.93,4.251,7.995,steel,0xbd5541,steel)
  s.main.strip(s.face(0,-6.351,back),0,.051,.103,5.456,3.849,steel)
  s.main.box(s.f,.875,7.626,-.781,.776,2.811,.764,lintel)
  s.near.box(s.f,.875,9.067,-.781,.943,.187,.911,iron)
  s.sideDoor(s.face(-5.073,-4.062,left),1.453)
  for(const k of sides)s.near.strip(s.face(0,k*6.529,k===1?0:back),0,5.146,.073,1.267,1.315,vent)
}

export function encore(s:Site){
  s.block(-1.426,.143,8.677,9.804,3.591,curtain,-.873)
  s.block(3.765,-1.683,4.795,6.783,3.556,steel,-.645)
  s.main.box(s.f,0,.133,0,12.481,.674,11.12,0x9a755b)
  s.main.box(s.f,0,3.57,0,12.79,.29,11.578,cream)
  for(let j=0;j<4;j++){
    const f=s.face(0,0,j*90),w=j%2?10.734:12.378,z=j%2?6.183:5.417
    s.main.box(f,0,3.307,z,w+.339,.65,.13,cream)
    for(let k=0;k<4;k++){
      const x=w*(k/3-.5)
      s.main.box(f,x,1.781,z,.421,3.946,.419,cream)
      s.near.box(f,x,3.489,z+.24,.191,.821,.086,slate)
    }
    for(let k=1;k<13;k++)s.near.box(f,w*(k/13-.5),3.298,z+.091,.061,.633,.063,slate)
  }
  for(const k of sides){
    const z=k>0?5.428:-5.469
    s.main.strip(s.face(-.242,z,k===1?0:back),0,.459,.072,2.693,2.718,curtain)
  }
  for(const k of [-1,1]){
    const z0=k<0?-5.445:.221,z1=z0+5.219
    for(let j=0;j<5;j++){
      if(k<0&&j===3)continue
      const x=-5.812+2.31*j
      s.main.quad(s.f(x,3.828,z1),s.f(x+2.236,3.828,z1),s.f(x+2.236,4.538,z0),s.f(x,4.538,z0),0xffffff,solar)
      s.near.box(s.f,x+1.104,4.128,z0,2.276,.705,.083,trim)
    }
  }
  const entry=s.face(4.091,1.724)
  s.main.strip(entry,0,.404,.197,2.091,2.573,door)
  s.label(s.face(-.219,5.555),'enCORE',0,3.156,.039,1.721,.349)
  for(let i=0;i<3;i++)s.near.box(s.f,4.091,.159-i*.094,5.714+i*.326,2.947,.484-i*.1,.346,0xb38660)
  for(let j=0;j<7;j++)s.shrub(s.f,-6.813+j*1.237,6.71,.913,j%3===1)
}

function turf(s:Site){
  s.outline(3.457,steel,0xe8e8df)
  s.ridge(-12.436,-3.436,14.23,17.772,3.451,6.181,steel,0xb3a197,steel,right)
  s.ridge(8.698,-3.258,17.661,25.318,3.439,8.062,steel,0x8c8583,steel,right)
  s.ridge(8.372,6.538,9.574,10.961,3.406,6.153,steel,0x8c8583,steel)
  s.ridge(-11.623,4.201,4.825,4.999,3.441,4.946,steel,0xb3a197,steel)
  s.sideDoor(s.face(-11.045,6.747))
  s.sideDoor(s.face(9.474,11.957))
  s.main.strip(s.face(21.329,-3.254,right),0,.053,.065,4.719,3.277,vent)
  s.label(s.face(8.438,12.077),'TURFGRASS FOUNDATION',0,3.704,.024,4.947,.611)
  s.windows(s.face(-12.443,-10.436,back),3,13.262,1.312,1.217,1,0,band,.665)
}

export function farmyards(d:District){
  turf(d.parcel('turf'))
  const shed=d.parcel('turfShed')
  shed.block(0,0,8.041,26.27,3.462,steel)
  shed.ridge(0,0,8.363,26.56,3.423,4.254,steel,0xbcc3c2,steel)
  const f=shed.face(4.141,0,right)
  for(const x of [-7.684,-1.131,5.421]){
    shed.main.strip(f,x,.054,.061,5.472,3.065,steel,1,x>0?0xecebe1:0xd8d9d0)
    shed.near.box(f,x,3.148,.161,5.723,.147,.286,slate)
  }
  shed.sideDoor(frame(f,10.984,0),1.387)
  const pole=d.parcel('poleBarn')
  pole.block(0,9.215,5.735,7.336,3.921,steel,-1.194,0xc5bbb1)
  pole.ridge(0,9.215,5.982,7.764,3.89,5.278,steel,0xc09984,steel)
  pole.main.box(pole.f,-2.825,1.306,-3.487,.195,4.468,18.458,0x65584c)
  pole.main.quad(pole.f(-3.058,3.621,-13.072),pole.f(3.119,2.791,-13.072),
    pole.f(3.119,2.791,5.799),pole.f(-3.058,3.621,5.799),0xb18166,steel)
  for(let i=0;i<6;i++)pole.near.box(pole.f,2.812,1.151,-12.712+3.637*i,.157,3.448,.149,0x66584b)
  const store=d.parcel('storage')
  store.block(0,0,13.582,24.327,4.514,steel,-2.183,0xedd6b3)
  store.ridge(0,0,13.966,24.678,4.493,6.625,steel,cream,steel)
  for(const k of sides){
    const f=store.face(k*6.843,0,k*90)
    store.main.strip(f,-2.362,.054,.073,7.761,4.214,steel,1,0xb15c51)
    for(const x of [-11.761,-6.266,1.614,11.757])store.near.box(f,x,1.972,.066,.228,5.067,.244,0x934335)
    store.near.box(f,0,4.56,.072,24.709,.265,.273,0x913932)
  }
}

