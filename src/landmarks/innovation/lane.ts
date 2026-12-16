import { type Finish, glass, brick, panel } from '../medical/surfaces'
import { type Lot, entry, snow, silver } from './frame'

export function ridge(l:Lot,x:number,z:number,u:number,v:number,eave:number,rise:number,color:Finish,side:Finish){
  const m=l.core, middle=(z+v)/2,y=eave+rise
  m.face([[x,eave,z],[x,y,middle],[u,y,middle],[u,eave,z]],color)
  m.face([[u,eave,v],[u,y,middle],[x,y,middle],[x,eave,v]],color)
  m.face([[x,eave,v],[x,y,middle],[x,eave,z]],side)
  m.face([[u,eave,z],[u,y,middle],[u,eave,v]],side)
}

// Public photos show three parallel glasshouses extending from the masonry
// support facility. The glazing bars continue from roof to grade.
export function greenhouse(l:Lot){
  const m=l.core,d=l.near
  m.box(-17.577,-14.19,17.571,14.196,l.foot,.685,brick(0x928170))
  const glasshouse=glass(27,2,0x92b3a5,.35)
  for(let j=0;j<3;j++){
    const z=-14.152+j*9.434
    const base=m.box(-17.544,z,17.577,z+9.423,.684,3.403,(_,k)=>k%2?glass(7,2,0x54857b):glasshouse)
    ridge(l,-17.549,z,17.574,z+9.422,3.395,2.178,glass(25,3,0xa5c0b6,.395),glass(7,2,0x70949a,.37))
    for(const i of [1,3]){
      const wall=d.near(base[i])
      for(let k=0;k<=8;k++)wall.project(k*1.176,.069,.68,5.625-Math.abs(k-4)*.545,.072,silver)
      wall.strip(3.194,3.413,.168,silver)
    }
    d.box(-17.56,z+4.63,17.53,z+4.78,5.532,5.665,silver)
    for(let i=0;i<18;i++){
      const x=-17.516+i*2.05
      d.face([[x,3.447,z],[x,5.629,z+4.727],[x+.086,5.629,z+4.727],[x+.086,3.447,z]],snow)
      d.face([[x+.086,3.447,z+9.442],[x+.086,5.629,z+4.727],[x,5.629,z+4.727],[x,3.447,z+9.442]],snow)
    }
  }
  const end=m.wall([17.614,-.3],[17.614,9.122])
  entry(l,end,4.4,'',2.56,0)
}

export function biotech(l:Lot){
  const m=l.core,walls=m.prism(l.outline,l.foot,4.894,brick(0xad9074),0x555459)
  for(const wall of walls){
    wall.strip(4.76,4.986,.111,0x888688)
    if(wall.length<13)continue
    wall.face(wall.length/2,wall.length*.664,2.231,3.54,.09,glass(Math.round(wall.length/2),1,0x465153))
  }
  entry(l,m.wall([12.641,-17.221],[12.641,-1.245]),13.05,'',2.861,1.179)
  l.plant(-9.771,4.18,4.927,6.921,3.049,.712)
  l.plant(1.116,-8.732,4.95,4.243,2.641,.862)
}

export function recreation(l:Lot){
  const m=l.core,small=l.key==='service',x=small?10.095:18.357,z=small?5.147:7.236
  const wall=m.box(-x,-z,x,z,l.foot,3.315,brick(0xb69669))
  const roof=0x584944
  ridge(l,-x-.337,-z-.29,x+.34,z+.29,3.315,small?3:4.657,roof,0x514841)
  for(const w of wall){
    w.project(w.length*.5,w.length+.634,3.086,3.435,.342,roof)
    if(w.length>15){
      for(let i=0;i<3;i++){
        const u=w.length*(.24+.262*i)
        w.face(u,small?2.282:4.022,.042,2.757,.054,panel(0x504845,1,13))
      }
    }
  }
  entry(l,wall[1],wall[1].length*.458,'',3.001,1.037,-.363)
  for(const side of [-1,1]){
    const w=l.near.near(wall[1])
    w.face(z+side*2.88,.077,3.619,4.592,.19,snow)
  }
  if(!small)l.bollards(-12.365,9.625,3.157,0,7)
}

