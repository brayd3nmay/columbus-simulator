import { blockO } from '../medical/features'
import { type Wall, ring } from '../medical/geometry'
import { brick, glass, glow, panel } from '../medical/surfaces'
import { type Lot, steel, silver, snow, entry, banded } from './frame'

const charcoal=0x44484c
const deep=0x232f3d
const warm=0x49494c
const title='PELOTONIA RESEARCH CENTER'
const university='THE OHIO STATE UNIVERSITY'

// Alternate the deep brick pilasters with narrow frames carrying the louvers.
// The spandrels and inset glass line up with the five occupied levels.
function labs(l:Lot,w:Wall,bays:number){
  const d=l.near.near(w)
  const span=w.length/bays
  w.strip(.05,24.69,.08,glass(2*bays,5,0x315063,.83))
  for(let i=0;i<=bays;i++){
    const main=i%2===0, u=i*span
    const wide=main?.55:.332
    w.face(u,wide,-.245,24.96,.2,brick(charcoal))
    if(main)d.project(u,wide,-.08,25.22,.542,brick(warm),.14)
    else d.project(u,.094,.08,24.73,.286,0x767e84,.12)
  }
  for(let i=0;i<5;i++){
    const y=4.94*(i+1)
    w.strip(y-.75,y+.16,.122,brick(charcoal))
    d.strip(y-.82,y-.713,.273,deep)
    d.strip(y-.14,y+.04,.171,0x5e636e)
    d.strip(y-1.596,y-1.54,.156,silver)
    if(i!==0){
      for(let j=0;j<3;j++)d.strip(y-1.41+j*.176,y-1.341+j*.176,.189,0x83929c)
    }
    for(let j=0;j<bays;j+=2){
      const u=(j+.5)*span
      d.project(u,span-.42,y-1.577,y-1.444,.635,steel,.095)
    }
  }
  w.strip(24.96,26.05,.091,brick(charcoal))
  w.strip(26.05,26.26,.119,0x68737c)
  d.strip(.01,.272,.119,charcoal)
}
function crown(l:Lot,w:Wall,center:number){
  const d=l.near.near(w)
  banded(d,26.6,30.46,.458,0x3d464f,.04,.06)
  blockO(w,center+9.89,28.46,3.12,.165)
  w.label(university,center-1.64,18.62,28.47,1.39,.181,'#fffef4')
}

function court(l:Lot){
  // Circular birch beds, café tables, and the path through the main plaza.
  const p=l.ground
  l.pad(-19.3,-30,30.1,-8.2,0xaba598,1.655)
  l.pad(-15,-35.3,15,-30,0xb0a99d,1.655)
  l.pad(-49,-14.8,-19.3,-7.2)
  l.pad(-52,-29.25,-46.2,30.2)
  l.pad(-10,28.9,49,55.02,0xccc7bd,3.03)
  l.pad(47.55,-9,51.4,30)
  // The loading court sits over three metres below the planted plaza.
  const retaining=l.core.box(29.839,-40.414,36.814,-10.61,-3.873,.224,
    w=>panel(0xc3bfb5,Math.ceil(w.length/2.017),2),0xb3ada0)
  l.core.box(36.743,-14.47,48.031,-9.127,-3.784,.213,panel(0xb7b4ad,6,2),0xbab5ab)
  const parapet=retaining[1]
  parapet.project(14.849,29.65,1.217,1.284,.03,silver,-.126)
  for(let i=0;i<=20;i++)parapet.project(i*1.481,.061,.156,1.261,-.012,steel,-.092)
  for(let i=0;i<3;i++)parapet.face(14.849,29.61,.467+i*.24,.498+i*.24,-.067,steel)
  l.pad(36.81,-37.688,49.34,-14.339,0xb4ada5,1.655)
  l.pad(14.89,-44.11,30.065,-30,0xada69a,1.655,.107)
  l.pad(51.4,-4,57,55.1,0x605e61,9,.083)
  l.bollards(-49.87,-5.75,0,2.53,7)
  l.bollards(-49.88,13.48,0,2.54,7)
  for(const [x,z,radius] of beds){
    p.round(x,z,radius,.09,.27,0xbbc2bf,16)
    p.cap(ring(x,z,radius-.115),.315,0x577637)
    for(let i=0;i<8;i++){
      const a=i*Math.PI*.25
      p.round(x+Math.sin(a)*radius*.67,z+Math.cos(a)*radius*.67,.28*radius,.303,.586+.09*Math.sin(i*2.47),i%2?0x537b2d:0x3a6429,6)
    }
  }
  for(const [x,z] of [[-15.64,-11.91],[-5.27,-13.54],[-4.34,-17.81],[30.68,-12.85]]){
    p.round(x,z,.108,.099,.855,steel)
    p.round(x,z,.642,.836,.899,snow,12)
    for(const q of [-1,1]){
      const t=x+q*.925
      p.round(t,z,.259,.524,.581,0xb72829)
      p.box(t+q*.18-.041,z-.229,t+q*.18+.039,z+.231,.569,.992,0xc82329)
      for(const b of [-.142,.142])p.round(t,z+b,.029,.08,.534,steel,5)
    }
  }
  for(const [x,z] of [[4.45,-29.12],[17.29,-16.53],[21.331,-16.633],[-3.54,-22.9]]){
    for(const t of [-1,1])p.box(x+.78*t-.072,z-.269,x+.78*t+.071,z+.27,.12,.55,graphite)
    for(let j=0;j<4;j++)p.box(x-1.121,z-.244+.131*j,x+1.123,z-.119+.131*j,.539,.589,0xdbd7c8)
  }
}
const graphite=0x3b474d
export const beds=[[.05,-24.06,2.84],[5.26,-18.98,3.09],[9.78,-24.23,2.64],[9.52,-12.41,2.58],
  [16.91,-12.64,3.04],[23.43,-12.68,2.54],[15.95,-19.36,2.245]]

