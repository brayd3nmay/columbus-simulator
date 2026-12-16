import { bay, type Bay } from '../stadium/geometry'
import type { Chapter } from './chapters'
import { panel, type Street } from './materials'

/** Local +x is right from the street, +z is toward the street. */
export function front(h:Chapter):Bay {
  return bay(h.walk[2],h.walk[3],h.heading*Math.PI/180)
}

export function post(st:Street,f:Bay,x:number,z:number,y0:number,y1:number,r:number,
                     color:number,rTop=r,sides=10,batch=st.stone) {
  function point(i:number,y:number,radius:number) {
    const t=i*2*Math.PI/sides
    return f(x+Math.sin(t)*radius,y,z+Math.cos(t)*radius)
  }
  for(let i=0;i<sides;i++)
    batch.quad(point(i,y0,r),point(i+1,y0,r),point(i+1,y1,rTop),point(i,y1,rTop),color)
}

/** z is the surface of the wall, y the centerline of the sash. */
export function windowBay(st:Street,f:Bay,x:number,y:number,z:number,w:number,h:number,
                          index:number,trim=0xefe6d7,shutters?:number) {
  const sill=y-h/2, top=y+h/2
  st.shell.panel(f,x,y,z+.021,w+.20,h+.22,0x312524)
  st.stone.panel(f,x,y,z+.059,w+.14,h+.13,trim)
  panel(st.sash,f,x,y,z+.071,w,h,Math.abs(Math.floor(index))%8,4,.5)
  st.stone.box(f,x,sill-.09,z+.087,w+.30,.14,.23,trim)
  st.stone.box(f,x,top+.079,z+.060,w+.17,.11,.16,trim)
  if(shutters===undefined)return
  const sw=Math.min(.47,w*.38)
  for(const sign of [-1,1]) {
    const sx=x+sign*((w+sw)/2+.10)
    st.stone.panel(f,sx,y,z+.077,sw,h+.12,shutters)
    for(const dy of [-.42,0,.42])st.stone.panel(f,sx,y+dy*h,z+.087,sw,.044,0x201f22)
  }
}

export function bush(st:Street,f:Bay,x:number,z:number,r:number,height:number,color=0x396136) {
  const seed=x*3.911+z*7.149
  const ring=(i:number,k:number)=>{
    const a=i*Math.PI/4, v=Math.sin(a*3+k*1.21+seed), d=r*[.66,1,.78,0][k]*(1+.13*v)
    const y=height*([.019,.43,.861,1][k]+(k===1||k===2?.08*v:0))
    return f(x+Math.sin(a)*d,y,z+Math.cos(a)*d)
  }
  st.shadow(f,x,z,4.6*r,4.4*r)
  for(let i=0;i<8;i++)for(let k=0;k<3;k++){
    st.hedge.quad(ring(i,k),ring(i+1,k),ring(i+1,k+1),ring(i,k+1),color)
  }
}

/** Highest step begins at z and runs outward. */
export function steps(st:Street,f:Bay,x:number,z:number,w:number,height:number,depth:number,
                      count:number,color=0xb5aa9d) {
  st.shadow(f,x,z+depth*.7,w*1.7,depth*2.2)
  st.stairs(f,x,z,height,depth,()=>{
    const tread=depth/count, x0=x-w/2, x1=x+w/2
    for (let i=0;i<count;i++) {
      const y=height*(1-i/count), d=z+tread*i, edge=d+tread
      st.stone.quad(f(x0,y,edge),f(x1,y,edge),f(x1,y,d),f(x0,y,d),color)
      st.stone.panel(f,x,y-height/(2*count),edge,w,height/count,color)
      // The overhanging nosing leaves a narrow shadow below each tread.
      st.stone.panel(f,x,y-height*.115/count,edge+.008,w,height*.18/count,0x756754)
      for(const xx of [x0,x1])
        st.stone.quad(f(xx,0,d),f(xx,0,edge),f(xx,y,edge),f(xx,y,d),color)
    }
  })
}

export function rail(st:Street,f:Bay,x:number,y:number,z:number,w:number,height:number,color=0x313238) {
  const n=Math.max(1,Math.round(w/.165))
  for(const dy of [.095,height])st.stone.box(f,x,y+dy,z,w+.064,.052,.066,color)
  for(let i=0;i<=n;i++) {
    const sx=x+w*(i/n-.5)
    if(i===0||i===n)st.stone.box(f,sx,y+height/2,z,.058,height,.058,color)
    else st.stone.panel(f,sx,y+height/2,z,.032,height,color)
  }
}

export function beam(st:Street,f:Bay,x1:number,y1:number,x2:number,y2:number,z:number,
                     thick:number,depth:number,color:number) {
  const len=Math.hypot(x2-x1,y2-y1)
  if (len<.001)return
  const c=(x2-x1)/len,s=(y2-y1)/len
  const slope:Bay=(u,v,w=0)=>f(x1+u*c-v*s,y1+u*s+v*c,z+w)
  st.stone.box(slope,len/2,0,0,len,thick,depth,color)
}

export function door(st:Street,f:Bay,x:number,yBase:number,z:number,w:number,h:number,
                     color:number,trim=0xefe6d7) {
  st.stone.box(f,x,yBase+h*.5,z+.042,w+.32,h+.21,.17,trim)
  st.stone.panel(f,x,yBase+h*.5,z+.135,w+.071,h+.07,0x221c1e)
  const leaves=w>=1.54?2:1, leaf=w/leaves
  for(let i=0;i<leaves;i++) {
    const cx=x-w/2+(i+.5)*leaf
    st.stone.box(f,cx,yBase+h*.5,z+.160,leaf-.028,h,.045,color)
    for(const sign of [-1,1]) {
      const sx=cx+sign*leaf*.216
      st.stone.panel(f,sx,yBase+h*.238,z+.19,leaf*.366,h*.324,0x2b1e20)
      st.stone.panel(f,sx,yBase+h*.238,z+.20,leaf*.31,h*.291,color)
      st.stone.panel(f,sx,yBase+h*.688,z+.19,leaf*.366,h*.417,0x314051)
      st.stone.panel(f,sx,yBase+h*.688,z+.20,leaf*.366,.042,color)
    }
    st.stone.box(f,cx+(i===0?.383:-.383)*leaf,yBase+h*.454,z+.23,.058,.263,.067,0xd5ac6f)
  }
}

export function walkway(st:Street,f:Bay,x:number,startZ:number,endZ:number,
                        width=1.7,color=0xc6c3bb) {
  const segments=Math.max(1,Math.round(Math.abs(endZ-startZ)/1.32))
  const a=Math.min(startZ,endZ),length=Math.abs(endZ-startZ)/segments
  for(let i=0;i<segments;i++){
    const z0=a+length*i,z1=z0+length-.025
    // Subdivide each paving stone across the slope. A wide one-piece slab
    // cuts into the steep crowns on Iuka and East 17th.
    const n=Math.ceil(width/.82)
    for(let k=0;k<n;k++)for(let j=0;j<2;j++) {
      const left=x-width/2+width*k/n, right=left+width/n
      const near=z0+(z1-z0)*j/2,far=near+(z1-z0)/2
      st.stone.quad(f(left,.052,near),f(left,.052,far),f(right,.052,far),f(right,.052,near),color)
    }
  }
}
