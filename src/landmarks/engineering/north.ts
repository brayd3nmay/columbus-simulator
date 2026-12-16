import { elevation } from '../../elevation'
import { bay } from '../stadium/geometry'
import { local, type Front } from '../fisher/studio'
import { type Site, brick, black, limestone, concrete, cement, shade, east, west } from './frame'

const buff = 0xd4c19e

// Woodruff Avenue. The engineering lecture wing fans out to the east
// with a falling roof. It is only about half the height of the west bar.
export function hitchcock(b: Site) {
  const { s, core, detail, points: p } = b
  b.shell(4.19, 0xb5775d, 0x92928c, [21, 22, 23])
  const westBlock = [
    b.coord(-33.32, -26.47),
    b.coord(-15.5, -26.47),
    b.coord(-15.5, -31.17),
    p[3],
    p[17],
    p[18],
    p[19],
    p[20],
  ]
  b.tier(westBlock, 4.16, 11.54, brick)
  const inset = [
    b.coord(-31.1, -26.39),
    b.coord(-15.5, -26.39),
    b.coord(-15.5, -31.08),
    p[3],
    p[17],
    p[18],
    p[19],
    b.coord(-31.1, 32.85),
  ]
  b.tier(inset, 11.48, 15.22, 0xaf684e, 0x9d9e99)
  const f = b.at(-33.37, 3.17, west)
  const w = 59.36,
    n = 9,
    dx = w / n
  s.marble.box(f, 0, 2.09, -0.44, w, 4.23, 1, buff)
  core.box(f, 0, 4.17, 0.05, w + 0.26, 0.39, 0.53, buff)
  detail.box(f, 0, 4.01, 0.2, w, 0.075, 0.3, shade)
  core.box(f, 0, 11.51, 0.043, w + 0.3, 0.4, 0.43, buff)
  core.box(f, 0, 15.04, -2.24, w + 0.15, 0.55, 0.44, buff)
  for (let i = 0; i <= n; i++) {
    const u = -w / 2 + dx * i
    core.box(f, u, 7.93, 0.089, 0.35, 7.3, 0.41, buff)
    detail.panel(f, u, 7.43, 0.298, 0.36, 0.046, cement)
    core.box(f, u, 13.24, -2.2, 0.27, 3.3, 0.27, limestone)
    if (i < n) {
      for (const k of [-1, 1]) b.sash(f, u + dx / 2 + k * 2.2, 13.23, -2.18, 1.18, 2.35, limestone, 0x515866, 1)
      if (i !== 2 && i !== 3) b.curtain(f, u + dx / 2, 2.45, 0.104, 4.9, 1.36, 4, 1, 0x445963, buff)
    }
  }
  const u = -10.95
  b.curtain(f, u, 2.74, 0.19, 7.08, 2.71, 7, 1, 0x48525a, buff)
  b.door(f, u, 1.36, 0.29, 4, buff, 2.38)
  core.box(f, u, 4.15, 1.09, 8.12, 0.42, 2.73, limestone)
  b.lintel(f, 'T H E    C O L L E G E    O F    E N G I N E E R I N G', u, 4.18, 2.47, 6.9, 0.196, 0x4c4945)
  b.lintel(f, 'HITCHCOCK HALL', u, 3.91, 0.49, 2.1, 0.21, shade)
  b.stair(f, u, 0, 7.7, 1.36, 2.28)
  b.pave(f, u, 6.56, 10.61, 4.32)
  b.hedge(f, u + 15.45, 1.42, 21.33)
  b.hedge(f, u - 11.1, 1.42, 11.79)
  for (const side of [-1, 1]) {
    core.box(f, u + side * 3.13, 2.68, 1.93, 0.31, 2.77, 0.36, buff)
    s.wall.box(f, u + side * 4.05, 0.52, 2.4, 0.42, 2.13, 4.8, brick)
    core.box(f, u + side * 4.05, 1.59, 2.4, 0.51, 0.17, 4.88, buff)
    s.lamps.box(f, u + side * 1.55, 3.924, 1.12, 0.38, 0.044, 0.38)
  }
  b.windows(b.edge(1), [2.31], 5, 3.1, 1.78, buff, 0x53616b, 3)
  b.windows(b.edge(16), [5.96, 9.42, 13.17], 7, 3.09, 1.93, concrete, 0x46535c, 3)
  b.windows(b.edge(19), [5.96, 9.42, 13.17], 4, 3.09, 1.93, concrete, 0x46535c, 3)
  b.block(-1.72, -18.58, 12.69, 37.45, 4.08, 11.22, 0xab634c, 0x999891)
  const h = [11.22, 8.18, 8.18, 11.22]
  const cap = h.map((v, i) => [p[i + 7][0], v, p[i + 7][1]] as [number, number, number])
  for (let i = 0; i < 3; i++) {
    const { f: g, width } = b.walls[7 + i]
    const y = h[i],
      end = h[i + 1],
      r = width / 2
    s.wall.quad(g(-r, 4.14), g(r, 4.14), g(r, y), g(-r, end), 0xbe7556)
    core.quad(g(-r, end - 0.23, 0.055), g(r, y - 0.23, 0.055), g(r, y + 0.02, 0.055), g(-r, end + 0.02, 0.055), buff)
    for (let j = 0; j < 6; j++) {
      const x = width * (j / 5 - 0.5),
        height = end + ((y - end) * j) / 5
      core.box(g, x, height / 2, 0.065, 0.26, height, 0.29, buff)
    }
    b.curtain(g, 0, 2.34, 0.03, width - 0.47, 1.34, Math.round(width / 1.31), 1, 0x435463, buff)
  }
  core.quad(cap[3], cap[2], cap[1], cap[0], 0x979794)
  b.entry(b.walls[8].f, 0, 'HITCHCOCK HALL', 0.09, 0.12)
  for (const z of [-25, 19.9]) b.plant(-11.68, z, 15.17, 4, 5, 1.4)
  b.plant(-1.84, -26.2, 11.15, 3.47, 6.4, 2.28)
  for (const z of [-15.2, -12.6, -10.1, -4.3, 3.6, 7.1, 17.9, 26.7]) {
    b.plant(-15.29, z, 15.16, 1.14, 1.22, 0.59)
  }
  for (const x of [-23.1, -18.8, -12.46]) detail.box(b.frame, x, 15.31, 1, 0.18, 0.15, 47.08, 0x898b87)
}

