import * as THREE from 'three'

export type Point = [number, number, number]
export type Finish = 'paint' | 'stone' | 'wood' | 'fossil' | 'brass' | 'light' | 'glass' | 'shadow' | 'tag' | 'uv'

export function texture(w: number, h: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  // Keep the display graphics crisp without allocating full-size print art in VRAM.
  const scale = w > 400 ? 0.75 : 1
  canvas.width = Math.round(w * scale)
  canvas.height = Math.round(h * scale)
  const ctx = canvas.getContext('2d')!
  ctx.scale(canvas.width / w, canvas.height / h)
  paint(ctx)
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

type Batch = {
  pos: number[]
  normal: number[]
  color: number[]
  uv: number[]
  index: number[]
}

const unitBox = new THREE.BoxGeometry(1, 1, 1)
const ball = new THREE.SphereGeometry(1, 8, 5)
const flat = new THREE.PlaneGeometry(1, 1)
const up = new THREE.Vector3(0, 1, 0)

/** Bake the static exhibits into one draw call per finish. */
export class Museum {
  scene = new THREE.Scene()
  private batches = new Map<Finish, Batch>()
  private matrix = new THREE.Matrix4()
  private tags = new Map<string, THREE.PlaneGeometry>()
  private seed = 1893
  private materials = new Map<Finish, THREE.Material>()

  random() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0
    return this.seed / 4294967296
  }

  at(p: Point, yaw: number, draw: () => void, tilt = 0) {
    const parent = this.matrix
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(tilt, yaw, 0, 'YXZ'))
    this.matrix = parent.clone().multiply(m.setPosition(...p))
    draw()
    this.matrix = parent
  }

  add(geo: THREE.BufferGeometry, p: Point, size: Point, color: number, finish: Finish, rot?: THREE.Quaternion) {
    if (!this.batches.has(finish)) this.batches.set(finish, { pos: [], normal: [], color: [], uv: [], index: [] })
    const b = this.batches.get(finish)!
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(...p),
      rot ?? new THREE.Quaternion(),
      new THREE.Vector3(...size),
    )
    m.premultiply(this.matrix)
    const nm = new THREE.Matrix3().getNormalMatrix(m)
    const c = new THREE.Color(color)
    const base = b.pos.length / 3
    const { position, normal, uv } = geo.attributes
    const v = new THREE.Vector3()
    const n = new THREE.Vector3()
    for (let k = 0; k < position.count; k++) {
      v.fromBufferAttribute(position, k).applyMatrix4(m)
      n.fromBufferAttribute(normal, k).applyNormalMatrix(nm)
      b.pos.push(v.x, v.y, v.z)
      b.normal.push(n.x * 32767, n.y * 32767, n.z * 32767)
      const intensity = finish === 'uv' ? 0.61 + 0.39 * n.y : 1
      b.color.push(
        Math.round(c.r * intensity * 255),
        Math.round(c.g * intensity * 255),
        Math.round(c.b * intensity * 255),
      )
      if (finish === 'wood' || finish === 'fossil' || finish === 'stone' || finish === 'uv') {
        // Continuous world grain, including on irregular rib and vertebra shapes.
        const scale = finish === 'fossil' || finish === 'uv' ? 3.5 : 0.51
        b.uv.push((v.x + v.z * 0.84) * scale, (v.y + v.z * 0.28) * scale)
      } else if (finish === 'tag' || finish === 'shadow') {
        b.uv.push(uv.getX(k), uv.getY(k))
      }
    }
    const idx = geo.index
    for (let i = 0; i < (idx?.count ?? position.count); i++) b.index.push(base + (idx ? idx.getX(i) : i))
  }

  box(p: Point, size: Point, color: number, finish: Finish = 'paint') {
    this.add(unitBox, p, size, color, finish)
  }

  oval(p: Point, size: Point, color: number, finish: Finish = 'fossil') {
    this.add(ball, p, size, color, finish)
  }

  rod(a: Point, b: Point, r: number, color: number, finish: Finish = 'paint', end = r, sides = 12) {
    const from = new THREE.Vector3(...a)
    const to = new THREE.Vector3(...b)
    const dir = to.clone().sub(from)
    const q = new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize())
    this.add(
      new THREE.CylinderGeometry(end, r, dir.length(), sides),
      from.lerp(to, 0.5).toArray(),
      [1, 1, 1],
      color,
      finish,
      q,
    )
  }

  /** A tapered sweep for ribs, joint flares, claws and carved stone details. */
  curve(path: Point[], r: number | number[], color: number, finish: Finish = 'fossil', steps = 9, sides = 7) {
    const pipe = new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p)))
    const tube = new THREE.TubeGeometry(pipe, steps, 1, sides, false)
    const pos = tube.attributes.position
    if (typeof r === 'number') r = [r, r]
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const s = (r.length - 1) * t
      const a = Math.min(Math.floor(s), r.length - 2)
      const radius = THREE.MathUtils.lerp(r[a], r[a + 1], s - a)
      const center = pipe.getPointAt(t)
      for (let j = 0; j <= sides; j++) {
        const k = i * (sides + 1) + j
        const v = new THREE.Vector3().fromBufferAttribute(pos, k)
        const grain = finish === 'fossil' ? 1 + 0.046 * Math.sin(i * 33 + (j % sides) * 19) : 1
        v.lerpVectors(center, v, radius * grain)
        pos.setXYZ(k, v.x, v.y, v.z)
      }
    }
    // Close the two cut ends of the sweep, which a regular TubeGeometry leaves open.
    const index = Array.from(tube.index!.array)
    const last = steps * (sides + 1)
    for (let i = 1; i < sides - 1; i++) {
      index.push(0, i, i + 1, last, last + i + 1, last + i)
    }
    tube.setIndex(index)
    tube.computeVertexNormals()
    this.add(tube, [0, 0, 0], [1, 1, 1], color, finish)
  }

  plane(p: Point, width: number, height: number, map: THREE.Texture, transparent = false) {
    const mat = new THREE.MeshBasicMaterial({ map, transparent, depthWrite: !transparent })
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat)
    mesh.position.set(...p)
    mesh.applyMatrix4(this.matrix)
    this.scene.add(mesh)
    return mesh
  }

  shadow(x: number, y: number, z: number, w: number, d: number) {
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2)
    this.add(flat, [x, y, z], [w, d, 1], 0x1f1009, 'shadow', q)
  }

  private grain(finish: Finish) {
    const map = texture(512, 512, (ctx) => {
      ctx.fillStyle = '#eeeae8'
      ctx.fillRect(0, 0, 512, 512)
      // Layered tileable speckle gives stone veins and the finer mottling of fossil casts.
      for (let n = 4; n <= 512; n *= 2) {
        const noise = document.createElement('canvas')
        noise.width = noise.height = n
        const c = noise.getContext('2d')!
        const data = c.createImageData(n, n)
        for (let i = 0; i < data.data.length; i += 4) {
          data.data[i] = data.data[i + 1] = data.data[i + 2] = this.random() * 255
          data.data[i + 3] = 255
        }
        c.putImageData(data, 0, 0)
        ctx.globalAlpha = finish === 'fossil' ? 0.11 : 0.05
        ctx.drawImage(noise, 0, 0, 512, 512)
      }
      if (finish === 'wood') {
        for (let i = 0; i < 650; i++) {
          ctx.globalAlpha = this.random() * 0.13
          ctx.strokeStyle = i % 3 ? '#381510' : '#fff2df'
          const y = this.random() * 512
          ctx.beginPath()
          ctx.moveTo(0, y)
          ctx.bezierCurveTo(90, y + this.random() * 7, 350, y - this.random() * 7, 512, y)
          ctx.stroke()
        }
      }
    })
    map.wrapS = map.wrapT = THREE.RepeatWrapping
    return map
  }

  /** All specimen tags share a tiny canvas atlas and a single batch. */
  tag(text: string) {
    if (!this.tags.has(text)) {
      const plane = new THREE.PlaneGeometry(0.146, 0.069)
      const uv = plane.attributes.uv
      const i = this.tags.size
      for (let j = 0; j < uv.count; j++) {
        uv.setXY(j, ((i % 4) + uv.getX(j)) / 4, 1 - (Math.floor(i / 4) + 1 - uv.getY(j)) / 4)
      }
      this.tags.set(text, plane)
    }
    this.add(this.tags.get(text)!, [0, 0, 0.004], [1, 1, 1], 0xffffff, 'tag')
  }

  private material(finish: Finish) {
    const vertexColors = true
    if (finish === 'tag') {
      const map = texture(1024, 512, (c) => {
        c.fillStyle = '#fffae7'
        c.fillRect(0, 0, 1024, 512)
        c.textAlign = 'center'
        let i = 0
        for (const name of this.tags.keys()) {
          const x = (i % 4) * 256,
            y = Math.floor(i / 4) * 128
          c.fillStyle = '#84493e'
          c.fillRect(x + 23, y + 21, 210, 4)
          c.fillStyle = '#432e26'
          c.font = 'bold 32px Georgia, serif'
          c.fillText(name, x + 128, y + 70, 210)
          c.font = '17px sans-serif'
          c.fillText('ORTON    /    GEOLOGY', x + 128, y + 104)
          i++
        }
      })
      return new THREE.MeshBasicMaterial({ map })
    }
    if (finish === 'uv') {
      const cast = this.materials.get('fossil') as THREE.MeshPhongMaterial | undefined
      return new THREE.MeshBasicMaterial({
        map: cast?.map ?? this.grain('fossil'),
        vertexColors,
        color: new THREE.Color(2.1, 2.1, 2.1),
      })
    }
    if (finish === 'light') return new THREE.MeshBasicMaterial({ vertexColors })
    if (finish === 'glass') {
      const pane = new THREE.MeshPhongMaterial({
        vertexColors,
        transparent: true,
        opacity: 0.068,
        depthWrite: false,
        shininess: 95,
        specular: 0xffffff,
      })
      // Fresnel edge and long reflections of the gallery's fluorescent strip lights.
      pane.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
          vec3 ray = normalize(vViewPosition);
          float rim = pow(1. - abs(dot(normal, ray)), 3.);
          float strip = smoothstep(.985, .998, sin(dot(reflect(ray,normal),vec3(2., 16., 1.))));
          outgoingLight += vec3(.16,.25,.27) * (.3 + rim + strip);
          diffuseColor.a += .16*rim + strip*.062;
          #include <opaque_fragment>
        `,
        )
      }
      return pane
    }
    if (finish === 'shadow') {
      const map = texture(96, 96, (ctx) => {
        const g = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
        g.addColorStop(0, '#ffffffb3')
        g.addColorStop(0.5, '#ffffff65')
        g.addColorStop(1, '#ffffff00')
        ctx.fillStyle = g
        ctx.fillRect(0, 0, 96, 96)
      })
      return new THREE.MeshBasicMaterial({ map, vertexColors, transparent: true, depthWrite: false })
    }
    const map = finish === 'fossil' || finish === 'wood' || finish === 'stone' ? this.grain(finish) : null
    return new THREE.MeshPhongMaterial({
      map,
      vertexColors,
      shininess: finish === 'brass' ? 35 : 12,
      specular: finish === 'brass' ? 0xffdc99 : finish === 'wood' ? 0x33231e : 0x111111,
    })
  }

  flush() {
    for (const [finish, b] of this.batches) {
      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3))
      geo.setAttribute('normal', new THREE.Int16BufferAttribute(b.normal, 3, true))
      geo.setAttribute('color', new THREE.Uint8BufferAttribute(b.color, 3, true))
      if (b.uv.length) {
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2))
      }
      geo.setIndex(b.index)
      if (!this.materials.has(finish)) this.materials.set(finish, this.material(finish))
      this.scene.add(new THREE.Mesh(geo, this.materials.get(finish)))
    }
    this.batches.clear()
  }

  finish() {
    this.flush()
    return this.scene
  }
}
