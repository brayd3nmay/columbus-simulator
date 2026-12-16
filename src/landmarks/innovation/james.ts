import { type Wall } from '../medical/geometry'
import { blockO } from '../medical/features'
import { brick, glass, glow, panel } from '../medical/surfaces'
import { type Lot, steel, silver, snow, graphite, entry, banded } from './frame'

const clay=0xb77d59
const dark=0x122b3b
const ash=0x706868
const blue=0x264358

// Copper brick surrounds pairs of stacked windows with blue spandrel bands.
function reveals(l:Lot,edge:Wall,start:number,end:number,n:number,low:number,high:number,levels:number){
  const pitch=(end-start)/n
  const width=.56*pitch
  const detail=l.near.near(edge)
  const span=(high-low)/levels
  for(let i=0;i<n;i++){
    const u=start+(i+.5)*pitch
    edge.face(u,width,low,high,.065,glass(2,levels,0x18394c))
    for(const side of [-1,1]){
      const x=u+side*(width*.5+.07)
      detail.project(x,.214,low-.14,high+.257,.364,brick(clay),-.011)
      detail.face(x-side*.163,.083,low,high,.154,0xe3d5c0)
    }
    for(let j=0;j<levels;j++){
      const y=low+j*span
      detail.face(u,width,y+.09,y+.96,.099,dark)
      if(j%2===0)detail.project(u,width+.226,y-.106,y+.14,.256,0xd1b598,.015)
    }
  }
}

function lobby(l:Lot,w:Wall,u:number,width:number){
  const detail=l.near.near(w)
  w.face(u,width,.026,15.51,.129,glass(Math.round(width/1.47),3,0x415b65,1.27))
  detail.face(u,width,4.773,5.337,.157,dark)
  const n=Math.round(width/2.754)
  const pitch=width/n
  for(let i=0;i<=n;i++){
    const s=u+pitch*(i-n*.5)
    detail.project(s,.136,4.719,15.51,.387,silver,.095)
    if(i===n)continue
    const a=s+.325*pitch
    detail.face(a,.565*pitch,4.75,15.41,.189,glass(1,2,0x7495a1,.653))
    detail.face(a,.537*pitch,9.969,10.571,.232,0x819eac)
    detail.face(s+pitch*.903,.171*pitch,4.761,15.413,.219,0x819da8)
  }
  w.face(u,width,15.438,15.628,.332,snow)
}

function dropoff(l:Lot,w:Wall){
  const m=l.core,d=l.near
  const canopy=m.box(-42.15,55.526,30.989,65.26,4.442,4.697,0x808c98,0xc5c9c7)
  m.box(-42.15,48.74,-37.18,55.59,4.441,4.696,0x858f92,0xc5c7c7)
  const front=canopy[2]
  front.label('The James Outpatient Care',15.392,20.57,5.141,1.145,.18)
  for(let i=0;i<13;i++){
    const x=-41.641+i*5.971
    d.box(x,55.675,x+.175,65.312,4.296,4.544,silver)
    d.box(x+.11,58.461,x+.246,63.07,4.246,4.332,glow(0xfff7e4))
    if(i%2===1){
      m.box(x-.204,60.115,x+.271,60.72,l.foot,4.446,silver)
      d.box(x-.339,59.971,x+.405,60.839,-.332,.531,0x72767b)
    }
  }
  entry(l,w,21.301,'The James Outpatient Care',9.534,0,0,.408)
  entry(l,w,48.873,'Registration',6.235,0,0,.402)
  l.pad(-42.144,55.3,36.51,61.885,0xd8d3c7)
  l.pad(-43.295,47.95,-37.52,55.259)
  l.bollards(-22.111,60.242,2.711,0,6)
  l.bollards(7.047,60.242,2.713,0,7)
  // The actual car loop is wider than the service-road centerline.
  l.pad(-39.982,61.842,29.45,71.695,0x59595d,8,.076)
  l.pad(-43.53,65.342,-36.915,85.37,0x59595d,8,.075)
  l.pad(24.021,69.404,31.118,85.232,0x59595d,8,.075)
  l.pad(-43.428,78.82,54.15,85.386,0x5e5f62,8,.075)
  l.pad(2.786,61.877,6.772,87.66,0xdfd7c2,2.09,.108)
  for(const x of [0,1])for(let i=0;i<7;i++){
    const z=62.821+x*16.274+i*.833
    l.pad(2.681,z,6.84,z+.335,0xf8f7f1,3,.133)
  }
  const p=l.ground
  for(const x of [31.393,-33.027]){
    const side=p.box(x-1.52,69.91,x+1.52,70.435,.057,4.88,0x59616b)[2]
    p.box(x-1.61,69.76,x+1.61,70.55,.05,.411,0xbab6b3)
    p.box(x+1.441,69.881,x+1.56,70.46,.411,4.882,0xcf2e38)
    blockO(side,1.52,3.818,1.445,.068)
    side.label('THE OHIO STATE UNIVERSITY',1.52,2.372,2.536,.233,.087)
    side.label('WEXNER MEDICAL CENTER',1.52,2.387,2.217,.241,.087)
    side.label('The James Outpatient Care',1.52,2.271,1.491,.287,.087)
  }
}

