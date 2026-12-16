import {
  AdditiveBlending, BufferGeometry, Color, DataTexture, DoubleSide, Float32BufferAttribute, Group,
  LinearFilter, LinearMipMapLinearFilter, Mesh, MeshLambertMaterial, RepeatWrapping, Vector3,
} from 'three'
import { random } from '../../data'

// All measurements are metres. Each facade has its own frame with +z facing out.
type Point = [number, number, number]
type Finish = 'plain' | 'wash' | 'ironwork' | 'bronze' | 'shade' | 'pavers' | 'ashlar' | 'brick' | 'rubble' | 'slate' | 'lamp' | 'lit' | 'dim'
export type Paint = number | { color: number, finish: Finish }

export const stone: Paint = { color: 0xe3dac7, finish: 'ashlar' }
export const brick: Paint = { color: 0xb5674e, finish: 'brick' }
export const rubble: Paint = { color: 0xd3c4a3, finish: 'rubble' }
export const slate: Paint = { color: 0x676b71, finish: 'slate' }
export const lamp: Paint = { color: 0xfff0d3, finish: 'lamp' }
export const dark = 0x233541
export const iron = 0x343239
export const trim = 0xf2e8d0
export const ledge = 0xb9ac99
export const glass = 0x497080
const lit: Paint = { color: glass, finish: 'lit' }
const dim: Paint = { color: 0x3a5667, finish: 'dim' }

// Repeat a procedurally laid 4 m panel. Brick bonds and courses line up at seams.
function courses(columns: number, rows: number, rough: boolean) {
  const size = 256
  const pixels = new Uint8Array(size * size * 4)
  const rng = random(173)
  for (let row = 0; row < rows; row++) {
    const widths = Array.from({ length: columns }, () => rough ? 0.6 + rng() : 1)
    const scale = size / widths.reduce((a, b) => a + b, 0)
    const y0 = Math.round(row * size / rows)
    const y1 = Math.round((row + 1) * size / rows)
    let offset = (row % 2) * scale * .5
    for (const width of widths) {
      const tone = 190 + rng() * 62
      const x0 = Math.round(offset)
      offset += width * scale
      for (let x = x0; x < Math.round(offset); x++) {
        for (let y = y0; y < y1; y++) {
          const grain = (rng() - .5) * (rough ? 55 : 12)
          const joint = x === x0 || y === y0
          const v = Math.max(0, Math.min(255, joint ? (rough ? 92 : 152) : tone + grain))
          const i = (y * size + x % size) * 4
          pixels[i] = pixels[i + 1] = pixels[i + 2] = v
          pixels[i + 3] = 255
        }
      }
    }
  }
  const texture = new DataTexture(pixels, size, size)
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.minFilter = LinearMipMapLinearFilter
  texture.magFilter = LinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}

// Bright ceiling strips fade toward the sill in each glazed bay.
function windowMap() {
  const size = 64
  const pixels = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size, v = y / size
      const edge = Math.min(1, 8*u, 8*(1-u), 8*v, 8*(1-v))
      const lights = v > .79 && v < .85 && Math.cos(4*Math.PI*u) < 0
      const value = lights ? 255 : (63 + v*139) * (.58 + edge*.42)
      const i = (y*size + x)*4
      pixels[i] = pixels[i+1] = pixels[i+2] = value
      pixels[i+3] = 255
    }
  }
  const map = new DataTexture(pixels, size, size)
  map.magFilter = LinearFilter
  map.minFilter = LinearMipMapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}

// Soft falloffs for architectural uplights and contact shadows under street furniture.
function falloff(shadow: boolean) {
  const size = 64
  const pixels = new Uint8Array(size*size*4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x+.5)/size-.5, v = (y+.5)/size
      const intensity = shadow ? Math.max(0, 1-4*(u*u+(v-.5)**2))**2 :
        Math.exp(-7*u*u/(.074+v*v)) * (1-v)**1.83 * Math.min(1,v*47)
      const i = (y*size+x)*4
      pixels[i] = pixels[i+1] = pixels[i+2] = 255*intensity
      pixels[i+3] = 255
    }
  }
  const map = new DataTexture(pixels,size,size)
  map.magFilter = map.minFilter = LinearFilter
  map.needsUpdate = true
  return map
}

