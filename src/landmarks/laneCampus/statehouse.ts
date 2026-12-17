import { hip } from '../arts/historic'
import { concrete, east, iron, marble, north, origin, slate, steel, stone, west } from '../arts/site'
import { bay, type Bay } from '../stadium/geometry'
import type { Parcel } from './shell'

function sashes(m:Parcel,f:Bay,width:number,n:number,y:number,count:number,brick=false){
  const t=m.trim
  for(let i=0;i<n;i++){
    const x=width*((i+.5)/n-.5)
    for(let j=0;j<count;j++){
      const h=y+j*3.031,lit=(7*i+3*j)%5<2
      m.window(f,x,h,1.286,1.854,lit?'pale':i%3?'blind':'dark',.062,true)
      if(brick) {
        for(const s of [-1,1])t.panel(f,x+s*.665,h+.936,.137,.067,1.94,stone)
        t.panel(f,x,h+1.882,.142,1.46,.078,stone)
        if(j===count-1)t.arch(f,x,h+1.921,.083,.768,.131,.111,0x9d5743)
      }
    }
  }
}

export function norwich(m:Parcel){
  const a=m.skin,t=m.trim
  const brick=0xe7c7ba,roof=0x83614e
  m.mass(-36.94,-20.44,36.96,-.25,10.041,brick,origin,-3.51)
  hip(m,origin,0,-10.37,74.39,20.7,10.01,13.54,10.05,10.334,roof)
  const back=bay(0,-20.44,north)
  sashes(m,back,72.04,21,1.432,3,true)
  for(let i=0;i<9;i++)m.window(back,6.47+i*3.343,-1.829,1.43,1.784,'dark',.05,false)
  for(const v of [-1,1]){
    const x=v*27.432,z=v===1?20.47:19.91
    const right=v===1?36.952:-17.083,left=v===1?17.638:-36.963
    m.mass(left,-.38,right,10.12,10.032,brick)
    m.mass(v===1?19.731:-36.951,10.08,v===1?36.933:-19.584,z,10.029,brick)
    hip(m,origin,x,5.17,19.584,30.636,9.991,13.485,9.755,10.022,roof)
    const side=bay(v>0?36.969:-36.967,-.031,v*east)
    sashes(m,side,38.91,11,1.408,3,true)
    m.ledge(side,0,9.968,40.513,.27,marble)
    const front=bay(v>0?28.3:-28.26,z,0)
    sashes(m,front,16.85,5,1.414,3,true)
    m.ledge(front,0,9.957,17.45,.282)
    a.box(front,0,.099,.031,17.353,2.062,.136,0xaa5a43)
    for(const s of [-1,1])t.box(front,s*7.39,5.225,.129,.136,9.48,.131,concrete)
    const recess=bay(v*13.149,-.25,0)
    sashes(m,bay(v>0?17.638:-17.083,4.91,-v*east),8.96,2,1.36,3,true)
    m.entrance(recess,0,-.092,.075,2.11,true)
    m.bank(recess,-3.22,3.22,3.49,5.918,.041,5,true)
    m.rail(front,0,.35,.658,16.88,.74,iron,66)
  }
  m.mass(-9.26,-.28,9.317,8.35,10.037,brick)
  m.mass(-7.564,8.24,7.814,11.876,10.026,brick)
  m.mass(-6.012,11.812,6.313,15.11,9.438,brick)
  hip(m,origin,0,.96,19.08,22.624,9.979,13.528,9.412,8.09,roof)
  const f=bay(.162,15.11,0)
  for(const s of [-1,1]){
    for(let j=0;j<3;j++)m.window(f,s*4.06,1.101+3.031*j,1.717,1.882,j===1?'pale':'high')
    sashes(m,bay(s*9.305,4.024,s*east),7.86,2,1.411,3,true)
  }
  m.bank(f,-2.122,2.123,.121,8.962,.035,4)
  m.entrance(f,0,-.036,.176,2.651,true)
  m.sign(f,'norwich',0,3.435,2.075,4.753,.56)
  for(let k=0;k<6;k++)a.top(f,0,1.034+k*2.126,.046,3.51,2.128,concrete,'pavers')
  m.ledge(f,0,9.441,12.486,.285,stone)
  a.box(f,0,9.661,-1.493,12.433,.411,3.461,roof)
  for(const s of [-1,1])t.box(f,s*2.268,4.69,.217,.185,9.61,.377,marble)
}

