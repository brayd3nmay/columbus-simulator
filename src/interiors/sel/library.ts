import * as T from 'three'
import { Floor, ink, oak, pi, silver, snow, tau } from './model'
import { arch, door, landscape, monitor, partition, pier, surfaces, tube, wall } from './architecture'
import { chair, computer, cup, laptop, libraryShelves, table, workstations } from './study'
import { cafe } from './cafe'
import { liftX, liftZ, lobby } from './elevator'

const sage = 0xacc5b3
const olive = 0xc7d285

function shell(m: Floor) {
  surfaces(m)
  landscape(m)
  for (let s = -1; s <= 1; s += 2)
    for (let j = 0; j < 6; j++) {
      arch(m, s * 18, (j - 2.5) * 6.5, (-s * pi) / 2, 6.505, s > 0 ? olive : sage)
    }
  wall(m, -5.1, -19.524, 25.8, 0, sage)
  wall(m, 12.95, -19.524, 10.29, 0, olive)
  wall(m, 0, 19.534, 36, 0, sage)
  for (const x of [-11.014, -3.133, 3.472, 11.356]) {
    for (const z of [-12.53, -6.135, 0.362, 6.774, 13.572]) {
      if (
        z === 13.572 ||
        (x === -3.133 && z === 6.774) ||
        (x === 3.472 && z === 0.362) ||
        (x === 11.356 && (z === -12.53 || z === -6.135))
      )
        continue
      pier(m, x, z, z === 6.774 ? (x < 0 ? 'Computers' : x < 10 ? 'Printing' : 'Café') : z === 0.362 ? 'Study' : undefined)
    }
    for (const z of [-15.15, -9.09, -3.03, 3.03, 9.09, 15.15]) {
      if (x === 11.356 && z < -8) continue
      tube(m, x, z, 6.047, 0, 3.154)
    }
  }
  for (const x of [-16.607, 16.607]) for (const z of [-15.3, -7.65, 0, 7.65, 15.3]) tube(m, x, z, 6.694, pi / 2, 3.482)
  for (const z of [-14.44, -17.946]) tube(m, 12.54, z, 7.06, 0, 3.478)
}

function entrance(m: Floor) {
  m.at([0, 0, 19.402], pi, () => {
    const view = m.graphic('arcade', 929, 578, (c) => {
      const sky = c.createLinearGradient(0, 0, 0, 578)
      sky.addColorStop(0, '#9bcdef')
      sky.addColorStop(0.56, '#bcc773')
      sky.addColorStop(1, '#e2d9c7')
      c.fillStyle = sky
      c.fillRect(0, 0, 929, 578)
      c.fillStyle = '#b66640'
      c.fillRect(151, 8, 690, 237)
      for (let x = 196; x < 820; x += 62)
        for (let j = 0; j < 3; j++) {
          c.fillStyle = '#c4dfef'
          c.fillRect(x, j * 69 + 37, 34, 46)
          c.fillStyle = '#476176'
          c.fillRect(x + 3, j * 69 + 40, 28, 39)
        }
      c.fillStyle = '#e8dccc'
      c.beginPath()
      c.moveTo(427, 212)
      c.lineTo(525, 212)
      c.lineTo(842, 580)
      c.lineTo(60, 580)
      c.fill()
      for (let j = 0; j < 20; j++) {
        const x = 461 + (m.random() * 352 + 92) * (j % 2 ? -1 : 1),
          y = m.random() * 133 + 60
        c.fillStyle = '#6d5441'
        c.fillRect(x, y, 11, 338 - y)
        c.fillStyle = j % 2 ? '#8f9c3e' : '#63903a'
        c.beginPath()
        c.arc(x, y, 53 + m.random() * 43, 0, tau)
        c.fill()
      }
      c.fillStyle = '#7e5144'
      for (const x of [0, 728]) c.fillRect(x, 0, 203, 578)
    })
    m.outside.push(m.plane([0, 1.601, 0.015], 5.5, 3.202, view).material)
    m.box([0, 1.589, 0.034], [5.5, 3.186, 0.021], 0x97b1c6, 'glass')
    for (let j = -2; j <= 2; j++) m.box([1.373 * j, 1.59, 0.066], [0.087, 3.182, 0.091], silver)
    for (const h of [0.153, 0.958, 2.437, 3.126]) m.box([0, h, 0.071], [5.536, 0.113, 0.117], silver)
    for (const q of [-1, 1]) m.box([0.684 * q, 0.984, 0.226], [1.158, 0.055, 0.084], ink)
    m.label([0, 2.762, 0.104], 1.267, 0.313, 'EAST EXIT', '#984539')
  })
  m.box([0, 0.005, 16.514], [5.14, 0.012, 5.748], 0x353840, 'stone')
  for (const s of [-1, 1]) {
    m.box([2.539 * s, 0.012, 16.482], [0.037, 0.009, 5.803], silver)
    m.box([2.467 * s, 0.012, 16.482], [0.022, 0.009, 5.803], 0x9a332e)
    m.box([0, 0.013, 13.725 + s * 0.041], [5.094, 0.005, 0.035], silver)
  }
  for (let j = 0; j < 17; j++) m.box([0, 0.011, 14.058 + j * 0.283], [5.044, 0.003, 0.012], 0x50525b)
  m.at([-5.253, 0, 19.407], pi, () => {
    m.box([0, 1.794, 0], [3.441, 1.947, 0.047], 0x34423b)
    m.label([0, 2.436, 0.032], 3.366, 0.571, '18th Avenue Library', '#263b40', '#fff7e5')
    m.label([0, 1.773, 0.037], 3.346, 0.605, '←    Terra Byte Café', '#465b36', '#fffdea')
    m.label([0, 1.146, 0.037], 3.347, 0.548, '←    East exit', '#433732', '#fff9ee')
  })
  for (const q of [-1, 1]) partition(m, 2.68 * q, 18.602, 1.563, pi / 2, false)
  for (const x of [-2.025, -0.744, 0.744, 2.025]) {
    m.disc(x, 18.117, 0.205)
    m.box([x, 0.771, 18.117], [0.106, 1.54, 0.521], silver)
    m.box([x, 1.546, 18.117], [0.118, 0.041, 0.533], snow)
  }
  m.at([0, 0, 18.187], pi, () => {
    m.label([0, 2.72, 0], 4.817, 0.441, '18th Avenue Library', '#394740')
  })
  for (const s of [-1, 1]) m.box([2.243 * s, 3.118, 18.148], [0.016, 0.787, 0.018], ink)
}

