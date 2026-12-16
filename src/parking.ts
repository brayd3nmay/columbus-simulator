import * as T from 'three'
import { random, type City } from './data'
import { elevation } from './elevation'
import { heightShader, heightUniforms } from './heightMap'
import { model } from './traffic/models'
import { innovationParking } from './landmarks/innovation/parking'

const stallWidth = 2.75
const skew = .14
const cellSize = 96
const range = 530
const paints = [
  0xeaeff3, 0xf5f4eb, 0xf1f5f7, 0xc6cbd0, 0xb9b6ac, 0x94a2b0, 0x696c73,
  0x4b535e, 0x767d84, 0x1d232a, 0x111320, 0x191c23, 0x1f2c40, 0x223d66,
  0x315d8a, 0x4580a1, 0x414c42, 0x8f1c22, 0xac2330, 0xd82032, 0xd19050,
].map(c => new T.Color(c))

// Coverage-based stripes stay crisp in high views. The same decal handles the
// contact shadow and tire wear, following the terrain along each stripe.
function markings() {
  return new T.ShaderMaterial({
    uniforms: { ...heightUniforms, night: {value: 0} },
    transparent: true, depthWrite: false, polygonOffset: true,
    polygonOffsetFactor: -1, polygonOffsetUnits: -2,
    vertexShader: `
      ${heightShader}
      varying vec2 stall;
      varying float occupied, fade;
      void main() {
        stall = position.xz;
        occupied = instanceColor.r;
        fade = instanceColor.g;
        vec3 p = position;
        p.x += ${skew} * p.z;
        vec4 world = instanceMatrix * vec4(p,1.);
        world.y = groundAt(world.xz) + .024;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: `
      varying vec2 stall;
      varying float occupied, fade;
      uniform float night;
      void main() {
        vec2 xy = abs(stall);
        vec2 dist = vec2(1.375 - xy.x, 2.60 - stall.y);
        vec2 aa = max(fwidth(stall), vec2(.0001));
        vec2 lines = clamp((vec2(.065,.115)-dist)/aa + .5, 0., 1.);
        float paint = max(lines.x,lines.y);
        float tire = 1.-smoothstep(.05,.3,abs(xy.x-.72));
        float shadow = (1.-smoothstep(.8,1.35,xy.x)) * (1.-smoothstep(1.8,2.65,xy.y));
        float shade = .07 + tire*.09 + shadow*occupied*.74;
        vec3 chalk = mix(vec3(.60,.58,.5), vec3(.135,.15,.176), night);
        gl_FragColor = vec4(mix(vec3(.005,.005,.009),chalk,paint),mix(shade,.85,paint)*fade);
        #include <colorspace_fragment>
      }
    `,
  })
}

type Stall = {
  x: number; z: number; dx: number; dz: number
  cx: number; cz: number; ux: number; uz: number
  color: T.Color; suv: boolean; occupied: boolean
}
type Cell = {bounds: T.Box3, spaces: Stall[], poses?: Float32Array}

function unpack(data: DataView) {
  const rng = random(42)
  const cells = new Map<number, Cell>()
  function row(x0: number, z0: number, angle: number, count: number) {
    const dx = Math.cos(angle), dz = Math.sin(angle)
    const density = .39 + rng()*.42
    for (let j = 0; j < count; j++) {
      const x = x0 + dx*j*stallWidth, z = z0 + dz*j*stallWidth
      const a = Math.floor(x/cellSize), b = Math.floor(z/cellSize)
      const id = a*128+b
      if (!cells.has(id)) {
        const min = new T.Vector3(a*cellSize-3,-Infinity,b*cellSize-3)
        const max = new T.Vector3((a+1)*cellSize+3,Infinity,(b+1)*cellSize+3)
        cells.set(id, {bounds:new T.Box3(min,max),spaces:[]})
      }
      const yaw = angle - Math.atan(skew) + (rng()-.5)*.075 + (rng()<.24 ? Math.PI : 0)
      const length = .90 + rng()*.1
      cells.get(id)!.spaces.push({
        x,z,dx,dz, cx:x+(rng()-.5)*.16, cz:z+(rng()-.5)*.16,
        ux:Math.cos(yaw)*length, uz:Math.sin(yaw)*length,
        color:paints[Math.floor(rng()*paints.length)], suv:rng() < .43, occupied:rng()<density
      })
    }
  }
  for (let i = 0; i < data.byteLength; i += 12) {
    const x0 = data.getFloat32(i,true), z0 = data.getFloat32(i+4,true)
    const angle = data.getInt16(i+8,true) / 10000
    const count = data.getUint16(i+10,true)
    row(x0,z0,angle,count)
  }
  innovationParking(row)
  return cells
}

// Parking and terrain load in parallel. Fit the four wheel contact points
// once, when a cell first comes within range, then reuse the rigid transforms.
function placeCars(cell: Cell) {
  const poses = new Float32Array(cell.spaces.length*16)
  const right = new T.Vector3(), up = new T.Vector3(), forward = new T.Vector3()
  const matrix = new T.Matrix4()
  const {bounds} = cell
  bounds.min.y = Infinity
  bounds.max.y = -Infinity
  let offset = 0
  cell.spaces = cell.spaces.filter(({cx,cz,ux,uz,suv}) => {
    const w = suv ? .865 : .785, d = 1.44
    const rx = ux*w, rz = uz*w, fx = -uz*d, fz = ux*d
    const fl = elevation(cx-rx+fx,cz-rz+fz), fr = elevation(cx+rx+fx,cz+rz+fz)
    const bl = elevation(cx-rx-fx,cz-rz-fz), br = elevation(cx+rx-fx,cz+rz-fz)
    const y = (fl+fr+bl+br)*.25
    right.set(ux, (fr-fl+br-bl)/(4*w), uz)
    forward.set(-uz, (fl+fr-bl-br)/(4*d), ux)
    up.crossVectors(forward,right).normalize()
    // Reject stalls steeper than a 13% grade or with over 2.5 cm of wheel lift.
    if (up.y<.992 || Math.abs(fl+br-fr-bl)>.1) return false
    forward.setLength(Math.sqrt(ux*ux+uz*uz))
    right.crossVectors(up,forward)
    matrix.makeBasis(right,up,forward).setPosition(cx,y,cz).toArray(poses,offset)
    offset += 16
    bounds.min.y = Math.min(bounds.min.y,y-1)
    bounds.max.y = Math.max(bounds.max.y,y+3)
    return true
  })
  return poses
}

// Preserve the silhouette, wheel cutouts and lights of distant cars without
// the many separate wheel, bumper and trim faces used at walking distance.
function distantPaint(base: T.MeshPhongMaterial) {
  const body = base.clone()
  body.onBeforeCompile = shader => {
    shader.vertexShader = `
      varying vec3 localPanel;
      varying vec3 panelNormal;
    `+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      transformed.y = position.y<.31 ? .017 : position.y;
      localPanel=transformed;
      panelNormal=normal;
    `)
    shader.fragmentShader = `
      varying vec3 localPanel;
      varying vec3 panelNormal;
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 p = abs(localPanel);
      float tire = length(vec2(p.z-1.44,p.y-.355));
      if(abs(panelNormal.x) > .9 && tire < .376) {
        diffuseColor.rgb = vec3(tire > .23 ? .012 : .34);
      } else if (p.y<.21) {
        discard;
      } else {
        diffuseColor.rgb *= mix(.26,1.,smoothstep(.22,.8,p.y));
        if(abs(panelNormal.z)>.9) {
          if(abs(p.y-.77)<.108 && p.x>.49) {
            diffuseColor.rgb = localPanel.z<0. ? vec3(.85,.018,.014) : vec3(.82,.91,1.);
          } else if (localPanel.z<0. && abs(p.y-.6)<.105 && p.x<.22) {
            diffuseColor.rgb=vec3(.70);
          } else if(localPanel.z>0. && abs(p.y-.55)<.14 && p.x<.48) {
            diffuseColor.rgb=vec3(.014);
          }
        }
      }
    `)
  }
  return body
}

