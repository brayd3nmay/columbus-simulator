import * as THREE from 'three'
import { elevation } from '../elevation'
import { bronzeBuck } from './bridges/deer'
import { createCap } from './cap'
import { groundShader, type GroundMaps } from '../groundMaps'

type Point = [number, number, number]
type Finish = { color: number, light?: number, intensity?: number }
type Section = [Point, Point, Point, Point]
type Batch = { positions: number[], colors: number[], offsets: number[], material: THREE.MeshLambertMaterial }
type Profile = 'main' | 'discovery' | 'spring' | 'level' | 'straight'

const stone = { color: 0xb6afa4 }
const paving = { color: 0xb1aaa2 }
const iron = { color: 0x384354 }
const nickel = { color: 0x818d9c }
const enamel = { color: 0xdedfd9, light: 0xf2d9b4, intensity: .43 }
const pearl = { color: 0xdedbd0, light: 0xffebce, intensity: 1.1 }
const gold = { color: 0xfff6d6, light: 0xffce81, intensity: 3 }
const ice = { color: 0xf4fbff, light: 0xa7e9ff, intensity: 2.6 }
const blue = { color: 0xc6c2b9, light: 0x286de5, intensity: .84 }
const turquoise = { color: 0xc6c2b9, light: 0x08b8cb, intensity: .84 }

// Build in local metres, x follows the roadway, positive z is to its right.
// Batch the solid parts by lighting so all railings and piers share a single draw.
class Structure {
  group = new THREE.Group()
  batches = new Map<number, Batch>()
  private pools: { positions:number[], colors:number[], uv:number[], indices:number[] } =
    { positions:[], colors:[], uv:[], indices:[] }
  private decks: { positions:number[], offsets:number[], uv:number[] } = { positions:[], offsets:[], uv:[] }
  lights: number[] = []
  lightColors: number[] = []
  offset = new THREE.Vector3()
  rotation = new THREE.Quaternion()
  length = 0
  private dx = 1
  private dz = 0
  private datum = 0
  private slope = 0
  private profile: Profile = 'straight'
  private color = new THREE.Color()

