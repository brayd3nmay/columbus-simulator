import type { Bay } from '../../stadium/geometry'
import type { Chapter } from '../chapters'
import { bush, front, post, steps, walkway } from '../details'
import { letters } from '../letters'
import type { Street } from '../materials'
import { arch, black, column, glass, mass, putty, roof, sash, side, white, windows } from './classical'

// Alpha Phi, 134 East 15th. Auditor 010-004721, street elevations 2021 and 2022.
// Five shuttered bays flank a curved loggia set one bay right of center.
export function alphaPhi(st:Street,h:Chapter) {
  const f=front(h), bx=1.38, eave=6.89, tile=0x9e7453
  mass(st,f,[-9.91,9.91,-17.35,0],eave,h.wall)
  mass(st,f,[-9.91,2.48,-23.33,-17.33],6.68,h.wall)
  // Copper-toned street roof and the attached west and rear wings.
  roof(st,f,[-10.13,10.13,-6.25,.30],eave,3.19,0,tile,h.wall)
  roof(st,f,[-10.04,-3.05,-17.44,-4.97],eave,.96,2.8,0x5c5a56,h.wall)
  st.shell.box(f,-3.7,6.72,-20.39,12.79,.24,6.33,0x545455)
  st.shell.box(f,3.2,6.994,-11.6,13.47,.21,11.5,0x65635d)
  for(const x of [1.78,6.12]) {
    st.shell.box(f,x,7.39,-14.75,1.42,.68,1.03,0x95908a)
    st.shell.panel(f,x,7.36,-14.2,1.19,.36,black)
  }
  st.wall.box(f,-8.94,9.8,-3.77,.92,2.73,1.07,h.wall)
  st.shell.box(f,-8.94,11.2,-3.77,1.06,.20,1.22,putty)
  st.shell.box(f,0,6.55,.045,19.94,.47,.25,white)
  st.shell.box(f,0,6.32,.093,20.02,.081,.29,putty)
  st.shell.box(f,0,.208,.025,19.85,.42,.08,0x856d5a)
  windows(st,side(f,-9.91,0,-1),[-20.2,-16.14,-13,-9.4,-5.18,-1.78],[2.10,5.19])
  windows(st,side(f,9.91,0,1),[2.31,5.49,9.37,12.83,15.68],[2.10,5.19])
  windows(st,(x,y,z=0)=>f(x,y,-23.33-z),[-8.1,-4.65,-1.2,1.3],[2.10,5.19])
  for(const [i,x] of [-8.35,-5.50,-2.49,5.13,8.15].entries()) {
    sash(st,f,x,2.40,0,1.14,1.95,i+1)
    sash(st,f,x,5.35,0,1.13,1.42,(i+4)%8)
    arch(st,f,x,3.387,.058,1.09,.495,glass,white,.062,true)
    st.stone.panel(f,x,3.963,.077,.14,.212,putty)
    for(const sign of [-1,1]) {
      const u=x+sign*.97
      st.stone.box(f,u,5.37,.051,.655,1.53,.094,black)
      st.stone.box(f,u,2.35,.051,.656,2.043,.094,black)
      // The shutters follow the fanlight curve on the tall first floor.
      const edge=(k:number)=>f(u+sign*.33*Math.cos(k*Math.PI/16),
                               3.37+.58*Math.sin(k*Math.PI/16),.09)
      for(let k=0;k<16;k+=2)st.stone.quad(f(u,3.36,.09),edge(k),edge(k+1),edge(k+2),black)
      for(const y of [1.48,2.11,2.68,3.32,4.76,5.29,5.99])
        st.stone.panel(f,u,y,.108,.596,.033,0x484343)
    }
    if(i!==4)dormer(st,f,[-5.56,-2.23,1.27,4.70][i],8.06,i+2)
  }
  // The center is a paneled white surround with a deep red door and fanlight.
  st.shell.box(f,bx,3.372,.075,2.87,5.98,.158,white)
  st.stone.box(f,bx,1.928,.201,1.09,2.25,.116,0x841c27)
  for(const dx of [-.239,.239])for(const [y,height] of [[1.36,.67],[2.38,.94]]) {
    st.stone.panel(f,bx+dx,y,.269,.427,height,0x5a1821)
    st.stone.panel(f,bx+dx,y,.28,.364,height-.084,0x921d25)
  }
  st.stone.box(f,bx+.442,1.96,.31,.06,.19,.069,0xd4a552)
  for(const sign of [-1,1]) {
    st.stone.panel(f,bx+sign*.819,2.414,.198,.32,1.19,glass)
    st.stone.box(f,bx+sign*1.296,3.60,.218,.17,5.75,.243,white)
    st.stone.panel(f,bx+sign*1.11,3.66,.186,.048,5.30,putty)
  }
  arch(st,f,bx,3.069,.17,2.23,.57,0xe9dec9,white,.095)
  letters(st,f,h.letters,3.39,.282,.37,0x292833,bx)
  st.stone.box(f,bx,3.85,.226,2.81,.13,.34,putty)
  sash(st,f,bx,5.28,.19,1.09,1.66,0)
  for(const [y,rise,r,color] of [
    [.05,.733,2.64,putty],[.73,.103,2.69,white],[6.43,.12,2.48,putty],
    [6.55,.483,2.42,white],[6.95,.153,2.53,putty],[7.086,.136,2.60,white]
  ])round(st,f,bx,y,rise,r,color)
  for(const a of [-1.288,-.672,.672,1.288]) {
    const x=bx+2.16*Math.sin(a),z=2.16*Math.cos(a)
    column(st,f,x,z,.834,6.47,.213)
    st.shadow(f,x,z,1.60,1.55,.85)
  }
  st.shade.panel(f,bx,3.47,.32,6.20,6.18,0x584843)
  st.shadow(f,bx,.6,5.76,5.35,.853)
  post(st,f,bx,1.73,5.10,6.44,.029,black)
  st.glow.box(f,bx,4.83,1.73,.276,.44,.28)
  for(const y of [4.568,5.096])st.stone.box(f,bx,y,1.73,.374,.093,.37,black)
  for(const s of [-1,1])st.stone.box(f,bx+s*.156,4.845,1.874,.035,.50,.037,black)
  steps(st,f,bx,2.23,3.64,.765,1.48,5,0xb9ad9c)
  walkway(st,f,bx,3.6,16.94,2.44)
  for(const s of [-1,1]) {
    const w=s<0?8.8:6.37,x=bx+s*(2.05+w/2)
    st.rock.box(f,x,.327,3.34,w,.64,.38,0x857a67)
    st.stone.box(f,x,.682,3.34,w+.06,.095,.45,putty)
    for(const d of [1.64,2.5,5.82,6.28])bush(st,f,bx+s*(d+.17),d<3?4.10:4.64,.52,d<3?.57:.97)
    for(let i=0;i<3;i++)bush(st,f,bx+s*(2.05+i*.47),8.78+i*.39,.46,.49,0x485927)
  }
  for(const x of [-8.95,-7.93,-6.97,-4.01,-2.34,4.77,7.16,8.27,9.18])bush(st,f,x,1.16,.75,.99)
}

function round(st:Street,f:Bay,x:number,y:number,rise:number,r:number,color:number) {
  const point=(i:number,t:number)=>f(x+r*Math.sin(i*Math.PI/20),t,r*Math.cos(i*Math.PI/20))
  for(let i=-10;i<10;i++) {
    const a=point(i,y), b=point(i+1,y), c=point(i+1,y+rise), d=point(i,y+rise)
    st.shell.quad(a,b,c,d,color)
    st.shell.quad(f(x,y+rise),d,c,c,color)
    if(y>6&&y<6.5)st.shell.quad(f(x,y),b,a,a,putty)
  }
}

function dormer(st:Street,f:Bay,x:number,y:number,index:number) {
  st.shell.box(f,x,y,-1.41,1.23,1.88,2.04,white)
  sash(st,f,x,y,-.39,.886,1.49,index)
  arch(st,f,x,y+.91,-.31,1.27,.20,white,putty,.086)
  for(const sign of [-1,1]){
    st.slate.quad(f(x,y+1.175,-.28),f(x+.68*sign,y+.985,-.28),
      f(x+.68*sign,y+.985,-2.64),f(x,y+1.175,-2.64),0x927358)
  }
}
