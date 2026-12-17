import { IcosahedronGeometry } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { Floor, pi, tau } from '../sel/model'
import { cup, laptop } from '../sel/study'

const both = [-1, 1]
const walnut = 0x885332,
  cherry = 0x99653f,
  black = 0x282327
const upholstery = new RoundedBoxGeometry(1, 1, 1, 1, 0.15)
const leaf = new IcosahedronGeometry(1)

// Long oak tables with four slat-backed reading chairs, black seat pads and
// protective metal feet. Each block is in room coordinates.
function desk(m: Floor, x: number, z: number, reader = false) {
  m.box([x, 0.734, z], [0.95, 0.056, 1.94], 0xb77d50, 'wood')
  m.box([x, 0.69, z], [0.86, 0.051, 1.84], walnut, 'wood')
  m.shadow(x, 0.003, z, 2.47, 3.72)
  m.block(x, z, 0.95, 1.94)
  for (const a of both)
    for (const b of both) {
      const legX = x + a * 0.417,
        legZ = z + b * 0.912
      m.box([legX, 0.351, legZ], [0.067, 0.702, 0.067], cherry, 'wood')
      m.box([legX, 0.024, legZ], [0.069, 0.048, 0.069], 0x736e69)
      m.shadow(legX, 0.005, legZ, 0.35, 0.35)
      const cx = x + a * 0.68,
        cz = z + b * 0.468,
        yaw = (-a * pi) / 2
      m.block(cx, cz, 0.58, 0.48)
      m.at([cx, 0, cz], yaw, () => {
        m.shadow(0, 0.004, 0, 1.14, 1.12)
        m.box([0, 0.412, 0], [0.443, 0.062, 0.413], walnut, 'wood')
        m.box([0, 0.46, 0], [0.424, 0.048, 0.398], 0x19191c)
        for (const s of both) {
          m.box([s * 0.211, 0.214, 0.186], [0.034, 0.425, 0.036], cherry, 'wood')
          m.box([s * 0.211, 0.492, -0.209], [0.038, 0.984, 0.044], cherry, 'wood')
          m.box([s * 0.211, 0.212, -0.012], [0.025, 0.035, 0.39], walnut, 'wood')
        }
        m.box([0, 0.122, -0.21], [0.412, 0.036, 0.035], walnut, 'wood')
        m.box([0, 0.94, -0.21], [0.423, 0.077, 0.041], cherry, 'wood')
        for (let i = -2; i <= 2; i++) m.box([i * 0.071, 0.667, -0.209], [0.029, 0.472, 0.02], cherry, 'wood')
      })
      if (reader && a === 1 && b === -1) {
        m.guest(cx, cz, yaw, 0.485)
        m.at([x + 0.252, 0, cz], -yaw, () => {
          laptop(m, m.random() > 0.6 ? 1 : 2, 0.763)
          cup(m, 0.326, 0.763, -0.071, true)
          m.shadow(0, 0.764, 0, 0.66, 0.44)
        })
      }
    }
  if (reader || m.random() < 0.35) {
    m.at([x - 0.24, 0.763, z + 0.54], m.random() * 0.42, () => {
      m.box([0, 0.017, 0], [0.28, 0.034, 0.198], 0x394357)
      m.box([0.005, 0.017, 0], [0.28, 0.023, 0.193], 0xe7d6b5)
      m.box([0, 0.052, 0], [0.253, 0.036, 0.217], 0x873728)
      m.box([0.005, 0.052, 0], [0.252, 0.025, 0.212], 0xefdbbb)
      m.shadow(0, 0.001, 0, 0.52, 0.39)
    })
  }
}

function seat(m: Floor, x: number, z: number, yaw: number, places = 1) {
  const width = 0.61 * places + 0.218
  m.block(x, z, width, 0.83, yaw)
  m.at([x, 0, z], yaw, () => {
    m.shadow(0, 0.016, 0, width * 1.69, 1.62)
    for (const s of both) {
      for (const a of both) m.box([s * (width / 2 - 0.104), 0.105, a * 0.316], [0.077, 0.21, 0.073], 0x382224, 'wood')
      m.add(upholstery, [s * (width / 2 - 0.062), 0.432, 0.007], [0.129, 0.454, 0.78], black, 'paint')
    }
    m.add(upholstery, [0, 0.248, 0], [width - 0.106, 0.19, 0.788], 0x231d21, 'paint')
    for (let i = 0; i < places; i++) {
      const axis = 0.61 * (i - (places - 1) / 2)
      m.add(upholstery, [axis, 0.393, 0.053], [0.604, 0.149, 0.636], 0x302a2c, 'paint')
      m.at(
        [axis, 0.62, -0.326],
        0,
        () => {
          m.add(upholstery, [0, 0, 0], [0.61, 0.619, 0.159], 0x2a272c, 'paint')
        },
        -0.171,
      )
    }
  })
}

function rug(m: Floor) {
  return m.graphic('rug', 640, 768, (c) => {
    for (const [i, tone] of ['#d0b68d', '#734138', '#bd955e', '#433832', '#ad8554', '#492d2b', '#ba9e6c', '#733a32'].entries()) {
      const inset = [0, 5, 13, 17, 46, 49, 55, 58][i]
      c.fillStyle = tone
      c.fillRect(inset, inset, 640 - 2 * inset, 768 - 2 * inset)
    }
    function flower(x: number, y: number, size: number) {
      c.save()
      c.translate(x, y)
      for (let j = 0; j < 8; j++) {
        c.rotate(pi / 4)
        c.fillStyle = j % 2 ? '#debc82' : '#79816a'
        c.beginPath()
        c.ellipse(0, size * 0.55, size * 0.175, size * 0.46, 0, 0, tau)
        c.fill()
      }
      c.restore()
    }
    for (let i = 0; i <= 18; i++) {
      flower(32 + i * 32, 31, 11)
      flower(32 + i * 32, 737, 11)
    }
    for (let j = 2; j <= 22; j++) {
      flower(31, j * 32, 11)
      flower(609, j * 32, 11)
    }
    for (let x = -4; x <= 4; x++) for (let y = -5; y <= 5; y++) flower(320 + x * 56, 384 + y * 56, (x + y) % 2 ? 12 : 24)
    for (let i = 0; i < 768; i += 2) {
      c.fillStyle = '#24131924'
      c.fillRect(0, i, 640, 1)
    }
  })
}

