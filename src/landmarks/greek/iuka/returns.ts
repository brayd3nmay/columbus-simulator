import type { Bay } from '../../stadium/geometry'
import { beam, bush, door, post, steps, walkway, windowBay } from '../details'
import { letters } from '../letters'
import type { Street } from '../materials'
import { chimney, gable, hip, iron, ivory, lamp, lights, pickets, pine,
  rear, rows, side, stone } from './joinery'

// 1943 Waldeck. A nearly blind front wall and a shallow hipped canopy.
// https://www.ohiogamma.org/ and 010-019154 (use the newer, pale repaint).
export function sigmaPhiEpsilon(st:Street,f:Bay) {
  const brick=0xab6646, white=0xece9df, roof=0x776960
  st.wall.box(f,5.98,5.57,-6.83,22.66,11.14,11.72,brick)
  st.wall.box(f,11.66,5.56,-17.37,11.29,11.12,9.55,brick)
  hip(st,f,11.68,-1.71,12.46,21.14,11.15,3.76,roof,0xa9977c)
  hip(st,f,6.02,-.39,23.88,12.86,11.14,3.82,roof,0xa9977c)
  // Cream panels continue around the corner as spandrels between casements.
  st.wall.panel(f,9.56,5.57,-.925,15.48,11.13,white)
  st.shell.panel(f,3.77,7.95,-.90,3.84,2.07,0xdfdcd6)
  st.shell.panel(f,3.77,6.88,-.87,3.84,.09,0xbab4af)
  st.shell.panel(f,5.7,5.59,-.874,.073,11.05,0xcac5c2)
  letters(st,f,'ΣΦΕ',5.71,-.815,1.22,0x99262a,13.58)
  const flank=side(f,17.31,-.99)
  for(const [i,u] of [.69,4.55,8.26,11.94,15.61,19.69].entries()) {
    st.shell.panel(flank,u,5.52,.025,1.43,11.04,0xbeb5ad)
    for(const v of [2.04,5.83,9.52]) {
      if(i===5&&v<5)continue
      lights(st,flank,u,v,.04,1.27,2.03,2,2,iron)
    }
  }
  chimney(st,flank,17.46,.41,0,12.45,1.34,brick)
  rows(st,rear(f,-22.145),-17.32,-6.1,4,[2.1,5.76,9.41])
  rows(st,rear(f,-12.69),-6.07,5.21,4,[2.1,5.76,9.41])
  rows(st,side(f,6.015,0,-1),-22.07,-12.8,3,[2.1,5.76,9.41])
  rows(st,side(f,-5.35,0,-1),-12.55,-1,4,[2.1,5.76,9.41])
  // The path is mapped in OSM, centered under the bright red entrance doors.
  st.shell.box(f,.05,.74,.02,13.76,1.48,2.44,0x94806a)
  st.shell.box(f,.05,1.52,.02,13.88,.13,2.59,0xc1b6a4)
  st.shell.box(f,5.75,2.82,-.52,2.42,2.61,.91,0x342b2b)
  for(const u of [5.27,6.20]) {
    st.stone.box(f,u,2.78,.038,.90,2.36,.19,0xb3372a)
    st.stone.box(f,5.74+(u-5.74)*.22,2.68,.166,.062,.43,.062,0xcaba9c)
  }
  for(const x of [-5.6,-2.8,.03,2.79])lights(st,f,x,2.81,-.89,2.58,2.31,3,1,iron)
  hip(st,f,.06,1.78,14.37,3.87,4.20,1.09,roof,0x68625b)
  for(const x of [-6.72,-3.19,.53,4.32,6.78]) {
    st.stone.box(f,x,2.85,1.12,.129,2.65,.13,iron)
    st.glow.box(f,x+.11,4.05,.51,.36,.06,.16)
  }
  pickets(st,f,-1.22,1.58,1.17,11.06,.94)
  steps(st,f,5.79,1.29,2.19,1.58,3.28,10)
  for(const s of [-1,1]) {
    const stair=side(f,5.79+s*1.02,0,-1)
    for(const d of [1.39,2.34,3.32,4.32])st.stone.box(stair,d,2.75-d*.48,0,.06,1,.06,iron)
    for(const y of [2.86,3.22])beam(st,stair,1.25,y-.60,4.55,y-2.19,0,.057,.058,iron)
    for(let j=0;j<5;j++)bush(st,f,5.79+s*1.99,1.89+.92*j,.71,1.32-j*.136)
  }
  for(let i=0;i<6;i++)bush(st,f,-5.41+i*1.57,2.41,.99,1.99+i%2*.36,i%3?0x4e6638:0x6b4137)
  for(const x of [9.16,11.05,12.92])bush(st,f,x,.63,1.28,1.61,0x385338)
  post(st,f,2.22,3.21,0,10,.081,0xd7d4ca,.053)
  st.stone.box(f,2.22,.16,3.21,.34,.32,.34,stone)
}

