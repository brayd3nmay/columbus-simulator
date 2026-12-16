import { ShapeUtils, Vector2 } from 'three'
import { elevation } from '../../elevation'
import type { Building } from '../../data'
import { bay, type Bay, type Batch, type Point } from '../stadium/geometry'
import { Pane, type Yard } from './materials'

export type Site={yard:Yard, b:Building, f:Bay}
export type Wall={f:Bay, w:number, side:number, i:number}
export type Ring=number[]
export const south=0,east=1,north=2,west=3
export const iron=0x393a3b, stone=0xcbbfa5

/** Project the mapped boundary onto a building's primary grid. */
export function site(yard:Yard,b:Building,deg:number):Site{
  const angle=deg*Math.PI/180, c=Math.cos(angle),s=Math.sin(angle)
  let left=Infinity,back=Infinity
  for(let i=0;i<b.p.length;i+=2){
    left=Math.min(left,c*b.p[i]+s*b.p[i+1])
    back=Math.min(back,c*b.p[i+1]-s*b.p[i])
  }
  const f=bay(c*left-s*back,s*left+c*back,-angle)
  const x=b.p.filter((_,i)=>i%2===0), z=b.p.filter((_,i)=>i%2===1)
  yard.zone((Math.min(...x)+Math.max(...x))/2,(Math.min(...z)+Math.max(...z))/2)
  yard.level(b.base??elevation(b.p[0],b.p[1]))
  return {yard,b,f}
}

export function side(f:Bay,x:number,z:number,dir:number):Bay {
  const [u,,v]=f(x,0,z),[a,,b]=f(x+1,0,z)
  return bay(u,v,Math.atan2(v-b,a-u)+dir*Math.PI/2)
}

export function edge(f:Bay,x:number,z:number,x1:number,z1:number){
  const [a,,b]=f(x,0,z),[c,,d]=f(x1,0,z1)
  return bay((a+c)/2,(b+d)/2,Math.atan2(b-d,c-a))
}

export function rect(x:number,z:number,x1:number,z1:number):Ring {
  return [x,z,x1,z,x1,z1,x,z1]
}

/** Rings begin at the north-west corner and follow clockwise map order.
 *  Turning each wall around gives a frame whose +z direction faces outside. */
export function block(s:Site,p:Ring,base:number,top:number,tone:number,roof:number,
                      dress?:(e:Wall)=>void,brick=true) {
  const {yard:y,f}=s
  const poly:Vector2[]=[], caps:Point[]=[]
  for(let k=0;k<p.length;k+=2){
    const j=(k+2)%p.length
    const x=p[k],z=p[k+1],x1=p[j],z1=p[j+1]
    const g=edge(f,x1,z1,x,z)
    const w=Math.hypot(x1-x,z1-z),h=top-base
    if(w<.015)continue
    if(brick)y.wall(g,0,base+h/2,0,w,h,tone)
    else y.finish.panel(g,0,base+h/2,0,w,h,tone)
    poly.push(new Vector2(x,z)); caps.push(f(x,top,z))
    const dir=Math.abs(x-x1)>Math.abs(z-z1)?(x>x1?south:north):(z1>z?east:west)
    dress?.({f:g,w,side:dir,i:k/2})
  }
  for(const [a,b,c] of ShapeUtils.triangulateShape(poly,[])){
    y.finish.quad(caps[a],caps[c],caps[b],caps[b],roof)
  }
}

/** Follow all jogs of an OSM outline and keep the bay order stable. */
export function boundary(s:Site,top:number,tone:number,roof:number,dress:(e:Wall)=>void){
  block({...s,f:bay(0,0,0)},s.b.p,-.55,top,tone,roof,dress)
}

export function rail(y:Yard,f:Bay,x:number,z:number,base:number,w:number,n:number,tone=iron){
  for(const a of [.11,.47,1])y.detail.box(f,x,base+a,z,w,.045,.056,tone)
  for(let i=0;i<=n;i++)y.detail.box(f,x+w*(i/n-.5),base+.5,z,.05,1,.06,tone)
}

export function post(batch:Batch,f:Bay,x:number,z:number,base:number,top:number,r:number,tone:number,sides=8){
  const v=(i:number,h:number)=>f(x+r*Math.sin(Math.PI*2*i/sides),h,z+r*Math.cos(Math.PI*2*i/sides))
  for(let i=0;i<sides;i++)batch.quad(v(i,base),v(i+1,base),v(i+1,top),v(i,top),tone)
}

export function rooftop(y:Yard,f:Bay,x:number,z:number,top:number,w:number,d:number,n:number,tone=0xc5c5ba){
  y.finish.box(f,x,top+.14,z,w+.55,.28,d+.55,0x666567)
  y.finish.box(f,x,top+.75,z,w,1.12,d,tone)
  y.detail.box(f,x,top+1.37,z,w+.11,.15,d+.12,0xdadcd6)
  y.detail.panel(f,x,top+.83,z+d/2+.013,w*.72,.69,0x545958)
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    const r=Math.min(.8,w/(n*2.35),d*.37)
    post(y.detail,f,u,z,top+1.44,top+1.54,r,0x7f8384)
    for(let j=0;j<8;j++){
      const p=(t:number)=>f(u+r*Math.cos(t*Math.PI/4),top+1.54,z+r*Math.sin(t*Math.PI/4))
      y.detail.quad(f(u,top+1.54,z),p(j+1),p(j),p(j),0x42474a)
    }
    y.detail.box(f,u,top+1.564,z,r*.28,.05,r*.28,0x969999)
  }
}

