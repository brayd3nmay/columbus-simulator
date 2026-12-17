import * as T from 'three'
import type { Lighting } from '../../sky'
import { Builder, light, pool, shadow, surfaces } from '../transit/build'
import type { Rect } from '../transit/signs'
import { parkAtlas,stone,flowers } from './signs'

export type XYZ=[number,number,number]
export type Plan=[number,number]
export const ink=0x273438, metal=0x495959,cream=0xe2d6c0,wood=0xa65d31,brass=0xb68e50
export const motif=6, water=7
export const tau=2*Math.PI
export function palette(lighting?:Lighting){
  const materials:T.Material[]=surfaces(parkAtlas())
  const paving=materials[motif] as T.MeshLambertMaterial
  paving.vertexColors=true
  paving.alphaTest=.43
  const wash=materials[pool] as T.MeshBasicMaterial
  wash.color.setHex(0xffffff)
  wash.vertexColors=true
  wash.opacity=.39
  // The fountains share two ribbons per jet. The motion is a highlight
  // moving down the arc. It doesn't change collision or trigger CPU uploads.
  const jet=new T.ShaderMaterial({
    uniforms:{elapsed:lighting?.elapsed??{value:0},darkness:lighting?.darkness??{value:0}},
    side:T.DoubleSide,transparent:true,depthWrite:false,vertexColors:true,
    vertexShader:`
      varying vec3 tint;
      varying vec2 vUv;
      void main(){
        tint=color;
        vUv=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float elapsed,darkness;
      varying vec3 tint;
      varying vec2 vUv;
      void main(){
        float wave=vUv.x*103.-elapsed*17.6;
        float foam=.5+.25*sin(wave)+.25*sin(wave*1.57+6.3*vUv.y);
        float falloff=clamp(1.-abs(vUv.y*2.-1.),0.,1.);
        vec3 col=mix(tint,vec3(.055,.55,1.2),darkness*.84);
        gl_FragColor=vec4(col*(.96+foam*.56),(.36+foam*.46)*sqrt(falloff));
        #include <colorspace_fragment>
      }`
  })
  jet.forceSinglePass=true
  materials.push(jet)
  return materials
}

export function at(x:number,z:number,a:number,u:number,v:number):Plan {
  return [x+u*Math.cos(a)+v*Math.sin(a),z+v*Math.cos(a)-u*Math.sin(a)]
}

export class Park extends Builder{
  frame(x:number,z:number,angle=0,width=4,depth=4){
    this.align({x,z,angle,width,depth,lit:true})
  }

  jet(a:XYZ,b:XYZ,rise:number,width:number,slices=7){
    const shade=0xa1e4ff
    for(let e=0;e<2;e++){
      const p=(t:number,s:number):XYZ=>{
        const w=width*(1+t*.58)*s*.5
        return [a[0]+(b[0]-a[0])*t+(e?w:0),a[1]+(b[1]-a[1])*t+4*rise*t*(1-t),a[2]+(b[2]-a[2])*t+(e?0:w)]
      }
      for(let j=0;j<slices;j++){
        const f=j/slices,g=(j+1)/slices
        this.panel(p(f,-1),p(g,-1),p(g,1),p(f,1),shade,water,[f,0,g,1])
      }
    }
  }

