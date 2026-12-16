import * as T from 'three'
import { personGeometry, cameraFade } from './model'
import { elevation } from '../elevation'

export const V=T.Vector3, M=T.Matrix4
export type Vec=T.Vector3
export type Matrix=T.Matrix4
export const frame=(x:number,y:number,z:number,yaw=0,pitch=0,roll=0)=>
  new M().makeRotationFromEuler(new T.Euler(pitch,yaw,roll,'YXZ')).setPosition(x,y,z)
export const move=(x:number,y:number,z:number)=>new M().makeTranslation(x,y,z)
const down=new V(0,-1,0)
export function link(a:Vec,b:Vec,span=1){
  const dir=b.clone().sub(a)
  const scale=dir.length()/span
  return new M().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(down,dir.normalize()))
    .scale(new V(1,scale,1)).setPosition(a)
}

// Bake poses and props into a single mesh. Only animated joints need a per-frame transform.
type Animation=(t:number,m:Matrix)=>void
export class Motion {
  readonly transforms=[new M()]
  readonly animations:Animation[]=[()=>{}]
  rows=new Float32Array(0)
  // Affine transforms need three rows. Packing them leaves enough vertex uniforms
  // for the lights and camera on WebGL 2 implementations with 256 vectors.
  pack(i:number){
    const e=this.transforms[i].elements
    for(let j=0;j<3;j++)for(let c=0;c<4;c++)this.rows[i*12+j*4+c]=e[c*4+j]
  }
  step(i:number,t:number){
    this.animations[i](t,this.transforms[i])
    this.pack(i)
  }
  add(update:Animation){
    this.animations.push(update)
    return this.transforms.push(new M())-1
  }
  pivot(space:Matrix,angles:(time:number,rotation:T.Euler)=>void,parent=0){
    const inverse=space.clone().invert(),rotation=new T.Euler()
    return this.add((t,m)=>{
      angles(t,rotation)
      m.makeRotationFromEuler(rotation).premultiply(space).multiply(inverse)
      if(parent)m.premultiply(this.transforms[parent])
    })
  }
}

const box=new T.BoxGeometry(), ball=[new T.SphereGeometry(1,9,6),new T.SphereGeometry(1,5,3)]
const drum=[new T.CylinderGeometry(1,1,1,10),new T.CylinderGeometry(1,1,1,5)]
const person=[personGeometry(0),personGeometry(1)]
export class LawnGeometry {
  readonly position:number[]=[]
  readonly color:number[]=[]
  readonly bone:number[]=[]
  readonly indices:number[]=[]
  readonly contact:number[]=[]
  readonly shade:number[]=[]
  readonly shadows:number[]=[]
  near=true
  private readonly point=new V()
  private readonly rgb=new T.Color()

  private paint(source:T.BufferGeometry,matrix:Matrix,color:number,bone:number){
    const base=this.position.length/3,attr=source.attributes.position
    const {r,g,b}=this.rgb.setHex(color)
    for(let i=0;i<attr.count;i++){
      const p=this.point.fromBufferAttribute(attr,i).applyMatrix4(matrix)
      this.position.push(p.x,p.y,p.z)
      this.color.push(r,g,b)
      this.bone.push(bone)
    }
    for(const i of source.index!.array)this.indices.push(i+base)
  }
  box(space:Matrix,color:number,x:number,y:number,z:number,w:number,h:number,d:number,bone=0){
    this.paint(box,move(x,y,z).scale(new V(w,h,d)).premultiply(space),color,bone)
  }
  ball(space:Matrix,color:number,x:number,y:number,z:number,w:number,h:number,d:number,bone=0){
    this.paint(ball[this.near?0:1],move(x,y,z).scale(new V(w,h,d)).premultiply(space),color,bone)
  }
  drum(space:Matrix,color:number,x:number,y:number,z:number,r:number,h:number,bone=0){
    this.paint(drum[this.near?0:1],move(x,y,z).scale(new V(r,h,r)).premultiply(space),color,bone)
  }
  rod(space:Matrix,color:number,a:Vec,b:Vec,radius:number,bone=0){
    this.drum(link(a,b).premultiply(space),color,0,-.5,0,radius,1,bone)
  }
  shadow(space:Matrix,x:number,z:number,width:number,depth:number,opacity=.55){
    const base=this.contact.length/3
    for(const [s,t] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
      const p=this.point.set(x+s*width*.5,0,z+t*depth*.5).applyMatrix4(space)
      p.y=elevation(p.x,p.z)+.038
      this.contact.push(p.x,p.y,p.z)
      this.shade.push(s,t,opacity)
    }
    this.shadows.push(base,base+1,base+2,base,base+2,base+3)
  }

