import type { Bay } from '../../stadium/geometry'
import type { Chapter } from '../chapters'
import { bush, front, post, steps, walkway } from '../details'
import { letters } from '../letters'
import { panel, type Street } from '../materials'
import { arch, black, glass, mass, putty, roof, sash, side, white, windows } from './classical'

// Alpha Chi Omega, 103 East 15th. County parcel 010-038495. The lettering
// moved from the west wing to the east wing between the 2014 and 2022 photos.
export function alphaChi(st:Street,h:Chapter) {
  const f=front(h), door=1.79, eave=10.19, tile=0x615a54
  mass(st,f,[-12.52,12.52,-13.10,0],eave,h.wall)
  mass(st,f,[-9.52,10.24,-19.20,-13.07],9.68,h.wall)
  roof(st,f,[-12.69,12.69,-11.26,.61],eave,2.98,0,tile,h.wall)
  st.shell.box(f,.02,10.22,-11.69,25.04,.13,2.92,0x716763)
  st.shell.box(f,.35,9.70,-16.15,19.87,.17,6.28,0x997866)
  for(let i=0;i<4;i++){
    const x=-8.29+i*1.22
    st.shell.box(f,x,10.08,-15.36,1.04,.72,1.24,0xa59289)
    st.shell.panel(f,x,10.06,-14.73,.73,.45,0x323237)
  }
  st.shell.box(f,0,9.99,.152,25.32,.31,.84,putty)
  st.shell.box(f,0,10.13,.56,25.41,.085,.17,white)
  st.shell.box(f,0,.207,.021,25.16,.41,.09,0x75533f)
  for(const z of [0,1]) {
    const sign=z?1:-1
    windows(st,side(f,sign*12.52,0,sign),[2.14,5.28,7.80,10.97].map(x=>x*sign),
            [1.62,5.11,8.56],1.06,1.68)
    windows(st,side(f,sign===1?10.24:-9.52,0,sign),[14.83*sign,17.73*sign],[1.74,5.06,8.32])
  }
  windows(st,(x,y,z=0)=>f(x,y,-19.2-z),[-7.63,-4.42,-1.18,2.21,5.44,8.58],[1.53,5.05,8.39])
  const bays=[-10.66,-6.65,-2.71,6.24,10.35]
  bays.forEach((x,i)=>{
    for(let row=0;row<3;row++) {
      if(!row&&i<2)continue
      const y=1.69+row*3.45
      st.stone.box(f,x,y,.058,1.83,2.14,.138,0xd2c5ac)
      panel(st.sash,f,x,y,.139,1.437,1.898,(i*3+row)%8,4,.50)
      st.stone.panel(f,x,y,.153,.074,1.95,white)
      if(row===2)bonnet(st,f,x,eave)
      else arch(st,f,x,y+1.04,.12,1.73,.322,putty,putty,.044)
    }
  })
  for(const s of [-1,1]) {
    sash(st,f,door+1.23*s,8.76,0,.52,1.46,6)
    st.stone.box(f,door+2.88*s,4.96,.087,.116,9.86,.194,putty)
    st.stone.box(f,door+2.88*s,9.83,.11,.32,.25,.43,putty)
    for(const y of [1.21,4.52,8.43])st.stone.box(f,door+2.88*s,y,.112,.145,.078,.226,white)
  }
  for(const [i,ch] of Array.from(h.letters).entries())letters(st,f,ch,5.84-i*.736,.074,.603,white,-4.67)
  // Long, shallow sunroom with a standing seam roof.
  const sun=-8.54
  st.shell.box(f,sun,1.562,.684,7.29,3.12,1.49,putty)
  st.shell.box(f,sun,2.967,.729,7.46,.24,1.51,white)
  for(let i=0;i<7;i++){
    const x=sun+(i-3)*.986
    panel(st.sash,f,x,1.64,1.449,.886,1.985,(2+i)%8,4,.5)
    st.stone.box(f,x-.465,1.67,1.453,.084,2.32,.092,white)
  }
  st.slate.quad(f(sun-3.82,3.134,1.58),f(sun+3.82,3.134,1.58),f(sun,3.76,-.08),f(sun,3.76,-.08),0x3c4754)
  for(const sign of [-1,1]){
    const x=sun+3.82*sign
    st.slate.quad(f(x,3.134,1.58),f(x,3.134,-.12),f(sun,3.76,-.08),f(sun,3.76,-.08),0x3c4754)
    st.shell.box(f,x,3.077,.761,.072,.123,1.61,zinc)
  }
  st.shell.box(f,sun,3.077,1.56,7.70,.122,.107,zinc)

  // Painted doorway, mullioned sidelights, upper French doors and a small
  // outward-bowed iron balcony with balusters that narrow at the top.
  st.shell.box(f,door,3.01,.107,4.15,5.82,.25,putty)
  st.stone.box(f,door,1.53,.256,1.28,2.63,.109,0xb32a27)
  st.stone.box(f,door+.523,1.29,.364,.073,.252,.078,0xb49852)
  for(const sign of [-1,1]){
    const x=door+1.176*sign
    for(const dx of [-.231,.231])st.stone.panel(f,x+dx,1.578,.259,.381,2.436,glass)
    st.stone.box(f,door+1.89*sign,3.24,.26,.19,6.30,.21,white)
  }
  for(let i=-2;i<=2;i++)sash(st,f,door+i*.66,4.88,.256,.595,2.13,(i+4)%8)
  arch(st,f,door,5.998,.252,3.81,.926,putty,white,.184)
  arch(st,f,door,6.042,.33,3.31,.76,0xb7b19e,putty,.076)
  for(let i=-2;i<=2;i++)st.stone.panel(f,door+i*.639,6.098,.37,.55,.264,glass)
  const width=2.03
  for(let i=0;i<25;i++) {
    const edge=(k:number,y:number,d=0)=>f(door+width*(2*k/25-1),y,.371+.803*Math.sin(k*Math.PI/25)+d)
    for(const [y,t] of [[3.412,.21],[4.53,.061]]) {
      st.stone.quad(edge(i,y),edge(i+1,y),edge(i+1,y+t),edge(i,y+t),black)
      if(y<4)st.stone.quad(edge(i,y+t),edge(i+1,y+t),f(door,y+t,.12),f(door,y+t,.12),black)
    }
    for(const [a,b] of [[0,.55],[.55,1]]) {
      const pt=(t:number,d:number)=>edge(i+d,3.62+.91*t,Math.sin(t*Math.PI*1.22)*.137)
      st.stone.quad(pt(a,-.14),pt(a,.14),pt(b,.14),pt(b,-.14),black)
    }
  }
  st.shade.panel(f,door,3.05,.327,6.10,3.58,0x35261e)
  steps(st,f,door,.184,4.44,.247,.68,2)
  walkway(st,f,door,.79,16.01,2.82)
  const wall=(x:number,z:number,w:number,d:number)=>{
    st.wall.box(f,x,.449,z,w,.886,d,h.wall)
    st.stone.box(f,x,.926,z,w+.087,.097,d+.087,putty)
    st.shadow(f,x,z,1.57*w+.58,1.63*d+.57)
  }
  wall(-6.40,10.42,12.46,.39)
  wall(-.371,8.71,.39,3.41)
  wall(-12.46,8.69,.39,3.46)
  for(let i=0;i<10;i++)bush(st,f,-11.86+i*1.16,9.69,.43,.938,0x38542d)
  for(let i=0;i<7;i++)bush(st,f,sun-2.98+i,2.123,.645,.79,0x395532)
  for(const x of [4.96,5.93,7.07,8.24,9.31,10.37,11.37])bush(st,f,x,1.10,.770,.68,0x546934)
}

const zinc=0x525152
function bonnet(st:Street,f:Bay,x:number,eave:number) {
  // The scalloped eaves turn up over the top floor, rather than freestanding dormers.
  arch(st,f,x,eave-.38,.692,2.21,.64,putty,white,.088)
  for(let i=0;i<14;i++){
    const p=(j:number,z:number)=>f(x+1.18*Math.cos(j*Math.PI/14),
      eave-.374+.730*Math.sin(j*Math.PI/14),z)
    st.slate.quad(p(i,.688),p(i+1,.688),p(i+1,-.643),p(i,-.643),zinc)
  }
}
