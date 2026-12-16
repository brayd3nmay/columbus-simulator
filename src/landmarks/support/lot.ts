import type { UV } from '../westCampus/atlas'
import { Site, type District, type Frame } from '../westCampus/geometry'
import { bay, type Point } from '../stadium/geometry'
import { block, bush, concrete, entry, fan, garage, roof, steel, vents, window } from './materials'
import { sites, type Parcel } from './sites'

export const metal=0xb9bfc2, chalk=0xe5dfcf, shadow=0x33383e, trim=0x727577, glassFrame=0x25313d
export const both=[-1,1]

export class Lot extends Site {
  readonly w:number
  readonly d:number
  readonly h:number
  readonly b
  constructor(district:District, readonly key:Parcel) {
    const [id,x,z,theta,w,d]=sites[key]
    const b=district.city.buildings.find(b=>b.id===id)!
    super(district,b,x,z,theta)
    this.b=b
    this.w=w
    this.d=d
    this.h=b.h
  }
  // Exterior direction of a clockwise OSM ring, in district coordinates.
  edge(i:number,next=i+1){
    const p=this.b.p, j=2*i,k=(next*2)%p.length
    const x=p[j],z=p[j+1],dx=p[k]-x,dz=p[k+1]-z
    return {f:bay(x+dx/2-this.district.x,z+dz/2-this.district.z,Math.atan2(dz,-dx)),w:Math.hypot(dx,dz)}
  }
  wall(f:Frame,w:number,bottom:number,top:number,skin:UV,tint=0xffffff) {
    this.main.facade(f,0,0,w,bottom,top,skin,tint)
  }
  rim(f:Frame,w:number,h:number,tint=metal) {
    this.near.box(f,0,h,.01,w+.135,.154,.236,tint)
  }
  shell(h:number,skin:UV,tint=0xffffff,cap=true) {
    const p=this.b.p, index=this.b.i
    for(let i=0;i<p.length/2;i++){
      const {f,w}=this.edge(i)
      this.wall(f,w,-1.6,h,skin,tint)
      this.rim(f,w,h)
    }
    if(cap){
      const pt=(j:number):Point=>[p[2*j]-this.district.x,h,p[2*j+1]-this.district.z]
      for(let i=0;i<index.length;i+=3){
        const a=pt(index[i]),b=pt(index[i+1]),c=pt(index[i+2])
        this.main.quad(a,b,c,c,this.b.roofColor??0xd4cfca)
      }
    }
  }
  mass(x:number,z:number,w:number,d:number,h:number,skin:UV,tint=0xffffff,y=-1.5,cover=this.b.roofColor??0xd7d2cd) {
    this.faces(x,z,w,d,(f,width)=>{
      this.wall(f,width,y,h,skin,tint)
      this.rim(f,width,h)
    })
    this.main.cap(this.f,x,h,z,w,d,roof,cover)
  }
  panes(f:Frame,x:number,y:number,w:number,h:number,n:number,tex=window,ratio=.56,depth=.069) {
    const pitch=w/n,span=pitch*ratio
    for(let j=0;j<n;j++){
      const u=x+(j-(n-1)*.5)*pitch
      this.main.strip(f,u,y,depth,span,h,tex,1,Math.sin(41*j+y*3)>.25?0xd7dde5:0xffffff)
      this.near.box(f,u,y-.055,depth,span+.092,.109,.234,metal)
      this.near.panel(f,u,y+h+.052,depth+.008,span+.077,.106,shadow)
    }
  }
  row(f:Frame,x:number,y:number,w:number,h:number,n:number,skin:UV,depth=.086){
    this.main.strip(f,x,y,depth,w,h,skin,n)
    for(const level of [y,y+h])this.near.box(f,x,level,depth,w+.1,.115,.225,glassFrame)
    for(let j=0;j<=n;j++)this.near.box(f,x+w*(j/n-.5),y+h/2,depth+.03,.091,h,.138,glassFrame)
  }
  doors(f:Frame,x:number,width=3.1,canopy=0,pairs=1,h=2.84) {
    const y=Math.min(.06,this.grade(f,x,.18))
    this.main.box(f,x,y+h/2-.146,.056,width+.3,h+.43,.159,shadow)
    this.main.strip(f,x,y-.06,.153,width,h+.06,entry,pairs)
    for(let j=0;j<=pairs;j++)this.near.box(f,x+width*(j/pairs-.5),y+h*.5,.181,.086,h+.19,.14,metal)
    this.near.box(f,x,y+h+.143,.203,width+.43,.174,.47,metal)
    if(canopy){
      this.main.box(f,x,y+h+.399,canopy*.5,width+1.224,.289,canopy+.25,shadow)
      this.near.strip(f,x,y+h+.225,canopy+.136,width+.899,.04,this.district.atlas.light)
    }
  }
  service(f:Frame,x:number,tint=0x898984){
    const y=this.grade(f,x,0)
    this.main.panel(f,x,y+1,.064,1.32,2.58,shadow)
    this.near.panel(f,x,y+.99,.083,1.181,2.52,tint)
    this.near.box(f,x+.455,y+1.05,.124,.081,.057,.09,metal)
    this.near.box(f,x,y+2.49,.16,.42,.17,.31,shadow)
    this.near.strip(f,x,y+2.39,.32,.312,.13,this.district.atlas.light)
  }
  loading(f:Frame,x:number,w=3.67,h=3.88,y=0,tint=0xffffff){
    this.main.box(f,x,y+h/2-.135,.024,w+.437,h+.581,.196,shadow)
    this.main.strip(f,x,y-.093,.143,w,h+.069,garage,1,tint)
    for(const s of both){
      this.near.box(f,x+s*(w/2+.09),y+h/2,.19,.184,h+.32,.227,metal)
      this.near.box(f,x+s*(w/2+.34),.44,.545,.144,1.28,.144,0xe3aa3b)
    }
    this.near.box(f,x,y+h+.25,.23,w+.56,.125,.6,trim)
    this.near.strip(f,x,y+h+.164,.344,.52,.125,this.district.atlas.light)
  }
  unit(x:number,z:number,y:number,w=3.4,d=2.86,h=1.22){
    this.near.box(this.f,x,y+.13,z,w+.345,.285,d+.34,shadow)
    this.near.box(this.f,x,y+.18+h/2,z,w,h,d,metal)
    this.near.cap(this.f,x,y+h+.19,z,w,d,roof)
    for(const s of both)this.near.strip(this.f,x,y+.32,z+s*(d/2+.018),w*.91,h*.61,vents)
    const n=Math.max(1,Math.round(w/d))
    for(let j=0;j<n;j++)this.near.cap(this.f,x+(j-(n-1)/2)*w/n,y+h+.233,z,w/n*.81,d*.84,fan)
  }
  slope(f:Frame,w:number,d:number,eave:number,rise:number,tint:number,skin:UV=steel,end:UV=block){
    const a=w/2,b=d/2
    for(const sign of both){
      this.main.quad(f(-a,eave,b*sign),f(a,eave,b*sign),f(0,eave+rise,b*sign),f(0,eave+rise,b*sign),0xffffff,end)
      const n=Math.ceil(d/7)
      for(let i=0;i<n;i++){
        const v=d*i/n-b,t=d*(i+1)/n-b
        this.main.quad(f(0,eave+rise,v),f(0,eave+rise,t),f(sign*a,eave,t),f(sign*a,eave,v),tint,skin)
      }
      for(const u of both)this.near.slat(f(a*u,eave,b*sign),f(0,eave+rise,b*sign),.162,metal)
    }
    this.near.box(f,0,eave+rise,0,.19,.13,d+.18,metal)
  }
  // Drape these slabs independently from the rigid building foundation.
  apron(f:Frame,x:number,w:number,d:number,walk=false,start=-.04){
    const tile=walk?2.3:3.25
    const nx=Math.ceil(w/tile),nz=Math.ceil(d/tile)
    this.main.start()
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const u=x+((i+.5)/nx-.5)*w,v=start+(j+.5)*d/nz
      const odd=(i*7+j*3)%5===1
      const tone=walk?(odd?0xf1eee3:0xfffbef):(odd?0xadafb2:0xb8b8bb)
      this.main.cap(f,u,walk?.083:.066,v,w/nx,d/nz,concrete,tone)
    }
    this.main.start(this.base)
  }
  hedge(f:Frame,x:number,z:number,w:number){
    const count=Math.ceil(w/1.4)
    for(let i=0;i<count;i++){
      const c=x+(i-(count-1)/2)*w/count,y=this.grade(f,c,z)
      const pt=(j:number,r:number,h:number)=>f(c+Math.sin(j*1.0472)*r,y+h,z+Math.cos(j*1.0472)*r)
      const tint=i%3===0?0xd7db91:0xffffff
      for(let j=0;j<6;j++){
        this.near.quad(pt(j,.68,-.28),pt(j+1,.68,-.28),pt(j+1,.77,.45),pt(j,.77,.45),tint,bush)
        this.near.quad(pt(j,.77,.45),pt(j+1,.77,.45),pt(j+1,.37,.94),pt(j,.37,.94),tint,bush)
        this.near.quad(pt(j,.37,.94),pt(j+1,.37,.94),pt(0,0,1.01),pt(0,0,1.01),tint,bush)
      }
    }
  }
}
