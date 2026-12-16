import { Group, LOD, ShapeUtils, Vector2 } from 'three'
import { elevation } from '../../elevation'
import { Batch, bay, type Bay, type Point } from '../stadium/geometry'
import {
  type Atlas, type UV, door, fan, grille, light, louvre, planting, solid, tile,
} from './atlas'

export type Frame=Bay
export type Plan=[number,number][]
export const steel=0x45444a, linen=0xe6ded1, bronze=0x765349
export const charcoal=0x2c323c, silver=0xb1b3af, concrete=0xb6aea3
export const rad=Math.PI/180
export const sides=[-1,1]

/** Local +z faces out, x runs left to right along a facade, y is up. */
export function at(f:Frame,x:number,z:number,heading=0):Frame {
  const c=Math.cos(heading*rad),s=Math.sin(heading*rad)
  return (u,y,d=0)=>f(x+c*u+s*d,y,z-s*u+c*d)
}
export function segment(f:Frame,a:number[],b:number[]) {
  const dx=b[0]-a[0],dz=b[1]-a[1]
  const w=Math.hypot(dx,dz)
  return {f:at(f,(a[0]+b[0])*.5,(a[1]+b[1])*.5,Math.atan2(-dz,dx)/rad),w}
}
export function rect(x:number,z:number,w:number,d:number):Plan {
  const a=x-w/2,b=x+w/2,c=z+d/2,e=z-d/2
  return [[a,c],[b,c],[b,e],[a,e]]
}

export class Panels extends Batch {
  override quad(a:Point,b:Point,c:Point,d:Point,tint=0xffffff,uv=solid) {
    super.quad(a,b,c,d,tint,uv)
  }
  strip(f:Frame,x:number,y:number,z:number,w:number,h:number,texture:UV,tint=0xffffff) {
    this.quad(f(x-w/2,y,z),f(x+w/2,y,z),f(x+w/2,y+h,z),f(x-w/2,y+h,z),tint,texture)
  }
  cap(f:Frame,x:number,y:number,z:number,w:number,d:number,tint:number,texture=solid) {
    this.quad(f(x-w/2,y,z+d/2),f(x+w/2,y,z+d/2),
      f(x+w/2,y,z-d/2),f(x-w/2,y,z-d/2),tint,texture)
  }
  span(f:Frame,w:number,lo:number,hi:number,tint:number,surface:UV,z=0) {
    const cols=Math.max(1,Math.round(w/6)), rows=Math.max(1,Math.round((hi-lo)/5))
    const dx=w/cols,dy=(hi-lo)/rows
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)
      this.strip(f,(i+.5)*dx-w/2,lo+j*dy,z,dx,dy,surface,tint)
  }
  glass(f:Frame,x:number,y:number,z:number,w:number,h:number,n=2,tint=0xffffff) {
    const seed=Math.floor(539.8*(1+Math.sin(x*.37+y*4.53+z*.91)))
    const id=n<2?8+seed%4:n===2?12+seed%4:16+seed%8
    this.strip(f,x,y,z,w,h,tile(id),tint)
  }
}

