import * as THREE from 'three'
import { finishes } from './materials'

export type Plan = [number, number]
export type Point = [number, number, number]
type Surface = number | keyof ReturnType<typeof finishes>
type Batch = { position: number[]; uv: number[]; color: number[] }

export const steel = 0x565963
export const stone = 0xe4cfae
export const coping = 0x969697

/** Local wall frame follows the clockwise plan, with positive depth outside. */
export class Wall {
  length: number
  point: (along: number, y: number, outward: number) => Point

  constructor(readonly building: Building, [x, z]: Plan, [x1, z1]: Plan) {
    const length = this.length = Math.hypot(x1 - x, z1 - z)
    const dx = (x1 - x) / length, dz = (z1 - z) / length
    this.point = (along, y, outward) => [
      x + dx * along + dz * outward, y, z + dz * along - dx * outward,
    ]
  }

  panel(mat: Surface, mid: number, y: number, d: number, width: number, height: number) {
    const l = mid + width / 2, r = mid - width / 2
    this.building.face(mat, this.point(l, y, d), this.point(r, y, d),
      this.point(r, y + height, d), this.point(l, y + height, d))
  }

  block(mat: Surface, mid: number, y: number, d: number, width: number, height: number, depth: number) {
    this.building.box(mat, this.point, mid, y, d, width, height, depth)
  }

  strip(mat: Surface, y: number, height: number, depth: number) {
    this.block(mat, this.length / 2, y, depth / 4, this.length + .02, height, depth)
  }
}

/** Reuse the same GPU batches for walls, skylights, signs and metalwork. */
export class Building {
  private materials = finishes()
  private batches = new Map<THREE.Material, Batch>()
  private tint = new THREE.Color()

  face(mat: Surface, a: Point, b: Point, c: Point, d?: Point) {
    const finish = typeof mat === 'number' ? this.materials.solid : this.materials[mat]
    let batch = this.batches.get(finish)
    if (!batch) {
      batch = { position: [], color: [], uv: [] }
      this.batches.set(finish, batch)
    }
    this.tint.setHex(typeof mat === 'number' ? mat : 0xffffff)
    const {r, g, b: blue} = this.tint
    const dist = (p: Point, q: Point) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])
    const u = mat === 'brick' ? dist(a, b) / 3.6 : 1
    const v = mat === 'brick' ? dist(a, d ?? c) / 3.6 : 1
    batch.position.push(...a, ...b, ...c)
    const projected = mat === 'roof' || mat === 'paving'
    const uv = ([x,,z]: Point) => batch.uv.push(.5 + x/128, .5 - z/128)
    if (projected) { uv(a); uv(b); uv(c) }
    else batch.uv.push(0, 0, u, 0, u, v)
    if (d) {
      batch.position.push(...a, ...c, ...d)
      if (projected) { uv(a); uv(c); uv(d) }
      else batch.uv.push(0, 0, u, v, 0, v)
    }
    for (let i = 0; i < (d ? 6 : 3); i++) batch.color.push(r, g, blue)
  }

  box(mat: Surface, point: Wall['point'], x: number, y: number, z: number, w: number, h: number, d: number) {
    const l = x - w / 2, r = x + w / 2, p = z - d / 2, q = z + d / 2
    const a = point(l, y, p), b = point(r, y, p), c = point(r, y, q), e = point(l, y, q)
    const A = point(l, y + h, p), B = point(r, y + h, p), C = point(r, y + h, q), E = point(l, y + h, q)
    this.face(mat, a, b, B, A)
    this.face(mat, b, c, C, B)
    this.face(mat, c, e, E, C)
    this.face(mat, e, a, A, E)
    this.face(mat, A, B, C, E)
    this.face(mat, e, c, b, a)
  }

  block(mat: Surface, x: number, y: number, z: number, w: number, h: number, d: number) {
    this.box(mat, (a,b,c) => [a,b,c], x,y,z,w,h,d)
  }

  roof(plan: Plan[], y: number, color: Surface) {
    const pts = plan.map(([x,z]) => new THREE.Vector2(x,z))
    const v: Point[] = pts.map(p => [p.x, y, p.y])
    for (const [a,b,c] of THREE.ShapeUtils.triangulateShape(pts, [])) this.face(color, v[a], v[b], v[c])
  }

  post(mat: Surface, x: number, y: number, z: number, radius: number, h: number, n = 12) {
    const ring: Plan[] = []
    for (let i = 0; i < n; i++) {
      const a = i * 2 * Math.PI / n
      ring.push([x + radius * Math.cos(a), z + radius * Math.sin(a)])
    }
    for (let i = 0; i < n; i++) {
      const [a,b] = ring[i], [c,d] = ring[(i+1)%n]
      this.face(mat, [a,y,b], [c,y,d], [c,y+h,d], [a,y+h,b])
      this.face(mat, [a,y+h,b], [c,y+h,d], [x,y+h,z])
    }
  }

  group() {
    const result = new THREE.Group()
    result.name = 'Ohio Union'
    for (const [material, batch] of this.batches) {
      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position', new THREE.Float32BufferAttribute(batch.position, 3))
      geo.setAttribute('color', new THREE.Float32BufferAttribute(batch.color, 3))
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(batch.uv, 2))
      geo.computeVertexNormals()
      result.add(new THREE.Mesh(geo, material))
    }
    return result
  }
}
