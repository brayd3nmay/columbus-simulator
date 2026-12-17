import { BoxGeometry, PlaneGeometry, Quaternion, Vector3 } from 'three'
import { Floor, pi } from '../sel/model'
import { clockFace } from '../thompson/textures'

const panel = 0xbe8b52,
  rail = 0xac7644,
  edge = 0x724733
const frame = 0x30292a,
  reveal = 0x695d58,
  plaster = 0xf3eee3
const mirror = [-1, 1]
const glazing = new PlaneGeometry(1, 1).rotateY(pi)

// Local +Z is the outside. The deep returns connect the face of each wall to
// the glazing, so oblique views out to the city don't expose the room edges.
function windowBay(m: Floor, width: number, columns: number, depth: number) {
  // The fourth row of exterior glazing is above the dropped ceiling.
  const y = 0.18,
    h = 3.25
  for (const s of mirror) {
    const x = s * (width / 2 + 0.025)
    m.box([x, 1.72, depth / 2], [0.066, 3.44, depth], panel, 'wood')
    m.box([x, 1.72, 0.028], [0.11, 3.44, 0.09], rail, 'wood')
    for (const y of [1.05, 3.21]) m.box([x - s * 0.034, y, depth / 2], [0.012, 0.025, depth], edge, 'wood')
    m.box([x, 1.72, depth - 0.115], [0.07, 3.44, 0.06], reveal)
  }
  m.box([0, y / 2, depth / 2], [width, y, depth + 0.12], edge, 'wood')
  m.box([0, y, depth / 2 - 0.05], [width + 0.19, 0.05, depth + 0.2], 0xc3a389, 'stone')
  m.box([0, 3.44, depth / 2], [width + 0.11, 0.14, depth + 0.03], rail, 'wood')
  m.add(glazing, [0, y + h / 2, depth + 0.036], [width, h, 1], 0xffffff, 'glass')
  for (let i = 0; i <= columns; i++) {
    const x = width * (i / columns - 0.5)
    const bar = i === 0 || i === columns ? 0.095 : 0.048
    m.box([x, y + h / 2, depth], [bar + 0.025, h, 0.038], reveal)
    m.box([x, y + h / 2, depth - 0.043], [bar, h, 0.09], frame)
  }
  for (let i = 0; i <= 3; i++) {
    const level = y + (i * h) / 3
    m.box([0, level, depth + 0.005], [width, 0.071, 0.038], reveal)
    m.box([0, level, depth - 0.033], [width, 0.049, 0.078], frame)
  }
}

function wainscot(m: Floor, from: number, to: number) {
  const center = (from + to) / 2,
    w = to - from
  m.box([center, 1.74, 0.11], [w, 3.48, 0.22], panel, 'wood')
  const pieces = Math.ceil(w / 1.24)
  for (let i = 0; i <= pieces; i++) {
    const x = from + (w * i) / pieces
    m.box([x, 1.74, -0.022], [0.077, 3.48, 0.05], rail, 'wood')
    m.box([x, 1.74, -0.049], [0.047, 3.48, 0.011], panel, 'wood')
  }
  for (const y of [0.13, 1.05, 3.21]) {
    m.box([center, y, -0.032], [w, 0.083, 0.064], rail, 'wood')
    m.box([center, y + 0.032, -0.065], [w, 0.012, 0.014], 0xd5a271, 'wood')
  }
  m.box([center, 0.047, -0.04], [w, 0.094, 0.08], edge, 'wood')
  if (w < 1.9) return
  const outlet = from + 0.33
  m.box([outlet, 0.33, -0.016], [0.081, 0.134, 0.027], 0xc4b29c)
  for (const side of mirror)
    for (const slot of mirror) {
      m.box([outlet + side * 0.011, 0.33 + slot * 0.03, -0.031], [0.006, 0.017, 0.005], frame)
    }
}

