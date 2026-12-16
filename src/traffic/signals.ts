import * as THREE from 'three'
import { elevation } from '../elevation.ts'
import { heightShader, heightUniforms } from '../heightMap.ts'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { amberAt, redAt, signalCycle } from './lane.ts'
import type { Junction } from './flow'

// One shared monochrome sign atlas, indexed by OSM cross-street names.
function streetNames(junctions: Junction[]) {
  const names = [...new Set(junctions.map(j => j.name).filter(Boolean))]
  const lookup = new Map(names.map((name, i) => [name, i]))
  const rows = Math.max(1, Math.ceil(names.length / 8))
  if (!names.length || typeof document === 'undefined') return { rows, lookup, map: null }
  const canvas = document.createElement('canvas')
  canvas.width = 8 * 144
  canvas.height = rows * 28
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#fff'
  ctx.font = 'bold 19px Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const abbreviations: Record<string, string> = {
    North: 'N', East: 'E', South: 'S', West: 'W', Street: 'St', Avenue: 'Ave',
    Boulevard: 'Blvd', Road: 'Rd', Drive: 'Dr', Lane: 'Ln', Place: 'Pl',
  }
  names.forEach((name, i) => {
    const text = name.split(' ').map(word => abbreviations[word] ?? word).join(' ')
    ctx.fillText(text, (i % 8 + .5) * 144, (Math.floor(i / 8) + .52) * 28, 129)
  })
  const map = new THREE.CanvasTexture(canvas)
  map.flipY = false
  map.anisotropy = 4
  return { rows, lookup, map }
}

function mast() {
  const segments: THREE.BufferGeometry[] = []
  function part(id: number, geometry: THREE.BufferGeometry) {
    geometry.setAttribute('part', new THREE.Float32BufferAttribute(new Float32Array(geometry.getAttribute('position').count).fill(id), 1))
    segments.push(geometry)
  }
  part(0, new THREE.CylinderGeometry(.076, .135, 6.94, 7).translate(0, 3.47, 0))
  part(0, new THREE.CylinderGeometry(.064, .087, 3.85, 6).rotateZ(-Math.PI / 2).translate(1.87, 6.73, 0))
  part(1, new THREE.BoxGeometry(.59, 1.48, .34).translate(3.42, 6.04, -.12))
  part(2, new THREE.PlaneGeometry(.58, 1.47).rotateY(Math.PI).translate(3.42, 6.04, -.3))
  part(3, new THREE.PlaneGeometry(2.43, .51).rotateY(Math.PI).translate(1.59, 6.44, -.07))
  part(4, new THREE.PlaneGeometry(1, 3.8, 10, 2).rotateX(-Math.PI / 2).translate(0, .036, 0))
  return mergeGeometries(segments)
}

const cycle = /* glsl */ `
  uniform float time, night;
  attribute vec4 junction;
  attribute vec2 support;
  float activeLens(){
    float phase = mod(time + junction.z, ${signalCycle.toFixed(1)});
    return phase < ${amberAt.toFixed(1)} ? 0. : phase < ${redAt.toFixed(1)} ? 1. : 2.;
  }
  vec3 lampColor(float activeId){
    return activeId < .5 ? vec3(.015,1.,.32) : activeId < 1.5 ? vec3(1.,.58,.02) : vec3(1.,.024,.012);
  }
`

