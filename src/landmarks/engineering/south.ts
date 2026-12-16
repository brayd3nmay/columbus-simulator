import { type Bay } from '../stadium/geometry'
import { type Site, black, cement, east, metal, north, west } from './frame'

const aluminum = 0xbbc3c5,
  cast = 0xc9c3b5,
  pale = 0xc5c7c4

// Each recessed bay in the 1970s concrete screen shades one band of
// glass. Keep the fins solid in the oblique view along 12th Avenue.
function sunshade(b: Site, f: Bay, w: number, n: number) {
  const { core, detail } = b
  const step = w / n
  b.curtain(f, 0, 5.77, 0.078, w, 4.27, n, 2, 0x2b4550, aluminum)
  b.curtain(f, 0, 11.63, 0.078, w, 6.93, n, 6, 0x3c5261, aluminum)
  core.box(f, 0, 3.32, 0.286, w + 0.18, 0.42, 0.77, cement)
  core.box(f, 0, 8.04, 0.306, w + 0.18, 0.38, 0.83, cast)
  core.box(f, 0, 15.32, 0.34, w + 0.18, 0.64, 0.89, cast)
  for (let j = 0; j <= n; j++) {
    const x = w * (j / n - 0.5)
    core.box(f, x, 11.66, 0.502, 0.173, 7.1, 0.89, cast)
    core.box(f, x, 5.7, 0.413, 0.17, 4.69, 0.73, cast)
    if (j < n) {
      b.sash(f, x + 0.5 * step, 1.89, 0.004, step * 0.56, 1.44, cement, 0x303e4c, 1)
      detail.panel(f, x + 0.5 * step, 3.039, 0.138, step - 0.08, 0.192, 0x34393b)
    }
  }
  for (let j = 1; j < 6; j++) {
    const y = 8.12 + 1.157 * j
    core.box(f, 0, y, 0.51, w, 0.17, 0.95, 0xbcb9b2)
    detail.panel(f, 0, y + 0.055, 0.989, w, 0.065, 0xd8d5c9)
  }
  for (const t of [-1, 1]) core.box(f, (t * w) / 2, 9.41, 0.416, 0.38, 12.37, 0.894, cast)
}

export function cunz(b: Site) {
  const { s, core, detail } = b
  b.block(-0.78, 0.1, 37.88, 38.37, -0.581, 15.49, 0x54596a, 0xbcbdb6, s.roof)
  b.block(-0.91, 1.37, 25.81, 25.03, 15.4, 19.99, 0xbfc2c0, 0xb6b9b9, s.roof)
  b.block(-0.63, 9.74, 4.57, 5.87, 15.43, 20.34, 0xbdc1c6, 0xaaaead, s.roof)
  b.plant(-1.04, -8.76, 19.93, 8.73, 2.43, 1.49)
  for (const d of [-1, 1]) sunshade(b, b.at(-0.78 + 18.96 * d, 0.09, east * d), 38.04, 26)
  for (const [z, dir] of [
    [19.31, 0],
    [-19.14, north],
  ]) {
    sunshade(b, b.at(-13.18, z, dir), 12.61, 9)
    sunshade(b, b.at(9.76, z, dir), 16.84, 12)
    const t = b.at(-4.56, z + Math.cos(dir) * 6.44, dir)
    b.curtain(t, 0, 9.59, 0.05, 4.12, 19.16, 3, 10, 0x467284, aluminum)
    for (const k of [-1, 1]) {
      core.box(t, k * 2.15, 9.61, -3.1, 0.176, 19.46, 6.69, aluminum)
      const side = b.at(-4.56 + 2.27 * k, z + Math.cos(dir) * 3.23, k * east)
      b.curtain(side, 0, 9.55, 0.04, 6.38, 19.1, 4, 10, 0x486c7f, aluminum)
    }
    core.box(t, 0, 19.23, -3.1, 4.47, 0.34, 6.67, aluminum)
    b.curtain(b.at(-0.52, z, dir), 0, 10.41, 0.118, 4.03, 13.96, 3, 8, 0x406274, aluminum)
  }
  const front = b.at(8.47, 19.34)
  b.curtain(front, 0, 2.05, 0.117, 19.89, 2.51, 13, 2, 0x41505e, aluminum)
  b.door(front, -8.48, 0.68, 0.236, 3)
  b.stair(front, 0, -0.16, 21.94, 0.67, 2.76)
  b.pave(front, -7.62, 6.26, 5.18, 6.94)
  b.pave(front, 0.6, 4.58, 22.98, 1.95)
  for (let j = 0; j < 7; j++) core.box(front, -11.07 + j * 3.69, 2.24, 2.82, 0.105, 3.24, 0.117, 0x707675)
  core.box(b.frame, 8.47, 3.94, 20.89, 22.44, 0.37, 3.15, aluminum)
  for (let j = 0; j < 17; j++) detail.box(b.frame, -2.41 + j * 1.37, 3.681, 20.87, 0.087, 0.17, 3.21, 0x676966)
  b.lintel(b.at(1.61, 22.51), 'CUNZ HALL', 0, 3.91, 0.061, 3.04, 0.27, metal)
}

