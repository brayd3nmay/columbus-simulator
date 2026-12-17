import {
  AdditiveBlending, Color, InstancedMesh, Mesh, PlaneGeometry, ShaderMaterial, UnsignedByteType, type Object3D,
} from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import type { Interior } from '../types'
import type { Room } from '../shop/room'

/** The gallery windows and glass service guards pick up faint bands of
 * light as the viewer walks past. All panels share one transparent pass. */
export class Glass {
  private panes: Object3D[] = []
  add(r:Room,x:number,y:number,z:number,w:number,h:number,pitch=0) {
    const p=r.transform(x,y,z,w,h,1)
    p.rotateX(pitch)
    this.panes.push(p)
  }
  build(r:Room) {
    const material=new ShaderMaterial({
      transparent:true,depthWrite:false,
      vertexShader:`
        varying vec3 p,n;
        void main(){
          p=(instanceMatrix*vec4(position,1.)).xyz;
          n=normalize(instanceMatrix[2].xyz);
          gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        }`,
      fragmentShader:`
        varying vec3 p,n;
        void main(){
          vec3 view=normalize(cameraPosition-p);
          float edge=1.-clamp(dot(n,view),0.,1.);
          vec3 ray=reflect(-view,n);
          vec2 hit=p.xz+ray.xz*(3.11-p.y)/max(ray.y,.05);
          vec2 d=mod(hit,vec2(3.,2.4))-vec2(1.5,1.2);
          float pin=(1.-smoothstep(.02,.172,length(d)))*smoothstep(.18,.49,ray.y);
          float streak=smoothstep(.221,.27,ray.y+ray.z*.211);
          float light=.085+.24*edge*edge+.31*pin+.05*streak;
          gl_FragColor=vec4(mix(vec3(.25,.37,.42),vec3(1.,.95,.87),pin),light);
          #include <colorspace_fragment>
        }`
    })
    const sheets=new InstancedMesh(new PlaneGeometry(),material,this.panes.length)
    this.panes.forEach((p,i)=>{p.updateMatrix();sheets.setMatrixAt(i,p.matrix)})
    r.scene.add(sheets)
    this.panes.length=0
  }
}

// The open section of ceiling spans x = [-7.5,9.5], z = [-10,14].
// Analytic pool and cove lighting avoids a point light per downlight.
const surfaces = `
  uniform float daylight;
  varying vec3 p, n, dye;
  flat varying float layer;
  float rand(vec2 q){
    vec3 v=fract(q.xyx*vec3(.1031,.103,.0973));
    v+=dot(v,v.yzx+33.33);
    return fract((v.x+v.y)*v.z);
  }
  float joint(vec2 uv, vec2 gap){
    vec2 d=abs(fract(uv-.5)-.5);
    vec2 aa=max(fwidth(uv),vec2(.0001));
    vec2 edge=(1.-smoothstep(gap,gap+.77*aa,d))*gap/(gap+.13*aa);
    return max(edge.x,edge.y);
  }
  vec3 paving(vec2 q){
    vec2 tile=q/vec2(.61,.305);
    vec2 index=floor(tile);
    float shade=rand(index);
    float stripe=mod(index.y,15.);
    float border=mod(index.x,18.);
    vec3 ash=vec3(.365,.34,.322);
    if(stripe==1.||stripe==5.||stripe==9.)ash=vec3(.165,.144,.131);
    else if(stripe==3.||stripe==10.||stripe==12.)ash=vec3(.463,.42,.377);
    if(border>14.)ash=mix(ash,vec3(.57,.526,.47),.62);
    if(p.x< -11.98)ash=mix(ash,vec3(.48,.433,.382),.43);
    return ash*(.626+.162*shade)+vec3(.131,.12,.101)*joint(tile,vec2(.0028,.0056));
  }
  void main(){
    vec3 N=normalize(n), eye=normalize(cameraPosition-p);
    vec3 ray=reflect(-eye,N);
    float edge=1.-max(dot(N,eye),0.);
    float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
    vec2 uv=abs(N.y)>.64?p.xz:vec2(abs(N.x)>.64?p.z:p.x,p.y);
    float gloss=.033;
    vec3 base=dye;
    if(layer==1.){
      float a=uv.y*312.+.7*sin(uv.x*5.6+uv.y*2.3)+.25*cos(uv.x*14.);
      float grain=.072*sin(a)+.063*sin(a*.43)+.11*cos(a*.237);
      base*=1.+grain*(1.-smoothstep(1.,7.,fwidth(a)));
      gloss=.17;
    }else if(layer==2.){
      base=paving(uv);
      gloss=.078;
    }else if(layer==4.){
      gloss=.75;
    }else if(layer==5.||layer==12.){
      gloss=layer==5.?.27:.62;
    }else if(layer==6.){
      base*=1.+noise*.12;
    }else if(layer==9.){
      vec2 brick=uv/vec2(.235,.116);
      brick.x+=.5*mod(floor(brick.y),2.);
      base*=.83+.24*rand(floor(brick))-.39*joint(brick,vec2(.006,.012));
      gloss=.22;
    }else if(layer==10.){
      vec2 cut=p.xz/vec2(1.2,.6);
      base*=.96+.036*rand(floor(cut))-.34*joint(cut,vec2(.0019,.0038));
    }
    vec3 color;
    if(layer==7.)color=base*1.22;
    else if(layer==16.){
      // Diffused light through the south vestibule with a soft reflection
      // of the recessed fixtures in its laminated door panels.
      float v=smoothstep(.18,1.59,p.y);
      float band=exp(-abs(ray.y-.21)*13.);
      vec2 hit=p.xz+ray.xz*(3.04-p.y)/max(ray.y,.06);
      vec2 spec=mod(hit,vec2(3.,2.4))-vec2(1.5,1.2);
      float disc=(1.-smoothstep(.03,.145,length(spec)))*smoothstep(.17,.47,ray.y);
      color=base*(.089+.84*daylight)*(.39+.65*v);
      color+=vec3(.052,.076,.094)*band+vec3(.63,.58,.47)*disc;
    }
    else{
      vec2 rim=vec2(8.5,12.)-abs(p.xz-vec2(1.,2.));
      float inside=min(rim.x,rim.y);
      float sky=smoothstep(-1.5,2.,inside);
      float h=p.y;
      float ceiling=mix(3.04,7.8,step(0.,inside));
      vec2 cell=mod(p.xz,vec2(3.,2.4))-vec2(1.5,1.2);
      float spot=1./(.44+dot(cell,cell)+pow(abs(h-ceiling),2.));
      float wash=(.5+.5*cos(2.0944*p.x))*(.5+.5*cos(2.618*p.z));
      float cove=exp(-abs(h-7.55)*2.18)*exp(-abs(inside)*1.47);
      float led=exp(-abs(h-3.65)*.88)*sky;
      float daylightEdge=max(smoothstep(6.,12.,p.x)*smoothstep(9.,14.,p.z),
                            (1.-smoothstep(-12.,-6.,p.x))*smoothstep(9.,15.,p.z));
      float shop=max(smoothstep(9.4,12.9,abs(p.x)),smoothstep(15.5,18.1,abs(p.z)));
      if(p.x< -12.&&p.z< -9.)shop=smoothstep(2.25,4.4,abs(p.z+14.));
      float vertical=1.-abs(N.y);
      float ao=1.-.35*vertical*exp(-h*4.8)-.14*shop*exp(-h*.55);
      float overhead=.839+.216*N.y+.074*N.z-.076*N.x;
      vec3 light=vec3(.92,.906,.93)*(.52+.236*sky+.07*wash);
      light+=vec3(1.,.82,.585)*(.196*spot+.15*shop+.151*led);
      light+=vec3(.41,.55,.79)*daylightEdge*daylight;
      light+=vec3(1.,.79,.48)*cove*.761;
      light*=1.-.235*exp(-abs(h-3.1)*2.45)*vertical;
      color=base*overhead*light*ao;
      if(layer==10.)color*=.824;
      vec3 spec=mix(vec3(.073,.065,.049),vec3(.327,.345,.39),smoothstep(-.35,.72,ray.y));
      spec+=vec3(.49,.43,.39)*pow(max(ray.y,0.),17.);
      spec+=vec3(.37,.425,.5)*pow(max(abs(ray.x),0.),25.);
      color+=gloss*spec*(.38+.65*edge*edge);
      color+=vec3(.07,.045,.023)*cove;
      color*=1.+noise*.045;
    }
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }`

