import * as T from 'three'
import type { Building, City } from '../../data'
import { elevation } from '../../elevation'
import { bay, Batch, type Bay, type Point } from '../stadium/geometry'
import { blank, brick, doors, glass, roof, vault, type UV, type Atlas } from './atlas'

export const gray=0xbab5ac, trim=0xe4dfd3, dark=0x323944, red=0xb61732
export const rad=Math.PI/180
export const sides=[-1,1]
export type Pair=[number,number]

export class Finish extends Batch {
  override quad(a:Point,b:Point,c:Point,d:Point,color=0xffffff,uv:UV=blank){
    super.quad(a,b,c,d,color,uv)
  }
  strip(f:Bay,x:number,y:number,z:number,w:number,h:number,uv:UV,n=1,color=0xffffff){
    const step=w/n
    for(let i=0;i<n;i++){
      const a=x-w/2+step*i,b=a+step
      this.quad(f(a,y,z),f(b,y,z),f(b,y+h,z),f(a,y+h,z),color,uv)
    }
  }
  wall(f:Bay,w:number,h:number,uv=brick,bottom=-.7){
    this.strip(f,0,bottom,0,w,h-bottom,uv,Math.ceil(w/14))
  }
  // Profile along local X, extrusion in Z. Caps are kept separate so the
  // glazing below a curved gable and its metal roof can use different finishes.
  span(f:Bay,w:number,d:number,bottom:number,height:(u:number)=>number,n:number,tint=0xffffff){
    for(let i=0;i<n;i++){
      const x=w*(i/n-.5),b=x+w/n,y=height(2*x/w),h=height(2*b/w)
      this.quad(f(x,y,d/2),f(b,h,d/2),f(b,h,-d/2),f(x,y,-d/2),tint,vault)
      for(const s of sides){
        this.quad(f(x,bottom,d/2*s),f(b,bottom,d/2*s),f(b,h,d/2*s),f(x,y,d/2*s),gray)
      }
    }
  }
}

export function rotate(f:Bay,x:number,z:number,degrees:number,base=0):Bay{
  const c=Math.cos(degrees*rad),s=Math.sin(degrees*rad)
  return (u,y,v=0)=>f(x+c*u+s*v,base+y,z+c*v-s*u)
}

export function wall(a:Point,b:Point):[Bay,number] {
  const x=b[0]-a[0],z=b[2]-a[2],base=a[1]
  const plane=bay((a[0]+b[0])/2,(a[2]+b[2])/2,Math.atan2(-z,x))
  return [(u,y,v)=>plane(u,base+y,v),Math.hypot(x,z)]
}

/** One permanent batch per neighbourhood, plus a near-only layer of fine work.
 * Model positions stay in their original metre space until placeModels mounts
 * the group at its anchor. The offset to each adjoining foundation is rigid. */
export class District {
  readonly main:Finish
  readonly near:Finish
  readonly datum:number
  constructor(readonly atlas:Atlas,readonly city:City,readonly x:number,readonly z:number){
    this.main=new Finish(atlas.material)
    this.near=new Finish(atlas.material)
    this.datum=elevation(x,z)
  }
  site(id:string,x:number,z:number,heading=0){
    const building=id?this.city.buildings.find(b=>b.id===id):undefined
    const f=bay(x-this.x,z-this.z,heading*rad)
    const ground=elevation(x,z)-this.datum
    const frame:Bay=(u,y,v)=>f(u,y+ground,v)
    return new Site(this,building,frame,ground)
  }
  addTo(group:T.Group,name:string,distance=570) {
    const region=new T.Group()
    region.name=name
    region.position.set(this.x,0,this.z)
    region.userData.elevationAnchor=[this.x,this.z]
    this.main.addTo(region,name+' • shell')
    const lod=new T.LOD(),close=new T.Group()
    this.near.addTo(close,name+' • details')
    lod.addLevel(close,0)
    lod.addLevel(new T.Group(),distance,.09)
    region.add(lod)
    group.add(region)
  }
}

export class Site {
  readonly main:Finish
  readonly near:Finish
  constructor(readonly district:District,readonly building:Building|undefined,readonly f:Bay,readonly base:number){
    this.main=district.main
    this.near=district.near
  }
  face(x:number,z:number,degrees=0,y=0){
    return rotate(this.f,x,z,degrees,y)
  }
  faces(cx:number,cz:number,w:number,d:number,draw:(f:Bay,w:number,i:number)=>void){
    draw(this.face(cx,cz+d/2),w,0)
    draw(this.face(cx+w/2,cz,90),d,1)
    draw(this.face(cx,cz-d/2,180),w,2)
    draw(this.face(cx-w/2,cz,-90),d,3)
  }
  footprint(h:number,uv=brick,bottom=-1){
    if(!this.building)return
    const {p,i}=this.building,points:Point[]=[]
    for(let j=0;j<p.length;j+=2) points.push([p[j]-this.district.x,this.base+h,p[j+1]-this.district.z])
    const faces:number[][]=[]
    for(let k=0;k<i.length;k+=3)faces.push([i[k],i[k+1],i[k+2]])
    this.main.patch(points,faces,roof[0],roof[1])
    for(let j=0;j<points.length;j++){
      const [f,w]=wall(points[j],points[(j+1)%points.length])
      this.main.strip(f,0,bottom-h,0,w,h-bottom,uv,Math.ceil(w/12))
    }
  }
  label(f:Bay,x:number,y:number,z:number,w:number,h:number,text:string,scarlet=false){
    this.main.strip(f,x,y,z,w,h,this.district.atlas.sign(text,scarlet))
  }
  entrance(f:Bay,w:number,text:string,canopy=2.3,scarlet=false){
    const bays=Math.max(1,Math.round(w/5))
    this.main.strip(f,0,-.45,.09,w,3.7,doors,bays)
    this.main.box(f,0,3.52,canopy/2,w+.9,.45,canopy,scarlet?red:trim)
    const height=Math.min(1.38,w/6)
    this.main.box(f,0,3.38+height/2,canopy-.09,w+.11,height+.09,.23,scarlet?red:dark)
    this.label(f,0,3.38,canopy+.06,w,height,text,scarlet)
    for(let i=0;i<=bays;i++)this.near.box(f,w*(i/bays-.5),1.63,.16,.18,3.3,.24,dark)
    for(const s of sides)this.near.box(f,s*w*.46,1.57,canopy*.83,.18,3.54,.18,dark)
  }
  ribbon(f:Bay,w:number,y:number,h:number,z=.08){
    this.main.strip(f,0,y,z,w,h,glass,Math.max(1,Math.round(w/10)))
    this.near.box(f,0,y,z,w+.28,.17,.4,gray)
    this.near.box(f,0,y+h,z,w+.28,.17,.4,trim)
  }
  hvac(f:Bay,x:number,y:number,z:number,w=4,d=2.7){
    const b=this.near
    b.box(f,x,y+.34,z,w+.25,.68,d+.25,dark)
    b.box(f,x,y+.87,z,w,.93,d,gray)
    for(const dx of sides)b.box(f,x+dx*w*.24,y+1.37,z,w*.34,.12,d*.7,0x585a5d)
  }
}
