import * as T from 'three'
import type { City, Road } from './data'
import { atmosphere, type Lighting } from './sky'
import { relief } from './relief'
import { elevation } from './elevation'
import { heightUniforms, heightShader } from './heightMap'
import { waterways } from './waterways'
import { lawn } from './lawn'
import { groundShader, type GroundMaps } from './groundMaps'

export function terrain(city:City, u:Lighting, ...source:[GroundMaps]|[T.Texture,T.Texture]) {
  const maps=source.length===1 ? source[0] : undefined
  const [ground,lighting]=source.length===1 ? [source[0].ground,source[0].lighting] : source
  const group = new T.Group()
  ground.anisotropy=8
  lighting.anisotropy=4
  ground.colorSpace=T.SRGBColorSpace
  const depthTerms=new T.Vector2()
  const water=waterways(city.water,city.roads,city.paths)
  const floor = new T.Mesh(relief(), new T.ShaderMaterial({
    uniforms:{...u,...heightUniforms,...maps?.uniforms,ground:{value:ground},lighting:{value:lighting},depthTerms:{value:depthTerms},
      bridgeClearance:{value:water.clearance}},
    vertexShader:`
      ${heightShader}
      varying vec3 pos;
      void main(){
        pos=position;
        pos.xz+=floor((cameraPosition.xz+8.)/16.)*16.;
        pos.y=groundAt(pos.xz);
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
    fragmentShader:`
      uniform float darkness,dusk;
      uniform sampler2D ground,lighting,grain,bridgeClearance;
      uniform vec3 sunColor,ambient,sunDir;
      uniform vec2 depthTerms;
      varying vec3 pos;
      ${atmosphere}
      ${heightShader}
      ${groundShader(maps)}
      void main(){
        vec3 normal=normalize(cross(dFdx(pos),dFdy(pos)));
        // The distant grid spans many metres per triangle. Trace back to
        // the full-resolution height along the view ray, so a coarse patch
        // can't bury a level court, terrace or marked road as the eye moves.
        vec3 ray=cameraPosition-pos;
        float dist=length(ray);
        float scale=max(abs(ray.y),.16*dist)*sign(ray.y);
        float t=0.;
        if(abs(scale)>.1){
          t=clamp((groundAt(pos.xz)-pos.y)/scale,-.075,.075);
          t=clamp((groundAt(pos.xz+ray.xz*t)-pos.y)/scale,-.075,.075);
        }
        // A coarse grid triangle can span the entire drop from road to
        // channel. Keep those triangles out of the open air below bridges,
        // even if the view-ray correction samples a neighbouring wet cell.
        vec3 surface=pos+ray*t;
        vec2 mapScale=1./vec2(6144.,8192.);
        float cutoff=texture2D(bridgeClearance,.5+pos.xz*mapScale).r*31.875;
        float adjusted=texture2D(bridgeClearance,.5+surface.xz*mapScale).r*31.875;
        if(pos.y<cutoff||surface.y<adjusted)discard;
        vec2 coord=vec2(.5)+surface.xz/vec2(6144.,-8192.);
        float offsetZ=depthTerms.y*gl_FragCoord.w/(1.-t);
        // Reserve half a pixel of depth for the outermost MSAA samples.
        gl_FragDepth=clamp(depthTerms.x+(offsetZ+.48*fwidth(offsetZ)),0.,1.);
        GroundPoint samplePoint=groundPoint(coord);
        vec4 s=mappedGround(ground,samplePoint);
        if(s.a<.5||max(abs(coord.x-.5),abs(coord.y-.5))>.5)discard;
        // The one-metre shoulder at a crossing can retain the cyan colour
        // of the filtered water cutout. Expose the actual concrete edge.
        if(max(cutoff,adjusted)>0.&&s.g>max(.091,s.r*1.2)&&s.b>s.r*1.3)discard;
        vec3 l=mappedLight(lighting,samplePoint).rgb;
        float detail=texture2D(grain,pos.xz*.41).r-.5;
        float rough=texture2D(grain,pos.xz*.031).r-.5;
        float macro=texture2D(grain,pos.xz*.00061).r-.5;
        float grass=smoothstep(.01,.075,s.g-s.r);
        vec3 rgb=s.rgb*(1.+.42*detail+.16*rough+grass*(.75*macro+.15*rough+.16*detail));
        float shadow=1.-l.g*(.92-darkness*.3)*(1.-.86*dusk);
        float grade=clamp(1.+dot(normal-vec3(0.,1.,0.),sunDir)*1.7,.34,1.52);
        rgb*=(ambient*(.48+normal.y*.18)+sunColor*shadow*grade*(.72-.57*darkness))*(1.-l.r*.95);
        rgb+=darkness*(s.rgb+.1)*vec3(1.,.54,.18)*l.b*(.57+1.3*l.b);
        gl_FragColor=vec4(fogged(rgb,dist),1.);
        #include <colorspace_fragment>
      }`
  }))
  floor.frustumCulled=false
  const grass=lawn(ground,lighting,u,maps)
  group.add(floor,grass.group)
  // Only the sky, architecture and bridge lights render in the mirrored pass.
  const mirror = new T.PerspectiveCamera()
  mirror.layers.set(1)
  const reflection = new T.WebGLRenderTarget(768,432)
  const river = new T.Mesh(water.surface,new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{...u,reflected:{value:reflection.texture}},
    vertexShader:`
      varying vec4 clip;
      varying vec3 pos;
      void main(){
        pos=position;
        clip=projectionMatrix*viewMatrix*vec4(pos,1.);
        gl_Position=clip;
      }`,
    fragmentShader:`
      varying vec4 clip;
      varying vec3 pos;
      uniform sampler2D grain,reflected;
      uniform float elapsed,darkness;
      uniform vec3 sunDir;
      ${atmosphere}
      void main(){
        vec2 uv=clip.xy/clip.w*vec2(.5,-.5)+.5;
        vec3 ray=cameraPosition-pos;
        float d=length(ray);
        vec2 rip=vec2(texture2D(grain,pos.xz*vec2(.002,.011)+elapsed*.0017).r,
                    texture2D(grain,pos.xz*vec2(.009,.004)-elapsed*.002).r)-.5;
        rip+=vec2(.6)*sin(pos.x*.7+pos.z*2.+elapsed*2.)*exp(-d*.009)*.24;
        vec3 mirror=texture2D(reflected,clamp(uv+rip*vec2(.018,.056),.002,.998)).rgb;
        vec3 base=mix(vec3(.033,.17,.196),vec3(.006,.046,.08),darkness);
        float fresnel=pow(1.-clamp(ray.y/d,0.,1.),2.);
        vec3 c=mix(base,mirror,.23+.63*fresnel)+vec3(.03,.072,.09)*rip.y;
        float glint=dot(normalize(vec3(rip.x*.2,1.,rip.y*.16)),normalize(ray/d+sunDir));
        c+=pow(max(glint,.0),420.)*vec3(1.,.63,.36)*(1.-darkness*.67);
        gl_FragColor=vec4(fogged(c,d),1.);
        #include <colorspace_fragment>
      }`
  }))
  river.renderOrder=4
  group.add(river)
  const banks=new T.Mesh(water.banks,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  banks.layers.enable(1)
  group.add(banks)
  group.add(markings(city.roads,city.signals,u),streetlights(city.lamps,u))
  let last= -Infinity
  const forward=new T.Vector3(),lastEye=new T.Vector3(),lastForward=new T.Vector3()
  const lastLight=new T.Vector3()
  let lastFov=0,lastAspect=0
  // The water mesh spans both rivers and every pond. Its bounding sphere
  // remains in view even when streets or stadium walls cover every pixel.
  // Ask the GPU about the actual depth-tested water draw, never waiting for it.
  let gl:WebGL2RenderingContext|undefined,query:WebGLQuery|null=null
  let pending=false,drawing=false,visible=true
  river.onBeforeRender=renderer=>{
    if(pending)return
    const context=renderer.getContext()
    if(!('beginQuery' in context))return
    gl=context
    if(!query){
      query=gl.createQuery()
      if(!query)return
      renderer.domElement.addEventListener('webglcontextrestored',()=>{
        query=null;pending=false;drawing=false;visible=true;last=-Infinity
      },{once:true})
    }
    gl.beginQuery(gl.ANY_SAMPLES_PASSED,query)
    drawing=true
  }
  river.onAfterRender=()=>{
    if(!gl||!drawing)return
    gl.endQuery(gl.ANY_SAMPLES_PASSED)
    drawing=false
    pending=true
  }
  function reflect(renderer:T.WebGLRenderer,scene:T.Scene,camera:T.PerspectiveCamera) {
    depthTerms.set(camera.far/(camera.far-camera.near),-camera.far*camera.near/(camera.far-camera.near))
    grass.update(camera.position.y-elevation(camera.position.x,camera.position.z))
    const elapsed=u.elapsed.value-last
    camera.getWorldDirection(forward)
    const distance=lastEye.distanceToSquared(camera.position)
    const angle=lastForward.dot(forward)
    const zoomed=camera.fov!==lastFov||camera.aspect!==lastAspect
    const jumped=distance>16**2||angle<.94||zoomed
    if(!jumped&&elapsed<1/32)return
    if(gl&&query&&pending){
      if(gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE)){
        visible=gl.getQueryParameter(query,gl.QUERY_RESULT)
        pending=false
      }
    }
    if(!visible&&!jumped)return
    // The water shader still animates every frame. In a stationary view only
    // the clouds and distant flags drift in the reflected image.
    if(!zoomed&&elapsed<.12&&distance<.001&&angle>.999999&&lastLight.equals(u.sunDir.value))return
    last=u.elapsed.value
    lastEye.copy(camera.position)
    lastForward.copy(forward)
    lastLight.copy(u.sunDir.value)
    lastFov=camera.fov
    lastAspect=camera.aspect
    mirror.position.copy(camera.position)
    mirror.position.y=2*water.mirrorLevel(camera.position.x,camera.position.z)-camera.position.y
    forward.y*=-1
    mirror.lookAt(forward.add(mirror.position))
    mirror.projectionMatrix.copy(camera.projectionMatrix)
    mirror.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
    renderer.setRenderTarget(reflection)
    renderer.render(scene,mirror)
    renderer.setRenderTarget(null)
  }
  return {group,reflect}
}

function markings(roads:Road[],signals:number[],u:Lighting){
  const tiles=new Map<number,{vertices:number[],indices:number[]}>()
  // Stop paint at intersecting roads, including the ladder bars at traffic lights.
  type Arm = {dx:number,dz:number,width:number,length:number,to:number}
  const arms=new Map<number,Arm[]>(), lights=new Set<number>()
  const key=(x:number,z:number)=>Math.round(x*10)*100000+Math.round(z*10)
  for(let i=0;i<signals.length;i+=2)lights.add(key(signals[i],signals[i+1]))
  for(const {p,w,kind} of roads){
    if(kind==='service'||w<3)continue
    for(let i=2;i<p.length;i+=2){
      const x=p[i]-p[i-2],z=p[i+1]-p[i-1],length=Math.hypot(x,z)
      if(length<.1)continue
      const a=key(p[i-2],p[i-1]),b=key(p[i],p[i+1])
      if(!arms.has(a))arms.set(a,[])
      if(!arms.has(b))arms.set(b,[])
      arms.get(a)!.push({dx:x/length,dz:z/length,width:w,length,to:b})
      arms.get(b)!.push({dx:-x/length,dz:-z/length,width:w,length,to:a})
    }
  }
  function inset(node:number,dx:number,dz:number){
    // A stop bar can be several short OSM segments away from the actual junction.
    let traveled=0
    while(traveled<18){
      const ways=arms.get(node)
      if(!ways)break
      let cross=0,previous:Arm|undefined
      for(const way of ways){
        const dot=way.dx*dx+way.dz*dz
        if(Math.abs(dot)<.72)cross=Math.max(cross,way.width)
        if(dot<-.85)previous=way
      }
      if(lights.has(node))return Math.max(0,(cross||6)*.5+4.45-traveled)
      if(cross&&ways.length>2)return Math.max(0,cross*.5+.24-traveled)
      if(!previous)break
      node=previous.to
      traveled+=previous.length
    }
    return 0
  }
  function mark(a:number,b:number,x:number,z:number,dx:number,dz:number,from:number,len:number,off:number,type:number){
    const cell=Math.floor(a/384)*64+Math.floor(b/384)
    if(!tiles.has(cell))tiles.set(cell,{vertices:[],indices:[]})
    const {vertices,indices}=tiles.get(cell)!
    const steps=Math.ceil(len/3.8)
    for(let i=0;i<=steps;i++){
      const t=i/steps,px=a+(x-a)*t,pz=b+(z-b)*t,n=vertices.length/5
      for(let side=-1;side<=1;side+=2){
        const o=off+.073*side
        const vx=px+dz*o,vz=pz-dx*o
        vertices.push(vx,elevation(vx,vz)+.037,vz,from+len*t,type)
      }
      if(i<steps)indices.push(n,n+2,n+1,n+1,n+2,n+3)
    }
  }
  for(const r of roads){
    if(r.kind==='service'||r.kind==='residential'||r.w<5)continue
    let along=0
    for(let j=2;j<r.p.length;j+=2){
      const a=r.p[j-2],b=r.p[j-1],x=r.p[j],z=r.p[j+1]
      const len=Math.hypot(x-a,z-b)
      if(len<.01) continue
      const dx=(x-a)/len,dz=(z-b)/len
      const start=inset(key(a,b),dx,dz),end=inset(key(x,z),-dx,-dz)
      const from=along+start,span=len-start-end
      along+=len
      if(span<=0)continue
      const ax=a+dx*start,az=b+dz*start,bx=x-dx*end,bz=z-dz*end
      const lanes=Math.round(r.w/3.3)
      const turnLane=!r.one&&lanes===5&&r.name==='North High Street'
      if(!r.one&&!turnLane) mark(ax,az,bx,bz,dx,dz,from,span,0,1)
      for(let k=0;k<=lanes;k++){
        if(!r.one&&k*2===lanes) continue
        const edge=k===0||k===lanes
        const offset=(k/lanes-.5)*(r.w-.55)
        if(turnLane&&(k===2||k===3)){
          mark(ax,az,bx,bz,dx,dz,from,span,offset+.125*Math.sign(offset),1)
          mark(ax,az,bx,bz,dx,dz,from,span,offset-.125*Math.sign(offset),3)
        }else mark(ax,az,bx,bz,dx,dz,from,span,offset,edge?0:2)
      }
    }
  }
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:u,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    vertexShader:`
      varying vec2 info;
      varying float dist;
      void main(){
        info=uv;
        dist=distance(cameraPosition,position);
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 info;
      varying float dist;
      uniform float darkness;
      ${atmosphere}
      void main(){
        if(info.y>1.5&&fract(info.x/10.)>.35)discard;
        vec3 c=(abs(info.y-1.)<.1||info.y>2.5)?vec3(.85,.53,.06):vec3(.72,.71,.62);
        gl_FragColor=vec4(fogged(c*(1.-.80*darkness),dist),1.);
        #include <colorspace_fragment>
      }`
  })
  const group=new T.Group()
  for(const {vertices,indices} of tiles.values()){
    const geo=new T.BufferGeometry(), buf=new T.InterleavedBuffer(Float32Array.from(vertices),5)
    geo.setAttribute('position',new T.InterleavedBufferAttribute(buf,3,0))
    geo.setAttribute('uv',new T.InterleavedBufferAttribute(buf,2,3))
    geo.setIndex(indices)
    geo.computeBoundingSphere()
    group.add(new T.Mesh(geo,material))
  }
  return group
}

function streetlights(lamps:number[],u:Lighting) {
  const group = new T.Group()
  const poles=new T.InstancedMesh(new T.CylinderGeometry(.065,.127,1,6),new T.MeshLambertMaterial({color:0x424149}),lamps.length/3)
  const tops=new T.InstancedMesh(new T.CylinderGeometry(.145,.32,.22,7),poles.material,lamps.length/3)
  const points = new T.BufferGeometry()
  const xyz:number[]=[]
  const mat = new T.Matrix4()
  for(let i=0;i<lamps.length;i+=3){
    const x=lamps[i],z=lamps[i+1],h=lamps[i+2]
    const base=elevation(x,z)
    poles.setMatrixAt(i/3,mat.makeScale(1,h+.16,1).setPosition(x,base+h/2-.08,z))
    tops.setMatrixAt(i/3,mat.makeTranslation(x,base+h,z))
    xyz.push(x,base+h+.12,z)
  }
  points.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  const flare = new T.Points(points,new T.ShaderMaterial({
    uniforms:u,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
      varying float dist;
      void main(){
        vec4 p=viewMatrix*vec4(position,1.);
        dist=-p.z;
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp(5800./dist,8.,170.);
      }`,
    fragmentShader:`
      uniform float darkness;
      varying float dist;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        float intensity=exp(-r*5.)*.84+3.*exp(-r*17.);
        gl_FragColor=vec4(vec3(1.,.66,.25),intensity*darkness*exp(-dist*.00044));
        #include <colorspace_fragment>
      }`
  }))
  group.add(poles,tops,flare)
  return group
}
