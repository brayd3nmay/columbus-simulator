import { type Bay } from '../stadium/geometry'
import { hip } from '../fisher/components'
import { type Site, arch, cement, limestone, metal } from './frame'

const buff = 0xc19f78,
  terraCotta = 0x99513c,
  ashlar = 0xcbb69c,
  honey = 0xb79572
const sash = 0x4a4035,
  glazing = 0x384650

// Historic-resource survey, Univ. Archives, pp. 48, 58–59. The two
// buildings share a five-part Renaissance Revival facade, but differ in
// the height and number of the wings, window groups and entry details.
function pavilionRoof(b: Site, late: boolean) {
  const f = b.frame
  const eave = late ? 14.23 : 12.34
  const x = late ? 2.28 : -1.08
  hip(b.s, f, x, 0, late ? 19.49 : 23.1, 59.26, eave, late ? 3.58 : 4.08, undefined, terraCotta)
  if (late) {
    for (const z of [-31.84, 31.88]) {
      hip(b.s, f, 3.05, z, 21.79, 15.73, eave + 0.052, 3.31, undefined, 0xa65a44)
      hip(b.s, f, -8.7, z * 0.61, 13.92, 11.05, eave + 0.04, 3.18, undefined, 0x995443)
    }
    hip(b.s, f, 0.12, -0.19, 31.16, 23.52, 14.86, 5.49, undefined, 0xa6543f)
    for (const z of [-19.21, 18.08]) b.block(-8.91, z, 3.72, 4.36, 14, 16.86, buff)
    b.plant(-8.72, -19.23, 16.86, 3.41, 3.71, 1.35)
  } else {
    for (const z of [-33.01, 33.31]) hip(b.s, f, x, z, 26.26, 16.7, 13.19, 3.33, undefined, 0x9d573e)
    hip(b.s, f, 0.94, 0.23, 27.88, 27.42, 14.22, 4.82, undefined, 0xa96148)
    for (const z of [-8.1, 8.22]) {
      b.block(-8.81, z, 1.88, 2.37, 13.4, 18.17, 0x8b5e44)
      b.core.box(f, -8.81, 18.42, z, 1.39, 0.52, 1.63, 0x535254)
    }
  }
}

function residence(b: Site, late: boolean) {
  const { s, core, detail } = b
  b.walls.forEach(({ f, width: w }, i) => {
    const center = i === (late ? 7 : 9)
    const narrow = late ? [1, 3, 11, 13].includes(i) : [5, 13].includes(i)
    const end = late ? [1, 2, 3, 11, 12, 13].includes(i) : [3, 4, 5, 13, 14, 15].includes(i)
    let top = late ? 14.13 : end ? 13.13 : 12.28
    if (center) top = late ? 14.8 : 14.14
    s.wall.panel(f, 0, top * 0.5, 0, w, top, late ? buff : 0xb89a7d)
    s.marble.panel(f, 0, 2.29, 0.043, w, 6.93, ashlar)
    for (const [y, h, d, c] of [
      [0.53, 0.23, 0.29, honey],
      [2.26, 0.19, 0.34, limestone],
      [5.69, 0.3, 0.38, limestone],
      [5.96, 0.16, 0.51, honey],
      [top - 0.2, 0.32, 0.49, ashlar],
    ]) {
      core.box(f, 0, y, 0.054, w + 0.147, h, d, c)
    }
    for (let j = 0; j < 9; j++) detail.panel(f, 0, 2.63 + j * 0.333, 0.054, w, 0.034, 0x8b7057)
    if (w < 4.5 || center) return
    const n = narrow ? 4 : Math.max(2, Math.round(w / 3.73))
    if (!late && end) {
      s.wall.box(f, 0, 10.65, -1.02, w, 4.77, 2.01, 0xbda180)
      for (const side of [-1, 1]) core.box(f, (w / 2 - 0.51) * side, 9.43, 0.046, 0.88, 6.22, 0.32, honey)
    }
    for (let j = 0; j < n; j++) {
      let x = w * ((j + 0.5) / n - 0.5)
      if (narrow) x += j < 2 ? 0.49 : -0.49
      b.sash(f, x, 1.39, 0.07, 1.36, 1.28, sash, glazing, 1)
      b.sash(f, x, 4.14, 0.07, 1.46, 2.17, sash, glazing, 2)
      const y = late ? 8.87 : 8.58
      b.sash(f, x, y, 0.065, 1.64, late ? 3.6 : 2.96, sash, glazing)
      if (late) b.sash(f, x, 11.99, 0.073, 1.57, 1.66, sash, glazing)
      else if (end) arch(b, f, x, 10.09, 0.046, 0.86, 0.66, 0.19, 0xcea881, 0xbca183, 10)
      detail.box(f, x, y + (late ? 1.97 : 1.64), 0.111, 1.94, 0.193, 0.28, ashlar)
    }
  })
}

