import * as T from 'three'
import type { Lighting } from './sky.ts'
import { elevation } from './elevation.ts'

// Cache a sun-facing depth map of the streets around the viewer. The scene
// below only shares static buffers. It does not advance animations or render
// the many decorative materials, reflections, particles and point sprites.
export function sunlight(objects:T.Object3D[],trees:T.Mesh,atlas:T.Texture,lighting:Lighting,compact:boolean,
  streamed=objects.find(root=>root.userData.streamedCasters)){
  const scene=new T.Scene()
  const plain=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide})
  function copyCaster(obj:T.Object3D){
    if(!(obj instanceof T.Mesh)||obj.material.transparent||obj.material.depthWrite===false||obj.userData.night)return
    if(obj instanceof T.InstancedMesh)return
    const mesh=new T.Mesh(obj.geometry,plain)
    mesh.matrixAutoUpdate=false
    mesh.matrix.copy(obj.matrixWorld)
    scene.add(mesh)
    return mesh
  }
  for(const root of objects){
    if(root===streamed)continue
    root.updateMatrixWorld(true)
    root.traverse(copyCaster)
  }
  // Mirror only the currently resident street meshes. Sync at render time
  // rather than mutating a second scene inside Three's shared child events.
  const copies=new Map<T.Object3D,T.Mesh>()
  const shadowVolume=new T.Frustum()
  function syncCasters(group:T.Object3D){
    let changed=false
    // A distant preloaded tile should not redraw the current shadow map.
    function invalidate(mesh:T.Mesh){
      mesh.updateMatrixWorld(true)
      changed ||= shadowVolume.intersectsObject(mesh)
    }
    for(const [child,mesh] of copies){
      if(child.parent===group)continue
      scene.remove(mesh)
      copies.delete(child)
      invalidate(mesh)
    }
    for(const child of group.children){
      if(copies.has(child))continue
      child.updateWorldMatrix(true,false)
      const mesh=copyCaster(child)
      if(mesh){copies.set(child,mesh);invalidate(mesh)}
    }
    return changed
  }
  const leaves=new T.Mesh(trees.geometry,new T.ShaderMaterial({
    uniforms:{atlas:{value:atlas}},
    side:T.DoubleSide,colorWrite:false,
    vertexShader:`
      attribute vec3 center;
      attribute vec2 spec;
      varying vec2 leaf;
      void main(){
        // The three crossed canopy planes only need one sun-facing shadow.
        if(gl_InstanceID%3!=0){gl_Position=vec4(2.,2.,2.,1.);return;}
        vec3 across=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x);
        vec3 rise=vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y);
        vec3 p=center+spec.x*(position.x*across+position.y*rise);
        leaf=vec2((uv.x+spec.y)*.25,uv.y);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec2 leaf;
      uniform sampler2D atlas;
      void main(){
        if(texture2D(atlas,leaf).a<.61)discard;
        gl_FragColor=vec4(0.);
      }`
  }))
  leaves.frustumCulled=false
  scene.add(leaves)
  const size=compact?1024:2048
  const depth=new T.DepthTexture(size,size,T.UnsignedIntType)
  depth.compareFunction=T.LessEqualCompare
  depth.minFilter=depth.magFilter=T.LinearFilter
  const map=new T.WebGLRenderTarget(size,size,{depthTexture:depth})
  const sun=new T.OrthographicCamera(-1,1,1,-1,1,2400)
  const center=new T.Vector3(),dir=new T.Vector3(),focus=new T.Vector3()
  const lightMatrix=new T.Matrix4()
  const uniforms={
    lightDepth:{value:depth},
    lightMatrix:{value:lightMatrix},
    shadowWidth:{value:1/size},
    lightTexel:{value:0},
  }
  let radius=0
  let changed=false
  const previousSun=new T.Vector3()
  function update(renderer:T.WebGLRenderer,camera:T.PerspectiveCamera){
    if(streamed&&syncCasters(streamed))changed=true
    if(lighting.afterDark.value>.99&&radius)return
    const eye=camera.position
    const height=Math.max(0,eye.y-elevation(eye.x,eye.z))
    const r=height<16?82:height<60?162:height<135?294:height<270?515:935
    camera.getWorldDirection(dir)
    focus.copy(eye).addScaledVector(dir,Math.min(.67*r,height/Math.max(.24,-dir.y)+24))
    focus.y=elevation(focus.x,focus.z)+Math.min(60,height*.45)
    const direction=lighting.sunDir.value
    const moving=previousSun.distanceToSquared(direction)>.025**2
    const settled=(lighting.dusk.value===1||lighting.darkness.value===0)&&!direction.equals(previousSun)
    if(!changed&&r===radius&&!moving&&!settled&&focus.distanceToSquared(center)<(.23*r)**2)return
    changed=false
    previousSun.copy(direction)
    radius=r
    center.copy(focus)
    uniforms.lightTexel.value=2*r/size
    sun.position.copy(direction).multiplyScalar(1200).add(center)
    sun.left=sun.bottom=-r
    sun.right=sun.top=r
    sun.lookAt(center)
    sun.updateMatrixWorld()
    sun.updateProjectionMatrix()
    // Align the view to the light texel grid to keep fine shadows steady
    // while changing the area covered by the cache.
    const m=sun.matrixWorldInverse.elements
    const unit=uniforms.lightTexel.value
    m[12]=Math.round(m[12]/unit)*unit
    m[13]=Math.round(m[13]/unit)*unit
    sun.matrixWorld.copy(sun.matrixWorldInverse).invert()
    sun.position.setFromMatrixPosition(sun.matrixWorld)
    sun.updateMatrixWorld()
    lightMatrix.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse)
    shadowVolume.setFromProjectionMatrix(lightMatrix)
    renderer.setRenderTarget(map)
    renderer.render(scene,sun)
    renderer.setRenderTarget(null)
  }
  return {update,uniforms}
}

