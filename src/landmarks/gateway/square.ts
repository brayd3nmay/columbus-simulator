import { arch, concrete, metal, shade } from '../engineering/frame'
import { type Bay } from '../stadium/geometry'
import { type Block, dark, iron, ivory, vision } from './frame'
import { terrace } from './terrace'

const limestone = 0xe4d7be,
  pier = 0xd1c5ab,
  red = 0xb36e50,
  muntin = 0x504940
function plinth(b: Block, f: Bay, x: number, w: number, h: number) {
  b.s.marble.panel(f, x, h / 2 - 0.4, 0.009, w, h + 0.8, limestone)
  b.band(f, x, w, h, ivory, 0.28, 0.51)
  for (const q of [h - 0.23, h + 0.19]) b.detail.box(f, x, q, 0.058, w, 0.055, 0.32, pier)
}

function column(b: Block, f: Bay, x: number, low: number, top: number, w: number, project = 0.54) {
  b.s.marble.box(f, x, (low + top) / 2, project / 2, w, top - low, project, limestone)
  b.detail.panel(f, x, (low + top) / 2, project + 0.006, w * 0.32, top - low + 0.03, pier)
  for (const y of [low + 0.18, top - 0.12]) {
    b.core.box(f, x, y, project / 2, w + 0.14, 0.25, project + 0.11, ivory)
    b.detail.box(f, x, y - 0.129, project / 2, w + 0.2, 0.058, project + 0.14, 0xb3aa95)
  }
}

