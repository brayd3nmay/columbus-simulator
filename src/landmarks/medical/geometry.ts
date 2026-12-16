import * as T from 'three'
import type { Building } from '../../data'
import { elevation } from '../../elevation'
import { buildings, type Site } from './sites'
import type { Finish } from './surfaces'

export type Point = [x: number, z: number]
type Vertex = [x: number, y: number, z: number]
type Styles = { mass: T.Material, signs: Lettering }

export const roof = 0xbdbcb5
export const stone = 0xeee4d4
export const aluminum = 0xd2d9dc
export const shadow = 0x333b48
export const red = 0xb0644b

export function rect(x0: number, z0: number, x1: number, z1: number): Point[] {
  return [[x0,z0],[x1,z0],[x1,z1],[x0,z1]]
}

export function ring(x: number, z: number, radius: number, segments = 16): Point[] {
  return Array.from({length: segments}, (_,i) => {
    const angle = 2*Math.PI*i/segments
    return [x+Math.cos(angle)*radius,z+Math.sin(angle)*radius]
  })
}

function area(points: Point[]) {
  return points.reduce((sum,a,i) => {
    const b = points[(i+1)%points.length]
    return sum+a[0]*b[1]-a[1]*b[0]
  },0)
}

// One small, shared sign atlas. All text is drawn locally at startup.
export class Lettering {
  private ctx?: CanvasRenderingContext2D
  private cache = new Map<string, number>()
  readonly material: T.MeshBasicMaterial

  constructor() {
    let map: T.CanvasTexture | null = null
    if (typeof document !== 'undefined') {
      const canvas=document.createElement('canvas')
      canvas.width=1024
      canvas.height=2048
      this.ctx=canvas.getContext('2d') ?? undefined
      map=new T.CanvasTexture(canvas)
      map.colorSpace=T.SRGBColorSpace
      map.anisotropy=4
    }
    this.material=new T.MeshBasicMaterial({map, transparent:true, depthWrite:false})
  }
  row(label: string, color: string, background: string) {
    const key=label+color+background
    const saved=this.cache.get(key)
    if (saved !== undefined) return saved
    const index=this.cache.size
    const ctx=this.ctx
    if (ctx) {
      ctx.save()
      ctx.translate(512,index*64+32)
      if (background) {
        ctx.fillStyle=background
        ctx.fillRect(-512,-32,1024,64)
      }
      ctx.textAlign='center'
      ctx.textBaseline='middle'
      ctx.fillStyle=color
      ctx.font=label.startsWith('THE OHIO')?'bold 53px Georgia, serif':'600 54px Arial, sans-serif'
      ctx.scale((background?955:1012)/ctx.measureText(label).width,1)
      ctx.fillText(label,0,2)
      ctx.restore()
    }
    this.cache.set(key,index)
    return index
  }
}

class Signs {
  private positions: number[]=[]
  private uv: number[]=[]
  private indices: number[]=[]
  private lettering: Lettering

  constructor(lettering: Lettering) { this.lettering=lettering }

  add(vertices: Vertex[], label: string, bottom: number, color: string, background: string) {
    const index=this.lettering.row(label,color,background)
    const i=this.positions.length/3
    for(const [x,y,z] of vertices)this.positions.push(x,y+bottom,z)
    const t=1-index/32, b=t-1/32
    this.uv.push(1,b, 1,t, 0,t, 0,b)
    this.indices.push(i,i+1,i+2, i,i+2,i+3)
  }
  mesh() {
    if(!this.indices.length)return null
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.positions,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    g.setIndex(this.indices)
    return new T.Mesh(g,this.lettering.material)
  }
}

// The outline runs clockwise in the map's east/south plane. Positive offsets
// from the wall project outward, u is distance along its edge in metres.
export class Wall {
  readonly length: number
  readonly a: Point
  readonly b: Point
  readonly layer: MeshBuilder
  readonly dx: number
  readonly dz: number