export async function createParking() {
  const response = await fetch(import.meta.env.BASE_URL+'parking.bin')
  if (!response.ok) throw Error('Parking data unavailable')
  const cells = unpack(new DataView(await response.arrayBuffer()))
  const group = new T.Group()
  group.name = 'Surface parking'
  const paint = markings()
  const finish = new T.MeshPhongMaterial({vertexColors:true,shininess:40,specular:0x475167})
  const farFinish = distantPaint(finish)
  function batch(geometry:T.BufferGeometry, material:T.Material, capacity:number) {
    const mesh = new T.InstancedMesh(geometry,material,capacity)
    mesh.frustumCulled = false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.count = 0
    group.add(mesh)
    return mesh
  }

  const stalls = batch(new T.PlaneGeometry(stallWidth,5.2,2,3).rotateX(-Math.PI/2),paint,12000)
  const cars = Array.from({length:4},(_,i)=>{
    const detailed = i<2
    const {body,trim} = model(i%2,detailed)
    const capacity = detailed ? 128 : 4400
    if (!detailed) {
      const {position,color} = trim.attributes
      for(let n=0;n<color.count;n++) {
        if(position.getY(n)>1.3) color.setXYZ(n,.107,.163,.242)
      }
    }
    const car = batch(body,detailed ? finish : farFinish,capacity)
    const windows = batch(trim,finish,capacity)
    windows.instanceMatrix = car.instanceMatrix
    return {car,windows,capacity}
  })
  const decal = new T.Color()
  const frustum = new T.Frustum(), matrix = new T.Matrix4()
  const eye = new T.Vector3(), test = new T.Sphere(new T.Vector3(),4)
  const lastEye = new T.Vector3(Infinity,Infinity,Infinity)
  const lastRotation = new T.Quaternion()
  let projection = 0
  function update(camera: T.Camera, night: number) {
    paint.uniforms.night.value = night
    finish.emissive.setRGB(.007*night,.009*night,.012*night)
    farFinish.emissive.copy(finish.emissive)
    camera.getWorldPosition(eye)
    const zoom = camera.projectionMatrix.elements[0]
    if (lastEye.distanceToSquared(eye)<.25 && Math.abs(lastRotation.dot(camera.quaternion))>.99998 && zoom===projection) return
    lastEye.copy(eye)
    lastRotation.copy(camera.quaternion)
    projection=zoom
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    stalls.count = 0
    for (const {car} of cars) car.count = 0
    for (const cell of cells.values()) {
      if (cell.bounds.distanceToPoint(eye)>range) continue
      const poses = cell.poses ??= placeCars(cell)
      if (!frustum.intersectsBox(cell.bounds)) continue
      for (let i=0; i<cell.spaces.length; i++) {
        const s = cell.spaces[i], y = poses[16*i+13]
        const d2 = test.center.set(s.x,y+1,s.z).distanceToSquared(eye)
        if (d2>range*range || !frustum.intersectsSphere(test) || stalls.count>=stalls.instanceMatrix.count) continue
        matrix.set(s.dx,0,-s.dz,s.x, 0,1,0,y, s.dz,0,s.dx,s.z, 0,0,0,1)
        stalls.setMatrixAt(stalls.count,matrix)
        // Thin out the distant rows gradually so an entire lot never pops in.
        const fade = 1-T.MathUtils.smoothstep(d2,435*435,range*range)
        const visible = s.occupied && fade>Math.abs(s.x*17+s.z*31)%1
        stalls.setColorAt(stalls.count++,decal.setRGB(visible?1:0,fade,0))
        if (!visible) continue
        const shape = (s.suv?1:0) + (d2<32*32?0:2)
        const {car,capacity} = cars[shape]
        if (car.count>=capacity) continue
        matrix.fromArray(poses,16*i)
        car.setMatrixAt(car.count,matrix)
        car.setColorAt(car.count++,s.color)
      }
    }
    for (const {car,windows} of cars) windows.count=car.count
    for (const mesh of group.children as T.InstancedMesh[]) {
      mesh.visible = mesh.count>0
      if (mesh.visible && mesh.instanceColor) {
        for (const attribute of [mesh.instanceMatrix, mesh.instanceColor]) {
          attribute.clearUpdateRanges()
          attribute.addUpdateRange(0,mesh.count*attribute.itemSize)
          attribute.needsUpdate=true
        }
      }
    }
  }
  function occupied(x:number,z:number) {
    const right = Math.floor((x+3)/cellSize), bottom = Math.floor((z+3)/cellSize)
    for(let a=Math.floor((x-3)/cellSize);a<=right;a++){
      for(let b=Math.floor((z-3)/cellSize);b<=bottom;b++){
        const cell = cells.get(a*128+b)
        if(!cell) continue
        for (const s of cell.spaces) {
          const dx=x-s.cx,dz=z-s.cz
          if (!s.occupied || Math.abs(dx)>3 || Math.abs(dz)>3) continue
          const lengthSq=s.ux*s.ux+s.uz*s.uz
          if (Math.abs(dx*s.ux+dz*s.uz) < lengthSq*1.13 &&
              Math.abs(dz*s.ux-dx*s.uz) < lengthSq*(s.suv ? 2.52 : 2.38)) return true
        }
      }
    }
    return false
  }
  function clearEntrances(city:City){
    for(const v of city.venues??[]){
      if(!v.front)continue
      const [x,z,nx,nz]=v.front
      const a=x+nx*3.5,b=z+nz*3.5
      for(let i=Math.floor((a-6)/cellSize);i<=Math.floor((a+6)/cellSize);i++)
        for(let j=Math.floor((b-6)/cellSize);j<=Math.floor((b+6)/cellSize);j++){
          const row=cells.get(i*128+j)
          if(!row)continue
          for(const s of row.spaces){
            const dx=s.cx-a,dz=s.cz-b
            if(Math.abs(dx*nz-dz*nx)<3.1&&Math.abs(dx*nx+dz*nz)<5.8)s.occupied=false
          }
        }
    }
  }
  return {group,update,occupied,clearEntrances}
}
