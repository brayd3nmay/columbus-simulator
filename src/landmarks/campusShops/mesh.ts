import * as T from 'three'
import type { Venue } from '../../data'
import { elevation } from '../../elevation'

type Point = [number,number,number]
type Paint = (c:CanvasRenderingContext2D,w:number,h:number)=>void
export type Patch = {x:number,y:number,w:number,h:number,parallax?:number}
export type Finish = Patch | number

// Signs and the small material samples share a single page and one shader.
// A skyline in 16 px columns packs the variable-width lettering without
// resampling. Leave room around the artwork for filtered edges.
const size=2048
export class Atlas {
  private canvas=document.createElement('canvas')
  private levels=Array<number>(size/16).fill(0)
  constructor() {
    this.canvas.width=this.canvas.height=size
    const c=this.canvas.getContext('2d')!
    c.fillStyle='white'
    c.fillRect(0,0,32,32)
    this.levels.fill(32,0,2)
  }
  art(w:number,h:number,draw:Paint):Patch {
    const cols=Math.ceil((w+8)/16)
    let row=Infinity,start=0
    for(let i=0;i+cols<=this.levels.length;i++){
      const y=Math.max(...this.levels.slice(i,i+cols))
      if(y<row){row=y;start=i}
    }
    if(row+h+8>size)throw Error('Campus storefront texture page is full')
    this.levels.fill(row+h+8,start,start+cols)
    const x=start*16+4,y=row+4
    const c=this.canvas.getContext('2d')!
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    draw(c,w,h)
    c.restore()
    return {x:x+1,y:y+1,w:w-2,h:h-2}
  }
  material(){
    const map=new T.CanvasTexture(this.canvas)
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=4
    const m=new T.MeshLambertMaterial({
      map,vertexColors:true,side:T.DoubleSide,emissive:0xffffff,alphaTest:.36,
    })
    m.userData.night=true
    // The world's daylight controller sets emissiveIntensity. Signage, bulbs
    // and window interiors have individual intensities within the same draw.
    m.onBeforeCompile=shader=>{
      shader.vertexShader='attribute vec2 glow; varying float lamp;\n'+shader.vertexShader.replace(
        '#include <project_vertex>',`#include <project_vertex>
        lamp = glow.x;
        vMapUv.x += dot(normalize(mvPosition.xyz),modelViewMatrix[0].xyz)*glow.y;`
      )
      shader.fragmentShader='varying float lamp;\n'+shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',`totalEmissiveRadiance *= abs(lamp)*diffuseColor.rgb;
        if(lamp < 0.){
          float glint = 1.-abs(dot(normal,normalize(vViewPosition)));
          totalEmissiveRadiance += vec3(.105,.152,.185)*(.1+1.85*glint*glint)*(1.-emissive.r*.80);
        }`
      )
    }
    return m
  }
}

const white={x:16,y:16,w:0,h:0}

export class Front {
  private pos:number[]=[]
  private color:number[]=[]
  private light:number[]=[]
  private uv:number[]=[]
  private ids:number[]=[]
  private tint=new T.Color()

  // X runs right along the wall as viewed from the street, Z faces the player.
  // All offsets are metres relative to the same door used for walk-in triggers.
  quad(a:Point,b:Point,c:Point,d:Point,paint:Finish,glow=0) {
    const first=this.pos.length/3
    const {x,y,w,h}=typeof paint==='number'?white:paint
    const {r,g,b:blue}=this.tint.setHex(typeof paint==='number'?paint:0xffffff)
    for(const p of [a,b,c,d]){
      this.pos.push(...p)
      const shade=.65+.35*Math.min(1,p[1]/1.22)
      this.color.push(r*shade,g*shade,blue*shade)
      this.light.push(glow,typeof paint==='number'?0:paint.parallax??0)
    }
    const u=x/size,v=1-(y+h)/size,rU=(x+w)/size,tV=1-y/size
    this.uv.push(u,v,rU,v,rU,tV,u,tV)
    this.ids.push(first,first+1,first+2,first,first+2,first+3)
  }

  face(l:number,r:number,b:number,t:number,z:number,paint:Finish,glow=0){
    this.quad([l,b,z],[r,b,z],[r,t,z],[l,t,z],paint,glow)
  }

  box(l:number,r:number,b:number,t:number,z:number,paint:number,back=.01,glow=0){
    this.face(l,r,b,t,z,paint,glow)
    if(back>.02)this.face(l,r,b,t,back,paint,glow)
    for(const x of [l,r])this.quad([x,b,back],[x,b,z],[x,t,z],[x,t,back],paint,glow)
    for(const y of [b,t])this.quad([l,y,back],[r,y,back],[r,y,z],[l,y,z],paint,glow)
  }

  tile(l:number,r:number,b:number,t:number,z:number,patch:Patch,w:number,h:number){
    for(let y=b;y<t-.001;y+=h)for(let x=l;x<r-.001;x+=w){
      const ph=patch.h*Math.min(1,(t-y)/h)
      this.face(x,Math.min(x+w,r),y,Math.min(y+h,t),z,{
        x:patch.x,y:patch.y+patch.h-ph,w:patch.w*Math.min(1,(r-x)/w),h:ph,
      })
    }
  }

  // Projecting signs have right-reading faces from both directions.
  blade(x:number,b:number,t:number,near:number,far:number,half:number,paint:Finish,glow=0){
    for(const s of [-1,1]){
      const u=x+half*s,a=s>0?far:near,d=s>0?near:far
      this.quad([u,b,a],[u,b,d],[u,t,d],[u,t,a],paint,glow)
    }
  }

  mesh(venue:Venue,material:T.Material){
    const [x,z,nx,nz]=venue.front!
    // Keep lettering level, extending only the bottom of the plinth into
    // the pavement on the downhill end of a sloping block.
    const base=elevation(x,z)
    for(let i=0;i<this.pos.length;i+=3){
      if(this.pos[i+1]>.03)continue
      const u=this.pos[i],v=this.pos[i+2]
      const ground=elevation(x+nz*u+nx*v,z-nx*u+nz*v)
      this.pos[i+1]+=Math.min(0,ground-base)-.066
    }
    const geo=new T.BufferGeometry()
    geo.setIndex(this.ids)
    geo.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(this.color,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    geo.setAttribute('glow',new T.Float32BufferAttribute(this.light,2))
    geo.computeVertexNormals()
    const m=new T.Mesh(geo,material)
    m.rotation.y=Math.atan2(nx,nz)
    m.position.set(x,0,z)
    m.userData.elevationAnchor=[x,z]
    m.name=venue.name
    return m
  }
}