  constructor(layer: MeshBuilder, a: Point, b: Point) {
    this.layer=layer
    this.a=a
    this.b=b
    this.length=Math.hypot(b[0]-a[0],b[1]-a[1])
    this.dx=(b[0]-a[0])/this.length
    this.dz=(b[1]-a[1])/this.length
  }

  at(u: number, offset = 0): Point {
    return [this.a[0]+u*this.dx+offset*this.dz,this.a[1]+u*this.dz-offset*this.dx]
  }
  vertex(u: number, y: number, offset: number): Vertex {
    const [x,z]=this.at(u,offset)
    return [x,y,z]
  }
  quad(u: number, w: number, y0: number, y1: number, offset: number): Vertex[] {
    return [this.vertex(u-w/2,y0,offset),this.vertex(u-w/2,y1,offset),
      this.vertex(u+w/2,y1,offset),this.vertex(u+w/2,y0,offset)]
  }
  face(u: number, w: number, y0: number, y1: number, offset: number, finish: Finish) {
    this.layer.face(this.quad(u,w,y0,y1,offset),finish)
  }
  strip(y0: number, y1: number, offset: number, finish: Finish) {
    this.face(this.length/2,this.length,y0,y1,offset,finish)
  }
  project(u: number, w: number, y0: number, y1: number, front: number, finish: Finish, back = -.045) {
    const l=u-w/2, r=u+w/2
    return this.layer.prism([this.at(l,front),this.at(r,front),this.at(r,back),this.at(l,back)],y0,y1,finish)
  }
  label(text: string, u: number, w: number, y: number, h: number, offset: number,
        color = '#fffcf6', background = '') {
    this.layer.signs.add(this.quad(u,w,y-h/2,y+h/2,offset),text,this.layer.level,color,background)
  }
}

type FinishFn = (wall: Wall, index: number) => Finish
const palette=new Map<number,T.Color>()

export class MeshBuilder {
  level=0
  readonly signs: Signs
  private positions: number[]=[]
  private colors: number[]=[]
  private uv: number[]=[]
  private styles: number[]=[]
  private indices: number[]=[]

  constructor(signs: Signs) { this.signs=signs }

  face(vertices: Vertex[], finish: Finish, triangles?: number[]) {
    const start=this.positions.length/3
    const pattern=typeof finish==='number'?undefined:finish
    const tint=typeof finish==='number'?finish:finish.tint
    let color=palette.get(tint)
    if(!color){ color=new T.Color(tint); palette.set(tint,color) }
    const seedX=(start*19)%97, seedY=(start*7)%101
    for(let i=0;i<vertices.length;i++){
      const [x,y,z]=vertices[i]
      this.positions.push(x,y+this.level,z)
      this.colors.push(color.r,color.g,color.b)
      this.uv.push(seedX+(pattern && i>=2 ? pattern.across : 0),seedY+(pattern && (i===1||i===2) ? pattern.courses : 0))
      this.styles.push(pattern?.kind??0, pattern?.width??0, pattern?.height??0, pattern?.night??0)
      if(!triangles && i>=2)this.indices.push(start,start+i-1,start+i)
    }
    if(triangles)for(const i of triangles)this.indices.push(start+i)
  }

  wall(a: Point,b: Point) { return new Wall(this,a,b) }

  // An irregular footprint is capped by ear clipping. For a map polygon, the
  // roof triangles face up after reversing the east/south winding.
  cap(points: Point[], y: number, color: Finish, top = true) {
    const path=top ? points.slice().reverse() : points
    const vertices=path.map(([x,z]): Vertex=>[x,y,z])
    if(points.length===4 || points.length===3){
      this.face(vertices,color)
    }else{
      const triangles=T.ShapeUtils.triangulateShape(path.map(([x,z])=>new T.Vector2(x,z)),[]).flat()
      if(top) triangles.reverse()
      this.face(vertices,color,triangles)
    }
  }

