import * as T from 'three'
import type { Building } from '../../data'
import { elevation } from '../../elevation'
import { SiteBatch } from '../greek/foundation'
import { materials, type Cell } from '../northCampus/materials'
import { Site, base, bar, iron, pale, steel, steps, yaw } from '../northCampus/structure'
import { Batch, bay, type Bay, type Point } from '../stadium/geometry'
import { classroomWindows } from './windows'

export type XY = [x:number,z:number]
export const zinc=0x8a999b, bronze=0x494044, granite=0xa79e94, shadow=0x2e2d33
export const calcite=0xf0ecde, aluminum=0xd3d9d9, membrane=0xe1e0dc
export const copper=0x758d92, brass=0xe6c581
export const angle=Math.PI/2
const co=Math.cos(yaw), si=Math.sin(yaw)

export function edges(p:XY[]) {
  // The mapped outline winds clockwise with south positive. Seen from
  // outside each face, its first vertex is on the right.
  return p.map(([x,z],i)=>{
    const [u,v]=p[(i+1)%p.length]
    const f=bay((x+u)/2,(z+v)/2,Math.atan2(v-z,x-u))
    return {f,w:Math.hypot(u-x,v-z),i}
  })
}

export function rect(x:number,z:number,w:number,d:number):XY[] {
  return [[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2],[x-w/2,z-d/2]]
}

function span(a:Point,b:Point){
  return (a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2
}

// One district-wide mesh per finish for the large surfaces. Thin cornices,
// mullions and fine masonry stay in independently culled parcel batches.
class Finish extends Batch {
  private readonly shared:SiteBatch
  private readonly frame:Bay
  private readonly shape:(p:Point)=>Point
  constructor(layer:SiteBatch,frame:Bay,shape:(p:Point)=>Point) {
    super(layer.material)
    this.shared=layer
    this.frame=frame
    this.shape=shape
  }
  override quad(...args:Parameters<Batch['quad']>) {
    const a=this.shape(args[0]),b=this.shape(args[1]),c=this.shape(args[2]),d=this.shape(args[3])
    const color=args[4],uv=args[5]
    const u=Math.max(span(a,b),span(c,d)),v=Math.max(span(b,c),span(d,a))
    if(Math.min(u,v)<.055||u*v<.72)super.quad(a,b,c,d,color,uv)
    else this.shared.quad(this.frame(...a),this.frame(...b),this.frame(...c),this.frame(...d),color,uv)
  }
}

export class District {
  readonly surfaces=materials()
  readonly brick=new SiteBatch(this.surfaces.brick)
  private readonly buffClay=this.surfaces.brick.clone()
  readonly buff=new SiteBatch(this.buffClay)
  readonly solid=new SiteBatch(this.surfaces.solid)
  readonly glass=new SiteBatch(this.surfaces.glass)
  readonly detail=new T.Group()
  readonly text:SiteBatch
  readonly pen:CanvasRenderingContext2D
  private labels=new Map<string,{left:number;top:number;w:number}>()

  constructor(){
    // The Physics Research Building uses a buff brick in the same bond.
    this.buffClay.color.setRGB(1.15,3.06,3.98)
    this.surfaces.brick.color.setRGB(.814,1.19,1.253)
    classroomWindows(this.surfaces.glass)
    const c=document.createElement('canvas')
    c.width=1024
    c.height=1536
    this.pen=c.getContext('2d')!
    this.pen.textAlign='center'
    this.pen.textBaseline='middle'
    this.pen.font='bold 49px Arial, sans-serif'
    this.pen.fillStyle='white'
    const map=new T.CanvasTexture(c)
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=4
    this.text=new SiteBatch(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,map,alphaTest:.31}))
  }
  lettering(f:Bay,text:string,x:number,y:number,z:number,w:number,h:number,color:number) {
    let row=this.labels.get(text)
    if(!row){
      const i=this.labels.size
      const top=(i>>1)*64,mid=(i%2)*512+256
      const width=Math.min(500,Math.ceil(this.pen.measureText(text).width)+16)
      this.pen.fillText(text,mid,top+34,488)
      row={left:mid-width/2,top,w:width}
      this.labels.set(text,row)
    }
    const u=row.left/1024,v=1-row.top/this.pen.canvas.height
    this.text.quad(f(x-w/2,y-h/2,z),f(x+w/2,y-h/2,z),f(x+w/2,y+h/2,z),f(x-w/2,y+h/2,z),
      color,[u,v-62/this.pen.canvas.height,u+row.w/1024,v-2/this.pen.canvas.height])
  }
  finish(){
    const group=new T.Group()
    group.name='Woodruff Avenue, chemistry courts and W. 17th'
    this.brick.addTo(group,'Academic masonry')
    this.buff.addTo(group,'Woodruff Avenue buff brick')
    this.solid.addTo(group,'Laboratory roofs, stone and metalwork')
    this.glass.addTo(group,'Classrooms and curtain walls')
    this.text.addTo(this.detail,'Building names')
    group.add(this.detail)
    return group
  }
}

