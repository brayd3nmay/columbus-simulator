import * as T from 'three'
import type { City } from '../../data'
import { contains } from '../../navigation'
import { elevation } from '../../elevation'

export type Point=[number,number,number]
export type Anchor={ x:number; z:number; angle:number }
type Layer={position:number[]; color:number[]; uv:number[]; index:number[]}
type Path={x:number; z:number; dx:number; dz:number; length2:number; margin:number}
type UV=[number,number,number,number]
const midpoint=(p:Point,q:Point):Point=>[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2]
const span=(p:Point,q:Point)=>Math.max(Math.abs(p[0]-q[0]),Math.abs(p[2]-q[2]))
const white=0xffffff
export const metal=0x2e3a41
export const plaque=1, light=2, glass=3, slab=4, shade=5, pool=6

// Local +z faces the roadway and +x follows the storefront, so fixtures on
// opposite sidewalks use the same dimensions and the same readable lettering.
export class Block {
  private origin:Anchor={x:0,z:0,angle:0}
  private co=1
  private si=0
  private layers:Layer[]=[]
  private rgb=new T.Color()
  frame(origin:Anchor) {
    this.origin=origin
    this.co=Math.cos(origin.angle)
    this.si=Math.sin(origin.angle)
    return this
  }
  private ground([u,,v]:Point) {
    return elevation(this.origin.x+u*this.co+v*this.si,this.origin.z+v*this.co-u*this.si)
  }
  // Pavement, contact shadows and light pools span multiple terrain samples.
  // Split long spans, then refine just the bends at the steeper storefronts.
  private drape(a:Point,b:Point,c:Point,d:Point,tint:number,material:number,uv:UV,depth:number){
    const ab=midpoint(a,b),cd=midpoint(c,d),bc=midpoint(b,c),da=midpoint(d,a)
    const [l,t,r,h]=uv, u=(l+r)*.5,v=(t+h)*.5
    const width=Math.max(span(a,b),span(c,d)),length=Math.max(span(b,c),span(d,a))
    const bend=(p:Point,q:Point,m:Point)=>Math.abs(this.ground(m)-(this.ground(p)+this.ground(q))*.5)>.009
    const cross=bend(a,c,midpoint(a,c))
    if(width>2.1||width>.27&&(bend(a,b,ab)||bend(c,d,cd)||cross&&width>=length)){
      this.panel(a,ab,cd,d,tint,material,[l,t,u,h],depth+1)
      this.panel(ab,b,c,cd,tint,material,[u,t,r,h],depth+1)
      return true
    }
    if(length>2.1||length>.27&&(bend(b,c,bc)||bend(d,a,da)||cross)){
      this.panel(a,b,bc,da,tint,material,[l,t,r,v],depth+1)
      this.panel(da,bc,c,d,tint,material,[l,v,r,h],depth+1)
      return true
    }
    return false
  }
  panel(a:Point,b:Point,c:Point,d:Point,tint:number,material=0,uv:UV=[0,1,1,0],depth=0):void{
    if(material>=slab&&depth<8&&this.drape(a,b,c,d,tint,material,uv,depth))return
    const data=this.layers[material]??={position:[],color:[],uv:[],index:[]}
    const start=data.position.length/3, {x,z}=this.origin
    const rgb=this.rgb.setHex(tint)
    for (const [u,y,v] of [a,b,c,d]) {
      data.position.push(x+u*this.co+v*this.si,y,z+v*this.co-u*this.si)
      data.color.push(rgb.r,rgb.g,rgb.b)
    }
    const [l,t,r,h]=uv
    data.uv.push(l,t,r,t,r,h,l,h)
    data.index.push(start,start+1,start+2,start,start+2,start+3)
  }
  box(x:number,y:number,z:number,w:number,h:number,d:number,tint:number,material=0) {
    const x0=x-w/2,x1=x+w/2,y0=y-h/2,y1=y+h/2,z0=z-d/2,z1=z+d/2
    for(const a of [x0,x1])
      this.panel([a,y0,z0],[a,y1,z0],[a,y1,z1],[a,y0,z1],tint,material)
    for(const b of [y0,y1])
      this.panel([x0,b,z0],[x1,b,z0],[x1,b,z1],[x0,b,z1],tint,material)
    for(const c of [z0,z1])
      this.panel([x0,y0,c],[x1,y0,c],[x1,y1,c],[x0,y1,c],tint,material)
  }
  // Rectangular tubing with open ends, suitable for rails, braces and spokes.
  rail(a:Point,b:Point,size:number,tint=metal,material=0) {
    const v=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
    const u=Math.abs(v.y)>.94?new T.Vector3(1,0,0):new T.Vector3(0,1,0)
    u.cross(v).normalize().multiplyScalar(size*.5)
    const w=new T.Vector3().crossVectors(v,u)
    const point=(p:Point,i:number):Point=>{
      const s=(i===1||i===2)?1:-1,t=i>=2?1:-1
      return [p[0]+s*u.x+t*w.x,p[1]+s*u.y+t*w.y,p[2]+s*u.z+t*w.z]
    }
    for(let i=0;i<4;i++) {
      const j=(i+1)%4
      this.panel(point(a,i),point(a,j),point(b,j),point(b,i),tint,material)
    }
  }
  round(x:number,y:number,z:number,h:number,base:number,top:number,tint:number,n=8) {
    const end=(i:number,H:number,r:number):Point=>[
      x+Math.cos(i*2*Math.PI/n)*r,H,z+Math.sin(i*2*Math.PI/n)*r]
    for(let i=0;i<n;i++)
      this.panel(end(i,y,base),end(i+1,y,base),end(i+1,y+h,top),end(i,y+h,top),tint)
    for(let i=0;i<n;i+=2)
      this.panel([x,y+h,z],end(i,y+h,top),end(i+1,y+h,top),end(i+2,y+h,top),tint)
  }
  sign(index:number,x:number,y:number,z:number,w:number,h:number,rotation=0) {
    const u=index%4*.25,v=1-Math.floor(index/4)*.25
    const dx=Math.cos(rotation)*w*.5,dz=-Math.sin(rotation)*w*.5
    this.panel([x-dx,y+h/2,z-dz],[x+dx,y+h/2,z+dz],[x+dx,y-h/2,z+dz],[x-dx,y-h/2,z-dz],
      white,plaque,[u+.003,v-.003,u+.247,v-.247])
  }
  shadow(x:number,z:number,w:number,d:number,material=shade) {
    const y=.058
    this.panel([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],white,material)
  }
  finish(mat:T.Material[],x:number,z:number) {
    const near = new T.Group()
    this.layers.forEach((data,k)=>{
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(data.position,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(data.color,3))
      geo.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2))
      geo.setIndex(data.index)
      geo.computeVertexNormals()
      const mesh=new T.Mesh(geo,mat[k])
      if(k===slab||k===shade)mesh.renderOrder=k===slab?-4:-3
      if(k===pool) {
        mesh.renderOrder=-2
        mesh.userData.night=true
      }
      near.add(mesh)
    })
    // Nothing here is tall enough to affect the skyline. Subdivide into
    // walkable blocks and retire their geometry outside street-view range.
    const lod=new T.LOD()
    lod.position.set(x,0,z)
    near.position.set(-x,0,-z)
    lod.addLevel(near,0)
    lod.addLevel(new T.Group(),405,.09)
    return lod
  }
}

