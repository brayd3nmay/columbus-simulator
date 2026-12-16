import type { Bay } from '../../stadium/geometry'
import type { Street } from '../materials'
import { beam, bush, door, steps, walkway } from '../details'
import { letters } from '../letters'
import { arch, chimney, crossRoof, gable, hip, iron, ivory, lamp, lights, pickets,
  rear, rows, side, stone } from './joinery'

// 010-046240. 1956–1962 Iuka share one stepped plan. County photos (2014,
// 2017, 2021, 2022) show the terracotta Tudor block, low carriage passage,
// projecting gables, masonry terrace and much later red-brick return.
// Current tenants from https://osu.pilambdaphi.org/ and the OSU SFL directory.
// The carriage opening and brass letters follow the October 2026 street view.
const rubble=0xb8ab94, oak=0x4d3d36, plaster=0xdbc9ae, tile=0xa5583e, brick=0x9a5841

function timbers(st:Street,f:Bay,x:number,z:number,w:number,count:number,peak=0) {
  const top=7.56,bottom=3.81
  st.shell.box(f,x,bottom,z+.046,w+.06,.19,.19,oak)
  st.shell.box(f,x,top,z+.046,w+.06,.17,.19,oak)
  for(let i=0;i<=count;i++) {
    const u=w*(i/count-.5),h=top-bottom+peak*(1-Math.abs(u*2/w))
    st.shell.box(f,x+u,bottom+h/2,z+.051,.145,h,.153,oak)
  }
  if(!peak)return
  for(const s of [-1,1]) {
    beam(st,f,x+s*w*.49,6.61,x+s*w*.31,top,z+.095,.145,.14,oak)
    beam(st,f,x+s*w*.51,top,x,top+peak,z+.122,.178,.17,oak)
  }
}

function projection(st:Street,f:Bay,x:number,z:number,w:number,rise:number) {
  st.shell.box(f,x,5.66,z-1.90,w,3.83,3.80,plaster)
  gable(st,f,x,z+.006,w+.45,5.41,7.56,rise,tile,plaster,oak)
  timbers(st,f,x,z,w,6,rise)
  const d=side(f,x+w/2,z)
  timbers(st,d,1.82,0,3.61,3)
  timbers(st,side(f,x-w/2,z,-1),-1.82,0,3.61,3)
  lights(st,f,x,8.32,z+.135,1.42,1.38,2,2,oak)
  st.stone.box(f,x,9.19,z+.145,2.88,.114,.122,oak)
}

function dormers(st:Street,f:Bay) {
  for(const [x,z] of [[-16.47,1.14],[-6.26,-.36],[-2.94,-.36],[.26,-.36]]) {
    st.shell.box(f,x,8.59,z-1.14,1.54,1.53,2.31,plaster)
    gable(st,f,x,z+.04,1.80,2.42,9.35,.66,tile,plaster,oak)
    lights(st,f,x,8.64,z+.072,1.09,1.16,1,2,oak)
  }
}

function entrance(st:Street,f:Bay) {
  const x=-11.05,z=3.48
  st.rock.box(f,x,1.91,z-1.87,5.72,3.82,3.74,rubble)
  projection(st,f,x,z+.041,5.76,3.52)
  lights(st,f,x,5.83,z+.175,1.19,1.62,1,2,oak)
  for(const u of [-1.91,-1.44,-.97,-.50,0,.50,.97,1.44,1.91])
    st.stone.box(f,x+u,3.59,z+.08,.19,.42,.24,oak)
  for(const s of [-1,1]) {
    st.rock.box(f,x+s*.976,1.63,z+.079,.223,2.19,.36,0xdbceb3)
    st.rock.box(f,x+s*.976,.60,z+.096,.33,.26,.42,0xd3c6ae)
    lamp(st,f,x+1.58*s,2.69,z+.137)
  }
  door(st,f,x,.51,z+.018,1.61,2.11,0x242026,oak)
  arch(st,f,x,2.68,z+.242,1.75,.58,.245,ivory)
  for(let i=1;i<8;i++) {
    const t=i*Math.PI/8
    beam(st,f,x,2.7,x+Math.cos(t)*.79,2.7+Math.sin(t)*.54,z+.246,.031,.041,0x967b60)
  }
  letters(st,f,'ΠΛΦ',3.96,z+.27,.715,undefined,x)
  steps(st,f,x,z+.38,2.43,.52,1.34,4)
  st.stone.box(f,x,.115,6.58,2.24,.23,3.49,stone)
  steps(st,f,x,8.31,2.25,.26,1.83,5)
  // Two lower flights, with the path bending toward the street between them.
  const paving=(x0:number,z0:number,x1:number,z1:number)=>{
    const n=Math.ceil((z1-z0)/1.23)
    const point=(i:number,s:number)=>f(x0+(x1-x0)*i/n+s*.94,.036,z0+(z1-z0)*i/n)
    for(let i=0;i<n;i++)st.stone.quad(point(i,-1),point(i+1,-1),point(i+1,1),point(i,1),0xc6c3bb)
  }
  paving(x,10.10,-6.67,14.83)
  steps(st,f,-6.67,14.83,2.05,.24,1.95,5)
  paving(-6.67,16.78,-5.61,20.60)
  steps(st,f,-5.61,20.60,2.05,.21,1.82,5)
  paving(-5.61,22.42,-.22,30.42)
  for(const [u,d,w] of [[-10.91,16.82,6.28],[-13.8,22.86,5.15],[-.94,23.30,6.25]]) {
    st.rock.box(f,u,.154,d,w,.31,.28,rubble)
    st.shell.box(f,u,.33,d,w+.09,.067,.33,stone)
  }
  for(const s of [-1,1]) {
    st.rock.box(f,x+s*3.78,.28,8.65,4.75,.56,.28,rubble)
    st.shell.box(f,x+s*3.78,.576,8.65,4.82,.079,.32,stone)
  }
  for(const v of [5.42,7.36,9.3])st.stone.box(f,x-1.09,.53,v,.063,1.05,.063,iron)
  st.stone.box(f,x-1.09,1.065,7.36,.063,.081,3.98,iron)
}

