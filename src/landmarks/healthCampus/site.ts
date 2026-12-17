import { Box3, Group, LOD, ShapeUtils, Vector2, Vector3 } from 'three'
import type { Building } from '../../data'
import { elevation } from '../../elevation'
import { SiteBatch } from '../greek/foundation'
import { bay, type Bay, type Point } from '../stadium/geometry'
import { bar } from '../northCampus/structure'
import { finishes, panes, type Pane, type Caption } from './finishes'
import { sites, type Key } from './sites'

export const N=Math.PI, E=Math.PI/2, S=0, W=-E
export const brick=0xb86148, red=0xb16b52, rose=0xcc8567
export const cream=0xe0d5bd, stone=0xb6ac9a, shadow=0x6b635d
export const iron=0x3b434b, metal=0x9ca6a8, zinc=0x7a8185, slate=0x666665
export type Face=Bay&{w:number}
export type Pair=[number,number]

export function positions(n:number,spacing:number,mid=0){
  return Array.from({length:n},(_,i)=>mid+(i-(n-1)/2)*spacing)
}

class Near {
  trim:SiteBatch
  text:SiteBatch
  constructor(m:ReturnType<typeof finishes>){
    this.trim=new SiteBatch(m.solid)
    this.text=new SiteBatch(m.sign)
  }
  attach(group:Group){
    const near=new Group()
    this.trim.addTo(near,'Raised frames, stairs and railings')
    this.text.addTo(near,'Building names')
    if(!near.children.length)return
    const lod=new LOD()
    const centre=new Box3().setFromObject(near).getCenter(new Vector3())
    lod.position.copy(centre)
    near.position.copy(centre).negate()
    lod.addLevel(near,0)
    lod.addLevel(new Group(),323,.09)
    group.add(lod)
  }
}

type Frame=[east:number,south:number,yaw:number,area:number,datum?:number]
export class Site<Name extends string=Caption> {
  private m:ReturnType<typeof finishes>
  readonly solid:SiteBatch
  readonly glass:SiteBatch
  readonly brick:SiteBatch
  private areas=new Map<number,Near>()
  private near!:Near
  private building!:Building
  private key!:Name|Key
  private angle=0
  private grade=0
  base=bay(0,0,0)
  get fine(){return this.near.trim}

  constructor(captions?:Record<string,string>) {
    this.m=finishes(captions)
    this.solid=new SiteBatch(this.m.solid)
    this.glass=new SiteBatch(this.m.glass)
    this.brick=new SiteBatch(this.m.masonry)
  }

  // One rigid elevation anchor per building in each shared draw batch.
  // SiteBatch supplies the offsets consumed by siteLevels after the collision
  // slices have been built. The foot of each skirt follows the terrain.
  start(key:Key,b:Building):void
  start(key:Name,b:Building,frame:Frame):void
  start(key:Key|Name,b:Building,frame?:Frame) {
    if(!frame){
      const [,,,x,z,yaw]=sites[key as Key]
      frame=[x,z,yaw,z< -1360?0:z< -1220?1:z< -1050?2:3]
    }
    const [x,z,yaw,area]=frame
    this.near=this.areas.get(area)??new Near(this.m)
    this.areas.set(area,this.near)
    this.building=b
    this.key=key
    this.angle=yaw
    this.base=bay(x,z,yaw)
    this.grade=frame[4]??elevation(x,z)
    for(const batch of [this.fine,this.solid,this.glass,this.brick,this.near.text])batch.start({base:this.grade})
  }
  finish(name='Neil Avenue, life and health sciences'){
    const region=new Group()
    region.name=name
    this.brick.addTo(region,'Masonry')
    this.solid.addTo(region,'Stone, metal and roofs')
    this.glass.addTo(region,'Glazing and recessed bays')
    for(const block of this.areas.values())block.attach(region)
    return region
  }

