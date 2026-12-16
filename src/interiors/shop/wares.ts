import { finish as f } from './light'
import { pi, type Room } from './room'
import { brass, charcoal, colors, ivory, milk, sides, steel } from './theme'

export function plant(r: Room, x: number, z: number, y = 0, height = 1) {
  const tone = r.t.pick([0xb45f39, 0x526966, 0xa47745, 0xdfc99c])
  r.taper(x, y + 0.23 * height, z, 0.258 * height, 0.46 * height, tone, f.polish).rotateX(pi)
  r.cyl(x, y + 0.448 * height, z, 0.275 * height, 0.054 * height, tone)
  r.cyl(x, y + 0.481 * height, z, 0.25 * height, 0.024 * height, 0x30241d)
  for (let i = 0; i < 15; i++) {
    const a = i * 2.399
    const u = Math.sin(a),
      v = Math.cos(a)
    const rise = 0.21 + r.t.random() * 0.43
    const d = height * (0.47 - 0.42 * rise)
    const top = y + height * (0.48 + rise)
    const leaf = r.t.pick([0x386548, 0x678533, 0x335d37, 0x718b45])
    r.rod(x, y + 0.41 * height, z, x + d * u, top, z + d * v, 0.009 * height, 0x455628)
    r.ball(x + d * u, top, z + d * v, 0.081 * height, 0.217 * height, 0.031 * height, leaf)
      .rotateY(a)
      .rotateX(1.66 - rise * 1.82)
  }
  if (!y) r.block(x, z, 0.56 * height, 0.56 * height)
}

export function bottle(r: Room, x: number, y: number, z: number, size = 1) {
  const shade = r.t.pick([0x385939, 0x7e3922, 0x6e3028, 0x444638, 0x815333, 0x8a9563, 0x213639])
  const paper = r.t.pick([ivory, milk, 0xf8cb67, 0x8e3532, 0xd4d4aa])
  r.cyl(x, y + 0.112 * size, z, 0.051 * size, 0.217 * size, shade, f.glass)
  r.taper(x, y + 0.241 * size, z, 0.051 * size, 0.052 * size, shade, f.glass)
  r.cyl(x, y + 0.306 * size, z, 0.022 * size, 0.081 * size, shade, f.glass)
  r.cyl(x, y + 0.353 * size, z, 0.026 * size, 0.028 * size, brass, f.brass)
  r.cyl(x, y + 0.117 * size, z, 0.052 * size, 0.088 * size, paper, f.paper)
  r.cyl(x, y + 0.137 * size, z, 0.053 * size, 0.011 * size, shade)
}

export function drink(r: Room, x: number, y: number, z: number, kind: 'cup' | 'pint' | 'tea' | 'soda') {
  if (kind === 'cup') {
    r.cyl(x, y + 0.014, z, 0.106, 0.022, milk, f.polish)
    r.cyl(x, y + 0.084, z, 0.076, 0.122, ivory, f.polish)
    r.cyl(x, y + 0.147, z, 0.067, 0.008, 0x4f2e1e)
    r.ball(x, y + 0.151, z, 0.034, 0.003, 0.026, 0xe0ba87)
    r.ring(x + 0.075, y + 0.087, z, 0.043, ivory, f.polish)
  } else if (kind === 'pint') {
    r.cyl(x, y + 0.121, z, 0.061, 0.229, 0xe89a31, f.glass)
    r.cyl(x, y + 0.232, z, 0.063, 0.039, 0xfff0c7)
    r.cyl(x, y + 0.014, z, 0.067, 0.022, 0xe9d3a1, f.glass)
  } else {
    const tea = kind === 'tea'
    r.taper(x, y + 0.108, z, 0.071, 0.215, tea ? 0xc1946d : r.t.paint, f.polish).rotateX(pi)
    r.cyl(x, y + 0.216, z, 0.075, 0.017, milk)
    r.cyl(x, y + 0.272, z, 0.01, 0.137, tea ? charcoal : colors.berry).rotateZ(0.16)
    if (tea)
      for (let j = 0; j < 10; j++) {
        const a = j * 2.4
        r.ball(
          x + 0.041 * Math.sin(a),
          y + 0.041 + (j % 2) * 0.027,
          z + 0.041 * Math.cos(a),
          0.014,
          0.014,
          0.014,
          0x282321
        )
      }
  }
}

