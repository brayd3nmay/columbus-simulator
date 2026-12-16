import type { Bay } from '../../stadium/geometry'
import { beam, post } from '../details'
import { panel, type Street } from '../materials'

export const white=0xf1eddf, putty=0xc9bdad, zinc=0x615954, black=0x272427, glass=0x36475b
export type Rect=[number,number,number,number]

/** A local bay on a side or return wall. sign=1 faces right on the street elevation. */
export function side(f:Bay,x:number,z:number,sign:number):Bay {
  return (u,y,d=0)=>f(x+sign*d,y,z-sign*u)
}

export function mass(st:Street,f:Bay,[l,r,b,a]:Rect,height:number,brick:number) {
  st.wall.box(f,(l+r)/2,height/2,(b+a)/2,r-l,height,a-b,brick)
}

export function roof(st:Street,f:Bay,[l,r,b,a]:Rect,height:number,rise:number,hip:number,
                     color:number,brick:number) {
  const z=(a+b)/2, top=height+rise
  const L=f(l+hip,top,z),R=f(r-hip,top,z)
  st.slate.quad(f(l,height,a),f(r,height,a),R,L,color)
  st.slate.quad(f(r,height,b),f(l,height,b),L,R,color)
  const end=hip?st.slate:st.wall
  end.quad(f(r,height,a),f(r,height,b),R,R,hip?color:brick)
  end.quad(f(l,height,b),f(l,height,a),L,L,hip?color:brick)
  for(const z of [a,b])st.shell.box(f,(r+l)/2,height-.091,z,r-l+.16,.19,.17,putty)
  st.shell.box(f,(l+r)/2,top,z,r-l-2*hip,.11,.18,color)
}

export function sash(st:Street,f:Bay,x:number,y:number,z:number,w:number,h:number,index:number,
                     key=false) {
  st.shell.panel(f,x,y,z+.019,w+.13,h+.10,0x442c27)
  panel(st.sash,f,x,y,z+.044,w,h,index%8,4,.5)
  st.stone.box(f,x,y-h/2-.043,z+.057,w+.125,.104,.15,putty)
  if(key) {
    const y0=y+h/2
    st.stone.quad(f(x-.089,y0,z+.056),f(x+.089,y0,z+.056),f(x+.145,y0+.34,z+.056),
                  f(x-.145,y0+.34,z+.056),putty)
  }
}

export function windows(st:Street,f:Bay,xs:number[],rows:number[],w=1.11,h=1.62,key=false) {
  rows.forEach((y,j)=>xs.forEach((x,i)=>sash(st,f,x,y,0,w,h,(i*5+j*3)%8,key)))
}

export function column(st:Street,f:Bay,x:number,z:number,y0:number,y1:number,r:number,ionic=false) {
  st.stone.box(f,x,y0+.076,z,r*2.66,.152,r*2.66,putty)
  post(st,f,x,z,y0+.15,y0+.25,r*1.28,white,r*1.22,14)
  post(st,f,x,z,y0+.25,y0+.37,r*1.21,putty,r,14)
  post(st,f,x,z,y0+.35,y1-.34,r,white,r*.83,14)
  post(st,f,x,z,y1-.35,y1-.29,r,putty,r,14)
  post(st,f,x,z,y1-.29,y1-.12,r*.93,white,r*1.29,14)
  st.stone.box(f,x,y1-.078,z,r*2.70,.16,r*2.66,white)
  if(!ionic)return
  // Paired volutes on the front of the capitals.
  for(const sign of [-1,1]) {
    const sx=x+sign*r*1.05
    for(let i=0;i<10;i++) {
      const p=(angle:number,t=.46)=>f(sx+r*t*Math.cos(angle),y1-.253+r*t*Math.sin(angle),z+r*1.32)
      const a=i*Math.PI/5, b=a+Math.PI/5
      st.stone.quad(p(a),p(b),p(b,.24),p(a,.24),white)
      st.stone.quad(p(a,.243),p(b,.243),p(0,0),p(0,0),putty)
    }
  }
}

/** A shallow segmental masonry arch or a semicircular fanlight. */
export function arch(st:Street,f:Bay,x:number,y:number,z:number,w:number,h:number,
                     color:number,trim:number,thickness:number,fan=false) {
  const point=(i:number,t:number,d:number)=>f(
    x+(w/2+t)*Math.cos(i*Math.PI/16),y+(h+t)*Math.sin(i*Math.PI/16),z+d)
  for(let i=0;i<16;i++) {
    st.stone.quad(f(x,y,z),point(i,0,0),point(i+1,0,0),f(x,y,z),color)
    st.stone.quad(point(i,0,.047),point(i,thickness,.047),
      point(i+1,thickness,.047),point(i+1,0,.047),trim)
    st.stone.quad(point(i,thickness,.047),point(i,thickness,-.073),
      point(i+1,thickness,-.073),point(i+1,thickness,.047),trim)
  }
  if(fan)for(const k of [1,2,3])
    beam(st,f,x,y,x+w*.50*Math.cos(k*Math.PI/4),y+h*Math.sin(k*Math.PI/4),z+.014,.035,.025,trim)
}

export function lantern(st:Street,f:Bay,x:number,y:number,z:number) {
  st.stone.box(f,x,y+.15,z+.19,.061,.064,.42,black)
  st.stone.box(f,x,y+.24,z+.35,.29,.082,.29,black)
  st.glow.box(f,x,y,z+.35,.215,.4,.215)
  st.stone.box(f,x,y-.23,z+.35,.27,.081,.27,black)
  post(st,f,x,z+.35,y+.27,y+.43,.20,black,.031,6)
  for(const dx of [-.104,.104])st.stone.box(f,x+dx,y,z+.46,.023,.39,.028,black)
}
