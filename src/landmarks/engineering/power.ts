import { type Bay } from '../stadium/geometry'
import { type Site, arch, east, west, north, brick, black, concrete, cement, limestone, shade, metal } from './frame'

const fired = 0x965043,
  stucco = 0xcbbaa0

// Two slightly tapered, banded brick chimney shafts. LiDAR found the
// extreme returns at either end of the boiler house, 69 m above grade.
function stack(b: Site, x: number, z: number, bottom: number, top: number) {
  const { frame: f, core, detail } = b
  const radius = (y: number) => 3.16 - (1.06 * (y - bottom)) / (top - bottom)
  b.round(f, x, z, bottom, top, 3.16, 0x9b5142, 2.1, 32, b.s.wall)
  for (let y = bottom + 2; y < top - 0.5; y += 2.28)
    b.round(f, x, z, y, y + 0.095, radius(y) + 0.042, 0x6c3e34, radius(y) + 0.04, 24, detail)
  for (const h of [top - 2.16, top - 0.65, top - 0.18]) {
    b.round(f, x, z, h, h + 0.18, radius(h) + 0.077, 0x573b36, radius(h) + 0.06, 32)
  }
  b.round(f, x, z, top - 0.47, top, 1.79, 0x431e18, 1.79, 32)
  const point = (a: number, r: number, y = top) => f(x + r * Math.sin(a), y, z + r * Math.cos(a))
  for (let i = 0; i < 32; i++) {
    const u = (Math.PI / 16) * i,
      v = u + Math.PI / 16
    core.quad(point(u, 2.15), point(v, 2.15), point(v, 1.79), point(u, 1.79), 0x744d43)
    core.quad(
      point(u, 1.79, top - 0.453),
      point(v, 1.79, top - 0.453),
      f(x, top - 0.453, z),
      f(x, top - 0.453, z),
      0x231c1b
    )
  }
}

function clerestory(b: Site, f: Bay, x: number, w: number) {
  const { s, core, detail } = b
  const y = 15.02,
    h = 11.04,
    r = w / 2
  b.pane(f, x, y - h / 2, 0.065, w, h, 0x2e3e4e)
  arch(b, f, x, y, 0.031, r, 0.61, 0.32, 0x854333, 0x323644)
  for (const t of [-1, 1]) {
    core.box(f, x + t * (r + 0.12), 9.57, 0.085, 0.23, 11.36, 0.22, fired)
    core.box(f, x + t * (r + 0.39), 15.79, 0.084, 0.78, 0.58, 0.3, limestone)
    core.box(f, x + t * (r + 0.42), 4.01, 0.1, 0.82, 0.47, 0.39, limestone)
  }
  core.box(f, x, 15.7, 0.131, 0.45, 0.59, 0.26, limestone)
  core.box(f, x, 8.5, 0.123, w, 0.27, 0.3, 0x665654)
  core.box(f, x, 13.52, 0.149, w, 0.21, 0.32, 0x615958)
  for (let j = 1; j < 6; j++) {
    const u = x + w * (j / 6 - 0.5)
    detail.panel(f, u, 9.79, 0.171, j % 2 ? 0.054 : 0.112, h + 0.48, metal)
  }
  for (let k = 1; k <= 12; k++) detail.panel(f, x, 4.05 + 0.91 * k, 0.169, w, 0.062, metal)
  b.sash(f, x, 1.44, 0, Math.min(w * 0.52, 2.11), 1.57, metal, 0x31343c, 4)
  s.marble.box(f, x, 3.82, 0.074, w + 0.25, 0.28, 0.4, stucco)
}

// Each rooftop bank has a separate steel frame, louvred intake panels,
// service rail and the large radial blades visible from the air.
function cooler(b: Site, x: number, z: number, y: number, w: number, h: number) {
  const { frame: f, core, detail } = b
  core.box(f, x, y + h / 2, z, w, h, w, 0x555c60)
  core.box(f, x, y + h, z, w + 0.24, 0.24, w + 0.24, 0xa6a69d)
  for (const d of [-1, 1]) {
    for (const k of [-1, 0, 1]) core.box(f, x + (d * w) / 2, y + h / 2, z + (k * w) / 2, 0.13, h + 0.87, 0.16, cement)
    for (let j = 0; j < 8; j++)
      detail.box(f, x + (d * w) / 2, y + (h * (j + 0.5)) / 8, z, 0.085, 0.054, w - 0.04, black)
    detail.box(f, x + (d * w) / 2, y + h + 0.57, z, 0.056, 0.058, w, cement)
  }
  const radius = w * 0.44,
    top = y + h + 0.196
  const point = (i: number, r: number) => f(x + radius * r * Math.sin(i), top, z + radius * r * Math.cos(i))
  b.round(f, x, z, top - 0.17, top + 0.19, radius, 0xb4b5ac, radius, 18, detail)
  for (let i = 0; i < 18; i++) {
    const a = (Math.PI * i) / 9,
      c = a + Math.PI / 9
    detail.quad(point(a, 1), point(c, 1), point(c, 0.22), point(a, 0.22), i % 2 === 0 ? 0x32383d : 0x9a9e9e)
  }
  detail.box(f, x, top + 0.015, z, w * 0.176, 0.22, w * 0.176, 0x656b6c)
}

