import { paint } from '../shop/print'
import { type Room, pi } from '../shop/room'
import { finish as f } from '../shop/light'
import { black, branded, cream, dark, label, pair, red, steel, surface as m, white } from './palette'
import { type Flavor, Bakery } from './pastries'
import { priceBoard } from './signs'
import { glass } from './light'

// The pink-lit wall rack behind the register has four tilted wire shelves.
// Flavors follow the historic tray tags and buckeyedonuts.com/menu.
const racks: [string, Flavor][][] = [
  [
    ['STIX', 'old'],
    ['RED VELVET', 'velvet'],
    ['BUTTERMILK', 'glazed'],
    ['OLD FASHIONED', 'old'],
    ['APPLE CRISP', 'plain'],
  ],
  [
    ['DEVIL’S FOOD', 'devils'],
    ['CHOCOLATE FROSTED', 'chocolate'],
    ['GERMAN CHOCOLATE', 'german'],
    ['GLAZED', 'glazed'],
  ],
  [
    ['CHOCOLATE CUSTARD', 'custard'],
    ['PEANUT CAKE', 'peanut'],
    ['COCONUT CAKE', 'coconut'],
    ['CRUMB CAKE', 'crumb'],
    ['BLUEBERRY', 'blueberry'],
  ],
  [
    ['CHOCOLATE RAISED', 'chocolate'],
    ['VANILLA CREAM', 'vanilla'],
    ['JELLY FILLED', 'powdered'],
    ['CUSTARD FILLED', 'glazed'],
  ],
]
function rack(r: Room, b: Bakery) {
  r.box(-1.803, 0.816, -1.607, 1.934, 1.638, 0.114, 0xe98783, f.glow)
  for (const side of pair) {
    r.box(-1.803 + side * 0.951, 0.825, -1.334, 0.049, 1.652, 0.555, steel, m.chrome)
    r.box(-1.803 + side * 0.918, 0.901, -1.366, 0.014, 1.398, 0.38, 0xfa8983, f.glow)
  }
  r.box(-1.803, 0.293, -1.26, 1.918, 0.574, 0.611, 0xa1745c, f.brass)
  for (let row = 0; row < 4; row++) {
    const y = 1.376 - 0.208 * row
    r.box(-1.8, y, -1.016, 1.856, 0.051, 0.042, 0xd89c5c, f.timber)
    for (let i = 0; i < 5; i++) r.box(-1.8, y + 0.009 * i - 0.018, -0.991, 1.855, 0.0032, 0.006, 0x74401e)
    r.box(-1.8, y - 0.033, -1.154, 1.81, 0.015, 0.051, 0xffbf9d, f.glow)
    for (const d of pair) r.halo(-1.803 + d * 0.819, y + 0.12, -1.482, 0.414, 0.373, 0xffab8b)
    const choices = racks[row]
    choices.forEach(([name, flavor], bay) => {
      const span = 1.84 / choices.length
      const x = -2.72 + span * (bay + 0.5)
      r.box(x, y, -0.991, 0.272, 0.046, 0.018, 0x741f17)
      r.panel(label(name, '#f9eed4', '#5a1c15', 154, 39), x, y, -0.98, 0.254, 0.035)
      const tilt = 0.145
      r.box(x, y + 0.049, -1.296, span - 0.009, 0.011, 0.53, 0xe68885, m.case).rotateX(tilt)
      for (let j = 0; j < 6; j++) {
        const z = -1.06 - j * 0.081
        r.box(x, y + 0.019 + 0.0119 * j, z, span, 0.005, 0.005, steel, m.chrome)
      }
      for (const side of pair)
        r.box(x + side * (span * 0.5 - 0.007), y + 0.083, -1.303, 0.005, 0.005, 0.51, steel, m.chrome).rotateX(tilt)
      const rows = bay === 2 && row === 1 ? 2 : 3
      for (let i = 0; i < rows; i++) {
        const u = x + span * ((i + 0.5) / rows - 0.5)
        const count = bay === 0 && row === 2 ? 2 : 3 + Math.floor(r.t.random() * 3)
        const stacked = flavor !== 'custard' && flavor !== 'powdered' && flavor !== 'vanilla'
        for (let j = 0; j < count; j++) {
          const z = -1.464 + 0.087 * j
          b.cake(
            u + 0.013 * (r.t.random() - 0.5),
            y + (stacked ? 0.123 : 0.102) - 0.013 * j,
            z,
            flavor,
            0.048 + r.t.random() * 0.007,
            stacked ? 0.97 + r.t.random() * 0.38 : 0.154,
            !stacked
          )
        }
      }
    })
  }
  r.box(-1.801, 1.592, -1.32, 1.839, 0.016, 0.441, 0xffdfa3, f.glow)
  r.panel(branded(142, 62), -1.8, 0.45, -0.951, 0.315, 0.136)
}
function till(r: Room, x: number, y: number, z: number, angle: number) {
  r.frame(x, z, angle, () => {
    r.shadow(0, 0, 0.59, 0.308, y + 0.001)
    r.shadow(0.23, 0.041, 0.182, 0.219, y + 0.001)
    r.rounded(0, y + 0.016, 0, 0.332, 0.03, 0.211, 0xa6a8a4, f.brass)
    r.rod(0, y + 0.022, 0.041, 0, y + 0.162, -0.014, 0.024, cream)
    r.rod(0, y + 0.162, -0.014, 0, y + 0.192, -0.021, 0.024, white)
    const tablet = r.rounded(0, y + 0.206, -0.044, 0.345, 0.221, 0.041, 0xe6dfd7)
    tablet.rotateX(0.708)
    r.rounded(0, y + 0.206, -0.052, 0.337, 0.213, 0.036, 0x272425).rotateX(0.708)
    r.rounded(0, y + 0.192, -0.022, 0.131, 0.086, 0.036, white).rotateX(0.708)
    // Card terminal towards the guest. The larger screen faces the cashier.
    r.rod(0.121, y + 0.02, 0.007, 0.171, y + 0.007, 0.116, 0.003, white)
    r.rod(0.171, y + 0.007, 0.116, 0.221, y + 0.016, 0.073, 0.003, white)
    r.rod(0.048, y + 0.021, -0.093, 0.162, y + 0.013, -0.147, 0.004, black)
    r.box(0.23, y + 0.05, 0.05, 0.109, 0.1, 0.15, cream).rotateX(-0.175)
    r.box(0.23, y + 0.082, 0.104, 0.093, 0.043, 0.052, black).rotateX(-0.85)
    r.panel(label('Buckeye', '#302926', '#fff9ea', 72, 32), 0.23, y + 0.099, 0.124, 0.077, 0.034).rotateX(-0.85)
  })
}
function counter(r: Room, b: Bakery) {
  const width = 3.14,
    center = -2.427,
    x0 = center - width / 2
  const pane = glass(r)
  r.box(center, 0.221, 0.587, width, 0.432, 0.817, 0x555252, f.brass)
  r.box(center, 0.084, 0.595, width - 0.046, 0.168, 0.806, dark)
  r.box(center, 0.758, 0.203, width, 0.562, 0.052, 0x665b57, f.brass)
  for (const side of pair) {
    const x = center + (side * (width - 0.027)) / 2
    r.box(x, 0.771, 0.516, 0.027, 0.623, 0.628, steel, m.chrome)
    pane(x, 0.736, 0.635, 0.607, 0.52, pi / 2)
    r.box(x, 0.749, 0.915, 0.027, 0.659, 0.035, steel, m.chrome).rotateX(-0.285)
  }
  for (const [y, z] of [
    [0.453, 1.007],
    [1.04, 0.838],
    [1.06, 0.187],
  ]) {
    r.box(center, y, z, width, 0.036, 0.051, steel, m.chrome)
  }
  const tile = paint(240, 179, (c) => {
    c.fillStyle = '#8f8881'
    c.fillRect(0, 0, 240, 179)
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 6; j++) {
        c.fillStyle = ['#d8dad5', '#cac9c3', '#b2b6b2', '#989e9e', '#e9e8e4'][(i * 11 + j * 3 + i * j) % 5]
        if (j === 2 || j === 3) c.fillStyle = ['#b71422', '#272223', '#f9f0dd'][(i + j) % 3]
        c.fillRect(i * 30 + 1, j * 30 + 1, 28, 28)
      }
  })
  for (let i = 0; i < 8; i++) r.panel(tile, x0 + ((i + 0.5) * width) / 8, 0.273, 1.003, width / 8 + 0.001, 0.34)
  r.box(center, 0.465, 1.009, width + 0.014, 0.015, 0.027, 0x5f5550, f.polish)
  for (const x of [-3.801, -2.834, -1.973, -1.035]) {
    r.box(x, 1.041, 0.869, 0.078, 0.023, 0.008, 0xb3ada8, m.chrome)
    r.cyl(x, 1.041, 0.874, 0.005, 0.01, 0x494645).rotateX(pi / 2)
  }
  r.box(center, 1.012, 0.837, width, 0.027, 0.033, red, f.polish)
  r.box(center, 1.003, 0.759, width - 0.075, 0.012, 0.06, 0xffedd4, f.glow)
  pane(center, 0.746, 0.928, width - 0.063, 0.591, 0, -0.285)
  pane(center, 1.054, 0.507, width, 0.632, 0, -pi / 2)
  const top: Flavor[] = ['old', 'chocolate', 'vanilla', 'buckeye', 'buckeye', 'roll', 'glazed', 'cruller']
  const lower: Flavor[] = ['maple', 'vanilla', 'chocolate', 'custard', 'german', 'crumb', 'glazed', 'plain']
  for (let row = 0; row < 2; row++) {
    const y = row ? 0.491 : 0.749
    const choices = row ? lower : top
    const span = (width - 0.062) / choices.length
    const depth = row ? 0.721 : 0.638
    r.box(center, y - 0.028, 0.589, width - 0.047, 0.02, depth, steel, f.brass).rotateX(0.1)
    choices.forEach((flavor, bay) => {
      const x = x0 + 0.031 + span * (bay + 0.5)
      r.box(x, y + 0.014, 0.586, span - 0.008, 0.014, depth - 0.01, 0xab8967, m.case).rotateX(0.1)
      r.box(x, y + 0.015, 0.588, span - 0.047, 0.014, depth - 0.04, 0xc3a583, m.case).rotateX(0.1)
      for (const side of pair)
        r.box(x + side * (span - 0.015) * 0.5, y + 0.022, 0.587, 0.009, 0.054, depth - 0.01, steel, f.brass).rotateX(
          0.1
        )
      const front = 0.586 + depth * 0.5
      r.box(x, y - 0.005, front, span - 0.01, 0.032, 0.016, steel, m.chrome)
      if (row && bay < 3) {
        for (let j = 0; j < 4; j++)
          for (const side of pair) {
            const x1 = x + side * 0.091,
              z = 0.342 + j * 0.165,
              level = y + 0.052 - (z - 0.586) * 0.1
            b.bar(x1, level, z, flavor)
          }
      } else
        for (let i = 0; i < 3; i++)
          for (let j = 0; j < 5; j++) {
            if (r.t.random() < 0.099) continue
            const x1 = x + (i - 1) * 0.119 + 0.014 * (r.t.random() - 0.5)
            const z = 0.343 + 0.112 * j + 0.012 * (r.t.random() - 0.5)
            b.cake(
              x1,
              y + 0.047 + 0.1 * (0.586 - z),
              z,
              flavor,
              0.055 + r.t.random() * 0.005,
              0.101,
              false,
              flavor === 'chocolate' || flavor === 'vanilla'
            )
          }
    })
  }
  till(r, -3.339, 1.055, 0.499, 0.13)
  till(r, -1.732, 1.055, 0.469, -0.116)
  r.shadow(-2.603, 0.529, 0.579, 0.439, 1.056)
  r.shadow(-2.208, 0.526, 0.224, 0.21, 1.056)
  r.shadow(-1.177, 0.51, 0.412, 0.33, 1.056)
  r.rounded(-2.603, 1.068, 0.529, 0.426, 0.021, 0.338, steel, m.chrome)
  r.rounded(-2.603, 1.082, 0.529, 0.397, 0.013, 0.319, white)
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 2; j++) b.cake(-2.603 + (i - 1) * 0.119, 1.119, 0.472 + j * 0.114, 'buckeye', 0.056)
  r.cyl(-2.208, 1.144, 0.526, 0.059, 0.175, 0x8d9b71, f.polish)
  r.cyl(-2.208, 1.231, 0.526, 0.062, 0.021, steel, f.brass)
  for (const d of pair) r.cyl(-2.208, 1.146 + d * 0.062, 0.526, 0.0595, 0.012, 0xd1c392)
  for (let i = 0; i < 3; i++)
    r.box(-2.207, 1.204 + i * 0.018, 0.533, 0.071, 0.103, 0.004, 0x8c9a64, f.paper).rotateZ(0.317 * i - 0.29)
  r.panel(label('TIPS', '#aa3323', '#fff9ec', 66, 44), -2.208, 1.148, 0.587, 0.089, 0.046)
  r.box(-1.177, 1.108, 0.51, 0.273, 0.104, 0.248, white)
  r.box(-1.177, 1.259, 0.388, 0.269, 0.236, 0.013, 0xc6a486).rotateX(-0.145)
  r.panel(branded(167, 77), -1.177, 1.119, 0.636, 0.193, 0.066)
  r.panel(branded(228, 92), -1.177, 1.266, 0.403, 0.172, 0.077).rotateX(-0.145)
  for (const d of pair) r.box(-1.177 + d * 0.131, 1.118, 0.505, 0.011, 0.129, 0.249, 0xe8decd)
  for (let i = 0; i < 3; i++)
    b.cake(-1.225 + (i % 2) * 0.105, 1.182, 0.467 + Math.floor(i / 2) * 0.107, 'glazed', 0.052)
}
function alcove(r: Room) {
  for (let i = 0; i < 13; i++) {
    const y = 0.0765 + i * 0.153
    const col = i % 3 === 0 ? red : white
    r.box(-3.448, y, -1.775, 1.407, 0.153, 0.122, col, f.tile)
    r.box(-4.103, y, -0.863, 0.122, 0.153, 1.778, col, f.tile)
  }
  r.box(-3.411, 0.487, -1.384, 1.243, 0.949, 0.642, steel, f.brass)
  r.box(-3.411, 0.992, -1.384, 1.243, 0.058, 0.642, white, f.polish)
  r.box(-3.368, 1.305, -1.672, 0.638, 0.284, 0.038, dark)
  r.box(-3.368, 1.305, -1.649, 0.604, 0.25, 0.028, steel, f.brass)
  r.box(-3.368, 1.305, -1.63, 0.515, 0.206, 0.021, 0x302822)
  for (let i = 0; i < 10; i++) {
    r.box(-3.775, 1.039 + i * 0.036, -1.327, 0.359, 0.031, 0.274, i % 2 ? white : cream)
  }
  r.box(-3.032, 1.069, -1.312, 0.339, 0.092, 0.296, 0xc0a071, f.brass)
  for (let i = 0; i < 5; i++) r.cyl(-3.147 + i * 0.052, 1.147, -1.339, 0.024, 0.136, i % 2 ? red : cream, f.polish)
}

export function showcase(r: Room) {
  const b = new Bakery(r)
  alcove(r)
  priceBoard(r)
  rack(r, b)
  counter(r, b)
  r.guest(-3.002, -0.192, 0.057, undefined, true)
  r.mark(-2.327, 1.42, 1.44, 'Donut case')
  r.block(-2.47, 0.605, 3.24, 0.812)
  b.finish(r.scene)
}