export function entry(y:Yard,f:Bay,x:number,z:number,w=2.55,height=2.76,frame=iron,substrate=.02){
  const t=height*.825
  y.finish.panel(f,x,substrate+height/2,z+.015,w+.14,height+.14,0x24252a)
  y.pane(f,x,substrate+height/2,z+.052,w,height,Pane.Ground,2,0xbababa)
  for(const i of [-1,0,1])y.detail.box(f,x+i*w*.49,substrate+height/2,z+.086,.08,height,.085,frame)
  for(const a of [.11,t,height])y.detail.box(f,x,substrate+a,z+.102,w,a===.11?.19:.11,.09,frame)
  for(const i of [-1,1])y.detail.box(f,x+i*.116,substrate+1.13,z+.20,.037,.49,.075,0xdbdcda)
}

export function canopy(y:Yard,f:Bay,x:number,z:number,w:number,h:number,name:string,
                       tone=iron,depth=2.1,postWidth=0){
  y.finish.box(f,x,h-.09,z+depth*.49,w,.25,depth,tone)
  y.detail.box(f,x,h+.082,z+depth*.5,w+.07,.10,depth+.08,0xa99f93)
  y.detail.box(f,x,h-.198,z+depth*.45,w-.18,.071,depth*.83,0x69675e)
  if(name)y.sign(f,x,h+.286,z+depth-.105,Math.min(w*.85,name.length*.31),.59,name)
  if(postWidth>0)for(const a of [-1,1]){
    const u=x+a*(w/2-postWidth/2-.12)
    y.finish.box(f,u,h/2-.21,z+depth*.79,postWidth,h+.16,postWidth,tone)
    y.detail.box(f,u,.12,z+depth*.79,postWidth+.07,.42,postWidth+.06,stone)
  }
}

export function curtain(y:Yard,f:Bay,x:number,z:number,base:number,top:number,w:number,n:number,rows:number,
                         type=Pane.Curtain,tone=iron,glass=0xffffff) {
  const dx=w/n,dy=(top-base)/rows
  y.finish.panel(f,x,(base+top)*.5,z,w,top-base,tone)
  for(let j=0;j<rows;j++){
    for(let i=0;i<n;i++){
      const u=x+dx*(i+.5-n*.5)
      y.pane(f,u,base+dy*(j+.5),z+.025,dx-.04,dy-.06,type,j*7+i,glass)
    }
  }
  for(let i=0;i<=n;i++)y.detail.box(f,x+w*(i/n-.5),(base+top)*.5,z+.049,.062,top-base,.088,tone)
}

export function rack(y:Yard,f:Bay,x:number,z:number,count:number){
  for(let j=0;j<count;j++){
    const u=x+1.18*(j-(count-1)/2)
    const g=side(f,u,z,east)
    for(const d of [-1,1])y.detail.box(g,d*.39,.303,0,.054,.66,.071,iron)
    const p=(t:number,r:number)=>g(r*Math.cos(t),.62+Math.sin(t)*r,0)
    for(let i=0;i<7;i++){
      const t=i*Math.PI/7,t1=(i+1)*Math.PI/7
      y.detail.quad(p(t,.42),p(t1,.42),p(t1,.35),p(t,.35),iron)
    }
  }
}

// Broad leaf clusters lock to the sloping bed. A small number of overlapping
// lobes keeps the outline irregular from the walk without per-leaf meshes.
export function shrubs(y:Yard,f:Bay,x:number,z:number,w:number,h=.62){
  const n=Math.max(1,Math.ceil(w/1.38))
  const colors=[0x496231,0x507634,0x36552a,0x4b6c2d]
  for(let k=0;k<n;k++){
    const u=x+w*((k+.5)/n-.5)
    const a=h*(.93+.09*Math.sin(3.5*k+x))
    const dx=w/n*.67
    const p=(j:number,level:number,r:number)=>{
      const angle=j*.25*Math.PI
      const r0=r*(1+.076*Math.sin(13*k+angle*5))
      return f(u+Math.cos(angle)*r0*dx,level*a,z+Math.sin(angle)*r0*.53)
    }
    const tone=colors[k%4]
    for(let j=0;j<8;j++){
      y.detail.quad(p(j,.012,.62),p(j+1,.012,.62),p(j+1,.55,1),p(j,.55,1),0x354e22)
      y.detail.quad(p(j,.55,1),p(j+1,.55,1),p(j+1,.935,.68),p(j,.935,.68),tone)
      y.detail.quad(p(j,.935,.68),p(j+1,.935,.68),p(j+1,1.04,0),p(j,1.04,0),tone)
    }
  }
}
