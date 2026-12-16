import * as T from 'three'
import { Floor, ink, oak, pi, red, silver, snow, tau } from './model'
import { bistro, chair, cup, laptop, table } from './study'
import { monitor } from './architecture'

const seat = 0xd53536,
  charcoal = 0x453d44
const scale = new T.Vector3(1, 1, 1)

function loungeChair(m: Floor, x: number, z: number, a: number, scarlet: boolean, seated: boolean) {
  m.block(x, z, 0.77, 0.773, a)
  m.at([x, 0, z], a, () => {
    m.shadow(0, 0.006, 0, 1.43, 1.42)
    for (const s of [-1, 1])
      for (const q of [-1, 1]) {
        m.rod([s * 0.309, 0.014, q * 0.315], [s * 0.244, 0.358, q * 0.264], 0.017, silver, 'paint', 0.02, 6)
      }
    if (!scarlet) {
      m.box([0, 0.382, -0.038], [0.809, 0.221, 0.745], charcoal)
      m.box([0, 0.671, -0.357], [0.809, 0.579, 0.146], 0x504951)
      m.box([0, 0.772, -0.249], [0.767, 0.387, 0.107], charcoal)
      return
    }
    m.rod([0, 0.27, 0], [0, 0.454, 0], 0.369, 0xb1242c, 'paint', 0.407, 20)
    m.rod([0, 0.442, 0], [0, 0.493, 0], 0.401, seat, 'paint', 0.376, 20)
    // The broad back and rolled lip of the leather tub chair, swept around
    // an open front and flared slightly toward the top.
    const body = new T.BufferGeometry()
    const profile = [
      [0.359, 0.46],
      [0.402, 0.478],
      [0.431, 0.789],
      [0.42, 0.822],
      [0.354, 0.827],
      [0.322, 0.791],
      [0.307, 0.508],
      [0.353, 0.46],
    ]
    const pts: number[] = [],
      idx: number[] = []
    for (let j = 0; j <= 24; j++) {
      const theta = (j / 24 - 0.5) * 4.053
      for (let k = 0; k < profile.length; k++) {
        const [r, h] = profile[k]
        pts.push(r * Math.sin(theta), h - 0.156 * Math.abs(theta / 2.027) ** 3, -r * Math.cos(theta))
        const n = j * profile.length + k
        if (j && k) idx.push(n - 9, n - 8, n, n - 9, n, n - 1)
        if ((j === 0 || j === 24) && k > 1) idx.push(j * 8, n - 1, n, n, n - 1, j * 8)
      }
    }
    body.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
    body.setIndex(idx)
    body.computeVertexNormals()
    m.add(body, [0, 0, 0], scale.toArray(), seat, 'paint')
  })
  if (seated) m.guest(x, z, a, 0.485)
}

export function conversation(m: Floor, x: number, z: number, occupied = true) {
  m.block(x, z, 0.93, 1.611)
  m.box([x, 0.421, z], [0.949, 0.062, 1.589], 0x51443c, 'wood')
  m.box([x, 0.207, z], [0.082, 0.399, 1.067], ink)
  for (const s of [-1, 1]) m.box([x, 0.034, z + 0.536 * s], [0.774, 0.055, 0.084], 0x7c7776)
  m.shadow(x, 0.007, z, 1.859, 2.634)
  for (const s of [-1, 1]) {
    loungeChair(m, x - 1.112, z + s * 0.574, pi / 2 + s * 0.104, true, occupied && s === 1)
    loungeChair(m, x + 1.073, z + s * 0.554, -pi / 2 - s * 0.068, false, s === -1)
  }
  m.at([x + 0.174, 0, z - 0.267], pi / 2, () => laptop(m, 2, 0.451))
  cup(m, x - 0.068, 0.452, z + 0.457, true)
}

export function seminar(m: Floor, x: number, z: number, offset = 0) {
  m.disc(x, z, 0.873)
  m.shadow(x, 0.006, z, 3.38, 3.38)
  m.at([x, 0, z], offset, () => {
    m.rod([0, 0.708, 0], [0, 0.757, 0], 0.999, snow, 'paint', 0.999, 6)
    for (const sign of [-1, 1]) m.box([sign * 0.42, 0.37, 0], [0.061, 0.711, 0.059], silver)
    m.box([0, 0.037, 0], [1.521, 0.058, 0.117], silver)
    m.box([0, 0.758, 0], [1.694, 0.002, 0.004], 0x7b7b7f)
  })
  for (let j = 0; j < 6; j++) {
    const a = offset + ((j + 0.5) * tau) / 6
    chair(m, x - 1.184 * Math.sin(a), z - 1.184 * Math.cos(a), a, 'seminar', m.random() < 0.356)
  }
  cup(m, x + 0.255, 0.758, z + 0.436, m.random() > 0.65)
  if (m.random() > 0.46) m.at([x, 0, z - 0.436], pi, () => laptop(m, 1))
}

