import * as T from 'three'
import type { City } from './data'
import { elevation } from './elevation'
import { ovalLawn } from './pedestrians/lawn'
import { personGeometry, cloth } from './pedestrians/model.ts'
import { routes, advance, type Walker } from './pedestrians/routes.ts'

type Footing=(side:number,z:number)=>number

// Two-link inverse kinematics. A planted shoe moves backward at the walker's speed
// during stance, then swings clear of the paving while the other leg bears weight.
function step(out:T.InstancedBufferAttribute,i:number,t:number,bob:number,rise:number,cross:number,side:number,footing?:Footing){
  const swing=Math.max(0,(t-.55)/.45)
  const reach=swing>0?swing*swing*(3-2*swing):1-t/.55
  const z=(reach-.5)*1.31*.55
  const heel=Math.max(0,1-Math.abs(t-.565)*9)
  const toe=Math.max(0,1-Math.min(t,1-t)*10)
  const lift=.138*Math.sin(Math.PI*swing)+.073*heel+.015*toe
  const pitch=.39*heel-.24*toe-Math.atan(rise)
  let ankle=.074+lift+z*rise+side*cross
  // A crest can change grade within one stride. Sample the front and back of
  // each close shoe so the sole stays above the paving even at those changes.
  if(footing){
    const s=Math.sin(pitch),c=Math.cos(pitch)
    ankle=Math.max(ankle,
      footing(side,z-.074*s+.193*c)+.074*c+.193*s,
      footing(side,z-.074*s-.071*c)+.074*c-.071*s)
  }
  const down=.90+bob-ankle
  const turn=Math.atan2(-z,down)
  const bend=Math.acos(Math.min(1,Math.hypot(z,down)/.88))
  out.setXYZW(i,turn-bend,turn+bend,pitch,.305*Math.cos(t*Math.PI*2)+.10)
}

// Ease around the viewer along a lane normal. Retain the chosen side through
// the encounter so a small camera movement doesn't reverse the walker's turn.
function passPlayer(w:Walker,eye:T.Vector3,dt:number,clear:(x:number,z:number)=>boolean){
  const dx=w.x-eye.x,dz=w.z-eye.z
  if(dx*dx+dz*dz>12){w.dodge=0;return}
  const x=Math.cos(w.yaw),z=-Math.sin(w.yaw)
  const lateral=dx*x+dz*z,along=dz*x-dx*z
  const side=Math.abs(w.dodge)>.05?Math.sign(w.dodge):lateral>.04?1:-1
  const ease=1-T.MathUtils.smoothstep(Math.abs(along),.72,along<0?3.2:2.35)
  const desired=side*Math.max(0,.94-Math.abs(lateral))*ease
  w.dodge+=(desired-w.dodge)*(1-Math.exp(-dt*7.5))
  while(Math.abs(w.dodge)>.018){
    const a=w.x+x*w.dodge,b=w.z+z*w.dodge
    if(clear(a,b)){w.x=a;w.z=b;return}
    w.dodge*=.5
  }
}

function crowd(level:number,capacity:number,material:T.MeshLambertMaterial){
  const shape=personGeometry(level)
  const attribute=(name:string)=>{
    const attr=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4)
    attr.setUsage(T.DynamicDrawUsage)
    shape.setAttribute(name,attr)
    return attr
  }
  const pose=attribute('pose'),left=attribute('leftStep'),right=attribute('rightStep'),outfit=attribute('outfit')
  const mesh=new T.InstancedMesh(shape,material,capacity)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.frustumCulled=false
  mesh.count=0
  const matrix=new T.Matrix4()
  function draw(w:Walker,base:number,pad:number,dx:number,dz:number){
    const i=mesh.count++, t=w.cycle
    const h=w.height,b=w.build,c=Math.cos(w.yaw),s=Math.sin(w.yaw)
    // Keep the spine upright, solve each foot against the local tangent plane.
    const rise=s*dx+c*dz,cross=.093*(c*dx-s*dz)*b/h
    const bob=.017-.029*Math.cos(t*Math.PI*4)-Math.min(.12,.33*Math.abs(rise)+Math.abs(cross))
    const footing:Footing|undefined=level===0?(side,z)=>{
      const x=.093*b*side
      return (elevation(w.x+c*x+s*h*z,w.z-s*x+c*h*z)-base)/h
    }:undefined
    step(left,i,(t+.5)%1,bob,rise,cross,-1,footing)
    step(right,i,t,bob,rise,cross,1,footing)
    pose.setXYZW(i,bob,.11*Math.cos(t*Math.PI*2),w.long,w.pack)
    outfit.setXYZW(i,w.skin,w.hair,w.coat,w.pants)
    matrix.set(c*b,0,s*h,w.x, 0,h,0,base+pad, -s*b,0,c*h,w.z, 0,0,0,1)
    mesh.setMatrixAt(i,matrix)
  }
  function upload(){
    if(mesh.count)for(const a of [pose,left,right,outfit,mesh.instanceMatrix])a.needsUpdate=true
    mesh.visible=mesh.count>0
  }
  return {mesh,draw,upload,capacity}
}

