// Elevations are in metres in the street frame, +z facing the sidewalk.
// The eaves, pitched roofs and projecting bays share the measured plan bounds.
import type { Batch, Bay } from '../../stadium/geometry'
import { beam, post } from '../details'
import { panel, type Street } from '../materials'

export const cream=0xf4ebdb, ivory=0xfff8eb, zinc=0x45474b

export function right(f:Bay):Bay {
  return (x,y,z=0)=>f(z,y,-x)
}

export function left(f:Bay):Bay {
  return (x,y,z=0)=>f(-z,y,x)
}

export function rear(f:Bay):Bay {
  return (x,y,z=0)=>f(-x,y,-z)
}

export function block(batch:Batch,f:Bay,x0:number,x1:number,z0:number,z1:number,
                      y1:number,color:number,y0=0) {
  batch.box(f,(x1+x0)*.5,(y1+y0)*.5,(z1+z0)*.5,x1-x0,y1-y0,z1-z0,color)
}

/** A ridge parallel to z. Turn the frame for a side gable. */
export function gable(st:Street,f:Bay,x0:number,x1:number,z0:number,z1:number,
                      y:number,rise:number,roof:number,face:number,trim:number,wall=st.wall) {
  const x=(x0+x1)/2, half=(x1-x0)/2, top=y+rise
  const over=.15, low=y-over*rise/half
  for (const z of [z0,z1]) {
    wall.quad(f(x0,y-.03,z),f(x1,y-.03,z),f(x,top,z),f(x,top,z),face)
    for (const s of [-1,1])
      beam(st,f,x+s*(half+over),low,x,top,z+(z===z0?-.145:.145),.17,.17,trim)
  }
  for(const edge of [x0-over,x1+over]){
    st.slate.quad(f(edge,low,z1+.24),f(x,top,z1+.24),f(x,top,z0-.24),f(edge,low,z0-.24),roof)
    st.shell.box(f,edge,low-.06,(z0+z1)/2,.13,.18,z1-z0+.44,trim)
  }
  st.shell.box(f,x,top,(z0+z1)/2,.15,.11,z1-z0+.5,roof)
}

/** Capped hip. A shallow inset leaves a long flat service well. */
export function hip(st:Street,f:Bay,x0:number,x1:number,z0:number,z1:number,
                    y:number,rise:number,color:number,trim=cream,run=Infinity) {
  x0-=.20; x1+=.20; z0-=.20; z1+=.20
  block(st.shell,f,x0,x1,z0,z1,y+.03,trim,y-.21)
  const a=Math.min((x1-x0)/2,(z1-z0)/2,run)
  const h=y+rise, e=y+.05
  const A=f(x0,e,z1),B=f(x1,e,z1),C=f(x1,e,z0),D=f(x0,e,z0)
  const p=f(x0+a,h,z1-a),q=f(x1-a,h,z1-a),r=f(x1-a,h,z0+a),s=f(x0+a,h,z0+a)
  for(const [i,j,k,l] of [[A,B,q,p],[B,C,r,q],[C,D,s,r],[D,A,p,s]])st.slate.quad(i,j,k,l,color)
  if (a*2<Math.min(x1-x0,z1-z0)) st.shell.quad(p,q,r,s,color)
}

export function dormer(st:Street,f:Bay,x:number,y:number,z:number,w:number,h:number,roof:number,
                       peaked=true,trim=ivory) {
  const cap=y+h*.5+.15
  block(st.shell,f,x-w/2,x+w/2,z-2.3,z,cap,trim,y-h*.5-.12)
  panel(st.sash,f,x,y,z+.012,w-.23,h,Math.round(Math.abs(x))%8,4,.5)
  if(peaked) {
    const p=f(x,cap+.36,z+.08)
    st.shell.quad(f(x-w/2,cap-.01,z+.08),f(x+w/2,cap-.01,z+.08),p,p,trim)
    for(const s of [-1,1]){
      st.slate.quad(f(x+s*(w*.5+.1),cap,z+.13),f(x,cap+.41,z+.13),
                    f(x,cap+.41,z-2.3),f(x+s*(w*.5+.1),cap,z-2.3),roof)
      const edge=x+s*(w*.5+.1)
      st.stone.quad(f(edge,cap-.04,z+.134),f(x,cap+.37,z+.134),
                    f(x,cap+.46,z+.134),f(edge,cap+.05,z+.134),trim)
    }
  }else{
    st.shell.box(f,x,cap+.05,z-1.03,w+.18,.14,2.37,trim)
    st.shell.box(f,x,cap+.14,z-1.03,w+.21,.06,2.4,roof)
  }
}