  face(x:number,z:number,heading:number,w:number):Face{
    const [a,,b]=this.base(x,0,z)
    return Object.assign(bay(a,b,this.angle+heading),{w})
  }
  edge(a:Pair,b:Pair):Face {
    const u=a[0]-b[0],v=b[1]-a[1]
    return this.face((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(v,u),Math.hypot(u,v))
  }
  osmEdge(i:number,j=i+1):Face {
    const p=this.building.p,n=this.building.holes[0]??p.length/2
    const a=2*(i%n),b=2*(j%n)
    const x=p[a]-p[b],z=p[b+1]-p[a+1]
    return Object.assign(bay((p[a]+p[b])/2,(p[a+1]+p[b+1])/2,Math.atan2(z,x)),{w:Math.hypot(x,z)})
  }
  // Rectangles on a wall use bottom elevation and outward depth.
  panel(f:Bay,x:number,y:number,d:number,w:number,h:number,color:number) {
    this.solid.panel(f,x,y+h/2,d,w,h,color)
  }
  masonry(f:Bay,x:number,y:number,d:number,w:number,h:number,color:number) {
    const a=x-w/2,b=x+w/2
    this.brick.quad(f(a,y,d),f(b,y,d),f(b,y+h,d),f(a,y+h,d),color,[a/5.31,y/5.08,b/5.31,(y+h)/5.08])
  }
  wall(f:Face,top:number,color:number,bottom=-1.85) {
    this.masonry(f,0,bottom,0,f.w,top-bottom,color)
  }
  ribbon(f:Face,y:number,h:number,d:number,color:number) {
    this.solid.box(f,0,y,d*.35,f.w+.03,h,d,color)
  }
  walls(plan:Pair[],top:number,color:number,bottom=-1.85,roof=0xa09c94) {
    for(let i=0;i<plan.length;i++)this.wall(this.edge(plan[i],plan[(i+1)%plan.length]),top,color,bottom)
    const shape=plan.map(p=>new Vector2(...p))
    const v=plan.map(([x,z])=>this.base(x,top,z))
    for(const [a,b,c] of ShapeUtils.triangulateShape(shape,[])){
      this.solid.quad(v[a],v[b],v[c],v[c],roof)
    }
  }
  // Follow the complete OSM perimeter and all courtyard rings.
  shell(top:number,color:number,roof=0xa39f96) {
    const {p,holes,i}=this.building
    let start=0
    for(const end of [...holes,p.length/2]){
      for(let j=start;j<end;j++){
        const a=j*2,b=(j+1===end?start:j+1)*2
        const x=p[a]-p[b],z=p[b+1]-p[a+1]
        const face=Object.assign(bay((p[a]+p[b])/2,(p[a+1]+p[b+1])/2,Math.atan2(z,x)),{w:Math.hypot(x,z)})
        this.wall(face,top,color)
        this.ribbon(face,top,.13,.2,stone)
      }
      start=end
    }
    const pos=(k:number):Point=>[p[i[k]*2],top,p[i[k]*2+1]]
    for(let j=0;j<i.length;j+=3)this.solid.quad(pos(j),pos(j+1),pos(j+2),pos(j+2),roof)
  }

  block(x:number,z:number,w:number,l:number,top:number,color:number,bottom=-1.8,roof=0xa49e98) {
    for(const s of [-1,1]){
      this.wall(this.face(x+s*w/2,z,s===1?E:W,l),top,color,bottom)
      this.wall(this.face(x,z+s*l/2,s===1?S:N,w),top,color,bottom)
    }
    this.deck(x,z,w,l,top,roof)
  }
  deck(x:number,z:number,w:number,l:number,top:number,color=0xaaa8a3) {
    this.solid.box(this.base,x,top-.06,z,w,.12,l,color)
    for(const s of [-1,1]){
      this.solid.box(this.base,x+s*w/2,top+.05,z,.18,.19,l+.13,stone)
      this.solid.box(this.base,x,top+.05,z+s*l/2,w,.19,.18,stone)
    }
  }
  // Standing seam or tiled hip roof with a centred ridge.
  hip(x:number,z:number,w:number,l:number,y:number,rise:number,color:number) {
    const along=l>w?E:S,f=this.face(x,z,along,Math.max(l,w))
    const a=Math.max(w,l)/2,b=Math.min(w,l)/2
    for(const s of [-1,1]){
      this.solid.quad(f(-a,y,s*b),f(a,y,s*b),f(a-b,y+rise),f(-a+b,y+rise),color)
      this.solid.quad(f(s*a,y,b),f(s*a,y,-b),f(s*(a-b),y+rise),f(s*(a-b),y+rise),color)
      for(const k of [-1,1])bar(this.solid,f(s*a,y,k*b),f(s*(a-b),y+rise),.08,shadow)
    }
    bar(this.solid,f(b-a,y+rise),f(a-b,y+rise),.109,shadow)
    this.solid.box(this.base,x,y-.09,z,w+.1,.18,l+.1,shadow)
  }

  light(f:Bay,style:Pane,x:number,y:number,d:number,w:number,h:number,tint=0xffffff) {
    const [u,,v]=f(x,0,d)
    const idx=Math.floor(12.2*u+4.6*v+8.67*y)
    this.glass.quad(f(x-w/2,y,d),f(x+w/2,y,d),f(x+w/2,y+h,d),f(x-w/2,y+h,d),tint,panes(style,idx))
  }
  windows(f:Bay,style:Pane,xs:number[],ys:number[],w:number,h:number,d=.053,trim=true) {
    for(const y of ys)for(const x of xs){
      this.light(f,style,x,y,d,w,h)
      if(trim){
        this.fine.box(f,x,y-.063,d+.03,w+.14,.13,.19,cream)
        this.fine.panel(f,x,y-.17,d-.004,w+.14,.092,shadow)
        if(style!=='arch')this.fine.panel(f,x,y+h+.048,d+.017,w+.11,.09,shadow)
      }
    }
  }
  curtain(f:Face,y:number,top:number,stories:number,style:Pane='curtain',depth=.073) {
    const n=Math.max(1,Math.round(f.w/5.96)),step=f.w/n,h=(top-y)/stories
    for(let i=0;i<stories;i++) {
      for(const u of positions(n,step))this.light(f,style,u,y+i*h,depth,step+.011,h+.012)
      this.solid.box(f,0,y+(i+1)*h,depth+.024,f.w,.144,.14,metal)
    }
    for(const x of positions(n+1,step))this.fine.box(f,x,(y+top)/2,depth+.064,.111,top-y,.15,iron)
  }
  text(f:Bay,x:number,y:number,d:number,w:number,h:number,color=cream,caption:Caption|Name=this.key) {
    this.near.text.quad(f(x-w/2,y,d),f(x+w/2,y,d),f(x+w/2,y+h,d),f(x-w/2,y+h,d),
      color,this.m.label(caption))
  }
  doors(f:Bay,x:number,y:number,d:number,w:number,signed=true) {
    const n=Math.max(1,Math.round(w/2.3))
    this.solid.box(f,x,y+1.61,d,w+.27,3.23,.13,iron)
    for(const mid of positions(n,w/n,x)){
      this.light(f,'door',mid,y,d+.1,w/n-.055,3.13)
      this.fine.box(f,mid,y+1.17,d+.184,.053,.57,.09,metal)
    }
    if(signed) {
      this.solid.box(f,x,y+3.59,d+.4,w+.72,.79,.97,iron)
      this.text(f,x,y+3.27,d+.91,w+.59,.67)
    }
  }
  // Keep street furniture level at its own point on the slope.
  marker(f:Bay,x:number,d:number) {
    const [a,,b]=f(x,0,d)
    const base=elevation(a,b)
    this.fine.start({base})
    this.near.text.start({base})
    for(const s of [-1,1])this.fine.box(f,x+s*.94,.69,d,.081,1.63,.12,metal)
    this.fine.box(f,x,.99,d,1.86,.91,.1,0x38383b)
    this.fine.box(f,x,1.44,d,1.89,.187,.13,0xbc2833)
    this.text(f,x,.96,d+.079,1.78,.278,0xf8f2e7)
    this.fine.panel(f,x-.55,.73,d+.08,.54,.044,stone)
    this.fine.start({base:this.grade})
    this.near.text.start({base:this.grade})
  }

  hedge(f:Bay,x:number,d:number,w:number,h=.75,size=1.08) {
    const count=Math.ceil(w/.79)
    const [a,,b]=f(x,0,d)
    this.fine.start({base:elevation(a,b)})
    const section=(i:number,j:number)=>{
      const height=[-.08,.5,.93,1,.92,.55,-.08][j]
      const width=[-.67,-1,-.74,0,.8,1,.66][j]
      const ripple=Math.sin(3.21*x+2.07*i+1.36*j)
      const round=i===0||i===count?.8:1
      return f(x+w*(i/count-.5),h*round*height*(1+.13*ripple),d+size*(.5*width+.1*ripple)*round)
    }
    for(let i=0;i<count;i++)for(let j=0;j<6;j++) {
      const color=[0x31482a,0x496637,0x5c7842,0x628047,0x455f32,0x334b27][j]
      this.fine.quad(section(i,j),section(i+1,j),section(i+1,j+1),section(i,j+1),
        color+((i+j)%3)*0x030301)
    }
    for(const i of [0,count])for(let j=1;j<6;j++)
      this.fine.quad(section(i,0),section(i,j),section(i,j+1),section(i,0),0x496432)
    this.fine.start({base:this.grade})
  }

  paving(f:Bay,x:number,d:number,w:number,depth:number) {
    const nx=Math.ceil(w/1.94),nz=Math.ceil(depth/1.84)
    const draw=(a:number,b:number,u:number,v:number,color:number,level:number)=>{
      const corners=[f(a,.078,b),f(a,.078,v),f(u,.078,v),f(u,.078,b)]
      if(level<3) {
        const z=corners.map(([i,,j])=>elevation(i,j))
        const [px,,pz]=f((a+u)/2,0,(b+v)/2)
        const ground=elevation(px,pz)
        // A ramp at Postle crosses a sharp break in grade. Follow its
        // surface without multiplying the geometry of level sidewalks.
        const bend=Math.max(Math.abs(.5*(z[0]+z[2])-ground),
          Math.abs(.5*(z[1]+z[3])-ground))
        if(bend>.014||Math.max(...z)-Math.min(...z)>.44){
          const r=(a+u)/2,s=(b+v)/2
          draw(a,b,r,s,color,level+1)
          draw(r,b,u,s,color,level+1)
          draw(a,s,r,v,color,level+1)
          draw(r,s,u,v,color,level+1)
          return
        }
      }
      this.fine.quad(corners[0],corners[1],corners[2],corners[3],color)
    }
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const u=x+w*(i/nx-.5),v=d+depth*j/nz
      draw(u,v,u+w/nx-.021,v+depth/nz-.021,(i+2*j)%5===0?0xbdb7aa:0xc6c1b5,0)
    }
  }