/** Clear aperture x=3.70…8.50 at the same coordinates used by navigation. */
function passage(st:Street,f:Bay) {
  st.rock.box(f,3.04,1.54,-3.52,1.32,3.08,7.21,rubble)
  st.rock.box(f,9.33,1.54,-3.52,1.66,3.08,7.21,rubble)
  st.shell.box(f,6.11,2.78,-3.34,5.37,.31,7.74,iron)
  st.shell.box(f,6.27,3.41,-3.36,7.82,.97,7.48,oak)
  for(const x of [3.94,8.26])st.shell.box(f,x,2.55,-3.48,.46,.17,7.17,oak)
  for(const z of [-.54,-2.62,-4.81,-6.67]) {
    st.stone.box(f,6.1,2.573,z,4.84,.129,.21,0x51433f)
    st.glow.box(f,6.1,2.476,z,.41,.051,.14)
  }
  lights(st,f,6.07,3.23,.39,4.53,.77,5,1,oak)
  projection(st,f,6.07,.48,5.69,3.12)
  for(const x of [4.59,7.55])lights(st,f,x,5.94,.625,1.06,1.57,1,2,oak)
  for(let i=0;i<29;i++) {
    const z=-10.08+i*1.4
    st.stone.quad(f(3.94,.039,z),f(3.94,.039,z+1.4),
      f(8.26,.039,z+1.4),f(8.26,.039,z),0x686461)
  }
  for(const s of [-1,1])st.stone.box(f,6.1+s*2.19,.068,10.18,.18,.14,40.53,stone)
  st.shadow(f,6.11,-3.6,9.99,14.36)
}

export function piLambdaPhi(st:Street,f:Bay) {
  // The west-facing half has a limestone base, stucco upper and timber frame.
  st.rock.box(f,-15.62,1.902,-9.41,9.03,3.804,22.03,rubble)
  st.shell.box(f,-15.62,5.69,-9.41,9.03,3.79,22.03,plaster)
  hip(st,f,-15.62,-2.05,9.59,18.81,7.58,3.30,0x82786e,oak)
  crossRoof(st,f,-15.62,1.99,9.51,9.89,7.58,3.39,tile,plaster,oak)
  timbers(st,f,-16.99,1.609,6.08,3)
  for(const u of [-18.53,-15.56])lights(st,f,u,5.77,1.78,2.10,1.63,2,2,oak)
  st.rock.box(f,-17.65,1.764,1.88,4.12,3.52,.99,rubble)
  hip(st,f,-17.65,2.61,4.46,1.59,3.53,.43,iron,oak)
  for(const x of [-19.01,-17.66,-16.31])lights(st,f,x,2.17,2.39,1.07,1.67,1,2,oak)
  lights(st,f,-14.83,2.62,1.62,.56,.69,1,1,oak)
  for(let i=0;i<7;i++)bush(st,f,-19.56+i*.84,3.18,.47,.51+.07*(i%3))
  rows(st,side(f,-20.135,0,-1),-20.11,1.48,7,[2.31,5.75],1.18,1.63,oak)
  rows(st,side(f,-11.105,0),7.1,20.24,4,[2.38,5.91],1.12,1.51,oak)
  rows(st,rear(f,-20.425),11.27,20.09,3,[2.41,5.71])
  // A shallow central range separates the two long rear wings.
  st.rock.box(f,-4.36,1.903,-3.52,13.83,3.806,7.04,rubble)
  st.shell.box(f,-.61,5.685,-3.52,21.31,3.80,7.04,plaster)
  crossRoof(st,f,-1.87,.25,23.60,7.08,7.59,3.34,tile,plaster,oak)
  timbers(st,f,-2.51,0,11.18,8)
  timbers(st,f,9.45,0,1.16,1)
  for(const x of [-6.36,-3.01,.28])lights(st,f,x,5.91,.179,1.17,1.71,1,2,oak)
  lights(st,f,-3.29,2.04,.056,2.68,2.22,3,2,oak)
  pickets(st,f,-3.31,.50,.49,3.22,1.04)
  // The back of this range is a vertical extension with a narrow flat deck.
  // It retains a brick return and plain casements in the courtyard elevation.
  const back=rear(f,-7.19)
  st.shell.box(f,.18,8.77,-5.45,22.90,2.62,3.48,0xe5d9ca)
  st.shell.box(f,.18,10.11,-5.45,23.05,.155,3.67,0x766e67)
  st.wall.panel(back,5.09,5.03,.031,11.98,10.06,brick)
  rows(st,(u,y,d=0)=>back(u,y,d+.047),-.84,10.84,4,[1.74,4.79,8.28],.99,1.49,iron)
  st.shell.panel(back,-5.90,6.37,.032,9.82,7.23,0xe6d9c8)
  rows(st,(u,y,d=0)=>back(u,y,d+.047),-10.79,-1.08,3,[4.79,8.28],.93,1.44,iron)
  chimney(st,back,9.16,.18,0,10.87,.82,brick)
  st.shadow(f,-8.67,-8.31,4.17,4.59)
  chimney(st,f,1.63,-4.2,7.24,11.73,.75,brick)
  dormers(st,f)
  entrance(st,f)
  passage(st,f)
  st.shadow(f,-16.61,2.5,10.04,3.52)
  st.shadow(f,5.91,.56,7.31,3.40)
}