export function edison(l:Lot){
  const m=l.core,d=l.near
  const orange=brick(0xc17c53)
  m.box(-49.301,-45.244,49.212,45.155,l.foot,5.587,orange,0xd3d2cb)
  m.box(-49.281,-45.234,-16.49,45.175,5.58,7.384,orange,0xdddcd5)
  const east=m.box(16.312,-45.235,49.167,45.174,5.569,8.89,orange,0xd1d1cd)
  const front=m.box(.196,44.832,48.482,45.508,-.227,9.052,orange)[2]
  for(const [u,w] of [[4.252,5.994],[12.229,6.909],[19.953,6.206],[29.991,7.459],[39.647,7.043]]){
    front.face(u,w,.694,7.762,.13,glass(4,4,0x655848,.447))
    d.near(front).project(u+w*.5+.324,.484,-.13,8.78,.333,orange)
  }
  entry(l,front,19.266,'EWI',4.251,3.26,0,.267)
  for(const x of [26.22,32.28])d.round(x,48.183,.132,-.172,3.589,0xaca999)
  const e=east[1]
  for(const z of [12.513,22.186,61.192,69.438]){
    e.face(z,4.671,.574,7.813,.095,glass(3,3,0x4c545b))
  }
  l.pad(23.741,45.132,35.342,52.977)
  // Photovoltaic bays step around the vents on the west wing.
  for(let i=0;i<19;i++){
    const segments=i<2?7:i<7?12:i<11?8:i<17?10:8
    for(let j=0;j<segments;j++){
      const x=-19.093-2.014*j,z=-41.412+4.517*i
      d.face([[x,7.829,z],[x,7.527,z+4.097],[x+1.964,7.527,z+4.097],[x+1.964,7.829,z]],panel(0x375474,2,4))
    }
  }
  for(let i=0;i<5;i++)l.plant(-8.331,-38.523+i*16.261,5.635,7.5,4.02,.891)
  l.plant(16.974,-36.63,8.917,6.629,31.375,.795)
}

// https://www.andelynbio.com/facilities/andelyn-corporate-center
export function andelyn(l:Lot){
  const m=l.core,d=l.near
  const walls=m.prism(l.outline,l.foot,14.258,w=>panel(0xadb1b3,Math.ceil(w.length/2.47),7),0xdeddd8)
  for(const w of walls)w.strip(14.093,14.394,.083,silver)
  const wing=m.box(19.424,-66.056,33.948,74.213,14.235,15.249,panel(0xb3bec3,9,1),0xb8babe)
  const east=wing[1]
  const anthracite=0x3a4650
  east.strip(.057,12.588,.053,panel(0x4d5a63,37,4))
  const pitch=east.length/16
  for(let i=0;i<16;i++){
    const u=(i+.5)*pitch
    east.face(u,pitch-.993,.822,11.107,.133,glass(5,3,0x436a70,.944))
    const w=d.near(east)
    for(const y of [4.098,7.436])w.face(u,pitch-.781,y,y+.344,.214,silver)
    w.project(u+pitch/2,.151,.058,12.862,.218,0x6f8286)
  }
  const atrium=m.box(19.302,71.598,32.358,81.872,l.foot,13.246,w=>glass(Math.floor(w.length/1.619),3,0x38646c),0xbcbdbf)
  for(const w of atrium)w.project(w.length*.5,w.length+.215,10.583,13.375,.136,anthracite)
  atrium[2].label('Andelyn',6.412,6.948,12.343,1.432,.175,'#85d6f0')
  atrium[2].label('B I O S C I E N C E S',6.423,6.593,11.296,.591,.175,'#83d4f4')
  entry(l,atrium[2],6.287,'',6.972,5.876)
  for(const x of [19.97,31.442])d.box(x,85.782,x+.208,86.021,-.2,3.667,silver)
  m.box(17.936,80.656,33.911,87.136,3.633,4.018,snow)
  l.pad(16.634,81.441,33.421,91.995)
  for(let i=0;i<3;i++){
    const z=14.957+17.389*i
    m.box(13.441,z,20.376,z+14.283,14.194,18.523,panel(0x6b7077,18,6),0xb7bbbe)
    l.plant(14.006,z+1.97,18.544,5.399,9.003,.509)
  }
  for(const [x,z,w,h] of [[-31.09,18.61,17.132,8.237],[-5.431,12.432,9.021,18.21],[9.641,-35.672,8.82,21.799]])
    l.plant(x,z,14.33,w,h,1.657)
}