export function huddle(m: Floor, x: number, z: number, w: number, depth: number, n: number) {
  table(m, x, z, w, depth)
  for (let j = 0; j < n; j++)
    for (const s of [-1, 1]) {
      const u = x + ((j - (n - 1) / 2) * w) / n
      const guest = m.random() > 0.58
      chair(m, u, z + s * (depth / 2 + 0.312), s > 0 ? pi : 0, 'seminar', guest)
      if (guest) m.at([u, 0, z + s * (depth / 2 - 0.227)], s > 0 ? 0 : pi, () => laptop(m, j % 4))
    }
}

export function writingBoard(m: Floor, x: number, z: number, w: number, angle = 0) {
  m.at([x, 1.69, z], angle, () => {
    m.box([0, 0, 0], [w, 1.384, 0.071], 0xe8e9e4)
    m.box([0, -0.707, 0.034], [w, 0.061, 0.156], oak, 'wood')
    m.box([0.217, -0.645, 0.095], [0.164, 0.025, 0.037], red)
    m.box([0.434, -0.645, 0.085], [0.161, 0.025, 0.037], ink)
    const map = m.graphic('board', 1000, 396, (c) => {
      c.fillStyle = '#e6e4dd'
      c.fillRect(0, 0, 1000, 396)
      c.lineWidth = 3
      c.strokeStyle = '#7690a4'
      c.beginPath()
      c.moveTo(151, 74)
      c.lineTo(151, 328)
      c.lineTo(769, 328)
      c.stroke()
      c.font = 'italic 34px Georgia'
      c.fillStyle = '#40506a'
      c.fillText('f(x)  =  e⁻ˣ  ·  cos(ωx)', 288, 77)
      for (let j = 0; j < 2; j++) {
        c.beginPath()
        c.strokeStyle = j ? '#44799a' : '#b4454a'
        for (let k = 0; k < 564; k++) {
          const v = 213 + Math.cos(k * 0.029 + j) * 113 * Math.exp(-k * 0.004)
          c.lineTo(151 + k, v)
        }
        c.stroke()
      }
      c.fillStyle = '#934750'
      c.fillText('0', 113, 341)
      c.fillText('x', 783, 334)
    })
    m.print([0, 0, 0.038], Math.min(w - 0.059, 3.55), 1.343, map)
  })
}

export function announcements(m: Floor, x: number, z: number) {
  const decks = [
    ['Research', 'Commons', '#ad1432', 'Workshops & consultations'],
    ['Data', 'visualization', '#176275', 'Explore your data'],
    ['Colloquia', 'Room 344', '#183e80', 'Research presentations'],
    ['Project', 'spaces', '#5a3c8e', 'Meet and collaborate'],
  ]
  for (let j = 0; j < 4; j++) {
    const [a, b, color, note] = decks[j]
    const v = z - 3.165 + j * 2.116
    monitor(
      m,
      x,
      v,
      1.612,
      -pi / 2,
      (c) => {
        c.fillStyle = color
        c.fillRect(0, 0, 772, 434)
        c.strokeStyle = '#ffffff36'
        c.lineWidth = 3
        for (let i = 0; i < 13; i++) {
          c.beginPath()
          c.arc(682, 95, 51 + i * 22, 0, tau)
          c.stroke()
        }
        c.fillStyle = '#fadad5'
        c.font = 'bold 26px Arial'
        c.fillText('18th AVENUE LIBRARY', 38, 57)
        c.fillStyle = '#fff'
        c.font = 'bold 73px Georgia'
        c.fillText(a, 42, 163)
        c.fillText(b, 42, 245)
        c.fillRect(42, 281, 177, 6)
        c.font = '34px Arial'
        c.fillText(note, 42, 358)
      },
      a + b,
      1.922,
    )
    if (j % 2 === 0) continue
    table(m, x - 0.52, v - 0.719, 0.717, 1.663, 1.033, true)
    for (const s of [-1, 1]) chair(m, x - 1.173, v - 0.719 + s * 0.411, pi / 2, 'seminar', s === 1, 0.739)
  }
}