export function james(l:Lot){
  const m=l.core,d=l.near
  // Two-story proton wing directly below the clinical tower, three-level
  // L-shaped podium and public entrance facing the north side of the garage.
  const base=m.prism(l.outline,l.foot,10.74,brick(clay),0xe0ddd6)
  for(const w of base)if(w.length>15)w.strip(-.71,2.76,.039,panel(0xd2be98,Math.round(w.length/3.027),1))
  const lower=m.prism([[-28.49,-36.92],[7.024,-36.92],[7.024,-55.767],[37.726,-55.767],[37.726,55.757],
      [-37.73,55.757],[-37.73,9.217],[-10.14,9.217],[-10.14,-28.919],[-28.49,-28.919]],
    10.73,15.372,brick(clay),0xe0ddd7)
  for(const w of lower)w.strip(15.295,15.577,.075,0xd2c6b2)
  const east=m.wall([37.846,-55.84],[37.846,55.798])
  const south=m.wall([37.832,55.878],[-37.813,55.878])
  const west=m.wall([-37.868,55.79],[-37.868,-28.864])
  for(const w of [east,south,west])w.strip(.026,10.761,.035,brick(clay))
  reveals(l,east,.161,89.341,25,1.347,14.831,3)
  lobby(l,east,100.355,22.293)
  lobby(l,south,28.691,57.454)
  reveals(l,south,57.921,75.513,5,1.34,14.832,3)
  reveals(l,west,.298,39.179,10,1.34,14.832,3)
  for(let i=0;i<4;i++){
    const z=-23.019+7.339*i
    d.box(-25.67,z,-11.854,z+.484,10.723,10.995,0xa8acac)
  }
  for(const [x,z] of [[-35,-27],[-29,-26],[-35,10],[-29,10]])l.plant(x,z,z<0?10.766:15.427,3.312,2.545,.87)

  const tower=m.box(-.633,-36.884,37.416,43.246,15.31,39.48,brick(clay),0xe7e5dd)
  reveals(l,tower[0],.51,36.785,11,15.734,38.933,5)
  reveals(l,tower[1],.52,65.856,19,15.852,38.93,5)
  reveals(l,tower[2],26.022,37.883,3,15.83,38.951,5)
  reveals(l,tower[3],.544,78.983,22,15.783,38.937,5)
  const tall=m.box(26.355,29.688,37.727,43.595,15.34,39.693,w=>glass(Math.round(w.length/1.311),5,blue,1),0xbfc7cc)
  for(const w of tall){
    banded(w,15.38,39.512,4.865,dark,.068,.961)
    d.near(w).strip(39.563,39.748,.143,snow)
  }
  tall[2].label('2121',2.503,2.511,38.692,.982,.139)
  const facade=tower[2]
  blockO(facade,18.506,35.351,2.547,.206)
  const messages=['THE OHIO STATE','UNIVERSITY','WEXNER MEDICAL','CENTER']
  messages.forEach((text,i)=>facade.label(text,18.514,[9.411,7.522,9.663,5.02][i],33.07-i*1.258,1.205,.122))
  m.box(2.515,-31.139,27.598,39.685,39.431,44.324,w=>panel(ash,Math.ceil(w.length/1.22),10),0xa7aaac)
  m.box(13.06,-6.52,25.536,6.661,44.31,45.186,panel(0xbfc1c4,6,2))
  for(const z of [-23.19,-16.07,12.21,18.19])l.plant(6.621,z,44.38,18.509,4.377,1.371)
  l.plant(14.287,28.761,44.4,9.764,9.96,1.2)
  d.box(3.64,-27.631,4.61,36.926,44.30,44.678,silver)
  d.box(5.844,-7.34,13.321,-6.712,44.30,44.669,silver)
  dropoff(l,south)
}