  align(x0: number, z0: number, x1: number, z1: number, profile: Profile = 'straight') {
    this.length = Math.hypot(x1 - x0, z1 - z0)
    this.dx = (x1 - x0) / this.length
    this.dz = (z1 - z0) / this.length
    this.offset.set((x0 + x1) / 2, 0, (z0 + z1) / 2)
    this.rotation.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(z0 - z1, x1 - x0))
    const a = elevation(x0, z0), b = elevation(x1, z1)
    this.datum = (a + b) / 2
    this.slope = profile === 'level' ? 0 : (b - a) / this.length
    this.profile = profile
  }

  // The DEM below a span can be a channel bed or a sloping bank. Interpolate
  // between the two abutments instead. Keep the slightly higher outer walks
  // on Broad and the independent curved Main St walk above the approach grade.
  private grade(x:number, z:number) {
    const h = this.datum + x * this.slope
    switch (this.profile) {
      case 'discovery': return h + .30 * THREE.MathUtils.clamp((Math.abs(z) - 7.6) / 7.4, 0, 1)
      case 'main': return h + .09 * THREE.MathUtils.clamp((-z - 6) / 2, 0, 1)
      case 'spring': return h + .06 * THREE.MathUtils.clamp(-z / 12, 0, 1)
      default: return h
    }
  }

  world(p: Point, terrain = false) {
    const v = new THREE.Vector3(...p).applyQuaternion(this.rotation).add(this.offset)
    if (!terrain) v.y += this.grade(p[0],p[2]) - elevation(v.x, v.z)
    return v
  }

  private face(a: Point, b: Point, c: Point, d: Point, finish: Finish) {
    const key = finish.light ?? 0
    let batch = this.batches.get(key)
    if (!batch) {
      const material = new THREE.MeshLambertMaterial({
        vertexColors: true, emissive: key, emissiveIntensity: finish.intensity ?? 0,
      })
      material.userData.night = !!key
      batch = { positions: [], colors: [], offsets: [], material }
      this.batches.set(key, batch)
    }
    const color = this.color.setHex(finish.color)
    for (const [x, y, z] of [a, b, c, c, d, a]) {
      const wx = this.offset.x + x * this.dx - z * this.dz, wz = this.offset.z + x * this.dz + z * this.dx
      batch.positions.push(wx, y, wz)
      // siteLevels applies this after collision slices are taken in local metres.
      batch.offsets.push(this.grade(x, z) - elevation(wx, wz))
      batch.colors.push(color.r, color.g, color.b)
    }
  }

  // Matching end sections keep the joints of curved girders and decks watertight.
  private join(a: Section, b: Section, material: Finish, caps: boolean) {
    for (let i = 0; i < 4; ++i) {
      const j = (i + 1) % 4
      this.face(a[i], a[j], b[j], b[i], material)
    }
    if (caps) {
      this.face(a[3], a[2], a[1], a[0], material)
      this.face(...b, material)
    }
  }

  girder(a: Point, b: Point, h: number, w: number, finish: Finish, caps = false) {
    const section = ([x, y, z]: Point): Section => [
      [x, y - h / 2, z - w / 2], [x, y + h / 2, z - w / 2],
      [x, y + h / 2, z + w / 2], [x, y - h / 2, z + w / 2],
    ]
    this.join(section(a), section(b), finish, caps)
  }

  box(x: number, y: number, z: number, length: number, h: number, w: number, finish: Finish) {
    this.girder([x - length / 2, y, z], [x + length / 2, y, z], h, w, finish, true)
  }

  pier(x: number, top: number, z: number, length: number, width: number, finish: Finish) {
    // Carry the masonry below the waterline, even at the highest dry crossing.
    const bottom = -Math.max(4, this.grade(x, z) + 1)
    this.box(x, (top + bottom) / 2, z, length, top - bottom, width, finish)
  }

  // The terrain grid coarsens with distance. Carry the very same mapped
  // asphalt and lane paint on the slab wherever that grid drops into water.
  pavement(halfWidth: number) {
    const { positions, offsets, uv } = this.decks
    const half = this.length / 2
    for (const [x,z] of [[-half,-halfWidth], [-half,halfWidth], [half,-halfWidth],
      [half,-halfWidth], [-half,halfWidth], [half,halfWidth]]) {
      const p = this.world([x, 0, z])
      positions.push(p.x, -.067, p.z)
      offsets.push(p.y)
      uv.push(.5 + p.x / 6144, .5 - p.z / 8192)
    }
  }

  // Uprights, inclined hangers, and transverse floor beams.
  brace(x: number, y0: number, z0: number, y1: number, z1: number, size: number, finish: Finish) {
    const k = size / (2 * Math.hypot(y1 - y0, z1 - z0))
    const dy = (z1 - z0) * k, dz = (y0 - y1) * k
    const section = (y: number, z: number): Section => [
      [x - size / 2, y - dy, z - dz], [x + size / 2, y - dy, z - dz],
      [x + size / 2, y + dy, z + dz], [x - size / 2, y + dy, z + dz],
    ]
    this.join(section(y0, z0), section(y1, z1), finish, false)
  }

  glow(p: Point, color: number, brightness = 1) {
    this.lights.push(...this.world(p).toArray())
    this.lightColors.push(...this.color.setHex(color).multiplyScalar(brightness).toArray())
  }

  // Drape the broad street washes over the road. Smaller bridge washes share
  // the smooth deck profile, including where the underlying terrain drops away.
  pool(p: Point, length: number, width: number, color: number) {
    const { positions, colors, uv, indices } = this.pools
    const street = this.profile === 'level'
    const nx = street ? Math.ceil(length / 2) : 1, nz = street ? Math.ceil(width / 2) : 2
    const rgb = this.color.setHex(color)
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const u = i / nx, v = j / nz
      const a = positions.length / 3, b = a + nx + 1
      const point = this.world([p[0] + length * (u - .5), p[1], p[2] + width * (v - .5)], street)
      positions.push(point.x,point.y,point.z)
      colors.push(rgb.r,rgb.g,rgb.b)
      uv.push(u,v)
      if (i < nx && j < nz) indices.push(a, b, a + 1, a + 1, b, b + 1)
    }
  }

  finish(name: string, ground?: GroundMaps | THREE.Texture) {
    this.group.name = name
    for (const { positions, colors, offsets, material } of this.batches.values()) {
      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
      geometry.setAttribute('groundOffset', new THREE.Float32BufferAttribute(offsets, 1))
      geometry.computeVertexNormals()
      const mesh = new THREE.Mesh(geometry, material)
      mesh.castShadow = mesh.receiveShadow = true
      this.group.add(mesh)
    }
    if (ground && this.decks.positions.length) {
      const { positions, offsets, uv } = this.decks
      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
      geometry.setAttribute('groundOffset', new THREE.Float32BufferAttribute(offsets, 1))
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
      geometry.computeVertexNormals()
      const material = new THREE.MeshLambertMaterial({ map:ground instanceof THREE.Texture ? ground : ground.ground })
      if (!(ground instanceof THREE.Texture)) {
        material.onBeforeCompile = shader => {
          Object.assign(shader.uniforms, ground.uniforms)
          shader.fragmentShader = shader.fragmentShader
            .replace('void main() {', groundShader(ground)+'\nvoid main() {')
            .replace('#include <map_fragment>', 'diffuseColor *= mappedGround(map,groundPoint(vMapUv));')
        }
      }
      const asphalt = new THREE.Mesh(geometry, material)
      asphalt.receiveShadow = true
      this.group.add(asphalt)
    }
    if (this.lights.length) {
      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.lights, 3))
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.lightColors, 3))
      const pixels = new Uint8Array(32 * 32 * 4).fill(255)
      for (let i = 0; i < 1024; i++) {
        const r = Math.hypot(i % 32 - 15.5, Math.floor(i / 32) - 15.5) / 16
        pixels[4 * i + 3] = 255 * Math.max(0, 1 - r) ** 3
      }
      const map = new THREE.DataTexture(pixels, 32, 32)
      map.magFilter = THREE.LinearFilter
      map.needsUpdate = true
      const halos = new THREE.Points(geometry, new THREE.PointsMaterial({
        map, vertexColors: true, blending: THREE.AdditiveBlending,
        transparent: true, depthWrite: false, size: 5, opacity: .74,
      }))
      halos.userData.night = true
      this.group.add(halos)
      if (this.pools.indices.length) {
        const { positions, colors, uv, indices } = this.pools
        const wash = new THREE.BufferGeometry()
        wash.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
        wash.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
        wash.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
        wash.setIndex(indices)
        const pools = new THREE.Mesh(wash, new THREE.MeshBasicMaterial({
          map, blending: THREE.AdditiveBlending, transparent: true, vertexColors: true,
          depthWrite: false, opacity: .48, polygonOffset: true, polygonOffsetFactor: -1,
        }))
        pools.userData.night = true
        this.group.add(pools)
      }
    }
    return this.group
  }
}

