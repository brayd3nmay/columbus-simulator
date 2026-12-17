import * as T from 'three'
import type { Lighting } from './sky'
import { heightShader, heightUniforms } from './heightMap'
import { groundShader, type GroundMaps } from './groundMaps'

// Seed tufts from integer world cells. Only the window around the viewer
// moves. The individual blades stay put as the camera advances.
export function lawn(ground:T.Texture, lighting:T.Texture, light:Lighting, maps?:GroundMaps) {
  const group=new T.Group()
  const uniforms={...light,...heightUniforms,...maps?.uniforms,ground:{value:ground},lighting:{value:lighting}}
  const body=`
    uniform sampler2D ground,lighting;
    uniform float darkness,elapsed;
    uniform vec3 ambient,sunColor;
    varying vec3 colorOut;
    ${heightShader}
    ${groundShader(maps,true)}
    vec3 rand3(vec2 p) {
      vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));
      v+=dot(v,v.yzx+33.33);
      return fract((v.xxy+v.yzz)*v.zyx);
    }
    void main(){
      int k=gl_InstanceID;
      vec2 key=vec2(k%SIDE,k/SIDE)-float(SIDE/2)+floor(cameraPosition.xz/SPACING);
      vec3 seed=rand3(key);
      vec2 root=(key+seed.xy)*SPACING;
      vec2 uv=.5+root/vec2(6144.,-8192.);
      GroundPoint samplePoint=groundPoint(uv);
      vec4 cover=mappedGround(ground,samplePoint);
      float grass=smoothstep(.069,.121,cover.g-cover.r)*smoothstep(.11,.21,cover.g-cover.b)*cover.a;
      if(grass<.12){gl_Position=vec4(2.,2.,2.,1.);return;}
      float y=groundAt(root);
      float d=distance(cameraPosition,vec3(root.x,y,root.y));
      vec3 l=mappedLight(lighting,samplePoint).rgb;
      vec3 sun=ambient*.66+sunColor*(1.-l.g*(.92-darkness*.3))*(.72-.57*darkness);
      vec3 base=sun*(1.-l.r*.90);
      float span=grass*(1.-smoothstep(END*.68,END,d));
      vec3 r=rand3(key+position.z*17.);
      float a=6.283185*r.x;
      vec2 tangent=vec2(sin(a),cos(a));
      vec2 right=vec2(tangent.y,-tangent.x);
      vec2 xz;
      #ifdef FALLEN
        // Curled leaves, more frequent at the edge of a shaded canopy.
        span*=step(seed.z,.30+.65*l.g);
        xz=root+span*(position.x*right+position.y*tangent)*(.074+.061*r.y);
        y+=.014+abs(position.x)*.025+position.y*position.y*.015;
        colorOut=mix(vec3(.53,.084,.013),vec3(.75,.455,.075),r.z)*base*(.68+.46*position.x);
      #else
        float t=position.y;
        float h=(.041+.031*r.y)*(.67+.6*seed.z);
        float breeze=sin(dot(root,vec2(.57,.41))+elapsed*1.63+1.2*r.y);
        vec2 lean=t*t*(tangent*(r.z+.4)*.032+vec2(.017,.005)*breeze);
        xz=root+right*position.x*WIDTH*span+tangent*.039+lean;
        y+=h*t*span-.008;
        vec3 blade=cover.rgb*mix(vec3(.35,.43,.41),vec3(1.26,1.34,1.09),t);
        colorOut=blade*(.61+.79*r.x)*base+darkness*(cover.rgb+.1)*vec3(1.,.54,.18)*l.b;
      #endif
      if(span<.01){gl_Position=vec4(2.,2.,2.,1.);return;}
      gl_Position=projectionMatrix*viewMatrix*vec4(xz.x,y,xz.y,1.);
    }`
  const fragmentShader=`
    varying vec3 colorOut;
    void main(){
      gl_FragColor=vec4(colorOut,1.);
      #include <colorspace_fragment>
    }`
  function patch(side:number,spacing:number,count:number,reach:number,width:number){
    const geometry=new T.InstancedBufferGeometry()
    const xyz:number[]=[],faces:number[]=[]
    if(count){
      for(let j=0;j<count;j++){
        const i=xyz.length/3
        xyz.push(-.5,0,j,.5,0,j,-.31,.63,j,.31,.63,j,0,1,j)
        faces.push(i,i+1,i+2, i+1,i+3,i+2, i+2,i+3,i+4)
      }
    }else{
      xyz.push(0,-.5,0,-.39,-.13,0,-.23,.26,0,0,.56,0,.22,.2,0,.38,-.18,0,0,0,0)
      faces.push(0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6)
    }
    geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geometry.setIndex(faces)
    geometry.instanceCount=side*side
    const material=new T.ShaderMaterial({
      side:T.DoubleSide,uniforms,vertexShader:body,fragmentShader,
      defines:{SIDE:side,SPACING:spacing.toFixed(3),WIDTH:width.toFixed(3),END:reach.toFixed(1),FALLEN:!count}
    })
    const mesh=new T.Mesh(geometry,material)
    mesh.frustumCulled=false
    group.add(mesh)
    return mesh
  }
  const close=patch(122,.14,4,8,.018)
  patch(120,.34,2,19,.026)
  patch(56,.90,0,22,0)
  function update(height:number){
    group.visible=height<23
    close.visible=height<9
  }
  return {group,update}
}
