import { Hall, gold, brass, copper, cream, iron, tar, steel, wood, pi, tau, type P } from './hall'
import { balcony, bend, deck, edge, first, last, lobbyStair, stairEnd, stairStart, upper } from './layout'
import { lettering, marquee, poster, rosette } from './art'

const span = 11.56
const wall = 0x392a34
function tracery(h: Hall, x: number, y: number, z: number, r: number) {
  h.fruit(gold, x, y, z, r * 0.29, r * 0.29, 0.09)
  for (let i = 0; i < 8; i++) {
    const t = (tau * i) / 8
    h.fruit(
      i % 2 ? gold : brass,
      x + Math.cos(t) * r * 0.59,
      y + Math.sin(t) * r * 0.59,
      z,
      r * 0.36,
      r * 0.16,
      0.081,
      t,
    )
  }
}

export function arch(h: Hall, x: number, y: number, z: number, w: number, ht: number, rich = false) {
  const point = (a: number, r: number, d: number): P => [
    x + (w + r) * Math.cos(a),
    y + (ht + r) * Math.sin(a),
    z + d,
  ]
  const rings = [
    [0, 0.05, iron],
    [0.036, 0.14, gold],
    [0.071, 0.18, brass],
    [0.11, 0.175, copper],
    [0.24, 0.135, gold],
    [0.28, 0.19, brass],
    [0.32, 0.08, iron],
    [0.42, 0.03, gold],
  ]
  const count = rich ? 68 : 34
  for (let k = 1; k < rings.length; k++) {
    const [a, b, c] = rings[k - 1],
      [u, v] = rings[k]
    h.strip(c, count, (i, j) => point((i * pi) / count, j ? u : a, j ? v : b))
  }
  for (let i = 0; i < (rich ? 50 : 14); i++) {
    const a = ((i + 0.5) * pi) / (rich ? 50 : 14)
    const [u, v, w] = point(a, 0.174, 0.17)
    h.fruit(brass, u, v, w, rich ? 0.097 : 0.072, 0.054, 0.066, a - pi / 2)
  }
  tracery(h, x, y + ht + 0.12, z + 0.24, rich ? 0.48 : 0.2)
}