// Small carved lions flanking the Indianola entrance. Low-sided turned
// volumes keep the modeled paws, mane and muzzle visible at sidewalk height.
function lion(st:Street,f:Bay,x:number,z:number) {
  const sand=0xd7b786, shade=0xb69264
  st.stone.box(f,x,.138,z,.99,.276,1.18,shade)
  st.stone.box(f,x,.29,z,1.05,.12,1.21,sand)
  post(st,f,x,z-.12,.33,1.25,.46,shade,.31,8)
  for(const s of [-1,1]) {
    post(st,f,x+s*.17,z+.29,.39,1.19,.085,sand,.14,6)
    st.stone.box(f,x+s*.176,.43,z+.39,.21,.17,.32,sand)
    st.stone.box(f,x+s*.271,1.63,z+.11,.147,.16,.13,shade)
  }
  post(st,f,x,z+.04,1.02,1.58,.32,shade,.42,10)
  post(st,f,x,z+.04,1.58,1.82,.42,sand,.13,10)
  st.stone.box(f,x,1.51,z+.36,.43,.40,.27,sand)
  st.stone.box(f,x,1.43,z+.52,.27,.16,.11,sand)
  st.stone.box(f,x,1.51,z+.594,.12,.063,.052,shade)
  for(const s of [-1,1])st.stone.box(f,x+s*.125,1.613,z+.5,.043,.031,.025,shade)
}

// 1934 Indianola. Photos 010-013112 show the narrow third-floor shutters,
// four square columns, spaced dark letters, heraldic medallion and lion pair.
export function sigmaAlphaEpsilon(st:Street,f:Bay) {
  const red=0x904d39, slate=0x7c7a76, blue=0x222846
  st.wall.box(f,0,6.33,-8.23,22.01,12.66,9.66,red)
  st.shell.box(f,0,12.52,-8.23,22.34,.22,10.05,stone)
  hip(st,f,0,-3.07,22.77,10.33,12.69,2.02,slate)
  chimney(st,f,-11.18,-9.51,0,13.59,1.06,red)
  rows(st,rear(f,-13.06),-10.9,10.9,7,[1.43,4.26,7.53,10.95])
  for(const s of [-1,1]) {
    const flank=side(f,11.005*s,0,s)
    rows(st,flank,s*3.47,s*12.97,3,[4.46,7.78,11.1],1.19,1.57)
  }
  st.wall.box(f,0,1.36,-1.655,8.11,2.72,3.57,red)
  st.shell.box(f,0,2.75,-1.57,8.37,.17,3.75,stone)
  st.wall.box(f,0,1.36,-2.73,21.91,2.72,1.52,red)
  st.shell.box(f,0,2.73,-2.81,22.08,.16,1.83,stone)
  door(st,f,0,.056,.136,1.24,2.14,ivory,stone)
  door(st,f,.06,2.83,-3.393,1.15,2.21,0x433f37)
  for(const s of [-1,1]) {
    windowBay(st,f,s*2.74,1.42,.138,.52,1.12,5)
    lights(st,f,s*8.67,1.29,-1.956,1.69,1.04,2,1,ivory)
    door(st,f,s*7.63,2.78,-3.387,1.17,2.18,ivory)
    windowBay(st,f,s*2.48,4.36,-3.386,1.06,1.72,1+s,ivory,blue)
    windowBay(st,f,s*2.48,7.82,-3.386,1.06,1.62,4+s,ivory,blue)
    for(const x of [6.25,8.65])for(const y of [7.82,11.09])
      windowBay(st,f,s*x,y,-3.386,1.06,1.57,x+y+s,ivory,blue)
    pickets(st,f,s*7.53,2.82,-1.972,6.88,.91)
    pickets(st,side(f,s*4.01,-1.97,-1),1.09,2.82,0,2.18,.91)
    lamp(st,f,s*1.26,2.11,.154)
    lion(st,f,s*2.49,1.13)
    for(const u of [4.12,5.34,6.71])bush(st,f,s*u,.67,.91,1.11)
    pine(st,f,s*10.85,.67,2.01,s===1?7.38:11.36)
  }
  pickets(st,f,0,2.83,.176,7.76,.91)
  for(const x of [-3.73,-1.47,1.47,3.73]) {
    st.shell.box(f,x,6.24,-.21,.53,6.85,.53,ivory)
    for(const y of [2.96,9.39,9.586])st.stone.box(f,x,y,-.21,.63,.17,.63,ivory)
    st.stone.box(f,x,9.66,-.21,.722,.097,.722,stone)
  }
  st.shell.box(f,0,10.13,-1.53,8.48,1.01,3.96,ivory)
  for(const y of [9.69,10.56])st.stone.box(f,0,y,-1.49,8.68,.122,4.16,stone)
  gable(st,f,0,.62,8.98,4.22,10.71,2.01,slate,ivory)
  for(const sign of [-1,1])beam(st,f,sign*3.96,10.80,0,12.52,.654,.095,.143,stone)
  const disk:Bay=(u,y,v=0)=>f(u,11.44+v,.685+y)
  post(st,disk,0,0,0,.092,.44,stone,.44,12)
  for(let i=0;i<12;i++) {
    const a=Math.PI*i/6,b=a+Math.PI/6
    st.stone.quad(disk(0,.096),disk(.44*Math.cos(a),.096,.44*Math.sin(a)),
      disk(.44*Math.cos(b),.096,.44*Math.sin(b)),disk(0,.096),0x536083)
  }
  for(const [i,ch] of [...'ΣΑΕ'].entries())letters(st,f,ch,10.142,.478,.521,blue,(i-1)*2.65)
  // The walk turns toward the alley before meeting Indianola's sidewalk.
  walkway(st,f,0,.28,3.91,1.84)
  walkway(st,side(f,0,3.03),0,.924,12.87,1.76)
  walkway(st,f,11.99,3.91,26.32,1.76)
}
