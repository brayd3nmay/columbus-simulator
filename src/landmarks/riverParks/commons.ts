import type { City } from '../../data'
import { random } from '../../data'
import { light, glass, print, pool } from '../transit/build'
import { at, type Park, type XYZ, ink, metal, cream, brass, tau } from './geometry'
import { label, screen, stone, brick, turf } from './signs'

// Local +z follows the axis from the pavilion to the carousel. The lawn
// and garden bays are surveyed separately from the angled street grid.
const origin:[number,number,number]=[1126.73,2891.3,.144]
const local=(x:number,z:number)=>at(...origin,x,z)
const frame=(b:Park,x:number,z:number,w:number,d:number,turn=0)=>b.frame(...local(x,z),origin[2]+turn,w,d)
const beds=[[-45.8,20.5],[-21.3,20.7],[30.1,23.5],[57.9,23.5],[85.7,23.5],[113.4,23.25]]

export function arrangeCommons(city:City){
  const trees=city.trees
  const [x,z,a]=origin
  for(let i=trees.length-3;i>=0;i-=3){
    const dx=trees[i]-x,dz=trees[i+1]-z
    if(Math.abs(dx)>86||Math.abs(dz)>152)continue
    const [u,v]=at(0,0,-a,dx,dz)
    if(u> -45.7&&u<44.8&&v> -62&&v<137)trees.splice(i,3)
  }
  for(const side of [-1,1]){
    for(const [z,d] of beds){
      const n=z<0?2:3
      for(let i=0;i<n;i++){
        const row=z+d*((i+.5)/n-.5)
        trees.push(...local(side*37.76,row),6.75+.88*Math.cos(row))
      }
    }
    for(const z of [109,120,130])trees.push(...local(side*7.61,z),5.61+Math.sin(z))
  }
}

