import { Group, LOD, type Material } from 'three'
import { Batch, bay, type Bay, type Point } from '../stadium/geometry'
import { sample, type Tile } from './fabric'

export const yaw=.1487
export const south=0,east=Math.PI/2,west=-east,north=Math.PI
export const origin=bay(0,0,0),site=bay(160,-1900,yaw)
export const stone=0xded3bd,marble=0xece2cb,concrete=0xc9c3b7,slate=0x45474f
export const steel=0x44515e,zinc=0x88959e,iron=0x272935,white=0xe4e3de
export const oldBrick=0xe9d7cd,red=0xf1e0d6,glass=0x42617b
const solid=sample('flat',.5,.5)
const swatch:[number,number,number,number]=[solid[2],solid[3],solid[2],solid[3]]

export function frame(parent:Bay,x:number,z:number,angle:number):Bay {
  const offset=bay(x,z,angle)
  return (u,y,d=0)=>parent(...offset(u,y,d))
}

export class Facade extends Batch {
  override quad(a:Point,b:Point,c:Point,d:Point,color=0xffffff,uv=swatch){
    super.quad(a,b,c,d,color,uv)
  }
  // Coordinates on a wall face are center, sill and projection.
  face(f:Bay,key:Tile,x:number,y:number,d:number,w:number,h:number,tint=0xffffff){
    this.quad(f(x-w/2,y,d),f(x+w/2,y,d),f(x+w/2,y+h,d),f(x-w/2,y+h,d),tint,sample(key))
  }
  // Tiling in geometry keeps bricks at the same scale across varying bays.
  wall(f:Bay,x:number,y:number,d:number,w:number,h:number,tint=0xffffff) {
    const u=x-w/2
    for(let a=0;a<w-.001;a+=5)for(let b=0;b<h-.001;b+=2.5){
      const v=Math.min(5,w-a),r=Math.min(2.5,h-b)
      this.quad(f(u+a,y+b,d),f(u+a+v,y+b,d),f(u+a+v,y+b+r,d),
        f(u+a,y+b+r,d),tint,sample('brick',v/5,r/2.5))
    }
  }
  top(f:Bay,x:number,z:number,y:number,w:number,l:number,tint:number,key?:Tile){
    this.quad(f(x-w/2,y,z+l/2),f(x+w/2,y,z+l/2),f(x+w/2,y,z-l/2),
      f(x-w/2,y,z-l/2),tint,key?sample(key):swatch)
  }
  // A lintel, handrail or roof edge between two arbitrary facade points.
  bar(a:Point,b:Point,r:number,color:number){
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],l=Math.hypot(x,y,z)
    if(!l)return
    const u=Math.hypot(x,z),sx=u?r*z/u:r,sz=u?-r*x/u:0
    const ox=y*sz/l,oy=(z*sx-x*sz)/l,oz=-y*sx/l
    const at=(p:Point,i:number,j:number):Point=>[p[0]+sx*i+ox*j,p[1]+oy*j,p[2]+sz*i+oz*j]
    for(const s of [-1,1]){
      this.quad(at(a,s,1),at(b,s,1),at(b,s,-1),at(a,s,-1),color)
      this.quad(at(a,1,s),at(b,1,s),at(b,-1,s),at(a,-1,s),color)
    }
  }
  arch(f:Bay,x:number,y:number,d:number,r:number,rise:number,band:number,tone:number,closed=false){
    const p=(i:number,rho:number)=>f(x+(r+rho)*Math.cos(Math.PI*i/14),y+(rise+rho)*Math.sin(Math.PI*i/14),d)
    for(let i=0;i<14;i++){
      this.quad(p(i,0),p(i+1,0),p(i+1,band),p(i,band),tone)
      if(closed)this.quad(p(i,0),p(i+1,0),f(x,y,d),f(x,y,d),glass)
    }
  }
  column(f:Bay,x:number,y:number,d:number,r:number,h:number,tone=stone,n=9){
    const pt=(i:number,v:number)=>f(x+r*Math.cos(i*2*Math.PI/n),y+v,d+r*Math.sin(i*2*Math.PI/n))
    for(let i=0;i<n;i++)this.quad(pt(i,0),pt(i,h),pt(i+1,h),pt(i+1,0),tone)
    for(const k of [.15,h-.15])this.box(f,x,y+k,d,r*2.68,.31,r*2.68,tone)
  }
}

