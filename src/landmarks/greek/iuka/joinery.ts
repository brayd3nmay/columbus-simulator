import type { Bay, Batch } from '../../stadium/geometry'
import { panel, type Street } from '../materials'
import { beam, post } from '../details'

export const ivory=0xeee9de, stone=0xb6a99a, iron=0x313039, walnut=0x483936

/** Turn to a side wall. Distances along it are measured back from the facade. */
export function side(f:Bay,x:number,z:number,sign=1):Bay {
  return (u,y,v=0)=>f(x+v*sign,y,z-u*sign)
}

export function rear(f:Bay,z:number):Bay {
  return (u,y,v=0)=>f(-u,y,z-v)
}

/** A compact row of apartment windows on a side or service wing. */
export function rows(st:Street,f:Bay,x0:number,x1:number,count:number,levels:number[],
                     w=1.06,h=1.52,trim=ivory) {
  for(let i=0;i<count;i++) {
    const x=x0+(x1-x0)*(i+.5)/count
    levels.forEach((y,j)=>{
      st.shell.panel(f,x,y,.024,w+.16,h+.15,trim)
      panel(st.sash,f,x,y,.047,w,h,(i*3+j*5)%8,4,.5)
      st.stone.panel(f,x,y-h*.5-.12,.058,w+.33,.13,stone)
    })
  }
}

/** A broad casement or curtain of leaded glass with a continuous drip sill. */
export function lights(st:Street,f:Bay,x:number,y:number,z:number,w:number,h:number,
                       nx:number,ny:number,trim=walnut) {
  st.shell.panel(f,x,y,z+.027,w+.16,h+.16,trim)
  st.shell.panel(f,x,y,z+.043,w,h,0x252533)
  for(let i=0;i<nx;i++) {
    const u=x+((i+.5)/nx-.5)*w
    panel(st.sash,f,u,y,z+.058,w/nx-.07,h-.06,[0,6,3,0][i%4],4,.5,0xaca399)
  }
  for(let i=0;i<=nx;i++)
    st.stone.box(f,x+w*(i/nx-.5),y,z+.078,.082,h+.10,.12,trim)
  for(let i=0;i<=ny;i++)
    st.stone.box(f,x,y+h*(i/ny-.5),z+.093,w+.16,.084,.124,trim)
  st.stone.box(f,x,y-h*.5-.13,z+.065,w+.36,.18,.32,stone)
}

/** The ridge runs away from the street. Turn the frame for a transverse gable. */
export function gable(st:Street,f:Bay,x:number,z:number,w:number,d:number,
                      eave:number,rise:number,tile:number,gableColor:number,
                      verge=ivory,finish:Batch=st.shell) {
  const left=x-w/2,right=x+w/2,peak=eave+rise
  st.shell.box(f,x,eave-.048,z-d/2,w,.103,d,gableColor)
  for(const v of [z,z-d])finish.quad(f(left,eave,v),f(right,eave,v),f(x,peak,v),f(left,eave,v),gableColor)
  for(const u of [left,right]) {
    st.slate.quad(f(u,eave,z+.12),f(x,peak,z+.12),f(x,peak,z-d-.12),f(u,eave,z-d-.12),tile)
    st.shell.box(f,u,eave-.075,z-d/2,.15,.18,d+.29,verge)
    for(const v of [z+.11,z-d-.11])beam(st,f,u,eave,x,peak,v,.145,.17,verge)
  }
  st.shell.box(f,x,peak,z-d/2,.11,.08,d+.32,tile)
}

export function crossRoof(st:Street,f:Bay,x:number,z:number,w:number,d:number,
                          eave:number,rise:number,tile:number,wall:number,trim=ivory,finish:Batch=st.shell) {
  gable(st,side(f,x+w/2,z),d/2,0,d,w,eave,rise,tile,wall,trim,finish)
}

/** Narrow and wide hipped roof sections, including the returns on L plans. */
export function hip(st:Street,f:Bay,x:number,z:number,w:number,d:number,
                    eave:number,rise:number,tile:number,trim=ivory) {
  const l=x-w/2,r=x+w/2,b=z-d,top=eave+rise,offset=Math.min(d,w)/2
  const corners=[f(l,eave,z),f(r,eave,z),f(r,eave,b),f(l,eave,b)]
  const inner=[f(l+offset,top,z-offset),f(r-offset,top,z-offset),
               f(r-offset,top,b+offset),f(l+offset,top,b+offset)]
  for(let i=0;i<4;i++) {
    const j=(i+1)%4
    st.slate.quad(corners[i],corners[j],inner[j],inner[i],tile)
  }
  st.shell.box(f,x,eave-.074,z-d/2,w,.15,d,trim)
}

export function chimney(st:Street,f:Bay,x:number,z:number,base:number,top:number,
                        w:number,wall:number,finish:Batch=st.wall) {
  finish.box(f,x,(top+base)/2,z,w,top-base,w*.74,wall)
  st.shell.box(f,x,top,z,w+.17,.17,w*.74+.18,stone)
  st.stone.box(f,x,top+.16,z,w*.65,.28,w*.44,0x824833)
  st.stone.box(f,x,top+.32,z,w*.76,.09,w*.58,iron)
}

/** Masonry arch with a recessed dark panel. */
export function arch(st:Street,f:Bay,x:number,y:number,z:number,w:number,rise:number,
                     casing:number,trim:number,shade=0x2a2530) {
  for(let i=0;i<12;i++) {
    const p=(index:number,t:number)=>{
      const a=index*Math.PI/12
      return f(x+Math.cos(a)*(w/2+t),y+Math.sin(a)*(rise+t),z)
    }
    st.stone.quad(p(i,0),p(i,casing),p(i+1,casing),p(i+1,0),trim)
    st.stone.quad(f(x,y,z),p(i,0),p(i+1,0),f(x,y,z),shade)
  }
}

export function lamp(st:Street,f:Bay,x:number,y:number,z:number) {
  st.stone.box(f,x,y,z+.06,.19,.35,.18,iron)
  st.glow.box(f,x,y,z+.20,.14,.24,.13)
  st.stone.box(f,x,y+.16,z+.16,.25,.08,.25,iron)
  st.stone.box(f,x,y-.16,z+.16,.22,.075,.24,iron)
}

export function pine(st:Street,f:Bay,x:number,z:number,r:number,height:number) {
  st.shadow(f,x,z,r*3.35,r*3.10)
  st.stone.box(f,x,height*.15,z,r*.18,height*.3,r*.18,walnut)
  for(let i=0;i<5;i++) {
    const t=i/5,h=height*(.12+t*.71)
    post(st,f,x,z,h,Math.min(height,h+height*(.41-t*.112)),r*(1-.79*t),[0x243926,0x2c492e,0x365638,0x395e42,0x466d44][i],.03,9,st.hedge)
  }
}

export function pickets(st:Street,f:Bay,x:number,y:number,z:number,w:number,h:number) {
  for(const v of [.11,h])st.stone.box(f,x,y+v,z,w,.045,.065,iron)
  const n=Math.ceil(w/.19)
  for(let i=0;i<=n;i++) {
    const u=x+w*(i/n-.5)
    if(i%9===0||i===n)st.stone.box(f,u,y+h/2,z,.059,h,.059,iron)
    else st.stone.panel(f,u,y+h/2,z,.028,h-.04,iron)
  }
}
