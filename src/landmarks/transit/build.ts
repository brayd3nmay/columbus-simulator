import * as T from 'three'
import { elevation } from '../../elevation'
import type { Site } from './sites'
import { lettering, type Rect } from './signs'

type Point=[number,number,number]
type Batch={p:number[],colors:number[],uv:number[],offset:number[],index:number[]}
export const glass=1,light=2,print=3,pool=4,shadow=5
const unlit=6
const unit:Rect=[0,0,1,1]
const white=0xffffff

export function surfaces(atlas=lettering()) {
  const paint=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
  const clear=new T.MeshPhongMaterial({
    side:T.DoubleSide,vertexColors:true,transparent:true,depthWrite:false,
    opacity:.235,specular:0x779baa,shininess:70,
  })
  clear.forceSinglePass=true
  const lit=new T.MeshLambertMaterial({
    side:T.DoubleSide,vertexColors:true,emissive:0xffe9c3,emissiveIntensity:2.3,
  })
  const signs=new T.MeshLambertMaterial({
    side:T.DoubleSide,map:atlas,emissiveMap:atlas,emissive:0xfff9df,emissiveIntensity:.62,
  })
  lit.userData.night=signs.userData.night=true
  const bytes=new Uint8Array(32*32*4).fill(255)
  for(let i=0;i<1024;i++){
    const d=Math.hypot(i%32-15.5,Math.floor(i/32)-15.5)/16
    bytes[i*4+3]=255*Math.max(0,1-d*d)**2
  }
  const fade=new T.DataTexture(bytes,32,32)
  fade.magFilter=T.LinearFilter
  fade.needsUpdate=true
  const ground=new T.MeshBasicMaterial({
    map:fade,transparent:true,depthWrite:false,side:T.DoubleSide,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
  })
  ground.forceSinglePass=true
  ground.color.setHex(0x0b1720)
  ground.opacity=.32
  const warm=ground.clone()
  warm.color.setHex(0xffad67)
  warm.blending=T.AdditiveBlending
  warm.opacity=.27
  return [paint,clear,lit,signs,warm,ground,new T.MeshLambertMaterial({side:T.DoubleSide,map:atlas})]
}

// One set of indexed batches per cluster of nearby stops. Normal site
// placement adds terrain height after the walking barriers have been cut.
export class Builder {
  private layers:Batch[]=[]
  private rgb=new T.Color()
  private x=0
  private z=0
  private cos=1
  private sin=0
  private base=0
  private rise=0
  private cross=0
  private signLayer=print

  align(s:Pick<Site,'x'|'z'|'angle'|'width'|'depth'|'lit'>){
    this.x=s.x
    this.z=s.z
    this.signLayer=s.lit?print:unlit
    const c=this.cos=Math.cos(s.angle),n=this.sin=Math.sin(s.angle)
    const grade=(u:number,v:number)=>elevation(s.x+c*u+n*v,s.z+c*v-n*u)
    this.base=grade(0,0)
    this.rise=(grade(s.width/2,0)-grade(-s.width/2,0))/s.width
    this.cross=(grade(0,s.depth/2)-grade(0,-s.depth/2))/s.depth
  }

  panel(a:Point,b:Point,c:Point,d:Point,color:number,k=0,uv:Rect=unit,drape=false) {
    const batch=this.layers[k]??={p:[],colors:[],uv:[],offset:[],index:[]}
    const i=batch.p.length/3
    const rgb=this.rgb.setHex(color)
    for(const [u,y,v] of [a,b,c,d]){
      const x=this.x+u*this.cos+v*this.sin,z=this.z+v*this.cos-u*this.sin
      batch.p.push(x,y,z)
      batch.colors.push(rgb.r,rgb.g,rgb.b)
      batch.offset.push(drape?0:this.base+u*this.rise+v*this.cross-elevation(x,z))
    }
    const [l,t,r,h]=uv
    batch.uv.push(l,t,r,t,r,h,l,h)
    batch.index.push(i,i+1,i+2,i,i+2,i+3)
  }
  box(x:number,y:number,z:number,w:number,h:number,d:number,color:number,k=0){
    const a=x-w/2,b=x+w/2,p=y-h/2,q=y+h/2,f=z-d/2,r=z+d/2
    for(const X of [a,b])this.panel([X,p,f],[X,p,r],[X,q,r],[X,q,f],color,k)
    for(const Y of [p,q])this.panel([a,Y,f],[b,Y,f],[b,Y,r],[a,Y,r],color,k)
    for(const Z of [f,r])this.panel([a,p,Z],[b,p,Z],[b,q,Z],[a,q,Z],color,k)
  }
  sign(x:number,y:number,z:number,w:number,h:number,rect:Rect,turn=0){
    const u=w*.5*Math.cos(turn),v=-w*.5*Math.sin(turn)
    this.panel([x-u,y-h/2,z-v],[x+u,y-h/2,z+v],[x+u,y+h/2,z+v],[x-u,y+h/2,z-v],white,this.signLayer,rect)
  }
  floor(x:number,y:number,z:number,w:number,d:number,color:number,k=0) {
    const nx=Math.ceil(w/1.8),nz=Math.ceil(d/1.8)
    const point=(i:number,j:number):Point=>[x+w*(i/nx-.5),y,z+d*(j/nz-.5)]
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
      this.panel(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),color,k,
        [i/nx,j/nz,(i+1)/nx,(j+1)/nz],true)
    }
  }
  finish(materials:T.Material[],cx:number,cz:number,radius:number) {
    const lod=new T.LOD(),near=new T.Group()
    this.layers.forEach(({p,colors,uv,offset,index},k)=>{
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      geo.setAttribute('groundOffset',new T.Float32BufferAttribute(offset,1))
      if(k>=print)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      geo.setIndex(index)
      if(k!==pool&&k!==shadow)geo.computeVertexNormals()
      const mesh=new T.Mesh(geo,materials[k])
      mesh.castShadow=k===0
      mesh.receiveShadow=k===0
      if(k===pool)mesh.userData.night=true
      if(k===pool||k===shadow)mesh.renderOrder=k===pool?-2:-3
      near.add(mesh)
    })
    lod.position.set(cx,0,cz)
    near.position.set(-cx,0,-cz)
    lod.addLevel(near,0)
    lod.addLevel(new T.Group(),radius+460,.08)
    return lod
  }
}