export class Site {
  skin:Facade
  trim:Facade
  constructor(finish:Material){
    this.skin=new Facade(finish)
    this.trim=new Facade(finish)
  }
  build(name:string,x:number,z:number,onGrade=false){
    const result=new Group(),[gx,,gz]=site(x,0,z)
    result.name=name
    result.position.set(x,0,z)
    if(!onGrade)result.userData.elevationAnchor=[gx,gz]
    const base=new Group(),close=new Group(),lod=new LOD()
    base.position.set(-x,0,-z)
    close.position.copy(base.position)
    if(!onGrade)this.skin.addTo(base,name+' shell')
    this.trim.addTo(close,name+' ornament and fixtures')
    lod.addLevel(close,0)
    lod.addLevel(new Group(),onGrade?335:445,.1)
    result.add(base,lod)
    return result
  }
  mass(x0:number,z0:number,x1:number,z1:number,h:number,tint=0xffffff,f=origin,bottom=-2,roof=0xc4c3bd){
    const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,l=z1-z0
    for(const s of [-1,1]){
      this.skin.wall(frame(f,x,z+s*l/2,s===1?south:north),0,bottom,0,w,h-bottom,tint)
      this.skin.wall(frame(f,x+s*w/2,z,s*east),0,bottom,0,l,h-bottom,tint)
    }
    this.skin.top(f,x,z,h,w,l,roof)
    if(bottom>0)this.skin.top(f,x,z,bottom,w,l,slate)
  }
  cap(x0:number,z0:number,x1:number,z1:number,y:number,tone=0xc6c4bd,f=origin){
    const w=x1-x0,l=z1-z0
    for(const s of [-1,1]){
      this.skin.box(f,(x0+x1)/2+s*w/2,y+.1,(z0+z1)/2,.2,.29,l+.22,tone)
      this.skin.box(f,(x0+x1)/2,y+.1,(z0+z1)/2+s*l/2,w,.29,.22,tone)
    }
  }
  plant(x:number,z:number,y:number,w:number,l:number,h:number){
    this.skin.box(origin,x,y+h/2,z,w,h,l,0xaaa9a4)
    this.skin.box(origin,x,y+h,z,w+.21,.16,l+.23,white)
    for(let i=0;i<4;i++){
      const f=frame(bay(x,z,i*east),0,(i%2?w:l)/2,0)
      this.trim.face(f,'vent',0,y+h*.24,.035,(i%2?l:w)*.76,h*.54)
    }
    if(w<7)this.trim.top(origin,x,z,y+h+.1,w*.68,l*.65,0xffffff,'fan')
  }
  window(f:Bay,x:number,y:number,w:number,h:number,key:Tile='pale',d=.045,sill=true){
    this.skin.panel(f,x,y+h*.5,d-.022,w+.11,h+.1,0x453634)
    this.skin.face(f,key,x,y,d,w,h)
    if(sill)this.trim.box(f,x,y-.045,d+.035,w+.16,.12,.2,stone)
    this.trim.panel(f,x,y+h-.036,d+.022,w,.073,iron)
  }
  entrance(f:Bay,x:number,y:number,d:number,width=2.22,canopy=false){
    const t=this.trim
    this.skin.box(f,x,y+1.43,d+.055,width+.21,2.94,.18,iron)
    this.skin.face(f,'doors',x,y,d+.16,width,2.81)
    for(const s of [-1,1]){
      t.box(f,x+s*(width/2+.041),y+1.42,d+.188,.092,2.82,.14,steel)
      t.box(f,x+s*.116,y+1.16,d+.265,.038,.64,.052,stone)
      t.box(f,x+s*width/4,y+.14,d+.186,width*.5-.062,.24,.057,zinc)
    }
    t.box(f,x,y+2.21,d+.18,width,.07,.09,steel)
    if(canopy){
      t.box(f,x,y+3.04,d+.83,width+.83,.205,1.92,steel)
      t.box(f,x,y+3.11,d+1.8,width+.88,.07,.1,zinc)
      for(const s of [-1,1])t.face(f,'lamp',x+s*width*.34,y+2.56,d+.174,.17,.16)
    }
  }
  plaque(f:Bay,key:Tile,x:number,y:number,d:number,w=1.09){
    this.trim.box(f,x,y,d,w+.08,w*.38+.08,.065,marble)
    this.trim.face(f,key,x,y-w*.19,d+.043,w,w*.38)
  }
  stairs(f:Bay,x:number,d:number,w:number,h:number,n:number) {
    for(let j=0;j<n;j++){
      const y=h*(n-j)/n
      this.trim.box(f,x,y/2-.4,d+(j===0?.57:1.31+(j-1)*.33),w,y+.8,j===0?1.17:.335,concrete)
      this.trim.box(f,x,y-.03,d+1.16+j*.33,w,.06,.053,stone)
    }
    for(const sign of [-1,1]){
      const u=x+sign*(w*.5-.36),end=d+1.16+(n-1)*.33
      this.trim.bar(f(u,h+.94,d+.86),f(u,.94+h/n,end),.027,iron)
      for(const [y,z] of [[h,d+.86],[h/n,end]])this.trim.box(f,u,y+.46,z,.06,.98,.06,iron)
    }
  }
}