type Edge = (x: number) => number

function railing(s: Structure, z: Edge, railLight: Finish, curved = false) {
  const n = Math.ceil(s.length / 2.35)
  const half = s.length / 2
  for (let i = 0; i <= n; i++) {
    const x = -half + i * s.length / n
    s.box(x, .64, z(x), .085, 1.1, .12, iron)
  }
  const steps = curved ? 32 : 1
  for (let i = 0; i < steps; i++) {
    const x = -half + i * s.length / steps, x1 = x + s.length / steps
    for (const h of [.28, .51, .74, .97, 1.22]) {
      const top = h > 1.2
      s.girder([x, h, z(x)], [x1, h, z(x1)], top ? .095 : .046, top ? .14 : .075,
        top ? railLight : iron)
    }
  }
}

function lanterns(s: Structure, edge: number, width: number, count: number, ornate = false) {
  for (let i = 0; i < count; i++) {
    const x = s.length * ((i + .5) / count - .5)
    const side = edge - Math.sign(edge) * .47
    const center = edge - Math.sign(edge) * width * .5
    s.pool([x, .153, center], 24, width * 1.05, 0xffbe74)
    s.box(x, .53, side, .34, 1, .34, iron)
    s.box(x, 2.62, side, .14, 3.22, .14, iron)
    s.box(x, 4.14, side, .47, .14, .47, iron)
    s.box(x, 4.48, side, .33, .57, .33, gold)
    s.box(x, 4.81, side, .42, .11, .42, iron)
    s.glow([x, 4.48, side], 0xffcc7d)
    if (ornate) {
      s.box(x, 3.78, side, 1.56, .09, .16, iron)
      for (const dx of [-.73, .73]) {
        s.box(x + dx, 4.05, side, .27, .46, .27, gold)
        s.box(x + dx, 4.31, side, .36, .09, .36, iron)
        s.glow([x + dx, 4.05, side], 0xffdb9d)
      }
    }
  }
}