export function illumination(room: Interior) {
  const { scene, update } = room
  const daylight = { value: 1 }
  scene.background = new Color(0x524c4c)
  const layer = 4
  for (const mesh of scene.children) {
    if (!(mesh instanceof Mesh)) continue
    if (mesh instanceof InstancedMesh && mesh.geometry.hasAttribute('surface')) {
      mesh.material.fragmentShader = surfaces
      mesh.material.uniforms.daylight = daylight
    }
    if (mesh.geometry.type === 'BoxGeometry' || (mesh.material.isMeshBasicMaterial && !mesh.material.transparent))
      mesh.layers.enable(layer)
  }
  room.update = (dt, x, z, time) => {
    update?.(dt, x, z, time)
    daylight.value = time === 'Night' ? .026 : time === 'Sunset' ? .48 : 1
  }

  // A small, defocused pass for the overhead ribbons, menu boards and
  // furniture silhouettes. Skip fine tableware, customers and tubular legs.
  const compact = matchMedia('(pointer: coarse)').matches
  const floor = new Reflector(new PlaneGeometry(48, 36), {
    textureWidth: compact ? 240 : 448, textureHeight: compact ? 168 : 288, multisample: 0, clipBias: .002,
  })
  floor.position.set(-12, .003, 0)
  floor.rotation.x = -Math.PI / 2
  floor.renderOrder = -4
  floor.getRenderTarget().texture.type = UnsignedByteType
  scene.onBeforeRender = (_r, _s, camera) => {
    if (camera.position.y > 0) floor.getReflectionCamera(camera).layers.set(layer)
  }
  const material = floor.material as ShaderMaterial
  material.transparent = true
  material.depthWrite = false
  material.blending = AdditiveBlending
  material.vertexShader = `
    uniform mat4 textureMatrix;
    varying vec4 projection;
    void main() {
      projection=textureMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`
  material.fragmentShader = `
    uniform sampler2D tDiffuse;
    varying vec4 projection;
    void main(){
      vec2 uv=projection.xy/projection.w;
      float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
      vec2 blur=vec2(.0035,.015);
      uv+=noise*blur;
      vec3 light=texture2D(tDiffuse,uv).rgb*.27;
      for(int j=0;j<4;j++){
        float a=float(j)*1.571;
        light+=texture2D(tDiffuse,uv+blur*vec2(sin(a),cos(a))).rgb*.1825;
      }
      gl_FragColor=vec4(light*light,.154);
      #include <colorspace_fragment>
    }`
  scene.add(floor)
  room.dispose = () => floor.getRenderTarget().dispose()
}
