import type { Bay } from '../../stadium/geometry'
import type { Street } from '../materials'
import { beam, bush, door, post, steps, walkway, windowBay } from '../details'
import { letters } from '../letters'
import { arch, chimney, crossRoof, gable, hip, iron, ivory, lamp, lights, pickets,
  pine, rear, rows, side, stone, walnut } from './joinery'

/** Three cut-in pedimented dormers, scaled to the pitch of the main gable. */
function dormer(st:Street,f:Bay,x:number,y:number,z:number,w:number,tile:number) {
  st.shell.box(f,x,y+.88,z-1.28,w,1.96,2.56,ivory)
  gable(st,f,x,z+.16,w+.23,2.95,y+1.84,.50,tile,ivory)
  windowBay(st,f,x,y+.91,z,w-.37,1.43,4)
  for(const s of [-1,1])beam(st,f,x,y+2.19,x+s*(w*.5-.06),y+1.80,z+.18,.061,.11,stone)
}

// 1979 Iuka. The old brick house is set forward of its two newer wings.
// https://iukainvestors.com/ and Franklin County 010-000506 (2021, 2022).
export function alphaGammaRho(st:Street,f:Bay) {
  const red=0xa45d47, tile=0x524d52
  st.wall.box(f,0,3.96,-4.36,16.62,7.92,8.72,red)
  crossRoof(st,f,0,.22,17.06,9.16,7.92,4.20,tile,red,stone,st.wall)
  st.wall.box(f,3.06,3.86,-14.81,10.46,7.72,12.76,red)
  hip(st,f,3.06,-5.95,10.96,15.55,7.72,4.15,tile,stone)
  st.wall.box(f,-10.0,3.75,-15.75,15.98,7.50,10.64,0xb16b54)
  hip(st,f,-9.05,-10.17,18.57,11.19,7.50,3.58,tile)
  st.shell.box(f,-5.01,3.76,-9.55,5.79,7.50,1.90,0xb3a397)
  st.wall.box(f,-9.67,3.02,-6.30,3.17,6.04,8.45,red)
  st.shell.box(f,-9.67,6.13,-6.30,3.40,.2,8.74,stone)
  for(const x of [-5.38,0,5.38])dormer(st,f,x,8.39,-.37,1.65,tile)
  for(const x of [-15.2,-10.25])dormer(st,f,x,7.93,-10.89,1.38,tile)
  chimney(st,f,4.41,-4.4,7.91,12.70,1.09,red)
  rows(st,side(f,8.31,0),0,8.67,3,[2.75,6.1])
  rows(st,side(f,8.29,0),8.78,21.1,4,[2.75,6.1])
  rows(st,rear(f,-21.19),-8,1.9,4,[2.75,6.1])
  rows(st,rear(f,-21.07),2,18,6,[2.72,5.88])
  rows(st,side(f,-17.99,0,-1),-21,-10.5,4,[2.55,5.7])
  rows(st,side(f,-11.255,0,-1),-10.4,-2.1,2,[2.53])
  rows(st,side(f,-8.31,0,-1),-8,0,3,[6.13])
  rows(st,(u,y,v=0)=>f(u,y,v-10.43),-17.8,-11.4,3,[2.78,5.77])
  door(st,f,-9.72,.56,-2.07,1.19,2.27,walnut)
  st.shell.box(f,-9.72,3.32,-1.13,3.15,.26,2.02,ivory)
  for(const u of [-10.92,-8.52])st.stone.box(f,u,1.9,-.39,.21,3.08,.21,ivory)
  steps(st,f,-9.72,-.39,2.91,.57,1.26,4)
  for(const s of [-1,1]) {
    const x=5.44*s
    for(const off of [-1.03,0,1.03])windowBay(st,f,x+off,2.91,0,.93,1.66,5+s+off)
    for(const u of [1.46*s,x])windowBay(st,f,u,6.32,0,1.02,1.67,4+s+u)
    windowBay(st,f,2.21*s,2.85,0,.72,1.8,2+s)
    st.stone.box(f,7.54*s,3.99,.083,.091,7.74,.10,0xd0bfa8)
    st.stone.box(f,2.49*s,1.02,1.2,.44,.34,2.45,stone)
  }
  st.shell.box(f,0,.375,1.22,5.53,.75,2.45,red)
  st.stone.box(f,0,.77,1.22,5.66,.096,2.57,stone)
  for(const x of [-2.50,-1.29,1.29,2.50]) {
    st.stone.box(f,x,2.41,2.20,.225,3.2,.225,ivory)
    for(const y of [.9,3.86])st.stone.box(f,x,y,2.20,.36,.18,.36,ivory)
  }
  st.shell.box(f,0,4.10,1.24,5.90,.33,2.79,ivory)
  st.shell.box(f,0,4.28,1.24,6.1,.085,2.96,tile)
  gable(st,f,0,3.10,3.24,3.21,4.04,.94,tile,0xbda98e,ivory)
  st.stone.box(f,0,4.25,3.168,1.44,.41,.112,walnut)
  letters(st,f,'ΑΓΡ',4.26,3.226,.283)
  door(st,f,0,.82,0,1.31,2.39,ivory)
  arch(st,f,0,3.32,.235,2.36,.43,.104,ivory)
  for(const s of [-1,1]) {
    lights(st,f,s*.997,2.39,0,.39,1.51,1,4,ivory)
    lamp(st,f,s*1.54,2.8,.024)
  }
  steps(st,f,0,2.5,2.51,.81,1.53,5)
  // The front and side paths are already traced in OSM.
  for(const s of [-1,1]) {
    for(let i=0;i<6;i++)bush(st,f,s*(2.09+i*1.14),3.02-i*.21,.79,.77+(i%4)*.13)
    for(let i=0;i<3;i++)bush(st,f,s*(3.10+i*1.60),4.05-i*.27,.53,.46,0x607143)
  }
  pine(st,f,-11.23,1.6,.76,3.49)
  post(st,f,-5.91,7.60,0,10,.08,0xd4d4ce,.049)
  st.stone.box(f,-5.91,.26,7.60,.58,.52,.58,stone)
}