export function bolz(b: Site) {
  const { s, core, points: p } = b
  b.shell(4.48, 0x995442, 0x49484b)
  const upper = [p[33], p[0], p[1], p[2], b.coord(-11.42, 15.57), b.coord(33.1, 15.58), b.coord(32.93, 34.02), p[28]]
  const high = b.tier(upper, 4.28, 14.83, 0xb56549, 0x9c9a93)
  for (const [i, n] of [
    [4, 8],
    [5, 4],
    [6, 12],
    [7, 7],
    [3, 5],
    [2, 4],
  ]) {
    const wall = high[i],
      { f, width: w } = wall
    core.box(f, 0, 14.74, 0.067, w + 0.27, 0.24, 0.5, limestone)
    core.panel(f, 0, 14.47, 0.025, w, 0.28, shade)
    b.windows(wall, [6.19, 9.71, 13.18], n, Math.min(3.46, (w / n) * 0.67), 1.82, concrete, 0x53595f, 4)
    if (i !== 6 && i !== 7) continue
    s.marble.box(f, 0, 1.94, -0.03, w, 4.74, 0.26, buff)
    core.box(f, 0, 4.25, 0.09, w + 0.2, 0.27, 0.38, buff)
    for (let j = 0; j < n; j++) {
      if ((i === 7 && j === 4) || (i === 6 && j === 1)) continue
      b.sash(f, w * ((j + 0.5) / n - 0.5), 2.71, 0.11, 3.24, 1.53, concrete, 0x464e55, 4)
    }
  }
  b.hedge(high[6].f, 1.27, 0.958, 35.44)
  b.entry(high[6].f, -24.1, 'BOLZ HALL', 0.19, 0.23, 3)
  b.stair(high[6].f, -24.1, 0.13, 5.16, 0.33, 0.68)
  b.entry(high[7].f, 8.46, '', 0.1, 0.18)
  // The low laboratory wing has three flues and a long raised monitor.
  b.block(30.44, -16.71, 5.66, 32.17, 4.36, 6.14, 0xa55c4b, 0x888887)
  const eastWall = b.edge(24).f
  for (let j = 0; j < 8; j++)
    b.curtain(eastWall, 9.44 + (j - 3.5) * 5.94, 2.54, 0.047, 4.7, 1.49, 4, 1, 0x394f59, concrete)
  for (const x of [10.25, 15.04, 19.77]) {
    b.block(x, -33.8, 2.52, 2.96, 4.37, 6.47, brick)
    b.round(b.frame, x, -33.49, 6.49, 6.92, 0.581, cement)
  }
  for (const x of [11.2, 18.4]) for (const z of [-28.6, -20.9, -11.6, -3.8, 4.5]) b.plant(x, z, 4.4, 1.54, 1.85, 0.66)
  b.plant(3.17, 23.79, 14.75, 15.67, 5.9, 3.64)
  b.plant(-7.38, 23.82, 14.75, 4.12, 3.18, 2.7)
  core.box(b.frame, 2.23, 15.3, 21.52, 28, 0.86, 1.49, 0x676669)
}

