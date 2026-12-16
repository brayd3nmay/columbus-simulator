import type { Building } from '../../../data'
import { bay, type Bay } from '../../stadium/geometry'
import type { Chapter } from '../chapters'
import { beam, bush, door, front, post, rail, steps, walkway } from '../details'
import { letters } from '../letters'
import type { Street } from '../materials'
import { bed, both, casement, column, gable, iron, ivory, row, sconce, shade, stair, turn, white } from './architecture'

// 191 E 15th. The L-plan has a projecting east wing, a thin four-post
// portico and the large red seat at the inner corner.
// https://deltachi.org/chapter-directory/ohio/
// https://www.coldwellbankerhomes.com/oh/columbus/191-e-15th-ave/pid_67653320/
export function deltaChi(st:Street,h:Chapter,b:Building) {
  // Use the long west wing as the frame, independent of the camera target
  // midway between the wings. Its normal is determined by the street edge.
  const p=b.p, direction=h.heading*Math.PI/180
  let f=bay(h.x-7.46,h.z-8.04,direction)
  for(let i=0;i<p.length;i+=2) {
    const j=(i+2)%p.length, dx=p[i]-p[j], dz=p[j+1]-p[i+1]
    const a=Math.atan2(dz,dx)
    if(Math.cos(a-direction)>.99&&Math.abs(Math.hypot(dx,dz)-h.frontage)<.42) {
      f=bay((p[i]+p[j])/2,(p[i+1]+p[j+1])/2,a)
      break
    }
  }
  const brick=0xb2694c, tile=0x5a5555, accent=0xaa3036
  const x=-13.222, y=6.196
  // Right wing. The white panels between the window pairs are a strong
  // vertical feature even at the distance of the opposite sidewalk.
  st.wall.box(f,-.04,y/2,-5.58,14.96,y,11.16,brick)
  gable(st,turn(f,-.04,-5.58),0,0,11.16,14.96,y,1.766,brick,tile,.39)
  const rear=turn(f,0,-11.16,2)
  for(let i=0;i<5;i++) {
    const u=-5.391+i*2.792
    for(const side of [f,rear]){
      st.shell.panel(side,u,3.084,.031,1.754,6.12,0xe4e3df)
      st.stone.panel(side,u,3.046,.046,1.747,.033,0xcec6b9)
      for(const height of [1.716,5.194])casement(st,side,u,height,.047,1.61,1.067,0xe6e3de)
    }
    if(i===1||i===3)sconce(st,f,u+1.422,4.681,0)
  }
  // End wall lettering, landing and the corner rain leader.
  const end=turn(f,7.44,0)
  letters(st,end,h.letters,5.412,.055,1.069,0x782630,2.413)
  st.stone.box(f,7.017,3.04,.101,.095,6.162,.12,0x6b3b2c)
  st.stone.box(end,5.089,3.218,.822,1.61,.159,1.753,iron)
  st.stone.box(end,5.089,4.303,.069,1.010,2.091,.078,0x93423b)
  rail(st,end,5.089,3.304,1.659,1.60,.953)
  steps(st,turn(end,5.847,.946,-1),0,0,1.272,3.294,5.181,18,0x57463b)
  // Red clapboard shed, tucked between the end stair and the garden.
  const shed=turn(f,8.991,.842)
  st.shell.box(shed,0,.745,0,1.713,1.49,2.328,0x96483d)
  gable(st,shed,0,0,1.713,2.328,1.489,.761,0xad5245,0x4c4747,.094,0x654e42)
  for(let i=0;i<15;i++)st.stone.panel(f,7.946+i*.149,.762,1.706,.017,1.435,0x71382f)
  st.shadow(f,8.99,.986,4.57,3.66)
  // East wing and central glazed joint.
  st.wall.box(f,x,y/2,-9.446,11.46,y,20.692,brick)
  gable(st,f,x,-8.621,11.46,22.376,y,1.951,brick,tile,.28,white,1.685)
  shade(st,f,x,6.19,.909,11.362,1.748)
  shade(st,f,0,6.19,.049,14.77,1.07)
  st.shadow(f,x,2.436,17.15,5.86)
  st.wall.box(f,x,7.021,-18.33,.869,2.375,.869,brick)
  st.shell.box(f,x,8.229,-18.33,1.064,.086,1.064,ivory)
  for(const s of both){
    const sf=turn(f,x+s*5.73,0,s)
    const distances=s<0?[1.06,4.056,7.11,10.12,13.163,16.18]:[12.842,15.457,18.082]
    for(const z of distances){
      st.shell.panel(sf,s*z,3.117,.028,1.709,6.07,0xe0ddd4)
      for(const height of [1.717,5.19])casement(st,sf,s*z,height,.038,1.6,1.04,white)
    }
    for(const t of [2.965,4.194]) {
      const u=x+s*t
      st.shell.box(f,u,3.313,2.301,.186,5.709,.19,white)
      st.stone.box(f,u,.568,2.301,.216,.197,.217,ivory)
      const peak=8.081-t*.323
      st.stone.box(f,u,(peak+6.096)*.5,2.301,.186,peak-6.096,.192,white)
    }
    const ux=x+s*5.172
    st.shell.panel(f,ux,3.161,.914,1.01,5.983,0x27323e)
    for(const yy of [1.388,3.238,5.087]) {
      st.stone.panel(f,ux,yy,.943,.934,1.733,0x364350)
      st.stone.box(f,ux,yy-.88,.974,1.053,.073,.085,ivory)
    }
    bed(st,f,x+s*4.30,3.111,3.126,1.124)
  }
  // Underside of the open gable. The roof slides past the porch edge.
  for(const s of both) {
    st.shell.quad(f(x,8.016,.879),f(x+s*5.69,6.09,.879),f(x+s*5.69,6.09,2.569),f(x,8.016,2.569),white)
    beam(st,f,x,8.157,x+s*6.023,6.108,2.816,.233,.181,white)
  }
  st.shell.box(f,x,3.47,.927,2.064,5.192,.156,white)
  st.shell.quad(f(x-1.034,6.058,1.003),f(x+1.034,6.058,1.003),f(x+1.034,7.644,1.003),f(x-1.034,7.644,1.003),white)
  st.rock.box(f,x,.164,1.852,8.976,.328,2.047,0x92806c)
  st.shell.box(f,x,.355,1.882,9.03,.099,2.047,ivory)
  door(st,f,x,.408,1.012,1.671,2.534,0x976348,0x6d4933)
  letters(st,f,h.letters,3.346,1.034,.554,iron,x)
  stair(st,f,x,2.86,3.411,.397,1.08,false)
  walkway(st,f,x,3.911,17.89,1.977)
  for(const s of both) {
    const u=x+s*2.787
    st.stone.box(f,u,.762,2.511,2.243,.129,.355,0x963b30)
    for(const sign of both)st.stone.box(f,u+sign*.798,.552,2.511,.105,.383,.221,0x682a24)
  }
  st.stone.box(f,-5.176,.056,3.281,6.119,.095,3.216,0xc2b193)
  deltaSeat(st,f,h.letters,accent)
  // Small weeping tree and low limestone-edged flower bed with varied crowns.
  st.rock.box(f,1.782,.113,1.941,8.55,.223,.211,0x8a7b68)
  bed(st,f,1.804,1.197,8.68,.564)
  st.shadow(f,4.815,1.611,4.694,4.242)
  post(st,f,4.815,1.534,.021,2.696,.115,0x664435,.071,6)
  for(let i=0;i<12;i++) {
    const t=i*Math.PI/6, extent=.68+.083*Math.cos(i*1.923)
    const xx=4.815+Math.cos(t)*extent, zz=1.534+Math.sin(t)*extent
    const top=2.27+.131*Math.sin(t*5), bottom=1.113+.33*Math.cos(t*4+.231)
    const base=[0x33482d,0x4c673a,0x263c24,0x455727][i%4]
    post(st,f,xx,zz,bottom,top,.224,base,.468,6,st.hedge)
    post(st,f,xx,zz,top,top+.845,.468,base,.061,6,st.hedge)
    for(let j=0;j<4;j++){
      const a=t+j*.477, x0=xx+Math.cos(a)*.389, z0=zz+Math.sin(a)*.386
      post(st,f,x0,z0,bottom-.26*Math.sin(i+j),top+.23,.031,base,.171,4,st.hedge)
    }
  }
}

