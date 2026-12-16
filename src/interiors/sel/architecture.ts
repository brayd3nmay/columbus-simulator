import * as T from 'three'
import { Floor, ink, oak, pi, silver, snow, texture } from './model'

/** Tileable material with differently oriented carpet swatches and worn grout. */
function swatches(m: Floor, kind: 'stone' | 'carpet' | 'light carpet' | 'ceiling') {
  const tex = texture(768, 768, (c) => {
    const carpet = kind.includes('carpet'),
      light = kind === 'light carpet'
    const cols = 8,
      width = 768 / cols
    for (let j = 0; j < cols; j++)
      for (let i = 0; i < cols; i++) {
        c.save()
        c.translate((i + 0.5) * width, (j + 0.5) * width)
        if (m.random() > 0.5) c.rotate(pi / 2)
        const base = (carpet ? (light ? 161 : 86) : kind === 'stone' ? 168 : 222) + m.random() * (carpet ? 22 : 11)
        c.fillStyle = 'rgb(' + base + ',' + (base - (carpet ? 0 : 3)) + ',' + (base + (carpet ? 2 : -8)) + ')'
        c.fillRect(-width / 2, -width / 2, width, width)
        if (carpet) {
          for (let k = 0; k < width; k++) {
            c.fillStyle = m.random() < 0.57 ? '#070f2515' : '#fffbd91a'
            c.fillRect(k - width / 2, -width / 2, 1.1, width)
          }
        } else {
          c.strokeStyle = kind === 'stone' ? '#5c5854' : '#8b8781'
          c.lineWidth = 1.3
          c.strokeRect(-width / 2, -width / 2, width, width)
          c.strokeStyle = '#f6f2e898'
          c.lineWidth = 0.8
          c.strokeRect(-width / 2 + 1.1, -width / 2 + 1.1, width - 2.2, width - 2.2)
        }
        c.restore()
      }
    const image = c.getImageData(0, 0, c.canvas.width, c.canvas.height)
    const pixels = image.data
    for (let i = 0; i < pixels.length; i += 4) {
      const shift = (m.random() - 0.5) * (kind === 'ceiling' ? 6 : carpet ? 35 : 18)
      for (let j = 0; j < 3; j++) pixels[i + j] += shift
    }
    c.putImageData(image, 0, 0)
  })
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  return tex
}

export function surfaces(m: Floor, upper = false) {
  const x = upper ? 20 : 0,
    z = upper ? 12 : 0,
    w = upper ? 40 : 36,
    d = upper ? 24 : 39
  const floorTex = swatches(m, upper ? 'light carpet' : 'carpet')
  const stone = swatches(m, 'stone')
  const ceilingTex = swatches(m, 'ceiling')
  function layer(x: number, y: number, z: number, w: number, d: number, map: T.Texture, size: number) {
    const tex = map.clone()
    tex.repeat.set(w / size, d / size)
    tex.offset.set((x - w / 2) / size, (-z - d / 2) / size)
    tex.needsUpdate = true
    const mesh = new T.Mesh(
      new T.PlaneGeometry(w, d),
      new T.MeshPhongMaterial({
        map: tex,
        specular: 0x121212,
        shininess: 15,
        emissive: 0x282737,
      }),
    )
    mesh.position.set(x, y, z)
    mesh.rotation.x = y > 2 ? pi / 2 : -pi / 2
    m.scene.add(mesh)
  }
  layer(x, 0, z, w, d, floorTex, 4.55)
  layer(x, 3.51, z, w, d, ceilingTex, 5.24)
  if (upper) {
    layer(25.48, 0.002, 14.69, 10.92, 12.62, stone, 5.25)
    layer(32.55, 0.002, 8.03, 6.58, 7.411, stone, 5.25)
  } else {
    layer(12, 0.001, 0, 12, 39, stone, 5.25)
    layer(0.75, 0.002, 14.49, 10.5, 10.02, stone, 5.25)
  }
  // Recesses in the acoustic ceiling grid.
  for (let i = 0; i < 6; i++) {
    const cx = x + (i - 2.5) * 6.15
    for (const q of [-1, 1]) m.box([cx + q * 0.028, 3.501, z], [0.019, 0.008, d - 0.42], 0x575964)
    for (let j = 0; j < (upper ? 3 : 5); j++)
      m.box([cx + 1.417, 3.495, z + (j - (upper ? 1 : 2)) * 7.8], [0.365, 0.02, 0.376], 0xc2c4be)
  }
}

