import { board, caption } from './art'
import { finish as f } from './light'
import { pi, type Room } from './room'
import { chair, dining } from './seats'
import { brass, charcoal, colors, ivory, milk, sides, steel, type Theme } from './theme'
import { drink, pastry, plant, plate, register } from './wares'

function menu(t: Theme) {
  const style = t.type
  if (style === 'tea') return ['From the tea bar', 'Matcha', 'Milk tea', 'Fresh fruit', 'Cold brew']
  if (style === 'gelato') return ['Scoop shop', 'Vanilla', 'Strawberry', 'Chocolate', 'Seasonal flavors']
  if (style === 'bakery') return ['Freshly baked', 'From the oven', 'Sweet treats', 'Coffee', 'Tea']
  if (style === 'espresso') return ['Coffee bar', 'Espresso', 'Cappuccino', 'Iced latte', 'Cold brew']
  if (style === 'pizza') return ['House pies', 'Margherita', 'Pepperoni', 'Vegetable', 'White pizza']
  if (style === 'noodles') return ['From the kitchen', 'Rice bowls', 'Vegetables', 'Noodles', 'Iced tea']
  if (style === 'cantina') return ['From the grill', 'Tacos', 'Burritos', 'Rice bowls', 'Chips & salsa']
  if (style === 'diner') return ['All day', 'Pancakes', 'Waffles', 'Eggs & toast', 'Coffee']
  if (style === 'grill') return ['At the counter', 'Sandwiches', 'House specials', 'Sides', 'Cold drinks']
  return ['Today’s menu', 'Starters', 'Soup & salad', 'Main dishes', 'Dessert']
}

function espresso(r: Room, u: number, z: number, y: number) {
  r.rounded(u, y + 0.199, z, 1.169, 0.397, 0.549, r.t.paint)
  r.box(u, y + 0.395, z, 1.196, 0.074, 0.58, steel, f.brass)
  r.box(u, y + 0.467, z, 1.173, 0.071, 0.565, charcoal)
  r.box(u, y + 0.263, z + 0.269, 0.981, 0.279, 0.132, steel, f.brass)
  for (let i = -1; i <= 1; i++) {
    const x = u + i * 0.312
    r.cyl(x, y + 0.288, z + 0.352, 0.069, 0.04, ivory).rotateX(pi / 2)
    r.box(x, y + 0.312, z + 0.379, 0.012, 0.046, 0.01, colors.berry).rotateZ(-0.32)
    r.cyl(x, y + 0.143, z + 0.36, 0.045, 0.129, charcoal)
    r.cyl(x, y + 0.156, z + 0.435, 0.017, 0.155, charcoal).rotateX(pi / 2)
    for (let j = 0; j <= 2; j++) {
      r.cyl(x, y + 0.54 + 0.052 * j, z, 0.091, 0.083, ivory, f.polish)
      r.ring(x + 0.091, y + 0.537 + 0.052 * j, z, 0.03, ivory)
    }
  }
  r.cyl(u - 0.706, y + 0.162, z, 0.101, 0.328, charcoal)
  r.taper(u - 0.706, y + 0.451, z, 0.147, 0.244, 0x523025, f.glass).rotateX(pi)
  r.cyl(u - 0.706, y + 0.585, z, 0.152, 0.037, charcoal)
}

function display(r: Room, u: number, z: number, y: number) {
  const { t } = r
  const w = 2.7
  const gelato = t.type === 'gelato',
    tea = t.type === 'tea'
  const rows = gelato ? 1 : 3
  const high = gelato ? 0.406 : 0.986
  r.box(u, y - 0.039, z, w + 0.026, 0.112, 0.806, steel, f.brass)
  for (const side of sides) {
    for (const d of sides) r.box(u + (side * w) / 2, y + high / 2, z + d * 0.366, 0.034, high, 0.034, steel, f.brass)
  }
  r.box(u, y + high, z, w, 0.041, 0.77, steel, f.brass)
  r.box(u, y + high - 0.041, z + 0.34, w, 0.018, 0.026, 0xfff4c2, f.glow)
  for (let j = 0; j < rows; j++) {
    const v = y + j * 0.322
    r.box(u, v, z, w, 0.022, 0.71, cream, f.polish)
    r.box(u, v + 0.019, z + 0.356, w, 0.033, 0.036, brass, f.brass)
    for (let i = 0; i < 8; i++) {
      const x = u + (i - 3.5) * 0.328
      if (tea) drink(r, x, v + 0.018, z, 'tea')
      else if (gelato) {
        const hue = [0xffe3a2, 0xc37461, 0xc69380, 0xa2c081, 0xfac6bf, 0xf9eae7, 0x734126, 0xe6ae50][i]
        r.box(x, v + 0.056, z, 0.312, 0.127, 0.617, steel, f.brass)
        for (let k = -1; k <= 1; k++) r.ball(x, v + 0.135, z + k * 0.151, 0.145, 0.076, 0.123, hue)
      } else {
        for (const side of sides) pastry(r, x, v + 0.017, z + side * 0.148, i + j)
      }
    }
    for (const side of sides) r.box(u + 0.733 * side, v + 0.041, z + 0.377, 0.338, 0.101, 0.009, ivory)
  }
}
const cream = 0xe0d1bc