function lintels(b: Block, f: Bay, w: number, r: number, n: number, wide: boolean) {
  const dx = w / n
  for (let i = 0; i < n; i++) {
    const x = dx * (i - (n - 1) * 0.5),
      width = dx * (wide ? 0.67 : 0.51)
    b.facade(f, x, r - 2.55, 0.07, width, 2.97, width > 2.1 ? 3 : 2, 1, 0x4b6470, muntin)
    b.detail.box(f, x, r - 4.09, 0.093, width + 0.16, 0.13, 0.21, pier)
    b.detail.panel(f, x, r - 1.051, 0.066, width + 0.14, 0.11, shade)
  }
}
function keystone(b: Block, f: Bay, x: number, y: number, r: number, door: boolean, clipped = false) {
  const h = clipped ? 5.69 : 0.31
  b.facade(f, x, (h + y) * 0.5, 0.078, r * 2, y - h, 4, clipped ? 1 : 2, 0x695a4f, muntin)
  arch(b, f, x, y, 0.078, r, r, 0.48, limestone, 0x273745, 24)
  arch(b, f, x, y, 0.099, r - 0.11, r - 0.11, 0.145, pier, 0x453d34, 24)
  for (let i = -3; i <= 3; i++) {
    const u = x + r * i * 0.25,
      hh = Math.sqrt(r * r - (u - x) ** 2)
    b.detail.panel(f, u, y + hh * 0.5, 0.135, 0.054, hh, 0x161d23)
  }
  for (const d of [-1, 1]) {
    const u = x + d * (r + 0.248)
    column(b, f, u, h - 0.3, y, 0.504, 0.25)
    b.detail.box(f, u, y - 0.104, 0.167, 0.72, 0.164, 0.42, pier)
    if (!clipped) {
      b.detail.box(f, u, 3.15, 0.419, 0.184, 1.24, 0.25, muntin)
      b.s.lamps.panel(f, u, 3.15, 0.559, 0.123, 1.075, 0xffc371)
    }
  }
  b.core.box(f, x, y + r + 0.185, 0.212, 0.46, 0.702, 0.29, ivory)
  if (!clipped) {
    b.core.box(f, x, 3.93, 0.178, r * 2, 0.275, 0.31, muntin)
    b.s.lamps.box(f, x, y + 0.21, 0.231, 0.218, 0.443, 0.158, 0xffb859)
    b.detail.box(f, x, y + 0.86, 0.228, 0.039, 0.955, 0.044, dark)
    if (door) b.door(f, x, 0.074, 0.192, 2, muntin, 3.13)
  }
}
function grandFront(b: Block, north: boolean, h: number) {
  const { f, width: w } = b.walls[north ? 3 : 1]
  const sill = north ? 10.57 : 10.31,
    upper = h - 5.02
  plinth(b, f, 0, w, sill)
  if (north) {
    const pitch = (w - 2.01) / 7
    for (let i = -3; i <= 3; i++) {
      const x = i * pitch
      if (i) {
        b.facade(f, x, 7.735, 0.068, pitch * 0.426, 3.67, 2, 1, vision, muntin)
        b.detail.box(f, x, 5.82, 0.15, pitch * 0.426 + 0.22, 0.134, 0.32, ivory)
        b.detail.box(f, x, 9.68, 0.15, pitch * 0.426 + 0.24, 0.144, 0.34, pier)
        if (Math.abs(i) < 3) {
          const u = x + Math.sign(i) * pitch * 0.51
          b.detail.box(f, u, 7.61, 0.124, 0.55, 0.796, 0.25, iron)
          b.s.lamps.panel(f, u, 7.49, 0.251, 0.387, 0.41, 0xffdb99)
        }
      }
    }
    for (const d of [-1, 1]) {
      const width = w / 2 - 3.34,
        x = d * (width / 2 + 2.63)
      b.facade(f, x, 2.61, 0.071, width, 5.04, 10, 2, 0x324455, muntin)
      b.core.box(f, x, 5.27, 0.81, width + 0.54, 0.44, 2.01, metal)
      b.detail.box(f, x, 5.43, 0.79, width + 0.63, 0.09, 2.14, 0x65615b)
      for (let j = -3; j <= 3; j++) b.s.lamps.box(f, x + j * 1.47, 5.023, 1.489, 0.223, 0.073, 0.169, 0xffd599)
      b.door(f, x, 0.07, 0.121, 2, muntin, 2.8)
      const railing = b.detail
      railing.box(f, x, 6.429, 0.49, width, 0.071, 0.06, iron)
      for (let i = 0; i < 42; i++) railing.panel(f, x + width * (i / 41 - 0.5), 5.956, 0.49, 0.038, 0.942, metal)
    }
    keystone(b, f, 0, 7.1, 2.036, true)
  } else {
    b.spans(1, 0, (x, width) => {
      if (x + width / 2 < -10.73) return
      for (const u of [-15.91, -13.77]) {
        b.facade(f, u, 5.21, 0.065, 1.64, 8.34, 1, 3, vision, muntin)
        b.detail.box(f, u, 0.932, 0.113, 1.761, 0.167, 0.274, pier)
      }
    })
    for (const u of [-7, 0, 7]) keystone(b, f, u, 5.95, 2.46, u === 0, u === 7)
    for (const u of [13.77, 15.91]) b.facade(f, u, 7.54, 0.083, 1.64, 3.59, 1, 1, vision, muntin)
  }
  // Projecting limestone frame around two floors of tall suites.
  const wide = !north,
    n = north ? 5 : 3,
    step = north ? 4.46 : 7.05
  const frameWidth = step * n
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) * 0.5) * step
    b.facade(f, x, (sill + upper) / 2, 0.069, step - 0.87, upper - sill - 0.1, wide ? 3 : 2, 2, vision, muntin)
    b.core.panel(f, x, (sill + upper) / 2, 0.195, step - 0.8, 1.01, 0x4f5352)
    b.detail.panel(f, x, (sill + upper) / 2 + 0.56, 0.208, step - 0.84, 0.112, iron)
  }
  for (let i = 0; i <= n; i++) column(b, f, (i - n * 0.5) * step, sill, upper, wide ? 1.33 : 1.037, 0.68)
  for (const d of [-1, 1]) {
    for (const x of wide ? [13.77, 15.91] : [13.33]) {
      b.facade(
        f,
        x * d,
        (sill + upper) / 2,
        0.079,
        wide ? 1.64 : 2.25,
        upper - sill - 0.078,
        wide ? 1 : 2,
        2,
        vision,
        muntin
      )
      b.core.panel(f, x * d, (sill + upper) / 2, 0.194, wide ? 1.66 : 2.29, 1.01, 0x494743)
    }
  }
  b.core.box(f, 0, upper, 0.217, frameWidth + 1.71, 0.429, 0.991, limestone)
  b.detail.box(f, 0, upper + 0.229, 0.252, frameWidth + 1.82, 0.083, 1.09, ivory)
  b.band(f, 0, w, h - 0.655, 0x904d33, 0.117, 0.24)
  if (north) lintels(b, f, w - 2, h, 7, false)
  else
    for (const x of [-15.91, -13.77, -7, 0, 7, 13.77, 15.91]) {
      const wide = Math.abs(x) < 10
      b.facade(f, x, h - 2.73, 0.071, wide ? 4.62 : 1.64, 3.03, wide ? 3 : 1, 1, vision, muntin)
    }
}
function colonnade(b: Block, i: number, h: number) {
  const { f, width: w } = b.walls[i],
    dx = (w - 1.61) / 3,
    end = h - 5.09
  b.retail(i, 5.29, iron, limestone)
  for (let j = -1; j <= 1; j++) {
    const x = j * dx
    b.facade(f, x, (5.46 + end) / 2, 0.067, dx - 0.861, end - 5.46, 3, 3, vision, muntin)
    for (const y of [10.42, 14.72]) b.core.panel(f, x, y, 0.198, dx - 0.79, 0.687, metal)
  }
  for (let j = 0; j <= 3; j++) column(b, f, (j - 1.5) * dx, 5.21, end, 1.21, 0.976)
  b.band(f, 0, w, 5.29, limestone, 0.54, 0.82)
  b.core.box(f, 0, end, 0.35, w + 0.15, 0.68, 1.33, limestone)
  b.detail.box(f, 0, end + 0.426, 0.355, w + 0.29, 0.152, 1.45, ivory)
  lintels(b, f, w - 1, h, 3, true)
}
function side(b: Block, i: number, h: number) {
  const { f, width: w } = b.walls[i]
  if (w < 5) return
  b.retail(i, 4.998, iron, pier)
  const n = Math.max(2, Math.round(w / 4.99)),
    step = (w - 1.27) / n
  plinth(b, f, 0, w, 10.31)
  b.band(f, 0, w, 5.33, pier, 0.27, 0.54)
  for (let j = 0; j < n; j++) {
    const x = step * (j - (n - 1) / 2)
    const wide = (j === 0 || j === n - 1) && n > 4
    const size = step * (wide ? 0.68 : 0.48)
    b.facade(f, x, 7.839, 0.08, size, 3.54, 2, 1, vision, muntin)
    b.facade(f, x, h / 2 + 5.077, 0.072, size, h - 12.95, 2, 3, vision, muntin)
    for (const y of [14.53, h - 5.18]) b.core.panel(f, x, y, 0.191, size + 0.05, 0.937, 0x62574f)
    b.detail.box(f, x, 5.976, 0.103, size + 0.339, 0.166, 0.236, ivory)
    b.detail.box(f, x, h - 1.23, 0.067, size + 0.318, 0.143, 0.19, 0x874631)
  }
  b.band(f, 0, w, h - 0.629, 0x944f36, 0.132, 0.232)
}
function equipment(b: Block, h: number, north: boolean) {
  const y = h + 0.049,
    width = 39.53,
    d = north ? 24.51 : 22.82,
    cz = north ? -2.59 : 0
  for (const sign of [-1, 1]) {
    b.s.roof.box(b.frame, 0, y + 1.91, cz + d * 0.5 * sign, width, 3.91, 0.311, 0x818387)
    b.s.roof.box(b.frame, width * 0.5 * sign, y + 1.91, cz, 0.311, 3.91, d, 0x818387)
    b.core.box(b.frame, 0, y + 3.87, cz + d * 0.5 * sign, width + 0.361, 0.159, 0.51, concrete)
    b.core.box(b.frame, width * 0.5 * sign, y + 3.87, cz, 0.51, 0.159, d + 0.19, concrete)
  }
  for (const x of [-15, -8, 2.11, 8.42, 15.16]) {
    b.plant(x, cz, y, 4.73, x === 2.11 ? 9.73 : 13.73, Math.abs(x) > 11 ? 3.66 : 2.19)
    b.detail.box(b.frame, x + 2.66, y + 0.597, cz, 1.03, 1.021, 15.63, 0x838889)
  }
  for (const x of [-10, -5, 5, 10]) b.plant(x, cz - 8.89, y, 2.18, 2.44, 0.88)
}

export function universitySquare(b: Block) {
  const north = b.b.id === 'a1540944814',
    h = north ? 24.31 : 23.79
  b.tier(b.points, -1.14, h, red, 0xd6d3c9)
  b.walls.forEach(({ f, width: w }, i) => {
    if (i === (north ? 3 : 1)) grandFront(b, north, h)
    else if (i === (north ? 5 : 7)) colonnade(b, i, h)
    else side(b, i, h)
    b.detail.box(f, 0, h - 0.124, 0.085, w + 0.08, 0.144, 0.231, 0x8f6049)
  })
  equipment(b, h, north)
  if (north) terrace(b)
}
