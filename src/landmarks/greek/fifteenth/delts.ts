import type { Bay } from '../../stadium/geometry'
import type { Chapter } from '../chapters'
import { beam, bush, door, front, post, steps, walkway } from '../details'
import { letters } from '../letters'
import type { Street } from '../materials'
import { black, column, glass, lantern, mass, putty, sash, side, white, windows } from './classical'

// Delta Tau Delta, 67 East 15th. Auditor 010-029802, including the pediment
// added between the 2014 and 2017 photographs and the 2022 terrace wall.
export function delts(st:Street,h:Chapter) {
  const f=front(h),cx=-1.04, face=-2.19, top=10.38
  mass(st,f,[-12.04,9.65,-13.24,face],top,h.wall)
  mass(st,f,[-9.67,7.58,-33.81,-13.19],10.13,h.wall)
  const left=side(f,-12.04,0,-1),right=side(f,9.65,0,1)
  for(const sign of [-1,1]) {
    const sideWall=sign>0?right:left, xs=[4.46,7.25,10.86].map(x=>x*sign)
    windows(st,sideWall,xs,[2.03,5.27,8.59],.99,1.52)
    st.stone.box(sideWall,7.69*sign,6.87,.041,11.11,.12,.14,0x734038)
    windows(st,side(f,sign>0?7.58:-9.67,0,sign),
      [14.92,18,20.1,23.58,26.17,28.83,31.45].map(x=>x*sign),[2.08,5.24,8.43],1.05,1.61)
    const xx=cx+sign*8.10
    for(const u of [-1.24,1.24]){
      for(const [j,y] of [2.10,5.29,8.58].entries())
        sash(st,f,xx+u,y,face,1.24,j?1.53:2.05,(j*2+(u>0?4:0))%8)
    }
    st.stone.box(f,xx,6.88,face+.023,5.59,.116,.154,0x7f4236)
    st.stone.box(f,xx,.288,face+.035,5.59,.40,.12,0x927869)
    st.stone.box(f,cx+sign*5.23,7.88,face+.139,.107,.187,.27,black)
  }
  windows(st,(x,y,z=0)=>f(x,y,-33.81-z),[-7.69,-5.08,-2.71,.41,3.57,5.85],[2,5.27,8.47])
  st.shell.box(f,-1.02,10.36,-7.69,21.79,.092,11.13,0x555657)
  st.shell.box(f,-1.05,10.19,-23.59,17.21,.13,20.63,0x777371)
  st.wall.box(f,7.31,9.24,-16.65,1.21,5.05,1.34,h.wall)
  st.shell.box(f,7.31,11.81,-16.65,1.36,.183,1.56,putty)
  st.shell.box(f,-1,10.62,-25.62,2.77,.827,1.96,0x686663)
  st.shell.box(f,-1,11.07,-25.62,2.92,.111,2.11,putty)
  // White-painted recessed center with two rows of openings.
  st.shell.box(f,cx,3.55,face+.056,9.28,6.09,.15,0xe1dbd1)
  const z=face+.17
  door(st,f,cx,.743,z,1.12,2.29,0x214939,white)
  for(const s of [-1,1]) {
    st.stone.panel(f,cx+s*.796,1.88,z+.17,.252,2.22,glass)
    for(let j=0;j<6;j++)st.stone.panel(f,cx+s*.795,1.12+j*.33,z+.18,.25,.038,putty)
    sash(st,f,cx+s*2.34,2.09,z+.016,1.12,2.1,s===1?2:4)
    sash(st,f,cx+s*2.34,5.23,z+.016,1.16,1.62,s===1?6:1)
  }
  lantern(st,f,cx,3.81,z+.163)
  st.shade.panel(f,cx,3.79,z+.152,13.78,9.64,0x281e20)
  st.stone.box(f,cx,.299,-.935,9.17,.598,2.44,0x9a8a78)
  st.stone.box(f,cx,.664,-.88,9.40,.153,2.51,putty)
  steps(st,f,cx,.365,5.41,.666,1.24,4)
  for(const off of [-3.97,-1.351,1.351,3.97]) {
    column(st,f,cx+off,-.282,.742,6.23,.262)
    st.shadow(f,cx+off,-.282,1.75,1.74,.752)
  }
  st.wall.box(f,cx,8.522,-1.854,9.24,3.812,1.16,h.wall)
  for(const [i,x] of [-2.58,0,2.58].entries()) {
    sash(st,f,cx+x,8.464,-1.274,1.22,1.58,i+3)
    st.stone.box(f,cx+x,9.344,-1.18,1.38,.15,.21,white)
  }
  st.shell.box(f,cx,6.52,-1.04,9.11,.752,2.71,white)
  st.shell.box(f,cx,6.957,-1.06,9.52,.161,3.02,putty)
  st.shell.box(f,cx,7.086,-1.04,9.68,.105,3.23,white)
  st.inscription(f,h,cx,6.523,.331,3.28,.491,'script',0x463a3b)
  letters(st,f,h.letters,4.02,face+.096,.934,white,cx-8.39)
  const y=10.542,hip=12.17
  st.shell.box(f,cx,10.363,-1.357,9.42,.41,.516,white)
  st.shell.box(f,cx,10.561,-1.31,9.84,.121,.659,putty)
  st.shell.quad(f(cx-4.99,y,-1.064),f(cx+4.99,y,-1.064),
    f(cx,hip,-1.064),f(cx,hip,-1.064),white)
  for(const s of [-1,1]) {
    const x=cx+s*5.07
    st.slate.quad(f(cx,hip,-1.03),f(x,y,-1.03),f(x,y,-5.01),f(cx,hip,-5.01),0x655c54)
    beam(st,f,cx,hip,x,y,-1.023,.182,.388,putty)
    beam(st,f,cx,hip+.101,x,y+.101,-1.018,.104,.469,white)
    for(let i=0;i<8;i++)st.stone.box(f,cx+s*(.31+i*.539),10.225,-1.04,.18,.162,.23,putty)
  }
  letters(st,f,h.letters,11.141,-1.018,.43,0x795f39,cx)
  // Low brick raised lawn, outside approach on the west and a return walk.
  st.wall.box(f,-2.08,.49,8.04,18.32,.98,.49,h.wall)
  st.stone.box(f,-2.08,1.006,8.04,18.48,.12,.58,putty)
  st.wall.box(f,-10.99,.488,6.27,.49,.97,3.64,h.wall)
  st.stone.box(f,-10.99,1.012,6.27,.56,.11,3.71,putty)
  st.shadow(f,-2.08,8.04,24.23,2.3)
  walkway(st,f,8.43,1.73,13.43,2.28)
  walkway(st,side(f,0,0,1),-2.486,-3.57,9.58,1.85)
  for(const s of [-1,1]) {
    for(let i=0;i<5;i++)bush(st,f,cx+s*(5.20+i*1.06),-.96,.842,1.24+.52*(i%2))
    for(let i=0;i<5;i++)bush(st,f,cx+s*(.74+1.2*i),6.74,.85,1.27)
    st.stone.box(f,cx+s*2.576,1.187,.29,.057,.89,.05,black)
    st.stone.box(f,cx+s*2.576,.557,1.44,.057,.93,.05,black)
    beam(st,side(f,cx+s*2.576,0,1),-.29,1.63,-1.44,1.025,0,.058,.063,black)
  }
  flag(st,f,5.68,5.02)
}

function flag(st:Street,f:Bay,x:number,z:number) {
  post(st,f,x,z,0,10.96,.083,white,.043,8)
  post(st,f,x,z,10.97,11.16,.114,0xc39840,.014,7)
  const p=(u:number,v:number,d=0)=>f(x+u*2.04,10.86-v*1.09-.33*u*u,
    z+.19*Math.sin(u*8-v*.41)*u+d)
  for(let i=0;i<8;i++)for(let j=0;j<13;j++)
    st.stone.quad(p(i/8,j/13),p((i+1)/8,j/13),p((i+1)/8,(j+1)/13),p(i/8,(j+1)/13),
      i<3&&j<7?0x283660:j%2?white:0xb52836)
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){
    const a=.024+i*.058+j%2*.026,b=.064+j*.136
    st.stone.quad(p(a-.008,b,.023),p(a,b-.018,.023),p(a+.008,b,.023),p(a,b+.018,.023),white)
  }
}