export class Parcel extends Site {
  readonly district:District
  readonly origin:XY
  readonly frame:Bay
  readonly grade:number
  readonly plan:XY[]
  readonly label:string

  // Keep the vocabulary of openings consistent across adjoining wings
  // while fitting the storey spacing to the surveyed eave on each one.
  private designHeight=1
  private eave=1
  fitRoof(designHeight:number,eave:number) {
    this.designHeight=designHeight
    this.eave=eave
  }
  private fit=(p:Point):Point=>{
    if(this.designHeight===this.eave||p[1]<=0)return p
    const h=Math.min(p[1],this.designHeight)
    return [p[0],p[1]+h*(this.eave/this.designHeight-1),p[2]]
  }

  constructor(district:District,b:Building) {
    super(district.surfaces)
    this.district=district
    this.label=b.name||'Chemistry skywalk'
    const ring=Array.from({length:b.holes[0]??b.p.length/2},(_,i):XY=>[
      b.p[2*i]*co-b.p[2*i+1]*si,b.p[2*i]*si+b.p[2*i+1]*co])
    const center=(k:number)=>.5*(Math.min(...ring.map(p=>p[k]))+Math.max(...ring.map(p=>p[k])))
    const a=center(0),t=center(1)
    this.plan=ring.map(([u,v])=>[u-a,v-t])
    const x=a*co+t*si,z=t*co-a*si
    this.origin=[x,z]
    this.grade=elevation(x,z)
    this.frame=bay(x,z,yaw)
    for(const surface of [district.brick,district.glass,district.solid,district.text])
      surface.start({base:this.grade})
    if(b.id==='a308409428'){
      district.buff.start({base:this.grade})
      this.brick=new Finish(district.buff,this.frame,this.fit)
    }else this.brick=new Finish(district.brick,this.frame,this.fit)
    this.glass=new Finish(district.glass,this.frame,this.fit)
    this.solid=new Finish(district.solid,this.frame,this.fit)
  }

  finish(){
    const parcel=this.build(this.label,...this.origin)
    for(const child of [...parcel.children]){
      if(child instanceof T.Mesh&&!child.geometry.index?.count)parcel.remove(child)
    }
    if(!parcel.children.length)return
    const lod=new T.LOD()
    lod.position.copy(parcel.position)
    lod.userData.elevationAnchor=this.origin
    parcel.position.set(0,0,0)
    lod.addLevel(parcel,0)
    lod.addLevel(new T.Group(),435,.12)
    this.district.detail.add(lod)
  }

  localGrade(f:Bay,x:number,d:number){
    const [u,,v]=this.frame(...f(x,0,d))
    return elevation(u,v)-this.grade
  }

  words(f:Bay,name:string,x:number,y:number,d:number,w:number,h:number,color=calcite){
    this.district.lettering((u,k,v)=>this.frame(...this.fit(f(u,k,v))),name,x,y,d,w,h,color)
  }