// The repeating circle and long oval in the Mirror Lake iron railings.
function wroughtIron() {
  const w = 48, h = 240
  const texels = new Uint8Array(w*h*4).fill(255)
  for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
    const u = (x+.5)/w-.5, v = (y+.5)/h*5
    const round = Math.hypot(u,v-4.48)
    const long = Math.hypot(u,v-Math.max(.5,Math.min(3.47,v)))
    const d = Math.min(Math.abs(round-.43),Math.abs(long-.43))
    texels[4*(x+w*y)+3] = d < .061 ? 255 : 0
  }
  const map = new DataTexture(texels,w,h)
  map.wrapS = map.wrapT = RepeatWrapping
  map.repeat.set(20,4)
  map.anisotropy = 4
  map.magFilter = LinearFilter
  map.minFilter = LinearMipMapLinearFilter
  map.generateMipmaps = map.needsUpdate = true
  return map
}

function material(finish: Finish) {
  const m = new MeshLambertMaterial({ vertexColors: true })
  switch (finish) {
    case 'ironwork':
      m.map = wroughtIron()
      m.side = DoubleSide
      m.alphaTest = .36
      break
    case 'wash':
      m.color.setHex(0)
      m.emissive.setHex(0xffb665)
      m.emissiveMap = falloff(false)
      m.emissiveIntensity = .56
      m.userData.night = true
      m.transparent = true
      m.blending = AdditiveBlending
      m.depthWrite = false
      break
    case 'shade':
      m.color.setHex(0)
      m.alphaMap = falloff(true)
      m.opacity = .6
      m.transparent = true
      m.depthWrite = false
      m.polygonOffset = true
      m.polygonOffsetFactor = -1.3
      m.polygonOffsetUnits = -3
      break
    case 'bronze':
      m.emissive.setHex(0xefa658)
      m.emissiveIntensity = .023
      m.userData.night = true
      break
    case 'pavers':
      m.map = courses(16, 32, false)
      m.map.anisotropy = 8
      m.polygonOffset = true
      m.polygonOffsetFactor = -1.2
      m.polygonOffsetUnits = -2
      break
    case 'brick': m.map = courses(16, 44, false); break
    case 'rubble': m.map = courses(8, 16, true); break
    case 'slate': m.map = courses(13, 19, true); break
    case 'ashlar': m.map = courses(4, 8, false); break
    case 'lamp':
    case 'lit':
    case 'dim':
      m.emissive.setHex(finish === 'lamp' ? 0xffdb9a : finish === 'lit' ? 0xffb563 : 0xffcd87)
      if (finish !== 'lamp') m.emissiveMap = windowMap()
      m.emissiveIntensity = finish === 'lamp' ? 2.3 : finish === 'lit' ? 1.52 : .33
      m.userData.night = true
      break
  }
  return m
}

class Batch {
  positions: number[] = []
  colors: number[] = []
  uv: number[] = []
  indices: number[] = []
  details: number[] = []

  mesh(m: MeshLambertMaterial, maxDistance: number) {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(this.positions, 3))
    geo.setAttribute('color', new Float32BufferAttribute(this.colors, 3))
    geo.setAttribute('uv', new Float32BufferAttribute(this.uv, 2))
    geo.setIndex(this.indices.concat(this.details))
    geo.computeVertexNormals()
    const mesh = new Mesh(geo, m)
    mesh.castShadow = mesh.receiveShadow = !m.transparent
    if (this.details.length || Number.isFinite(maxDistance)) {
      // One indexed draw. Skip the tail of tiny ornaments and mullions beyond campus.
      geo.computeBoundingSphere()
      const coarse = this.indices.length, all = geo.index!.count
      const center = new Vector3(), eye = new Vector3()
      const radius = 460 + geo.boundingSphere!.radius
      const limit = maxDistance + geo.boundingSphere!.radius
      mesh.onBeforeRender = (_, __, camera) => {
        center.copy(geo.boundingSphere!.center).applyMatrix4(mesh.matrixWorld)
        eye.setFromMatrixPosition(camera.matrixWorld)
        const d = eye.distanceToSquared(center)
        geo.drawRange.count = d > limit*limit ? 0 : d > radius*radius ? coarse : all
      }
    }
    return mesh
  }
}

const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