function walls(h: Hall) {
  const ad = lettering('NORTH HIGH', 'C O L U M B U S   /   O H I O', '#c288fb')
  const club = lettering('NEWPORT', 'M U S I C     H A L L', '#e68c43')
  const live = lettering('NIGHT SIGNAL', 'L I V E   •   1 7 2 2', '#79ceda')
  for (const side of [-1, 1]) {
    h.place(span * side, 0, 0, (-side * pi) / 2, () => {
      h.box(wall, side * 15.35, 6.05, -0.15, 31.9, 12.16, 0.29)
      for (const [y, d, c] of [
        [0.73, 0.24, wood],
        [1.28, 0.17, gold],
        [3.88, 0.39, iron],
        [7.86, 0.17, brass],
        [8.81, 0.39, gold],
        [9.11, 0.47, iron],
        [11.52, 0.24, brass],
        [11.8, 0.64, gold],
      ]) {
        h.box(c, 15.35 * side, y, d / 2, 31.5, 0.14, d)
      }
      for (let j = 0; j < 6; j++) {
        const x = (3 + j * 4.8) * side
        // Rounded inset and fluted pilasters on the original dark ballroom walls.
        h.box(tar, x, 5.42, 0.08, 3.44, 2.4, 0.14)
        for (let k = 0; k < 24; k++) {
          const p = (n: number): P => [
            x + 1.72 * Math.cos((n * pi) / 24),
            6.62 + 1.73 * Math.sin((n * pi) / 24),
            0.15,
          ]
          h.face(iron, [x, 6.62, 0.15], p(k), p(k + 1))
        }
        arch(h, x, 6.62, 0.21, 1.7, 1.67)
        const u = x - 2.4 * side
        h.box(wood, u, 6.55, 0.26, 0.58, 4.63, 0.31)
        for (let i = -2; i <= 2; i++) h.box(i % 2 ? brass : gold, u + i * 0.093, 6.43, 0.46, 0.064, 3.62, 0.058)
        for (const [y, w, c] of [
          [4.54, 0.84, iron],
          [4.88, 0.69, brass],
          [8.31, 0.74, brass],
          [8.55, 0.91, gold],
          [8.72, 1.08, brass],
        ]) {
          h.box(c, u, y, 0.3, w, 0.14, 0.52)
        }
        tracery(h, u, 8.54, 0.6, 0.35)
        h.box(iron, x, 10.2, 0.083, 4.53, 1.34, 0.071)
        h.box(wall, x, 10.2, 0.144, 4.16, 1.09, 0.083)
        tracery(h, x, 10.2, 0.19, 0.38)
        for (const y of [2.94, 7.58]) {
          h.box(gold, x, y, 0.22, 0.31, 0.58, 0.24)
          h.box(0xffca76, x, y, 0.38, 0.18, 0.39, 0.11, h.lit)
          h.glow(0xff9c47, x, y, 0.47, 2.63, 0.93)
        }
        if (j < 4) {
          h.box(wood, x, 1.54, 0.22, 4.13, 1.6, 0.24)
          h.box(iron, x, 1.49, 0.35, 3.77, 1.21, 0.04)
        }
      }
    })
    // Contrasting hand cap on the side boxes and bright aisle practicals.
    h.box(tar, side * 9.82, 5.14, 6.74, 0.15, 1.44, 11.4)
    h.box(copper, side * 9.82, 5.88, 6.74, 0.22, 0.073, 11.42)
    for (let i = 0; i < 66; i++) h.box(iron, side * 9.73, 5.17, 1.15 + i * 0.17, 0.04, 1.4, 0.017)
    for (const z of [3, 7.8, 12.04]) {
      h.lamp(0xe6edff, 9.66 * side, 4.72, z, 0.073, 2.5)
      h.glow(0xb9dfff, 9.46 * side, 4.73, z, 2.3, 0.75)
    }
    for (const [i, z] of [2.71, 6.13, 9.5].entries()) {
      h.sign([club, ad, live][i], side * (edge - 0.12), 4.05, z, 3.23, 0.76, (-side * pi) / 2)
    }
  }
}
function ceiling(h: Hall) {
  h.box(0x423342, 0, 12.17, 12.21, 23.45, 0.29, 38.31)
  const cx = 8.51,
    n = 112
  h.sign(rosette(), 0, 11.985, cx, 13.42, 13.42, 0, pi / 2)
  function ring(r: number, y: number, d: number, c: number) {
    const point = (i: number, rad: number, h: number): P => [
      Math.sin((i * tau) / n) * rad,
      h,
      cx + Math.cos((i * tau) / n) * rad,
    ]
    h.strip(c, n, (i, j) => point(i, r + j * d, y))
    for (const a of [r, r + d]) h.strip(gold, n, (i, j) => point(i, a, y + j * (12.04 - y)))
  }
  for (const [r, y, d, c] of [
    [0.38, 11.75, 0.39, brass],
    [1.37, 11.78, 0.1, gold],
    [1.56, 11.85, 0.19, iron],
    [3.1, 11.82, 0.14, gold],
    [3.54, 11.85, 0.12, brass],
    [5.56, 11.85, 0.09, gold],
    [5.92, 11.77, 0.27, iron],
    [6.44, 11.78, 0.19, gold],
    [6.68, 11.87, 0.153, brass],
  ])
    ring(r, y, d, c)
  for (let i = 0; i < 36; i++) {
    const t = (tau * i) / 36
    const p = (r: number): P => [r * Math.cos(t), 11.91, cx + r * Math.sin(t)]
    h.beam(wood, p(3.65), p(5.55), 0.041)
    if (i % 2 === 0) h.lamp(0xffcd72, ...p(6.3), 0.061, 0.91)
  }
  for (const side of [-1, 1]) {
    for (const z of [3.5, 13.45, 23, 28]) {
      const x = side * 8.36
      for (const [y, r, c] of [
        [11.9, 1.64, iron],
        [11.75, 1.38, gold],
        [11.69, 1.22, tar],
        [11.63, 0.75, gold],
        [11.59, 0.67, iron],
      ]) {
        h.cylinder(c, x, y, z, r, 0.12)
      }
    }
  }
  for (const z of [16.45, 22.36, 28.27]) {
    h.box(wall, 0, 11.67, z, 23.2, 0.66, 0.86)
    h.box(gold, 0, 11.33, z, 23.2, 0.085, 0.58)
    h.box(iron, 0, 11.27, z, 23.2, 0.11, 0.37)
    for (let i = -4; i <= 4; i += 2) h.lamp(0xffaa64, i * 2.28, 11.13, z, 0.094, 2.7)
  }
}

