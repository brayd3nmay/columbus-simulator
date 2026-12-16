import { clubMural } from './atmosphere'
import { board, caption } from './art'
import { finish as f } from './light'
import { pi, type Room } from './room'
import { television } from './screen'
import { chair, dining } from './seats'
import { brass, charcoal, colors, ivory, milk, sides, steel } from './theme'
import { bottle, drink, plant, register } from './wares'

function backbar(r: Room, span: number) {
  const { t } = r
  r.block(0, 1.246, span, 2.53)
  r.box(0, 0.516, 2.09, span - 0.06, 1.031, 0.691, t.timber, f.timber)
  r.box(0, 1.051, 2.09, span + 0.12, 0.153, 0.896, t.oak, f.timber)
  r.box(
    0,
    1.121,
    2.09,
    span + 0.137,
    0.05,
    0.901,
    t.type === 'taproom' ? steel : t.oak,
    t.type === 'taproom' ? f.brass : f.polish
  )
  r.box(0, 0.972, 2.454, span - 0.086, 0.034, 0.04, t.lounge ? 0xfa6de1 : 0xffbd59, f.glow)
  r.cyl(0, 0.211, 2.561, 0.034, span - 0.34, brass, f.brass).rotateZ(pi / 2)
  for (let x = -span * 0.5 + 0.18; x < span / 2; x += 0.55) {
    r.box(x, 0.513, 2.443, 0.047, 0.886, 0.06, t.oak, f.timber)
    r.cyl(x, 0.211, 2.477, 0.017, 0.186, brass, f.brass).rotateX(pi / 2)
  }
  r.mark(0, 2.7, 3.54, 'Bar counter')
  const half = span * 0.5 - 0.11
  r.box(0, 0.479, 0.37, span, 0.958, 0.58, t.timber, f.timber)
  r.box(0, 1.534, 0.185, span, 1.51, 0.107, 0x515259, f.mirror)
  for (let i = -2; i <= 2; i++) r.box(i * half * 0.5, 1.557, 0.318, 0.081, 1.43, 0.29, brass, f.brass)
  const columns = Math.floor(span / 0.235)
  for (let j = 0; j < 3; j++) {
    const shelf = 0.94 + j * 0.463
    r.box(0, shelf, 0.367, span, 0.076, 0.441, t.oak, f.timber)
    r.box(0, shelf + 0.044, 0.574, span, 0.025, 0.025, 0xffd276, f.glow)
    for (let i = 0; i < columns; i++) {
      if (i % 7 === 0 || t.random() < 0.12) continue
      const x = ((i + 0.5) * span) / columns - half - 0.105
      bottle(r, x, shelf + 0.042, 0.435, 0.79 + t.random() * 0.28)
    }
  }
  for (const side of sides) {
    const x = side * span * 0.353
    r.cyl(x, 1.365, 2.095, 0.057, 0.48, brass, f.brass)
    r.cyl(x, 1.57, 2.095, 0.082, 0.828, brass, f.brass).rotateZ(pi / 2)
    for (const i of [-1, 0, 1]) {
      const u = x + i * 0.292
      r.cyl(u, 1.58, 2.181, 0.04, 0.187, steel, f.brass).rotateX(pi / 2)
      r.cyl(u, 1.723, 2.206, 0.03, 0.303, charcoal)
      r.ball(u, 1.869, 2.206, 0.057, 0.085, 0.05, [ivory, colors.copper, t.paint][i + 1])
    }
    r.box(x, 1.16, 2.271, 0.93, 0.023, 0.232, steel, f.brass)
    r.guest(side * span * 0.207, 1.228, -side * 0.193, undefined, true)
  }
  register(r, 0.08, 1.151, 1.92)
  const count = Math.floor(span / 1.078)
  for (let i = 0; i < count; i++) {
    const x = ((i + 0.5) / count - 0.5) * span
    const occupied = i === 1 || i === count - 2 || t.random() < 0.24
    chair(r, x, 3.03, pi, true)
    r.block(x, 3.03, 0.521, 0.531)
    if (occupied) r.guest(x, 3.03, pi + 0.2 * (i % 2 ? 1 : -1), 0.784)
    if (occupied || i % 3 === 0) drink(r, x + 0.12, 1.15, 2.393, 'pint')
    if (i % 2 === 0) r.cyl(x - 0.154, 1.15, 2.38, 0.081, 0.011, ivory)
  }
  if (t.side) {
    const signs = [
      board('On tap', ['Pale ale', 'Amber lager', 'Porter', 'Wheat ale'], t.paint),
      board('From the kitchen', ['Loaded fries', 'Pretzels', 'Wings', 'Sliders'], t.fabric),
      board('Cold drinks', ['Lemonade', 'Ginger beer', 'Soda', 'Iced tea'], t.paint),
    ]
    for (const [index, item] of signs.entries()) {
      const x = span * (index - 1) * 0.29
      r.box(x, 3.023, 0.142, 1.912, 1.369, 0.17, t.timber, f.timber)
      r.panel(item, x, 3.023, 0.237, 1.811, 1.268)
    }
  }
}