export function pastry(r: Room, x: number, y: number, z: number, index: number) {
  const { type } = r.t
  if (type === 'gelato') {
    const shade = [0xe78f97, 0x7b4b34, 0xaec279, 0xe9caac][index % 4]
    r.taper(x, y + 0.055, z, 0.112, 0.115, ivory, f.paper).rotateX(pi)
    for (let i = 0; i < 3; i++)
      r.ball(x + 0.054 * Math.cos(i * 2.09), y + 0.14, z + 0.054 * Math.sin(i * 2.09), 0.065, 0.069, 0.065, shade)
    r.rod(x + 0.043, y + 0.125, z, x + 0.116, y + 0.276, z, 0.012, steel, f.brass)
  } else if (/donut|doughnut|bagel/i.test(r.t.shop.name) || index % 4 === 0) {
    const color = [0xc88b45, 0xe895a7, 0x6e3520, 0xe8e1a7][index % 4]
    r.cyl(x, y + 0.027, z, 0.112, 0.054, 0xb66d32)
    r.cyl(x, y + 0.061, z, 0.109, 0.016, color, f.polish)
    r.cyl(x, y + 0.072, z, 0.023, 0.009, 0x49271a)
    for (let i = 0; i < 7; i++)
      r.box(
        x + 0.076 * Math.sin(i * 2.4),
        y + 0.072,
        z + 0.076 * Math.cos(i * 2.4),
        0.023,
        0.006,
        0.008,
        [milk, colors.berry, colors.sky][i % 3]
      ).rotateY(i)
  } else if (index % 3 === 0 || /cookie|biscuits?/i.test(r.t.shop.name)) {
    r.cyl(x, y + 0.021, z, 0.102, 0.042, 0xe2a65d)
    for (let i = 0; i < 7; i++)
      r.cyl(x + 0.067 * Math.sin(i * 2.4), y + 0.043, z + 0.067 * Math.cos(i * 2.4), 0.009, 0.005, 0x4c2c21)
  } else {
    r.ball(x, y + 0.069, z, 0.141, 0.081, 0.084, 0xc87c36)
    for (const s of sides) r.ball(x + s * 0.065, y + 0.078, z, 0.043, 0.076, 0.091, 0xeaab57).rotateY(0.39 * s)
  }
}

export function plate(r: Room, x: number, z: number, y = 0.81) {
  const { type } = r.t
  r.cyl(x, y + 0.013, z, 0.178, 0.024, ivory, f.polish)
  r.cyl(x, y + 0.027, z, 0.161, 0.009, r.t.paint)
  r.cyl(x, y + 0.032, z, 0.147, 0.008, milk, f.polish)
  if (type === 'pizza') {
    r.cyl(x, y + 0.057, z, 0.155, 0.041, 0xc07632)
    r.cyl(x, y + 0.08, z, 0.138, 0.021, 0xf3ad52)
    for (let j = 0; j < 7; j++)
      r.cyl(x + 0.09 * Math.cos(j * 2.4), y + 0.093, z + 0.09 * Math.sin(j * 2.4), 0.024, 0.008, 0xb53521)
  } else if (type === 'diner') {
    for (let j = 0; j < 3; j++) r.cyl(x, y + 0.056 + 0.029 * j, z, 0.114, 0.027, j % 2 ? 0xcf8438 : 0xe6ad56)
    r.cyl(x, y + 0.126, z, 0.078, 0.009, 0xac5426, f.polish)
    r.box(x + 0.017, y + 0.139, z, 0.046, 0.018, 0.037, 0xffdc81)
  } else if (type === 'grill') {
    r.cyl(x, y + 0.066, z, 0.108, 0.056, 0xe5893f)
    r.cyl(x, y + 0.115, z, 0.115, 0.047, 0x632c16)
    r.box(x, y + 0.146, z, 0.185, 0.014, 0.176, 0xffb731).rotateY(0.5)
    r.ball(x, y + 0.183, z, 0.112, 0.056, 0.11, 0xdb8542)
  } else if (type === 'noodles') {
    r.taper(x, y + 0.094, z, 0.157, 0.125, charcoal, f.polish).rotateX(pi)
    r.cyl(x, y + 0.157, z, 0.144, 0.015, 0xaf5423)
    r.ball(x + 0.051, y + 0.177, z + 0.011, 0.059, 0.021, 0.047, ivory)
    r.ball(x + 0.051, y + 0.192, z + 0.011, 0.026, 0.014, 0.025, colors.honey)
    for (const s of sides) r.rod(x - 0.067, y + 0.15, z + 0.02 * s, x - 0.211, y + 0.33, z + 0.03 * s, 0.006, 0xf6bc7c)
  } else {
    for (let j = 0; j < 9; j++) {
      const a = j * 2.4
      const color = [0x5f7c32, 0xa5ae42, 0xc64e28, 0xe6ba67][j % 4]
      r.ball(x + 0.078 * Math.sin(a), y + 0.061 + (j % 2) * 0.021, z + 0.078 * Math.cos(a), 0.043, 0.028, 0.039, color)
    }
  }
  for (const side of sides) r.box(x + 0.203 * side, y + 0.012, z, 0.023, 0.016, 0.236, steel, f.brass)
}

export function register(r: Room, x: number, y: number, z: number) {
  r.box(x, y + 0.026, z, 0.37, 0.052, 0.273, charcoal)
  r.cyl(x, y + 0.141, z, 0.037, 0.238, steel, f.brass)
  r.rounded(x, y + 0.302, z, 0.404, 0.273, 0.055, charcoal).rotateX(-0.221)
  r.box(x, y + 0.308, z + 0.031, 0.37, 0.233, 0.011, 0x235154, f.glow).rotateX(-0.221)
  for (let i = 0; i < 3; i++)
    r.box(x - 0.035, y + 0.347 - i * 0.046, z + 0.03 + i * 0.011, 0.197 - i * 0.025, 0.014, 0.008, milk, f.glow)
  r.box(x + 0.137, y + 0.262, z + 0.046, 0.047, 0.047, 0.011, 0x89cfa1, f.glow)
  r.box(x - 0.282, y + 0.077, z, 0.114, 0.137, 0.171, charcoal)
  r.box(x - 0.282, y + 0.157, z, 0.091, 0.044, 0.013, milk)
}