function deckSlab(h: Hall) {
  // The open horseshoe is built as a continuous slab with a baluster rail.
  const n = 46
  for (const side of [-1, 1]) {
    const x = side * (edge + span) * 0.5
    h.box(iron, x, balcony - 0.28, (bend + 0.5) * 0.5, span - edge, 0.56, bend - 0.5)
    h.box(iron, x, balcony - 0.28, bend + edge * 0.5, span - edge, 0.56, edge)
    h.box(wood, side * edge, balcony - 0.43, (bend + 0.5) / 2, 0.13, 1.09, bend - 0.5)
    h.box(gold, side * edge, balcony + 0.105, (bend + 0.5) / 2, 0.14, 0.045, bend - 0.5)
    h.rail([edge * side, balcony + 0.14, 0.5], [edge * side, balcony + 0.14, bend], 0.79)
    h.rail([edge * side, balcony, 0.5], [9.82 * side, balcony, 0.5], 1.12)
    for (const z of [3, 7.8, 11.34, 17.54]) {
      const u = side * 6.89
      h.cylinder(iron, u, 2.36, z, 0.17, 3.72)
      for (const [y, r] of [
        [0.77, 0.28],
        [0.95, 0.22],
        [3.53, 0.29],
        [3.72, 0.38],
      ])
        h.cylinder(gold, u, y, z, r, 0.14)
      h.plan.block(u, z, 0.34, 0.34)
    }
  }
  h.box(iron, 0, balcony - 0.28, (bend + edge + 31.16) * 0.5, 2 * span, 0.56, 31.16 - bend - edge)
  const p = (i: number, y: number, r = edge): P => [
    r * Math.cos((pi * i) / n),
    y,
    bend + r * Math.sin((pi * i) / n),
  ]
  for (let i = 0; i < n; i++) {
    const a = p(i, balcony),
      b = p(i + 1, balcony)
    for (const y of [balcony, balcony - 0.56]) {
      h.face(iron, p(i, y), p(i + 1, y), [b[0], y, bend + edge], [a[0], y, bend + edge])
    }
    h.face(wood, p(i, 3.48), p(i + 1, 3.48), p(i + 1, 4.55), p(i, 4.55))
    h.beam(gold, p(i, 4.55), p(i + 1, 4.55), 0.04)
    h.beam(brass, p(i, 3.51), p(i + 1, 3.51), 0.028)
    h.rail(p(i, 4.55), p(i + 1, 4.55), 0.79)
  }
  for (let i = 0; i < 16; i++) {
    const z = first + 0.36 * i,
      y = upper(z + 0.18)
    h.box(iron, 0, (balcony + y) * 0.5, z + 0.18, 15.12, y - balcony, 0.36)
    h.box(wood, 0, y - 0.07, z + 0.02, 15.14, 0.14, 0.053)
    h.box(i % 4 === 0 ? gold : steel, 0, y + 0.002, z + 0.024, 15.14, 0.012, 0.045)
    for (const side of [-1, 1]) h.box(0xffb963, side * 6.82, y - 0.046, z - 0.011, 0.147, 0.029, 0.024, h.lit)
  }
  h.box(iron, 0, (balcony + upper(last)) / 2, last + 0.32, 15.1, upper(last) - balcony, 0.64)
  for (const side of [-1, 1]) {
    h.rail([side * 7.55, balcony, first], [side * 7.55, upper(last), last], 1.03, true)
    h.rail([side * 7.55, upper(last), last], [side * 7.55, upper(last), last + 0.64])
  }
  h.rail([-7.55, upper(last), last + 0.64], [7.55, upper(last), last + 0.64])
  h.box(tar, 0, (balcony + upper(last)) / 2, last + 0.65, 15.1, upper(last) - balcony, 0.063)
}
function table(h: Hall, x: number, z: number, y: number) {
  h.plan.block(x, z, 0.86, 0.86, y === balcony)
  h.cylinder(iron, x, y + 0.033, z, 0.26, 0.066)
  h.cylinder(steel, x, y + 0.52, z, 0.046, 1.04)
  h.cylinder(copper, x, y + 1.06, z, 0.42, 0.083)
  h.cylinder(tar, x, y + 1.1, z, 0.417, 0.015)
  h.cylinder(cream, x - 0.125, y + 1.185, z, 0.057, 0.16)
  h.cylinder(0xb73227, x + 0.13, y + 1.19, z + 0.11, 0.046, 0.17)
  h.cylinder(steel, x + 0.13, y + 1.284, z + 0.11, 0.04, 0.013)
}