function plant(m: Floor, x: number, z: number) {
  m.disc(x, z, 0.29)
  m.shadow(x, 0.004, z, 1.45, 1.39)
  m.rod([x, 0, z], [x, 0.37, z], 0.17, 0x7a4731, 'paint', 0.265, 18)
  m.rod([x, 0.328, z], [x, 0.409, z], 0.271, 0x955c3d, 'paint', 0.275, 18)
  m.rod([x, 0.402, z], [x, 0.411, z], 0.245, 0x42281c, 'paint', 0.245, 18)
  for (let i = 0; i < 54; i++) {
    m.at([x, 0.41, z], i * 2.4, () => {
      const h = 0.39 + m.random() * 0.86
      const r = 0.092 + m.random() * 0.346
      const color = [0x576539, 0x3c692d, 0x456624, 0x677e39][i % 4]
      m.rod([0, 0, 0], [0, h, r], 0.009, color, 'paint', 0.004, 4)
      m.at([0, h, r], 0, () => m.add(leaf, [0, 0, 0.089], [0.057, 0.014, 0.205], color, 'paint'), 0.62 - m.random())
    })
  }
}

function consoleTable(m: Floor) {
  const x = -2.74
  m.block(x, 0, 0.56, 1.26)
  m.shadow(x, 0.005, 0, 1.17, 2.26)
  m.box([x, 0.347, 0], [0.49, 0.66, 1.16], cherry, 'wood')
  m.box([x, 0.704, 0], [0.56, 0.068, 1.26], 0xc2915b, 'wood')
  for (const h of [0.086, 0.599]) m.box([x, h, 0], [0.518, 0.066, 1.19], walnut, 'wood')
  m.shadow(x, 0.739, 0, 0.45, 0.45)
  m.rod([x, 0.734, 0], [x, 1.037, 0], 0.124, 0x694432, 'paint', 0.189, 17)
  m.rod([x, 1.035, 0], [x, 1.112, 0], 0.189, 0x664335, 'paint', 0.159, 17)
  for (let i = 0; i < 90; i++) {
    m.at([x, 1.1, 0], i * 2.4, () => {
      const h = 0.091 + 0.38 * m.random()
      const r = 0.56 - 0.7 * h
      const color = [0x435828, 0x63833f, 0x79914a][i % 3]
      m.curve(
        [
          [0, 0, 0],
          [0, h, r * 0.643],
          [0, h * 0.54, r],
        ],
        [0.008, 0.026, 0.002],
        color,
        'paint',
        4,
        3,
      )
    })
  }
}

export function readingRoom(m: Floor) {
  // 76 seats in study configuration. Keep both center bays clear for looking out.
  const carpet = rug(m)
  consoleTable(m)
  for (const x of [-0.6, 0.86, 4.27, 7.39, 10.86]) {
    m.rod([x, 0, 0], [x, 0.005, 0], 0.092, 0x544335, 'paint', 0.092, 16)
    m.rod([x, 0.005, 0], [x, 0.007, 0], 0.071, 0x725638, 'paint', 0.071, 16)
  }
  for (const s of both) {
    for (const x of [2.15, 5.37, 8.59, 11.81]) desk(m, x, 1.98 * s, x === 5.37 || (s === 1 && x === 11.81))
    for (const x of [-8.6, 8.6, 13.1]) desk(m, x, 6.44 * s, (x === 8.6 && s === -1) || x === -8.6)
    const z = s * 2.12
    m.at([-1.56, 0.009, z], 0, () => m.print([0, 0, 0], 3.32, 3.73, carpet), -pi / 2)
    seat(m, -2.75, z, pi / 2, 2)
    for (const a of both)
      for (const b of both) {
        seat(m, -1.132 + b * 0.538, z + a * 1.175, (a > 0 ? pi : 0) + a * b * 0.184)
        m.box([-1.16 + a * 0.584, 0.2, z + b * 0.288], [0.056, 0.4, 0.056], walnut, 'wood')
      }
    // Fill the hand-width gaps between the coffee table and the seats.
    m.block(-1.53, z, 2.09, 2.21)
    m.box([-1.16, 0.416, z], [1.34, 0.056, 0.661], cherry, 'wood')
    m.shadow(-1.16, 0.013, z, 2.28, 1.42)
    seat(m, 17.24, s * 0.524, pi / 2)
    seat(m, -17.24, s * 0.524, -pi / 2)
    for (const a of both) seat(m, -13.1 + a * 1.31, 6.15 * s, (-a * pi) / 2 - a * s * 0.32)
    m.disc(-13.1, 6.16 * s, 0.34)
    m.rod([-13.1, 0, 6.16 * s], [-13.1, 0.41, 6.16 * s], 0.14, walnut, 'wood', 0.103, 16)
    m.rod([-13.1, 0.41, 6.16 * s], [-13.1, 0.46, 6.16 * s], 0.34, cherry, 'wood', 0.34, 24)
    m.shadow(-13.1, 0.004, 6.16 * s, 1.4, 1.4)
    plant(m, 16.94, s * 4.26)
    plant(m, -15.06, s * 4.02)
  }
}