export function tauEpsilonPhi(st:Street,f:Bay) {
  // The flat-roofed addition has a long bank of four windows per floor
  // between projecting, pale masonry mullions and contrasting brick piers.
  st.wall.box(f,16.89,5.32,-6.65,11.03,10.64,13.60,brick)
  st.wall.box(f,13.76,5.76,-3.57,7.35,11.52,7.27,brick)
  st.shell.box(f,16.89,10.68,-6.65,11.21,.14,13.79,0x514d50)
  st.shell.box(f,13.76,11.57,-3.57,7.58,.14,7.45,0x474447)
  st.shell.box(f,16.62,11.14,-9.74,2.05,.83,2.09,0x918e86)
  st.shell.box(f,16.62,11.61,-9.74,2.21,.11,2.28,stone)
  st.rock.box(f,14.34,7.05,.155,5.39,7.34,.27,0xb39978)
  for(let i=0;i<5;i++)st.stone.box(f,11.75+i*1.29,7.05,.341,.135,7.34,.22,0xaf9572)
  for(const y of [5.64,9.06])for(let i=0;i<4;i++)
    lights(st,f,12.39+i*1.29,y,.318,1.087,1.84,1,2,oak)
  for(const y of [3.16,6.44,9.30])lights(st,f,20.38,y,.166,.77,1.63,1,2,oak)
  rows(st,side(f,22.405,0),0,13.42,4,[2.97,6.12,9.29],1.1,1.58,oak)
  rows(st,side(f,11.375,0,-1),-13.24,-7.52,2,[2.87,6.08,9.31])
  const back=rear(f,-13.45)
  rows(st,back,-16.22,-11.65,2,[2.81,5.95,9.06],1.03,1.46,iron)
  for(let i=0;i<3;i++) {
    const x=i%2===0?-17.11:-20.90,y=.17+i*3.15
    st.stone.box(back,x,y+1.03,.065,1.17,2.15,.166,iron)
    st.stone.box(back,x,y+1.06,.172,.93,1.96,.061,0x473e3c)
    st.stone.box(back,x+.37,y+1.03,.231,.137,.046,.046,0xa69985)
    if(!i)continue
    st.stone.box(back,-19.02,y,.72,5.38,.156,1.45,iron)
    pickets(st,back,-19.02,y,1.409,5.32,.89)
    beam(st,back,x,y,-38.01-x,y-3.15,.83,.138,.98,iron)
    beam(st,back,x,y+.95,-38.01-x,y-2.20,1.31,.064,.068,iron)
  }
  for(const x of [-21.47,-16.53])st.stone.box(back,x,3.22,1.36,.108,6.53,.108,iron)
  st.shadow(back,-19.18,1.20,7.74,4.23)
  door(st,f,18.47,1.07,.162,1.34,2.16,0x493632,oak)
  st.glow.box(f,18.47,3.72,.39,.45,.13,.11)
  // Terraced courtyard to the side of the carriage passage.
  st.rock.box(f,15.75,.532,1.39,13.44,1.064,2.81,rubble)
  st.shell.box(f,15.75,1.09,1.39,13.61,.098,2.99,stone)
  for(const [x,w] of [[12.92,7.82],[21.35,2.24]]) {
    st.rock.box(f,x,1.63,2.68,w,1.08,.24,rubble)
    st.shell.box(f,x,2.19,2.68,w+.08,.083,.35,stone)
  }
  steps(st,f,18.53,2.81,3.33,1.14,2.10,7)
  walkway(st,f,18.53,4.81,7.21,1.96)
  walkway(st,side(f,0,6.23),0,8.35,17.55,1.96)
  for(const u of [11.62,13.77,15.92,21.26])bush(st,f,u,3.69,.82,.74)
  st.shadow(f,13.73,3.37,12.46,4.32)
}