function classroom(m: Floor) {
  partition(m, -12.687, 10.027, 10.712, 0)
  partition(m, -7.31, 12.081, 4.117, pi / 2)
  door(m, -7.31, 14.94, 1.582, 'Classroom 070', pi / 2)
  partition(m, -7.31, 17.557, 3.697, pi / 2)
  for (const z of [12.427, 15.653])
    for (const x of [-14.7, -10.236]) {
      table(m, x, z, 3.319, 0.746)
      for (const u of [-1.035, 0, 1.035]) chair(m, x + u, z - 0.737, 0, 'seminar')
    }
  m.box([-12.54, 1.741, 19.353], [7.246, 1.386, 0.08], snow)
  m.box([-12.54, 1.051, 19.288], [7.259, 0.062, 0.12], oak, 'wood')
  monitor(
    m,
    -12.693,
    19.197,
    2.862,
    pi,
    (c) => {
      c.fillStyle = '#10273b'
      c.fillRect(0, 0, 772, 434)
      c.fillStyle = '#fcf0d9'
      c.font = 'bold 44px Arial'
      c.fillText('Orbital mechanics', 41, 66)
      c.translate(492, 257)
      for (let i = 0; i < 8; i++) {
        c.strokeStyle = 'hsl(' + (32 + i * 15) + ',80%,70%)'
        c.lineWidth = 1.85
        c.beginPath()
        c.ellipse(-9 * i, 0, 66 + i * 31, 42 + i * 18, -0.314, 0, tau)
        c.stroke()
      }
      c.beginPath()
      c.arc(90, -30, 13, 0, tau)
      c.fill()
    },
    'classroom',
  )
  table(m, -8.955, 18.321, 1.672, 0.724)
  m.at([-8.97, 0, 18.383], pi, () => laptop(m, 1))
}

