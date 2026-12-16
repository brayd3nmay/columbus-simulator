import { Group, LOD, Box3, Vector3 } from 'three'
import type { Building } from '../../data'
import { elevation } from '../../elevation'
import { SiteBatch } from '../greek/foundation'
import { bay, type Bay, type Point } from '../stadium/geometry'
import { finishes, glassIndex, textIndex, type Glazing } from './finishes'

export type Face=Bay&{w:number}
export const cream=0xdad1bf, ivory=0xeee6d5, iron=0x353b40, cap=0xa89e90, slate=0x6a6d72
export const brick=0xa56450, copper=0x769291
export function turn(f:Bay,x:number,z:number,yaw=0):Bay {
  const a=f(x,0,z),b=f(x+1,0,z)
  return bay(a[0],a[2],Math.atan2(a[2]-b[2],b[0]-a[0])+yaw)
}
export function spread(n:number,w:number,margin:number,draw:(x:number,i:number)=>void) {
  for(let i=0;i<n;i++)draw(n===1?0:(i/(n-1)-.5)*(w-2*margin),i)
}

class Details {
  trim:SiteBatch
  text:SiteBatch
  lamp:SiteBatch
  foliage:SiteBatch
  constructor(m:ReturnType<typeof finishes>){
    this.trim=new SiteBatch(m.trim)
    this.text=new SiteBatch(m.text)
    this.lamp=new SiteBatch(m.lamp)
    this.foliage=new SiteBatch(m.hedge)
  }
  attach(group:Group){
    const detail=new Group()
    this.trim.addTo(detail,'Mouldings, rails and entry details')
    this.text.addTo(detail,'Building signs and numbers')
    this.lamp.addTo(detail,'Entrance lighting')
    this.foliage.addTo(detail,'Boxwood and ivy beds')
    if(!detail.children.length)return
    const lod=new LOD()
    const center=new Box3().setFromObject(detail).getCenter(new Vector3())
    detail.position.copy(center).negate()
    lod.position.copy(center)
    lod.addLevel(detail,0)
    lod.addLevel(new Group(),340,.12)
    group.add(lod)
  }
}