function billiards(r: Room) {
  r.frame(0, -r.depth + 1.72, 0, () => {
    const color = r.t.type === 'sports' ? 0x2a6276 : 0x237257
    r.block(0, 0, 3.16, 1.827)
    r.mark(0, 0, 3.55, 'Pool table')
    r.box(0, 0.74, 0, 3.16, 0.22, 1.82, r.t.timber, f.timber)
    r.box(0, 0.856, 0, 3.03, 0.067, 1.677, color, f.knit)
    for (const s of sides) {
      r.box(0, 0.889, s * 0.862, 3.18, 0.121, 0.137, r.t.oak, f.timber)
      r.box(s * 1.524, 0.889, 0, 0.137, 0.121, 1.706, r.t.oak, f.timber)
      for (const i of [-1, 0, 1]) {
        r.cyl(1.461 * i, 0.948, s * 0.793, 0.097, 0.021, charcoal)
        if (i) r.cyl(1.335 * i, 0.323, s * 0.637, 0.122, 0.646, r.t.timber, f.timber)
      }
    }
    for (let i = 0; i < 9; i++) {
      const x = r.t.random() * 2.31 - 1.155,
        z = r.t.random() * 1.231 - 0.61
      r.ball(
        x,
        0.939,
        z,
        0.05,
        0.05,
        0.05,
        [milk, colors.honey, colors.ink, colors.berry, colors.sky, charcoal, colors.copper, colors.plum, ivory][i],
        f.polish
      )
    }
    r.rod(-1.41, 0.964, 0.53, 0.432, 0.964, 0.696, 0.013, ivory)
    r.rod(-1.412, 0.964, 0.63, 0.432, 0.964, 0.741, 0.013, brass)
  })
}

function stage(r: Room) {
  const { t } = r
  r.cyl(0, r.ceiling - 0.222, -0.717, 0.021, 0.444, steel, f.brass)
  r.ball(0, r.ceiling - 0.851, -0.717, 0.431, 0.431, 0.431, steel, f.mirrorBall)
  for (const s of sides) {
    const count = s === t.side ? 2 : 3
    for (let j = 0; j < count; j++) {
      const x = s * (1.721 + 0.147 * Math.sin(j * 6.56))
      const z = -2.489 + 2.137 * j + 0.274 * s
      r.guest(x, z, pi + s * (j === 1 ? 1.9 : 0.43), undefined, false, 0, true)
      r.block(x, z, 0.692, 0.769)
    }
  }
  r.mark(0, 0, 3.8, 'Dance floor')
  r.frame(0, -r.depth + 1.33, 0, () => {
    r.block(0, 0, 6.74, 2.416)
    r.mark(0, 0, 4.5, 'Music lounge')
    r.box(0, 0.141, 0, 6.74, 0.282, 2.416, charcoal)
    r.box(0, 0.265, 1.206, 6.744, 0.056, 0.042, 0xe555b5, f.glow)
    r.box(0, 0.771, 0.401, 2.62, 1.02, 0.883, t.paint, f.timber)
    r.box(0, 1.323, 0.401, 2.73, 0.102, 0.937, charcoal, f.brass)
    r.box(0, 0.796, 0.862, 2.348, 0.738, 0.057, charcoal, f.meter)
    r.guest(0, -0.396, 0, undefined, true, 0.285)
    for (const s of sides) {
      r.box(s * 2.568, 1.596, 0.031, 0.896, 2.63, 0.9, charcoal)
      for (const y of [0.906, 1.75, 2.54]) {
        r.cyl(s * 2.568, y, 0.489, 0.346, 0.055, steel, f.brass).rotateX(pi / 2)
        r.cyl(s * 2.568, y, 0.523, 0.32, 0.051, charcoal).rotateX(pi / 2)
        r.ball(s * 2.568, y, 0.563, 0.112, 0.112, 0.057, t.paint, f.glass)
      }
      r.cyl(s * 0.78, 1.388, 0.411, 0.349, 0.037, steel, f.brass)
      r.cyl(s * 0.78, 1.415, 0.411, 0.319, 0.022, charcoal, f.polish)
      r.cyl(s * 0.78, 1.431, 0.411, 0.101, 0.014, 0x8ed7ff, f.glow)
      for (let i = 0; i < 6; i++) r.cyl(s * (0.053 + i * 0.042), 1.406, 0.507, 0.017, 0.053, steel)
      r.box(s * 1.5, 1.183, -0.836, 0.058, 1.806, 0.056, s === 1 ? 0x69c8ff : 0xf64298, f.glow)
      r.halo(s * 1.5, 1.183, -0.775, 1.89, 4.14, s === 1 ? 0x69c8ff : 0xf64298)
    }
  })
}

