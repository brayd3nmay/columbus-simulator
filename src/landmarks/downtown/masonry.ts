import * as THREE from 'three'
import { groundPanels } from './grade.ts'
import type { Inscription } from './lettering.ts'
import { Halos } from './halos.ts'

export type Point = [number, number]
type Vertex = [number, number, number]
type Grid = {
  bays: number
  floors: number
  width: number
  height: number
  glass: number
  light: number
}
export type Finish = number | { base: number; bottom?: number; top?: number; grid?: Grid; course?: number; polished?: boolean }

export function lit(base: number, bottom: number, top = bottom): Finish {
  return { base, bottom, top }
}

export function windows(base: number, bays: number, floors: number, width = 0.91, height = 0.62,
                        glass = 0x35526a, light = 1): Finish {
  return { base, grid: { bays, floors, width, height, glass, light } }
}

export function rect(x: number, z: number, w: number, d: number, bevel = 0): Point[] {
  const l = x - w / 2, r = x + w / 2, n = z - d / 2, s = z + d / 2
  const b = bevel
  return b ? [[l+b,n],[r-b,n],[r,n+b],[r,s-b],[r-b,s],[l+b,s],[l,s-b],[l,n+b]]
    : [[l,n],[r,n],[r,s],[l,s]]
}

export function circle(x: number, z: number, radius: number, count: number): Point[] {
  return Array.from({ length: count }, (_, i) => {
    const a = (i - 0.5) * 2 * Math.PI / count
    return [x + radius * Math.cos(a), z + radius * Math.sin(a)]
  })
}

const palette = new Map<number, THREE.Color>()
function rgb(hex = 0) {
  let c = palette.get(hex)
  if (!c) { c = new THREE.Color(hex); palette.set(hex, c) }
  return c
}

// The footprint runs clockwise in the map's east/south plane. A positive
// projection from a wall points out to the street.
export class Wall {
  readonly length: number
  private dx: number
  private dz: number
  private center: Point
  private model: Masonry

  constructor(model: Masonry, a: Point, b: Point) {
    this.model = model
    this.length = Math.hypot(b[0] - a[0], b[1] - a[1])
    this.dx = (b[0] - a[0]) / this.length
    this.dz = (b[1] - a[1]) / this.length
    this.center = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  }

  at(u: number, out: number): Point {
    return [this.center[0] + u * this.dx + out * this.dz, this.center[1] + u * this.dz - out * this.dx]
  }

  panel(u: number, w: number, low: number, high: number, out: number, finish: Finish) {
    const a = this.at(u - w / 2, out), b = this.at(u + w / 2, out)
    this.model.side(a, b, low, high, finish)
  }

  relief(u: number, w: number, low: number, high: number, out: number, finish: Finish, inset = 0.04) {
    const l = u - w / 2, r = u + w / 2
    this.model.prism([this.at(l, out), this.at(r, out), this.at(r, -inset), this.at(l, -inset)], low, high, finish)
  }

  brace(u1: number, y1: number, u2: number, y2: number, width: number, out: number, finish: Finish) {
    const d = Math.hypot(u2 - u1, y2 - y1)
    const du = (y2 - y1) * width / (2 * d), dy = (u1 - u2) * width / (2 * d)
    const point = (u: number, y: number): Vertex => {
      const [x, z] = this.at(u, out)
      return [x, y, z]
    }
    this.model.face([point(u1 + du, y1 + dy), point(u1 - du, y1 - dy),
      point(u2 - du, y2 - dy), point(u2 + du, y2 + dy)], finish)
  }

  disk(u: number, y: number, radius: number, out: number, finish: Finish, segments = 24) {
    this.model.face(circle(u, y, radius, segments).reverse().map(([t, h]) => {
      const [x, z] = this.at(t, out)
      return [x, h, z]
    }), finish)
  }

  cornice(u: number, w: number, low: number, rise: number, out: number, finish: Finish) {
    this.brace(u - w/2, low, u, low + rise, 0.32, out, finish)
    this.brace(u, low + rise, u + w/2, low, 0.32, out, finish)
    this.panel(u, w, low - 0.35, low, out, finish)
  }

  lamp(u: number, y: number, out: number, radius: number, color: number, power: number) {
    const [x,z] = this.at(u, out)
    this.model.halos.add(x,y,z,radius,color,power)
  }

  label(text: string, y: number, w: number, h: number, out: number, color = '#ffffff', family = 'Arial, sans-serif') {
    this.model.lettering.push({
      left: this.at(w/2,out), right: this.at(-w/2,out), y, height:h, text, color, family
    })
    for (const u of [-0.32,0,0.32]) this.lamp(u * w, y, out + 0.15, h * 2.2, Number.parseInt(color.slice(1), 16), 0.095)
  }