export function pelotonia(l:Lot){
  const m=l.core,d=l.near
  const main=m.box(-46.8,-9.21,48,29.34,l.foot,26.28,brick(charcoal),0xb9c3cb)
  labs(l,main[0],22)
  labs(l,main[1],10)
  labs(l,main[2],22)
  labs(l,main[3],10)
  const top=m.box(-44.84,-7.19,45.98,28.15,26.25,30.51,
    w=>panel(0x535961,Math.ceil(w.length/4.05),10),0xe8e7df)
  crown(l,top[0],14.165)
  crown(l,top[1],21.255)
  main[0].label(title,13.682,17.058,25.466,.899,.29)
  main[1].label(title,23.17,17.098,25.463,.899,.29)
  // Tall exhaust grilles and roof access on the south side.
  for(const x of [-10,15.84]){
    m.box(x,23.432,x+16.22,28.586,30.49,30.78,0x4b545b)
    for(let i=0;i<3;i++){
      d.round(x+2.51+i*5.43,25.87,1.937,30.743,31.12,0x2b363b,12)
      d.round(x+2.51+i*5.43,25.87,.57,31.1,31.262,0x848c8f)
    }
  }
  l.plant(9.13,-4.69,30.5,7.19,3.29,.67)
  d.box(-31.71,14.62,11.86,15.324,30.501,30.634,0xb0b2af)
  d.box(11.552,-2.442,12.224,15.324,30.502,30.629,0xb5b5b1)
  for(let i=0;i<5;i++)d.round(-40.25+i*1.67,26.12,.237,30.451,31.86,silver)
  // Glass connector between the laboratory block and the tapered office wing.
  const link=m.box(-45.61,-17.51,-17.83,-7.94,l.foot,23.04,
    w=>glass(Math.ceil(w.length/1.457),5,0x355067),0xb9bdc2)
  for(const w of link)banded(d.near(w),4.24,23,.928,steel)
  const wing=m.prism([[-48.18,-28.72],[-5.78,-28.74],[-1.91,-16.69],[-17.21,-14.27],[-48.18,-14.89]],
    l.foot,23.35,w=>glass(Math.ceil(w.length/1.64),5,0x364f65,.84),0xd7d9d7)
  for(const w of wing){
    banded(w,4.27,23.31,4.639,steel,.071,.413)
    const close=d.near(w)
    const n=Math.round(w.length/3.35)
    for(let i=0;i<=n;i++)close.project(i*w.length/n,.129,-.16,23.33,.255,deep)
    banded(close,1.773,23.26,1.153,deep,.142,.072)
    w.strip(23.16,23.51,.14,0x637183)
  }
  entry(l,wing[4],6.97,title,9.786,0,-.32,.206)
  entry(l,main[0],36.88,title,8.824,3.729,-.243,.655)
  const east=m.wall([48.41,-9.22],[48.41,29.33])
  for(let j=0;j<12;j++)east.project(j*3.433,.193,1.05,24.73,.41,silver,-.237)
  for(const x of [-5,1,7]) {
    const wall=m.wall([x+2.733,29.635],[x-2.73,29.635])
    wall.project(2.73,5.144,-.244,4.04,.37,0x383c43)
    wall.face(2.73,4.588,.083,3.732,.392,panel(0x757f8b,1,13))
    wall.face(2.73,4.132,2.24,2.794,.462,glass(6,1,0x263748))
  }
  d.box(-8.77,29.132,10.55,33.511,4.17,4.414,0x727b84)
  d.box(-7.57,33.106,9.065,33.33,4.08,4.222,glow(0xffe6ba))
  court(l)
}