export function createPedestrians(city:City,occupied?:(x:number,z:number)=>boolean){
  const group=new T.Group()
  group.name='Pedestrians'
  const network=routes(city,occupied)
  const lawn=ovalLawn(city,occupied)
  group.add(lawn.group)
  const visible:Walker[]=[]
  const material=cloth()
  const models=[11,72,300].map((capacity,i)=>crowd(i,capacity,material))
  const capacity=models.reduce((n,m)=>n+m.capacity,0)
  const shade=new T.PlaneGeometry(1,1,2,2).rotateX(-Math.PI/2)
  const contour=new T.InstancedBufferAttribute(new Float32Array(capacity*9),9)
  contour.setUsage(T.DynamicDrawUsage)
  shade.setAttribute('contour',contour)
  const shadowMaterial=new T.ShaderMaterial({
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
    vertexShader:`attribute mat3 contour; varying vec2 local; varying float coverage;
      void main(){
        local=uv-.5;
        vec3 eye=cameraPosition-instanceMatrix[3].xyz+vec3(.24,0.,-.37);
        eye.y-=clamp(eye.y,.12,1.83);
        coverage=smoothstep(.39,.83,length(eye));
        vec4 point=instanceMatrix*vec4(position,1.);
        point.y+=contour[gl_VertexID/3][gl_VertexID%3];
        gl_Position=projectionMatrix*modelViewMatrix*point;
      }`,
    fragmentShader:`varying vec2 local; varying float coverage;
      void main(){
        float contact=1.-smoothstep(.01,.45,length(local-vec2(0.,-.19))*1.8);
        float projected=1.-smoothstep(.14,.5,length(local));
        gl_FragColor=vec4(.012,.009,.016,(contact*.38+projected*.27)*coverage);
      }`,
  })
  const shadows=new T.InstancedMesh(shade,shadowMaterial,capacity)
  shadows.frustumCulled=false
  shadows.instanceMatrix.setUsage(T.DynamicDrawUsage)
  group.add(shadows,...models.map(m=>m.mesh))

  const frustum=new T.Frustum(),matrix=new T.Matrix4()
  const sphere=new T.Sphere(new T.Vector3(),1.2)
  let time=0
  function update(camera:T.Camera,dt:number,darkness=0,isWalking?:boolean){
    time+=Math.min(dt,.1)
    const eye=camera.position
    const altitude=eye.y-elevation(eye.x,eye.z)
    const onFoot=isWalking??(altitude<2.3)
    group.visible=altitude<350
    if(!group.visible)return
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    visible.length=0
    for(const r of network.nearby(eye.x,eye.z)){
      if((r.x-eye.x)**2+(r.z-eye.z)**2>(300+r.radius)**2)continue
      for(const w of r.walkers){
        advance(r,time,w)
        if(onFoot)passPlayer(w,eye,dt,network.clear)
        else w.dodge=0
        sphere.center.set(w.x,elevation(w.x,w.z)+.9,w.z)
        w.distance2=sphere.center.distanceToSquared(eye)
        if(w.distance2>=90000||!frustum.intersectsSphere(sphere))continue
        visible.push(w)
      }
    }
    visible.sort((a,b)=>a.distance2-b.distance2)
    // Independent sidewalks occasionally intersect. Separate the nearest walkers
    // within their lane width instead of letting shoulders pass through one another.
    for(let i=0;i<visible.length&&visible[i].distance2<6400;i++){
      const a=visible[i]
      for(let j=i+1;j<visible.length&&visible[j].distance2<6400;j++){
        const b=visible[j],dx=b.x-a.x,dz=b.z-a.z,d2=dx*dx+dz*dz
        if(d2>.61**2||d2===0)continue
        const separation=.305/Math.sqrt(d2)-.5
        const rx=dx*separation,rz=dz*separation
        if(!occupied?.(a.x-rx,a.z-rz)){a.x-=rx;a.z-=rz}
        if(!occupied?.(b.x+rx,b.z+rz)){b.x+=rx;b.z+=rz}
      }
    }
    shadows.count=0
    for(const model of models)model.mesh.count=0
    for(const w of visible){
      if(onFoot&&(w.x-eye.x)**2+(w.z-eye.z)**2<.39**2)continue
      const level=w.distance2<30**2?0:w.distance2<112**2?1:2
      let model=models[level]
      if(model.mesh.count>=model.capacity)model=models[level+1]
      if(!model||model.mesh.count>=model.capacity)break
      const {x,z}=w
      const longWalk=x>-186&&x<182&&Math.abs(z+1622.2+.1557*x)<2.25
      const pad=longWalk?.047:.016
      const dx=elevation(x+.5,z)-elevation(x-.5,z),dz=elevation(x,z+.5)-elevation(x,z-.5)
      model.draw(w,elevation(x,z),pad,dx,dz)
      // Drape each shadow over the two-metre terrain grid, including breaks
      // in the slope along riverbanks where a single flat quad would clip.
      const cx=x+.24,cz=z-.37,ground=elevation(cx,cz)
      matrix.set(.72,0,-1.13,cx, 0,1,0,ground+pad+.014, .46,0,1.76,cz, 0,0,0,1)
      for(let k=0;k<9;k++){
        const u=(k%3-1)*.5,v=(Math.floor(k/3)-1)*.5
        const height=elevation(cx+.72*u-1.13*v,cz+.46*u+1.76*v)
        contour.array[9*shadows.count+k]=height-ground
      }
      shadows.setMatrixAt(shadows.count++,matrix)
    }
    shadows.instanceMatrix.needsUpdate=contour.needsUpdate=true
    let cost=shadows.count*8
    for(const model of models){
      model.upload()
      cost+=model.mesh.count*model.mesh.geometry.index!.count/3
    }
    lawn.update(eye,frustum,time,darkness,Math.min(37000,79700-cost))
  }
  return {group,update}
}