  beam(a:XYZ,b:XYZ,w:number,color:number,k=0){
    const n=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
    const u=new T.Vector3(0,1,0)
    if(Math.abs(n.y)>.99)u.set(1,0,0)
    u.cross(n).normalize()
    const v=n.clone().cross(u)
    const point=(o:XYZ,i:number):XYZ=>{
      const f=(i===0||i===3?-.5:.5)*w,g=(i<2?-.5:.5)*w
      return [o[0]+u.x*f+v.x*g,o[1]+u.y*f+v.y*g,o[2]+u.z*f+v.z*g]
    }
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      this.panel(point(a,i),point(a,j),point(b,j),point(b,i),color,k)
    }
  }

  drum(x:number,z:number,y:number,h:number,r:number,r2:number,color:number,sides=8,k=0,cap=true){
    const pt=(i:number,r:number,Y:number):XYZ=>[x+r*Math.cos(i*tau/sides),Y,z+r*Math.sin(i*tau/sides)]
    for(let i=0;i<sides;i++){
      this.panel(pt(i,r,y),pt(i+1,r,y),pt(i+1,r2,y+h),pt(i,r2,y+h),color,k)
      if(cap&&r2>0&&i%2===0)this.panel([x,y+h,z],pt(i,r2,y+h),pt(i+1,r2,y+h),pt(i+2,r2,y+h),color,k)
    }
  }

  pave(x:number,z:number,w:number,d:number,color=0xe1dace,texture:Rect=stone,y=.096,tile=7,step=1.95){
    const nx=Math.ceil(w/step),nz=Math.ceil(d/step)
    const p=(i:number,j:number):XYZ=>[x+w*(i/nx-.5),y,z+d*(j/nz-.5)]
    const [l,t,r,b]=texture
    const tx=Math.max(1,Math.round(tile/(w/nx))),tz=Math.max(1,Math.round(tile/(d/nz)))
    const u=(i:number)=>l+(r-l)*i/tx,v=(i:number)=>t+(b-t)*i/tz
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
      this.panel(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),color,motif,[u(i%tx),v(j%tz),u(i%tx+1),v(j%tz+1)],true)
    }
  }

  blooms(x:number,z:number,width:number,height:number,i:number,base=.28){
    const rect=flowers(i%4)
    for(let n=0;n<2;n++){
      const a=n*1.571+x*3.456+z*2.271,u=Math.cos(a)*width*.5,v=Math.sin(a)*width*.5
      const h=base+height
      this.panel([x-u,base,z-v],[x+u,base,z+v],[x+u,h,z+v],[x-u,h,z-v],0xffffff,motif,rect,true)
    }
    const r=width*.47,h=base+height*.47
    this.panel([x-r,h,z-r],[x+r,h,z-r],[x+r,h,z+r],[x-r,h,z+r],0xb9cc90,motif,rect,true)
  }

  wash(x:number,z:number,w:number,d:number,night=true){
    this.floor(x,night?.137:.127,z,w,d,night?0xffbd77:0xffffff,night?pool:shadow)
  }

  bench(x:number,z:number,w=2.1,color=wood,y=.53){
    const frame=0x30393e
    for(const s of [-1,1]){
      const u=x+s*(w/2-.24)
      this.box(u,y/2-.03,z,.085,y+.07,.33,frame)
      this.box(u,y+.19,z-.206,.062,.52,.074,frame)
    }
    for(let i=0;i<3;i++)this.box(x,y,z+(i-1)*.162,w,.07,.145,color)
    for(let i=0;i<2;i++)this.box(x,y+.246+i*.154,z-.152,w,.136,.041,color)
  }

  lamp(x:number,z:number,h=4.38){
    this.drum(x,z,-.17,.47,.187,.142,ink,6,0,false)
    this.drum(x,z,.3,h-.48,.091,.059,metal,6,0,false)
    this.drum(x,z,h-.18,.185,.108,.276,ink,6,0,false)
    this.drum(x,z,h,.477,.236,.298,0xffecc8,6,light,false)
    this.drum(x,z,h+.47,.24,.352,.055,ink,6)
    this.wash(x,z,5.9,5.9)
  }

  picnic(x:number,z:number,length:number,col=wood){
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        const a=x+(length*.5-.37)*s
        this.beam([a,.015,z+t*.45],[a,.825,z+t*.19],.093,metal)
        this.box(a,.474,z+.464*t,.098,.086,.806,metal)
      }
      this.box(x,.54,z+.731*s,length,.082,.318,col)
    }
    for(let i=0;i<3;i++)this.box(x,.863,z+.25*(i-1),length,.083,.239,col)
  }
}