  prism(points: Point[], y0: number, y1: number, finish: Finish | FinishFn, lid?: number) {
    const path=area(points)<0 ? points.slice().reverse() : points
    const sides=path.map((a,i)=>{
      const wall=this.wall(a,path[(i+1)%path.length])
      const surface=typeof finish==='function'?finish(wall,i):finish
      wall.strip(y0,y1,0,surface)
      return wall
    })
    this.cap(path,y1,lid??(typeof finish==='number'?finish:roof))
    if(y0>0)this.cap(path,y0,typeof finish==='number'?finish:0x8c8883,false)
    return sides
  }
  box(x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, finish: Finish | FinishFn, lid?: number) {
    return this.prism(rect(x0,z0,x1,z1),y0,y1,finish,lid)
  }
  drum(x: number, z: number, radius: number, y0: number, y1: number, color: number, count = 12) {
    return this.prism(ring(x,z,radius,count),y0,y1,color)
  }

  get empty() { return !this.indices.length }

  mesh(material: T.Material) {
    const g=new T.BufferGeometry()
    g.setIndex(this.indices)
    g.setAttribute('position',new T.Float32BufferAttribute(this.positions,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.colors,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    g.setAttribute('surface',new T.Float32BufferAttribute(this.styles,4))
    g.computeVertexNormals()
    return new T.Mesh(g,material)
  }
}

// Each group shares a rigid terrain anchor. A building's datum can be moved
// to the elevation at its entrance without shearing floor slabs on the slope.
export class Block {
  readonly core: MeshBuilder
  readonly detail: MeshBuilder
  readonly pavement: MeshBuilder
  private signs: Signs
  private group: T.Group
  private sites: Map<string,Building>
  private material: T.Material
  private anchor: number
  private c: number
  private s: number

  constructor(parent: T.Group, sites: Map<string,Building>, styles: Styles,
              name: string, x: number,z: number,degrees: number) {
    this.sites=sites
    this.group=new T.Group()
    this.group.position.set(x,0,z)
    this.group.rotation.y=-degrees*Math.PI/180
    this.group.name=name
    this.group.userData.elevationAnchor=[x,z]
    this.anchor=elevation(x,z)
    this.c=Math.cos(-this.group.rotation.y)
    this.s=Math.sin(-this.group.rotation.y)
    this.signs=new Signs(styles.signs)
    this.material=styles.mass
    this.core=new MeshBuilder(this.signs)
    this.detail=new MeshBuilder(this.signs)
    this.pavement=new MeshBuilder(this.signs)
    parent.add(this.group)
  }

  local(x: number,z: number): Point {
    const dx=x-this.group.position.x, dz=z-this.group.position.z
    return [dx*this.c+dz*this.s,dz*this.c-dx*this.s]
  }
  grade(x: number,z: number) {
    return elevation(this.group.position.x+x*this.c-z*this.s,this.group.position.z+z*this.c+x*this.s)-this.anchor
  }
  levelAt(x: number,z: number) {
    this.core.level=this.detail.level=this.grade(x,z)
  }
  get ground() { return Math.min(-2,-this.core.level-1.2) }
  outline(name: Site): Point[] {
    const b=this.sites.get(buildings[name])
    if(!b)return []
    const n=b.holes[0]??b.p.length/2
    const points=Array.from({length:n},(_,i)=>this.local(b.p[2*i],b.p[2*i+1]))
    return area(points)<0 ? points.reverse() : points
  }

  finish(range: number) {
    const mass=this.core.mesh(this.material)
    const detail=this.detail.mesh(this.material)
    mass.name=this.group.name+' · skyline'
    detail.name=this.group.name+' · street detail'
    const lod=new T.LOD()
    lod.addLevel(detail,0)
    lod.addLevel(new T.Group(),range,.09)
    this.group.add(mass,lod)
    const signs=this.signs.mesh()
    if(signs)this.group.add(signs)
    if(!this.pavement.empty){
      // Leave the plaza outside the rigid building anchor. placeModels()
      // then conforms every paving joint and planting bed to local terrain.
      const surface=new T.LOD()
      surface.position.copy(this.group.position)
      surface.rotation.copy(this.group.rotation)
      surface.addLevel(this.pavement.mesh(this.material),0)
      surface.addLevel(new T.Group(),range+60,.08)
      this.group.parent!.add(surface)
    }
  }
}