function sidewalk(s: Structure, edge: number, width: number, light: Finish) {
  const sign = Math.sign(edge)
  s.box(0, -.114, edge - sign * width / 2, s.length, .48, width, paving)
  s.box(0, .15, edge - sign * (width - .1), s.length, .1, .2, stone)
  s.box(0, -.2, edge, s.length, .15, .09, light)
  railing(s, () => edge - sign * .14, light === ice ? turquoise : light === pearl ? enamel : nickel)
}

// Main Street. The independent northern walk bows away from the inclined
// 400 ft steel rib. Thirteen struts support both halves of the crossing.
function mainStreet(s: Structure) {
  s.align(357.4, 3179.3, 578.1, 3252.6, 'main')
  const half = s.length / 2
  const arch = (x: number) => 18.5 * (1 - (x / 60.96) ** 2)
  const archZ = (x: number) => -6.17 - Math.tan(Math.PI / 18) * arch(x)
  const walk = (x: number) => -9.54 - 9.72 * Math.cos(Math.min(Math.abs(x / 105), 1) * Math.PI / 2) ** 1.3
  s.pavement(5.4)
  s.box(0, -.52, .58, s.length, .80, 14.1, iron)
  sidewalk(s, 8.13, 2.91, pearl)
  lanterns(s, 8.13, 2.91, 14)
  s.box(0, .34, -5.49, s.length, .73, .63, stone)
  s.box(0, .74, -5.49, s.length, .1, .68, nickel)

  for (let i = 0; i < 48; i++) {
    const x = -half + i * s.length / 48, x1 = x + s.length / 48
    s.girder([x, -.12, walk(x)], [x1, -.12, walk(x1)], .49, 5.6, paving)
    s.girder([x, -.24, walk(x) - 2.8], [x1, -.24, walk(x1) - 2.8], .14, .11, ice)
    s.girder([x, -.56, walk(x)], [x1, -.56, walk(x1)], .45, 2.75, iron)
    if (i % 2 === 0) s.box(x, .127, walk(x), .044, .01, 5.2, nickel)
    if (i % 3 === 1) {
      const z = walk(x)
      s.pool([x, .147, z], 21, 5.5, 0x69b5ff)
      s.box(x, .48, z - 2.62, .21, .44, .24, ice)
      s.glow([x, .48, z - 2.48], 0x7cd3ff)
    }
  }
  railing(s, x => walk(x) - 2.68, pearl, true)
  railing(s, x => walk(x) + 2.68, nickel, true)

  for (let i = 0; i < 64; i++) {
    const x = (i / 32 - 1) * 60.96, x1 = x + 60.96 / 32
    s.girder([x, arch(x), archZ(x)], [x1, arch(x1), archZ(x1)], 1.52, 1.39, enamel)
    s.girder([x, arch(x) - .65, archZ(x)], [x1, arch(x1) - .65, archZ(x1)], .28, 1.46, pearl)
    s.girder([x, arch(x) + .74, archZ(x)], [x1, arch(x1) + .74, archZ(x1)], .14, 1.44, nickel)
  }
  for (let i = -6; i <= 6; i++) {
    const x = i * 8.71, h = arch(x), z = archZ(x)
    s.brace(x, -.31, -6.18, h, z, .55, enamel)
    s.brace(x, -.31, -6.55, h, z - .37, .1, pearl)
    s.brace(x, -.3, walk(x) + 3.3, h, z, .13, pearl)
    s.box(x, -.48, (walk(x) + 3.3) / 2, .63, .69, 3.3 - walk(x), enamel)
    s.box(x, .12, -6.19, .81, .36, .93, ice)
    s.glow([x, .38, -6.37], 0x7bd6ff)
    s.box(x, h - .47, z, .64, .38, 1.53, nickel)
    s.box(x, h - .72, z, .49, .17, 1.56, ice)
    s.glow([x, h - .76, z - .8], 0xace4ff)
    s.glow([x, h - .76, z + .8], 0xace4ff)
  }
  for (const x of [-95, -77, -60.96, 60.96, 77, 95]) {
    s.box(x, -.43, walk(x) / 2, .58, .53, -walk(x), enamel)
    if (Math.abs(x) !== 60.96) continue
    s.pier(x, -.64, -4.48, 3.7, 17, stone)
    s.box(x, -1.01, -4.48, 4.6, .47, 22, nickel)
    s.box(x, -.14, -6.75, 3.97, 1.75, 1.84, enamel)
  }
}

