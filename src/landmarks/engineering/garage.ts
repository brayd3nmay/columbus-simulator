import { slab } from '../fisher/components'
import { faces, local, type XY } from '../fisher/studio'
import { type Bay } from '../stadium/geometry'
import { type Site, black, cement, concrete, east, limestone, metal, shade, west } from './frame'

const wall = 0xaaa8a0,
  white = 0xdddcd5,
  paint = 0xf9da72

function stripe(b: Site, f: Bay, x: number, y: number, z: number, w: number, d: number, skew = 0, color = paint) {
  b.detail.quad(
    f(x - w / 2, y, z + d / 2),
    f(x + w / 2, y, z + d / 2),
    f(x + w / 2 + skew, y, z - d / 2),
    f(x - w / 2 + skew, y, z - d / 2),
    color
  )
}

function parked(b: Site, f: Bay, x: number, y: number, z: number, index: number) {
  const color = [0x6b767d, 0x2d465c, 0xd6d2c7, 0x454748, 0x8b3133, 0xd8dce1, 0x3e3d44][index % 7]
  const { detail: d } = b
  d.box(f, x, y + 0.215, z, 1.73, 0.37, 3.94, black)
  d.box(f, x, y + 0.636, z, 1.84, 0.658, 4.52, color)
  d.box(f, x, y + 1.12, z - 0.26, 1.69, 0.52, 2.58, 0x273847)
  d.box(f, x, y + 1.409, z - 0.26, 1.7, 0.091, 2.67, color)
  d.quad(
    f(x - 0.837, y + 0.958, z + 1.58),
    f(x + 0.837, y + 0.958, z + 1.58),
    f(x + 0.837, y + 1.377, z + 1.033),
    f(x - 0.837, y + 1.377, z + 1.033),
    0x3a505f
  )
  for (const t of [-1, 1]) d.panel(f, x + t * 0.62, y + 0.734, z + 2.262, 0.42, 0.138, white)
}

// Repeated open spans behind the beams, with recessed parallel rows of
// posts visible through the low parapets. All car decks terminate in a
// surveyed polygon rather than extending through the angled west wall.
function decks(b: Site, plan: XY[], levels: number[], isTuttle: boolean) {
  const { core, detail } = b
  const top = levels.at(-1)!
  const boundary = faces(plan)
  for (const y of levels) {
    slab(core, plan, y, y === top ? 0x818388 : 0x5e6163)
    slab(core, plan, y - 0.29, 0x6f6d66)
  }

  boundary.forEach(({ f, width: w }, i) => {
    const spanCount = Math.max(1, Math.round(w / 10.47))
    const entry = isTuttle && i === 7
    const depth = Math.min(7, w * 0.31)
    if (w > 2.1) {
      const edge = isTuttle && i === 6
      core.panel(f, edge ? 4.47 : 0, top * 0.5 - 0.45, -depth, w - (edge ? 8.94 : 0), top + 1.42, 0x2c3036)
      if (w > 8.31) b.pave(f, 0, -3.12, w - 0.5, 7.19, 0x545556, 0.051)
      if (w > 15)
        for (let j = 0; j < spanCount; j++) {
          const u = w * ((j + 0.5) / spanCount - 0.5)
          core.box(f, u, top / 2 - 0.39, -depth * 0.7, 0.44, top + 0.77, 0.5, cement)
          if (j % 2 === 0 && (!entry || j < 2)) parked(b, f, u, levels[0], -3.45, i + j)
        }
    }
    for (const [story, y] of levels.entries()) {
      const fascia = isTuttle ? 0.71 : 1.18
      core.box(f, 0, y + fascia / 2 - 0.379, 0.013, w + 0.068, fascia, 0.36, wall)
      detail.panel(f, 0, y - 0.281, 0.207, w, 0.087, 0x716e6a)
      if (!isTuttle) {
        detail.panel(f, 0, y + 0.019, 0.208, w, 0.045, 0x83817b)
        detail.box(f, 0, y + 0.795, 0.055, w, 0.069, 0.49, concrete)
      }
      if (w >= 5.6)
        for (let j = 0; j < spanCount; j++) {
          const x = w * ((j + 0.5) / spanCount - 0.5)
          if ((j + story) % 2 === 0) b.s.lamps.box(f, x, y - 0.327, -1.85, 1.04, 0.08, 0.23)
        }
      if (y === top || isTuttle) {
        const h = y + (isTuttle ? 0.78 : 1.29)
        for (const dy of [0, -0.17, -0.341])
          detail.box(f, 0, h + dy, 0.01, w, 0.036, 0.041, isTuttle ? concrete : metal)
        const n = Math.max(1, Math.round(w / 2.56))
        for (let i = 0; i <= n; i++)
          detail.panel(f, w * (i / n - 0.5), h - 0.24, 0.035, isTuttle ? 0.093 : 0.061, 0.55, isTuttle ? white : metal)
      }
    }
    for (let j = 0; j <= spanCount; j++) {
      const x = w * (j / spanCount - 0.5)
      const start = entry && x > 14.1 && x < 30.32 ? 3.56 : -1
      core.box(f, x, (top + start) / 2, -0.459, 0.57, top - start, 0.71, concrete)
      if (j !== spanCount) detail.box(f, x, top - 0.93, -2.3, 0.49, 1.04, 4.42, cement)
    }
  })
}