function hearth(r: Room, u: number) {
  r.frame(u, 0, 0, () => {
    r.box(0, 1.779, 0.354, 2.151, 1.48, 0.663, 0xbc754b, f.brick)
    r.box(0, 1.59, 0.702, 1.641, 0.734, 0.079, 0x21161c)
    r.cyl(0, 1.893, 0.715, 0.817, 0.061, 0x21161c).rotateX(pi / 2)
    for (let i = 0; i < 18; i++) {
      const a = (pi * (i + 0.5)) / 18
      r.box(0.843 * Math.cos(a), 1.893 + 0.843 * Math.sin(a), 0.768, 0.14, 0.181, 0.188, 0xd7834c, f.brick).rotateZ(a)
    }
    for (let i = 0; i < 11; i++) {
      const h = 0.11 + 0.32 * r.t.random()
      r.taper((i - 5) * 0.133, 1.34 + h / 2, 0.808, 0.067, h, i % 2 ? 0xf67928 : 0xffcc67, f.glow)
    }
    r.box(0, 1.267, 0.739, 1.931, 0.129, 0.594, charcoal)
    r.halo(0, 1.434, 0.996, 2.82, 1.52, 0xff8233)
  })
}

function shelves(r: Room, length: number) {
  const { t } = r
  r.box(0, 0.481, 0.453, length, 0.96, 0.64, t.timber, f.timber)
  r.box(0, 0.964, 0.473, length, 0.096, 0.734, cream, f.polish)
  r.box(0, 1.649, 0.076, length, 1.411, 0.151, t.soft ? ivory : t.paint, f.tile)
  const [title, ...choices] = menu(t)
  const side = t.side !== 0
  const y = side ? 2.951 : 1.711
  r.box(0, y, 0.243, side ? 2.51 : 2.016, side ? 1.772 : 1.406, 0.158, t.timber, f.timber)
  r.panel(board(title, choices, t.paint), 0, y, 0.336, side ? 2.37 : 1.913, side ? 1.658 : 1.334)
  if (t.type === 'pizza') hearth(r, -length * 0.302)
  for (const s of sides) {
    const u = s * length * 0.318
    if (s < 0 && t.type === 'pizza') continue
    const span = length * 0.307
    for (let i = 0; i < 2; i++) {
      const level = 1.282 + 0.487 * i
      r.box(u, level, 0.37, span, 0.064, 0.481, t.oak, f.timber)
      r.box(u, level + 0.037, 0.59, span, 0.026, 0.027, 0xffedbb, f.glow)
      const jars = Math.floor(span / 0.297)
      for (let j = 1; j < jars; j++) {
        const x = u - span / 2 + (j * span) / jars
        const col = t.pick([ivory, 0x836044, t.paint, t.fabric, colors.copper])
        const h = t.random() * 0.142 + 0.176
        if (j % 3 === 2) {
          r.cyl(x, level + 0.045 + h / 2, 0.37, 0.108, h, col, f.polish)
          r.cyl(x, level + 0.045 + h, 0.37, 0.113, 0.041, brass, f.brass)
          r.cyl(x, level + 0.041 + h * 0.55, 0.37, 0.11, 0.069, ivory)
        } else {
          r.box(x, level + 0.044 + h / 2, 0.383, 0.222, h, 0.141, col, f.paper)
          r.box(x, level + 0.054 + h * 0.5, 0.458, 0.129, 0.073, 0.013, ivory)
          r.box(x, level + 0.041 + h, 0.375, 0.217, 0.019, 0.063, charcoal)
        }
      }
    }
    if (side) {
      const top = t.cafe ? (s < 0 ? 'BAKED TODAY' : 'COLD DRINKS') : s < 0 ? 'KITCHEN' : 'PICKUP'
      r.panel(caption(top), u, 2.699, 0.164, 2.241, 0.494)
    }
  }
}