function longWall(m: Floor, side: number) {
  m.at([0, 0, side * 8.39], side === 1 ? 0 : pi, () => {
    // Bay centers and widths match the top row on the modeled tower.
    let from = -18.8
    for (const x of [-13.1, -8.6, 0, 8.6, 13.1]) {
      const w = x ? 1.93 : 3.88
      wainscot(m, from, x - w / 2)
      m.at([x, 0, 0], 0, () => windowBay(m, w, x ? 2 : 5, x ? 0.5 : 0.67))
      from = x + w / 2
    }
    wainscot(m, from, 18.8)

    for (const x of [-15.8, -10.86, -4.94, 4.94, 10.86, 15.8]) {
      // Clad roof braces. Restrict walking under the low portion only.
      m.at(
        [x, 2.22, -1.21],
        0,
        () => {
          m.box([0, 0, 0], [1.03, 3.63, 0.31], panel, 'wood')
          for (const rib of [-0.45, 0, 0.45]) {
            m.box([rib, 0, -0.16], [0.04, 3.63, 0.019], rail, 'wood')
          }
        },
        -pi / 4,
      )
      m.box([x, 0.54, -0.09], [1.05, 1.08, 0.18], rail, 'wood')
      m.box([x, 0.57, -0.17], [0.95, 0.88, 0.05], panel, 'wood')
      m.block(x, side * 7.84, 1.08, 1.32)
      m.shadow(x, 0.005, -0.27, 1.82, 1.46)
    }
  })
}

function ceiling(m: Floor) {
  const cube = new BoxGeometry()
  const aroundX = new Vector3(1, 0, 0)
  const arch = (z: number) => 4.14 - 0.153 * z * z
  // Shallow barrel vault with a recessed luminous lip along both sides.
  for (let i = -14; i < 14; i++) {
    const a = i * 0.16,
      b = a + 0.16,
      z = (a + b) * 0.5
    const rise = arch(b) - arch(a)
    const level = arch(z)
    const rotation = new Quaternion().setFromAxisAngle(aroundX, -Math.atan2(rise, 0.16))
    m.add(cube, [0, level, z], [38, 0.098, Math.hypot(0.16, rise) + 0.012], plaster, 'paint', rotation)
  }
  for (const side of mirror) {
    m.at([0, 0, 0], side === 1 ? 0 : pi, () => {
      m.box([0, 3.39, 5.32], [38, 0.21, 6.65], plaster)
      m.box([0, 3.411, 2.004], [38, 0.18, 0.09], 0xffeed3, 'light')
      for (const z of [3.15, 3.23]) m.box([0, 3.276, z], [37.46, 0.022, 0.021], frame)
      for (let i = -8; i <= 8; i++) {
        const x = i * 2.17
        m.rod([x, 3.258, 2.59], [x, 3.288, 2.59], 0.099, reveal)
        m.rod([x, 3.256, 2.59], [x, 3.26, 2.59], 0.074, 0xfff7e4, 'light')
      }
      for (const x of [4.93 * side, 14.6 * side]) {
        m.box([x, 1.65, 3.53], [0.49, 3.3, 0.49], 0xd4cabc, 'stone')
        m.box([x, 0.065, 3.53], [0.5, 0.13, 0.5], 0x897563)
        m.shadow(x, 0.003, 3.53, 1.45, 1.45)
        m.block(side * x, side * 3.53, 0.5, 0.5)
      }
    })
  }
  // Adjustable light heads next to the elevator wall.
  for (const s of mirror)
    for (const x of [-4.8, -4.49, -4.18]) {
      m.rod([x, 3.28, s * 3.21], [x, 3.1, s * 3.21], 0.017, frame)
      m.rod([x, 3.13, s * 3.21], [x + 0.067, 2.97, s * 3.27], 0.062, 0x858583, 'brass')
      m.rod([x + 0.065, 2.98, s * 3.266], [x + 0.072, 2.96, s * 3.274], 0.052, 0xfff5e2, 'light')
    }
  // Projector and rolled-up screen at the end opposite the lifts.
  m.box([11.95, 3.53, 0], [0.062, 1.19, 0.062], frame)
  m.box([11.95, 2.91, 0], [0.32, 0.115, 0.39], 0x555559)
  m.rod([12.1, 2.91, 0], [12.14, 2.91, 0], 0.039, 0x1c212f)
  m.box([16.08, 3.53, 0], [0.19, 0.19, 3.48], 0xd3d0c7)
  m.box([16.08, 3.43, 0], [0.07, 0.06, 3.35], frame)
}