// Rich and Discovery have three full arch spans between two shorter end spans.
// Spring's six equal spans cross the Olentangy just upstream of the confluence.
function lowBridge(s: Structure, name: 'rich' | 'discovery' | 'spring') {
  const broad = name === 'discovery', rich = name === 'rich'
  const half = s.length / 2
  const edge = broad ? 15 : rich ? 9 : 13.2
  const roadway = broad ? 7.6 : rich ? 5.2 : 12
  const spans = broad ? [-70.6, -25, 24.8, 70] : rich ? [-63, -21, 21, 63] :
    [-2, -1, 0, 1, 2].map(i => i * s.length / 6)
  const piers = [-half, ...spans, half]
  const skew = broad ? .52 : 0
  const light = broad ? ice : rich ? pearl : nickel
  s.pavement(roadway + .06)
  // The road texture is rendered by terrain. Keep the structural slab beneath
  // it even where the raster rounds down or the footways have a cross slope.
  s.box(0, -.312, 0, s.length, .4, roadway * 2 + .44, stone)
  if (!broad && !rich) s.box(0, .32, 0, s.length, .7, .62, stone)

  for (const side of [-1, 1]) {
    const outer = side * edge
    sidewalk(s, outer, edge - roadway, light)
    lanterns(s, outer, edge - roadway, broad ? 10 : 8, broad)
    for (const p of spans) {
      const x = p + outer * skew
      s.pier(x, -.34, outer - side * .94, 2.05, 2.25, broad ? blue : stone)
      if (broad) {
        // Stepped balcony bases above the skewed downstream cutwaters.
        for (let i = 0; i < 4; i++) {
          const w = i * .53 + .95
          s.box(x, -.43 + i * .16, outer + side * w / 2, 4.1 + i * .93, .25, w, i === 3 ? paving : blue)
        }
        s.box(x, .67, outer + side * 2.47, 6.9, 1.01, .24, stone)
        s.box(x, 1.24, outer + side * 2.47, 7.1, .14, .39, pearl)
        for (const dx of [-3.48, 3.48]) {
          s.box(x + dx, .66, outer + side * 1.16, .25, 1.04, 2.65, stone)
        }
      }
    }
  }

  for (const f of [-.91, -.31, .31, .91]) {
    const z = edge * f
    for (let i = 0; i < piers.length - 1; i++) {
      const a = piers[i] + skew * z, b = piers[i + 1] + skew * z
      const wash = broad ? (i % 2 === 0 ? blue : turquoise) : rich ? enamel : stone
      const curve = (t: number) => -.56 - (rich ? 4.45 : broad ? 3.9 : 2.65) * (2 * t - 1) ** 2
      const steps = 14
      for (let j = 0; j < steps; j++) {
        const u = j / steps, v = (j + 1) / steps
        const x = a + u * (b - a), x1 = a + v * (b - a)
        s.girder([x, curve(u), z], [x1, curve(v), z], .49, rich ? 1.12 : 2.1, wash)
        if (Math.abs(f) > .9 && (broad || rich)) {
          const faceZ = z + Math.sign(z) * (rich ? .56 : 1.05)
          s.girder([x, curve(u), faceZ], [x1, curve(v), faceZ], .115, .065, light)
        }
      }
      if (i !== 0) s.pier(a, curve(0) + .81, z, 3.12, 2.6, stone)
    }
  }
}

