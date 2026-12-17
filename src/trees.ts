import { elevation } from './elevation.ts'
import * as T from 'three'
import { atmosphere, type Lighting } from './sky.ts'
import { random } from './data.ts'
import { crownGeometry,crownMaterial } from './tree-crowns.ts'

export function foliage(trees:number[], atlas:T.Texture, u:Lighting) {
  const group = new T.Group()
  const rng=random(361)
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{...u,atlas:{value:atlas}},
    vertexShader:`
      attribute vec3 center;
      attribute vec3 tint;
      attribute vec2 spec;
      varying vec3 col;
      varying vec2 mapUV;
      varying float distanceToEye, coverage;
      uniform vec3 sunDir,sunColor,ambient;
      uniform float darkness;
      void main(){
        float size=spec.x;
        float range=distance(cameraPosition,center-vec3(0.,size*.5,0.));
        coverage=smoothstep(76.,110.,range);
        if(coverage==0.){gl_Position=vec4(2.,2.,2.,1.);return;}
        bool cluster=spec.y>=3.;
        vec3 origin=center;
        float gain=1.;
        float tile=min(3.,spec.y);
        float seed=fract(center.x*.37+center.z*.61);
        float angle=seed*6.2831853;
        float tilt=0.;
        if(cluster){
          // Seven tufts share a tree's transform and color. Vary their
          // radius, shape and height from one stable seed per crown.
          float i=float(gl_InstanceID%7);
          vec4 r=fract((fract(spec.y)+i)*vec4(27.127,31.413,15.791,11.653));
          float a=.8975979*i+fract(spec.y)*.88;
          origin+=size*vec3(cos(a)*(.16+r.x*.1),r.y*.32-.02,sin(a)*(.16+r.x*.1));
          size*=.28+.14*r.z;
          gain=.73+r.w*.36;
          angle+=a;
          tilt=(r.y-.5)*2.6;
        }else{
          // Two intersecting side views and a slightly tilted crown.
          // The axes are fixed in the world even directly overhead.
          int plane=gl_InstanceID%3;
          if(plane==1)angle+=1.5707963;
          if(plane==2){
            tile=3.;
            origin.y+=size*.25;
            tilt=1.38+seed*.38;
            size*=.94;
          }
        }
        vec3 v=cameraPosition-origin;
        distanceToEye=length(v);
        if(cluster)coverage*=1.-smoothstep(175.,235.,distanceToEye);
        if(coverage==0.){gl_Position=vec4(2.,2.,2.,1.);return;}
        vec3 x=vec3(cos(angle),0.,sin(angle));
        vec3 y=vec3(-x.z*sin(tilt),cos(tilt),x.x*sin(tilt));
        vec3 pos=origin+size*(position.x*x+position.y*y);
        col=gain*tint*(ambient*.76+sunColor*.5*(1.-darkness*.68));
        mapUV=vec2((uv.x+tile)*.25,uv.y);
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
    fragmentShader:`
      uniform sampler2D atlas;
      varying vec3 col;
      varying vec2 mapUV;
      varying float distanceToEye, coverage;
      ${atmosphere}
      void main(){
        vec4 t=texture2D(atlas,mapUV);
        if(coverage<1.&&coverage<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;
        float edge=abs(fract(mapUV.x*4.)-.5);
        if(t.a*(1.-smoothstep(.456,.49,edge))<.42)discard;
        if(mapUV.x<.75&&mapUV.y<.39&&distanceToEye<132.&&t.r-t.b>.042)discard;
        vec3 leaves=col*pow(t.r*1.94,1.6);
        if(t.r-t.b>.045)leaves=vec3(.18,.098,.043)*(.18+length(col))*(.8+.35*sin(mapUV.x*1500.));
        gl_FragColor=vec4(fogged(leaves,distanceToEye),1.);
        #include <colorspace_fragment>
      }`
  })
  const colors=[0x5f8a33,0x658543,0x477239,0x4d7633,0x87a445,0x738e34,0x45784d,0xa0a543,0xca6729,0xb23823]
  const palette=colors.map(c=>new T.Color(c))
  const nearTiles=new Map<number,number[]>()
  const main=new Float32Array(trees.length/3*8)
  for(let j=0;j<trees.length;j+=3) {
    const x=trees[j],z=trees[j+1],h=trees[j+2]
    const c=palette[Math.floor(rng()*palette.length)]
    const tile=Math.floor(x/320)*50+Math.floor(z/320)
    if(!nearTiles.has(tile))nearTiles.set(tile,[])
    const base=elevation(x,z)
    main.set([x,base+h*.5,z,c.r,c.g,c.b,h,Math.floor(rng()*3)],j/3*8)
    nearTiles.get(tile)!.push(x,base+h*.5,z,c.r,c.g,c.b,h,3+rng())
  }
  const plane=new T.PlaneGeometry(1,1)
  function batch(values:Float32Array,copies=1) {
    const g=new T.InstancedBufferGeometry()
    g.setIndex(plane.index)
    g.setAttribute('position',plane.attributes.position)
    g.setAttribute('uv',plane.attributes.uv)
    const buffer=new T.InstancedInterleavedBuffer(values,8,copies)
    g.setAttribute('center',new T.InterleavedBufferAttribute(buffer,3,0))
    g.setAttribute('tint',new T.InterleavedBufferAttribute(buffer,3,3))
    g.setAttribute('spec',new T.InterleavedBufferAttribute(buffer,2,6))
    g.instanceCount=values.length/8*copies
    const mesh=new T.Mesh(g,material)
    mesh.frustumCulled=false
    group.add(mesh)
    return mesh
  }
  const bark=wood(trees,main,atlas,u)
  group.add(bark.trunks,bark.crowns)
  const canopy=batch(main,3)
  const close=Array.from(nearTiles,([id,values])=>({
    x:Math.round(id/50)*320+160,z:(id-50*Math.round(id/50))*320+160,mesh:batch(Float32Array.from(values),7)
  }))
  function update(eye:T.Vector3){
    bark.update(eye)
    for(const {x,z,mesh} of close)mesh.visible=(x-eye.x)**2+(z-eye.z)**2+eye.y**2<480**2
  }
  return {group,update,canopy}
}

// The crown atlas is inexpensive enough for the skyline. At pedestrian scale
// a flared trunk with forked branches holds it up from every viewing angle.
function wood(trees:number[],main:Float32Array,atlas:T.Texture,light:Lighting) {
  const rng=random(9182),pts:number[]=[],normals:number[]=[],uv:number[]=[],faces:number[]=[]
  const up=new T.Vector3(0,1,0)
  function taper(a:T.Vector3,b:T.Vector3,r:number,R:number,sides:number,rough=0){
    const along=b.clone().sub(a).normalize()
    const u=new T.Vector3(1,0,0)
    if(Math.abs(up.dot(along))<.998)u.crossVectors(up,along).normalize()
    const v=new T.Vector3().crossVectors(along,u)
    const start=pts.length/3
    for(let i=0;i<=sides;i++){
      const t=i/sides*Math.PI*2
      const n=u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v,Math.sin(t))
      const rr=r*(1+rough*Math.sin(t*5))
      for(const [base,radius] of [[a,rr],[b,R]] as const){
        const pos=base.clone().addScaledVector(n,radius)
        pts.push(pos.x,pos.y,pos.z)
        normals.push(n.x,n.y,n.z)
        uv.push(i/sides,base.y)
      }
      if(i<sides){
        const j=start+i*2
        faces.push(j,j+2,j+1,j+1,j+2,j+3)
      }
    }
  }
  const V=T.Vector3
  const foot=new V(0,0,0), base=new V(0,.053,0), stem=new V(-.004,.21,.003),fork=new V(.006,.40,0)
  taper(foot,base,.037,.022,14,.28)
  taper(base,stem,.022,.019,14)
  taper(stem,fork,.019,.012,14)
  taper(fork,new V(-.036,.62,.042),.012,.002,8)
  for(let i=0;i<8;i++){
    const a=2.4*i
    const begin=stem.clone().lerp(fork,i/8)
    const elbow=begin.clone().add(new V(Math.cos(a)*.07,.13,Math.sin(a)*.07))
    taper(begin,elbow,.0098,.0065,7)
    for(const s of [-1,1]){
      const tip=elbow.clone().add(new V(Math.cos(a+s*.42)*.157,.15+rng()*.073,Math.sin(a+s*.42)*.157))
      taper(elbow,tip,.0064,.001,5)
    }
  }
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  shape.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  shape.setIndex(faces)
  const material=new T.ShaderMaterial({
    uniforms:light,side:T.DoubleSide,
    vertexShader:`
      varying vec3 norm;
      varying vec2 st;
      varying vec3 pos;
      void main(){
        vec4 p=instanceMatrix*vec4(position,1.);
        pos=p.xyz;
        st=vec2(uv.x*4.,uv.y*15.);
        norm=normalize(mat3(instanceMatrix)*normal);
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      uniform vec3 sunColor,ambient,sunDir;
      uniform sampler2D grain;
      uniform float darkness;
      varying vec3 norm,pos;
      varying vec2 st;
      ${atmosphere}
      void main(){
        float mark=texture2D(grain,st*vec2(.063,.013)).r;
        float ridge=texture2D(grain,st*vec2(.27,.036)+mark*.015).r;
        float fleck=texture2D(grain,st*vec2(.48,.19)).r;
        float ao=.53+.47*smoothstep(.0,1.2,st.y);
        vec3 bark=mix(vec3(.055,.034,.028),vec3(.29,.214,.14),.5*mark+.34*ridge+.16*fleck);
        vec3 l=ambient*.76+sunColor*.48*max(0.,dot(norm,sunDir))*(1.-darkness*.6);
        gl_FragColor=vec4(fogged(bark*l*ao*(.55+ridge),length(cameraPosition-pos)),1.);
        #include <colorspace_fragment>
      }`
  })
  const trunks=new T.InstancedMesh(shape,material,1100)
  trunks.instanceMatrix.setUsage(T.DynamicDrawUsage)
  trunks.frustumCulled=false
  // Share one instance transform for each crown and trunk. Neither is
  // rebuilt or reoriented as the eye passes it or nearby tiles change.
  const crowns=new T.InstancedMesh(crownGeometry(),crownMaterial(atlas,light),0)
  crowns.name='Leaf clusters'
  trunks.name='Tree trunks'
  crowns.instanceMatrix=trunks.instanceMatrix
  crowns.instanceColor=new T.InstancedBufferAttribute(new Float32Array(trunks.count*3),3)
  crowns.instanceColor.setUsage(T.DynamicDrawUsage)
  crowns.frustumCulled=false
  const grid=new Map<number,number[]>()
  const tile=(x:number,z:number)=>Math.floor(x/80)*1024+Math.floor(z/80)
  for(let i=0;i<trees.length;i+=3){
    const key=tile(trees[i],trees[i+1])
    if(!grid.has(key))grid.set(key,[])
    grid.get(key)!.push(i)
  }
  const last=new T.Vector3(Infinity,0,0)
  const matrix=new T.Matrix4()
  function update(eye:T.Vector3){
    if(last.distanceToSquared(eye)<8)return
    last.copy(eye)
    let count=0
    for(let x=eye.x-160;x<=eye.x+160;x+=80)for(let z=eye.z-160;z<=eye.z+160;z+=80){
      const indices=grid.get(tile(x,z))
      if(!indices)continue
      for(const i of indices){
        const x=trees[i],z=trees[i+1],h=trees[i+2]
        const base=elevation(x,z)
        if((eye.x-x)**2+(eye.z-z)**2+(eye.y-base)**2>140**2||count>=trunks.instanceMatrix.count)continue
        const a=i*1.634, s=Math.sin(a)*h,c=Math.cos(a)*h
        matrix.set(c,0,s,x,0,h,0,base,-s,0,c,z,0,0,0,1)
        const k=i/3*8+3
        crowns.instanceColor!.setXYZ(count,main[k],main[k+1],main[k+2])
        trunks.setMatrixAt(count++,matrix)
      }
    }
    trunks.count=crowns.count=count
    trunks.visible=crowns.visible=count>0
    crowns.instanceColor!.needsUpdate=true
    trunks.instanceMatrix.needsUpdate=true
  }
  return {trunks,crowns,update}
}