// Six standing boxes surround the horseshoe in the GA / boxes layout.
// Low ribbed partitions have an opening onto the outer circulation aisle.
function boxSeats(h: Hall, side: number) {
  const woodPanel = (x: number, z: number, w: number, d: number) => {
    h.plan.block(x, z, w, d, true, 0.16)
    h.box(tar, x, balcony + 0.42, z, w, 0.84, d)
    h.box(copper, x, balcony + 0.868, z, w + 0.03, 0.065, d + 0.03)
    const n = Math.floor(Math.max(w, d) / 0.128)
    for (let i = 1; i < n; i++)
      h.box(iron, x + (i / n - 0.5) * w, balcony + 0.42, z + (i / n - 0.5) * d, 0.027, 0.813, 0.027)
  }
  for (const [i, z] of [4.45, 11.09, 18.81].entries()) {
    const x = side * (i === 2 ? 2.72 : 7.55)
    table(h, x, z, balcony)
    const number = (side < 0 ? [5, 1, 2] : [6, 4, 3])[i]
    const board = lettering('B O X    ' + number, '', '#e9b67b')
    if (i < 2) {
      for (const a of [-1, 1]) woodPanel(x - 0.057 * side, z + a * 0.81, 1.44, 0.082)
      woodPanel(x + 0.67 * side, z + 0.47, 0.079, 0.705)
      h.sign(board, x + 0.726 * side, balcony + 0.616, z + 0.47, 0.56, 0.139, (side * pi) / 2)
    } else {
      for (const a of [-1, 1]) woodPanel(x + a * 0.87, z + 0.05, 0.089, 1.59)
      woodPanel(x + 0.51 * side, z + 0.85, 0.768, 0.088)
      h.sign(board, x + 0.51 * side, balcony + 0.585, z + 0.904, 0.63, 0.157)
    }
  }
}

function concessions(h: Hall) {
  const drink = lettering('REFRESHMENTS', 'WATER   /   SODA   /   COLD BREW', '#3fc9fc')
  const merch = lettering('MERCH', 'POSTERS   /   VINYL   /   TEES', '#ff6f73')
  const art = [poster(0), poster(1), poster(2), poster(3)]
  for (const side of [-1, 1]) {
    const center = 22.53
    h.place(10.22 * side, deck, center, (-side * pi) / 2, () => {
      h.box(tar, 0, 1, -0.51, 7.92, 2.1, 0.64)
      h.box(wood, 0, 0.54, 1.37, 8.02, 1.08, 0.66)
      h.box(iron, 0, 1.13, 1.37, 8.24, 0.12, 0.94)
      h.box(side > 0 ? 0x46e8ff : 0xff3a7c, 0, 0.99, 1.713, 7.86, 0.035, 0.02, h.lit)
      for (let i = -5; i <= 5; i++) {
        h.box(tar, i * 0.73, 0.48, 1.7, 0.031, 0.94, 0.039)
        if (i % 3 === 0) {
          h.box(tar, i * 0.73, 1.36, 1.36, 0.35, 0.347, 0.058, h.matte, 0, 0.16)
          h.box(steel, i * 0.73, 1.215, 1.4, 0.44, 0.051, 0.23)
        }
      }
      h.sign(side > 0 ? drink : merch, 0, 2.65, -0.19, 3.16, 0.68)
      if (side < 0) {
        for (let j = -3; j <= 3; j++) {
          h.sign(art[(j + 3) & 3], j * 1.01, 1.63, -0.15, 0.81, 1.12)
          h.box(iron, j, 1.246, 1.57, 0.48, 0.107, 0.32)
        }
      } else {
        for (let j = 0; j < 3; j++) {
          const y = 1.11 + j * 0.395
          h.box(gold, 0, y, -0.04, 7.91, 0.069, 0.34)
          h.box(0xa7eaff, 0, y - 0.024, 0.137, 7.81, 0.018, 0.017, h.lit)
          for (let i = -21; i <= 21; i++) {
            const color = [0xd86136, 0x749c6a, 0x348cb3, 0xa13942, 0xe3dcc7][(i + j + 21) % 5]
            h.cylinder(color, i * 0.18, y + 0.147, -0.012, 0.054, 0.22)
            h.cylinder(color, i * 0.18, y + 0.282, -0.012, 0.025, 0.077)
            h.cylinder(cream, i * 0.18, y + 0.161, -0.012, 0.057, 0.075)
          }
        }
      }
      for (let i = -3; i <= 3; i += 2) h.lamp(0xffb881, i, 2.98, 1.2, 0.13, 2.25)
    })
    h.plan.block(10.18 * side, center, 3.74, 8.21)
    for (const z of [19.92, 23.35, 25.92]) table(h, side * 6.3, z, deck)
    boxSeats(h, side)
    for (const z of [3.93, 5.14, 9.95, 11.46]) if (side === -1) table(h, side * 7.9, z, deck)
  }
  // FoH desk, meters, LED channels, faders and twin monitors.
  const meters = lettering('FOH   •   01', 'STAGE   L    R    /    MAIN', '#94d9f4')
  h.box(tar, 0, 1.12, 16.04, 3.24, 0.96, 1.39)
  h.box(iron, 0, 1.68, 16.04, 3.51, 0.18, 1.44, h.matte, 0, 0.12)
  h.plan.block(0, 16.04, 3.5, 1.6)
  for (let i = -19; i <= 19; i++) {
    h.box(steel, i * 0.084, 1.748, 16.45, 0.03, 0.03, 0.148)
    h.box(cream, i * 0.084, 1.763, 16.45 + 0.059 * Math.sin(i * 72), 0.053, 0.036, 0.033)
    for (let j = 0; j < 3; j++)
      h.box(
        [0x70f1e8, 0xfe667c, 0xffd266][j],
        i * 0.084,
        1.8 + j * 0.013,
        16.1 - j * 0.09,
        0.053,
        0.029,
        0.053,
        h.lit,
      )
  }
  for (const d of [-1, 1]) {
    h.box(tar, 0.71 * d, 2.05, 15.63, 0.98, 0.48, 0.103)
    h.sign(meters, 0.71 * d, 2.07, 15.69, 0.877, 0.201)
  }
}

