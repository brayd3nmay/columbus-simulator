import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  IcosahedronGeometry,
  InstancedBufferAttribute,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  PlaneGeometry,
  Scene,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  type BufferGeometry,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { Interior } from '../types'
import { type Side, type Theme } from './theme'
import { finish as f, surfaces } from './light'
import { atlas, mapOf, paint, type Print } from './print'
import { patrons, type Guest } from './people'

type Instance = { pose: Object3D; color: number; surface: number }
type Bounds = { x: number; z: number; w: number; d: number }
type Mark = { x: number; z: number; r: number; label: string }
type Animator = (dt: number) => void
export const pi = Math.PI

function gradient(halo: boolean) {
  const map = mapOf(
    paint(64, 64, (c) => {
      const stops = c.createRadialGradient(32, 32, 0, 32, 32, 32)
      const color = halo ? '255,248,221' : '18,7,5'
      stops.addColorStop(0, 'rgba(' + color + ',' + (halo ? 0.79 : 0.82) + ')')
      stops.addColorStop(halo ? 0.32 : 0.48, 'rgba(' + color + ',' + (halo ? 0.33 : 0.53) + ')')
      stops.addColorStop(1, 'rgba(' + color + ',0)')
      c.fillStyle = stops
      c.fillRect(0, 0, 64, 64)
    })
  )
  return new MeshBasicMaterial({ map, transparent: true, depthWrite: false })
}

/** Build in wall-local coordinates, facing into the room along +Z. The same
 * transforms place the props, patrons, navigation bounds and location labels. */
export class Room {
  scene = new Scene()
  private origin = { x: 0, z: 0, yaw: 0 }
  private batches = new Map<BufferGeometry, Instance[]>()
  private prints = new Map<Print, Object3D[]>()
  private boxes: Bounds[] = []
  private labels: Mark[] = []
  private guests: Guest[] = []
  private boxShape = new BoxGeometry()
  private cushion = new RoundedBoxGeometry(1, 1, 1, 1, 0.112)
  private drum = new CylinderGeometry(1, 1, 1, 14)
  private rodShape = new CylinderGeometry(1, 1, 1, 7)
  private cone = new CylinderGeometry(0.51, 1, 1, 12)
  private bead = new IcosahedronGeometry(1, 0)
  private ballShape = new SphereGeometry(1, 9, 6)
  private hoopShape = new TorusGeometry(0.86, 0.14, 5, 15)
  private shadowShape = new PlaneGeometry()
  private haloShape = new PlaneGeometry()
  animations: Animator[] = []
  baseZone: string
  width: number
  depth: number
  ceiling: number
  constructor(public t: Theme) {
    this.scene.background = new Color(t.dark ? 0x261820 : 0xe4d4c6)
    this.width = t.width
    this.depth = t.depth
    this.ceiling = t.ceiling
    this.baseZone = t.bar ? 'Main room' : t.cafe ? 'Café' : t.retail ? 'Sales floor' : 'Dining room'
  }

  position(x: number, z: number) {
    const { x: u, z: v, yaw } = this.origin
    const s = Math.sin(yaw),
      c = Math.cos(yaw)
    return { x: u + x * c + z * s, z: v + z * c - x * s }
  }

  frame(x: number, z: number, yaw: number, draw: () => void) {
    const previous = this.origin
    this.origin = { ...this.position(x, z), yaw: previous.yaw + yaw }
    draw()
    this.origin = previous
  }

  wall(side: Side, draw: () => void) {
    this.frame(side * this.width, side ? 0 : -this.depth, (-side * pi) / 2, draw)
  }

  block(x: number, z: number, w: number, d: number, shadow = true) {
    const center = this.position(x, z)
    const s = Math.abs(Math.sin(this.origin.yaw)),
      c = Math.abs(Math.cos(this.origin.yaw))
    this.boxes.push({ ...center, w: (w * c + d * s) / 2 + 0.235, d: (d * c + w * s) / 2 + 0.235 })
    if (shadow) this.shadow(x, z, w * 1.42 + 0.46, d * 1.42 + 0.46)
  }

  mark(x: number, z: number, r: number, label: string) {
    this.labels.push({ ...this.position(x, z), r, label })
  }

  guest(x: number, z: number, yaw: number, seat?: number, staff = false, floor = 0, dance = false) {
    this.guests.push({ ...this.position(x, z), yaw: this.origin.yaw + yaw, seat, staff, floor, dance })
    if (!seat) this.shadow(x, z, 0.96, 0.82)
  }

  transform(x: number, y: number, z: number, w: number, h: number, d: number) {
    const center = this.position(x, z)
    const obj = new Object3D()
    obj.position.set(center.x, y, center.z)
    obj.scale.set(w, h, d)
    obj.rotation.y = this.origin.yaw
    return obj
  }