// Batch the stonework, glass and trim separately per building for frustum culling.
export class Masonry {
  private readonly batches = new Map<Finish, Batch>()
  private readonly rng = random(173)
  private readonly color = new Color()
  private x = 0
  private z = 0
  private c = 1
  private s = 0

  windowLight() {
    const v = this.rng()
    return v < .17 ? dark : v < .51 ? dim : lit
  }

  build(name: string, x: number, z: number, yaw: number, maxDistance = Infinity) {
    const group = new Group()
    group.name = name
    group.position.set(x, 0, z)
    group.rotation.y = yaw
    for (const [finish, batch] of this.batches) group.add(batch.mesh(material(finish),maxDistance))
    return group
  }

  frame(x: number, z: number, yaw: number, fn: () => void) {
    const { x: ox, z: oz, c, s } = this
    this.x = ox + x * c + z * s
    this.z = oz - x * s + z * c
    this.c = c * Math.cos(yaw) - s * Math.sin(yaw)
    this.s = s * Math.cos(yaw) + c * Math.sin(yaw)
    fn()
    this.x = ox
    this.z = oz
    this.c = c
    this.s = s
  }

  face(p: Paint, a: Point, b: Point, c: Point, d?: Point, shade = 1, u = 0, v = 0) {
    const finish = typeof p === 'number' ? 'plain' : p.finish
    const col = this.color.setHex(typeof p === 'number' ? p : p.color)
    let batch = this.batches.get(finish)
    if (!batch) this.batches.set(finish, batch = new Batch())
    const index = batch.positions.length / 3
    const w = dist(a, b)
    const h = dist(a, d ?? c)
    const tiny = finish === 'plain' && w*h < .18 && (Math.max(w,h) < .88 || Math.min(w,h) < .065)
    const indices = tiny ? batch.details : batch.indices
    const vertex = ([x,y,z]: Point, su: number, sv: number, ao: number) => {
      batch.positions.push(this.x + x * this.c + z * this.s, y, this.z - x * this.s + z * this.c)
      batch.colors.push(col.r * ao, col.g * ao, col.b * ao)
      if (finish === 'lit' || finish === 'dim' || finish === 'wash' || finish === 'shade') batch.uv.push(su / w, sv / h)
      else if (finish === 'pavers') batch.uv.push(x * .25, z * .25)
      else batch.uv.push((u + su) * .25, (v + sv) * .25)
    }
    vertex(a, 0, 0, shade)
    vertex(b, w, 0, shade)
    vertex(c, d ? w : w * .5, h, 1)
    indices.push(index, index + 1, index + 2)
    if (d) {
      vertex(d, 0, h, 1)
      indices.push(index, index + 2, index + 3)
    }
  }

  uplight(x: number, y: number, z: number, width: number, height: number) {
    this.panel({ color: 0, finish: 'wash' }, x, y, z+.03, width, height)
  }

  contact(x: number, z: number, w: number, d: number, y=.052) {
    const l=x-w/2, r=x+w/2, f=z+d/2, b=z-d/2
    this.face({ color: 0, finish: 'shade' },[l,y,f],[r,y,f],[r,y,b],[l,y,b])
  }

  panel(p: Paint, x: number, y: number, z: number, w: number, h: number, shade = .75) {
    const l = x - w/2, r = x + w/2
    this.face(p, [l,y,z], [r,y,z], [r,y+h,z], [l,y+h,z], shade, l, y)
  }

  box(p: Paint, x: number, y: number, z: number, w: number, h: number, depth: number) {
    const l = x - w/2, r = x + w/2, f = z + depth/2, b = z - depth/2, t = y + h
    const shade = y === 0 ? .46 : .85
    this.panel(p, x, y, f, w, h, shade)
    this.face(p, [r,y,f], [r,y,b], [r,t,b], [r,t,f], shade, -f, y)
    this.face(p, [r,y,b], [l,y,b], [l,t,b], [r,t,b], shade, -r, y)
    this.face(p, [l,y,b], [l,y,f], [l,t,f], [l,t,b], shade, b, y)
    this.face(p, [l,t,f], [r,t,f], [r,t,b], [l,t,b])
    if (y > 0) this.face(p, [l,y,b], [r,y,b], [r,y,f], [l,y,f])
  }