const girderSteel = { color: 0x5c4840 }
const ballast = { color: 0x76695e }

function railway(s: Structure, z: number, spans: number, truss: boolean) {
  const half = s.length / 2, length = s.length / spans
  s.box(0, -.36, z, s.length, .75, 9.52, ballast)
  for (const side of [-1, 1]) s.pier(side * (half - .85), -.49, z, 1.7, 10.14, stone)
  for (const dz of [-2.8, -1.32, 1.32, 2.8]) s.box(0, .1, z + dz, s.length, .16, .15, nickel)
  for (let i = 0; i < spans; i++) {
    const start = i * length - half
    if (i > 0) s.pier(start, -.5, z, 2.75, 10.48, stone)
    for (const side of [-1, 1]) {
      const edge = z + side * 4.52
      s.box(start + length / 2, -.21, edge, length - .03, 1.8, .57, girderSteel)
      if (!truss) continue
      const h = i < 2 && spans === 6 ? 3.1 : 7.6
      const n = 8, step = length / n
      s.box(start + length / 2, h, edge, length - step * 2, .38, .39, girderSteel)
      for (let j = 0; j < n; j++) {
        const x = start + step * j
        if (j !== 0) {
          s.box(x, h / 2, edge, .27, h, .32, girderSteel)
          if (side < 0 && h > 4) s.box(x, h, z, .27, .34, 9.04, girderSteel)
        }
        const ascending = j % 2 === 0
        s.girder([x, ascending ? 0 : h, edge], [x + step, ascending ? h : 0, edge],
          .54, .23, girderSteel)
      }
    }
  }
}

export function createBridges(ground?: GroundMaps | THREE.Texture): THREE.Group {
  const s = new Structure()
  mainStreet(s)
  s.align(517.3, 3023.6, 669.2, 3103.4)
  lowBridge(s, 'rich')
  s.box(0, .134, -8.118, .61, .016, .42, iron)
  s.pool([0, .16, -7.9], 3.7, 2.4, 0xf7b879)
  const buck = bronzeBuck()
  buck.position.copy(s.world([0, 0, 0]))
  buck.userData.elevationAnchor = [s.offset.x, s.offset.z]
  buck.quaternion.copy(s.rotation)
  s.group.add(buck)
  s.align(481.2, 2606.4, 682, 2574.1, 'discovery')
  lowBridge(s, 'discovery')
  s.align(-624.5, 2111.55, -485.1, 2101.35, 'spring')
  lowBridge(s, 'spring')
  s.align(-115.32, 2216.58, -41.28, 2395.6)
  railway(s, 0, 6, true)
  s.align(190.8, 2375.29, 340.38, 2233.11)
  railway(s, 0, 6, false)
  s.align(259.85, 3252.69, 340.32, 3413.4)
  railway(s, -5.27, 5, true)
  railway(s, 5.27, 5, true)
  return s.finish('Scioto and Olentangy bridges', ground)
}

// Approximate block-by-block positions along the mapped North High Street
// centerline, from just south of Fifth Avenue to Goodale Street.
const archCenters = [
  [561.63, -175.95], [576.39, -80.99], [588.49, -2], [600.9, 78.99],
  [613.46, 160.99], [626.89, 248.99], [641.7, 347.01], [654.58, 429.97],
  [665.92, 503.97], [679, 589.97], [689.22, 658], [707.56, 775.95],
  [718.11, 844.95], [730.89, 928.95], [744.09, 1014.94], [757.08, 1099.94],
  [769.75, 1183.96],
]