// Deferred light lookup works for the brick, glass, grass, paths and the
// hand-built facades equally, without extra material variants.
export const sunlightShader=`
  uniform highp sampler2DShadow lightDepth;
  uniform sampler2D viewDepth;
  uniform mat4 lightMatrix, worldFromView, viewFromClip;
  uniform float shadowWidth,lightTexel,afterDark;
  vec3 viewPos(vec2 uv,float z){
    vec4 p=viewFromClip*vec4(uv*2.-1.,2.*z-1.,1.);
    return p.xyz/p.w;
  }
  // Integrate a small screen-space hemisphere to pick up the contact
  // shadows under moving people, street furniture and ledges. Keep the
  // samples in camera space so deep views of the city retain precision.
  float contact(vec3 view, vec3 normal){
    if(view.z < -450.)return 1.;
    float radius=clamp(-.038*view.z,.58,7.);
    float extent=clamp(radius/(-view.z*viewFromClip[1][1]*pixel.y*2.),3.,30.);
    vec2 seed=mod(gl_FragCoord.xy,4.);
    float phi=6.283185*fract(dot(seed,vec2(.375,.6875)));
    vec2 off=vec2(cos(phi),sin(phi));
    float occlusion=0.;
    for(int i=0;i<OCCLUSION_SAMPLES;i++){
      float t=(float(i)+.55)/float(OCCLUSION_SAMPLES);
      vec2 uv=vUv+pixel*round(off*(1.+t*t*extent));
      float depth=texture2D(viewDepth,uv).x;
      vec3 d=viewPos(uv,depth)-view;
      float d2=dot(d,d);
      float horizon=(dot(d,normal)-.0035*radius)*inversesqrt(d2+.000001);
      float range=max(0.,1.-d2/(radius*radius));
      occlusion+=max(0.,horizon-.088)*range;
      off=mat2(-.73737,.67549,-.67549,-.73737)*off;
    }
    float strength=(1.-smoothstep(210.,450.,-view.z))*(1.-darkness*.33);
    return 1.-strength*min(.47,occlusion*1.55/float(OCCLUSION_SAMPLES));
  }
  vec3 sunlight(vec3 c){
    float z=texture2D(viewDepth,vUv).x;
    vec3 view=viewPos(vUv,z);
    vec3 surface=cross(dFdx(view),dFdy(view));
    if(z>=1.||dot(surface,surface)==0.)return c;
    vec3 normal=normalize(surface);
    vec3 pos=(worldFromView*vec4(view,1.)).xyz;
    vec3 n=mat3(worldFromView)*normal;
    vec3 p=(lightMatrix*vec4(pos+n*(lightTexel*.95),1.)).xyz*.5+.5;
    float a=max(abs(p.x-.5),abs(p.y-.5));
    float bright=max(c.r,max(c.g,c.b));
    float receiver=1.-smoothstep(.71,1.45,bright);
    c*=mix(1.,contact(view,normal),receiver);
    if(a<.5&&afterDark<.99){
      float fade=(1.-smoothstep(.37,.50,a))*(1.-afterDark);
      p.z-=lightTexel*.74/2400.;
      vec3 offset=vec3(shadowWidth*.67,shadowWidth*.33,0.);
      float light=texture(lightDepth,p+offset)+texture(lightDepth,p-offset);
      offset.xy=vec2(-offset.y,offset.x);
      light+=texture(lightDepth,p+offset)+texture(lightDepth,p-offset);
      float lit=(1.-light*.25)*fade*receiver;
      c*=1.-lit*mix(vec3(.54,.484,.375),vec3(.39,.318,.21),dusk);
    }
    return c;
  }
`
