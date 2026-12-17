import * as T from 'three'
import { random, type Building } from './data.ts'
import { detailTiles } from './detailTiles.ts'
import { model } from './traffic/models.ts'
import { contains } from './navigation.ts'
import { atmosphere, type Lighting } from './sky.ts'

type Corner = [number, number]
type Edge = [number, number, number, number]
type Patch = { x:number; z:number; width:number; depth:number }
type Tile = { boxes:number[]; shadows:number[]; cars:number[] }
type Block = { bounds:T.Box3; lots:{b:Building; area:number}[] }
type Roof = { bounds:T.Sphere; b:Building; finish:number }
const range=600
const tileSize = 140
const stride = 10
const parapet = 0, plantRoom = 1, condenser = 2, duct = 3, skylight = 4, vent = 5, deck = 6, lamp = 7

// Roof finishes around the Oval, Fisher and the athletics district, based on
// the City's 2025 aerial imagery. The elevation profiles are approximations.
const finishes = new Map<string,number>()
for (const id of [308409362,308409068,4150873,308409218,14142691,308408824,4150869,890100138]) finishes.set('a'+id,0x9e5440)
for (const id of [308409450,308409474,308409528,308409618,317485006,308408904,312675338,308409246,13237847]) finishes.set('a'+id,0x527378)
for (const id of [280677878,308408730,308408790,308409346,317368304]) finishes.set('a'+id,0x535961)
for (const id of [308408840,308409290,308409532,308408916]) finishes.set('a'+id,0xc0c4c8)

function edgesOf(b:Building) {
  const edges: Edge[] = []
  let start = 0
  for (const end of [...b.holes,b.p.length/2]) {
    for (let k=start; k<end; k++) {
      const j = k+1===end ? start : k+1
      edges.push([b.p[k*2],b.p[k*2+1],b.p[j*2],b.p[j*2+1]])
    }
    start = end
  }
  return edges
}

// Reject every rectangle hit by a boundary, including a courtyard entirely
// enclosed by it. Testing just its four corners would miss re-entrant walls.
function fits(b:Building, edges:Edge[], x:number, z:number, u:number, v:number, w:number, d:number) {
  if (!contains(b,x,z)) return false
  for (const [ax,az,bx,bz] of edges) {
    const px=(ax-x)*u+(az-z)*v, qx=(bx-x)*u+(bz-z)*v
    if (px>w&&qx>w || px< -w&&qx< -w) continue
    const pz=(az-z)*u-(ax-x)*v, qz=(bz-z)*u-(bx-x)*v
    if (pz>d&&qz>d || pz< -d&&qz< -d) continue
    // Remaining separating axis is the normal of the boundary segment.
    if (Math.abs(px*qz-qx*pz) <= w*Math.abs(qz-pz)+d*Math.abs(qx-px)) return false
  }
  return true
}

