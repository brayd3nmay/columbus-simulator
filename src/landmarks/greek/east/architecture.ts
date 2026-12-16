import type { Bay } from '../../stadium/geometry'
import { beam, bush, post, steps } from '../details'
import { panel, type Street } from '../materials'

export const white=0xf4eee3, ivory=0xd3c6b4, iron=0x28282c, slate=0x4d4c52
export const both=[-1,1]

// Place a second elevation in the local coordinates of the main elevation.
// An angle of 1 quarter turn puts the viewer on the right-hand sidewalk.
export function turn(f:Bay,x:number,z:number,quarters=1):Bay {
  const a=quarters*Math.PI/2, c=Math.cos(a), s=Math.sin(a)
  return (u,y,v=0)=>f(x+c*u+s*v,y,z+c*v-s*u)
}

// Low-cost sash rows for the sides, rear and garden-level windows.
export function row(st:Street,f:Bay,xs:number[],y:number,z:number,w:number,h:number,trim=ivory) {
  xs.forEach((x,i)=>{
    st.shell.panel(f,x,y,z+.016,w+.12,h+.15,trim)
    panel(st.sash,f,x,y,z+.033,w,h,(i*5+Math.round(y*2))%8,4,.5)
    st.stone.panel(f,x,y-h/2-.062,z+.05,w+.23,.105,trim)
  })
}

// Postwar paired and tripartite panes, without a colonial sash grid.
export function casement(st:Street,f:Bay,x:number,y:number,z:number,w:number,h:number,
                         color=white,divisions=2,middle=false) {
  st.shell.panel(f,x,y,z+.012,w+.14,h+.12,0x282126)
  st.stone.box(f,x,y,z+.056,w+.078,h+.056,.096,color)
  const dx=w/divisions
  for(let i=0;i<divisions;i++) {
    const xx=x+(i+.5)*dx-w*.5
    // Two crops of a single pane preserve sky reflection, blinds and the
    // nighttime mask without borrowing the colonial muntins.
    const n=Math.abs(Math.floor(41*Math.sin(113.03*x+37*y+11*i)))%8
    for(const section of [0,1]) {
      const y0=y-section*(h-.074)/2,y1=y0+(h-.074)*.5
      const a=xx-(dx-.058)/2,b=xx+(dx-.058)/2
      const u=128*(n%4), v=512-256*Math.floor(n/4)-132*section
      st.sash.quad(f(a,y0,z+.113),f(b,y0,z+.113),f(b,y1,z+.113),f(a,y1,z+.113),
        section?0xc9d0d3:0xe4e6e5,[(u+48)/512,(v-60)/512,(u+79)/512,(v-14)/512])
    }
    if(middle)st.stone.panel(f,xx,y,z+.119,dx,.057,color)
  }
  st.stone.box(f,x,y-h/2-.025,z+.08,w+.16,.065,.17,color)
}

// Ridge parallel to local z. Front and back gables meet the shingles under
// projecting rake boards. Rotate the frame for a side-gabled volume.
export function gable(st:Street,f:Bay,x:number,z:number,w:number,d:number,y:number,rise:number,
                      finish:number,roof=slate,overhang=.2,trim=white,recess=0) {
  const l=x-w/2, r=x+w/2, b=z-d/2, a=z+d/2
  const h=y+rise, edge=y-overhang*rise/(w/2)
  for(const sign of both) {
    const end=sign>0?a:b, out=end+sign*overhang
    const wall=end-(sign>0?recess:0)
    st.shell.quad(f(l,y,wall),f(r,y,wall),f(x,h,wall),f(l,y,wall),finish)
    for(const corner of [l-overhang,r+overhang])
      beam(st,f,x,h,corner,edge,out,.135,.13,trim)
    const e=x+sign*(w/2+overhang)
    st.slate.quad(f(x,h,a+overhang),f(e,edge,a+overhang),f(e,edge,b-overhang),f(x,h,b-overhang),roof)
    st.shell.box(f,e,edge-.054,z,.101,.127,d+2*overhang,trim)
  }
  st.shell.box(f,x,h+.018,z,.126,.071,d+2*overhang,roof)
}