function bladeWindows(b: Site, { f, width: w }: Front, n: number, y: number, h: number, trim = limestone) {
  const dx = w / n
  for (let i = 0; i < n; i++) {
    const x = dx * (i - (n - 1) / 2)
    b.curtain(f, x, y, 0.078, 2.52, h, 2, Math.round(h / 2.16), 0x384752, 0x939799)
    b.core.box(f, x, y, 0.173, 0.38, h + 0.14, 0.49, trim)
    b.detail.panel(f, x - 0.11, y, 0.428, 0.08, h, cement)
    for (const s of [-1, 1]) b.detail.panel(f, x + 1.28 * s, y, 0.126, 0.12, h + 0.06, concrete)
  }
}

export function baker(b: Site) {
  const { s, core } = b
  b.shell(21.44, 0xa55949, 0x9a9c98)
  for (const i of [0, 4]) {
    const { f, width } = b.walls[i]
    core.box(f, 0, 21.1, 0.055, width, 0.73, 0.18, buff)
    s.marble.box(f, 0, 1.78, 0.047, width, 4.49, 0.121, buff)
    bladeWindows(b, b.walls[i], 12, 12.37, 16.85)
    core.box(f, 0, 4.05, 0.094, width, 0.3, 0.4, limestone)
    if (i === 0) {
      b.curtain(f, -6, 1.91, 0.135, width - 13, 1.94, 42, 1, 0x354454)
      b.hedge(f, -6.21, 1.22, 52.51)
      b.entry(f, 28.65, 'BAKER SYSTEMS', 0.05, 0.19, 4)
      core.box(f, 28.65, 3.85, 0.65, 11, 0.38, 1.88, cement)
    } else b.windows(b.walls[i], [2.11], 12, 2.49, 1.76, concrete)
  }
  const south = b.walls[1]
  bladeWindows(b, south, 4, 12.47, 16.65)
  b.curtain(south.f, 0, 1.99, 0.05, 19.93, 3.17, 13, 1)
  b.entry(south.f, 0, 'BAKER SYSTEMS', 0.04, 0.17)
  b.windows(b.walls[5], [2.14, 6.61, 10.88, 15.16, 19.4], 5, 2.48, 1.88, concrete)
  b.block(-1.67, -4.5, 9.04, 52.11, 21.38, 24.58, 0xa6a7a5, 0xadadac, s.roof)
  for (const z of [-21.36, -13.56, -5.76, 2.04, 9.84]) {
    const f = b.frame
    const top = f(-1.67, 25.2, z)
    const base = [f(-6.03, 24.71, z - 3.9), f(2.69, 24.71, z - 3.9), f(2.69, 24.71, z + 3.9), f(-6.03, 24.71, z + 3.9)]
    for (let i = 0; i < 4; i++) core.quad(base[i], top, top, base[(i + 1) % 4], 0x9e9f9d)
  }
  for (const x of [-7.47, 4.56]) {
    b.plant(x, 16.55, 21.41, 4.59, 6.49, 2.46)
    for (const z of [-17.62, 5.47]) {
      core.box(b.frame, x, 21.77, z, 1.23, 0.71, 12.86, 0x949596)
      b.plant(x, z - 6.14, 21.97, 1.85, 1.97, 0.83)
    }
  }
}