// Split the original OSM roof triangulation and lift its vertices by their
// distance from the eaves. Shared edges split identically on adjacent faces.
function pitchedRoof(b:Building, roofY:number, edges:Edge[], color:number, lighting:Lighting) {
  const verts:number[]=[]
  const gym=color===0xc0c4c8
  const resolution=gym?5:3.8
  const longest=edges.reduce((a,b)=>Math.hypot(a[0]-a[2],a[1]-a[3])>Math.hypot(b[0]-b[2],b[1]-b[3])?a:b)
  const axis=new T.Vector2(longest[2]-longest[0],longest[3]-longest[1]).normalize()
  const sample = ([x,z]:Corner)=>{
    let min=Infinity
    for (const [a,c,d,e] of edges) {
      const dx=d-a,dz=e-c
      const k=Math.min(1,Math.max(0,((x-a)*dx+(z-c)*dz)/(dx*dx+dz*dz||1)))
      min=Math.min(min,(x-a-k*dx)**2+(z-c-k*dz)**2)
    }
    verts.push(x,roofY+.06+Math.min(gym?8:4.7,Math.sqrt(min)*(gym?.25:.57)),z)
  }
  const lengthSq = (a:Corner,b:Corner)=>(a[0]-b[0])**2+(a[1]-b[1])**2
  function split(a:Corner,b:Corner,c:Corner) {
    const ab=lengthSq(a,b),bc=lengthSq(b,c),ca=lengthSq(c,a)
    if (Math.max(ab,bc,ca)<=resolution**2) {
      sample(a);sample(b);sample(c)
      return
    }
    if (bc>ab&&bc>=ca) [a,b,c]=[b,c,a]
    else if (ca>ab&&ca>bc) [a,b,c]=[c,a,b]
    const mid:Corner=[(a[0]+b[0])*.5,(a[1]+b[1])*.5]
    split(a,mid,c)
    split(mid,b,c)
  }
  const point=(i:number):Corner=>[b.p[2*i],b.p[2*i+1]]
  if(gym && edges.length===4) {
    // French Field House has a shallow central ridge and closed gable ends.
    const start=edges.indexOf(longest)
    const [a,c,d,e]=[0,1,2,3].map(i=>point((start+i)%4))
    const low=([x,z]:Corner)=>[x,roofY+.01,z]
    const high=([x,z]:Corner,[u,v]:Corner)=>[(x+u)*.5,roofY+6,(z+v)*.5]
    const left=high(a,e),right=high(c,d)
    for(const [s,t,l,r] of [[low(a),low(c),left,right],[low(d),low(e),right,left]]) {
      verts.push(...s,...t,...l,...t,...r,...l)
    }
    verts.push(...low(e),...low(a),...left,...low(c),...low(d),...right)
  } else {
    for(let j=0;j<b.i.length;j+=3) split(point(b.i[j]),point(b.i[j+1]),point(b.i[j+2]))
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geometry.computeBoundingSphere()
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{...lighting,axis:{value:axis},finish:{value:new T.Color(color)}},
    vertexShader:`
      varying vec3 world;
      void main(){world=position; gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}
    `,
    fragmentShader:`
      varying vec3 world;
      uniform vec3 finish,ambient,sunDir,sunColor;
      uniform vec2 axis;
      uniform float darkness;
      uniform sampler2D grain;
      ${atmosphere}
      void main(){
        vec3 n=normalize(cross(dFdx(world),dFdy(world)));
        float d=length(cameraPosition-world);
        float scale=texture2D(grain,world.xz*.028).r;
        vec2 run=vec2(dot(axis,world.xz),dot(vec2(-axis.y,axis.x),world.xz));
        float align=step(abs(dot(n.xz,axis)),abs(dot(n.xz,vec2(-axis.y,axis.x))));
        float strip=mix(run.y,run.x,align);
        float seam=abs(fract(strip*.82)-.5);
        float ref=max(.002,fwidth(strip)*.55);
        float rib=(1.-smoothstep(.03-ref,.03+ref,seam))*(1.-smoothstep(.32,.96,ref));
        float shingle=1.-.18*step(.79,fract(world.y*8.))*(1.-smoothstep(25.,120.,d))-.24*rib;

        vec3 rgb=finish*(.85+.27*scale)*shingle*(.75*ambient+sunColor*max(0.,dot(n,sunDir))*(1.-darkness*.52));
        gl_FragColor=vec4(fogged(rgb,d),1.);
        #include <colorspace_fragment>
      }
    `
  })
  return new T.Mesh(geometry,material)
}