function fins(b: Site, f: Bay, w: number, levels: number) {
  const { s, core, detail } = b
  const n = Math.round(w / 1.73),
    dx = w / n
  const height = levels * 4
  s.marble.box(f, 0, height / 2, -0.086, w, height, 0.198, 0xc7bb9f)
  for (let j = 0; j < levels; j++) {
    const y = 4 * (j + 0.5)
    core.box(f, 0, y + 1.82, 0.19, w, 0.38, 0.81, 0xb4aa95)
    core.box(f, 0, y - 1.68, 0.14, w, 0.66, 0.69, 0xbfb59f)
    for (let i = 0; i < n; i++) {
      const x = w * ((i + 0.5) / n - 0.5)
      b.pane(f, x, y + 0.25, 0.058, dx - 0.29, 2.94, 0x525964)
      core.box(f, x - dx / 2, y + 0.178, 0.236, 0.28, 3.19, 0.754, cast)
      detail.panel(f, x, y + 0.991, 0.077, dx - 0.29, 0.122, aluminum)
      detail.panel(f, x, y + 0.219, 0.081, 0.066, 2.94, aluminum)
    }
  }
}

export function wilce(b: Site) {
  const { s, core, detail } = b
  b.block(1.56, 1.69, 34.98, 31.71, -0.49, 15.97, 0xb8ae98, 0xa7a8a6, s.marble)
  b.block(3.69, -21.17, 27.07, 15.76, -0.53, 12.39, 0xbeb7a8, 0xaaaba8, s.marble)
  b.block(-13.17, -21.4, 6.24, 15.09, -0.49, 8.01, 0xbbaf92, 0xb5b6ae, s.marble)
  b.plant(4.31, -8.52, 15.94, 3.72, 3.79, 1.21)
  fins(b, b.at(19.1, 1.69, east), 31.69, 4)
  fins(b, b.at(-15.97, 1.69, west), 31.69, 4)
  fins(b, b.at(1.56, 17.59), 34.94, 4)
  fins(b, b.at(3.69, -29.11, north), 27.03, 3)
  fins(b, b.at(17.3, -21.44, east), 13.8, 3)
  // New glass vestibule and a floating wedge of zinc over the south path.
  const f = b.walls[5].f
  b.curtain(f, 0, 1.76, -0.32, 38.66, 3.53, 25, 2, 0x3c535d, aluminum)
  core.box(f, 0, 3.55, -5.34, 39.6, 0.26, 10.84, pale)
  b.curtain(b.walls[6].f, 0, 1.78, 0.042, 29.93, 3.44, 21, 2, 0x496778, metal)
  b.door(f, 1.34, 0.05, -0.212, 3)
  b.pave(f, 1.34, 3.96, 6.48, 9.15)
  const edge = f(-19.42, 3.4, 0.23),
    tip = f(7.02, 6.91, 0.23),
    last = f(9.1, 3.41, 0.23)
  s.marble.quad(edge, last, tip, f(-18.37, 4.04, 0.23), 0x9e9993)
  s.roof.quad(f(9.1, 3.41, 0.22), f(9.1, 3.41, -8.41), f(7.02, 6.91, -8.41), tip, 0x70695c)
  core.quad(f(-18.37, 4.04, 0.23), tip, f(7.02, 6.91, -8.41), f(-18.37, 4.04, -8.41), 0x969696)
  const g = b.at(19.92, 15.07, east)
  b.curtain(g, 3.92, 3.69, 0.044, 17.38, 7.32, 12, 2, 0x356178, metal)
  core.box(g, 4.01, 7.51, -0.48, 17.65, 0.37, 1.27, metal)
  b.curtain(f, 14.88, 5.64, 0.073, 9.55, 3.61, 6, 1, 0x466679, metal)
  core.box(f, 14.96, 7.58, -3.21, 9.61, 0.36, 6.72, metal)
  s.roof.box(g, -6.79, 3.58, -0.22, 5.72, 8.12, 0.68, 0x514d44)
  for (let j = 0; j < 46; j++)
    detail.box(g, -9.6 + j * 0.123, 3.66, 0.141, 0.044, 7.94, 0.109, j % 2 ? 0x6f6b62 : 0x585447)
  b.lintel(g, 'JOHN W. WILCE', -7.27, 3.41, 0.222, 3.21, 0.327)
  b.lintel(g, 'STUDENT HEALTH CENTER', -6.73, 2.97, 0.222, 4.31, 0.335)
  core.box(g, -9.52, 3.56, -3.85, 0.44, 7.99, 7.69, metal)
  core.box(g, -6.77, 7.61, -3.77, 5.68, 0.38, 7.44, metal)
}