/** Long diffuse strips under shallow aluminum channels. */
export function tube(m: Floor, x: number, z: number, w: number, angle = 0, height = 3.22) {
  m.at([x, 0, z], angle, () => {
    m.box([0, height + 0.048, 0], [w, 0.095, 0.159], 0xdbdedb)
    m.box([0, height - 0.008, 0], [w - 0.026, 0.051, 0.143], 0xfffcef, 'light')
    if (height < 3.34)
      for (const s of [-1, 1]) m.box([s * w * 0.41, (3.51 + height) * 0.5, 0], [0.009, 3.51 - height, 0.009], silver)
  })
}

export function pier(m: Floor, x: number, z: number, caption?: string) {
  m.block(x, z, 0.536, 0.598)
  m.shadow(x, 0.007, z, 1.871, 1.831)
  m.box([x, 1.75, z], [0.532, 3.5, 0.589], 0xccc5b8, 'stone')
  m.box([x, 0.066, z], [0.568, 0.132, 0.631], 0x92918d)
  for (const h of [0.6, 1.835, 3.07]) {
    m.box([x, h, z], [0.535, 0.009, 0.591], 0x938c7e)
    for (const s of [-1, 1]) m.box([x + 0.189 * s, h + 0.127, z], [0.028, 0.028, 0.591], 0x878072)
  }
  m.box([x + 0.152, 1.75, z + 0.311], [0.018, 3.5, 0.027], silver)
  m.box([x + 0.149, 0.645, z + 0.324], [0.088, 0.137, 0.041], 0x85898b)
  if (caption) {
    const map = m.graphic(caption, 115, 730, (c) => {
      c.translate(62, 711)
      c.rotate(-pi / 2)
      c.font = 'bold 83px Arial'
      c.fillStyle = '#3e4347'
      c.fillText(caption, 0, 21, 677)
    })
    m.plane([x - 0.078, 2.487, z + 0.301], 0.174, 1.104, map, true)
  }
}

export function wall(m: Floor, x: number, z: number, w: number, angle = 0, color = 0xc6ada0, d = 0.139) {
  m.block(x, z, w, d, angle)
  m.at([x, 0, z], angle, () => {
    m.box([0, 1.75, 0], [w, 3.5, d], color, 'stone')
    m.box([0, 0.072, 0], [w, 0.144, d + 0.043], 0x989395)
    m.box([0, 3.484, 0], [w, 0.031, d + 0.026], 0x807f7a)
  })
}

/** Interior glass with a waist-height sandblasted privacy band. */
export function partition(m: Floor, x: number, z: number, w: number, a = 0, privacy = true) {
  m.block(x, z, w, 0.099, a)
  m.at([x, 0, z], a, () => {
    m.box([0, 1.694, 0], [w, 3.388, 0.028], 0xb6dfef, 'glass')
    const n = Math.ceil(w / 1.574)
    for (let j = 0; j <= n; j++) m.box([(w * j) / n - w / 2, 1.746, 0], [0.035, 3.491, 0.087], silver)
    for (const y of [0.047, 2.68, 3.43]) m.box([0, y, 0], [w, 0.076, 0.098], silver)
    if (privacy) {
      m.box([0, 1.364, 0], [w, 0.642, 0.053], 0xcbdbda)
      m.box([0, 1.027, 0], [w, 0.041, 0.086], oak, 'wood')
      for (let j = 0; j < 4; j++) m.box([0, 1.736 + j * 0.053, 0], [w, 0.023, 0.061], 0xc3d2cd)
    }
  })
}

