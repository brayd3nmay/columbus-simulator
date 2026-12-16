import * as T from 'three'
import { Museum, texture, type Point } from '../orton/model'
import { patrons, type Guest } from '../shop/people'
import { theme } from '../shop/theme'
import type { Time } from '../../sky'

export { texture, type Point }
export const pi = Math.PI,
  tau = pi * 2
export const ink = 0x242733,
  silver = 0xbbc6cb,
  snow = 0xf5f3ed,
  red = 0xb82838,
  oak = 0xc37d38

type Stop = { x: number; z: number; w: number; d: number; co: number; si: number; r: number }
type Drawing = (c: CanvasRenderingContext2D) => void

/** One local coordinate system per level. Furniture, partitions and their
 * footprints are authored together. The player has a small circular clearance. */
export class Floor extends Museum {
  stops: Stop[] = []
  people: Guest[] = []
  art = new Map<string, T.Texture>()
  outside: T.MeshBasicMaterial[] = []
  windows: T.MeshBasicMaterial[] = []
  private graphics = new Map<T.Texture, T.Mesh[]>()
  private animate?: (dt: number) => void
  private time?: Time

  block(x: number, z: number, w: number, d: number, yaw = 0, pad = 0.23) {
    this.stops.push({ x, z, w: w / 2, d: d / 2, co: Math.cos(yaw), si: Math.sin(yaw), r: pad * pad })
  }
  disc(x: number, z: number, r: number) {
    this.block(x, z, 0, 0, 0, r + 0.23)
  }
  clear(x: number, z: number) {
    for (const stop of this.stops) {
      const dx = x - stop.x,
        dz = z - stop.z
      const u = Math.max(0, Math.abs(stop.co * dx - stop.si * dz) - stop.w)
      if (u * u > stop.r) continue
      const v = Math.max(0, Math.abs(stop.si * dx + stop.co * dz) - stop.d)
      if (u * u + v * v < stop.r) return false
    }
    return true
  }
  guest(x: number, z: number, yaw: number, seat?: number, staff = false) {
    this.people.push({ x, z, yaw, seat, staff })
    if (!seat) {
      this.disc(x, z, 0.31)
      this.shadow(x, 0.008, z, 1.3, 0.82)
    }
  }
  graphic(name: string, w: number, h: number, draw: Drawing) {
    if (!this.art.has(name)) this.art.set(name, texture(w, h, draw))
    return this.art.get(name)!
  }
  // Group all repeated screen, book and label faces by texture.
  print(p: Point, w: number, h: number, map: T.Texture) {
    const plane = this.plane(p, w, h, map)
    plane.updateMatrix()
    this.scene.remove(plane)
    if (!this.graphics.has(map)) this.graphics.set(map, [])
    this.graphics.get(map)!.push(plane)
  }
  label(p: Point, w: number, h: number, line: string, bg = '#272f3d', fg = '#ffffff', sub = '') {
    const b = Math.max(80, Math.round((700 * h) / w))
    const map = this.graphic(line + bg + fg + sub, 700, b, (c) => {
      c.fillStyle = bg
      c.fillRect(0, 0, 700, b)
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillStyle = fg
      c.font = 'bold ' + b * (sub ? 0.405 : 0.599) + 'px Arial, sans-serif'
      c.fillText(line, 350, b * (sub ? 0.368 : 0.546), 653)
      if (sub) {
        c.font = '' + b * 0.22 + 'px Arial, sans-serif'
        c.fillText(sub, 350, b * 0.766, 650)
      }
    })
    this.print(p, w, h, map)
  }

  build(offsetX = 0, offsetZ = 0) {
    this.finish()
    for (const [map, planes] of this.graphics) {
      const mesh = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map }), planes.length)
      planes.forEach((p, i) => {
        const { width, height } = (p.geometry as T.PlaneGeometry).parameters
        mesh.setMatrixAt(i, p.matrix.scale(new T.Vector3(width, height, 1)))
      })
      this.scene.add(mesh)
    }
    this.graphics.clear()
    if (this.people.length) {
      // The shared city character shader takes its instance matrices in world space.
      const cast = new T.Scene()
      cast.position.set(-offsetX, 0, -offsetZ)
      this.scene.add(cast)
      const guests = this.people.map((p) => ({ ...p, x: p.x + offsetX, z: p.z + offsetZ }))
      this.animate = patrons(cast, guests, theme({ name: 'Terra Byte Café', kind: 'Cafe', accent: '#973838' }))
    }
    // Light falloff under the desks, along the low wall trim and below the
    // floating fixtures. Bake this once on the indexed, static vertex batches.
    for (const child of this.scene.children) {
      if (!(child instanceof T.Mesh) || !(child.material instanceof T.MeshPhongMaterial) || child.material.transparent) continue
      const { position, normal, color } = child.geometry.attributes
      if (!color) continue
      for (let j = 0; j < position.count; j++) {
        const h = position.getY(j)
        const rim = 0.69 + 0.31 * Math.min(1, Math.max(0, h) * 1.13)
        const overhead = 1 - 0.14 * Math.max(0, -normal.getY(j))
        const a = rim * overhead
        color.setXYZ(j, a * color.getX(j), a * color.getY(j), a * color.getZ(j))
      }
    }
  }
  update(dt: number, time: Time) {
    this.animate?.(dt)
    if (this.time === time) return
    this.time = time
    const night = time === 'Night',
      dusk = time === 'Sunset'
    this.outside.forEach((mat) => mat.color.setHex(night ? 0x475d8a : dusk ? 0xffbf92 : 0xffffff))
    this.windows.forEach((mat) => (mat.opacity = night ? 0.022 : dusk ? 0.109 : 0.21))
  }
}

export function lamp(scene: T.Object3D, p: Point, color: number, power: number, reach: number) {
  const l = new T.PointLight(color, power, reach, 2)
  l.position.set(...p)
  scene.add(l)
  return l
}
