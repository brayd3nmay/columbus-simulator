import * as T from 'three'
import { random } from './data.ts'
import { atmosphere, type Lighting } from './sky.ts'

// One fixed mesh of bent, textured leaf sprays. The lower lobes line up with
// the eight branch forks in wood(). Positions, texture axes and normals all
// stay in tree space, including when the camera moves through the canopy.
export function crownGeometry(){
  const rng=random(48212)
  const points:number[]=[], normals:number[]=[], uv:number[]=[], index:number[]=[]
  const V=T.Vector3
  function spray(p:T.Vector3,n:T.Vector3,span:number){
    const start=points.length/3
    const tangent=new V().crossVectors(n,new V(0,1,0)).normalize().applyAxisAngle(n,rng()*Math.PI*2)
    const across=new V().crossVectors(n,tangent)
    const shade=n.clone().addScaledVector(p.clone().sub(new V(0,.65,0)),3).normalize()
    // Sink the ragged rim into the clump. A sharp fold looks like a
    // straight strip of paper when the viewer is level with the leaves.
    const sides=7
    for(let j=-1;j<sides;j++){
      const angle=j*Math.PI*2/sides
      const x=j<0?0:Math.cos(angle),y=j<0?0:Math.sin(angle)
      const scale=span*(.87+rng()*.24)
      const v=p.clone().addScaledVector(tangent,x*scale).addScaledVector(across,y*scale)
        .addScaledVector(n,(j<0?.32:-rng()*.14)*span)
      points.push(v.x,v.y,v.z)
      normals.push(shade.x,shade.y,shade.z)
      uv.push((x+7)/8,(y+1)/2)
      if(j>=0)index.push(start,start+1+j,start+1+(j+1)%sides)
    }
  }
  function lobe(angle:number,offset:number,height:number,radius:number){
    const center=new V(Math.cos(angle)*offset,height,Math.sin(angle)*offset)
    // A staggered spiral distributes the sprays over a rounded volume
    // without forming parallel rows or a flat edge when viewed from above.
    const phase=rng()*Math.PI*2
    for(let i=0;i<21;i++){
      const y=(i+.5)/10.5-1,r=Math.sqrt(1-y*y),a=phase+i*2.39996
      const n=new V(Math.cos(a)*r,y,Math.sin(a)*r)
      const p=center.clone().addScaledVector(n,radius*(.54+rng()*.35))
      n.add(new V(rng()-.5,rng()-.5,rng()-.5).multiplyScalar(1.6)).normalize()
      spray(p,n,radius*(.69+.2*rng()))
    }
  }
  for(let i=0;i<8;i++)lobe(2.4*i,.216,.581+i*.018,.127+rng()*.033)
  for(let i=0;i<4;i++)lobe(1.57*i+.24,.126,.747+rng()*.045,.154)
  lobe(0,0,.827,.148)
  const mesh=new T.BufferGeometry()
  mesh.setAttribute('position',new T.Float32BufferAttribute(points,3))
  mesh.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  mesh.setIndex(index)
  return mesh
}

export function crownMaterial(atlas:T.Texture,light:Lighting) {
  return new T.ShaderMaterial({
    uniforms:{...light,atlas:{value:atlas}},side:T.DoubleSide,
    vertexShader:`
      varying vec2 st;
      varying vec3 tint,pos;
      varying float cover;
      uniform vec3 sunColor,ambient,sunDir;
      uniform float darkness;
      void main(){
        vec3 root=instanceMatrix[3].xyz;
        vec3 n=normalize(mat3(instanceMatrix)*normal);
        float occ=.72+.4*smoothstep(.38,.94,position.y);
        float exposure=.52+.26*dot(n,sunDir);
        tint=instanceColor*occ*(ambient*.79+sunColor*exposure*(1.-darkness*.68));
        st=uv;
        vec3 local=position;
        float variant=instanceMatrix[0].x/instanceMatrix[1].y;
        local.xz*=.94+variant*.11;
        local.y+=variant*local.x*.15;
        pos=(instanceMatrix*vec4(local,1.)).xyz;
        cover=1.-smoothstep(100.,132.,distance(cameraPosition,root));
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
    fragmentShader:`
      varying vec2 st;
      varying vec3 tint,pos;
      varying float cover;
      uniform sampler2D atlas;
      ${atmosphere}
      void main(){
        vec4 texel=texture2D(atlas,st);
        vec2 center=(st-vec2(.875,.5))*vec2(8.,2.);
        float rim=smoothstep(.06,.81,dot(center,center));
        if(texel.a<.53||texel.r<.2+rim*.57)discard;
        float d=distance(cameraPosition,pos);
        float alpha=cover*smoothstep(.32,1.6,d);
        if(alpha<1.&&alpha<=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;
        vec3 leaves=tint*pow(texel.r*1.94,1.6);
        gl_FragColor=vec4(fogged(leaves,d),1.);
        #include <colorspace_fragment>
      }`
  })
}
