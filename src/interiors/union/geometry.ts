import {
  AmbientLight,
  BoxGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  PlaneGeometry,
  Scene,
  Vector3,
  type BufferGeometry,
  type Material,
  type CanvasTexture,
} from 'three'
import { Panels } from './panels'
import { hallMaterial } from './light'
import { bloom, paint, sign } from './surfaces'

type Placement = { obj: Object3D; color: Color }

/** Batch repeated metalwork, furniture, trim and wall fixtures into a handful of draws. */
export class Hall {
  scene = new Scene()
  private groups = new Map<Material, Map<BufferGeometry, Placement[]>>()
  private cube = new BoxGeometry()
  private pane = new PlaneGeometry()
  private drum = new CylinderGeometry(1, 1, 1, 16)
  private rod = new CylinderGeometry(1, 1, 1, 6)
  matte = hallMaterial()
  private light = new MeshBasicMaterial()
  private prints = new Panels()
  private signs = new Map<string, CanvasTexture>()
  private maps = new Map<CanvasTexture, MeshBasicMaterial>()
  private halo = paint(128, 128, (c) => {
    bloom(c, 64, 64, 64, 64, '#ffe19985')
    bloom(c, 64, 64, 32, 32, '#fffbdbaa')
  })
  private umbra = paint(128, 128, (c) => {
    bloom(c, 64, 64, 64, 64, '#130400bf')
    bloom(c, 64, 64, 48, 48, '#130400bd')
  })

  constructor() {
    this.scene.background = new Color(0xfff8ec)
    this.scene.fog = new Fog(0xfffffb, 30, 127)
    this.scene.add(new HemisphereLight(0xf0f6ff, 0xd8cfc3, 1.72), new AmbientLight(0xffefe2, 0.28))
    for (const s of [-1, 1]) {
      const sun = new DirectionalLight(s === 1 ? 0xffeccd : 0xd8e8ff, s === 1 ? 1.64 : 1.31)
      sun.position.set(s * 3, 6.5, s * 7)
      this.scene.add(sun)
    }
  }

  add(
    geom: BufferGeometry,
    mat: Material,
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number
  ) {
    if (!this.groups.has(mat)) this.groups.set(mat, new Map())
    const group = this.groups.get(mat)!
    if (!group.has(geom)) group.set(geom, [])
    const obj = new Object3D()
    obj.position.set(x, y, z)
    obj.scale.set(w, h, d)
    const tint = new Color(color)
    // Window light at each end and an ambient falloff toward the recessed sides.
    if (mat === this.matte) {
      const sky = Math.max(0, Math.abs(z) - 18) * 0.035
      const light = 0.98 + sky + Math.min(y, 15) * 0.008
      tint.multiplyScalar(light)
    }
    group.get(geom)!.push({ obj, color: tint })
    return obj
  }

  box(x: number, y: number, z: number, w: number, h: number, d: number, color: number, lit = false) {
    return this.add(this.cube, lit ? this.light : this.matte, color, x, y, z, w, h, d)
  }

  cyl(x: number, y: number, z: number, r: number, h: number, color: number, lit = false) {
    return this.add(r < 0.045 ? this.rod : this.drum, lit ? this.light : this.matte, color, x, y, z, r, h, r)
  }

  beam(x: number, y: number, z: number, u: number, v: number, w: number, r: number, color: number) {
    const axis = new Vector3(u - x, v - y, w - z)
    const stick = this.cyl((x + u) / 2, (y + v) / 2, (z + w) / 2, r, axis.length(), color)
    stick.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), axis.normalize())
    return stick
  }

  panel(map: CanvasTexture, x: number, y: number, z: number, w: number, h: number, yaw = 0, opacity = 1) {
    if (opacity === 1) {
      const panel = this.prints.add(map.image)
      panel.position.set(x, y, z)
      panel.scale.set(w, h, 1)
      panel.rotation.y = yaw
      return panel
    }
    if (!this.maps.has(map)) {
      this.maps.set(map, new MeshBasicMaterial({ map, transparent: opacity < 1, opacity, depthWrite: opacity === 1 }))
    }
    const panel = this.add(this.pane, this.maps.get(map)!, 0xffffff, x, y, z, w, h, 1)
    panel.rotation.y = yaw
    return panel
  }

  glow(x: number, y: number, z: number, w: number, h: number, yaw = 0) {
    this.panel(this.halo, x, y, z, w, h, yaw, 0.54)
  }

  shadow(x: number, y: number, z: number, w: number, d: number) {
    this.panel(this.umbra, x, y + 0.014, z, w, d, 0, 0.84).rotation.x = -Math.PI / 2
  }

  placard(s: number, x: number, y: number, z: number, text: string, red = false) {
    this.box(s * x, y, z, 0.18, 0.73, 5.2, 0x392620)
    const key = text + red
    if (!this.signs.has(key)) this.signs.set(key, sign(text, red ? '#84132a' : '#3c2828'))
    this.panel(this.signs.get(key)!, s * (x - 0.1), y, z, 5, 0.625, (-s * Math.PI) / 2)
  }

  finish() {
    const room = new Group()
    room.add(this.prints.mesh())
    for (const [material, batch] of this.groups) {
      for (const [geometry, placements] of batch) {
        const mesh = new InstancedMesh(geometry, material, placements.length)
        placements.forEach(({ obj, color }, i) => {
          obj.updateMatrix()
          mesh.setMatrixAt(i, obj.matrix)
          mesh.setColorAt(i, color)
        })
        room.add(mesh)
      }
    }
    this.groups.clear()
    this.signs.clear()
    this.scene.add(room)
    return room
  }
}