function marker(b: Site, f: Bay, x: number, z: number, text: string) {
  b.core.box(f, x, 1.92, z, 1.63, 4.37, 0.28, 0x4d5357)
  b.core.box(f, x, 0.18, z, 1.86, 0.74, 0.54, concrete)
  b.core.panel(f, x, 3.34, z + 0.155, 0.97, 0.99, 0x246a9b)
  b.lintel(f, 'P', x, 3.35, z + 0.178, 0.44, 0.72)
  b.lintel(f, text, x, 2.34, z + 0.17, 1.48, 0.25)
  b.lintel(f, 'Public Parking', x, 1.94, z + 0.17, 1.27, 0.21)
  for (let i = 0; i < 5; i++) b.detail.panel(f, x, 1.45 - i * 0.139, z + 0.166, i % 2 ? 0.65 : 0.94, 0.044, 0xb7b7aa)
}

export function northwest(b: Site) {
  const { core, frame, s } = b
  const y = 13.54
  decks(b, b.points, [3.59, 6.91, 10.22, y], false)
  // Half-level west bay. Upper ramp runs alternate between the stair cores.
  for (let j = 0; j < 4; j++) {
    const z = -26 + j * 17.35
    const y1 = y + (j % 2 ? 0 : 1.61),
      y2 = y + (j % 2 ? 1.61 : 0)
    const a = frame(-15.48, y1, z - 8.41),
      c = frame(-3.44, y1, z - 8.41),
      d = frame(-3.44, y2, z + 8.41),
      e = frame(-15.48, y2, z + 8.41)
    core.quad(e, d, c, a, 0x868787)
    for (const x of [-15.4, -3.47]) {
      core.quad(
        frame(x, y1 + 0.3, z - 8.5),
        frame(x, y2 + 0.3, z + 8.5),
        frame(x, y, z + 8.5),
        frame(x, y, z - 8.5),
        concrete
      )
    }
    core.box(frame, -9.55, y + 0.06, z, 12.19, 0.098, 1.33, 0x43464b)
  }
  for (const z of [-30.23, 31.38]) {
    b.block(-9.57, z, 10.67, 6.84, 0, 16.51, 0xafa99d, 0x8b8c89, s.marble)
    b.curtain(b.at(-9.57, z + Math.sign(z) * 3.43, z > 0 ? 0 : Math.PI), 0, 8.33, 0.12, 5.22, 14.22, 4, 5, 0x35495e)
  }
  const f = b.walls[3].f
  b.pave(f, -7.88, 2.71, 12.7, 6.5, 0x858686)
  core.box(f, -7.88, 3.02, 0.49, 15.32, 0.65, 1.31, cement)
  b.lintel(f, 'NORTHWEST GARAGE', -7.88, 3.03, 1.162, 6.4, 0.45, black)
  marker(b, f, 1.45, 1.14, 'Northwest')
  for (const x of [-27, -16, 1, 13, 19, 27]) {
    for (let i = 0; i < 21; i++) {
      const z = (i - 10) * 2.69
      stripe(b, b.at(x, z, east), 0, y + 0.036, 0, 0.095, 5.08)
    }
  }
  stripe(b, frame, 15.92, y + 0.032, 0, 0.12, 54)
  for (const z of [-30.8, 30.87]) {
    for (let i = 0; i < 12; i++) stripe(b, frame, -2.28 + i * 2.62, y + 0.028, z, 0.114, 5.55)
  }
  for (const z of [-20, -4, 8.4, 21.91]) {
    b.round(frame, 15.96, z, y, y + 5.88, 0.074, metal)
    core.box(frame, 15.96, y + 5.84, z, 1.64, 0.14, 0.37, metal)
    s.lamps.box(frame, 15.96, y + 5.749, z, 1.54, 0.075, 0.36)
  }
  const row = b.at(18.83, 0, east)
  for (const i of [0, 3, 4, 8, 10, 11, 17]) parked(b, row, (-9.5 + i) * 2.69, y + 0.03, 0, i)
}