export function concierge(m: Floor) {
  m.block(24.561, 8.837, 4.021, 0.884, 0.279)
  m.at([24.561, 0, 8.837], 0.279, () => {
    m.box([0, 0.474, 0], [3.884, 0.948, 0.793], 0xe9e7df)
    m.box([0, 0.977, 0], [3.957, 0.068, 0.877], 0x4f4642)
    m.box([-0.572, 0.99, 0.413], [2.379, 0.423, 0.097], snow)
    m.box([-0.562, 1.232, 0.367], [2.445, 0.062, 0.267], 0x483c34)
    m.label([-0.497, 0.783, 0.468], 2.218, 0.297, 'Concierge', '#f9f6ef', '#482e32')
    for (const x of [-1.027, 0.027]) {
      m.box([x, 1.344, -0.182], [0.571, 0.358, 0.085], ink)
      m.box([x, 1.08, -0.164], [0.07, 0.158, 0.067], ink)
      const z = 0.083
      m.rod([x, 2.889, z], [x, 3.5, z], 0.009, ink)
      m.oval([x, 2.762, z], [0.071, 0.173, 0.071], 0xfffbe1, 'light')
    }
    m.shadow(0, 0.008, 0, 6.039, 2.62)
  })
  m.guest(24.781, 7.998, 0.31, undefined, true)
}

/** The installation at the visualization wall redraws relationships between
 * brightly colored points. Cross-screen lines align at each display seam. */
export function visualization(m: Floor) {
  const x = 6.042,
    z = 1.375
  wallScreen(m, x, z)
  const canvas = document.createElement('canvas')
  canvas.width = 882
  canvas.height = 496
  const c = canvas.getContext('2d')!
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.generateMipmaps = false
  map.minFilter = T.LinearFilter
  m.plane([x, 1.845, z + 0.128], 4.277, 2.406, map)
  for (const h of [-1, 0, 1]) m.box([x + 1.067 * h, 1.845, z + 0.141], [0.014, 2.414, 0.018], ink)
  m.box([x, 1.845, z + 0.141], [4.27, 0.014, 0.018], ink)
  const nodes = Array.from({ length: 41 }, (_, i) => ({
    a: (tau * i) / 41,
    r: 56 + m.random() * 146,
    s: 0.65 + m.random(),
    col: ['#ffb545', '#f55259', '#18dcdc', '#9a8afb'][i % 4],
  }))
  let t = 0,
    last = -1
  return (dt: number) => {
    t += dt
    if (dt && t - last < 1 / 16) return
    last = t
    c.fillStyle = '#14233b'
    c.fillRect(0, 0, 882, 496)
    c.lineWidth = 1
    c.strokeStyle = '#709dd81b'
    for (let j = 0; j < 24; j++) {
      c.beginPath()
      c.moveTo(0, j * 24)
      c.lineTo(882, j * 24)
      c.moveTo(11 + j * 41, 0)
      c.lineTo(11 + j * 41, 496)
      c.stroke()
    }
    const points = nodes.map(({ a, r, s }) => [
      569 + Math.cos(a + 0.209 * t * s) * r * 1.302,
      248 + Math.sin(2 * a + 0.397 * t * s) * r,
    ])
    for (const [i, { col }] of nodes.entries()) {
      const [x, y] = points[i]
      c.strokeStyle = col + '80'
      for (let j = i + 1; j < nodes.length; j++) {
        const [u, v] = points[j]
        if (Math.hypot(x - u, y - v) > 114) continue
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(u, v)
        c.stroke()
      }
      c.fillStyle = col
      c.beginPath()
      c.arc(x, y, 4 + (i % 4), 0, tau)
      c.fill()
    }
    c.fillStyle = '#d9f6ff'
    c.font = 'bold 37px Arial'
    c.fillText('Data', 31, 116)
    c.fillText('Visualization', 31, 165)
    c.fillStyle = '#75d3d9'
    c.font = '22px Arial'
    c.fillText('Research Commons', 31, 201)
    for (let j = 0; j < 11; j++) {
      c.fillStyle = nodes[j].col
      c.fillRect(31, 302 + j * 11, 173 + Math.sin(t * 0.923 + j * 1.83) * 64, 5)
    }
    map.needsUpdate = true
  }
}

function wallScreen(m: Floor, x: number, z: number) {
  m.box([x, 1.736, z - 0.113], [4.761, 3.492, 0.402], 0xb99061, 'wood')
  m.block(x, z, 4.761, 0.619)
  m.box([x, 1.851, z + 0.07], [4.361, 2.483, 0.1], ink)
}

export function cafeHigh(m: Floor) {
  for (const x of [10.971, 14.204, 17.625]) {
    bistro(m, x, 22.511, 0.983, 0.517)
    for (const s of [-1, 1]) chair(m, x + 0.783 * s, 22.507, s > 0 ? -pi / 2 : pi / 2, 'seminar', x === 14.204 && s > 0, 0.694)
    cup(m, x + 0.235, 0.983, 22.482, true)
  }
}