/** Compact side and grouped sash lights. The trim is inset into the wall. */
export function panes(st:Street,f:Bay,xs:number[],ys:number[],z:number,w:number,h:number,
                      trim=cream,tint=0xffffff) {
  for (const x of xs) for (const y of ys) {
    st.shell.panel(f,x,y,z+.024,w+.18,h+.17,0x493930)
    st.stone.panel(f,x,y,z+.039,w+.14,h+.13,trim)
    panel(st.sash,f,x,y,z+.05,w,h,Math.abs(Math.round(x*1.36+y*2))%8,4,.5,tint)
    st.stone.panel(f,x,y-h*.5-.067,z+.063,w+.27,.1,trim)
  }
}

export function column(st:Street,f:Bay,x:number,z:number,base:number,top:number,r:number,
                         color=ivory,ornate=false) {
  const d=r*2.52
  const plinth=ornate?.13:.18
  st.stone.box(f,x,base+plinth*.5,z,d,plinth,d,color)
  if(ornate)post(st,f,x,z,base+.13,base+.25,r*1.14,color,r*1.11,8)
  post(st,f,x,z,base+(ornate?.25:plinth),top-.32,r,color,r*.81,ornate?12:8)
  post(st,f,x,z,top-.32,top-.14,r*.86,color,r*1.2,8)
  st.stone.box(f,x,top-.07,z,d,.14,d,color)
  if(ornate){
    // Shallow flutes run up the tapered shaft. Fan a ring of leaves
    // over the necking to support the square abacus above.
    function point(angle:number,dy:number,radius:number) {
      return f(x+Math.sin(angle)*radius*r,dy,z+Math.cos(angle)*radius*r)
    }
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6
      st.stone.quad(point(a-.062,base+.25,1.005),point(a+.062,base+.25,1.005),
                    point(a+.062,top-.32,.816),point(a-.062,top-.32,.816),0xd1c8b9)
      st.stone.quad(point(a-.08,top-.42,.82),point(a+.08,top-.42,.82),
                    point(a+.19,top-.17,1.22),point(a-.19,top-.17,1.22),color)
    }
    post(st,f,x,z,top-.49,top-.44,r*.94,color,r*.94,12)
    post(st,f,x,z,base+.24,base+.32,r*1.06,color,r*1.003,12)
    for(const s of [-1,1]){
      st.stone.box(f,x+s*r*.86,top-.19,z+r*.76,r*.52,.21,r*.53,color)
      st.stone.box(f,x+s*r*.66,top-.33,z+r*.66,r*.43,.13,r*.43,color)
    }
  }
}

export function roundel(st:Street,f:Bay,x:number,y:number,z:number,r:number,trim:number,
                        glass=0x2c3946,ratio=1) {
  const p=(i:number,a:number,d:number)=>f(x+r*a*Math.cos(i*Math.PI/8),
    y+r*ratio*a*Math.sin(i*Math.PI/8),z+d)
  for(let i=0;i<16;i++){
    st.stone.quad(p(i,1,.048),p(i+1,1,.048),p(i+1,.81,.048),p(i,.81,.048),trim)
    if(i%2===0)st.stone.quad(p(i,.87,.036),p(i+1,.87,.036),p(i+2,.87,.036),p(0,0,.036),glass)
  }
  st.stone.panel(f,x,y,z+.063,.035,r*1.62*ratio,trim)
  st.stone.panel(f,x,y,z+.063,r*1.62,.035,trim)
}

export function flue(batch:Batch,f:Bay,x:number,z:number,y:number,w:number,d:number,color:number) {
  batch.box(f,x,y*.5,z,w,y,d,color)
  batch.box(f,x,y-.33,z,w+.1,.14,d+.1,color)
  batch.box(f,x,y,z,w+.21,.16,d+.21,color)
  batch.box(f,x,y+.089,z,w*.8,.02,d*.82,0x392e2b)
}