function lobby(h: Hall) {
  const entry = lettering('BALCONY', 'U P S T A I R S', '#ffbe68')
  const name = marquee(),
    floor = lettering('MAIN FLOOR', 'G E N E R A L    A D M I S S I O N')
  h.box(wall, 0, 9.53, 31.12, 23.22, 5.54, 0.18)
  for (const side of [-1, 1]) {
    h.box(iron, side * 7.63, 3.34, 31.12, 8.11, 7.12, 0.21)
    h.sign(side > 0 ? entry : floor, side * 4.89, 2.92, 30.96, 2.41, 0.57, pi)
    h.sign(side > 0 ? floor : entry, side * 4.89, 6.3, 30.96, 2.41, 0.57, pi)
    h.box(cream, side * 4.19, 3.77, 36.69, 0.11, 7.54, 11.28)
    for (let j = 0; j < 6; j++) {
      const z = 31.32 + j * 1.88
      h.box(tar, side * 4.115, 3.57, z, 0.064, 7.05, 0.081)
      if (j < 5) h.sign(poster(j), side * 4.056, 2.35, z + 0.93, 0.84, 1.19, (-side * pi) / 2)
    }
    for (const y of [0.77, 1.37, 4.22, 6.86]) h.box(tar, side * 4.11, y, 36.66, 0.067, 0.153, 11.42)
    h.box(wood, side * 1.8, 1.94, 42.19, 3.02, 2.57, 0.18)
    h.box(iron, side * 1.8, 1.96, 42.07, 2.79, 2.3, 0.12)
    for (let j = 0; j < 3; j++) h.box(steel, side * (0.43 + j * 1.39), 2.0, 41.99, 0.085, 2.34, 0.083)
    for (const a of [1.54, 2.06]) h.box(brass, side * a, 1.64, 41.92, 0.054, 0.44, 0.084)
  }
  const way = lettering('←    BALCONY    →', 'F R O N T    R A I L', '#f6ac37')
  const down = lettering('MAIN FLOOR', 'S T A I R S     ↓', '#f6ac37')
  for (const d of [-1, 1]) {
    h.sign(way, d * 2.19, 6.02, last + 0.71, 3.23, 0.77)
    h.sign(down, d * 8.47, 6.1, 30.97, 2.8, 0.67, pi)
    for (let i = 0; i < 3; i++) {
      const x = d * (0.54 + i * 2.05)
      h.lamp(0xffd59c, x, 6.78, last + 0.89, 0.068, 1.88)
    }
  }
  h.box(tar, 0, 3.61, 31.11, 0.44, 6.56, 0.32)
  for (const [x, y] of [
    [1.95, 2.25],
    [-1.85, 5.75],
  ])
    h.box(iron, x, y, 31.12, 3.58, 3.76, 0.18)
  h.box(tar, 0, 4.07, 31.1, 7.4, 0.69, 0.37)
  h.sign(name, 0, 8.46, 30.97, 6.43, 2, pi)
  h.sign(down, 1.86, 7.02, 30.79, 2.93, 0.65, pi)
  h.sign(name, -2.13, 3.67, 31.79, 2.97, 0.75)
  h.box(tar, -2.11, 3.63, 31.71, 3.58, 0.877, 0.12)
  h.box(cream, -2.1, 5.82, 31.84, 4.24, 3.51, 1.39)
  h.box(cream, 1.99, balcony - 0.19, 31.81, 4.23, 0.38, 1.4)
  h.box(cream, 0, 0.55, 36.72, 8.26, 0.18, 11.26)
  h.box(cream, 0, 7.54, 36.72, 8.46, 0.2, 11.34)
  h.box(cream, 0, 5.44, 42.29, 8.45, 4.29, 0.17)
  h.sign(entry, 2.12, 5.93, 42.13, 3, 0.71, pi)
  h.sign(floor, -2.12, 5.93, 42.13, 3, 0.71, pi)
  for (let i = 0; i < 22; i++) {
    const d = (stairEnd - stairStart) / 22
    const z = stairStart + (i + 0.5) * d,
      y = lobbyStair(z)
    h.box(cream, 2.15, (y + deck) * 0.5, z, 3.96, y - deck, d)
    h.box(wood, 2.16, y, z + 0.46 * d, 3.93, 0.023, 0.035)
    h.box(tar, 2.16, y + 0.005, z, 3.29, 0.013, 0.193)
  }
  h.sign(floor, -2.23, 2.83, 42.09, 2.38, 0.49, pi)
  h.box(cream, 0.19, 1.065, 35.81, 0.2, 0.86, 7.67)
  h.face(cream, [0.093, deck, 32.18], [0.093, deck, 39.61], [0.093, 1.34, 39.61], [0.093, 5.17, 32.18])
  h.beam(wood, [0.19, 5.24, 32.22], [0.19, 1.5, 39.59], 0.107)
  for (let j = 0; j <= 16; j++) {
    const z = 32.35 + j * 0.45
    h.cylinder(cream, 0.19, lobbyStair(z) + 0.37, z, 0.068, 0.83)
  }
  for (const z of [33.22, 36.45, 39.45]) {
    h.cylinder(wood, 0, 7.07, z, 0.03, 0.95)
    h.cylinder(brass, 0, 6.63, z, 0.45, 0.19)
    h.lamp(0xffe0a5, 0, 6.47, z, 0.21, 2.71)
  }
  h.box(iron, 0, 7.24, 31.03, 8.3, 0.7, 0.41)
}