function vessel(b: Site, x: number, y: number, z: number, len: number, r: number) {
  const { frame: f, detail } = b
  const end = (x: number, a: number, rad: number) => f(x, y + Math.sin(a) * rad, z + Math.cos(a) * rad)
  const left = x - len / 2,
    right = x + len / 2
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      c = a + Math.PI / 6
    detail.quad(end(left, a, r), end(right, a, r), end(right, c, r), end(left, c, r), 0xd8d7ce)
    for (const side of [-1, 1]) {
      const u = x + (side * len) / 2,
        v = u + side * 0.36
      detail.quad(end(u, a, r), end(u, c, r), end(v, c, r * 0.7), end(v, a, r * 0.7), 0xbabbb8)
      detail.quad(end(v, a, r * 0.7), end(v, c, r * 0.7), f(v, y, z), f(v, y, z), 0xc9cbc6)
    }
  }
  for (const side of [-1, 1]) detail.box(f, x + side * len * 0.34, y * 0.41, z, 0.73, y * 0.85, r * 1.64, cement)
}

export function mccracken(b: Site) {
  const { core, s, detail, points: p, frame } = b
  const plan = [p[13], p[14], ...p.slice(23, 43), b.coord(-6.04, 12.42), ...p.slice(10, 13)]
  b.tier(plan, -0.91, 18.48, fired, 0x747579)
  for (const [i, n] of [
    [28, 6],
    [30, 1],
    [32, 6],
    [13, 2],
    [23, 3],
    [37, 2],
    [39, 2],
    [41, 2],
    [12, 6],
  ]) {
    const { f, width: w } = b.walls[i]
    s.marble.box(f, 0, 1.39, 0.011, w, 4.56, 0.084, stucco)
    for (const [y, h, d] of [
      [3.61, 0.21, 0.4],
      [16.19, 0.39, 0.43],
      [16.84, 0.21, 0.36],
      [18.38, 0.24, 0.35],
    ]) {
      core.box(f, 0, y, 0.053, w + 0.25, h, d, limestone)
    }
    const spacing = i === 30 ? 5.91 : (w - 1.18) / n
    for (let j = 0; j < n; j++) clerestory(b, f, spacing * (j - (n - 1) / 2), Math.min(4.54, spacing * 0.746))
    if (i === 30) {
      for (const side of [-1, 1]) b.sash(f, side * 5.78, 13.29, 0.023, 0.81, 2.13, metal, 0x303a41, 1)
      b.lintel(f, 'M C C R A C K E N    P O W E R    P L A N T', 0, 17.53, 0.055, 10.45, 0.323, limestone, true)
    }
    for (let j = 0; j < Math.round(w / 1.11); j++)
      detail.panel(f, w / 2 - 0.59 - j * 1.11, 16.59, 0.057, 0.26, 0.31, limestone)
  }
  const back = b.at(-6.07, 33.14, west)
  s.marble.box(back, 0, 1.22, 0.019, 41.31, 4.91, 0.238, stucco)
  for (const y of [3.65, 16.08, 16.68, 18.21]) core.box(back, 0, y, 0.155, 41.45, 0.26, 0.43, limestone)
  for (let j = 0; j < 6; j++) {
    const x = (j - 2.5) * 6.71
    clerestory(b, back, x, 4.49)
    s.marble.panel(back, x, 9.39, 0.192, 4.32, 10.92, 0xaea597)
    for (const y of [7.92, 12.13]) detail.panel(back, x, y, 0.208, 4.36, 0.072, 0x8c887d)
  }
  for (const i of [26, 34]) {
    const { f, width } = b.walls[i]
    s.marble.box(f, 0, 1.44, 0.032, width, 4.56, 0.15, stucco)
    b.door(f, 0, 0.09, 0.116, 2, shade)
    core.box(f, 0, 2.87, 0.91, 4.3, 0.18, 1.94, 0x516860)
    for (const y of [6.3, 9.7, 13.16]) b.sash(f, 0, y, 0, 1.15, 1.98, metal)
  }
  b.block(14.73, -30.19, 13.67, 23.47, 18.41, 21.96, 0x7e7d7a, 0x686767, s.roof)
  b.block(12.48, -46.42, 4.57, 8.21, -0.55, 18.35, fired)
  stack(b, 12.72, -49.97, -0.34, 68.92)
  stack(b, 12.38, 49.17, 18.17, 68.41)
  for (const [x, z, n, w, h] of [
    [0.74, -35.53, 5, 3.94, 5.93],
    [9.46, -13.97, 6, 4.86, 7.09],
    [0.74, 15.36, 7, 4.13, 6.17],
  ]) {
    for (let j = 0; j < n; j++) cooler(b, x, z + j * (w + 0.42), 18.34, w, h)
  }
  for (const x of [12.32, 17.07]) {
    for (const z of [26.43, 31.53, 36.63, 41.73]) {
      core.box(frame, x, 22.66, z, 4.47, 6.71, 4.76, 0x434849)
      for (const sign of [-1, 1]) {
        detail.box(frame, x + 2.07 * sign, 22.92, z, 0.23, 7.24, 0.22, cement)
        detail.box(frame, x, 26.34, z + 2.17 * sign, 4.56, 0.13, 0.14, cement)
      }
    }
  }
  for (const x of [4.34, 13.37, 16.21, 22.04]) {
    core.box(frame, x, 19.59, 6.23, 0.49, 0.59, 68.6, 0xb3b4aa)
    for (let i = 0; i < 12; i++) detail.box(frame, x, 19.14, -27.6 + i * 6.06, 0.79, 1.27, 0.29, cement)
  }
  b.block(-25.84, -21.28, 20.08, 34.56, -0.72, 13.57, 0xa25a4a, 0x73777c)
  b.block(-18.32, -37.02, 9.09, 12.22, -0.73, 25.34, 0xc1bcb3, 0xa4a29e, s.roof)
  for (const k of [-1, 1])
    b.curtain(b.at(-25.81 + k * 10.069, -21.42, east * k), 0, 7.53, 0.062, 32.41, 6.87, 20, 4, 0x526a72)
  b.curtain(b.at(-18.3, -43.18, north), 0, 19.8, 0.063, 5.56, 8.93, 4, 4)
  b.curtain(b.at(-22.89, -37, west), 0, 19.42, 0.069, 7.42, 9.74, 6, 5, 0x4f6469, cement)
  // The open west service court is screened from the street by masonry.
  b.pave(frame, -21.63, 24.19, 28.44, 57.19, 0x817d78)
  for (let j = 0; j < 12; j++) {
    const z = -1.66 + j * 4.42
    if (j === 7) continue
    vessel(b, -29.81, 3.26, z, 10.74, 1.88)
    vessel(b, -20.01, 3.16, z, 6.61, 1.64)
  }
  b.block(-10.66, 37.09, 8.52, 18.61, -0.32, 6.25, 0xa75d46)
  const fence = (f: Bay, w: number) => {
    s.wall.box(f, 0, 0.17, 0, w, 1.41, 0.29, brick)
    for (let j = 0; j < w; j += 0.38) detail.panel(f, j - w / 2, 1.86, 0, 0.061, 2.06, metal)
    for (const y of [1.12, 2.86]) core.box(f, 0, y, 0, w, 0.088, 0.07, metal)
  }
  fence(b.at(-35.74, 24.44, west), 57.22)
  fence(b.at(-20.78, 53.05), 29.87)
}

