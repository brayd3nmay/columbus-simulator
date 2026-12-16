import * as T from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'
import type { Lighting } from './sky'
import { sunlightShader,type sunlight } from './sunlight'

// Keep the bright stadium lamps in linear space. Gather their glow at two
// resolutions, then combine it with the full-resolution image in one pass.
export function optics(renderer:T.WebGLRenderer, lighting:Lighting, shadows:ReturnType<typeof sunlight>['uniforms'], compact=false) {
  const hdr=renderer.extensions.has('EXT_color_buffer_float')
  const type=hdr?T.HalfFloatType:T.UnsignedByteType
  const depth=new T.DepthTexture(1,1,T.UnsignedIntType)
  const frame=new T.WebGLRenderTarget(1,1,{type,depthTexture:depth,samples:Math.min(renderer.capabilities.maxSamples,compact?2:4)})
  const hot=new T.WebGLRenderTarget(1,1,{type,depthBuffer:false})
  const halo=hot.clone()
  const viewport=new T.Vector2()
  const uniforms={
    ...lighting,frame:{value:frame.texture},hot:{value:hot.texture},halo:{value:halo.texture},
    ...shadows,viewDepth:{value:depth},worldFromView:{value:new T.Matrix4()},viewFromClip:{value:new T.Matrix4()},
    pixel:{value:new T.Vector2()}
  }
  function pass(shader:string){
    const material = new T.ShaderMaterial({
      uniforms,depthWrite:false,depthTest:false,defines:{OCCLUSION_SAMPLES:compact?5:9},
      vertexShader:`varying vec2 vUv;
        void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
      fragmentShader:`varying vec2 vUv;
        uniform sampler2D frame, hot, halo;
        uniform vec2 pixel;
        uniform float darkness,dusk;
        vec3 blur(sampler2D t,vec2 radius){
          vec3 sum=texture2D(t,vUv).rgb*4.;
          sum+=texture2D(t,vUv+radius).rgb;
          sum+=texture2D(t,vUv-radius).rgb;
          sum+=texture2D(t,vUv+vec2(radius.x,-radius.y)).rgb;
          sum+=texture2D(t,vUv+vec2(-radius.x,radius.y)).rgb;
          return sum*.125;
        }
        ${shader}`
    })
    return new FullScreenQuad(material)
  }
  const lights=pass(`void main(){
    vec3 c=blur(frame,pixel*.85);
    float peak=max(c.r,max(c.g,c.b));
    gl_FragColor=vec4(min(vec3(4.),c)*smoothstep(.23,1.23,peak),1.);
  }`)
  const spread=pass(`void main(){gl_FragColor=vec4(blur(hot,pixel*4.),1.);}`)
  const finish=pass(`
    ${sunlightShader}
    void main(){
      vec3 c=sunlight(texture2D(frame,vUv).rgb);
      vec3 bloom=blur(hot,pixel*3.)*.40+blur(halo,pixel*12.)*.80;
      float l=dot(c,vec3(.24,.64,.12));
      // A cooler shadow tint makes warm light distinct even on muted masonry.
      float shade=darkness*(1.-smoothstep(.04,.52,l));
      c*=mix(vec3(1.03),vec3(.81,.91,1.08),shade);
      c=max(vec3(.0),mix(vec3(dot(c,vec3(.23,.68,.09))),c,1.13));
      c=pow(c,vec3(1.053+.074*darkness));
      c+=bloom*(.095+.64*darkness);
      c=min(c,vec3(.80))+.2*(1.-exp(-max(vec3(0.),c-.8)*5.));
      vec2 xy=(vUv-.5)*1.5;
      c*=1.-dot(xy,xy)*.185;
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`)
  return function draw(scene:T.Scene,camera:T.PerspectiveCamera){
    uniforms.viewFromClip.value.copy(camera.projectionMatrixInverse)
    uniforms.worldFromView.value.copy(camera.matrixWorld)
    renderer.getDrawingBufferSize(viewport)
    const {x:w,y:h}=viewport
    if(frame.width!==w||frame.height!==h){
      frame.setSize(w,h)
      hot.setSize(Math.ceil(w/3),Math.ceil(h/3))
      halo.setSize(Math.ceil(w/10),Math.ceil(h/10))
      uniforms.pixel.value.set(1/w,1/h)
    }
    renderer.setRenderTarget(frame)
    renderer.render(scene,camera)
    renderer.setRenderTarget(hot)
    lights.render(renderer)
    renderer.setRenderTarget(halo)
    spread.render(renderer)
    renderer.setRenderTarget(null)
    finish.render(renderer)
  }
}