  student(palette:number[],joints:Record<number,Matrix>,motion:Record<number,number>,long:number,style:number){
    const source=person[this.near?0:1]
    const {position,joint}=source.attributes
    const map=new Int32Array(position.count)
    const colors=palette.map(c=>new T.Color(c))
    const cap=style%5===0, striped=style%4===0, short=style%4===1
    const zipped=style%3!==2
    for(let i=0;i<position.count;i++){
      const p=this.point.fromBufferAttribute(position,i)
      const part=joint.getX(i)
      const id=part===0&&p.y>1.5?7:Math.abs(part)===10?4*Math.sign(part):part
      if(id===7||id===9){p.x*=1.08;p.z*=1.05}
      if(part===7&&long){
        const drop=long*T.MathUtils.clamp((1.66-p.y)*11,0,1)
        p.x*=1+drop*1.4
        p.y-=drop
        p.z-=drop*.39
      }
      const sleeve=Math.abs(id)===5&&short
      if(sleeve&&p.y>.824){
        const x=.212*Math.sign(id)
        p.x=x+(p.x-x)*.77
        p.z*=.77
      }
      const hidden=id===8||id===9&&!cap||Math.abs(part)===10&&!striped
      if(hidden){map[i]=-1;continue}
      map[i]=this.position.length/3
      p.applyMatrix4(joints[id])
      this.position.push(p.x,p.y,p.z)
      this.bone.push(motion[id]??0)
      const dye=joint.getY(i)
      const c=colors[sleeve?0:!zipped&&dye===8&&id!==9?2:dye]
      this.color.push(c.r,c.g,c.b)
    }
    for(const i of source.index!.array)if(map[i]>=0)this.indices.push(map[i])
  }

  build(motion:Motion){
    motion.rows=new Float32Array(12*motion.transforms.length)
    motion.pack(0)
    const surface=new T.BufferGeometry()
    const material=new T.MeshLambertMaterial({vertexColors:true,emissive:0x0b0806})
    material.onBeforeCompile=shader=>{
      shader.uniforms.moves={value:motion.rows}
      shader.vertexShader=`
        uniform vec4 moves[${3*motion.transforms.length}];
        attribute float bone;
        varying float coverage;
      `+shader.vertexShader
        .replace('#include <beginnormal_vertex>',`
          #include <beginnormal_vertex>
          int k=int(bone)*3;
          mat4 transform=transpose(mat4(moves[k],moves[k+1],moves[k+2],vec4(0.,0.,0.,1.)));
          objectNormal=mat3(transform)*objectNormal;
        `)
        .replace('#include <begin_vertex>', 'vec3 transformed=(transform*vec4(position,1.)).xyz;')
        .replace('#include <project_vertex>',`
          #include <project_vertex>
          coverage=smoothstep(.21,.49,length(mvPosition.xyz));
        `)
      shader.fragmentShader=cameraFade(shader.fragmentShader)
    }
    material.customProgramCacheKey=()=>`lawn-${motion.transforms.length}`
    surface.setAttribute('position',new T.Float32BufferAttribute(this.position,3))
    surface.setAttribute('color',new T.Float32BufferAttribute(this.color,3))
    surface.setAttribute('bone',new T.Uint8BufferAttribute(this.bone,1))
    surface.setIndex(this.indices)
    surface.computeVertexNormals()
    const shadows=new T.BufferGeometry()
    shadows.setAttribute('position',new T.Float32BufferAttribute(this.contact,3))
    shadows.setAttribute('shade',new T.Float32BufferAttribute(this.shade,3))
    shadows.setIndex(this.shadows)
    const shadowMat=new T.ShaderMaterial({
      transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
      vertexShader:`
        attribute vec3 shade;
        varying vec3 gradient;
        void main(){
          gradient=shade;
          gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec3 gradient;
        void main(){
          float a=(1.-smoothstep(.09,1.,length(gradient.xy)))*gradient.z;
          gl_FragColor=vec4(.009,.007,.013,a);
        }`,
    })
    const group=new T.Group()
    group.name='The Oval lawn'
    const mesh=new T.Mesh(surface,material),shadowMesh=new T.Mesh(shadows,shadowMat)
    mesh.frustumCulled=shadowMesh.frustumCulled=false
    group.add(mesh,shadowMesh)
    return {group,surface,shadows}
  }
}