function grid(b: Site, f: Bay, w: number) {
  b.curtain(f, 0, 6.49, 0.067, w - 0.25, 12.61, Math.max(2, Math.round(w / 1.69)), 6, 0x507887, aluminum)
  for (const y of [0.32, 4.22, 12.78]) b.core.box(f, 0, y, 0.119, w, 0.4, 0.46, aluminum)
}

export function psychology(b: Site) {
  const { s, core, detail, points: p } = b
  // The Lazenby connection is an upper-level passage. Keep the footpath
  // under it clear rather than extruding its footprint down to grade.
  const poly = [...p.slice(0, 4), b.coord(16.01, -9.02), ...p.slice(10)]
  b.tier(poly, -0.72, 13.09, 0xc2c3c1, 0xb0afac, s.roof)
  b.block(-15.82, -5.51, 14.66, 58.48, 13.01, 18.27, 0xb0afa9, 0xc0bfba, s.roof)
  b.block(-12.36, 28.85, 9.53, 18.53, 13.01, 18.56, 0xb4b4b1, 0xbdbdb6, s.roof)
  b.block(-0.66, -2.09, 15.65, 10.37, 13.01, 15.94, 0xbfbebe, 0xb6b6ae, s.roof)
  for (const z of [-21.62, -9.37, 3.98, 15.92]) core.box(b.frame, -8.36, 16.13, z, 1.37, 2.76, 8.47, 0x646360)
  for (const i of [0, 16, 18]) {
    const { f, width: w } = b.walls[i]
    for (const y of [1.98, 6.06, 10.16])
      b.curtain(f, 0, y, 0.065, w - 2.03, y < 3 ? 3.47 : 1.64, Math.round(w / 1.5), 1, 0x436776, aluminum)
    for (const y of [4.13, 8.11, 12.21]) {
      for (const v of [-0.78, 0, 0.78]) detail.panel(f, 0, y + v, 0.059, w, 0.035, 0x787c7b)
    }
    const n = Math.round(w / 6.02)
    for (let j = 0; j <= n; j++) core.box(f, w * (j / n - 0.5), 1.76, 0.195, 0.41, 4.51, 0.53, pale)
  }
  for (const i of [1, 2, 12, 13, 17, 19]) {
    const { f, width: w } = b.walls[i]
    grid(b, f, w)
    if (i === 17 || i === 19) {
      const k = i === 17 ? -1 : 1
      core.box(f, k * 8.79, 3.37, 0.093, 8, 7.12, 0.68, pale)
      core.box(f, k * 3.29, 6.33, 0.331, 3.27, 12.9, 0.42, pale)
      b.curtain(f, k * 3.29, 6.43, 0.57, 2.88, 12.49, 2, 6, 0x46758b, aluminum)
      b.entry(f, k * -2.18, '', 0.07, 0.29)
      b.pave(f, k * -2.18, 4.58, 6.55, 5.51)
      for (let j = 0; j < 5; j++) detail.panel(f, k * 8.77, 1.08 + j * 1.18, 0.448, 7.87, 0.039, cement)
    }
  }
  b.pave(b.frame, 18.53, -11.63, 3.14, 7.75)
  b.entry(b.walls[16].f, 6.67, 'PSYCHOLOGY', 0.109, 0.24)
  b.block(22.411, -11.7, 13.6, 3.59, 4.19, 12.63, 0x8a8f90, 0x9c9d9b, s.roof)
  for (const k of [-1, 1]) {
    const f = b.at(22.411, -11.7 + 1.83 * k, k === 1 ? 0 : north)
    for (const y of [6.46, 10.45]) b.curtain(f, 0, y, 0.044, 12.92, 3.18, 8, 1, 0x426272, aluminum)
    detail.box(f, 0, 4.28, 0.064, 12.92, 0.18, 0.24, black)
  }
}