function pavilion(b:Park){
  frame(b,-1.25,-53.35,32,22)
  const wall=0x313941,concrete=0xc7bdae,steel=0x888e90
  b.box(0,.504,-.23,29.54,1.45,18.89,concrete)
  b.box(0,1.242,-.21,29.82,.127,18.96,0x665957)
  for(let j=0;j<4;j++)b.box(0,.971-j*.236,9.54+j*.323,21.12-.33*j,.243,.341,0xbda893)
  b.box(0,5.03,-7.538,27.95,8.1,.863,wall)
  for(let i=0;i<32;i++){
    const x=i*.786-12.18
    b.box(x,5.02,-6.813,.777,7.7,.513,i%2?0x363f43:0x212d33)
  }
  for(const s of [-1,1]){
    for(const z of [-6.76,.383,6.46]){
      const x=s*12.151
      b.box(x,5.379,z,.478,8.5,.478,metal)
      b.beam([x,3.9,z],[x-s*1.41,8.462,z],.179,steel)
      b.beam([x,2.22,z],[x+s*1.331,9.617,z],.17,steel)
    }
    b.box(s*12.639,4.1,-3.627,.417,6.04,8.147,wall)
    b.box(s*13.864,2.607,2.315,1.818,2.59,5.839,ink)
    for(let i=0;i<5;i++)b.box(s*10.477,7.701-i*.508,6.92,.757,.46,.94,0x151c22)
    // Freestanding video wings on the plaza.
    const x=s*17.21
    for(const j of [-1,1]){
      const u=x+j*3.574
      b.box(u,4.867,3.51,.248,10.086,.344,metal)
      b.box(u,.524,3.51,.912,1.247,.926,concrete)
      b.beam([u,7.453,3.51],[u,.351,-.147],.157,metal)
    }
    b.box(x,7.006,3.796,7.9,4.76,.474,0x202c33)
    b.panel([x-3.806,4.867,4.043],[x+3.806,4.867,4.043],[x+3.806,9.144,4.043],[x-3.806,9.144,4.043],0xffffff,print,screen(s>0?1:0))
    b.box(x,4.277,3.943,7.984,.481,.471,steel)
    for(let k=0;k<12;k++)b.beam([x+(k-6)*.644,4.102,4.149],[x+(k-5)*.644,4.461,4.149],.053,ink)
  }
  // The roof lofts over an exposed curved truss. Each pair of tensile
  // panels dips between a high central ridge and a scalloped outer hem.
  const roof=(u:number,v:number):XYZ=>{
    const edge=Math.abs(v),side=Math.abs(u),scallop=Math.sin(Math.PI*2*u)**2
    const d=9.98+1.22*(1-side)-1.144*scallop
    const h=14.258-4.316*side*side-3.086*edge-.687*Math.sin(edge*Math.PI)
    return [u*(14.04-1.673*edge),h+.68*edge*(1-scallop)+.519*edge*side,d*v]
  }
  for(const s of [-1,1])for(let i=-12;i<12;i++){
    const u=i/12,r=(i+1)/12
    for(let j=0;j<5;j++){
      const v=s*j/5,t=s*(j+1)/5
      b.panel(roof(u,v),roof(r,v),roof(r,t),roof(u,t),j===4?0xeae9de:0xfefdf4)
    }
    b.beam(roof(u,s),roof(r,s),.085,0xd8d5ca)
    if(i%3===0)b.beam(roof(u,0),roof(u,s),.087,0xd9dbd7)
  }
  for(let i=-12;i<12;i++){
    const a=roof(i/12,0),c=roof((i+1)/12,0)
    const l:XYZ=[a[0],a[1]-.968,a[2]],r:XYZ=[c[0],c[1]-.968,c[2]]
    b.beam(a,c,.24,0xe9e5de)
    b.beam(l,r,.116,steel)
    b.beam(i%2?l:a,i%2?c:r,.086,steel)
  }
  for(const z of [5.735,-3.06]){
    b.box(0,8.554,z,24.797,.296,.273,metal)
    for(let i=-6;i<=6;i++){
      const x=i*1.477
      b.box(x,8.096,z,.377,.601,.418,ink)
      b.box(x,8.031,z+.228,.271,.205,.049,cream,light)
    }
  }
  for(const s of [-1,1]){
    const x=s*6.21,col=s<0?0x4aa4f3:0xff864b
    b.panel([x-7,1.319,-6.44],[x+7,1.319,-6.44],[x+7,1.319,8.67],[x-7,1.319,8.67],col,pool)
    b.panel([x-7,1.396,-6.523],[x+7,1.396,-6.523],[x+7,9.39,-6.523],[x-7,9.39,-6.523],col,pool)
  }
  b.wash(0,10.811,24,7)
}