// Iridescent, fluted glass studies for the green wall beside the library lifts.
function blownGlass(m: Floor) {
  for (let i = 0; i < 3; i++) {
    const count = 73,
      rings = 15
    const pos: number[] = [],
      idx: number[] = [],
      shades: number[] = []
    const edge = new T.Color([0xff879d, 0x39e8fe, 0x304ffc][i])
    const heart = new T.Color([0x692448, 0x612335, 0x222435][i])
    for (let j = 0; j <= rings; j++) {
      const t = j / rings
      for (let k = 0; k <= count; k++) {
        const a = (tau * k) / count
        const r = 0.579 * t * (1 + 0.144 * Math.sin(3 * a + i) + 0.054 * Math.cos(10 * a))
        const z =
          0.205 * t * t + 0.084 * Math.cos(8 * a + i * 3) * t + 0.086 * Math.sin(2 * a + i) * t + 0.023 * Math.cos(t * 55)
        pos.push(r * Math.cos(a), r * Math.sin(a), z)
        const col = heart
          .clone()
          .lerp(edge, t * t * t)
          .lerp(new T.Color(0xffd8b6), Math.max(0, 0.17 * Math.sin(t * 78 + a * 13)))
        shades.push(col.r, col.g, col.b)
        const p = j * (count + 1) + k
        if (j && k) idx.push(p - count - 2, p - count - 1, p, p - count - 2, p, p - 1)
      }
    }
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geometry.setAttribute('color', new T.Float32BufferAttribute(shades, 3))
    geometry.setIndex(idx)
    geometry.computeVertexNormals()
    const material = new T.MeshPhongMaterial({ side: T.DoubleSide, vertexColors: true, shininess: 44, specular: 0xecf3ff })
    material.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        vec3 refl=reflect(-normalize(vViewPosition),normal);
        float glare=smoothstep(.962,.999,sin(refl.y*8.+refl.x*2.));
        outgoingLight+=.35*glare*vec3(.87,.9,1.)+.17*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
        #include <opaque_fragment>
      `,
      )
    }
    const piece = new T.Mesh(geometry, material)
    piece.position.set(-2.622 + i * 0.026, 2.056 + (i === 1 ? -0.247 : 0.19), 9.412 - i * 0.874)
    m.rod([-2.794, piece.position.y, piece.position.z], piece.position.toArray(), 0.054, silver)
    piece.rotation.y = pi / 2
    piece.scale.y = 0.9
    m.scene.add(piece)
  }
}

function core(m: Floor) {
  wall(m, liftX - 2.169, liftZ, 2.856, pi / 2, sage)
  wall(m, liftX + 2.169, liftZ, 2.856, pi / 2, sage)
  wall(m, liftX, 7.012, 4.433, 0, sage)
  m.box([-2.891, 1.735, 8.57], [0.255, 3.486, 2.866], sage, 'stone')
  m.block(-2.68, 8.568, 0.59, 2.842)
  blownGlass(m)
  m.at([-2.722, 1.058, 8.532], pi / 2, () => m.label([0, 0, 0], 1.239, 0.194, 'Blown glass', '#d9e4d3', '#293534'))
}

function desk(m: Floor) {
  const x = 0.151,
    z = 3.744
  m.block(x, z, 5.209, 1.347)
  m.box([x, 0.47, z], [5.054, 0.94, 1.232], 0x573833, 'wood')
  m.box([x, 0.972, z], [5.216, 0.066, 1.342], 0x524843)
  m.box([x, 0.865, z + 0.239], [3.025, 0.466, 0.837], 0x46414a)
  m.box([x, 1.129, z + 0.265], [3.177, 0.068, 0.846], 0xb7b4aa)
  for (let j = 0; j < 11; j++)
    m.box([x, 0.156 + j * 0.071, z + 0.657], [4.618, 0.059, 0.053], j % 2 ? 0xe19a4d : 0xd68b43, 'wood')
  m.shadow(x, 0.008, z, 7.675, 2.985)
  m.label([x, 0.556, z + 0.694], 2.364, 0.379, 'Library Services', '#5b3227')
  for (const s of [-1, 1]) {
    m.at([x + s * 1.677, 0.259, z], pi, () => computer(m, 1))
    m.guest(x + s * 1.627, z - 0.836, 0, undefined, true)
    m.box([x + s * 2.112, 2.968, z], [0.014, 1.093, 0.014], silver)
  }
  // The hanging directory is deliberately readable from the east vestibule.
  m.box([x, 2.371, z], [4.868, 0.898, 0.112], 0x3a3839)
  const title = m.graphic('library sign', 1326, 242, (c) => {
    c.fillStyle = '#273337'
    c.fillRect(0, 0, 1326, 242)
    c.fillStyle = '#bd2739'
    c.fillRect(0, 0, 35, 242)
    c.fillStyle = '#fff9ee'
    c.font = '700 107px Arial, sans-serif'
    c.fillText('18th Avenue Library', 91, 126, 1197)
    c.font = '42px Arial'
    c.fillStyle = '#dddace'
    c.fillText('←   Research Commons    •    Terra Byte Café   →', 96, 201, 1178)
  })
  m.print([x, 2.371, z + 0.062], 4.797, 0.867, title)
  m.at([x, 2.37, z - 0.062], pi, () =>
    m.label([0, 0, 0], 4.78, 0.864, 'East exit   ↑', '#273337', '#fffbed', 'Elevator to Research Commons   →'),
  )
  for (const [a, b] of [
    [3.661, 5.471],
    [2.977, 5.471],
  ]) {
    m.block(a, b, 0.605, 0.65)
    m.box([a, 0.503, b], [0.587, 0.995, 0.611], 0xd8d9d6)
    m.box([a, 0.903, b], [0.601, 0.18, 0.65], 0x68676a)
    m.box([a, 1.055, b], [0.621, 0.144, 0.659], snow)
    m.box([a, 1.128, b + 0.249], [0.264, 0.043, 0.143], 0x415d70)
    for (let j = 0; j < 3; j++) m.box([a, 0.251 + j * 0.173, b + 0.31], [0.46, 0.052, 0.014], 0xa6a6a6)
    m.shadow(a, 0.006, b, 1.128, 1.2)
  }
}

function lounge(m: Floor) {
  for (let j = 0; j < 3; j++) libraryShelves(m, -4.195 + j * 4.174, -19.209, 3)
  m.label([-0.097, 2.713, -19.369], 8.63, 0.562, 'Science & Engineering', '#374a4e', '#fff7d4')
  partition(m, -12.286, -14.62, 11.427)
  partition(m, -6.6, -18.635, 1.692, pi / 2, false)
  door(m, -6.6, -16.97, 1.638, 'Group study', pi / 2)
  partition(m, -6.6, -15.394, 1.537, pi / 2, false)
  for (const x of [-14.9, -9.695]) {
    table(m, x, -17.003, 3.135, 1.153)
    for (let j = -1; j <= 1; j++) for (const s of [-1, 1]) chair(m, x + j * 0.945, -17.006 + s * 0.902, s > 0 ? pi : 0, 'mesh')
    m.at([x, 0, -16.706], 0, () => laptop(m, 2))
  }
  workstations(m, 1.936, -14.914, 4)
  workstations(m, -2.031, -9.676, 4)
  workstations(m, -0.199, -3.451, 4)
  for (const z of [-9.561, -3.352, 3.186, 8.018]) {
    workstations(m, -14.26, z, 4)
    if (z < 7) workstations(m, -7.421, z, 4)
  }
  libraryShelves(m, 11.5, 19.21, 10, pi)
  m.at([11.474, 2.61, 19.337], pi, () => m.label([0, 0, 0], 7.47, 0.533, 'New books', '#35483a'))
  for (const x of [7.914, 14.207]) {
    table(m, x, 16.411, 4.21, 1.429, 0.752, true)
    for (let i = -1; i <= 1; i++)
      for (const s of [-1, 1]) {
        const u = x + i * 1.192,
          v = 16.41 + s * 0.987
        const occupied = (i === 1 && s > 0) || (i === 0 && s < 0)
        chair(m, u, v, s > 0 ? pi : 0, 'mesh', occupied)
        if (occupied) {
          m.at([u, 0, v - s * 0.59], s > 0 ? 0 : pi, () => laptop(m, s > 0 ? 1 : 3))
          cup(m, u + 0.238, 0.759, v - s * 0.599)
        }
      }
  }
}

export function library(m: Floor) {
  shell(m)
  entrance(m)
  classroom(m)
  core(m)
  desk(m)
  lounge(m)
  cafe(m)
  returns(m)
  m.at([5.37, 2.483, 10.078], -0.486, () => {
    m.box([0, 0, 0], [3.987, 0.557, 0.108], ink)
    for (const s of [-1, 1]) m.box([s * 1.74, 0.661, 0], [0.017, 1.15, 0.017], ink)
    m.label([0, 0, 0.059], 3.941, 0.519, 'Terra Byte Café   →', '#435934', '#fffadb')
    m.at([0, 0, -0.059], pi, () => m.label([0, 0, 0], 3.941, 0.519, 'Elevator   →', '#36404c', '#fffadb'))
  })
}

export function libraryZone(x: number, z: number) {
  if (x < -7.31 && z > 10.092) return 'Classroom 070'
  if (x > 5.99 && z > 13.598) return 'New books'
  if (x > 6.075 && z < 13.598) return z < -5.88 ? 'Terra Byte Café' : 'Café seating'
  if (z > lobby && x < -2.12) return 'Elevator · Walk in for Research Commons'
  if (z > 9.986) return 'East entrance'
  if (x < -6.555 && z < -14.569) return 'Group study'
  if (z < -16.202) return 'Science & Engineering'
  if (x > 2.447 && x < 5.621 && z > 3.731) return 'Printing'
  if (x > -3.906 && z > 1.184 && z < 9.986) return 'Library Services'
  return 'Computer study area'
}

// A mobile shelving cart, tuck-in drawers, and a small indoor plant flank the
// services counter. Keep the main path free all the way to the desk.
function returns(m: Floor) {
  const x = 3.487,
    z = 7.764,
    theta = 0.236
  m.block(x, z, 1.312, 0.543, theta)
  m.at([x, 0, z], theta, () => {
    m.shadow(0, 0.005, 0, 1.964, 1.255)
    for (const s of [-1, 1]) {
      for (const q of [-1, 1]) {
        m.box([s * 0.56, 0.098, q * 0.183], [0.066, 0.166, 0.106], ink)
        m.box([s * 0.591, 0.644, q * 0.241], [0.042, 0.968, 0.034], 0x6b737e)
      }
      m.box([s * 0.585, 0.638, 0], [0.051, 0.846, 0.484], 0x943535)
      m.box([s * 0.592, 1.129, 0], [0.047, 0.048, 0.514], 0x696975)
    }
    for (let j = 0; j < 3; j++) {
      const h = 0.192 + j * 0.302
      m.box([0, h, 0], [1.156, 0.042, 0.499], 0x954036)
      m.box([0, h + 0.114, -0.182], [1.162, 0.194, 0.069], 0x7a3832)
      for (let i = 0; i < (j === 2 ? 11 : 17); i++) {
        const w = 0.064
        const x = -0.508 + w * i
        const ht = 0.152 + 0.08 * m.random()
        m.box(
          [x, h + ht / 2 + 0.021, 0.073],
          [w - 0.003, ht, 0.238],
          [0x6e4b37, 0x486060, 0x565060, 0xa0744b, 0x464a67, 0x8a3334][Math.floor(6 * m.random())],
          'wood',
        )
        m.box([x, h + 0.059, 0.196], [0.041, 0.039, 0.006], snow)
        m.box([x, h + 0.147, 0.196], [0.038, 0.006, 0.004], 0xefcc85)
      }
    }
  })
  m.guest(-0.911, 4.909, pi - 0.138)
  m.guest(1.696, 5.027, pi + 0.203)
  const plant = (x: number, z: number) => {
    m.disc(x, z, 0.341)
    m.shadow(x, 0.008, z, 1.434, 1.572)
    m.rod([x, 0.017, z], [x, 0.511, z], 0.211, 0x434759, 'paint', 0.302, 18)
    m.rod([x, 0.504, z], [x, 0.562, z], 0.32, 0x596070, 'paint', 0.322, 18)
    m.rod([x, 0.558, z], [x, 0.573, z], 0.288, 0x50392a)
    for (let i = 0; i < 23; i++) {
      const a = i * 2.399,
        h = 0.574 + m.random() * 0.56,
        r = 0.179 + m.random() * 0.194
      const blade = new T.BufferGeometry()
      const pos: number[] = [],
        idx: number[] = []
      for (let j = 0; j <= 7; j++) {
        const t = j / 7,
          w = 0.06 * (0.04 + Math.sin(t * pi)) ** 0.61
        for (const s of [-1, 0, 1]) pos.push(s * w, h * t - 0.198 * t ** 3 - Math.abs(s) * w * 0.28, r * (0.249 + t * t))
        if (j)
          for (let s = 0; s < 2; s++) {
            const p = 3 * j + s
            idx.push(p - 3, p - 2, p, p, p - 2, p + 1)
          }
      }
      blade.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      blade.setIndex(idx)
      blade.computeVertexNormals()
      m.at([x, 0.56, z], a, () => m.add(blade, [0, 0, 0], [1, 1, 1], [0x46783d, 0x5c8e3c, 0x789f3e, 0x7cac5f][i % 4], 'paint'))
    }
  }
  plant(-2.223, 5.092)
  plant(7.325, -10.734)
  plant(4.344, 18.769)
  plant(-5.739, -18.373)
}