// Segmental arch with an actual open head over the entrance. Brickwork
// follows the curve and returns to a dark soffit just behind the piers.
function archHead(b: Site, f: Bay, x: number, r: number, base: number, rise: number, top: number) {
  const n = 28
  const u = (i: number) => x + r * ((i / n) * 2 - 1)
  const h = (i: number) => base + rise * (1 - ((i / n) * 2 - 1) ** 2)
  for (let i = 0; i < n; i++) {
    const a = u(i),
      c = u(i + 1),
      lo = h(i),
      hi = h(i + 1)
    b.s.wall.quad(f(a, lo), f(c, hi), f(c, top), f(a, top), 0x994e3c)
    b.core.quad(f(a, lo, -0.69), f(c, hi, -0.69), f(c, hi), f(a, lo), shade)
    b.detail.quad(
      f(a, lo, 0.042),
      f(c, hi, 0.042),
      f(c, hi + 0.21, 0.042),
      f(a, lo + 0.21, 0.042),
      i % 2 ? 0xa55846 : 0xaf6148
    )
  }
}

export function tuttle(b: Site) {
  const { s, core, frame, detail, points: p } = b
  const top = 14.14
  const plan = [p[0], p[1], p[2], p[3], b.coord(46.34, 29.83), b.coord(-12.17, 29.83), p[10], p[11]]
  decks(b, plan, [3.61, 6.25, 8.88, 11.52, top], true)
  for (const [x, z] of [
    [-25.1, -34.11],
    [43.42, 18.03],
  ]) {
    b.block(x, z, 10.28, 8.86, -1.12, 22.58, 0xa35744, 0xa09b92)
    const dir = x > 0 ? east : west
    const f = b.at(x + Math.sign(x) * 5.15, z, dir)
    b.curtain(f, 0, 10.43, 0.063, 4.85, 20.49, 4, 7, 0x455a6a, concrete)
    b.entry(f, 0, '', 0.11, 0.23)
    s.marble.box(frame, x, 21.29, z, 10.5, 2.44, 9.05, limestone)
    b.plant(x, z, 22.53, 2.14, 2.81, 0.74)
  }
  b.block(17.02, 34.11, 58.46, 8.69, -0.86, 4.92, 0xa55b45, 0xc0bdb1)
  b.curtain(b.at(17.04, 38.48), 0, 2.34, 0.058, 55.62, 3.31, 36, 2, 0x3e5463, metal)
  for (let i = 0; i < 9; i++) core.box(frame, -10.62 + i * 6.86, 2.32, 38.55, 0.53, 4.68, 0.6, concrete)
  // The main entrance faces the angled Tuttle Park Place driveway.
  const f = local(b.walls[11].f, 8.11, 0.84)
  b.pave(f, 14.15, 3.88, 14.28, 24.79, 0x77787a, 0.076)
  // The bare-earth grid interpolates the interior to a point over a
  // metre uphill from the driveway. Bridge that step with the entry ramp.
  const slope = (x: number, z: number) => (z < -0.99 ? 0.122 : -1.446 - 0.009 * (x - 10))
  function ramp(u: number, v: number, color: number, dy = 0) {
    for (let j = 0; j < 2; j++) {
      const a = j === 0 ? -7.9 : -1.0,
        c = j === 0 ? -1.0 : 0.728
      detail.quad(
        f(u, slope(u, c) + dy, c),
        f(v, slope(v, c) + dy, c),
        f(v, slope(v, a) + dy, a),
        f(u, slope(u, a) + dy, a),
        color
      )
    }
  }
  ramp(-21.48, 21.31, 0x45474b)
  for (const x of [9.48, 13.62, 18.11]) {
    b.pave(f, x, 6.74, 0.125, 12.16, 0xe6cf8b, 0.083)
    ramp(x - 0.07, x + 0.07, 0xb1a062, 0.018)
  }
  const red = 0x994e3c
  const head = 7.59
  for (const x of [-21.88, -12.71, -3.56, 5.6, 21.82]) {
    s.wall.box(f, x, 3.41, -0.32, 1.47, 8.33, 0.67, red)
    detail.box(f, x, 3.08, 0.025, 0.84, 7.56, 0.089, 0x9c5342)
  }
  s.wall.box(f, -8.15, 6.89, -0.32, 28.96, 1.414, 0.67, red)
  archHead(b, f, 13.7, 7.39, 5.54, 1.37, head)
  core.box(f, 0, 7.61, -0.31, 45.41, 0.18, 0.87, concrete)
  core.box(f, 13.62, 3.55, -0.071, 14.9, 0.734, 0.81, concrete)
  b.lintel(f, 'TUTTLE PARK PLACE GARAGE', 13.62, 3.68, 0.355, 12.71, 0.453, metal)
  b.lintel(f, '2050 TUTTLE PARK PLACE', 16.64, 3.338, 0.368, 4.52, 0.176, shade)
  for (const x of [8.11, 12.25, 16.8, 19.1]) {
    s.lamps.box(f, x, 3.215, -2.72, 1.36, 0.13, 0.35)
    s.lamps.box(f, x, 3.215, -5.56, 1.36, 0.13, 0.35)
  }
  for (const x of [7.39, 13.31, 19.83]) detail.box(f, x, 2.83, -0.144, 0.045, 0.784, 0.045, metal)
  for (const x of [10.07, 16.93]) {
    detail.box(f, x, 2.47, -0.162, 6.73, 0.181, 0.178, 0xe2b54f)
    for (const u of [-2.6, 2.6]) detail.panel(f, x + u, 2.47, -0.061, 0.72, 0.184, 0x403e35)
    detail.panel(f, x, 2.77, -0.113, 0.47, 0.329, 0x2c8e5a)
    for (let j = -2; j <= 2; j++) {
      const u = x + j * 1.12
      const dy = slope(u, -3.36)
      detail.box(f, u, dy + 0.57, -3.36, 0.142, 1.144, 0.17, concrete)
      detail.panel(f, u, dy + 0.94, -3.27, 0.141, 0.141, 0xc63731)
    }
  }
  marker(b, f, -7.74, 1.68, 'Tuttle Park')
  // Top deck: the double rank rises around a transverse ramp between
  // the two concrete light wells. Bays follow the 2025 diagonal striping.
  const yL = 17.13,
    yR = 14.24
  core.quad(
    frame(-29.96, yL, 12.19),
    frame(28.31, yR, 12.19),
    frame(28.31, yR, -18.9),
    frame(-29.96, yL, -18.9),
    0x838788
  )
  for (const z of [12.19, -18.9]) {
    core.quad(
      frame(-29.96, yL + 0.43, z),
      frame(28.31, yR + 0.43, z),
      frame(28.31, top, z),
      frame(-29.96, top, z),
      wall
    )
    core.box(frame, -0.8, top + 0.063, z, 58.52, 0.12, 1.67, 0x35383b)
  }
  core.box(frame, -29.92, top + 1.5, -3.33, 0.22, 3, 31.03, wall)
  for (let i = 0; i < 21; i++) {
    const x = -27.9 + i * 2.68
    for (const [z, skew] of [
      [-34.34, -2.26],
      [-22.65, 2.26],
      [16, -2.26],
      [26.83, 2.26],
    ]) {
      if (z > 20 && x < -11) continue
      stripe(b, frame, x, top + 0.151, z, 0.116, 5.09, skew)
    }
    const y = yL - ((yL - yR) * (x + 29.96)) / 58.27 + 0.046
    for (const z of [-15.52, -6.11, -0.79, 8.95]) {
      const u = z < 0 ? 2.31 : -2.31,
        v = y - u * 0.0496
      detail.quad(
        frame(x - 0.051, y, z + 2.55),
        frame(x + 0.051, y, z + 2.55),
        frame(x + u + 0.051, v, z - 2.55),
        frame(x + u - 0.051, v, z - 2.55),
        paint
      )
    }
  }
  for (let i = 0; i < 17; i++) stripe(b, b.at(43.2, -32.49 + 2.65 * i, east), 0, top + 0.049, 0, 0.123, 5.18)
  for (const i of [0, 1, 2, 6, 8, 9, 15]) parked(b, b.at(-26.14 + i * 2.71, -34.42, 0.407), 0, top + 0.151, 0, i + 2)
}
