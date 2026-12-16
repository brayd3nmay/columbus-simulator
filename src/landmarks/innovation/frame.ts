import type { Building } from '../../data'
import { type Block, type MeshBuilder, type Point, rect, ring, type Wall } from '../medical/geometry'
import { type Finish, glass, glow, panel, paving } from '../medical/surfaces'
import { sites, type Name } from './sites'

type Surface = Finish | ((wall: Wall, side: number) => Finish)
type Corner = [number, number, number]

/** A building grid within a neighborhood mesh. All floors in one building
 * share a rigid datum. Its plaza follows the grade in small paving patches. */
class Layer {
  readonly builder: MeshBuilder
  private at: (p:Point)=>Point
  constructor(builder: MeshBuilder, at: (p:Point)=>Point) {
    this.builder=builder
    this.at=at
  }
  prism(p: Point[], bottom: number, top: number, finish: Surface, lid?: number) {
    return this.builder.prism(p.map(this.at),bottom,top,finish,lid)
  }
  box(x: number,z: number,u: number,v: number,bottom: number,top: number,finish: Surface,lid?: number) {
    return this.prism(rect(x,z,u,v),bottom,top,finish,lid)
  }
  cap(p: Point[], h: number, color: Finish) { this.builder.cap(p.map(this.at),h,color) }
  round(x: number,z: number,r: number,low: number,high: number,c: number,n=8) {
    this.builder.drum(...this.at([x,z]),r,low,high,c,n)
  }
  face(vertices:Corner[], color: Finish) {
    this.builder.face(vertices.map(([a,y,b])=>{
      const [x,z]=this.at([a,b])
      return [x,y,z]
    }),color)
  }
  wall(a: Point,b: Point) {return this.builder.wall(this.at(a),this.at(b))}
  near(w: Wall) {return this.builder.wall(w.a,w.b)}
}

export class Lot {
  readonly core: Layer
  readonly near: Layer
  readonly ground: Layer
  readonly outline: Point[]
  readonly foot: number
  readonly key:Name
  readonly b:Block
  readonly at: (p:Point)=>Point
  constructor(b:Block, building:Building, key:Name) {
    this.key=key
    this.b=b
    const [,x,z,degrees]=sites[key]
    const [u,v]=b.local(x,z)
    const th=degrees*Math.PI/180, c=Math.cos(th),s=Math.sin(th)
    const local=this.at=([dx,dz]: Point):Point=>[u+c*dx-s*dz,v+s*dx+c*dz]
    b.levelAt(u,v)
    this.foot=Math.min(-2.5,b.ground)
    this.core=new Layer(b.core,local)
    this.near=new Layer(b.detail,local)
    this.ground=new Layer(b.pavement,local)
    const n=building.holes[0]??building.p.length/2
    this.outline=Array.from({length:n},(_,i):Point=>{
      const a=building.p[i*2]-x, d=building.p[i*2+1]-z
      return [c*a+s*d,c*d-s*a]
    })
  }
  pad(x0:number,z0:number,x1:number,z1:number,color=0xdfd9d0,tile=2.1,y=.109) {
    const finish=paving(color,tile,tile*.78,.17)
    const step=this.key==='pelotonia'||this.key==='energy'?1.65:3.7
    for(let x=x0;x<x1-.001;x+=step)for(let z=z0;z<z1-.001;z+=step)
      this.ground.cap(rect(x,z,Math.min(x1,x+step),Math.min(z1,z+step)),y,finish)
  }
  plant(x:number,z:number,y:number,width:number,depth:number,h=1.2) {
    const {near:d}=this
    d.box(x,z,x+width,z+depth,y-.05,y+h,w=>panel(0xb3bbc4,Math.ceil(w.length/1.4),2),0xcdd2d4)
    const count=Math.max(1,Math.floor(width/depth))
    const radius=Math.min(width/count,depth)*.34
    for(let i=0;i<count;i++){
      const a=x+(i+.5)*width/count
      d.cap(ring(a,z+.5*depth,radius,10),y+h+.044,0x303945)
      d.cap(ring(a,z+.5*depth,radius*.25,6),y+h+.08,0x939da4)
    }
  }
  bollards(x:number,z:number,dx:number,dz:number,n:number) {
    for(let i=0;i<n;i++){
      const a=x+i*dx,b=z+i*dz
      this.ground.round(a,b,.102,.05,1.01,0x9ca9b0)
      this.ground.round(a,b,.109,.94,1.02,0xebe7d8)
    }
  }
}

export const steel=0x333e49
export const silver=0xc3cbd1
export const snow=0xe7ebe9
export const graphite=0x4b515b

/** The edge follows the footprint clockwise, so the wall runs from right to
 * left as seen from the sidewalk. Offset is measured out from the brick. */
export function entry(lot:Lot, edge:Wall, u:number, text:string, w=5.3, depth=1.86, y=0, out=0, trim=steel){
  const wall=lot.near.near(edge)
  wall.project(u,w+.45,y-.51,y+3.47,out+.14,trim)
  wall.face(u,w,y+.03,y+2.79,out+.174,glass(4,1,0x234258,1.21))
  for(let i=-2;i<=2;i++){
    const t=u+i*w/4
    wall.project(t,.072,y-.11,y+2.8,out+.253,silver,out+.15)
    if(i!==0)continue
    for(const sign of [-1,1])wall.project(t+sign*.182,.044,y+.88,y+1.36,out+.36,0xebede3,out+.21)
  }
  wall.face(u,w,y+2.19,y+2.26,out+.261,silver)
  wall.face(u,w,y+.93,y+.971,out+.264,0xddd9d3)
  if(text)wall.label(text,u,w-.29,y+3.107,.528,out+.194)
  if(depth){
    wall.project(u,w+1.28,y+3.47,y+3.68,out+depth,trim)
    wall.project(u,w+.97,y+3.411,y+3.48,out+depth-.19,glow(0xffedc7,.52),out+depth-.342)
  }
}

export function banded(wall:Wall,bottom:number,top:number,pitch:number,color:number,offset=.062,thick=.081) {
  for(let y=bottom;y<top;y+=pitch)wall.strip(y,Math.min(y+thick,top),offset,color)
}