export function central(b: Site) {
  const { s, core } = b
  b.shell(10.84, 0x995746, 0x686767)
  for (const [i, n] of [
    [0, 5],
    [6, 3],
    [8, 8],
  ]) {
    const { f, width } = b.walls[i]
    s.marble.box(f, 0, 1.47, 0.003, width, 4.31, 0.086, 0xb7aa94)
    core.box(f, 0, 3.49, 0.074, width, 0.22, 0.35, cement)
    for (let j = 0; j < n; j++) {
      const x = width * ((j + 0.5) / n - 0.5)
      if (i === 0 && j === 3) {
        b.entry(f, x, 'CENTRAL SERVICE', 0.06, 0.12)
        b.curtain(f, x, 6.75, 0.084, 1.68, 5.79, 3, 8, 0x6e827c, cement)
        continue
      }
      b.sash(f, x, 1.67, 0.084, 1.79, 1.76, concrete)
      b.curtain(f, x, 6.23, 0.068, 2.37, 4.32, 3, 5, 0x46545b, metal)
      s.wall.box(f, x + (width / n) * 0.5, 6.76, 0.093, 0.58, 6.48, 0.29, brick)
    }
  }
  for (const i of [2, 3, 4]) {
    const { f, width } = b.walls[i]
    s.marble.box(f, 0, 1.47, 0.046, width, 4.31, 0.16, stucco)
    b.sash(f, 0, 1.85, 0.146, width * 0.73, 1.8, concrete)
    b.sash(f, 0, 5.26, 0.044, width * 0.75, 2.79, metal)
    core.box(f, 0, 6.97, 0.088, width + 0.07, 0.24, 0.41, 0x46645e)
  }
  b.block(-4.04, -21.37, 2.38, 2.27, 10.71, 16.36, brick)
  b.hedge(b.frame, 4.12, 15.96, 4.04)
}