export type Face=(f:Frame,w:number,index:number)=>void
export class Site {
  readonly f:Frame
  readonly main:Panels
  readonly near:Panels
  constructor(readonly atlas:Atlas,readonly x:number,readonly z:number,heading:number) {
    this.f=bay(0,0,heading*rad)
    this.main=new Panels(atlas.material)
    this.near=new Panels(atlas.material)
  }
  finish(name:string,limit=435) {
    const root=new Group(),close=new Group(),lod=new LOD()
    root.position.set(this.x,0,this.z)
    root.userData.elevationAnchor=[this.x,this.z]
    root.name=name
    this.main.addTo(root,name)
    this.near.addTo(close,name+' • street furniture and trim')
    lod.addLevel(close,0)
    lod.addLevel(new Group(),limit,.12)
    root.add(lod)
    return root
  }
  grade(f:Frame,x=0,z=0) {
    const local=f(x,0,z)
    return elevation(this.x+local[0],this.z+local[2])-elevation(this.x,this.z)
  }
  /** Wind the outside clockwise in the model's x,z coordinate system.
   * Opposing rings cut out the light courts and their inward-facing walls. */
  body(plan:Plan,lo:number,hi:number,color:number,surface:UV,facade?:Face,
      holes:Plan[]=[],cap=0xc9c9c4,trim=steel) {
    const rings=[plan,...holes]
    const shape=rings.map(ring=>ring.map(([x,z])=>new Vector2(x,z)))
    const triangles=ShapeUtils.triangulateShape(shape[0],shape.slice(1))
    const vertices=rings.flat().map(([x,z])=>this.f(x,hi,z))
    for(const [a,b,c] of triangles)
      this.main.quad(vertices[a],vertices[c],vertices[b],vertices[b],cap)
    // Clip straight roof membrane seams to the same plan and light wells.
    // Mapping a square tile per triangle leaves false hips on flat roofs.
    const zs=plan.map(v=>v[1]),max=Math.max(...zs)
    for(let z=Math.min(...zs)+2.7;z<max;z+=4.52){
      const xs:number[]=[]
      for(const ring of rings)for(let j=0;j<ring.length;j++){
        const [x,a]=ring[j],[u,b]=ring[(j+1)%ring.length]
        if((a>z)!==(b>z))xs.push(x+(u-x)*(z-a)/(b-a))
      }
      xs.sort((a,b)=>a-b)
      for(let j=1;j<xs.length;j+=2)
        this.near.cap(this.f,(xs[j]+xs[j-1])/2,hi+.019,z,xs[j]-xs[j-1],.045,0x888783)
    }
    let i=0
    for(const ring of rings)for(let j=0;j<ring.length;j++){
      const {f,w}=segment(this.f,ring[j],ring[(j+1)%ring.length])
      this.main.span(f,w,lo,hi,color,surface)
      this.main.strip(f,0,hi-.18,.028,w,.18,solid,trim)
      this.near.box(f,0,hi+.07,0,w+.13,.23,.31,trim)
      facade?.(f,w,i++)
    }
  }
  entry(f:Frame,text:string,x:number,w=4.5,depth=1.9,tint=charcoal,y=this.grade(f,x,1)) {
    // Set the doorway just outside the pilasters and the window frames.
    f=at(f,0,.23)
    const m=this.main,b=this.near
    const n=Math.max(1,Math.round(w/2.8)),dx=w/n
    m.box(f,x,y+1.55,.15,w+.58,3.66,.31,tint)
    for(let i=0;i<n;i++){
      const u=x+dx*(i+.5)-w/2
      m.strip(f,u,y,.33,dx-.055,2.85,door)
      for(const s of sides)b.box(f,u+s*.16,y+1.05,.4,.043,.78,.05,linen)
      b.strip(f,u,y+2.93,.407,dx*.55,.05,light)
    }
    m.box(f,x,y+3.14,depth*.5,w+1.65,.23,depth+.4,tint)
    if(text)m.strip(f,x,y+3.27,.32,Math.min(w+1.3,text.length*.35+1.3),.61,this.atlas.sign(text))
    for(const s of sides){
      b.box(f,x+s*(w/2+.09),y+1.64,.34,.12,3.3,.18,silver)
      b.strip(f,x+s*(w/2+.09),y+.48,.439,.045,2.3,light)
    }
  }
  storefront(f:Frame,w:number,h:number,spacing=4.85,tint=steel,y=0) {
    const count=Math.max(1,Math.round(w/spacing)),step=w/count
    for(let i=0;i<count;i++){
      const x=step*((i+.5)-count/2)
      this.main.glass(f,x,y+.18,.09,step-.4,h-.59,4)
      this.near.box(f,x,y+h-.99,.125,step-.39,.083,.105,tint)
      this.near.box(f,x,y+h*.5,.118,.078,h-.44,.18,tint)
      this.near.box(f,x+step*.5-.07,y+h*.5-.11,.08,.19,h+.24,.38,tint)
    }
    this.main.strip(f,0,y+h-.36,.103,w,.31,solid,tint)
    this.near.box(f,0,y+.12,.123,w,.21,.36,concrete)
  }
  balcony(f:Frame,x:number,y:number,w:number,color=steel,depth=1.16) {
    this.main.box(f,x,y-.066,depth*.5,w,.164,depth,color)
    this.main.strip(f,x,y,depth,w,1.03,grille)
    this.near.box(f,x,y+1.02,depth,w,.068,.08,color)
    for(const s of sides){
      this.near.box(f,x+s*(w*.5-.05),y+.49,depth,.076,1.1,.079,color)
      this.near.strip(at(f,x+s*w*.5,depth/2,90*s),0,y,0,depth,1.04,grille)
    }
  }
  equipment(x:number,z:number,y:number,w=4.3,d=2.5,h=1.12) {
    const n=Math.max(1,Math.round(w/d))
    this.near.cap(this.f,x,y+.028,z,w+.74,d+.64,0x898984)
    this.main.box(this.f,x,y+h/2,z,w,h,d,0x929797)
    this.near.box(this.f,x,y+h,z,w+.12,.075,d+.1,0xeae3d8)
    for(let i=0;i<n;i++)
      this.near.cap(this.f,x+w*((i+.5)/n-.5),y+h+.06,z,w/n*.87,d*.88,0xffffff,fan)
    this.near.strip(this.f,x,y+.13,z+d/2+.015,w*.94,h*.74,louvre)
  }
  planter(f:Frame,x:number,y:number,z:number,w:number,d=1,h=.84) {
    this.near.box(f,x,y+.27,z,w,.56,d,0x8b7762)
    this.near.cap(f,x,y+h,z,w,d,0xfafbdd,planting)
    for(const s of sides)
      this.near.strip(at(f,x,z+s*d*.5,s===1?0:180),0,y+.46,0,w,h-.46,planting)
    this.near.strip(f,x,y+.38,z+d/2+.03,w,.036,light)
  }
}