function populate(b:Building, roofY:number, edges:Edge[], area:number, tile:Tile) {
  const rng=random(Number(b.id.slice(1)))
  const garage=b.s===3
  let longest=0, ux=1, uz=0
  const rim=garage?1.07:.32+.4*rng()
  const hue=rng()
  for (const [x,z,a,c] of edges) {
    const len=Math.hypot(a-x,c-z)
    if (len<1.35) continue
    const u=(a-x)/len, v=(c-z)/len
    if (len>longest) { longest=len;ux=u;uz=v }
    const cx=(a+x)*.5-v*.19,cz=(c+z)*.5+u*.19
    const width=len-.5
    if (fits(b,edges,cx,cz,u,v,width/2,.155))
      tile.boxes.push(cx,roofY,cz,width,rim,.31,u,v,parapet,hue)
  }

  // Work in the building's principal wall coordinates for aligned assemblies.
  const fromLocal=(x:number,z:number):Corner=>[x*ux-z*uz,x*uz+z*ux]
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
  for (const [x,z] of edges) {
    const q=x*ux+z*uz, r=z*ux-x*uz
    left=Math.min(left,q);right=Math.max(right,q)
    top=Math.min(top,r);bottom=Math.max(bottom,r)
  }
  const occupied:Patch[]=[]
  const box=(x:number,z:number,y:number,w:number,h:number,d:number,type:number,shade=rng())=>{
    const [a,c]=fromLocal(x,z)
    tile.boxes.push(a,roofY+y,c,w,h,d,ux,uz,type,shade)
    if (y===0) tile.shadows.push(a,roofY+.035,c,w+.96,h,d+.96,ux,uz,type,shade)
  }
  function reserve(x:number,z:number,width:number,depth:number) {
    if (occupied.some(p=>Math.abs(x-p.x)<(width+p.width)*.5 && Math.abs(z-p.z)<(depth+p.depth)*.5)) return false
    const [a,c]=fromLocal(x,z)
    if (!fits(b,edges,a,c,ux,uz,width*.5,depth*.5)) return false
    occupied.push({x,z,width,depth})
    return true
  }
  if (garage) {
    // A parking deck has rows of paint and stair cores instead of central plant.
    const occupancy=.06+.31*rng()
    for(let z=top+6;z<bottom;z+=16){
      for(let x=left+5;x<right-4;x+=8.1){
        if(!reserve(x,z,8.09,10.4)) continue
        let mask=0
        for(let slot=0;slot<6;slot++) {
          if(rng()>occupancy)continue
          mask|=1<<slot
          const [a,c]=fromLocal(x+(slot%3-1)*2.7,z+(slot<3?-2.55:2.55))
          const sign=rng()>.5?1:-1
          tile.cars.push(a,roofY,c,ux*sign,uz*sign,rng())
        }
        if(Math.round((x-left-5)/8.1)%3===1) {
          // Put light standards on the center stripe between the two rows.
          box(x,z,.01,.15,4.72,.15,parapet,.22)
          box(x,z,4.73,.48,.17,1.55,lamp)
          mask|=64
        }
        const [a,c]=fromLocal(x,z)
        tile.shadows.push(a,roofY+.032,c,8.09,.01,10.3,ux,uz,deck,mask)
      }
    }
  }
  const count=garage?2:Math.min(18,1+Math.floor(area/470))
  const rowWidth=2.1+rng()*.75
  for (let i=0;i<count;i++) {
    const firstRoom=garage || (i===0 && area>800)
    const kind=firstRoom ? plantRoom : (i===1||rng()<.55) ? condenser : rng()<.45 ? skylight : vent
    const w=kind===plantRoom?(garage?5:8+rng()*5):kind===vent?1.45:rowWidth*(2+Math.floor(rng()*2))
    const d=kind===plantRoom?(garage?4:5+rng()*2.6):kind===vent?1.45:rowWidth
    const h=kind===plantRoom?2.8+rng()*1.35:kind===condenser?1.55:kind===vent?.73:.52
    for(let trial=0;trial<12;trial++) {
      const x=T.MathUtils.lerp(left,right,rng()),z=T.MathUtils.lerp(top,bottom,rng())
      if(!reserve(x,z,w+2,d+2)) continue
      box(x,z,0,w,h,d,kind)
      if(kind===plantRoom&&!garage) {
        box(x,z,h,w*.72,.94,d*.42,condenser)
      } else if (kind===condenser) {
        const span=2.4+rng()*3
        const dz=z+(d+span)*.5
        if(reserve(x,dz+.27,1.8,span-1.5)) {
          // Connect a sheet-metal return duct directly to the unit.
          box(x,dz-.58,0,.78,.76,span-1.16,duct)
          box(x,dz+span*.5-1.48,.76,.78,.18,.51,vent)
        }
      }
      break
    }
  }
}

