import { PlaneGeometry, ShaderMaterial, UnsignedByteType, type Scene, type Group, Mesh } from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'

/** Only large silhouettes, glowing fixtures and sign lettering need a reflected pass. */
export function polishedConcrete(scene:Scene, market:Group) {
  const floor=new Reflector(new PlaneGeometry(28.2,77.14),{
    textureWidth:432,textureHeight:272,multisample:0,clipBias:.002
  })
  floor.getRenderTarget().texture.type=UnsignedByteType
  floor.rotation.x=-Math.PI/2
  floor.position.y=.001
  const reflectionLayer=3
  for(const mesh of market.children)if(mesh instanceof Mesh){
    if(mesh.geometry.type==='BoxGeometry'||mesh.material.isMeshBasicMaterial)
      mesh.layers.enable(reflectionLayer)
  }
  for(const child of scene.children)child.layers.enable(reflectionLayer)
  scene.onBeforeRender=(_r,_s,camera)=>{
    if(camera.position.y>0)floor.getReflectionCamera(camera).layers.set(reflectionLayer)
  }
  const mat=floor.material as ShaderMaterial
  mat.vertexShader=`
    uniform mat4 textureMatrix;
    varying vec4 projection;
    varying vec3 pos;
    void main(){
      projection=textureMatrix*vec4(position,1.);
      pos=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
    }`
  mat.fragmentShader=`
    uniform sampler2D tDiffuse;
    varying vec4 projection;
    varying vec3 pos;
    float grain(vec2 p){ return fract(52.982*fract(dot(p,vec2(.06711,.005837))))-.5; }
    void main(){
      vec3 view=cameraPosition-pos;
      float fresnel=1.-normalize(view).y;
      vec2 uv=projection.xy/projection.w;
      float grit=grain(floor(pos.xz*56.));
      float grit2=grain(floor(pos.zx*31.));
      vec2 blur=vec2(.0028,.009)*(.8+fresnel);
      uv+=vec2(grit2,grit)*blur*1.3;
      vec3 reflected=texture2D(tDiffuse,uv).rgb*.22;
      for(int j=0;j<6;j++){
        float a=float(j)*1.047;
        reflected+=texture2D(tDiffuse,uv+blur*vec2(sin(a),cos(a))).rgb*.13;
      }
      float x=abs(pos.x), z=abs(pos.z);
      vec2 panel=pos.xz*.47;
      vec2 edge=abs(fract(panel)-.5);
      vec2 aa=max(fwidth(panel),vec2(.001));
      vec2 line=vec2(1.)-smoothstep(vec2(.0),.004+aa,edge);
      float groove=max(line.x,line.y)*(1.-smoothstep(.01,.04,max(aa.x,aa.y)));
      float daylight=1.-smoothstep(0.,2.87,abs(x-7.12));
      float side=1.-smoothstep(.0,1.,abs(x-11.32));
      float pool=exp(-abs(x-7.)*1.95)*exp(-abs(mod(pos.z+1.5,3.)-1.5)*1.53);
      vec3 concrete=vec3(.386,.322,.257)*(.42+.43*daylight+.32*side);
      concrete*=.935+.042*grain(floor(panel+.5))+.086*grit+.041*grit2-.35*groove;
      concrete+=vec3(.29,.17,.087)*pool;
      concrete+=vec3(.032,.036,.047)*smoothstep(22.,36.,z);
      vec3 glow=mix(reflected,reflected*reflected, .3);
      gl_FragColor=vec4(concrete+glow*(.08+.32*fresnel*fresnel),1.);
      #include <colorspace_fragment>
    }`
  scene.add(floor)
}