export function dreese(b: Site) {
  const { s, core, detail, points: p } = b
  // The offset low wing and the enclosed second-level link frame the
  // sculpture court. The masonry tower starts north of the open passage.
  const tower = [...p.slice(0, 16), b.coord(8.7, 0), ...p.slice(41)]
  b.tier(tower, -0.85, 35.17, 0xae6351, 0xa3a6a5)
  const wing = [...p.slice(16, 26), ...p.slice(28, 41), b.coord(1.8, 9.65)]
  const low = b.tier(wing, -0.64, 10.04, 0x9f5746, 0x777369)
  b.block(5.23, 5.48, 6.86, 9.32, 5.22, 10.03, 0xa05b48)
  for (const [x, r] of [
    [8.72, east],
    [1.78, west],
  ]) {
    const f = b.at(x, 6.13, r)
    core.box(f, 0, 5.72, 0.05, 8.16, 1.01, 0.26, limestone)
    core.box(f, 0, 9.59, 0.05, 8.16, 0.93, 0.27, limestone)
    b.curtain(f, 0, 7.61, 0.05, 3.08, 2.84, 3, 1)
    for (const k of [-1, 1]) b.sash(f, 2.91 * k, 7.58, 0.06, 1.16, 1.23, limestone, 0x334555, 1)
  }
  const south = b.walls[14],
    eastWall = b.walls[13]
  // A continuous white belt separates the lobby windows from the
  // closely spaced, full-height ribs of Dreese's south curtain wall.
  for (const { f, width } of [south, eastWall, b.walls[11], b.walls[49], b.walls[54]]) {
    const front = f === south.f
    const w = front ? 14.75 : width - (f === eastWall.f ? 6.1 : 3.76)
    const x = front ? -1.55 : 0
    const n = front ? 6 : Math.round(w / 2.53)
    core.box(f, 0, 4.65, 0.044, width + 0.11, 1.36, 0.21, limestone)
    core.box(f, x, 34.32, 0.047, w + 0.5, 1.68, 0.26, limestone)
    core.panel(f, x, 19.4, 0.04, w, 28.27, 0x242a2e)
    for (let j = 0; j < n; j++) {
      const dx = w / n,
        u = x + dx * (j - (n - 1) / 2)
      const side = f === eastWall.f
      const start = side && Math.abs(u + 12.94) < 2.85 ? 10.21 : 5.34
      b.curtain(f, u, (33.53 + start) / 2, 0.063, dx - 0.23, 33.53 - start, 2, start > 6 ? 11 : 13, 0x354456, 0x90989b)
      core.box(f, u - dx / 2, 19.43, 0.21, 0.257, 28.3, 0.55, limestone)
      if (j === n - 1) core.box(f, u + dx / 2, 19.43, 0.21, 0.257, 28.3, 0.55, limestone)
    }
    b.curtain(f, x, 2.09, 0.08, w + 0.29, 3.54, n * 2, 2, 0x35414a, 0x838887)
    detail.box(f, x, 5.45, 0.225, w + 0.63, 0.14, 0.49, concrete)
  }
  for (const i of [1, 3, 5, 8, 12, 43, 46]) {
    const wall = b.walls[i],
      n = Math.max(1, Math.round(wall.width / 3.4))
    b.windows(wall, [3.25, 7.67, 11.44, 15.31, 19.11, 22.88, 26.71, 30.55], n, 1.25, 1.48, concrete, 0x37485a, 1)
  }
  b.lintel(south.f, 'D R E E S E', 7.92, 3.17, 0.054, 1.67, 0.285, limestone)
  b.lintel(south.f, 'L A B O R A T O R I E S', 7.92, 2.79, 0.054, 2.93, 0.261, limestone)
  const reveal = b.at(5.19, -0.008)
  b.curtain(reveal, 0, 2.69, 0.05, 6.25, 4.82, 4, 2, 0x364754, cement)
  b.door(reveal, 0, 0.08, 0.16, 3)
  b.curtain(reveal, 0, 21.68, 0.083, 4.91, 23.37, 3, 11, 0x354959, cement)
  core.box(reveal, 0, 34.43, 0.053, 5.12, 1.49, 0.29, limestone)
  b.pave(b.frame, 11.14, 7.92, 26.65, 4.64)
  b.pave(b.frame, 15.78, 16.23, 5.47, 12.01)
  b.pave(b.frame, 5.26, 2.64, 6.71, 6.12)
  b.hedge(b.frame, 17.16, 6.59, 13.91)
  const eastLink = local(eastWall.f, -12.76, 0)
  const y = 6.1 + elevation(-301, -1915.3) - b.base
  core.box(eastLink, 0, y + 1.4, 0.135, 3.37, 3.35, 0.42, concrete)
  const sign = b.at(25.85, 10.85)
  core.box(sign, 0, 0.836, 0, 3.42, 1.99, 0.14, 0x38383a)
  core.panel(sign, 0, 1.562, 0.082, 3.44, 0.47, 0xbf2935)
  b.lintel(sign, 'THE OHIO STATE UNIVERSITY', 0, 1.57, 0.091, 2.62, 0.129)
  b.lintel(sign, 'Dreese Laboratories', 0, 0.932, 0.092, 2.83, 0.271)
  // The curved entrance is a series of shallow brick and cast-stone bays.
  for (let i = 17; i <= 21; i++) {
    const { f, width: w } = b.walls[i]
    core.box(f, 0, 5.03, 0.068, w + 0.06, 1.15, 0.28, limestone)
    core.box(f, 0, 9.58, 0.068, w + 0.06, 0.94, 0.28, limestone)
    if (i === 19) b.door(f, 0, 0.15, 0.05, 2, black, 2.62)
    else b.curtain(f, 0, 2.4, 0.063, w - 0.58, 3.98, 2, 2, 0x29394a)
    b.curtain(f, 0, 7.37, 0.094, w - 0.45, 3.36, 2, 1, 0x3d5164, concrete)
    core.box(f, -w / 2, 7.35, 0.094, 0.23, 3.62, 0.27, limestone)
  }
  b.block(-13.08, 14.84, 13.88, 9.3, 9.94, 11.6, 0x9c5945, 0x78746f)
  for (const k of [8, 9, 10, 11, 12, 15, 16, 19, 21]) {
    const { f, width: w } = low[k]
    if (w < 3.22) continue
    core.box(f, 0, 5.02, 0.058, w, 0.87, 0.22, limestone)
    b.curtain(f, 0, 2.56, 0.065, w - 0.79, 3.44, Math.round(w / 1.47), 2)
    b.curtain(f, 0, 7.34, 0.065, w - 0.79, 3.29, Math.round(w / 1.47), 2)
  }
  b.block(-21.66, 37, 5.91, 12.4, -0.54, 2.92, 0x9a5543, 0x898782)
  b.block(6.02, -13.98, 16.56, 26.94, 35.09, 38.61, 0x929699, 0xaaa9a3, s.roof)
  b.block(-2.33, -12.19, 13.94, 12.46, 35.09, 40.99, 0x989995, 0x98999a, s.roof)
  for (const i of [-1, 1]) core.box(b.frame, -2.26, 41.16, -12.28 + 4.2 * i, 13.42, 0.65, 1.84, 0x4c5456)
  b.plant(1.31, -12.1, 40.95, 3.9, 3.82, 3.27)
  b.plant(24.21, -20, 35.05, 4.25, 4.83, 1.76)
  for (const z of [-26.3, -6.93, 1.71]) b.plant(15.44, z, 35.06, 3.34, 2.51, 0.65)
  for (const z of [-6.55, -16.88]) detail.box(b.frame, -2.73, 41.38, z, 12.04, 0.39, 0.57, 0xd0cbc2)
  for (const z of [-35, -31.2, -27.4]) b.plant(-11.93, z, 35.04, 6.06, 3.25, 1.57)
  b.round(b.frame, -7.3, -12.47, 40.92, 47.87, 0.111, concrete)
  // Short pedestrian skybridge to Northwest Garage. It is independently
  // elevated above the crossing. The longer Neil bridge lives on Caldwell.
  const bridge = bay(-361.78, -1953.51, 0.157)
  const lo = 6.35 + elevation(-362, -1953) - b.base
  core.box(bridge, 0, lo + 2.07, 0, 3.67, 4.14, 11.42, 0x83817a)
  for (const d of [-1, 1]) {
    const f = local(bridge, d * 1.84, 0, d * east)
    b.curtain(f, 0, lo + 2.06, 0.04, 10.93, 2.58, 7, 1, 0x435867, cement)
    for (const y of [0.35, 3.79]) core.box(f, 0, lo + y, 0.028, 11.15, 0.73, 0.26, concrete)
  }
}