function elevators(m: Floor) {
  // The public plan locates the paired lifts. The secondary service core
  // behind them is an estimate, with through circulation on either side.
  m.block(-9.425, 0, 8.57, 6.08)
  m.shadow(-9.425, 0.004, 0, 13.8, 8.8)
  m.box([-9.425, 1.61, 0], [8.35, 3.22, 5.83], panel, 'wood')
  m.box([-9.425, 3.76, 0], [8.35, 1.08, 5.83], plaster)
  for (const s of mirror) {
    m.at([-9.425, 0, s * 2.91], s > 0 ? pi : 0, () => {
      wainscot(m, -4.17, -1.74)
      wainscot(m, -0.68, 4.17)
      m.box([-1.21, 1.13, -0.038], [1.064, 2.26, 0.08], edge, 'wood')
      m.box([-1.21, 1.09, -0.083], [0.978, 2.18, 0.023], rail, 'wood')
      m.box([-1.59, 0.96, -0.12], [0.046, 0.134, 0.053], 0xb2afaa, 'brass')
      m.box([-1.534, 0.98, -0.15], [0.159, 0.022, 0.026], 0xb2afaa, 'brass')
    })
  }
  m.at([-13.61, 0, 0], pi / 2, () => wainscot(m, -2.91, 2.91))
  // Brushed steel, with the reflected stripes visible in OSU's study layout.
  const steel = m.graphic('elevator', 384, 768, (c) => {
    const g = c.createLinearGradient(0, 0, 38, 768)
    for (const [t, color] of ['#e1dcd3', '#b2afa4', '#626870', '#aac3da', '#8999af', '#50505d', '#847d7d'].entries())
      g.addColorStop(t / 6, color)
    c.fillStyle = g
    c.fillRect(0, 0, 384, 768)
    for (let i = 0; i < 3800; i++) {
      c.fillStyle = m.random() < 0.5 ? '#fff9ee12' : '#100e140b'
      c.fillRect(m.random() * 384, m.random() * 768, 57, 1)
    }
    c.fillStyle = '#191d24'
    c.fillRect(191, 0, 2, 768)
    for (let i = -2; i <= 2; i++) {
      c.strokeStyle = '#23334166'
      c.lineWidth = 1.5
      c.beginPath()
      c.moveTo(192 + i * 87, 0)
      c.lineTo(192 + i * 60, 768)
      c.stroke()
    }
  })
  m.at([-5.25, 0, 0], pi / 2, () => {
    for (const x of [-2.8, -0.57, 0.57, 2.8]) m.box([x, 1.59, 0.021], [0.06, 3.18, 0.043], rail, 'wood')
    m.box([0, 3.1, 0.025], [5.83, 0.059, 0.052], rail, 'wood')
    for (const side of mirror) {
      const x = 1.27 * side
      m.box([x, 1.27, 0.027], [1.33, 2.54, 0.045], 0xb9b7b2, 'brass')
      m.box([x, 1.22, 0.051], [1.21, 2.44, 0.025], frame)
      m.print([x, 1.216, 0.065], 1.168, 2.417, steel)
      m.box([x, 2.67, 0.033], [0.28, 0.138, 0.05], frame)
      m.label([x, 2.67, 0.06], 0.19, 0.11, '11', '#231e21', '#ffb878')
      m.box([side * 2.32, 1.64, 0.021], [0.042, 3.28, 0.039], rail, 'wood')
      m.box([side * 2.4, 1.05, 0.019], [0.98, 0.068, 0.034], rail, 'wood')
    }
    m.box([0, 1.18, 0.03], [0.163, 0.35, 0.05], 0xc6beb1, 'brass')
    m.rod([0, 1.17, 0.04], [0, 1.17, 0.069], 0.039, frame)
    m.box([0, 1.69, 0.032], [0.1, 0.11, 0.054], 0x903223)
    m.rod([0, 2.34, 0.024], [0, 2.34, 0.087], 0.191, frame, 'paint', 0.191, 36)
    const clock = clockFace()
    const ctx = clock.image.getContext('2d')!
    ctx.resetTransform()
    ctx.globalCompositeOperation = 'destination-in'
    ctx.beginPath()
    ctx.arc(192, 192, 184, 0, 2 * pi)
    ctx.fill()
    m.plane([0, 2.34, 0.091], 0.355, 0.355, clock, true)
  })
}

export function architecture(m: Floor) {
  for (const side of mirror) {
    longWall(m, side)
    m.at([side * 18.76, 0, 0], (side * pi) / 2, () => {
      wainscot(m, -8.4, -0.93)
      windowBay(m, 1.86, 3, 0.52)
      wainscot(m, 0.93, 8.4)
      m.box([0, 3.88, 0.1], [4.54, 0.92, 0.2], plaster)
    })
  }
  ceiling(m)
  elevators(m)
}