  pediment(u: number, w: number, low: number, high: number, out: number, finish: Finish) {
    const [xl, zl] = this.at(u - w / 2, out), [xr, zr] = this.at(u + w / 2, out)
    const [xt, zt] = this.at(u, out)
    this.model.face([[xl, low, zl], [xt, high, zt], [xr, low, zr]], finish)
  }
}

// One indexed mesh per building. Flat faces have independent shading normals,
// window spacing and a vertical falloff for architectural floodlighting.
export class Masonry {
  readonly halos = new Halos()
  readonly signs: THREE.Mesh[] = []
  readonly lettering: Inscription[] = []
  private positions: number[] = []
  private colors: number[] = []
  private light: number[] = []
  private grids: number[] = []
  private glass: number[] = []
  private uv: number[] = []
  private indices: number[] = []

  face(vertices: Vertex[], finish: Finish) {
    const y=vertices[0][1]
    if (y<0.52 && vertices.every(v=>v[1]<=0.52) && vertices.some(v=>
      Math.abs(v[0]-vertices[0][0])>2 || Math.abs(v[2]-vertices[0][2])>2)) {
      groundPanels(vertices, panel=>this.surface(panel, finish))
    } else this.surface(vertices, finish)
  }

  private surface(vertices: Vertex[], finish: Finish) {
    const start = this.positions.length / 3
    const surface = typeof finish === 'number' ? { base: finish } : finish
    const g = surface.grid
    const base = rgb(surface.base), glass = rgb(g?.glass)
    const u = (start * 17) % 127, v = (start * 47) % 127
    for (let i = 0; i < vertices.length; i++) {
      const high = i === 1 || i === 2
      const glow = rgb(high ? surface.top : surface.bottom)
      this.positions.push(...vertices[i])
      this.colors.push(base.r, base.g, base.b)
      this.light.push(glow.r, glow.g, glow.b)
      this.glass.push(glass.r, glass.g, glass.b)
      this.grids.push(g?.width ?? -(surface.course ?? 0), g?.height ?? 0, g?.light ?? (surface.polished ? -1 : 0))
      this.uv.push(u + (g && i >= 2 ? g.bays : 0), v + (g && high ? g.floors : 0))
      if (i >= 2) this.indices.push(start, start + i - 1, start + i)
    }
  }

  side([x1, z1]: Point, [x2, z2]: Point, low: number, high: number, finish: Finish) {
    this.face([[x1, low, z1], [x1, high, z1], [x2, high, z2], [x2, low, z2]], finish)
  }

  // All sections used for these landmarks are convex, including the roof caps.
  loft(foot: Point[], rim: Point[], low: number, high: number, finish: Finish, roof?: number) {
    const walls = foot.map((a, i) => {
      const j = (i + 1) % foot.length, b = foot[j]
      this.face([[a[0], low, a[1]], [rim[i][0], high, rim[i][1]],
        [rim[j][0], high, rim[j][1]], [b[0], low, b[1]]], finish)
      return new Wall(this, a, b)
    })
    const cap = typeof finish === 'number' ? finish : finish.base
    this.face(rim.map(([x,z]): Vertex => [x, high, z]).reverse(), roof ?? cap)
    if (low > 0.1) this.face(foot.map(([x,z]): Vertex => [x, low, z]), cap)
    return walls
  }

  prism(foot: Point[], low: number, high: number, finish: Finish, roof?: number) {
    return this.loft(foot, foot, low, high, finish, roof)
  }

  box(x: number, z: number, w: number, d: number, low: number, high: number, finish: Finish, roof?: number) {
    return this.prism(rect(x, z, w, d), low, high, finish, roof)
  }

  round(x: number, z: number, r: number, low: number, high: number, finish: Finish, segments = 12, top = r) {
    return this.loft(circle(x, z, r, segments), circle(x, z, top, segments), low, high, finish)
  }

  mesh(material: THREE.Material) {
    const geometry = new THREE.BufferGeometry()
    geometry.setIndex(this.indices)
    for (const [attribute, values] of Object.entries({
      position: this.positions, color: this.colors, glow: this.light,
      openings: this.grids, glazing: this.glass, uv: this.uv,
    })) geometry.setAttribute(attribute, new THREE.Float32BufferAttribute(values, attribute === 'uv' ? 2 : 3))
    geometry.computeVertexNormals()
    const mesh = new THREE.Mesh(geometry, material)
    mesh.castShadow = mesh.receiveShadow = true
    for (const sign of this.signs) mesh.add(sign)
    return mesh
  }
}