export function maintenance(b: Site) {
  const { s, core, detail } = b
  b.shell(10.58, 0x99a8a3, 0x606365, [], s.roof)
  for (const [i, n] of [
    [0, 11],
    [2, 11],
    [1, 4],
    [3, 4],
  ]) {
    const { f, width: w } = b.walls[i],
      dx = w / n
    s.marble.box(f, 0, 1.33, 0.008, w, 4.15, 0.12, concrete)
    core.box(f, 0, 3.66, 0.32, w + 0.22, 0.52, 0.76, cement)
    core.box(f, 0, 7.27, 0.32, w, 0.74, 0.76, 0x73a19c)
    core.box(f, 0, 10.63, 0.32, w + 0.16, 0.83, 0.76, concrete)
    for (let j = 0; j < n; j++) {
      const x = dx * (j + 0.5 - n * 0.5)
      for (const y of [5.3, 8.88]) b.curtain(f, x, y, 0.673, dx - 0.18, 2.63, 5, 3, 0x628484, 0x9ca8a3)
      core.box(f, x - dx / 2, 7.09, 0.38, 0.21, 7.65, 0.91, concrete)
      if (i === 0 || i === 2) {
        if (j !== 2) {
          core.box(f, x, 1.51, 0.076, 4.61, 3.19, 0.13, 0xc1c0b9)
          for (let k = 0; k < 6; k++) detail.panel(f, x, 0.3 + k * 0.49, 0.154, 4.56, 0.027, cement)
          for (let k = -1; k <= 1; k++) detail.panel(f, x + k * 1.08, 1.91, 0.171, 0.75, 0.32, black)
        } else b.entry(f, x, 'MAINTENANCE', 0.02, 0.11)
      }
    }
  }
}

export function generator(b: Site) {
  b.shell(8.01, 0xa45c49, 0xd1cdc0)
  for (const i of [0, 1, 2, 3]) {
    const { f, width: w } = b.walls[i]
    b.core.box(f, 0, 7.16, 0.044, w, 0.23, 0.22, limestone)
    for (let j = 0; j < Math.round(w / 4.45); j++) {
      const x = w * ((j + 0.5) / Math.round(w / 4.45) - 0.5)
      b.core.panel(f, x, 4.47, 0.065, 2.53, 3.31, metal)
      for (let k = 0; k < 16; k++) b.detail.panel(f, x, 3 + k * 0.198, 0.093, 2.53, 0.067, cement)
    }
  }
}

export function smith(b: Site) {
  const { s, core, detail } = b
  b.block(-7.81, 0, 33.36, 17.32, -1.17, 13.84, 0x9b5242, 0xbbbab2)
  b.block(14.58, 0, 11.54, 17.37, -1.15, 9.16, 0x965043, 0xa6a49b)
  for (const f of [b.at(-7.79, -8.71, north), b.at(-7.79, 8.71)]) {
    s.marble.box(f, 0, 1.32, 0.07, 33.37, 4.64, 0.35, 0xb8ad97)
    core.box(f, 0, 12.61, 0.051, 33.44, 0.39, 0.35, limestone)
    for (let i = 0; i < 8; i++) {
      const x = 4.06 * (i - 3.5)
      s.wall.box(f, x - 1.91, 8.21, 0.076, 0.34, 9.25, 0.31, brick)
      core.panel(f, x, 8.31, 0.041, 2.74, 6.27, 0x4c504e)
      for (let k = 0; k < 17; k++) detail.panel(f, x, 5.31 + k * 0.367, 0.062, 2.69, 0.17, cement)
    }
  }
  b.block(23.64, 0, 6.44, 16.81, -1.27, 4.65, 0x959590, 0x828686, s.roof)
  b.plant(14.7, 0, 9.03, 7.36, 7.85, 2.21)
}