function archSigns() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 128
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#14202a'
  ctx.fillRect(0, 0, 1024, 128)
  ctx.strokeStyle = '#bd9f6c'
  ctx.lineWidth = 4
  ctx.strokeRect(5, 5, 1014, 118)
  ctx.textAlign = 'center'
  ctx.fillStyle = '#ffecbb'
  ctx.font = 'bold 91px Georgia, serif'
  ctx.fillText('S H O R T   N O R T H', 512, 96, 950)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  const material = new THREE.MeshLambertMaterial({
    map, emissiveMap: map, emissive: 0xffebbc, emissiveIntensity: 1.28,
  })
  material.userData.night = true
  return new THREE.InstancedMesh(new THREE.PlaneGeometry(6.85, .85), material, archCenters.length * 2)
}

export function createShortNorth(): THREE.Group {
  const s = new Structure()
  const signs = archSigns()
  s.group.add(signs)
  const black = { color: 0x202a32 }
  const brass = { color: 0xb2925f }
  const colors = [0xff4d56, 0xffac49, 0xffe8bd, 0x4cd8ff, 0x6a9cff, 0xc974ff, 0xfd6fb3]
  const globe = new THREE.IcosahedronGeometry(.119)
  const globes = colors.map((color, index) => {
    const count = Math.ceil((archCenters.length - index) / colors.length) * 60
    const material = new THREE.MeshLambertMaterial({
      color: 0xf9f4dd, emissive: color, emissiveIntensity: 3.6,
    })
    material.userData.night = true
    const lights = new THREE.InstancedMesh(globe, material, count)
    lights.count = 0
    s.group.add(lights)
    return lights
  })
  for (const [i, [x, z]] of archCenters.entries()) {
    // The east-west cross section follows High's nine-degree rotation.
    // At the Cap the pillars sit between the curb and the pedestrian way.
    const w = z < 230 ? 9.85 : 8.75
    s.align(x - .9885 * w, z + .151 * w, x + .9885 * w, z - .151 * w, 'level')
    for (const dx of [-w, w]) {
      s.box(dx, .42, 0, .69, 1.64, .69, black)
      s.box(dx, 3.75, 0, .31, 5.22, .33, black)
      for (const h of [.14, 1.19, 5.88, 6.32]) {
        s.box(dx, h, 0, .52, .095, .54, brass)
      }
      s.box(dx, 6.58, 0, .33, .42, .33, gold)
      s.box(dx, 6.86, 0, .45, .14, .42, black)
    }
    const tint = colors[i % colors.length]
    const lights = globes[i % globes.length]
    s.pool([0, .043, 0], 30, 18, tint)
    const arc = (dx: number) => 8.24 - 2.09 * (dx / w) ** 2
    for (let j = 0; j < 30; j++) {
      const a = w * (j / 15 - 1), b = a + w / 15, mid = (a + b) / 2
      s.girder([a, arc(a), 0], [b, arc(b), 0], .16, .25, black)
      s.girder([a, arc(a) - .82, 0], [b, arc(b) - .82, 0], .11, .23, black)
      if (Math.abs(mid) > 3.2) {
        const y = j % 2 ? .82 : 0
        s.girder([a, arc(a) - y, 0], [b, arc(b) - .82 + y, 0], .09, .11, black)
      }
      for (const h of [arc(mid) + .16, arc(mid) - .98]) {
        const point: Point = [mid, h, 0]
        lights.setMatrixAt(lights.count++, new THREE.Matrix4().makeTranslation(s.world(point)))
        s.glow(point, tint, .38)
      }
    }
    s.box(0, 7.71, 0, 6.85, .85, .26, black)
    for (let side = 0; side < 2; side++) {
      const matrix = new THREE.Matrix4().makeRotationFromQuaternion(s.rotation)
      matrix.multiply(new THREE.Matrix4().makeRotationY(side * Math.PI))
      matrix.setPosition(s.world([0, 7.71, side ? -.16 : .16]))
      signs.setMatrixAt(i * 2 + side, matrix)
    }
  }
  s.group.add(createCap())
  return s.finish('Short North arches')
}