// 1952 Iuka. The enlarged upper floor cantilevers over the original chamfered
// brick corner. Chapter photograph at https://osu.deltasig.org/ and 010-049898.
export function deltaSigmaPhi(st:Street,f:Bay) {
  const red=0x8c503e, stucco=0xc3a687, tile=0x494347
  st.wall.panel(f,-1.12,3.67,0,11.76,7.34,red)
  st.wall.panel(side(f,-7,0,-1),-8.36,3.67,0,16.72,7.34,red)
  st.wall.panel(side(f,7,0),9.48,3.67,0,14.48,7.34,red)
  st.wall.panel(rear(f,-16.72),0,3.67,0,14,7.34,red)
  const corner:Bay=(u,y,v=0)=>f(5.88+(u+v)*Math.SQRT1_2,y,-1.12+(v-u)*Math.SQRT1_2)
  st.wall.panel(corner,0,3.67,0,3.17,7.34,red)
  st.shell.box(f,-.14,8.85,-8.31,14.59,3.17,17.22,stucco)
  gable(st,f,-.14,.68,15.5,18.25,10.42,2.79,tile,stucco,ivory)
  const service=side(f,7,0)
  rows(st,service,2.64,16.66,4,[2.59,5.93],1.4,1.75)
  rows(st,side(f,-7,0,-1),-16.7,0,5,[2.64,5.96])
  rows(st,rear(f,-16.72),-6.9,6.9,4,[2.65,5.91])
  rows(st,rear(f,-16.92),-7,7,4,[8.9])
  for(const s of [-1,1])rows(st,side(f,s===1?7.155:-7.435,0,s),s*1,s*16,4,[8.94],1.82,1.32)
  st.shell.box(f,8.28,2.04,-6.76,2.69,4.08,5.63,stucco)
  st.shell.box(f,8.28,4.1,-6.76,2.94,.18,5.96,tile)
  lights(st,f,8.32,2.69,-3.933,2.07,1.54,3,1,ivory)
  for(const x of [-4.25,2.56]) {
    for(const y of [2.66,5.85]) {
      for(const s of [-1,1])windowBay(st,f,x+s*.476,y,0,.88,1.69,x+2*y)
      arch(st,f,x,y+.91,.16,2.04,.15,.13,0xab6d51,ivory)
    }
    lights(st,f,x,9.2,.304,2.06,1.47,2,2,ivory)
  }
  for(const y of [2.66,5.85]) {
    windowBay(st,corner,0,y,0,1.31,1.69,y+4)
    arch(st,corner,0,y+.91,.17,1.51,.14,.125,0xad6950,ivory)
  }
  st.stone.box(f,-1.13,4.13,.062,11.76,.093,.14,0xb16b53)
  st.stone.box(corner,0,4.13,.062,3.21,.093,.14,0xb16b53)
  for(const u of [-6.76,-6.22,-.77,-.22]) {
    st.stone.box(f,u,6.93,.14,.15,.85,.36,ivory)
    beam(st,side(f,u,0),0,6.51,-.36,7.27,0,.15,.19,ivory)
  }
  const x=-1.49
  st.shell.box(f,x,.37,1.18,3.36,.74,2.4,stone)
  door(st,f,x,.74,0,1.39,2.40,ivory)
  for(const s of [-1,1]) {
    st.stone.box(f,x+s*1.41,2.21,2.01,.18,2.94,.18,ivory)
    windowBay(st,f,x+s*1.01,2.25,0,.4,1.59,0)
  }
  st.shell.box(f,x,3.63,1.12,3.48,.29,2.49,ivory)
  gable(st,f,x,2.31,3.52,2.45,3.74,.61,tile,ivory,tile)
  st.glow.box(f,x,3.44,1.16,.31,.11,.31)
  for(const [i,ch] of [...'ΔΣΦ'].entries())letters(st,f,ch,6.73-i*1.23,.194,1.012,0xf6f2e3,.62)
  steps(st,f,x,2.38,2.41,.74,1.47,5)
  walkway(st,side(f,0,4.42),0,-2.64,11.38,1.61)
  for(const u of [-6.35,-3.62,1.20,2.51,3.86,5.15])pine(st,f,u,1.88,.72,1.9+.20*Math.abs(u))
  for(const u of [-5.66,-4.47,1.93,3.1,4.18])bush(st,f,u,2.93,.79,.83)
  // Exterior steel landings on the west-facing return.
  const flank=side(f,-7,0,-1)
  for(let i=0;i<2;i++) {
    const y=3.93+i*3.17
    st.stone.box(flank,-3.47,y,.83,5.15,.16,1.65,iron)
    pickets(st,flank,-3.47,y,1.65,5.11,1.04)
    beam(st,flank,-5.88,y-3.17,-1.09,y,1.11,.13,.93,iron)
    beam(st,flank,-5.88,y-2.15,-1.09,y+1.02,1.58,.068,.06,iron)
  }
  for(const u of [-5.91,-1.06])st.stone.box(flank,u,3.55,1.52,.094,7.15,.094,iron)
}

