import { type Site, brick, concrete, limestone, cement, metal, shade, east, west } from './frame'
import { local } from '../fisher/studio'
import { type Bay } from '../stadium/geometry'

function sculpture(b: Site, f: Bay, x: number, z: number, w: number, h: number, yaw: number, tone: number) {
  const g = local(f, x, z, yaw)
  // A tilted bronze ring, with a slight twist in the cross section.
  const point = (a: number, c: number) => {
    const r = 0.24 + 0.105 * Math.sin(a * 2)
    return g(
      w * 0.5 * Math.sin(a) + Math.sin(a) * r * Math.cos(c),
      h * 0.5 + 0.26 + 0.5 * h * Math.cos(a) + Math.cos(a) * r * Math.cos(c),
      r * Math.sin(c) + 0.38 * Math.cos(a)
    )
  }
  for (let i = 0; i < 26; i++)
    for (let j = 0; j < 6; j++) {
      const u = (i * Math.PI) / 13,
        v = u + Math.PI / 13,
        c = (j * Math.PI) / 3,
        d = c + Math.PI / 3
      b.detail.quad(point(u, c), point(v, c), point(v, d), point(u, d), tone)
    }
  b.detail.box(g, 0, 0.128, 0, 0.89, 0.312, 0.76, 0x474541)
}

export function enarson(b: Site) {
  const { s, core, detail } = b
  b.shell(4.85, 0x935341, 0x525154)
  b.block(-0.64, 2.13, 38.93, 40.15, 4.76, 13.71, 0x964d3d, 0x9a9b96)
  b.block(-1.17, 3.33, 19.16, 23.52, 13.62, 19.38, 0x52514e, 0x93958f, s.roof)
  for (const x of [-9.4, 7.1])
    for (const z of [-6.75, 13.59]) {
      b.plant(x, z, 19.5, 1.38, 1.41, 0.36)
    }
  for (let i = 0; i < 5; i++) {
    for (const z of [-6.13, 12.86]) b.plant(-7.57 + i * 3.27, z, 19.44, 1.43, 1.16, 0.23)
  }
  for (const [x, dir] of [
    [18.87, east],
    [-20.14, west],
  ]) {
    const f = b.at(x, 2.08, dir)
    for (let i = 0; i < 8; i++) {
      const u = (i - 3.5) * 4.87
      b.curtain(f, u, 8.37, 0.046, 2.96, 6.84, 3, 4, 0x3e4651, 0x756e66)
      s.wall.box(f, u - 2.46, 9.04, 0.02, 0.51, 8.87, 0.23, 0x8c4a3c)
    }
    detail.panel(f, 0, 12.66, 0.034, 39.77, 0.26, shade)
    core.box(f, 0, 13.74, 0.055, 40.28, 0.175, 0.4, cement)
    for (const u of [-15.54, 15.56]) s.wall.box(f, u, 13.79, 0.09, 3.88, 0.59, 0.43, 0x98503e)
  }
  for (const [i, n] of [
    [10, 2],
    [14, 2],
    [2, 3],
    [18, 2],
    [5, 6],
  ]) {
    const { f, width: w } = b.walls[i]
    for (let j = 0; j < n; j++) {
      const x = w * ((j + 0.5) / n - 0.5)
      b.curtain(f, x, 2.56, 0.069, Math.min(3.17, w / n - 0.48), 3.11, 3, 2, 0x3a4246, 0x77746e)
    }
  }
  for (const [i, dir] of [
    [12, 1],
    [22, -1],
  ]) {
    const f = b.walls[i].f
    b.curtain(f, 0, 2.35, 0.095, 10.29, 4.28, 9, 2, 0x314047, 0x727374)
    for (const u of [-3.14, 0, 3.14]) b.door(f, u, 0.11, 0.22, 2, limestone)
    for (const u of [-5.73, -4.66, -1.56, 1.56, 4.66, 5.73]) {
      s.wall.box(f, u, 1.96, 0.536, 0.86, 5.06, 1.14, 0x9c5640)
      s.marble.box(f, u, 4.05, 0.54, 0.92, 0.82, 1.21, 0xb7a286)
      detail.box(f, u, 4.46, 0.54, 0.96, 0.096, 1.26, shade)
    }
    s.wall.box(f, 0, 4.92, 0.39, 12.94, 1.01, 1.58, 0xa55d4a)
    core.box(f, 0, 5.42, 0.39, 13.14, 0.11, 1.68, 0x868075)
    b.lintel(f, 'Enarson Classroom Building', 0, 4.92, 1.21, 6.89, 0.49)
    for (const u of [-3, 0, 3]) s.lamps.box(f, u, 4.389, 0.611, 0.672, 0.06, 0.52)
    b.pave(f, 0, 2.18, 13.4, 5.54)
    if (dir === 1) {
      b.hedge(f, 10.34, 1.31, 4.83)
      b.hedge(f, -10.34, 1.31, 4.83)
      sculpture(b, f, -7.24, 8.82, 1.86, 2.65, 0.57, 0x577165)
      sculpture(b, f, -2.89, 12.88, 1.52, 2.14, -0.4, 0xb39045)
    }
  }
  for (const f of [b.at(-0.643, 22.44), b.at(-0.643, -17.98, Math.PI)]) {
    for (let j = 0; j < 7; j++) b.curtain(f, (j - 3) * 5.25, 8.48, 0.092, 3.08, 7.21, 3, 4, 0x3e464f)
  }
}