export function streetSignals(junctions: Junction[]) {
  const group = new THREE.Group()
  const names = streetNames(junctions)
  const info = new THREE.InstancedBufferAttribute(new Float32Array(junctions.length * 4), 4)
  info.setUsage(THREE.DynamicDrawUsage)
  const support = new THREE.InstancedBufferAttribute(new Float32Array(junctions.length * 2), 2)
  support.setUsage(THREE.DynamicDrawUsage)
  const uniforms = { ...heightUniforms, time: { value: 0 }, night: { value: 0 }, signs: { value: names.map }, rows: { value: names.rows } }
  const poles = new THREE.InstancedMesh(mast(), new THREE.ShaderMaterial({
    uniforms, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
    vertexShader: /* glsl */ `
      ${cycle}
      ${heightShader}
      attribute float part;
      varying vec2 vUv;
      varying vec4 meta;
      varying vec3 lit;
      void main() {
        vec3 p = position;
        float width = abs(junction.x);
        float across = junction.y;
        if (part < 3.5) {
          p += vec3(-support.x, 0., support.y);
        } else {
          p.x *= width-.4;
          p.z -= across+2.45;
        }
        float lens = activeLens();
        lit = lampColor(lens);
        vUv = uv;
        meta = vec4(part,lens,junction.w,junction.x);
        if(part < 1.5) lit = mix(vec3(.04,.05,.075),vec3(.22,.25,.28),.5+.5*normal.x);
        vec4 world = instanceMatrix * vec4(p,1.);
        if (part > 3.5) world.y = groundAt(world.xz) + p.y;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float night, rows;
      uniform sampler2D signs;
      varying vec2 vUv;
      varying vec4 meta;
      varying vec3 lit;
      void main() {
        float part = meta.x;
        float brightness = 1.-night*.75;
        vec3 rgb = lit*brightness;
        if (part > 3.5) {
          // Reflective ladder bars across the street and a stop line on the incoming side.
          float along = (vUv.x-.5)*meta.w;
          if (vUv.y>.90 && (along<0. || meta.w<0.)) rgb = vec3(.74);
          else if (vUv.y<.72 && abs(fract(along*.92)-.5)<.24) rgb = vec3(.63);
          else discard;
          rgb *= brightness;
        } else if (part > 2.5) {
          if (meta.z < 0.) discard;
          float index = floor(meta.z+.5);
          vec2 origin = vec2(mod(index,8.),floor(index/8.));
          float glyph = texture2D(signs,(origin+vec2(vUv.x,1.-vUv.y))/vec2(8.,rows)).r;
          vec2 rim = abs(vUv-.5)*vec2(2.43,.51);
          if (rim.x>1.18 || rim.y>.225) glyph = .91;
          rgb = gl_FrontFacing ? mix(vec3(.008,.18,.086),vec3(.89,.98,.92),glyph) * (1.-night*.32) : vec3(.2)*brightness;
        } else if (part > 1.5) {
          vec2 led = vec2((vUv.x-.5)*1.22,fract(vUv.y*3.)-.5);
          float r = length(led);
          rgb = max(abs(vUv.x-.5),abs(vUv.y-.5)*2.6-0.8) > .43 ? vec3(.65,.29,.02)*brightness : vec3(.009,.014,.018);
          if (r < .36) rgb = vec3(.026,.035,.043);
          if (abs(floor(vUv.y*3.)-meta.y)<.5 && r<.31) rgb = lit * (2.2 - 4.*r);
        } else if (part > .5) rgb = vec3(.023,.025,.028)*brightness;
        gl_FragColor = vec4(rgb,1.);
        #include <colorspace_fragment>
      }
    `,
  }), junctions.length)

  const halos = new THREE.InstancedMesh(new THREE.PlaneGeometry(), new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      ${cycle}
      varying vec3 tint;
      varying vec2 vUv;
      varying float intensity;
      void main() {
        float lens = activeLens();
        vec4 pos = instanceMatrix * vec4(3.42-support.x,5.55+.49*lens,support.y-.33,1.);
        vec3 delta = cameraPosition-pos.xyz;
        float facing = -dot(normalize(delta),instanceMatrix[2].xyz);
        float distanceToEye = length(delta);
        vec4 mv = viewMatrix * pos;
        mv.xy += position.xy*(1.62+distanceToEye*.007);
        tint = lampColor(lens);
        vUv = uv;
        intensity = smoothstep(.15,.55,facing)*(1.-smoothstep(510.,880.,distanceToEye))*(.23+.77*night);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 tint;
      varying vec2 vUv;
      varying float intensity;
      void main() {
        float d = dot(vUv-.5,vUv-.5);
        gl_FragColor = vec4(tint,intensity*(exp(-d*116.)+.24*exp(-d*18.)));
        #include <colorspace_fragment>
      }
    `,
  }), junctions.length)
  poles.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  halos.instanceMatrix = poles.instanceMatrix
  for (const mesh of [poles, halos]) {
    mesh.frustumCulled = false
    mesh.geometry.setAttribute('junction', info)
    mesh.geometry.setAttribute('support', support)
    mesh.count = 0
    group.add(mesh)
  }
  const bound = new THREE.Sphere(new THREE.Vector3(), 24)
  const matrix = new THREE.Matrix4()
  function update(eye: THREE.Vector3, frustum: THREE.Frustum, time: number, night: number) {
    uniforms.time.value = time
    uniforms.night.value = night
    let count = 0
    for (const { x, z, dx, dz, width, across, phase, name, one, mastX, mastZ } of junctions) {
      if ((eye.x - x) ** 2 + (eye.z - z) ** 2 > 900 ** 2) continue
      // Anchor the support on the far sidewalk.
      const y = elevation(x - dz * mastX + dx * mastZ, z + dx * mastX + dz * mastZ)
      bound.center.set(x, y + 3, z)
      if (eye.distanceToSquared(bound.center) > 900 ** 2 || !frustum.intersectsSphere(bound)) continue
      matrix.set(dz, 0, dx, x, 0, 1, 0, y, -dx, 0, dz, z, 0, 0, 0, 1)
      poles.setMatrixAt(count, matrix)
      support.setXY(count, mastX, mastZ)
      info.setXYZW(count++, one ? -width : width, across, phase, names.lookup.get(name) ?? -1)
    }
    poles.count = halos.count = count
    group.visible = !!count
    if (!count) return
    for (const attribute of [poles.instanceMatrix, info, support]) {
      attribute.clearUpdateRanges()
      attribute.addUpdateRange(0, count * attribute.itemSize)
      attribute.needsUpdate = true
    }
  }
  return { group, update }
}