const north=-2380,south=-908
function distance(x:number,z:number,l:Path) {
  const u=x-l.x,v=z-l.z
  const t=Math.max(0,Math.min(1,(u*l.dx+v*l.dz)/(l.length2||1)))
  const a=u-l.dx*t,b=v-l.dz*t
  return Math.sqrt(a*a+b*b)-l.margin
}
function line(x:number,z:number,X:number,Z:number,margin:number):Path {
  return {x,z,dx:X-x,dz:Z-z,length2:(X-x)**2+(Z-z)**2,margin}
}
const near=(x:number,z:number)=>z>north-30&&z<south+30&&Math.abs(x-(377+.151*(z+1400)))<45
const shelters=['a2725538536','a2900319236']

// Use the current OSM centerlines and widths. At a change in lane count, flare
// the curb on the narrower side so it never covers a painted edge or lane.
export function corridor(city:City) {
  const high:Path[]=[],other:Path[]=[],paths:Path[]=[],approach:Path[]=[],obstacles:Path[]=[]
  for(const ways of [city.roads,city.paths])for(const way of ways){
    const p=way.p
    const list=ways===city.paths?paths:way.name==='North High Street'?high:other
    for(let i=2;i<p.length;i+=2){
      if(!near(p[i-2],p[i-1])&&!near(p[i],p[i+1]))continue
      list.push(line(p[i-2],p[i-1],p[i],p[i+1],way.w*.5))
    }
  }
  if(!high.length)return null
  const blocks=city.buildings.filter(b=>!shelters.includes(b.id)&&b.p.some((x,i)=>i%2===0&&near(x,b.p[i+1])))
  const doors:Path[]=[]
  for(const v of city.venues??[]){
    if(!v.front)continue
    const [x,z,nx,nz,w]=v.front
    if(!near(x,z))continue
    doors.push(line(x,z,x+nx*7.4,z+nz*7.4,1.42))
    // Keep the entire awning clear even at a shallow viewing angle.
    approach.push(line(x-nz*w/2,z+nx*w/2,x+nz*w/2,z-nx*w/2,1.24))
  }
  for(const a of [city.trees,city.lamps])for(let i=0;i<a.length;i+=3){
    const x=a[i],z=a[i+1]
    if(near(x,z))obstacles.push(line(x,z,x,z,a===city.trees?.76:.39))
  }
  approach.push(...doors,line(378,-1372,392,-1401,.75),line(379,-1402,392,-1389,.75),line(370.3,-1372,392,-1396,.78))
  high.sort((a,b)=>Math.min(a.z,a.z+a.dz)-Math.min(b.z,b.z+b.dz))
  const at=(z:number)=>high.find(f=>Math.min(f.z,f.z+f.dz)<=z&&Math.max(f.z,f.z+f.dz)>=z)
  const raw=(z:number)=>{
    const p=at(z)
    return p?p.x+p.dx*(z-p.z)/(p.dz||1):377+.151*(z+1400)
  }
  function road(z:number,side:number) {
    const angle=Math.atan2(raw(z+2)-raw(z-2),4)-side*Math.PI/2
    let width=at(z)?.margin??6.6
    for(const d of [-4,-2,2,4])width=Math.max(width,(at(z+d)?.margin??0)-Math.abs(d)*.31)
    const center=raw(z)
    return (gap:number):Anchor=>({x:center+side*(width/Math.abs(Math.sin(angle))+gap),z,angle})
  }
  function open(x:number,z:number,r:number,fixture=false){
    if(approach.some(l=>distance(x,z,l)<r)||obstacles.some(l=>distance(x,z,l)<r+.23))return false
    if(other.some(l=>distance(x,z,l)<r+1.4))return false
    if(blocks.some(b=>contains(b,x,z,r+.1)))return false
    if(!fixture&&paths.some(l=>distance(x,z,l)+l.margin<r+.87))return false
    return true
  }
  // A signed station is the magnitude of south-coordinate z, positive on the
  // shop side and negative on the campus side. Shift only within a few metres.
  function place(station:number,gap:number,length:number,r:number,fixture=false) {
    const side=Math.sign(station)
    for(const step of [0,1,-1,2,-2,3,-3,4,-4]) {
      const z=-Math.abs(station)+step
      const p=road(z,side)(gap)
      const a=length*.5-r
      const l=line(p.x-Math.cos(p.angle)*a,p.z+Math.sin(p.angle)*a,
        p.x+Math.cos(p.angle)*a,p.z-Math.sin(p.angle)*a,r)
      if([0,.25,.5,.75,1].some(t=>!open(l.x+l.dx*t,l.z+l.dz*t,r,fixture)))continue
      if(high.some(f=>distance(p.x,p.z,f)<r+.23))continue
      obstacles.push(l)
      return p
    }
    return null
  }
  return {road,place,other,paths,blocks,approach,obstacles,high,doors}
}

export type Street=NonNullable<ReturnType<typeof corridor>>
export {distance,north,south}
