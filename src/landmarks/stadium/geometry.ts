import * as THREE from 'three'

export type Point = [x: number, y: number, z: number]
type UV = [u0: number, v0: number, u1: number, v1: number]

const baseUV: UV = [0, 0, 1, 1]

/** Local right, up and outward directions for a bay in the stadium wall. */
export function bay(x: number, z: number, heading: number) {
  const c = Math.cos(heading), s = Math.sin(heading)
  return (right: number, y: number, out = 0): Point => [
    x + c * right + s * out, y, z + c * out - s * right
  ]
}

export type Bay = ReturnType<typeof bay>

export function between(a: Point, b: Point, t: number): Point {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
}

/** Build a single indexed mesh per finish, including all repeated bays and seating. */
export class Batch {
  private positions: number[] = []
  private colors: number[] = []
  private uvs: number[] = []
  private indices: number[] = []
  private palette = new Map<number, THREE.Color>()
  readonly material: THREE.Material

  constructor(material: THREE.Material) {
    this.material = material
  }

  /** An indexed patch sampling a solid swatch in the texture atlas. */
  patch(points: Point[], faces: number[][], u: number, v: number) {
    const base = this.positions.length / 3
    for (const p of points) {
      this.positions.push(...p)
      this.uvs.push(u, v)
      if (this.material.vertexColors) this.colors.push(1, 1, 1)
    }
    for (const [a,b,c] of faces) this.indices.push(base+a, base+b, base+c)
  }

  quad(a: Point, b: Point, c: Point, d: Point, color = 0xffffff, uv = baseUV) {
    const i = this.positions.length / 3
    this.positions.push(...a, ...b, ...c, ...d)
    this.indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
    if (this.material.vertexColors) {
      let tone = this.palette.get(color)
      if (!tone) {
        tone = new THREE.Color(color)
        this.palette.set(color, tone)
      }
      const {r, g, b} = tone
      this.colors.push(r,g,b, r,g,b, r,g,b, r,g,b)
    }
    const [u0,v0,u1,v1] = uv
    this.uvs.push(u0,v0, u1,v0, u1,v1, u0,v1)
  }

  panel(frame: Bay, x: number, y: number, depth: number, w: number, h: number, color?: number) {
    this.quad(frame(x-w/2,y-h/2,depth), frame(x+w/2,y-h/2,depth),
              frame(x+w/2,y+h/2,depth), frame(x-w/2,y+h/2,depth), color)
  }

  box(frame: Bay, x: number, y: number, z: number, w: number, h: number, d: number, color?: number) {
    const x0 = x - w/2, x1 = x + w/2, y0 = y - h/2, y1 = y + h/2, z0 = z - d/2, z1 = z + d/2
    const a = frame(x0,y0,z1), b = frame(x1,y0,z1), c = frame(x1,y1,z1), e = frame(x0,y1,z1)
    const A = frame(x0,y0,z0), B = frame(x1,y0,z0), C = frame(x1,y1,z0), E = frame(x0,y1,z0)
    this.quad(a,b,c,e,color)
    this.quad(B,A,E,C,color)
    this.quad(A,a,e,E,color)
    this.quad(b,B,C,c,color)
    this.quad(e,c,C,E,color)
    this.quad(A,B,b,a,color)
  }

  addTo(group: THREE.Group, name: string) {
    const geo = new THREE.BufferGeometry()
    geo.setIndex(this.indices)
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3))
    if (this.colors.length) geo.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3))
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(this.uvs, 2))
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
    const mesh = new THREE.Mesh(geo, this.material)
    mesh.name = name
    mesh.userData.night = this.material.blending === THREE.AdditiveBlending
    group.add(mesh)
  }
}