export function hip(st:Street,f:Bay,x:number,z:number,w:number,d:number,y:number,rise:number,
                    roof=slate,trim=ivory) {
  const u=Math.max(0,(w-d)/2), v=Math.max(0,(d-w)/2), h=y+rise
  w+=.45
  d+=.45
  for(const s of both) {
    st.slate.quad(f(x-w/2,y,z+s*d/2),f(x+w/2,y,z+s*d/2),f(x+u,h,z+s*v),f(x-u,h,z+s*v),roof)
    st.slate.quad(f(x+s*w/2,y,z+d/2),f(x+s*w/2,y,z-d/2),f(x+s*u,h,z-v),f(x+s*u,h,z+v),roof)
  }
  st.shell.box(f,x,y-.063,z,w,.14,d,trim)
  st.shell.box(f,x,y-.185,z,w-.16,.10,d-.16,trim)
}

export function stack(st:Street,f:Bay,x:number,z:number,y:number,w:number,h:number,brick:number) {
  st.wall.box(f,x,y+h/2,z,w,h,.86,brick)
  st.shell.box(f,x,y+h-.12,z,w+.13,.22,1.02,brick)
  st.shell.box(f,x,y+h,z,w+.19,.088,1.08,ivory)
  for(const s of both)st.stone.box(f,x+s*w*.23,y+h+.115,z,.28,.23,.32,0x865642)
}

export function column(st:Street,f:Bay,x:number,z:number,base:number,top:number,r:number,square=false) {
  st.shell.box(f,x,base+.074,z,2.64*r,.148,2.64*r,ivory)
  st.stone.box(f,x,base+.19,z,2.38*r,.09,2.38*r,white)
  if(square) st.shell.box(f,x,(base+top)/2,z,1.92*r,top-base-.2,1.92*r,white)
  else {
    post(st,f,x,z,base+.15,top-.087,r,white,r*.82,12)
    post(st,f,x,z,base+.22,base+.31,r*1.19,white,r,12)
    post(st,f,x,z,top-.21,top-.075,r*.85,white,1.16*r,12)
  }
  st.stone.box(f,x,top-.055,z,r*2.48,.137,r*2.48,white)
}

export function stair(st:Street,f:Bay,x:number,z:number,w:number,h:number,d:number,
                      railing=true,paint=iron) {
  const count=Math.round(h/.165)
  steps(st,f,x,z,w,h,d,count,0xbfb29f)
  if(!railing)return
  for(const s of both) {
    const sf=turn(f,x+s*(w/2-.12),z,-1)
    for(const y of [.14,.91])beam(st,sf,-.18,h+y,0,h+y,0,.060,.065,paint)
    for(const y of [.14,.91])beam(st,sf,0,h+y,d-.07,y+h/count,0,.060,.065,paint)
    for(let i=0;i<count;i++) {
      const thick=i===0||i===count-1?.052:.028
      st.stone.box(sf,(i+.48)*d/count,h*(1-i/count)+.454,0,thick,.92,thick,paint)
    }
  }
}

export function bed(st:Street,f:Bay,x:number,z:number,w:number,h:number) {
  const n=Math.max(1,Math.floor(w/.75)), cell=w/n
  st.stone.box(f,x,.042,z,w+.17,.075,1.14,0x4c382a)
  for(let i=0;i<n;i++)bush(st,f,x+cell*(i+.5)-w/2,z,cell*.61,h*(.91+.08*Math.sin(i*5)),
    [0x324e2c,0x43622b,0x3b5c30][i%3])
}

export function sconce(st:Street,f:Bay,x:number,y:number,z:number) {
  st.stone.box(f,x,y,z+.073,.12,.37,.138,iron)
  st.glow.box(f,x,y,z+.18,.18,.32,.15,0xffe7c4)
  for(const sign of both)st.stone.box(f,x,y+.18*sign,z+.18,.24,.061,.20,iron)
}

// Use the same falloff texture as the planting beds, sampled vertically
// under an overhang. The wall receives the shadow behind its window trims.
export function shade(st:Street,f:Bay,x:number,y:number,z:number,w:number,depth:number) {
  const a=x-w*.5,b=x+w*.5
  st.shade.quad(f(a,y-depth,z),f(b,y-depth,z),f(b,y,z),f(a,y,z),0x261b18,[.402,.021,.598,.329])
}