// Curved tripartite arcade with individually modelled column courses,
// alternating voussoirs, a balustrade and a deep shadow under the eave.
function portico(b: Site, f: Bay, late: boolean, w: number) {
  const { core, detail, s } = b
  const deck = late ? 0.71 : 1.43
  const spacing = late ? 2.21 : 2.96
  const radius = spacing * 0.405
  const span = spacing * 3 + 0.95
  const spring = late ? 3.44 : 4.15
  const belt = late ? 5.26 : 6.05
  const head = late ? 10.78 : 10.83
  const depth = late ? 1.38 : 1.22
  b.stair(f, 0, 0.065, span, deck, depth + 0.14)
  b.pave(f, 0, 3.64, span + 0.55, 4.91)
  for (let i = 0; i < 3; i++) {
    const x = spacing * (i - 1)
    core.panel(f, x, (spring + deck) / 2, 0.086, 2 * radius + 0.05, spring - deck, 0x312e2c)
    b.door(f, x, deck, 0.134, late ? 1 : 2, sash, spring - deck - 0.04)
    arch(b, f, x, spring, depth, radius, 1.11, 0.28, limestone, 0x302d2b)
    for (let j = 0; j < 14; j++) {
      const a = (Math.PI * j) / 14,
        c = a + Math.PI / 14
      const x0 = x + radius * Math.cos(a),
        x1 = x + radius * Math.cos(c)
      const h0 = spring + 1.11 * Math.sin(a),
        h1 = spring + 1.11 * Math.sin(c)
      core.quad(
        f(x1, h1, depth - 0.05),
        f(x0, h0, depth - 0.05),
        f(x0, belt - 0.54, depth - 0.05),
        f(x1, belt - 0.54, depth - 0.05),
        ashlar
      )
      core.quad(f(x1, h1, 0.15), f(x0, h0, 0.15), f(x0, h0, depth - 0.05), f(x1, h1, depth - 0.05), 0x8d8175)
    }
    for (const t of [-1, 1])
      core.box(
        f,
        x + t * (radius + 0.117),
        (deck + spring) / 2,
        depth * 0.49,
        0.23,
        spring - deck,
        depth * 0.85,
        ashlar
      )
    for (const t of [-1, 1]) detail.panel(f, x + t * radius * 0.43, spring + 0.16, depth + 0.026, 0.055, 0.77, honey)
    const y = (belt + head + 0.48) / 2
    b.curtain(f, x, y, 0.139, radius * 1.87, head - belt - 0.48, 2, late ? 2 : 3, glazing, sash)
    arch(b, f, x, head, 0.14, radius * 0.954, radius + 0.02, 0.37, limestone, 0x404c55)
    for (const side of [-1, 1])
      core.box(f, x + side * (radius + 0.076), y, 0.207, 0.231, head - belt - 0.31, 0.31, limestone)
    detail.box(f, x, head + radius + 0.32, 0.241, 0.38, 0.49, 0.46, 0xd7c2a5)
  }
  for (let j = 0; j < 4; j++) {
    const x = spacing * (j - 1.5)
    const r = j === 0 || j === 3 ? 0.416 : 0.334
    b.round(f, x, depth - 0.214, deck, spring, r, limestone, r)
    for (let i = 0; i < 6; i++)
      b.round(
        f,
        x,
        depth - 0.214,
        deck + ((spring - deck) * i) / 6,
        deck + ((spring - deck) * i) / 6 + 0.074,
        r + 0.023,
        honey,
        r + 0.023,
        12,
        detail
      )
    core.box(f, x, deck + 0.116, depth - 0.16, r * 2.32, 0.31, r * 2.35, ashlar)
    core.box(f, x, spring - 0.068, depth - 0.16, r * 2.46, 0.236, r * 2.32, limestone)
    core.box(f, x, spring + 0.42, depth - 0.025, r * 1.17, 1.03, 0.39, limestone)
  }
  for (const [y, h, d, c] of [
    [belt - 0.39, 0.63, depth + 0.28, limestone],
    [belt, 0.15, depth + 0.42, ashlar],
    [belt + 0.79, 0.13, depth + 0.24, limestone],
  ]) {
    core.box(f, 0, y, d / 2, span + 0.45, h, d, c)
  }
  const rails = late ? 22 : 36
  for (let j = 0; j <= rails; j++) {
    const thick = j % (rails / 2) === 0
    detail.box(
      f,
      span * (j / rails - 0.5),
      belt + 0.41,
      depth + 0.09,
      thick ? 0.31 : 0.085,
      0.76,
      thick ? 0.41 : 0.092,
      limestone
    )
  }
  for (const t of [-1, 1]) {
    const x = t * (w * 0.25 + span * 0.25)
    for (const a of [-1, 1]) {
      b.sash(f, x + a * 1.06, 1.41, 0.091, 1.24, 1.32, sash, glazing, 1)
      b.sash(f, x + a * 1.07, 4.17, 0.095, 1.32, 2.23, sash, glazing, 1)
      b.sash(f, x + a * 1.08, 9.48, 0.058, 1.64, 4.26, sash, glazing, 1)
    }
    detail.box(f, x, 11.78, 0.09, 4.36, 0.32, 0.34, limestone)
    for (let i = 0; i < 8; i++) core.box(f, t * span * 0.528, 0.4 + i * 0.689, 0.318, 0.67, 0.609, 0.67, limestone)
  }
  const label = late ? 'L A Z E N B Y   H A L L' : 'T O W N S H E N D   H A L L'
  b.lintel(f, label, 0, belt - 0.387, depth + 0.294, 4.57, 0.292, 0x826852, true)
  for (const sign of [-1, 1]) {
    const u = sign * spacing * 0.5
    const reach = depth + 0.14 + Math.round(deck / 0.155) * 0.328
    detail.box(f, u, deck + 0.482, depth + 0.16, 0.051, 0.95, 0.051, metal)
    detail.box(f, u, 0.525, reach, 0.051, 1.07, 0.051, metal)
    for (const side of [-1, 1]) {
      const a = u + 0.023 * side
      detail.quad(
        f(a, deck + 0.928, depth + 0.13),
        f(a, 1.021, reach + 0.02),
        f(a, 1.061, reach + 0.02),
        f(a, deck + 0.972, depth + 0.13),
        metal
      )
    }
  }
  const top = late ? 14.17 : 13.66
  for (let i = 0; i < Math.floor(w / 0.29); i++)
    detail.box(f, 0.29 * i - w / 2 + 0.193, top, 0.214, 0.135, 0.252, 0.45, limestone)
  if (late) s.marble.box(f, 0, 13.36, 0.078, span + 0.58, 0.395, 0.26, 0xdec7a7)
}

export function townshend(b: Site) {
  residence(b, false)
  b.block(1.05, 0.271, 25.46, 25.9, 11.73, 14.01, 0xb89c7d)
  portico(b, b.walls[9].f, false, b.walls[9].width)
  pavilionRoof(b, false)
}

export function lazenby(b: Site) {
  residence(b, true)
  b.block(0.05, -0.14, 28.73, 21.08, 13.85, 14.58, buff)
  portico(b, b.walls[7].f, true, b.walls[7].width)
  pavilionRoof(b, true)
  b.entry(b.walls[19].f, 0, '', 0.016, 0.17)
  b.s.roof.box(b.frame, -13.29, -0.091, -16.99, 3.81, 1.04, 4.02, cement)
  b.core.box(b.frame, -13.56, 9.26, -16.99, 3.06, 16.67, 4.06, metal)
}