  drum(p: Paint, x: number, y: number, z: number, r: number, h: number, top = r, count = 24) {
    const point = (i: number, radius: number, elevation: number): Point =>
      [x + radius * Math.sin(i * 2*Math.PI/count), elevation, z + radius * Math.cos(i * 2*Math.PI/count)]
    for (let i = 0; i < count; i++) {
      const a = point(i,r,y), b = point(i+1,r,y)
      const c = point(i+1,top,y+h), d = point(i,top,y+h)
      this.face(p, a, b, c, top ? d : undefined, .8, 2*Math.PI*r*i/count, y)
      if (top > 0) this.face(p, d, c, [x,y+h,z])
      if (y > 0) this.face(p, b, a, [x,y,z])
    }
  }

  // Truncated hip, mansard, or ridge roof according to the top rectangle.
  roof(p: Paint, x: number, y: number, z: number, w: number, h: number, depth: number, tw: number, td: number) {
    const l = x - w/2, r = x + w/2, f = z + depth/2, b = z - depth/2, t = y + h
    const l2 = x - tw/2, r2 = x + tw/2, f2 = z + td/2, b2 = z - td/2
    this.face(p, [l,y,f], [r,y,f], [r2,t,f2], tw ? [l2,t,f2] : undefined)
    this.face(p, [r,y,f], [r,y,b], [r2,t,b2], td ? [r2,t,f2] : undefined)
    this.face(p, [r,y,b], [l,y,b], [l2,t,b2], tw ? [r2,t,b2] : undefined)
    this.face(p, [l,y,b], [l,y,f], [l2,t,f2], td ? [l2,t,b2] : undefined)
    if (tw && td) this.face(p, [l2,t,f2], [r2,t,f2], [r2,t,b2], [l2,t,b2])
  }

  arc(p: Paint, x: number, y: number, z: number, rx: number, ry: number, thickness = 0, full = false) {
    const count = full ? 32 : 12
    const point = (i: number, t: number): Point => {
      const angle = (full ? 2 : 1) * Math.PI * i / count
      return [x + (rx-t) * Math.cos(angle), y + (ry-t) * Math.sin(angle), z]
    }
    for (let i = 0; i < count; i++) {
      this.face(p, point(i,0), point(i+1,0), thickness ? point(i+1,thickness) : [x,y,z], thickness ? point(i,thickness) : undefined)
    }
  }

  bar(p: Paint, x: number, y: number, endX: number, endY: number, z: number, width: number) {
    const length = Math.hypot(endX-x, endY-y)
    const dx = (y-endY)*width/(2*length), dy = (endX-x)*width/(2*length)
    this.face(p, [x-dx,y-dy,z], [endX-dx,endY-dy,z], [endX+dx,endY+dy,z], [x+dx,y+dy,z])
  }
}

export function pane(
  m: Masonry, x: number, y: number, z: number, w: number, h: number,
  columns = 2, rows = 3, frame: Paint = iron, fill = m.windowLight(),
) {
  m.panel(0x221f22, x, y - .1, z + .04, w + .2, h + .2)
  m.panel(fill, x, y, z + .065, w, h, .45)
  for (let i = 1; i < columns; i++)
    m.panel(frame, x + w * (i / columns - .5), y, z + .085, .055, h)
  for (let i = 1; i < rows; i++)
    m.panel(frame, x, y + h * i / rows, z + .1, w, .055)
  m.box(ledge, x, y - .18, z + .09, w + .42, .15, .32)
}

export function doorway(m: Masonry, x: number, y: number, z: number, w: number, h: number) {
  const r = w/2
  m.panel(iron, x, y, z + .08, w, h)
  m.arc(dark, x, y+h, z + .09, r, r)
  m.arc(ledge, x, y+h, z + .12, r + .25, r + .25, .28)
  m.arc(trim, x, y+h, z + .13, r + .29, r + .29, .08)
  for (const side of [-1,1]) {
    m.box(ledge, x + side * (r + .1), y, z + .12, .25, h, .26)
    m.panel(0x563b2d, x + side*r/2, y, z + .1, r - .06, h)
    m.panel(dim, x + side*r/2, y + h * .32, z + .16, r * .75, h * .61)
    m.box(0xbc9955, x + side*.12, y + 1, z + .2, .045, .37, .07)
  }
  m.drum(lamp, x, y + h + r*.45, z + .26, .13, .3, .09, 8)
}
