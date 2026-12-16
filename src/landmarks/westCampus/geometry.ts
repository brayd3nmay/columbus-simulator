import { BufferAttribute, Group, LOD, type Mesh } from 'three'
import { sites } from './survey'
import { elevation } from '../../elevation'
import type { Building, City } from '../../data'
import { Batch, bay, type Point, type Bay } from '../stadium/geometry'
import { band, blank, brick, curtain, door, fan, ivy, roof, shade, single, steel, vent, window, type Finishes, type UV } from './atlas'

export type Frame=Bay
export const right=90, left=-90, back=180, sides=[-1,1]
export const cream=0xe6decc, lintel=0xcec9c0, iron=0x414348, trim=0xabb4b9
export const slate=0x606674, clay=0xa5543c, dark=0x504743
const rad=Math.PI/180

export function frame(parent:Frame,x:number,z:number,heading=0,v=0):Frame{
  const c=Math.cos(heading*rad),s=Math.sin(heading*rad)
  return (u,y,d=0)=>parent(x+c*u+s*d,v+y,z+c*d-s*u)
}

export class Geometry extends Batch {
  // Keep the collision scan in local metres. siteLevels applies each
  // parcel's true foundation only after taking the eye and ceiling slices.
  private count=0
  private runs:{first:number,base?:number}[]=[]

  start(base?:number){
    this.runs.push({first:this.count,base})
  }
  override patch(...args:Parameters<Batch['patch']>) {
    super.patch(...args)
    this.count+=args[0].length
  }
  override quad(a:Point,b:Point,c:Point,d:Point,tint=0xffffff,texture:UV=blank) {
    super.quad(a,b,c,d,tint,texture)
    this.count+=4
  }
  mount(group:Group,name:string,x:number,z:number){
    super.addTo(group,name)
    const mesh=group.children.at(-1) as Mesh
    const data=mesh.geometry, p=data.getAttribute('position')
    const offsets=new Float32Array(p.count)
    for(let i=0;i<this.runs.length;i++){
      const {first,base}=this.runs[i]
      if(base===undefined)continue
      const end=this.runs[i+1]?.first??p.count
      for(let j=first;j<end;j++)offsets[j]=base-elevation(x+p.getX(j),z+p.getZ(j))
    }
    data.setAttribute('groundOffset',new BufferAttribute(offsets,1))
  }
  // Horizontal strips sample individual bays. Every X here is a centre and Y a sill.
  strip(f:Frame,u:number,y:number,z:number,w:number,h:number,texture:UV,n=1,tint=0xffffff) {
    for(let j=0;j<n;j++){
      const a=u-w/2+w*j/n,b=a+w/n
      const flip=(texture===curtain||texture===band||texture===window)&&Math.sin(a*4.82+y*1.2)<-.08
      const uv:UV=flip?[texture[2],texture[1],texture[0],texture[3]]:texture
      this.quad(f(a,y,z),f(b,y,z),f(b,y+h,z),f(a,y+h,z),tint,uv)
    }
  }
  facade(f:Frame,x:number,z:number,w:number,y0:number,y1:number,surface:UV,tint=0xffffff){
    const nx=Math.max(1,Math.round(w/(surface===brick?8:6)))
    const ny=Math.max(1,Math.round((y1-y0)/(surface===brick?3.8:5.5)))
    const dy=(y1-y0)/ny
    for(let j=0;j<ny;j++)this.strip(f,x,y0+j*dy,z,w,dy,surface,nx,tint)
  }
  cap(f:Frame,x:number,y:number,z:number,w:number,d:number,surface=roof,tint=0xffffff) {
    this.quad(f(x-w/2,y,z+d/2),f(x+w/2,y,z+d/2),f(x+w/2,y,z-d/2),f(x-w/2,y,z-d/2),tint,surface)
  }
  slat(a:Point,b:Point,d:number,color:number) {
    const dx=b[0]-a[0],dz=b[2]-a[2]
    const k=d/(Math.hypot(dx,dz)||1)*.5
    const pt=(p:Point,s:number,h:number):Point=>[p[0]+dz*k*s,p[1]+h*d*.5,p[2]-dx*k*s]
    for(const s of sides){
      this.quad(pt(a,s,-1),pt(b,s,-1),pt(b,s,1),pt(a,s,1),color)
      this.quad(pt(a,-1,s),pt(b,-1,s),pt(b,1,s),pt(a,1,s),color)
    }
  }
}

/** One long-range draw and one close-detail LOD per neighbourhood. */
export class District {
  readonly main:Geometry
  readonly near:Geometry
  constructor(readonly atlas:Finishes,readonly city:City,readonly x:number,readonly z:number){
    this.main=new Geometry(atlas.material)
    this.near=new Geometry(atlas.material)
  }
  parcel(key:keyof typeof sites) {
    const [id,x,z,heading]=sites[key]
    return this.site(id,x,z,heading)
  }
  site(id:string,x:number,z:number,heading:number) {
    const building=this.city.buildings.find(b=>b.id===id)
    return new Site(this,building,x,z,heading)
  }
  finish(name:string,range=445){
    const g=new Group()
    g.position.set(this.x,0,this.z)
    g.name=name
    this.main.mount(g,name+' • buildings',this.x,this.z)
    const near=new Group()
    this.near.mount(near,name+' • close trim',this.x,this.z)
    const lod=new LOD()
    lod.addLevel(near,0)
    lod.addLevel(new Group(),range,.13)
    g.add(lod)
    return g
  }
}