function outerView(m: Floor, upper: boolean) {
  return m.graphic('campus', 2024, 706, (c) => {
    const bg = c.createLinearGradient(0, 0, 0, 681)
    bg.addColorStop(0, '#7bb9e7')
    bg.addColorStop(0.73, '#fff6de')
    bg.addColorStop(1, '#a7c67e')
    c.fillStyle = bg
    c.fillRect(0, 0, 2024, 706)
    const base = upper ? 706 : 574
    for (let k = 0; k < 5; k++) {
      const x = k * 502 - 181,
        h = 273 + m.random() * 155
      c.fillStyle = k % 2 ? '#bb7a57' : '#b97960'
      c.fillRect(x, base - h, 473, h)
      c.fillStyle = '#f9e7d5'
      c.fillRect(x - 4, base - h - 6, 482, 12)
      c.fillRect(x, base - 28, 473, 26)
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 4; j++) {
          const u = x + 22 + i * 56,
            v = base - h + 37 + j * 75
          c.fillStyle = '#ead6bd'
          c.fillRect(u - 2, v - 3, 37, 57)
          c.fillStyle = m.random() > 0.64 ? '#354a5a' : '#7197b3'
          c.fillRect(u, v, 33, 51)
          c.fillStyle = '#d3c9b9'
          c.fillRect(u + 15, v, 3, 51)
          c.fillRect(u, v + 23, 33, 3)
        }
    }
    if (!upper) {
      c.fillStyle = '#dde2ac'
      c.fillRect(0, base, 2024, 132)
      c.fillStyle = '#e6e1da'
      c.fillRect(0, base + 48, 2024, 26)
    }
    for (let i = 0; i < 5000; i++) {
      c.fillStyle = i % 2 ? '#88673d12' : '#f7fff319'
      c.fillRect(m.random() * 2024, m.random() * 706, 19, 1.2)
    }
  })
}

export function landscape(m: Floor, upper = false) {
  const center = upper ? 20 : 0,
    depth = upper ? 12 : 0
  const tex = outerView(m, upper)
  for (let index = 0; index < 4; index++) {
    const a = (index * pi) / 2,
      r = upper ? 29 : 32
    m.at([center - r * Math.sin(a), upper ? 4.42 : 5.64, depth - r * Math.cos(a)], a, () => {
      const backdrop = m.plane([0, 0, 0], 2 * r + 0.5, 23.8, tex)
      m.outside.push(backdrop.material)
    })
  }
  const lawn = m.graphic('lawn', 320, 320, (c) => {
    c.fillStyle = '#88ad5e'
    c.fillRect(0, 0, 320, 320)
    for (let i = 0; i < 10000; i++) {
      c.fillStyle = m.random() > 0.5 ? '#45593f67' : '#e0dd9939'
      c.fillRect(m.random() * 320, m.random() * 320, 1.9, 3.1)
    }
  })
  lawn.wrapS = lawn.wrapT = T.RepeatWrapping
  lawn.repeat.set(12, 12)
  const ground = new T.Mesh(new T.PlaneGeometry(70, 70), new T.MeshBasicMaterial({ map: lawn }))
  ground.rotation.x = -pi / 2
  ground.position.set(center, upper ? -9 : -0.361, depth)
  m.scene.add(ground)
  m.outside.push(ground.material)
  // Reuse the city's original tree atlas for the view onto the courtyard.
  // The foreground crowns move against the distant façades as visitors pass.
  const atlas = new T.TextureLoader().load(import.meta.env.BASE_URL + 'trees.webp')
  atlas.colorSpace = T.SRGBColorSpace
  const mat = new T.MeshBasicMaterial({ map: atlas, alphaTest: 0.37, side: T.DoubleSide })
  m.outside.push(mat)
  for (let k = 0; k < 3; k++) {
    const plane = new T.PlaneGeometry(1, 1)
    const uv = plane.attributes.uv
    for (let j = 0; j < uv.count; j++) uv.setX(j, (k + uv.getX(j)) / 4)
    const layer = new T.InstancedMesh(plane, mat, 24)
    for (let j = 0; j < 24; j++) {
      const s = j % 2 ? 1 : -1
      const height = (upper ? 12 : 5) + m.random() * (upper ? 5 : 6)
      const x = upper ? m.random() * 44 - 2 : s * (20 + m.random() * 11)
      const z = upper ? 12 + s * (15 + m.random() * 12) : m.random() * 45 - 22.5
      const matrix = new T.Matrix4().makeRotationY((upper ? 0 : pi / 2) + (m.random() - 0.5) * 0.896)
      matrix.scale(new T.Vector3(height * 0.92, height, 1))
      layer.setMatrixAt(j, matrix.setPosition(x, height / 2 - (upper ? 9.36 : 0.617), z))
      const hue = [0xa0c961, 0x8cba56, 0x7ea258, 0x8aad53, 0x998748, 0xf19a34][Math.floor(m.random() * 6)]
      layer.setColorAt(j, new T.Color(hue).multiplyScalar(1.71))
    }
    m.scene.add(layer)
  }
}