// Journalism presents a one-storey recessed lobby on Neil. The lower
// western bay leaves the east lecture room's higher roof visible behind it.
export function journalism(b: Site) {
  const { s, core, detail, points: p } = b
  b.shell(12.12, 0xb76646, 0x9b9b96, [12])
  const upper = [b.coord(-6.5, -11.6), p[5], p[6], p[7], p[8], b.coord(-6.49, 14.57)]
  b.tier(upper, 12.04, 16.62, 0xae5b44, 0x979592)
  const f = b.edge(12).f
  s.wall.panel(f, 0, 7.86, 0, 41.8, 8.58, 0xb86b4a)
  s.wall.box(f, 0, 1.63, -2.12, 41.7, 4.28, 0.45, 0x98543e)
  core.box(f, 0, 3.62, -0.873, 42.1, 0.54, 2.83, limestone)
  core.box(f, 0, 11.91, 0.059, 42.12, 0.639, 0.41, limestone)
  for (const i of [-1, 1]) s.wall.box(f, 20.52 * i, 1.54, -0.91, 0.62, 4.21, 2.32, brick)
  for (let j = 0; j < 7; j++) {
    const u = (j - 3) * 6.37
    b.curtain(f, u, 7.77, 0.064, 2.27, 7.67, 2, 5, 0x424852, cement)
    core.box(f, u, 7.81, 0.203, 0.47, 7.74, 0.49, limestone)
    for (const i of [-1, 1]) detail.panel(f, u + i * 1.18, 7.75, 0.144, 0.126, 7.69, concrete)
    if (j !== 1) b.curtain(f, u, 2.22, -1.852, 5.57, 1.81, 4, 1, 0x344149, metal)
    if (j % 2 === 1) core.box(f, u - 2.85, 1.28, -0.58, 0.59, 4.39, 0.68, limestone)
  }
  b.pave(f, 0, -0.65, 40.8, 3.29)
  b.hedge(f, 4.42, 1.93, 24.85)
  b.entry(f, -12.71, 'JOURNALISM BUILDING', 0.064, -1.86, 3)
  for (const i of [3, 4, 6, 9, 11]) {
    const { f: g, width: w } = b.walls[i]
    const n = Math.round(w / 5.54)
    b.windows(b.walls[i], [2.14, 5.88, 9.66], n, 2.45, 2.13, cement)
    core.box(g, 0, 3.62, 0.073, w, 0.49, 0.31, limestone)
    core.box(g, 0, 11.92, 0.058, w, 0.52, 0.26, limestone)
    if (i === 6) b.windows(b.walls[i], [14.11], n, 2.49, 2.27, concrete)
  }
  b.plant(10.17, -11.37, 16.54, 5.31, 3.23, 2.84)
  b.plant(11.44, 8.48, 16.55, 3.14, 2.28, 1.03)
  for (const x of [-19.39, -10.93])
    for (const z of [-17.56, -5.71, 6.81, 18.74]) {
      b.plant(x, z, 12.04, 1.17, 1.25, 0.597)
    }
}