// 1942 Iuka. Six square posts and a full width two-storey verandah.
// Current door, shutters and letters from https://oxosu.org/about
export function thetaChi(st:Street,f:Bay) {
  const white=0xe5e4dd, blue=0x20355a, tile=0x4b4b50
  st.shell.box(f,0,3.96,-5.88,16.79,7.92,6.57,0xc7c5c1)
  st.wall.box(f,-7.34,3.94,-10.4,6.43,7.88,15.13,white)
  st.wall.box(f,-.32,3.98,-13.15,9.66,7.96,8.23,white)
  st.wall.box(f,-3.01,3.75,-25.16,15.27,7.5,16.47,0xccbeb0)
  st.shell.box(f,-3.01,7.59,-25.16,15.52,.28,16.72,0x57555b)
  st.shell.box(f,-3.01,7.83,-16.86,15.52,.26,.23,0x555056)
  for(const x of [-7.38,-1.4])st.shell.box(f,x,8.06,-25.4,2.51,.81,1.7,0xaaa8a5)
  crossRoof(st,f,0,.35,17.29,9.88,7.95,3.49,tile,white)
  hip(st,f,-3.10,-3.0,15.4,14.8,7.97,3.47,tile,tile)
  gable(st,f,-4.40,.42,7.56,5.68,7.94,3.43,tile,white)
  lights(st,f,-4.40,9.08,.43,1.25,.94,2,2,white)
  st.shell.box(f,3.08,9.01,-2.06,2.06,1.32,2.09,white)
  st.shell.box(f,3.08,9.68,-2.06,2.39,.15,2.27,stone)
  lights(st,f,3.08,9.02,-1.011,1.81,.73,4,2,white)
  chimney(st,f,4.16,-5.85,7.89,11.88,.99,0x9c5c4a)
  rows(st,rear(f,-33.395),-4.4,10.35,5,[2.71,5.81])
  for(const s of [-1,1]) {
    const x=s===1?4.625:-10.645
    rows(st,side(f,x,0,s),s*17.55,s*33.20,5,[2.63,5.91])
  }
  rows(st,side(f,8.395,0),2.82,9.1,2,[2.68,6.12])
  rows(st,side(f,4.51,0),9.37,16.72,3,[2.73,6.1],1.07,1.57)
  rows(st,rear(f,-9.165),-8.19,-4.62,1,[2.73,6.1])
  for(const z of [-13.11,-11.43,-9.72])bush(st,f,5.4,z,.85,1.13)
  rows(st,side(f,-10.555,0,-1),-16.88,-3,4,[2.63,6.17])
  const face=-2.59
  for(const x of [-2.08,1.01,3.70,6.85])
    windowBay(st,f,x,6.03,face,x>6?1.46:1.00,1.46,x+3,white,blue)
  for(const x of [1.78,6.26]) {
    lights(st,f,x,2.05,face,1.68,2.06,2,1,0x875b38)
    for(const s of [-1,1])st.stone.box(f,x+s*1.14,2.05,face+.08,.49,2.14,.11,blue)
  }
  door(st,f,-2.98,.94,face,1.38,2.38,0x915737,blue)
  for(const s of [-1,1])lamp(st,f,-2.98+s*1.14,3.19,face+.08)
  st.shell.box(f,0,.42,-1.19,16.75,.84,2.82,0x9e988c)
  st.shell.box(f,0,.88,-1.19,16.95,.13,2.91,0xc2baaa)
  st.shell.box(f,0,7.83,-1.19,17.21,.31,3.08,white)
  st.shell.box(f,0,7.97,-1.19,17.49,.105,3.29,stone)
  for(const x of [-8.1,-4.94,-1.73,1.62,4.87,8.1]) {
    st.shell.box(f,x,4.26,-.059,.34,6.87,.34,ivory)
    for(const y of [1.02,7.45,7.61])st.stone.box(f,x,y,-.059,.47,.15,.47,ivory)
  }
  // Small dark house numerals over the blue architrave.
  const digits=[[1,6,3,8,3,0],[5,4,0,4,0,8,5,8,5,0,1,0],[4,0,4,8,0,2,5,2],[0,7,1,8,5,8,5,5,0,0,5,0]]
  digits.forEach((path,i)=>{
    const x=-3.34+i*.195
    for(let j=0;j+3<path.length;j+=2)
      beam(st,f,x+path[j]*.026,3.61+path[j+1]*.026,x+path[j+2]*.026,3.61+path[j+3]*.026,face+.09,.029,.037,iron)
  })
  letters(st,f,'ΘΧ',4.24,face+.067,.91,0xa62129,-6.73)
  steps(st,f,-2.46,.26,4.66,.95,1.89,6)
  walkway(st,f,-2.55,2.10,6.38,2.03)
  for(const u of [-4.71,-.20]) {
    const profile=side(f,u,0,-1)
    for(const d of [.33,1.1,1.92])st.stone.box(f,u,1.31-d*.47,d,.058,1.07,.064,iron)
    beam(st,profile,.29,1.8,2.07,.92,0,.062,.084,iron)
  }
  for(const x of [-7.42,-6.12,1.46,2.82,4.16,5.51,6.86,8.01])
    bush(st,f,x,1.48,.96,1.44+(x%2)*.08)
  for(const x of [2.56,4.88,7.31])bush(st,f,x,3.12,1.4,1.31,0x425733)
  for(const sign of [-1,1]) {
    const x=sign<0?-6.61:4.94, w=sign<0?3.81:7.35
    st.stone.box(f,x,.24,4.35,w,.48,.25,0x635344)
    pickets(st,f,x,.49,4.35,w,.68)
  }
}