/** Arch and split central pier use the same opening dimensions in all six bays. */
export function arch(m: Floor, x: number, z: number, a: number, width: number, wallColor: number) {
  const r = 2.246,
    h = 0.637
  m.at([x, 0, z], a, () => {
    const outline = new T.Shape()
    outline.moveTo(-width / 2, 0)
    outline.lineTo(width / 2, 0)
    outline.lineTo(width / 2, 3.53)
    outline.lineTo(-width / 2, 3.53)
    outline.closePath()
    const cut = new T.Path()
    cut.moveTo(-r, h)
    cut.absarc(0, h, r, pi, 0, true)
    cut.lineTo(-r, h)
    cut.closePath()
    outline.holes.push(cut)
    m.add(new T.ShapeGeometry(outline, 26), [0, 0, 0], [1, 1, 1], wallColor, 'stone')
    m.box([0, 0.074, 0.01], [width, 0.15, 0.053], 0xa3a69f)
    m.box([0, h, 0.011], [r * 2 + 0.14, 0.099, 0.253], snow)
    m.box([0, h + r / 2, -0.002], [0.477, r, 0.128], wallColor, 'stone')
    for (const s of [-1, 1]) m.box([s * 0.257, h + r / 2, -0.009], [0.068, r, 0.195], snow)
    m.add(new T.RingGeometry(r - 0.045, r + 0.077, 40, 1, 0, pi), [0, h, 0.034], [1, 1, 1], snow, 'paint')
    for (const s of [-1, 1]) {
      const hh = Math.sqrt(r * r - 1.33 ** 2)
      m.box([s * 1.33, h + hh / 2, -0.075], [0.047, hh, 0.057], snow)
    }
    for (const dh of [0.815, 1.603]) m.box([0, h + dh, -0.068], [2 * Math.sqrt(r * r - dh * dh), 0.047, 0.054], snow)
    // Thin venetian blinds in the upper half, with a translucent daylight layer.
    m.box([0, h + r / 2, -0.141], [r * 2, r, 0.026], 0xd3edf5, 'glass')
    const mat = new T.MeshBasicMaterial({ color: 0xf1fbff, transparent: true, opacity: 0.23, depthWrite: false })
    const glow = new T.Mesh(new T.PlaneGeometry(r * 2, r), mat)
    glow.position.set(x - 0.159 * Math.sin(a), h + r / 2, z - 0.159 * Math.cos(a))
    glow.rotation.y = a
    m.scene.add(glow)
    m.windows.push(mat)
    for (let i = 0; i < 20; i++) {
      const dy = 1.06 + i * 0.057
      m.box([0, h + dy, -0.027], [2 * Math.sqrt(r * r - dy * dy), 0.012, 0.013], 0xe2e7e2)
    }
  })
}

export function deskLight(m: Floor, x: number, z: number, width: number, depth: number, a = 0) {
  m.at([x, 0, z], a, () => {
    for (const s of [-1, 1]) {
      tube(m, 0, (s * depth) / 2, width, 0, 3.124)
      tube(m, (s * width) / 2, 0, depth, pi / 2, 3.124)
    }
  })
}

export function door(m: Floor, x: number, z: number, w: number, caption: string, angle = 0) {
  m.at([x, 0, z], angle, () => {
    for (const s of [-1, 1]) m.box([(w * s) / 2, 1.288, 0], [0.108, 2.576, 0.16], oak, 'wood')
    m.box([0, 2.55, 0], [w, 0.125, 0.162], oak, 'wood')
    m.box([0, 3.05, 0], [w, 0.88, 0.07], 0xabcace, 'glass')
    m.label([0, 2.733, 0.092], w * 0.936, 0.26, caption)
    m.at([0, 2.733, -0.093], pi, () => m.label([0, 0, 0], w * 0.882, 0.25, 'Lobby', '#343443'))
  })
}

export function monitor(
  m: Floor,
  x: number,
  z: number,
  width: number,
  a: number,
  draw: (c: CanvasRenderingContext2D) => void,
  name: string,
  y = 1.828,
) {
  const h = width * 0.5625
  m.at([x, y, z], a, () => {
    m.box([0, 0, -0.022], [width + 0.047, h + 0.047, 0.095], ink)
    m.print([0, 0, 0.031], width, h, m.graphic(name, 772, 434, draw))
    m.box([width * 0.463, -h * 0.515, 0.028], [0.017, 0.006, 0.01], 0x8fe4ff, 'light')
  })
}