export function lane(m:Parcel){
  const a=m.skin,t=m.trim,brick=0xf4d8ca,black=0x393637
  // The deep central light well stops at the first storey.
  m.mass(-20.889,-25.31,-6.661,8.422,14.11,brick)
  m.mass(6.634,-25.418,24.056,8.39,14.139,brick)
  m.mass(-24.25,-4.554,-20.825,8.398,14.119,brick)
  a.box(origin,0,1.801,-8.57,13.528,4.319,33.066,slate)
  m.mass(-24.193,8.283,24.104,23.514,14.116,brick)
  m.cap(-24.183,8.337,24.104,23.522,14.13,slate)
  for(const s of [-1,1]){
    const side=bay(s>0?24.106:-24.256,s>0?-.04:10.301,s*east)
    sashes(m,side,s>0?48.3:28.362,s>0?14:8,4.788,3)
    sashes(m,bay(6.663*s,-8.23,-s*east),31,9,4.813,3)
    sashes(m,bay(s*13.97,s>0?-25.418:-25.31,north),13.09,4,4.767,3)
    if(s<0)sashes(m,bay(-20.889,-14.91,west),19.82,6,4.801,3)
    for(const x of [11.34,14.135,16.931])for(let i=0;i<3;i++)m.plant(s*x,13.05+i*2.692,14.12,2.307,2.103,.871)
  }
  m.plant(15.01,-7.38,14.141,4.483,5.6,1.161)
  // Four projecting brick blocks have inset lintels and a short band
  // of corbelled brick. Each gap opens onto three private balconies.
  for(const [l,r] of [[-24.21,-15.75],[-11.235,-4.04],[1.49,8.59],[13.306,24.107]]){
    const x=(r+l)/2,w=r-l,f=bay(x,25.49,0)
    m.mass(l,23.464,r,25.49,14.323,brick)
    a.box(f,0,14.293,.073,w+.169,.134,.261,0x774235)
    t.box(f,0,13.918,.037,w,.131,.154,0xae5e4c)
    for(let i=0;i<Math.floor(w/.36);i++)t.panel(f,.177+i*.36-w/2,13.756,.051,.141,.14,0x73372f)
    if(w<8.1)sashes(m,f,w-.59,2,4.781,3)
    else {
      a.box(f,0,8.693,.09,3.019,9.851,.207,concrete)
      for(let j=0;j<3;j++){
        m.window(f,0,4.623+3.077*j,2.479,1.992,j===2?'blind':'studio',.204,false)
        for(const s of [-1,1])m.window(f,s*(w/2-1.3),4.801+j*3.039,1.239,1.823,j===1?'pale':'shade',.063)
      }
    }
    for(let i=0;i<6;i++)t.panel(f,0,.168+i*.56,.053,w,.068,0x733937)
  }
  const f=bay(0,25.498,0)
  for(const [x,w] of [[-13.506,4.47],[-1.281,5.48],[10.939,4.669]]){
    const inner=bay(x,23.514,0)
    a.box(inner,0,8.811,.052,w,10.326,.117,0xbbb5ab)
    for(let j=0;j<3;j++){
      const y=3.944+j*3.054
      m.bank(inner,-w*.334,w*.335,y+.109,2.343,.143,3)
      a.box(f,x,y,-.971,w,.229,2.041,0x8d8983)
      m.rail(f,x,y+.116,-.088,w-.11,.952,black,Math.ceil(w*4))
    }
    if(x>6)t.face(f,'shade',x,.537,-1.864,w-.15,2.342)
    else m.bank(inner,-w*.451,w*.451,.213,2.91,.094,4)
  }
  m.bank(f,-10.998,-4.274,-.06,3.526,.097,6,true)
  m.entrance(f,-7.591,-.053,.207,2.464)
  a.box(f,-7.591,3.318,1.128,7.436,.221,2.468,black)
  m.sign(f,'apartments',-7.591,3.68,2.374,5.682,.674)
  for(const s of [-1,1])t.bar(f(-7.591+s*2.661,4.306,.11),f(-7.591+s*2.661,3.419,2.212),.024,steel)
  m.rail(f,12.931,0,1.23,21.617,.655,black,82)
  m.rail(f,-18.145,0,1.242,11.728,.655,black,49)
}

