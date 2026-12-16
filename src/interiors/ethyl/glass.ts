import { AdditiveBlending, Mesh, PlaneGeometry, ShaderMaterial, UnsignedByteType } from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import type { Scene } from 'three'
import type { Taproom } from './plan'

/** Clear pastry case and storefront share a view-dependent reflection material. */
export function glazing(r:Taproom){
  const plane=new PlaneGeometry()
  const material=new ShaderMaterial({
    transparent:true, depthWrite:false,
    vertexShader:`
      varying vec3 pos,n;
      void main(){
        pos=(modelMatrix*vec4(position,1.)).xyz;
        n=normalize(mat3(modelMatrix)*normal);
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
    fragmentShader:`
      varying vec3 pos,n;
      void main(){
        vec3 dir=normalize(pos-cameraPosition);
        float edge=1.-abs(dot(dir,n));
        vec3 ray=reflect(dir,n);
        vec2 lamp=pos.xz+ray.xz*(4.4-pos.y)/max(.13,ray.y);
        lamp=mod(lamp+vec2(1.35,1.97)+vec2(5.03,-.04),vec2(2.7,3.94))-vec2(1.35,1.97);
        float reflected=(1.-smoothstep(.034,.263,length(lamp)))*smoothstep(.12,.5,ray.y);
        vec3 tint=mix(vec3(.16,.24,.29),vec3(1.,.78,.497),reflected);
        float angle=smoothstep(.532,.685,ray.y-ray.z*.22);
        gl_FragColor=vec4(tint,.072+edge*edge*.276+reflected*.44+angle*.061);
        #include <colorspace_fragment>
      }`
  })
  function sheet(x:number,y:number,z:number,w:number,h:number,yaw:number){
    const glass=new Mesh(plane,material)
    glass.position.set(x,y,z)
    glass.scale.set(w,h,1)
    glass.rotation.y=yaw
    r.scene.add(glass)
  }
  sheet(0,3.9,5.916,20.56,7.8,Math.PI)
  sheet(7.44,1.271,4.451,1.528,.385,-Math.PI/2)
}

/** Small, blurred floor pass. Only building masses, signs and screens are
 * reflected. Fine geometry, drinkware, lamps and occupants use the primary pass. */
export function varnish(scene:Scene) {
  if(matchMedia('(pointer: coarse)').matches)return
  const floor=new Reflector(new PlaneGeometry(20.5,11.24),{
    textureWidth:384,textureHeight:240,multisample:0,clipBias:.002
  })
  floor.position.set(0,.005,.096)
  floor.rotation.x=-Math.PI/2
  floor.renderOrder=-1
  floor.getRenderTarget().texture.type=UnsignedByteType
  const layer=4
  for(const obj of scene.children){
    if(!(obj instanceof Mesh))continue
    if(obj.geometry.type==='BoxGeometry'||obj.material.isMeshBasicMaterial&&!("isInstancedMesh" in obj))
      obj.layers.enable(layer)
  }
  scene.onBeforeRender=(_r,_s,camera)=>{
    if(camera.position.y>0)floor.getReflectionCamera(camera).layers.set(layer)
  }
  const m=floor.material as ShaderMaterial
  m.transparent=true
  m.depthWrite=false
  m.blending=AdditiveBlending
  m.vertexShader=`
    uniform mat4 textureMatrix;
    varying vec4 projection;
    varying vec3 pos;
    void main(){
      projection=textureMatrix*vec4(position,1.);
      pos=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
    }`
  m.fragmentShader=`
    uniform sampler2D tDiffuse;
    varying vec4 projection;
    varying vec3 pos;
    void main(){
      float edge=1.-normalize(cameraPosition-pos).y;
      vec2 uv=projection.xy/projection.w;
      float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
      vec2 blur=vec2(.00283,.0113)*(1.23-edge*.49);
      uv.y+=grain*blur.y;
      vec3 light=texture2D(tDiffuse,uv).rgb*.22;
      for(int j=0;j<6;j++){
        float a=float(j)*1.047;
        light+=texture2D(tDiffuse,uv+blur*vec2(sin(a),cos(a))).rgb*.13;
      }
      gl_FragColor=vec4(light*light,.047+.261*edge*edge);
      #include <colorspace_fragment>
    }`
  scene.add(floor)
  return () => floor.getRenderTarget().dispose()
}