  private add(
    shape: BufferGeometry,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    surface: number
  ) {
    const pose = this.transform(x, y, z, w, h, d)
    if (!this.batches.has(shape)) this.batches.set(shape, [])
    this.batches.get(shape)!.push({ pose, color, surface })
    return pose
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, color: number, s = f.plain) {
    return this.add(this.boxShape, x, y, z, w, h, d, color, s)
  }
  rounded(x: number, y: number, z: number, w: number, h: number, d: number, color: number, s = f.polish) {
    return this.add(this.cushion, x, y, z, w, h, d, color, s)
  }
  cyl(x: number, y: number, z: number, r: number, h: number, color: number, s = f.plain) {
    return this.add(r < 0.078 ? this.rodShape : this.drum, x, y, z, r, h, r, color, s)
  }
  taper(x: number, y: number, z: number, r: number, h: number, color: number, s = f.plain) {
    return this.add(this.cone, x, y, z, r, h, r, color, s)
  }
  ball(x: number, y: number, z: number, rx: number, ry: number, rz: number, color: number, s = f.plain) {
    return this.add(Math.max(rx, ry, rz) < 0.126 ? this.bead : this.ballShape, x, y, z, rx, ry, rz, color, s)
  }
  ring(x: number, y: number, z: number, r: number, color: number, s = f.brass) {
    return this.add(this.hoopShape, x, y, z, r, r, r, color, s)
  }
  rod(x: number, y: number, z: number, u: number, v: number, w: number, r: number, color: number, s = f.plain) {
    const dir = new Vector3(u - x, v - y, w - z)
    const obj = this.cyl((x + u) / 2, (y + v) / 2, (z + w) / 2, r, dir.length(), color, s)
    const local = new Object3D()
    local.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), dir.normalize())
    obj.quaternion.multiply(local.quaternion)
    return obj
  }
  panel(sheet: Print, x: number, y: number, z: number, w: number, h: number, yaw = 0) {
    const pose = this.transform(x, y, z, w, h, 1)
    pose.rotateY(yaw)
    if (!this.prints.has(sheet)) this.prints.set(sheet, [])
    this.prints.get(sheet)!.push(pose)
    return pose
  }
  shadow(x: number, z: number, w: number, d: number, y = 0.011) {
    this.add(this.shadowShape, x, y, z, w, d, 1, 0xffffff, f.plain).rotateX(-pi / 2)
  }
  halo(x: number, y: number, z: number, w: number, h: number, tint = 0xffc478, yaw = 0) {
    this.add(this.haloShape, x, y, z, w, h, 1, tint, f.plain).rotateY(yaw)
  }
  point(x: number, y: number, z: number, w: number, h: number, tint = 0xffdb84) {
    for (let i = 0; i < 4; i++) {
      this.halo(
        x + w * 0.075 * Math.sin((i * pi) / 2),
        y,
        z + w * 0.075 * Math.cos((i * pi) / 2),
        w,
        h,
        tint,
        (i * pi) / 2
      )
    }
  }

  finish(): Interior {
    const { t, scene, width, depth, labels, boxes, baseZone, animations } = this
    const material = surfaces(t)
    if (t.lounge)
      animations.push((dt) => {
        material.uniforms.clock.value += dt
      })
    for (const [shape, instances] of this.batches) {
      const glow = shape === this.haloShape,
        sticker = glow || shape === this.shadowShape
      const mesh = new InstancedMesh(shape, sticker ? gradient(glow) : material, instances.length)
      if (!sticker)
        shape.setAttribute(
          'surface',
          new InstancedBufferAttribute(
            Float32Array.from(instances, (i) => i.surface),
            1
          )
        )
      const color = new Color()
      instances.forEach(({ pose, color: tint }, index) => {
        pose.updateMatrix()
        mesh.setMatrixAt(index, pose.matrix)
        mesh.setColorAt(index, color.set(tint))
      })
      scene.add(mesh)
    }
    scene.add(atlas(this.prints))
    if (this.guests.length) animations.push(patrons(scene, this.guests, t))
    this.batches.clear()
    this.prints.clear()
    const portrait = innerWidth < innerHeight * 0.8
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    return {
      scene,
      spawn: {
        x: portrait ? 0 : t.side * 0.27,
        z: depth - 1.21,
        yaw: portrait ? 0 : -t.side * 0.124,
        pitch: portrait ? -0.023 : 0.014,
      },
      canWalk(x, z) {
        return (
          Math.abs(x) < width - 0.39 &&
          Math.abs(z) < depth - 0.42 &&
          !boxes.some((b) => Math.abs(b.x - x) < b.w && Math.abs(b.z - z) < b.d)
        )
      },
      zone(x, z) {
        let match = baseZone,
          nearest = 1
        for (const mark of labels) {
          const score = ((x - mark.x) ** 2 + (z - mark.z) ** 2) / mark.r ** 2
          if (score < nearest) {
            match = mark.label
            nearest = score
          }
        }
        return match
      },
      update(dt) {
        if (!reduced) for (const animate of animations) animate(dt)
      },
    }
  }
}
