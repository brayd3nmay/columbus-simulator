import * as T from 'three'
import { Panels } from '../union/panels'
import { paint, bloom } from '../union/surfaces'
import { Market } from './model'
import { random } from '../../data'

export const loft=4.64
export const iron=0x30373a
export const cream=0xfff4cf
export const oak=0xd99e62
export const walnut=0x775036
export const red=0xbf2031
const stepsStart=18.6, stepsEnd=30.6
const wall=13.68
type Block=[number,number,number,number]

function shade() {
  const material=new T.MeshLambertMaterial()
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 p=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
      vec3 n=(vec4(normal,0.)*viewMatrix).xyz;
      float x=abs(p.x),z=abs(p.z);
      float edge=smoothstep(6.8,10.5,x);
      float sky=(1.-smoothstep(3.,8.5,x))*smoothstep(2.5,10.5,p.y);
      float wall=smoothstep(11.,14.3,x);
      float shelf=1.-smoothstep(0.,1.,min(abs(x-9.66),abs(x-4.85)));
      float floorLevel=mix(0.,4.64,step(4.62,p.y));
      float height=p.y-floorLevel;
      float foot=(1.-smoothstep(.0,.41,height))*(1.-max(0.,n.y));
      vec2 brick=vec2((abs(n.x)>.5?p.z:p.x)*3.63,p.y*11.4);
      brick.x+=.5*mod(floor(brick.y),2.);
      vec2 grout=smoothstep(vec2(.395,.43),vec2(.5),abs(fract(brick)-.5));
      float fired=fract(52.982*fract(dot(floor(brick),vec2(.06711,.005837))));
      float brickWall=max(step(13.998,x),step(38.53,z));
      brickWall*=1.-smoothstep(.22,.86,length(fwidth(brick)));
      outgoingLight*=1.+brickWall*((fired-.5)*.33+max(grout.x,grout.y)*.37);
      vec2 board=vec2(z*2.9,x*1.62);
      float seam=1.-smoothstep(.0,.02,abs(fract(board.x)-.5));
      float woodgrain=sin(board.x*37.+sin(board.y*3.7));
      float wood=step(4.63,p.y)*(1.-step(4.65,p.y))*max(0.,n.y);
      outgoingLight*=1.-wood*(.24*seam+.054*woodgrain)*(1.-smoothstep(.017,.11,fwidth(board.x)));
      float back=1.-smoothstep(0.,2.3,abs(x-2.3));
      float row=mod(p.z+1.5,3.)-1.5;

      float glow=1./(.5+pow(abs(x-7.),2.)+row*row+pow(abs(p.y-3.25),2.));
      float lightwell=smoothstep(30.,37.,z);
      float counter=exp(-abs(p.y-1.24)*.75)*shelf;
      vec3 light=mix(vec3(.82,.71,.62),vec3(.55,.72,.87),sky);
      light+=vec3(.62,.74,.85)*sky+vec3(1.,.94,.87)*lightwell*.48;
      light+=vec3(1.,.66,.31)*(glow*1.3+.62*counter);
      light*=1.-.25*edge-.24*foot-.34*wall;
      light*=1.-.37*(1.-smoothstep(.0,3.,p.y))*back;
      float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
      outgoingLight=outgoingLight*light*(.99+.065*grain)+vec3(.09,.042,.009)*glow;
      #include <opaque_fragment>
    `)
  }
  return material
}

export class Shell extends Market {
  readonly lamp=new T.MeshBasicMaterial()
  readonly panels=new Panels()
  readonly rng=random(1876)
  readonly shadow=new T.MeshBasicMaterial({map:paint(96,96,c=>bloom(c,48,48,48,48,'#0d0806fa')),transparent:true,depthWrite:false})
  readonly halo=new T.MeshBasicMaterial({map:paint(96,96,c=>{
    bloom(c,48,48,48,48,'#ffac484d')
    bloom(c,48,48,19,19,'#ffc77095')
  }),transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  private readonly floorBlocks:Block[]=[]
  private readonly highBlocks:Block[]=[]
  private readonly decals=new Map<T.Material,T.Matrix4[]>()

  constructor(){ super(shade()) }

  sign(texture:T.CanvasTexture,x:number,y:number,z:number,w:number,h:number,yaw=0,pitch=0) {
    const obj=this.panels.add(texture.image)
    obj.applyMatrix4(this.transform(x,y,z,yaw,pitch))
    obj.scale.set(w,h,1)
  }

  decal(material:T.Material,x:number,y:number,z:number,w:number,h:number,yaw=0,pitch=0) {
    let group=this.decals.get(material)
    if(!group)this.decals.set(material,group=[])
    group.push(this.transform(x,y,z,yaw,pitch).scale(new T.Vector3(w,h,1)))
  }

  spot(x:number,y:number,z:number,w:number,d:number) {
    this.decal(this.shadow,x,y+.006,z,w,d,0,-Math.PI/2)
  }

  glow(x:number,y:number,z:number,size:number) {
    for(let i=0;i<4;i++)this.decal(this.halo,x,y,z,size,size,i*Math.PI/2)
  }

  block(x:number,z:number,w:number,d:number,upper=false,pad=.25){
    const m=this.transform(x,0,z).elements
    const a=(w*Math.abs(m[0])+d*Math.abs(m[8]))*.5+pad
    const b=(w*Math.abs(m[2])+d*Math.abs(m[10]))*.5+pad
    const list=upper?this.highBlocks:this.floorBlocks
    list.push([m[12]-a,m[12]+a,m[14]-b,m[14]+b])
  }

  complete() {
    if(this.decals.size){
      const plane=new T.PlaneGeometry()
      for(const [material,matrices] of this.decals){
        const mesh=new T.InstancedMesh(plane,material,matrices.length)
        matrices.forEach((m,i)=>mesh.setMatrixAt(i,m))
        this.group.add(mesh)
      }
    }
    this.group.add(this.panels.mesh())
    this.decals.clear()
    return this.build()
  }

  floor(x:number,z:number,y=0) {
    if(Math.abs(Math.abs(x)-11.4)<1.48&&z>=stepsStart&&z<=stepsEnd)
      return loft*(z-stepsStart)/(stepsEnd-stepsStart)
    return y>loft-.15?loft:0
  }

  canWalk(x:number,z:number,y=0) {
    const a=Math.abs(x),b=Math.abs(z)
    if(a>wall||b>37.68)return false
    if(z>=stepsStart&&z<=stepsEnd&&Math.abs(a-11.4)<=1.52){
      return Math.abs(a-11.4)<1.23&&Math.abs(this.floor(x,z,y)-y)<.2
    }
    if(y>.15&&y<loft-.15)return false
    const high=y>loft-.15
    if(high&&a<8.88&&b<32.1)return false
    const list=high?this.highBlocks:this.floorBlocks
    return !list.some(([xm,xp,zm,zp])=>x>xm&&x<xp&&z>zm&&z<zp)
  }

  zone(x:number,z:number,y=0) {
    if(y>loft-.1)return 'Dining Mezzanine'
    if(y>.1)return 'Mezzanine Stairs'
    if(z< -26)return 'Spruce Street'
    if(z< -6&&z> -13)return 'Market Blooms'
    if(z<=7&&z> -6&&x>0)return 'Produce Bodega'
    if(z<=7&&z> -6)return 'Coffee & Pastries'
    if(z>15)return 'Vine Street'
    return 'Market Hall'
  }
}