function carousel(b:Park){
  frame(b,0,99.57,9,9)
  const blue=0x1764ae,crimson=0x9c3b27,gold=0xe0af44
  b.drum(0,0,.041,.218,3.955,3.846,crimson,32)
  b.drum(0,0,.259,.055,3.876,3.876,0xc58b4a,32)
  b.drum(0,0,.316,3.116,.971,1.082,0x922e23,12)
  b.drum(0,0,.322,.433,1.093,1.021,brass,12)
  b.drum(0,0,2.982,.323,1.006,1.355,gold,12)
  const point=(a:number,r:number,h:number):XYZ=>[r*Math.cos(a),h,r*Math.sin(a)]
  for(let i=0;i<24;i++){
    const a=i*tau/24,c=a+tau/24
    b.panel(point(a,4.145,3.655),point(c,4.145,3.655),point(c,.439,5.006),point(a,.439,5.006),i%2?blue:0xfff5da)
    b.panel(point(a,4.14,3.08),point(c,4.14,3.08),point(c,4.14,3.655),point(a,4.14,3.655),i%2?0x327daa:0x499e9b)
    for(const h of [3.082,3.652])b.beam(point(a,4.139,h),point(c,4.139,h),.097,gold)
    b.beam(point(a,4.156,3.622),point(a,4.156,3.103),.081,gold)
    b.beam(point(a,4.033,3.484),point(a,.84,3.293),.052,0xe6cd9b)
    const [x,,z]=point(a+.131,4.134,3.102)
    b.drum(x,z,3.077,.099,.071,.071,cream,4,light)
    if(i%2)continue
    const [u,,v]=point(a,2.734,0)
    b.drum(u,v,.319,3.135,.039,.039,gold,6,0,false)
    const coat=[0xf1e4c8,0x713721,0xab5633,0xdfb07c,0xf1e4c8,0x574039][(i/2)%6]
    const h=1.231+.137*Math.cos(a*3)
    const q=(along:number,y:number,side=0):XYZ=>[u-Math.sin(a)*along+Math.cos(a)*side,h+y,v+Math.cos(a)*along+Math.sin(a)*side]
    b.beam(q(-.431,0),q(.368,.035),.343,coat)
    b.beam(q(.24,.051),q(.417,.521),.226,coat)
    b.beam(q(.394,.479),q(.703,.329),.188,coat)
    b.beam(q(.374,.527),q(.331,.716),.086,coat)
    b.beam(q(.616,.368),q(.751,.31),.174,0x734f3e)
    b.beam(q(.554,.394),q(.609,.367),.209,crimson)
    b.beam(q(.457,.487),q(.503,.471),.204,0x221f18)
    b.beam(q(.197,.161),q(.316,.526),.126,0x592c1d)
    b.beam(q(-.415,.07),q(-.701,-.339),.134,0x733722)
    b.beam(q(-.611,-.217),q(-.778,-.421),.089,0x733722)
    b.beam(q(-.206,.157),q(.146,.17),.211,i%4?crimson:blue)
    for(const s of [-1,1]){
      const t=.114*s
      b.beam(q(-.277,-.08,t),q(-.48,-.313,t),.104,coat)
      b.beam(q(-.48,-.313,t),q(-.41-.134*s,-.692,t),.097,coat)
      b.beam(q(.251,-.031,t),q(.443,-.182,t),.107,coat)
      b.beam(q(.443,-.182,t),q(.359+.172*s,-.49,t),.097,coat)
      b.beam(q(-.41-.134*s,-.692,t),q(-.348-.134*s,-.733,t),.121,0x322924)
      b.beam(q(.359+.172*s,-.49,t),q(.412+.172*s,-.527,t),.112,0x322924)
    }
  }
  b.drum(0,0,4.975,.15,.49,.116,gold,12)
  b.drum(0,0,5.097,.289,.165,.083,gold,10)
  b.drum(0,0,3.067,.046,3.684,3.684,0xf9d299,24)
  b.panel([-4,.337,-4],[4,.337,-4],[4,.337,4],[-4,.337,4],0xffc65c,pool)
  b.wash(0,0,11,11)
}

function garden(b:Park,x:number,z:number,d:number,i:number){
  frame(b,x,z,7.75,d)
  const rand=random(Math.round(324+z*29+x))
  b.floor(0,.244,0,7.74,d,0x66523a)
  for(const s of [-1,1]){
    b.box(s*3.84,.092,0,.215,.464,d,0xb5aa96)
    b.box(0,.092,s*d*.5,7.878,.464,.212,0xb5aa96)
    b.box(s*3.84,.311,0,.247,.076,d+.153,cream)
    b.box(0,.311,s*d*.5,7.876,.076,.235,cream)
  }
  for(let j=0;j<17;j++){
    const v=(j/16-.5)*(d-1.744)
    for(const s of [-1,1]){
      b.blooms(3.024*s,v,1.74,.75+.28*rand(),i)
      if(j%2===0)b.blooms((1.795-.521*Math.cos(v*.817))*s,v,2.71,1.25+.346*rand(),i+1)
    }
  }
  for(let j=-1;j<=1;j++){
    const v=j*d/3
    b.drum(0,v,.231,.588,1.716,1.326,0x58703a,8)
    b.drum(0,v,.813,.471,1.347,.49,0x718838,8)
  }
}