function counter(r: Room, length: number) {
  const { t } = r
  r.block(0, 1.293, t.side ? length : 2 * r.width, 2.542)
  r.mark(0, 2.57, 3.516, t.cafe ? (t.type === 'gelato' ? 'Scoop counter' : 'Service counter') : 'Order counter')
  r.box(0, 0.533, 2.06, length, 1.066, 0.939, t.paint, t.cafe ? f.tile : f.timber)
  r.box(0, 0.101, 2.09, length, 0.201, 0.965, t.timber, f.timber)
  r.box(0, 1.047, 2.062, length + 0.091, 0.116, 1.054, t.soft || t.diner ? cream : t.oak, t.diner ? f.polish : f.timber)
  r.box(0, 0.962, 2.533, length, 0.041, 0.027, 0xffda73, f.glow)
  if (!t.cafe)
    for (let u = -length / 2 + 0.1; u <= length / 2; u += 0.165)
      r.box(u, 0.54, 2.534, 0.031, 0.837, 0.026, t.timber, f.timber)
  r.panel(caption(t.shop.name), 0, 0.575, 2.578, 2.414, 0.529)
  register(r, length * 0.273, 1.11, 2.273)
  r.guest(length * 0.23, 1.217, 0.17, undefined, true)
  if (t.cafe) {
    display(r, -length * 0.245, 2.097, 1.119)
    if (t.type !== 'tea' && t.type !== 'gelato') espresso(r, 0.36, 1.991, 1.113)
    else for (let i = -1; i < 2; i++) drink(r, 0.36 + 0.269 * i, 1.11, 2.24, 'tea')
    for (let i = 0; i < 3; i++) {
      const x = length * 0.384 + i * 0.193
      for (let j = 0; j < 4; j++) r.cyl(x, 1.161 + 0.083 * j, 2.18, 0.076, 0.081, j % 2 === 0 ? milk : t.paint)
    }
    r.mark(
      -length * 0.245,
      2.567,
      1.972,
      t.type === 'tea' ? 'Tea bar' : t.type === 'gelato' ? 'Ice cream case' : 'Bakery case'
    )
  } else {
    for (let i = -1; i <= 1; i++) {
      const x = -length * 0.216 + i * 0.743
      r.box(x, 1.14, 2.097, 0.618, 0.044, 0.471, charcoal)
      plate(r, x, 2.097, 1.17)
    }
    for (const s of sides) r.box(-length * 0.216 + s * 1.17, 1.428, 2.369, 0.027, 0.636, 0.03, steel, f.brass)
    r.box(-length * 0.216, 1.75, 2.282, 2.401, 0.066, 0.376, steel, f.brass)
    r.box(-length * 0.216, 1.705, 2.296, 2.316, 0.02, 0.301, 0xffd595, f.glow)
    r.guest(-length * 0.25, 1.242, -0.211, undefined, true)
    for (let i = -1; i <= 1; i++) drink(r, length * 0.104 + i * 0.187, 1.119, 2.291, 'soda')
    if (t.diner || t.type === 'noodles' || t.type === 'pizza') {
      for (let i = 0; i < 3; i++) {
        const x = -length * 0.273 + 0.823 * i
        chair(r, x, 3.012, pi, true)
        r.block(x, 3.012, 0.466, 0.512)
      }
    }
  }
  shelves(r, length - 0.24)
}

function lounge(r: Room) {
  const { t, depth: d } = r
  r.frame(0, -d + 1.019, 0, () => {
    r.block(0, 0, 4.161, 1.121)
    r.box(0, 0.22, 0, 4.172, 0.372, 1.01, t.timber, f.timber)
    r.rounded(0, 0.502, 0, 4.122, 0.22, 1.022, t.fabric, f.knit)
    r.rounded(0, 0.856, -0.398, 4.08, 0.892, 0.249, t.fabric, f.knit)
    for (const side of sides) {
      r.rounded(side * 1.422, 0.875, -0.184, 0.548, 0.512, 0.168, ivory, f.knit).rotateZ(side * 0.265)
      r.rounded(side * 2.022, 0.691, 0, 0.173, 0.51, 0.971, t.fabric, f.knit)
      r.cyl(side * 0.837, 0.215, 1.297, 0.062, 0.426, brass, f.brass)
      r.cyl(side * 0.837, 0.442, 1.297, 0.462, 0.059, t.oak, f.timber)
      drink(r, side * 0.837, 0.476, 1.297, 'cup')
      r.block(side * 0.837, 1.297, 0.922, 0.922)
      plant(r, side * 2.57, -0.157, 0, 1.528)
    }
    r.mark(0, 1.33, 2.91, 'Lounge')
  })
}

function garland(r: Room) {
  for (const z of [-r.depth * 0.443, 0.14, r.depth * 0.519]) {
    for (let j = -10; j <= 10; j++) {
      const x = j * r.width * 0.098
      const y = r.ceiling - 0.94 + 0.481 * (j / 10) ** 2
      r.box(x, y, z, r.width * 0.102, 0.017, 0.017, charcoal).rotateZ(j * 0.014)
      r.taper(
        x,
        y - 0.212,
        z,
        0.194,
        0.377,
        [colors.sky, colors.berry, ivory, colors.jade, colors.copper][(j + 10) % 5],
        f.paper
      ).rotateX(pi)
    }
  }
}

export function food(r: Room) {
  const { t, width: w, depth: d } = r
  const length = t.side ? Math.min(9.46, d * 1.24) : 2 * w - 1.788
  r.wall(t.side, () => counter(r, length))
  dining(r)
  if (t.side) lounge(r)
  for (const s of sides) plant(r, s * (w - 0.91), d - 1.029, 0, 1.38)
  if (t.type === 'cantina') garland(r)
}