const vertex = `
  attribute vec3 center,extent;
  attribute vec4 detail;
  varying vec3 world,local,size;
  varying vec2 style;
  void main() {
    local=position*extent;
    world=center+vec3(detail.x*local.x-detail.y*local.z,local.y,detail.y*local.x+detail.x*local.z);
    size=extent;
    style=detail.zw;
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }
`

const shadow = `
  varying vec3 local,size;
  varying vec2 style;
  uniform float darkness;
  void main() {
    vec2 edge=size.xz*.5-abs(local.xz);
    float ao=smoothstep(0.,.63,min(edge.x,edge.y));
    gl_FragColor=vec4(.002,.004,.007,.74*ao);
    if (style.x>5.5) {
      vec2 stall = vec2((local.x+4.05)/2.7,local.z/5.2+1.);
      float slot = floor(stall.x)+3.*floor(stall.y);
      float occupied = mod(floor(style.y/exp2(slot)),2.);
      vec2 q=abs(fract(stall)-.5);
      float wear=smoothstep(.35,.49,q.x);
      float line = min((.5-q.x)*2.7,abs(local.z));
      float aa = max(.002,.5*fwidth(line));
      float paint=(1.-smoothstep(.065-aa,.065+aa,line))*min(1.,.18/aa);
      float shade=occupied*(1.-wear)*(1.-smoothstep(.36,.5,q.y));
      vec3 amber=mix(vec3(.95,.64,.18),vec3(.14,.12,.07),darkness);
      gl_FragColor=vec4(mix(vec3(.004),amber,paint),mix(.055+.81*shade,.89,paint));
      float pool=step(63.5,style.y)*darkness*(1.-smoothstep(.0,4.2,length(local.xz)));
      gl_FragColor.rgb+=vec3(.42,.23,.114)*pool;
      gl_FragColor.a=max(gl_FragColor.a,.42*pool);
    }
    #include <colorspace_fragment>
  }
`

const surface = `
  varying vec3 world,local,size;
  varying vec2 style;
  uniform vec3 ambient,sunDir,sunColor;
  uniform float darkness;
  ${atmosphere}
  float grille(float p,float freq) {
    float fade=1.-smoothstep(.16,.47,fwidth(p)*freq);
    return 1.-.44*fade*smoothstep(.55,.80,fract(p*freq));
  }
  void main() {
    vec3 n=normalize(cross(dFdx(world),dFdy(world)));
    float d=length(cameraPosition-world), kind=style.x;
    float y=local.y/size.y;
    vec3 c=mix(vec3(.30,.31,.32),vec3(.63,.61,.54),style.y);
    float across=local.x+local.z;
    float glass=0.;
    if(kind>6.5) {
      c=vec3(.18,.18,.19);
    } else if(kind<.5) {
      if(y<.998)c*=.52;
    } else if(y>.998) {
      if(kind<1.5) {
        c*=grille(local.x,1.32);
      } else if(kind<2.5 || kind>4.5) {
        // Repeated condenser fans or a single roof-mounted extractor.
        float count=max(1.,floor(size.x/size.z+.5));
        vec2 p=vec2(fract((local.x/size.x+.5)*count)-.5,local.z/size.z);
        float r=length(p);
        if(r<.42) {
          float spokes=cos(atan(p.y,p.x)*10.);
          float grill=grille(r,25.);
          c*=r<.07?.58:r>.35?.68:(.13+.14*step(.35,spokes))*grill;
        }
      } else if(kind<3.5) {
        c*=grille(local.z,1.15);
      } else {
        c=vec3(.085,.16,.23)*grille(local.x,.88);
        glass=1.;
      }
    } else {
      float rim=smoothstep(.88,.92,y);
      if(kind<1.5) {
        bool opening=abs(local.x)<size.x*.33&&y>.21&&y<.76;
        c*=opening?.30*grille(local.y,9.):grille(across,.85);
      } else if(kind<2.5) c*=.32*grille(local.y,10.);
      else if(kind>3.5) c*=.39;
      c=mix(c,vec3(.48,.50,.55),rim);
      c*=.38+.6*smoothstep(.0,.54,y);
    }
    vec3 rgb=c*(ambient*(.57+.2*n.y)+sunColor*max(0.,dot(n,sunDir))*(.93-.49*darkness));
    if (kind>6.5) rgb+=vec3(3.,2.3,1.46)*darkness;
    rgb+=glass*vec3(.74,.39,.13)*darkness*(.1+.45*style.y)*grille(local.x,.88);
    gl_FragColor=vec4(fogged(rgb,d),1.);
    #include <colorspace_fragment>
  }
`