export function independence(b: Site) {
  const { s, core, detail, points: p } = b
  b.shell(3.53, 0x9a523d, 0x616062)
  const wall = [...p.slice(1, 33)]
  b.tier(wall, 3.45, 5.69, 0x9c523e, 0x535355)
  // Twelve staggered wall returns around the fan-shaped upper room.
  const fan: [number, number][] = [
    [-11.47, -9.71],
    [-8.93, -11.6],
    [-7.92, -10.62],
    [-5.6, -12.93],
    [-4.72, -12.07],
    [-2.65, -14.06],
    [-1.72, -13.4],
    [0.46, -15.32],
    [1.36, -14.4],
    [3.76, -16.39],
    [5.58, -15.06],
    [8.19, -15.06],
    [8.19, -13.88],
    [12.36, -13.88],
    [14.04, -7.32],
    [18.79, -7.32],
    [18.79, 7.21],
    [14.04, 7.21],
    [12.83, 13.68],
    [8.18, 13.68],
    [8.18, 15.6],
    [5.02, 15.6],
    [3.03, 16.57],
    [1, 14.67],
    [-0.37, 15.61],
    [-2.58, 13.28],
    [-3.42, 14.11],
    [-5.09, 12.38],
    [-6.21, 13.07],
    [-8.39, 11.18],
    [-9.29, 11.73],
    [-11.48, 9.87],
  ]
  b.tier(
    fan.map(([x, z]) => b.coord(x, z)),
    5.6,
    8.27,
    0x585354,
    0x606163,
    s.roof
  )
  b.block(-14.83, 0.47, 7.71, 20.41, 3.36, 6.13, 0xa25740, 0x656465)
  const west = b.walls[34].f
  for (const x of [-6.24, -3.34, 3.34, 6.24]) {
    b.core.box(west, x, 2.08, 0.058, 2.16, 1.65, 0.22, metal)
    for (let j = 0; j < 12; j++) detail.panel(west, x, 1.42 + 0.12 * j, 0.177, 2.04, 0.047, cement)
  }
  b.door(west, 0, 0.06, 0.076, 2, metal)
  core.box(west, 0, 2.92, 0.49, 3.27, 0.15, 1.22, 0x45413e)
  const { f } = b.walls[16]
  b.curtain(f, 0.06, 2.44, 0.075, 13.61, 4.11, 10, 2, 0x293740, metal)
  for (const x of [-7.16, 7.16]) core.box(f, x, 2.35, 0.169, 0.62, 4.84, 0.53, concrete)
  core.box(f, 0, 4.69, 0.22, 14.88, 0.47, 0.67, concrete)
  for (const [i, k] of [
    [15, -1],
    [17, 1],
  ]) {
    const g = b.walls[i].f
    b.entry(g, 0, '', 0.11, 0.07, 3)
    core.box(g, 0, 3.37, 1.34, 7.68, 0.91, 3.13, 0x43413f)
    for (let j = 0; j < 33; j++) detail.panel(g, (j - 16) * 0.227, 3.42, 2.92, 0.058, 0.796, 0x675a53)
    b.lintel(f, '1923', k * 9.25, 3.84, 0.041, 1.15, 0.374)
  }
  b.lintel(f, 'I N D E P E N D E N C E   H A L L', 0, 5.19, 0.057, 7.72, 0.276)
  b.plant(-20.74, 5.39, 3.46, 3.28, 4.91, 1.61)
  b.plant(-20.89, -3.29, 3.46, 3.17, 5.02, 1.61)
}