function deltaSeat(st:Street,f:Bay,word:string,red:number) {
  const seat=turn(f,-3.71,3.485,-.087)
  st.shadow(seat,0,.006,5.13,4.22,.111)
  st.stone.box(seat,0,.787,.078,2.36,.149,1.702,red)
  for(const s of both) {
    const side=turn(seat,s*1.027,0,-1)
    beam(st,side,-1.304,.08,.752,.778,0,.147,.195,0x7e2326)
    beam(st,side,-1.301,.09,-1.569,2.224,0,.116,.155,0x922832)
    st.stone.box(seat,s*1.072,.436,.79,.141,.823,.111,red)
  }
  for(let i=0;i<6;i++)st.stone.box(seat,0,.976+.234*i,-.68-i*.138,2.532,.206,.106,red)
  st.stone.box(seat,0,.474,.921,2.452,.904,.121,red)
  letters(st,seat,word,.484,.991,.551,0xf7cb70)
}

// 153 E 14th, county parcel 010-040158. Buff brick on a partially exposed
// lower level, white clapboard gables and a green door at the west end.
// https://farmhouse.org/members/local-associations/ohio-state/
export function farmHouse(st:Street,h:Chapter) {
  const f=front(h), brick=0xc0865d, dark=0x403634, roof=0x825f50, green=0x20503c
  shade(st,f,0,7.863,.026,24.095,1.268)
  shade(st,f,9.923,3.333,.029,4.021,2.937)
  st.shadow(f,9.923,1.026,8.06,7.80)
  st.wall.box(f,0,4.111,-6.06,24.12,8.222,12.12,brick)
  gable(st,turn(f,0,-6.06),0,0,12.12,24.12,8.22,3.887,white,roof,.312)
  st.shell.box(f,0,8.073,-6.06,24.506,.21,12.524,white)
  st.shell.box(f,0,7.869,-6.06,24.218,.208,12.268,ivory)
  const windows=[-10.357,-7.46,-4.64,-1.856,1.044,3.969,6.761,9.919]
  const back=turn(f,0,-12.12,2)
  for(const [i,x] of windows.entries()) {
    const sides=i===windows.length-1?[back]:[f,back]
    for(const face of sides) {
      row(st,face,[x],.896,0,.963,.885,dark)
      if(face===back||i!==3)casement(st,face,x,3.448,0,.956,1.749,dark,1,true)
    }
    for(const face of [f,back])casement(st,face,x,6.722,0,.959,1.539,dark,1,true)
  }
  for(const s of both) {
    const face=turn(f,s*12.06,-6.06,s)
    for(const x of [-3.998,0,3.998]) {
      row(st,face,[x],.886,0,1.01,.855,dark)
      for(const y of [3.446,6.72])casement(st,face,x,y,0,.985,1.691,dark,1,true)
    }
    for(let i=0;i<24;i++)st.stone.panel(face,0,8.289+i*.149,.033,11.78-i*.477,.026,0xbdae9a)
    for(const x of [11.862*s,7.987*s])st.stone.box(f,x,3.949,.081,.092,7.899,.091,ivory)
  }
  const x=9.923
  st.shell.box(f,x,.207,1.33,4.001,.414,2.767,0xad9c83)
  st.shell.box(f,x,3.561,1.383,4.156,.448,2.829,white)
  st.shell.box(f,x,3.771,1.383,4.285,.149,2.96,ivory)
  gable(st,f,x,1.461,4.25,2.998,3.851,.93,white,0x63534b,.134)
  for(const s of both)column(st,f,x+s*1.694,2.319,.421,3.363,.149)
  door(st,f,x,.416,0,1.311,2.618,green,0x435847)
  st.stone.box(f,x-1.184,1.913,.067,.476,.342,.192,0x292927)
  sconce(st,f,x+.96,2.54,0)
  stair(st,f,x,2.69,2.562,.414,1.202,false)
  walkway(st,f,x,3.845,13.834,1.645)
  stair(st,turn(f,11.92,1.178),0,0,1.88,.417,1.278)
  st.shadow(f,13.24,-4.42,1.811,11.671)
  // Narrow retaining wall and paved return at the Indianola corner.
  st.wall.box(f,13.246,.392,-5.039,.291,.784,9.713,brick)
  st.shell.box(f,13.246,.816,-5.039,.336,.085,9.735,ivory)
  bed(st,f,-8.77,1.322,4.14,.883)
  for(const u of [-3.121,.271,2.263,6.726,7.685,12.014])bush(st,f,u,1.31,.562,.8,.5<u?0x36562e:0x42642e)
  st.stone.box(f,-1.856,3.48,.087,3.296,1.398,.156,green)
  st.stone.panel(f,-1.856,3.48,.176,3.232,1.317,0xd1b376)
  st.stone.panel(f,-1.856,3.48,.183,3.163,1.238,green)
  st.inscription(f,h,-1.856,3.341,.205,4.462,.718,'formal',white)
  letters(st,f,'ΑΤΖ',3.941,.185,.204,0xe2c48e,-1.856)
}