export class Campus {
  private m=finishes()
  readonly brick=new SiteBatch(this.m.brick)
  readonly stone=new SiteBatch(this.m.stone)
  readonly slate=new SiteBatch(this.m.slate)
  readonly trim=new SiteBatch(this.m.trim)
  readonly glass=new SiteBatch(this.m.glass)
  private neighborhoods=Array.from({length:5},()=>new Details(this.m))
  private sector=this.neighborhoods[0]
  private b!:Building
  private base=0
  private n=0
  get detail(){return this.sector.trim}
  get lamp(){return this.sector.lamp}
  get id(){return this.b.id}
  get edges(){return this.n}
  start(b:Building) {
    this.b=b
    this.n=b.p.length/2
    this.base=b.base??elevation(b.p[0],b.p[1])
    const [x,z]=b.p
    this.sector=this.neighborhoods[z>-1035?4:z>-1160?3:x>72?2:z<-1307?1:0]
    for(const batch of [this.brick,this.stone,this.slate,this.trim,this.glass,this.detail,this.sector.text,this.lamp,this.sector.foliage]){
      batch.start({base:this.base})
    }
  }
  finish(){
    const district=new Group()
    district.name='South Campus residences and historic district'
    this.brick.addTo(district,'Running bond masonry')
    this.stone.addTo(district,'Limestone and concrete')
    this.slate.addTo(district,'Slate and clay tiles')
    this.trim.addTo(district,'Roofs, cornices and spandrels')
    this.glass.addTo(district,'Window bays')
    for(const block of this.neighborhoods)block.attach(district)
    return district
  }
  // OSM rings in city.bin are clockwise in east / south plan coordinates.
  // Edge i runs from vertex i to i+1. Positive x is right from the street.
  face(i:number,j=i+1):Face {
    const p=this.b.p, a=(i+this.n)%this.n*2,b=(j+this.n)%this.n*2
    const dx=p[a]-p[b], dz=p[a+1]-p[b+1]
    const f=bay((p[a]+p[b])/2,(p[a+1]+p[b+1])/2,Math.atan2(-dz,dx))
    return Object.assign(f,{w:Math.hypot(dx,dz)})
  }
  // Keep the complete ground contact and all courtyards in the OSM footprint.
  // Carve out only the explicitly modelled open arcades.
  shell(h:number,color:number,base=0,skip:number[]=[],surface=this.brick,roof=0x908c84) {
    for(let i=0;i<this.n;i++) {
      if(skip.includes(i))continue
      const f=this.face(i)
      if(base>0)this.stone.panel(f,0,(base-.3)/2,0,f.w,base+.3,cream)
      const y0=base||-.3
      surface.panel(f,0,(h+y0)/2,0,f.w,h-y0,color)
    }
    this.deck(h,roof)
  }
  deck(y:number,color=0x94938b) {
    const {i,p}=this.b
    const v=(j:number):Point=>[p[i[j]*2],y,p[i[j]*2+1]]
    for(let j=0;j<i.length;j+=3)this.trim.quad(v(j),v(j+1),v(j+2),v(j+2),color)
  }
  band(f:Face,y:number,depth=.12,height=.15,color=cream) {
    if(f.w>.4)this.trim.box(f,0,y,depth*.38,f.w+depth,height,depth*1.38,color)
  }
  pane(f:Bay,x:number,y:number,z:number,w:number,h:number,type:Glazing='sash',sill=false,color=0xffffff){
    const [a,,b]=f(x,y,z)
    const i=Math.abs(Math.floor(a*37.61+b*21.7+y*75.19))%8,j=glassIndex(type)
    this.glass.quad(f(x-w/2,y-h/2,z),f(x+w/2,y-h/2,z),f(x+w/2,y+h/2,z),f(x-w/2,y+h/2,z),color,
      [(i+.01)/8,1-(j+.99)/8,(i+.99)/8,1-(j+.01)/8])
    if(sill){
      const bottom=y-h/2
      this.detail.panel(f,x,bottom-.045,z+.125,w+.14,.105,cream)
      for(const dy of [.007,-.097]){
        const v=bottom+dy, d=w/2+.07
        this.detail.quad(f(x-d,v,z+.125),f(x+d,v,z+.125),f(x+d,v,z-.034),f(x-d,v,z-.034),cream)
      }
      this.detail.panel(f,x,y-h/2-.131,z-.009,w+.07,.08,0x68463b)
      for(const s of [-1,1]){
        const u=x+s*(w/2-.018), jamb=turn(f,u,z+.012,Math.PI*.5)
        this.detail.panel(f,u,y,z+.049,.046,h,0xbfb9ad)
        for(const dir of [-1,1])this.detail.panel(jamb,0,y,.023*dir,.074,h,0xbfb9ad)
        const side=turn(f,x+s*(w/2+.07),z+.04,Math.PI*.5)
        this.detail.panel(side,0,bottom-.045,0,.17,.105,cream)
      }
    }
  }
  mark(f:Bay,x:number,y:number,z:number,w:number,h:number,word:string,color=0xffffff) {
    const i=textIndex(word)
    if(i<0)return
    const u=i%4*.25,t=1-Math.floor(i/4)*144/2048
    this.sector.text.quad(f(x-w/2,y-h/2,z),f(x+w/2,y-h/2,z),f(x+w/2,y+h/2,z),f(x-w/2,y+h/2,z),color,
      [u+.001,t-143/2048,u+.249,t-.0004])
  }
  paving(f:Bay,x:number,z:number,w:number,d:number,color=0xc2bcb1,y=.051){
    const nx=Math.ceil(w/1.95),nz=Math.ceil(d/1.95)
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const u=x-w/2+w*i/nx,v=z+d*j/nz
      this.detail.quad(f(u,y,v),f(u,y,v+d/nz-.01),f(u+w/nx-.01,y,v+d/nz-.01),f(u+w/nx-.01,y,v),
        (i*7+j*3)%5===0?color-0x040404:color)
    }
  }
  hedge(f:Bay,x:number,z:number,w:number,height=.71,depth=.9,color=0x43603a){
    const n=Math.ceil(w/.68), part=this.sector.foliage
    const v=(j:number,k:number)=>{
      const i=j/n,u=x+w*(i-.5)
      const top=height*(1+.047*Math.cos(j*7.4+x+z))
      const offset=(k===0||k===5?.35:k===1||k===4?.5:.37)*depth
      const d=z+(k<3?1:-1)*offset*(1+.078*Math.sin(j*5.21+x+k))
      return f(u,k===2||k===3?top:k===1||k===4?top*.76:-.047,d)
    }
    for(let i=0;i<n;i++)for(let j=0;j<5;j++)
      part.quad(v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1),color)
    for(const i of [0,n]){
      part.quad(v(i,0),v(i,1),v(i,4),v(i,5),color)
      part.quad(v(i,1),v(i,2),v(i,3),v(i,4),color)
    }
  }
  outdoor(f:Bay,draw:()=>void) {
    const [x,,z]=f(0,0)
    this.detail.start({base:elevation(x,z)})
    draw()
    this.detail.start({base:this.base})
  }
  sign(f:Bay,x:number,z:number) {
    const [u,,v]=f(x,0,z)
    const grade=elevation(u,v)
    this.detail.start({base:grade})
    this.sector.text.start({base:grade})
    for(const side of [-1,1])this.detail.box(f,x+side*.88,.75,z,.065,1.62,.08,0x86837c)
    this.detail.box(f,x,1.19,z,1.74,.71,.074,iron)
    this.mark(f,x,1.19,z+.042,1.73,.7,this.b.id)
    this.detail.start({base:this.base})
    this.sector.text.start({base:this.base})
  }
  entry(f:Bay,x:number,y:number,z:number,w:number,number='',trim=cream,h=2.65){
    this.trim.box(f,x,y+h/2,z+.06,w+.54,h+.08,.23,trim)
    this.trim.box(f,x,y+h+.1,z+.14,w+.74,.23,.37,trim)
    this.pane(f,x,y+h/2,z+.185,w,h,'door')
    this.detail.box(f,x,y+h-.04,z+.39,w+.1,.12,.6,cap)
    this.lamp.box(f,x,y+h-.115,z+.48,w*.55,.037,.12)
    if(number){
      this.detail.box(f,x,y+h+.17,z+.34,.58,.29,.05,iron)
      this.mark(f,x,y+h+.17,z+.37,.53,.22,number)
    }
  }
  stairs(f:Bay,x:number,z:number,w:number,h:number,n:number,landing=.78,rail=false) {
    const depth=landing+n*.34
    const [u,,v]=f(x,0,z+depth)
    const foot=Math.min(elevation(u,v),this.base+h-.07)
    this.detail.start({base:this.base,stair:{top:h,bottom:foot}})
    for(let i=0;i<n;i++){
      const d=(i===0?landing:0)+.34,top=h*(1-i/n)
      this.detail.box(f,x,(top-.2)/2,z+(i?landing:0)+i*.34+d/2,w,top+.2,d,0xbeb8aa)
    }
    this.detail.start({base:this.base})
    if(rail){
      const lower=turn(f,x,z+landing,Math.PI/2)
      for(const s of [-1,1]){
        const end=foot-this.base+.98
        this.beam(lower,0,h+.9,-n*.34,end,s*(w/2-.19),.052,.05,iron)
        for(const a of [0,.85]){
          const top=(h+.9)*(1-a)+a*end
          this.detail.box(lower,-a*n*.34,top/2,s*(w/2-.19),.05,top,.05,iron)
        }
      }
    }
  }
  beam(f:Bay,x1:number,y1:number,x2:number,y2:number,z:number,t:number,d:number,color:number,part=this.detail){
    const l=Math.hypot(x2-x1,y2-y1)
    const u=(y1-y2)/l*t*.5,v=(x2-x1)/l*t*.5
    const a=(s:number)=>f(x1-u,y1-v,z+d*s/2),b=(s:number)=>f(x2-u,y2-v,z+d*s/2)
    const c=(s:number)=>f(x2+u,y2+v,z+d*s/2),e=(s:number)=>f(x1+u,y1+v,z+d*s/2)
    part.quad(a(1),b(1),c(1),e(1),color)
    part.quad(a(-1),e(-1),c(-1),b(-1),color)
    part.quad(a(1),a(-1),b(-1),b(1),color)
    part.quad(c(1),c(-1),e(-1),e(1),color)
  }
  column(f:Bay,x:number,z:number,y0:number,y1:number,r:number,color=ivory){
    const p=(i:number,y:number)=>f(x+r*Math.sin(i*Math.PI/6),y,z+r*Math.cos(i*Math.PI/6))
    for(let i=0;i<12;i++)this.trim.quad(p(i,y0),p(i+1,y0),p(i+1,y1),p(i,y1),color)
    for(const y of [y0+.06,y1-.06])this.trim.box(f,x,y,z,r*2.34,.13,r*2.34,color)
  }
  // A pitched volume extends back from its front eave. The ridge is parallel
  // to the facade. Hip can be reduced to zero for open gable ends.
  roof(f:Bay,x:number,z:number,w:number,d:number,y:number,rise:number,hip=d/2,color=slate,fill=brick) {
    const v=(s:number,t:number)=>f(x+s*w/2,y,z-t*d)
    const r=(s:number)=>f(x+s*Math.max(0,w/2-hip),y+rise,z-d/2)
    this.slate.quad(v(-1,0),v(1,0),r(1),r(-1),color)
    this.slate.quad(v(1,1),v(-1,1),r(-1),r(1),color)
    for(const s of [-1,1]){
      const a=v(s,s===1?0:1),b=v(s,s===1?1:0)
      ;(hip?this.slate:this.brick).quad(a,b,r(s),r(s),hip?color:fill)
    }
  }
  gable(f:Bay,x:number,z:number,w:number,d:number,y:number,rise:number,
        fill=brick,color=slate,edge=cream,part=this.brick) {
    const a=f(x-w/2,y,z),b=f(x+w/2,y,z),c=f(x,y+rise,z)
    const A=f(x-w/2,y,z-d),B=f(x+w/2,y,z-d),C=f(x,y+rise,z-d)
    part.quad(a,b,c,c,fill)
    part.quad(B,A,C,C,fill)
    this.slate.quad(a,c,C,A,color)
    this.slate.quad(c,b,B,C,color)
    for(const s of [-1,1])this.beam(f,x+s*w/2,y,x,y+rise,z+.045,.15,.13,edge,this.trim)
  }
  dormer(f:Bay,x:number,z:number,y:number,w=1.65,h=1.52,kind:Glazing='pair',cladding=0xc7bdaa,roof=slate){
    this.trim.box(f,x,y+h/2,z-1.48,w,h,3,cladding)
    this.gable(f,x,z+.075,w+.12,3.1,y+h,w*.21,cladding,roof,ivory,this.trim)
    this.pane(f,x,y+h*.52,z+.046,w*.78,h*.88,kind)
    this.trim.panel(f,x,y+.035,z+.05,w+.12,.14,cream)
  }
  arch(f:Bay,x:number,y:number,z:number,r:number,t:number,color:number,infill=0x34434d){
    const v=(i:number,d:number,offset=0)=>f(x+Math.cos(i*Math.PI/16)*d,y+Math.sin(i*Math.PI/16)*d,z+offset)
    for(let i=0;i<16;i++){
      this.trim.quad(v(i,r),v(i,r+t),v(i+1,r+t),v(i+1,r),color)
      if(infill)this.trim.quad(f(x,y,z-.012),v(i,r,-.012),v(i+1,r,-.012),f(x,y,z-.012),infill)
    }
  }
  vents(f:Bay,x:number,z:number,y:number,count=2) {
    this.trim.box(f,x,y+.45,z,2.72*count,.9,2.92,0x767877)
    for(let j=0;j<count;j++){
      const u=x+2.72*(j-count/2+.5)
      this.trim.box(f,u,y+.93,z,2.64,.12,2.97,0xadaaa0)
      this.trim.box(f,u,y+1,z,2.08,.05,2.08,0x53595c)
      for(let i=-3;i<=3;i++)this.detail.box(f,u+i*.294,y+1.04,z,.07,.05,2.12,0x929991)
    }
  }
}