function pit(h: Hall) {
  h.box(0x614535, 0, -0.21, 15.5, 23.2, 0.42, 31.25)
  for (const side of [-1, 1]) {
    h.box(iron, side * 9.04, deck / 2, 7.05, 5.04, deck, 14.46)
    for (const z of [0, 1]) {
      const x = side * 5.37
      const a = z ? 8.45 : 1.45,
        b = z ? 13.14 : 6.49
      h.rail([x, 0.04, a], [x, 0.04, b], 1, true)
    }
    for (let i = 0; i < 4; i++) {
      const y = ((i + 0.5) * deck) / 4
      h.box(iron, side * (5.36 + 0.29 * (i + 0.5)), y / 2, 6.47, 0.29, y, 13.3)
      h.box(steel, side * (5.37 + 0.29 * i), y, 6.47, 0.035, 0.018, 13.3)
    }
  }
  for (let i = 0; i < 4; i++) {
    const y = ((i + 0.5) * deck) / 4
    h.box(iron, 0, y * 0.5, 13.12 + 0.29 * (i + 0.5), 10.72, y, 0.29)
    h.box(steel, 0, y, 13.12 + 0.29 * i, 10.74, 0.013, 0.033)
    for (const s of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        const ht = ((Math.max(i, j) + 0.5) * deck) / 4
        h.box(iron, s * (5.36 + 0.29 * (j + 0.5)), ht / 2, 13.12 + 0.29 * (i + 0.5), 0.29, ht, 0.29)
      }
    }
  }
  h.box(0x36303a, 0, deck * 0.5, 22.68, 23.16, deck, 16.8)
}

export function galleries(h: Hall) {
  pit(h)
  walls(h)
  ceiling(h)
  deckSlab(h)
  lobby(h)
  concessions(h)
}