  stairs(f:Bay,x:number,d:number,w:number,rise:number,n:number) {
    const first=d+1.04,last=first+n*.32
    const [a,,b]=f(x,0,last)
    const ground=elevation(a,b)
    this.fine.start({base:this.grade,stair:{top:rise,bottom:ground}})
    for(let i=0;i<n;i++){
      const y=rise*(1-i/n)
      this.fine.box(f,x,y/2-.25,i===0?d+.52:first+.32*(i-.5),w+(i===n-1?.43:0),y+.5,i===0?1.05:.344,0xc8bcad)
      this.fine.box(f,x,y-.034,first+.32*i,w,.065,.06,cream)
    }
    for(const s of [-1,1]){
      const u=x+s*w*.38
      bar(this.fine,f(u,rise+.85,first),f(u,rise/n+.85,last-.32),.046,iron)
      for(const i of [0,n-1])this.fine.box(f,u,rise*(1-i/n)+.45,first+.32*i,.057,.88,.057,iron)
    }
    this.fine.start({base:this.grade})
  }
  air(x:number,z:number,y:number,w:number,l:number,h:number) {
    this.solid.box(this.base,x,y+h/2,z,w,h,l,0xb6b2a9)
    this.solid.box(this.base,x,y+h,z,w+.18,.16,l+.22,0xd7d5cf)
    for(const s of [-1,1]){
      this.light(this.face(x,z+s*l*.5,s===1?S:N,w),'louver',0,y+.25,.049,w*.77,h-.39)
      if(l>8)this.light(this.face(x+s*w*.5,z,s===1?E:W,l),'louver',0,y+.32,.052,l*.8,h-.49)
    }
    if(Math.min(w,l)<6) {
      this.fine.box(this.base,x,y+h+.12,z,w*.67,.09,l*.68,iron)
      for(const s of [-2,-1,0,1,2])this.fine.box(this.base,x+s*w*.11,y+h+.19,z,.066,.081,l*.69,metal)
    }else{
      const divisions=Math.floor(l/3.1)
      for(let j=1;j<divisions;j++)this.fine.box(this.base,x,y+h+.091,z+l*(j/divisions-.5),w,.039,.051,metal)
    }
  }
}