export function garage(l:Lot){
  const m=l.core,d=l.near
  // Open slots are recessed so the full-depth columns and concrete edge
  // beams cast real shadows. The mapped parking structure stays a solid.
  const decks=m.box(-40.147,-24.6,40.206,30.983,l.foot,13.742,0x1c222c,0xd0cfc5)
  for(const [k,w] of decks.entries()){
    const close=d.near(w), n=k%2===0?9:6, span=w.length/n
    for(let j=0;j<4;j++){
      const y=3.442+j*3.386
      w.project(w.length*.5,w.length,y-.542,y+.615,.493,panel(0xc1bfbc,n,2))
      for(let i=0;i<n;i++){
        const t=(i+.5)*span
        close.face(t,span-.68,y-.842,y-.562,.027,0x4a5058)
        close.face(t,1.306,y-1.347,y-1.251,.063,glow(0xffedc8))
        if(j===0&&i%3!==2)close.face(t,span-.613,.157,1.068,.123,0x41474f)
      }
    }
    for(let i=0;i<=n;i++)w.project(i*span,.573,-.598,14.161,.646,0xb9babb)
    close.project(w.length/2,w.length,14.658,14.754,.428,steel,.34)
    for(let i=0;i<n*5;i++)close.face(i*span/5,.052,14.093,14.722,.391,steel)
    close.strip(14.33,14.389,.421,steel)
  }
  const stair=m.box(-1.794,-30.933,16.454,-23.578,l.foot,15.926,w=>glass(Math.ceil(w.length/1.43),5,0x375169),0xc2c3c4)
  for(const x of [-1.946,9.71]){
    m.box(x,-31.271,x+6.73,-24.467,l.foot,17.665,brick(graphite),0xb9b8b7)
    d.box(x+.15,-31.32,x+.38,-31.204,.2,16.666,steel)
  }
  entry(l,stair[0],9.042,'Elevators',4.142,.927)
  const w=d.near(decks[0])
  w.project(70.635,17.692,2.978,4.022,.754,0x4b5565)
  w.label('THE JAMES OUTPATIENT CARE GARAGE',70.241,15.379,3.463,.595,.841)
  w.label('P',78.738,.81,3.524,.877,.866,'#ffffff','#3257a4')
  l.pad(-5.49,-34.524,20.37,-24.484)
  const p=l.ground
  for(let i=0;i<3;i++){
    const x=24.33+i*6.13
    p.box(x-.51,-29.45,x+.51,-25.16,.1,.29,0xd0cbc2)
    p.box(x-.234,-28.399,x+.239,-27.867,.216,1.219,silver)
    p.round(x,-29.23,.094,.16,1.151,0xecc045)
    w.face(64.434+i*6.139,.673,2.476,2.91,.797,glow(i?0x6dc155:0xe54a42))
  }
  const post=p.box(19.291,-34.872,20.899,-34.244,.076,4.87,0x444c56)[0]
  post.label('P',.802,1.068,4.032,1.042,.041,'#ffffff','#356ab4')
  post.label('The James',.804,1.342,3.129,.291,.032)
  post.label('Outpatient Care',.804,1.362,2.815,.234,.035)
}