function games(r: Room) {
  for (let i = -2; i <= 2; i++) {
    r.frame(i * 1.35, -r.depth + 0.803, 0, () => {
      r.block(0, 0, 1.036, 1.223)
      const hue = [colors.sky, colors.copper, colors.jade, colors.plum, colors.berry][i + 2]
      r.box(0, 0.638, 0, 0.992, 1.276, 1.151, hue)
      r.box(0, 1.675, -0.219, 0.992, 0.928, 0.71, charcoal)
      r.box(0, 1.673, 0.159, 0.871, 0.669, 0.099, 0x142039, f.glow)
      r.box(0, 2.187, -0.094, 1.026, 0.23, 0.862, hue)
      r.panel(caption(['PULSE', 'ORBIT', 'RALLY', 'CIRCUIT', 'PLAZA'][i + 2]), 0, 2.196, 0.349, 0.942, 0.206)
      for (let j = 0; j < 27; j++) {
        const col = j % 9,
          row = Math.floor(j / 9)
        r.box(
          0.08 * (col - 4),
          1.87 - 0.064 * row,
          0.226,
          0.057,
          0.042,
          0.018,
          [0x84c6f5, 0xffba58, 0xd5578c][row],
          f.glow
        )
      }
      r.ball(0.122, 1.589, 0.226, 0.029, 0.029, 0.014, milk, f.glow)
      r.box(-0.115, 1.417, 0.226, 0.219, 0.027, 0.016, ivory, f.glow)
      r.cyl(-0.242, 1.349, 0.455, 0.018, 0.16, steel, f.brass)
      r.ball(-0.242, 1.451, 0.455, 0.061, 0.061, 0.061, colors.berry)
      for (let b = 0; b < 3; b++) r.cyl(0.076 + 0.103 * b, 1.299, 0.491, 0.037, 0.055, ivory)
    })
  }
  r.mark(0, -r.depth + 1.92, 3.8, 'Arcade')
}

export function bar(r: Room) {
  const { t, depth: d, width: w } = r
  const screen = t.lounge || t.type === 'arcade' ? undefined : television(r)
  const span = t.side ? Math.min(10.7, d * 1.21) : 2 * w - 1.78
  r.wall(t.side, () => backbar(r, span))
  for (const side of sides) {
    if (t.side === side || (!t.side && t.type === 'pub' && side === -1)) continue
    r.wall(side, () => {
      if (screen) screen(0, 2.345, 0.325, 3.25)
      else clubMural(r)
      for (const s of sides) {
        r.box(s * 2.043, 2.31, 0.22, 0.332, 1.261, 0.262, charcoal)
        for (const y of [1.969, 2.317, 2.663]) r.cyl(s * 2.043, y, 0.369, 0.122, 0.051, steel, f.brass).rotateX(pi / 2)
      }
    })
  }
  if (t.side) {
    if (t.lounge) stage(r)
    else if (t.type === 'arcade') games(r)
    else billiards(r)
  }
  dining(r)
  if (t.type !== 'taproom' || t.side) for (const side of sides) plant(r, (w - 0.83) * side, d - 0.904, 0, 1.521)
}