function batch(source:T.BufferGeometry, capacity:number, lighting:Lighting, ao=false) {
  const geometry=new T.InstancedBufferGeometry()
  geometry.setIndex(source.index)
  geometry.setAttribute('position',source.attributes.position)
  const buffer=new T.InstancedInterleavedBuffer(new Float32Array(stride*capacity),stride)
  buffer.setUsage(T.DynamicDrawUsage)
  for(const [key,n,offset] of [['center',3,0],['extent',3,3],['detail',4,6]] as const){
    geometry.setAttribute(key,new T.InterleavedBufferAttribute(buffer,n,offset))
  }
  const material=new T.ShaderMaterial({
    uniforms:lighting,vertexShader:vertex,fragmentShader:ao?shadow:surface,
    transparent:ao,depthWrite:!ao,polygonOffset:ao,polygonOffsetFactor:-1,polygonOffsetUnits:-1
  })
  const mesh=new T.Mesh(geometry,material)
  mesh.frustumCulled=false
  geometry.instanceCount=0
  return {mesh,buffer,geometry}
}

export function createRooftops(data:Building[], excluded:Set<string>, lighting:Lighting) {
  const group=new T.Group()
  group.name='Roof plant, skylights and campus rooflines'
  const tiles=new Map<number,Block>()
  const roofs:Roof[]=[]
  const point=new T.Vector3()
  for(const b of data) {
    if(b.profile || b.gable || b.h<4 || b.minHeight || excluded.has(b.id)) continue
    // Scan the original rings without allocating the edge lists or testing
    // every mechanical unit against its surrounding walls until requested.
    let area=0, start=0
    for(let ring=0;ring<=b.holes.length;ring++){
      const end=2*(b.holes[ring]??b.p.length/2)
      for(let k=start;k<end;k+=2){
        const j=k+2===end?start:k+2
        area+=b.p[k]*b.p[j+1]-b.p[k+1]*b.p[j]
      }
      start=end
    }
    area*=.5
    if(area<290)continue
    const roofY=(b.base??0)+b.h
    const finish=finishes.get(b.id)
    if(finish){
      const box=new T.Box3()
      for(let i=0;i<b.p.length;i+=2)box.expandByPoint(point.set(b.p[i],roofY,b.p[i+1]))
      // Allow for a raised ridge. Once built the original mesh sphere
      // governs the exact draw distance.
      const bounds=box.getBoundingSphere(new T.Sphere())
      bounds.radius+=10
      roofs.push({bounds,b,finish})
      continue
    }
    const key=Math.floor(b.p[0]/tileSize)*100+Math.floor(b.p[1]/tileSize)
    if(!tiles.has(key))tiles.set(key,{bounds:new T.Box3(),lots:[]})
    const tile=tiles.get(key)!
    for(let i=0;i<b.p.length;i+=2)tile.bounds.expandByPoint(point.set(b.p[i],roofY,b.p[i+1]))
    tile.lots.push({b,area})
  }
  for(const tile of tiles.values())tile.bounds.expandByScalar(9)
  const blocks=detailTiles([...tiles.values()],range,({bounds,lots})=>{
    const tile:Tile={boxes:[],shadows:[],cars:[]}
    for(const {b,area} of lots)populate(b,(b.base??0)+b.h,edgesOf(b),area,tile)
    return {bounds,boxes:new Float32Array(tile.boxes),shadows:new Float32Array(tile.shadows),cars:tile.cars}
  })
  const sloped=detailTiles(roofs,range,({b,finish})=>{
    const roof=pitchedRoof(b,(b.base??0)+b.h,edgesOf(b),finish,lighting)
    group.add(roof)
    return roof
  },roof=>{
    group.remove(roof)
    roof.geometry.dispose()
    roof.material.dispose()
  })
  const boxes=batch(new T.BoxGeometry().translate(0,.5,0),9000,lighting)
  const shadows=batch(new T.PlaneGeometry().rotateX(-Math.PI/2),5000,lighting,true)
  const sedan=model(0,false)
  const enamel=new T.MeshPhongMaterial({vertexColors:true,shininess:31})
  const cars=new T.InstancedMesh(sedan.body,enamel,1500)
  const glass=new T.InstancedMesh(sedan.trim,enamel,1500)
  glass.instanceMatrix=cars.instanceMatrix
  glass.frustumCulled=cars.frustumCulled=false
  const paint=[0xeeece5,0xb6c2ca,0x6d767e,0x303e49,0x182331,0xedede9,0x194574,0xad3440].map(c=>new T.Color(c))
  const matrix=new T.Matrix4()
  group.add(cars,glass,boxes.mesh,shadows.mesh)
  const projection=new T.Matrix4(), frustum=new T.Frustum()
  const last=new T.Vector3(Infinity,Infinity,Infinity), rot=new T.Quaternion()
  let zoom=0
  function update(camera:T.PerspectiveCamera) {
    const eye=camera.position
    const nearby=blocks.update(eye)
    for (const roof of sloped.update(eye)) {
      const sphere=roof.geometry.boundingSphere!
      roof.visible=sphere.center.distanceToSquared(eye)<(range+sphere.radius)**2
    }
    if(last.distanceToSquared(eye)<4 && Math.abs(camera.quaternion.dot(rot))>.99994
      && camera.projectionMatrix.elements[0]===zoom) return
    last.copy(eye)
    rot.copy(camera.quaternion)
    zoom=camera.projectionMatrix.elements[0]
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    let solid=0,ao=0,nCars=0
    for(const tile of nearby) {
      if (tile.bounds.distanceToPoint(eye)>range||!frustum.intersectsBox(tile.bounds))continue
      if (solid+tile.boxes.length>boxes.buffer.array.length || ao+tile.shadows.length>shadows.buffer.array.length) continue
      boxes.buffer.array.set(tile.boxes,solid)
      shadows.buffer.array.set(tile.shadows,ao)
      for(let i=0;i<tile.cars.length&&nCars<cars.instanceMatrix.count;i+=6){
        const x=tile.cars[i],y=tile.cars[i+1],z=tile.cars[i+2]
        const u=tile.cars[i+3],v=tile.cars[i+4],c=tile.cars[i+5]
        matrix.set(u,0,-v,x, 0,1,0,y, v,0,u,z, 0,0,0,1)
        cars.setMatrixAt(nCars,matrix)
        cars.setColorAt(nCars++,paint[Math.floor(c*paint.length)])
      }
      solid+=tile.boxes.length
      ao+=tile.shadows.length
    }
    cars.count=glass.count=nCars
    cars.visible=glass.visible=nCars>0
    if(nCars&&cars.instanceColor){
      cars.instanceMatrix.needsUpdate=true
      cars.instanceColor.needsUpdate=true
    }
    for(const [target,count] of [[boxes,solid],[shadows,ao]] as const) {
      target.mesh.visible=count>0
      target.geometry.instanceCount=count/stride
      target.buffer.clearUpdateRanges()
      target.buffer.addUpdateRange(0,count)
      target.buffer.needsUpdate=true
    }
  }
  function preload(x:number,z:number){
    blocks.preload(x,z)
    sloped.preload(x,z)
  }
  return {group,update,preload}
}