export class Site {
  readonly f:Frame
  readonly main:Geometry
  readonly near:Geometry
  readonly base:number
  constructor(readonly district:District,readonly building:Building|undefined,x:number,z:number,heading:number) {
    this.f=bay(x-district.x,z-district.z,heading*rad)
    this.base=building?.base??elevation(x,z)
    district.main.start(this.base)
    district.near.start(this.base)
    this.main=district.main
    this.near=district.near
  }
  face(x:number,z:number,heading=0) { return frame(this.f,x,z,heading) }
  grade(f:Frame,u=0,d=0) {
    const [x,y,z]=f(u,0,d)
    return elevation(x+this.district.x,z+this.district.z)-this.base-y
  }
  // Preserve non-rectangular OSM outlines for ground floors and service wings.
  outline(top:number,surface=brick,color=0xffffff,skirt=-2.55) {
    if(!this.building)return
    const {p,i,holes}=this.building
    const v:Point[]=[]
    for(let k=0;k<p.length;k+=2)v.push([p[k]-this.district.x,top,p[k+1]-this.district.z])
    const triangles:number[][]=[]
    for(let j=0;j<i.length;j+=3)triangles.push([i[j],i[j+1],i[j+2]])
    this.main.patch(v,triangles,(roof[0]+roof[2])*.5,roof[1]+.044)
    let k=0
    for(const end of [...holes,v.length]){
      const first=k
      for(;k<end;k++){
        const [x,,z]=v[k], [u,,t]=v[k+1===end?first:k+1]
        const w=Math.hypot(u-x,t-z)
        if(w<.02)continue
        const f=bay((x+u)/2,(z+t)/2,Math.atan2(z-t,u-x))
        this.main.facade(f,0,0,w,skirt,top,surface,color)
      }
    }
  }
  faces(x:number,z:number,w:number,d:number,fn:(f:Frame,w:number,i:number)=>void){
    fn(this.face(x,z+d/2),w,0)
    fn(this.face(x+w/2,z,right),d,1)
    fn(this.face(x,z-d/2,back),w,2)
    fn(this.face(x-w/2,z,left),d,3)
  }
  block(x:number,z:number,w:number,d:number,h:number,surface=brick,y=-2.45,tint=0xffffff) {
    this.faces(x,z,w,d,(f,size)=>this.main.facade(f,0,0,size,y,h,surface,tint))
    this.main.cap(this.f,x,h,z,w,d)
  }
  coping(x:number,z:number,w:number,d:number,h:number,color=lintel,depth=.235){
    this.faces(x,z,w,d,(f,l)=>this.near.box(f,0,h,0,l+depth,.227,depth,color))
  }
  ridge(x:number,z:number,w:number,d:number,eaves:number,peak:number,skin=steel,tint=slate,ends=brick,heading=0){
    const f=this.face(x,z,heading), a=w/2, b=d/2
    for(const s of sides){
      this.main.quad(f(-a,eaves,s*b),f(a,eaves,s*b),f(0,peak,s*b),f(0,peak,s*b),0xffffff,ends)
      this.main.quad(f(s*a,eaves,-b),f(s*a,eaves,b),f(0,peak,b),f(0,peak,-b),tint,skin)
      this.near.box(f,a*s,eaves,0,.156,.165,d+.24,trim)
      for(const j of sides)this.near.slat(f(s*a,eaves,j*b),f(0,peak,j*b),.145,trim)
    }
    this.main.box(f,0,peak,0,.28,.167,d+.19,trim)
  }
  windows(f:Frame,n:number,w:number,y:number,h:number,count=1,rise=3.84,glass=window,ratio=.746,depth=.088) {
    const step=w/n, size=step*ratio
    for(let k=0;k<count;k++)for(let j=0;j<n;j++){
      const u=step*(j-(n-1)/2),v=y+k*rise
      const style=glass===single&&(j+3*k)%5>=2 ? shade : glass
      this.main.strip(f,u,v,depth,size,h,style)
      this.near.box(f,u,v-.045,depth,size+.143,.131,.25,lintel)
      this.near.panel(f,u,v+h+.055,depth+.026,size+.072,.11,dark)
    }
  }
  ribbon(f:Frame,width:number,y:number,h:number,depth=.079,texture=band) {
    this.main.strip(f,0,y,depth,width,h,texture,Math.max(1,Math.round(width/7.7)))
    for(const v of [y,y+h])this.near.box(f,0,v,depth,width+.19,.126,.286,lintel)
  }
  label(f:Frame,text:string,x:number,y:number,z:number,w:number,h:number,red=false) {
    this.main.strip(f,x,y,z,w,h,this.district.atlas.sign(text,red))
  }
  // Secondary doors are placed using FITS entrance points projected
  // onto the lower wall, accounting for overhangs and local grade.
  sideDoor(f:Frame,w=2.097){
    const y=this.grade(f,0,.79)
    this.main.box(f,0,y+1.305,.041,w+.277,2.687,.262,iron)
    this.main.strip(f,0,y,.196,w,2.535,door)
    this.near.box(f,0,y+2.743,.281,w+.452,.213,.719,lintel)
    this.near.box(f,0,y-.044,.552,w+.427,.268,1.293,lintel)
  }
  portal(f:Frame,text:string,w=5.1,y=0,canopy=1.68) {
    const doors=Math.max(1,Math.round(w/3.1)),unit=w/doors
    this.main.box(f,0,y+1.744,.033,w+.497,3.848,.248,iron)
    this.main.strip(f,0,y,.183,w,3.098,door,doors)
    if(text)this.label(f,text,0,y+3.119,.192,w,.554)
    for(const s of sides){
      this.near.box(f,s*(w/2+.174),y+1.754,0,.244,3.912,.559,cream)
      if(canopy>1.81)this.near.box(f,s*w*.439,y+1.779,canopy*.812,.153,4.12,.153,trim)
    }
    for(let i=0;i<=doors;i++)this.near.box(f,i*unit-w/2,y+1.586,.222,.079,3.196,.126,trim)
    for(let i=0;i<doors;i++){
      const u=(i+.5)*unit-w/2
      this.near.box(f,u,y+1.026,.262,unit-.168,.069,.08,trim)
      this.near.strip(f,u,y+3.63,.297,.478,.062,this.district.atlas.light)
    }
    const grade=Math.min(y,this.grade(f,0,1.88))
    if(canopy>0){
      this.main.box(f,0,y+3.842,canopy/2,w+1.128,.278,canopy+.428,cream)
      this.near.box(f,0,y+3.807,canopy+.217,w+1.154,.148,.061,iron)
    }
    const steps=Math.max(1,Math.min(12,Math.ceil((y-grade)/.165)))
    for(let j=0;j<steps;j++){
      const top=y-(y-grade)*j/steps
      this.near.box(f,0,(top+grade)*.5-.219,j===0?1.004:1.849+j*.363,w+1.203,top-grade+.518,j===0?2.08:.399,lintel)
    }
  }
  // The approach conforms to the underlying two-metre terrain grid. The
  // stairs and entry portal remain on the same rigid datum as the lobby.
  path(f:Frame,w:number,length:number,start=1.61,brickwork=false){
    const n=Math.ceil(length/1.95),m=Math.ceil(w/2.05)
    this.near.start()
    for(let i=0;i<n;i++){
      const z=start+length*(i+.5)/n
      for(let j=0;j<m;j++)this.near.cap(f,(j+.5)*w/m-w*.5,.083,z,w/m,length/n,
        brickwork?brick:roof,brickwork?0xffe3ce:(i+j)%4===0?0xf6eede:0xece7e2)
    }
    this.near.start(this.base)
  }
  shrub(f:Frame,x:number,z:number,r=.72,summer=false,level=this.grade(f,x,z)) {
    const n=6,phase=Math.sin(x*9.8+z*16.2)
    const pt=(i:number,y:number,a:number)=>f(x+r*a*Math.cos(i*Math.PI*2/n+phase),level+y*r,
      z+r*a*.843*Math.sin(i*Math.PI*2/n+phase))
    const crown=summer?0xffdc86:phase<0?0xb2da93:0xe5efbb
    for(let i=0;i<n;i++){
      this.near.quad(pt(i,-.21,.68),pt(i+1,-.21,.68),pt(i+1,.45,1),pt(i,.45,1),0x889a69,ivy)
      this.near.quad(pt(i,.45,1),pt(i+1,.45,1),pt(i+1,1.06,.51),pt(i,1.06,.51),crown,ivy)
      this.near.quad(pt(i,1.06,.51),pt(i+1,1.06,.51),pt(i,1.23,0),pt(i,1.23,0),crown,ivy)
    }
  }
  air(x:number,z:number,y:number,w=4,d=2.58,h=1.15) {
    this.near.box(this.f,x,y+.156,z,w+.417,.314,d+.417,iron)
    this.near.box(this.f,x,y+h*.5+.213,z,w,h,d,trim)
    this.near.box(this.f,x,y+h+.224,z,w+.14,.091,d+.14,cream)
    this.near.strip(this.f,x,y+.321,z+d/2+.028,w*.896,h-.178,vent)
    const n=Math.max(1,Math.round(w/d))
    for(let i=0;i<n;i++)this.near.cap(this.f,x+(i+.5)*w/n-w/2,y+h+.292,z,w/n*.879,d*.881,fan)
  }
}