  // Triangulate the actual concave outlines. Some towers occupy only a
  // portion of a mapped footprint, or have a second soffit high above grade.
  cap(p:XY[],y:number,color=membrane){
    const points=p.map(([x,z])=>new T.Vector2(x,z))
    const at=(i:number):Point=>[p[i][0],y,p[i][1]]
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(points,[]))
      this.solid.quad(at(a),at(c),at(b),at(b),color)
  }

  shell(p:XY[],top:number,brick=0xffffff,bottom=-1.15,roof=membrane) {
    this.cap(p,top,roof)
    if(bottom>0)this.cap(p,bottom,0xa3a19e)
    const sides=edges(p)
    for(const {f,w} of sides){
      if(brick)this.wall(f,0,bottom,0,w,top-bottom,brick)
      else this.solid.panel(f,0,(bottom+top)/2,0,w,top-bottom,0x59717c)
      if(bottom<0)this.solid.box(f,0,-.405,.026,w+.02,1.52,.109,granite)
      this.solid.box(f,0,top+.01,.014,w+.106,.166,.218,roof)
    }
    return sides
  }

  entry(f:Bay,x:number,width:number,name:string,options:{
    depth?:number;rise?:number;classic?:boolean;shade?:number
  }={}){
    const d=options.depth??.09
    const grade=this.localGrade(f,x,1.6)+.037
    const h=Math.max(.225,grade+(options.rise??.135))
    this.doorway(f,x,h,d,width,width>4?3:width>2.8?2:1)
    if(h-grade>.26)steps(this,f,x,width+1.26,Math.ceil((h-grade)/.17),h,grade)
    else this.solid.box(f,x,h-.61,.68,width+.65,1.22,1.53,granite)
    const w=width+1.22
    if(options.classic) {
      for(const s of [-1,1]){
        this.solid.box(f,x+s*(w-.48)/2,h+1.63,d+.14,.54,3.33,.47,pale)
        this.solid.box(f,x+s*(w-.48)/2,h+.24,d+.23,.66,.52,.54,granite)
      }
      this.solid.box(f,x,h+3.27,d+.14,w,.74,.51,pale)
      this.solid.box(f,x,h+3.68,d+.21,w+.36,.16,.63,calcite)
      if(name)this.words(f,name,x,h+3.28,d+.412,w*.82,.32,bronze)
    }else{
      const depth=options.shade??1.6
      this.solid.box(f,x,h+3.09,d+depth/2,w,.22,depth,aluminum)
      this.solid.box(f,x,h+2.94,d+depth/2,w-.11,.082,depth-.08,iron)
      for(const s of [-1,1])bar(this.solid,f(x+s*(w/2-.18),h+3.18,d+depth-.08),
        f(x+s*(w/2-.18),h+3.91,d),.029,steel)
      if(name){
        this.solid.box(f,x,h+2.603,d+.136,width,.49,.103,shadow)
        this.words(f,name,x,h+2.61,d+.201,width*.94,.29)
      }
    }
  }

  // Depth at the jamb and sill keeps the sash legible at a shallow angle.
  sash(f:Bay,x:number,y:number,w:number,h:number,variant:number,d=.044,edge=pale,style?:Cell) {
    const cell=style??(variant%7===0?'dark':variant%5===0?'shade':'regular')
    this.solid.panel(f,x,y+h/2,d,w+.185,h+.205,0x483a35)
    this.cell(f,cell,x,y,d+.024,w,h,variant%3===0?0xe0e4dc:0xfffdf4)
    this.solid.box(f,x,y-.089,d+.015,w+.25,.113,.26,edge)
    this.solid.panel(f,x,y+h+.063,d+.021,w+.12,.112,edge)
  }

  curtain(f:Bay,x:number,y:number,d:number,w:number,h:number,style:Cell='curtain',tint=0xffffff){
    const n=Math.max(1,Math.round(w/10.5))
    for(let j=0;j<n;j++)this.cell(f,style,x+(j-(n-1)/2)*w/n,y,d,w/n+.008,h,tint)
  }

  // The pale zinc and copper roof ridges run along the longer dimension.
  hip(x:number,z:number,w:number,l:number,y:number,rise:number,color=copper,indent=Math.min(w,l)*.41) {
    const f=bay(x,z,w<l?angle:0)
    const a=Math.max(w,l)/2,b=Math.min(w,l)/2,r=a-indent
    for(const s of [-1,1]){
      const ridge=f(s*r,y+rise,0)
      this.solid.quad(f(-a,y,s*b),f(a,y,s*b),f(r,y+rise),f(-r,y+rise),color)
      this.solid.quad(f(s*a,y,-b),f(s*a,y,b),ridge,ridge,color)
      bar(this.solid,ridge,f(s*a,y,b),.082,steel)
      bar(this.solid,ridge,f(s*a,y,-b),.082,steel)
      // Standing seams terminate on the hip line rather than crossing it.
      for(let u=.82;u<2*a;u+=.84) {
        const t=Math.min(1,Math.min(u,2*a-u)/indent)
        this.solid.quad(f(u-a,y+.039,s*b),f(u-a+.044,y+.039,s*b),
          f(u-a+.044,y+.039+t*rise,s*b*(1-t)),f(u-a,y+.039+t*rise,s*b*(1-t)),zinc)
      }
    }
    bar(this.solid,f(-r,y+rise),f(r,y+rise),.103,steel)
  }

  // Tapered fan cowls, mechanical stacks, tapered columns and rotundas.
  drum(x:number,z:number,y:number,r:number,h:number,top=r,color=steel,count=12,cap=color) {
    const at=(i:number,radius:number,height:number):Point=>[
      x+Math.cos(i*2*Math.PI/count)*radius,height,z+Math.sin(i*2*Math.PI/count)*radius]
    for(let i=0;i<count;i++){
      const a=at(i,r,y),b=at(i+1,r,y),c=at(i+1,top,y+h),d=at(i,top,y+h)
      this.solid.quad(a,d,c,b,color)
      if(top>.001)this.solid.quad(c,d,[x,y+h,z],[x,y+h,z],cap)
    }
  }

  condenser(x:number,z:number,y:number,r=.94) {
    this.solid.box(base,x,y+.54,z,2.28*r,1.08,2.28*r,0x9b9fa0)
    this.drum(x,z,y+1.08,r,.28,r,aluminum,12,shadow)
    this.drum(x,z,y+1.35,r*.16,.17,r*.14,zinc,8)
    for(let k=0;k<6;k++){
      const blade=bay(x,z,k*Math.PI/3)
      this.solid.quad(blade(0,y+1.4,.04),blade(.7*r,y+1.4,-.25*r),blade(.86*r,y+1.4,-.03*r),
        blade(.15*r,y+1.4,.12*r),zinc)
    }
  }
}