function arbor(b:Park,x:number,z:number,w:number,d:number,face:number){
  frame(b,x,z,w,d,face*Math.PI/2)
  const r=w*.5-.36,t=d*.5-.32
  for(const s of [-1,1]){
    for(const v of [-t,t]){
      b.box(s*r,1.562,v,.176,3.548,.176,ink)
      b.box(s*r,.361,v,.476,.722,.476,0x8c5344)
      b.box(s*r,.756,v,.524,.114,.524,cream)
      b.beam([s*r,2.393,v],[s*(r-.71),3.027,v],.116,metal)
    }
    b.box(0,3.099,s*t,w,.209,.157,ink)
    b.box(s*r,3.242,0,.159,.201,d,metal)
    for(let i=0;i<5;i++)b.blooms(s*r*.856,(i-2)*1.077,1.197,1.17,i,.112)
  }
  for(let i=0;i<=13;i++)b.box((i/13-.5)*w,3.383,0,.136,.195,d,0x3a4e47)
  for(let i=0;i<4;i++)b.box(0,3.523,(i-1.5)*d*.293,w,.113,.105,metal)
  b.bench(0,-t+.36,w-.92)
  b.box(0,3.002,-t,1.071,.066,.136,cream,light)
  b.wash(0,0,w,d)
}

export function commons(b:Park){
  b.frame(...origin,80,190)
  // Keep the centre path flush and unobstructed. The small OSM rectangle
  // here is open brick paving in Ohio's statewide orthophotography.
  b.pave(0,-19.09,58.66,39.89,0x9abe56,turf,.012,58,3.14)
  b.pave(0,51.73,58.66,89.236,0x99b955,turf,.012,58,3.14)
  b.pave(0,-49.23,59.76,21.797,0xe9e1d3,stone,.093)
  for(const s of [-1,1]){
    b.pave(s*31.322,19.118,4.29,157.481,0xece3d7,stone,.1)
    b.pave(s*43.705,34.252,3.315,187.097,0xece3d7,stone,.1)
    b.pave(s*31.057,113.653,4.743,32.191,0xece3d7,stone,.1)
    for(const z of [-33.46,44.031,71.695,99.594])b.pave(s*37.727,z,8.37,2.921)
    b.pave(s*37.504,3.59,8.378,26.621,0xca8b73,brick,.102)
  }
  b.pave(-5.776,4.38,128.552,5.34,0xbb7861,brick,.116)
  b.drum(0,4.361,-.076,.211,6.307,6.307,0xbc7960,28)
  b.pave(0,113.086,58.627,33.174,0xd8d0bd,stone,.093)
  b.pave(0,112.639,20.681,39.429,0xbd7d65,brick,.105)
  b.pave(0,132.53,88.965,6.444,0xe2dacc,stone,.098)
  for(const s of [-1,1]){
    for(const [i,[z,d]] of beds.entries()){
      const x=s*37.754
      garden(b,x,z,d,i+(s>0?1:2))
      frame(b,x,z,7.35,d)
      for(const v of [-d/2+.72,d/2-.72])b.lamp(-s*3.282,v,4.66)
    }
    for(const z of [109,120,130]){
      frame(b,s*7.61,z,3.2,4)
      b.box(0,.147,0,3.26,.375,4.12,0x796149)
      for(const t of [-1,1])b.blooms(t*.64,.86,1.962,1.036,2)
    }
  }
  arbor(b,37.01,11.43,5.51,6.796,-1)
  arbor(b,37.256,-3.672,6.586,7.208,-1)
  arbor(b,-36.3,-2.967,6.122,6.416,1)
  arbor(b,-36.333,14.231,5.938,6.297,1)
  // The narrow operations shed is on the west edge of the lawn.
  frame(b,-27.494,33.113,5.833,10.866)
  b.box(0,1.281,0,5.553,2.917,10.335,0x3a4442)
  b.box(0,2.986,0,5.448,.711,10.249,0x555958)
  b.box(0,3.313,0,5.941,.233,10.943,metal)
  for(let i=0;i<5;i++){
    const z=-4.04+2.011*i
    b.box(2.812,1.817,z,.066,1.086,1.846,0x385976,glass)
    b.box(2.804,1.797,z,.078,.066,1.855,metal)
  }
  b.sign(0,2.611,-5.214,4.166,.711,label(3),Math.PI)
  b.sign(0,2.611,5.214,4.166,.711,label(3))
  pavilion(b)
  carousel(b)
}
