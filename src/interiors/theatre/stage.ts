import { Studio, brass, bronze, glint, gold, ivory, pi, tau, type Point } from './studio'
import { arch, candles, medallion, pilaster, swag } from './carving'
import type { Finishes } from './patterns'

function curtain(s: Studio) {
  // Pleated alternating panels inspired by the historic house curtain.
  const width = 17.8,
    n = 11 * 32
  const pleat = (i: number, h: number): Point => {
    const x = (i / n - 0.5) * width
    const wave = 0.095 * Math.sin((tau * i) / 8) + 0.038 * Math.sin(i * 0.195 + h * 0.14)
    return [x, h, 0.29 + wave]
  }
  for (let i = 0; i < n; i++) {
    const p = i % 32,
      c = p === 0 || p === 31 ? glint : Math.floor(i / 32) % 2 ? 0xd7923b : 0xb24621
    const lit = 0.81 + 0.19 * Math.cos((i * tau) / 8)
    for (const [a, b, u, v] of [
      [1.25, 2.7, 0.72, 1.44],
      [2.7, 6.9, 1.44, 1.12],
      [6.9, 10.4, 1.12, 0.83],
      [10.4, 13.6, 0.83, 0.23],
    ]) {
      s.quad(pleat(i, a), pleat(i + 1, a), pleat(i + 1, b), pleat(i, b), c, u * lit, v * lit)
    }
    if (p !== 0 && p !== 31) {
      const t = i % 4
      const off = 0.0017
      const border = (y: number): Point => {
        const q = pleat(i + t * 0.01, y)
        return [q[0], q[1], q[2] + off]
      }
      const next = (y: number): Point => {
        const q = pleat(i + 1, y)
        return [q[0], q[1], q[2] + off]
      }
      const h = 8.69 + Math.cos((i * tau) / 32) * 0.375
      s.tri(border(h), next(h), border(h + 0.063), gold, 0.92)
    }
    s.quad(pleat(i, 1.27), pleat(i + 1, 1.27), pleat(i + 1, 1.48), pleat(i, 1.48), glint)
  }
  s.panel(0, 10.16, 0.466, 17.86, 3.85, 0x80111a, 0.72, 0.46)
  for (const side of [-1, 1]) {
    swag(s, 4.35 * side, 13.78, 0.56, 8.9, 4.24)
    swag(s, 4.3 * side, 13.87, 0.99, 8.75, 1.49)
    medallion(s, 4.4 * side, 12.63, 1.12, 0.47)
    s.rod([4.4 * side, 12.62, 1.27], [4.4 * side, 11.48, 1.37], 0.025, glint)
    s.lathe(
      4.4 * side,
      1.37,
      [
        [11.03, 0.12],
        [11.38, 0.052],
        [11.46, 0.08],
        [11.53, 0.012],
      ],
      gold,
      8,
    )
    s.orb(4.4 * side, 11.51, 1.37, 0.076, 0.097, glint)
  }
  swag(s, 0, 14.46, 1.21, 3.75, 3.08)
  swag(s, 0, 14.68, 1.52, 4.09, 1.49)
}

function organ(s: Studio) {
  // Ivory console and two banks of manual keys.
  s.local(-6.58, 1.61, 0.32, () => {
    s.box(0, 1.28, 0, 2.18, 0.24, 1.54, ivory)
    s.box(0, 1.46, -0.25, 1.96, 0.92, 0.72, 0xf4e8cf)
    s.box(0, 1.89, 0.12, 1.76, 0.36, 0.14, 0x402016)
    for (const side of [-1, 1]) {
      s.box(side * 0.92, 1.48, 0.06, 0.21, 1.09, 0.81, ivory)
      s.box(side * 0.92, 2.54, 0.07, 0.25, 0.08, 0.85, glint)
      s.box(side * 0.93, 1.54, 0.42, 0.25, 0.14, 0.14, gold)
    }
    s.box(0, 2.37, -0.22, 2.2, 0.14, 0.89, ivory)
    for (let j = 0; j < 3; j++) {
      const y = 2.11 - j * 0.106
      s.box(0, y, 0.27 + j * 0.12, 1.61, 0.04, 0.15, 0xffffdd)
      for (let i = 0; i < 34; i++) {
        const x = i * 0.047 - 0.775
        if (i % 7 !== 2 && i % 7 !== 6) s.box(x, y + 0.04, 0.22 + j * 0.12, 0.022, 0.02, 0.082, 0x1c1216)
        s.panel(x, y, 0.347 + j * 0.12, 0.0035, 0.04, bronze)
      }
    }
    // Stops, key cheeks and gold-edged bench on the theatre organ console.
    for (let i = -14; i <= 14; i++) {
      const x = i * 0.051
      s.box(x, 2.252, 0.197, 0.039, 0.083, 0.066, i % 4 === 0 ? 0x631413 : ivory)
    }
    for (const side of [-1, 1]) {
      s.box(side * 0.921, 1.69, 0.468, 0.176, 0.8, 0.03, gold)
      s.box(side * 0.921, 1.73, 0.487, 0.132, 0.73, 0.023, ivory)
      medallion(s, side * 0.921, 2.34, 0.511, 0.075)
      s.box(side * 0.921, 2.44, 0.48, 0.212, 0.05, 0.098, glint)
    }
    s.box(0, 1.78, 0.65, 1.1, 0.12, 0.29, 0x6f1514)
    s.box(0, 1.754, 0.65, 1.13, 0.032, 0.32, gold)
    for (const side of [-1, 1]) s.box(side * 0.48, 1.48, 0.61, 0.055, 0.32, 0.29, gold)
  })
}

export function stage(s: Studio, m: Finishes) {
  s.texture(m.brocade, () => s.panel(0, 0, -0.21, 36, 22, 0xffffff, 1, 1, 21, 14))
  s.box(0, 0, 0.73, 20.7, 1.27, 3.6, 0x321413)
  s.box(0, 1.19, 0.74, 20.95, 0.075, 3.7, 0xab6435)
  s.box(0, 1.247, 1.38, 20.98, 0.043, 2.49, 0xad6742)
  for (let j = -9; j <= 9; j++) {
    s.texture(m.panel, () => s.panel(j * 1.075, 0.18, 2.545, 1, 0.84, 0x9d7257))
    s.box(j * 1.075, 1.27, 0.79, 0.41, 0.05, 0.21, bronze)
    s.box(j * 1.075, 1.31, 0.74, 0.31, 0.029, 0.085, 0xffdd94, 2.3)
    s.glow(j * 1.075, 1.43, 0.81, 1.29, 0.35)
  }
  curtain(s)
  organ(s)
  // Proscenium cap, traceried tympanum, finials and spiral columns.
  s.texture(m.filigree, () => s.panel(0, 13.85, 0.36, 20.3, 2.8, 0xffde91, 1.17, 0.88, 11, 1.5))
  for (const [y, r, z, h, c] of [
    [13.48, 20.8, 0.92, 0.14, gold],
    [13.64, 20.7, 0.86, 0.19, glint],
    [13.84, 20.5, 0.68, 0.13, bronze],
    [14, 20.4, 0.57, 0.15, brass],
    [16.43, 20.66, 0.66, 0.12, glint],
    [16.55, 20.85, 0.67, 0.22, gold],
    [16.77, 21, 0.8, 0.15, glint],
  ]) {
    s.box(0, y, z, r, h, 0.47, c)
  }
  for (let j = -3; j <= 3; j++) {
    if (!j) continue
    medallion(s, j * 2.52, 15.24, 0.69, 1.03)
  }
  s.texture(m.damask, () => s.panel(0, 16.92, -0.08, 20.8, 5.08, 0xff9943, 0.99, 0.66, 14, 3.4))
  arch(s, m, 0, 14.32, 1.07, 3.55, 5.16)
  s.orb(0, 16.79, 1.16, 0.74, 0.94, bronze)
  medallion(s, 0, 16.97, 1.91, 0.63)
  for (const side of [-1, 1]) {
    pilaster(s, m, side * 9.26, 1.27, 1.03, 0.39, 12.52, true)
    pilaster(s, m, side * 10.14, 0.01, 0.81, 0.39, 16.84)
    s.box(side * 9.64, 13.84, 0.94, 1.83, 2.69, 0.64, brass)
    s.texture(m.panel, () => s.panel(side * 9.64, 14.05, 1.27, 1.54, 2.24, 0xffe4bf))
    s.orb(side * 9.57, 17.43, 0.83, 0.39, 0.66, gold)
    candles(s, side * 9.66, 14.72, 1.83, true)
    for (let i = 0; i < 3; i++) {
      s.panel(side * (10.86 + i * 2.11), 0, -0.14, 3, 22, 0x67371e)
    }
    // Angled organ screens framing either side of the stage.
    s.local(side * 14.04, 3.55, -side * 0.693, () => {
      s.texture(m.damask, () => s.panel(0, 0, 0, 10.12, 21.96, 0xffe9be, 0.85, 1.1, 7, 14))
      s.texture(m.brocade, () => s.panel(0, 0, 0.06, 7.9, 13.67, 0xffe7cf, 1, 0.98, 7, 9))
      for (let i = 0; i < 100; i++) {
        const p = (i: number, y: number): Point => [(i / 100 - 0.5) * 5.31, y, 0.28 + 0.11 * Math.sin(i * 0.811)]
        s.quad(p(i, 3.64), p(i + 1, 3.64), p(i + 1, 12.84), p(i, 12.84), 0xd49145, 0.69, 0.97)
      }
      for (let i = 0; i < 50; i++) {
        const x = i * 0.053
        const t = (i: number, y: number, side: number): Point => {
          const f = i / 50
          return [
            side * (0.02 + 2.65 * f + 1.97 * (1 - y) ** 3 * (1 - f)),
            5.07 + 7.52 * y - 0.97 * Math.sin(f * pi) ** 0.54 * (1 - y),
            0.53 + 0.102 * Math.sin(i * 0.713 + y * 2),
          ]
        }
        for (const side of [-1, 1]) {
          const a = side * 2.39
          if (i === 0) {
            s.rod([a, 5.16, 0.66], [side * 1.79, 4.41, 0.69], 0.05, glint)
            s.orb(side * 1.79, 4.32, 0.69, 0.126, 0.19, gold)
          }
          for (let k = 0; k < 6; k++) {
            s.quad(
              t(i, k / 6, side),
              t(i + 1, k / 6, side),
              t(i + 1, (k + 1) / 6, side),
              t(i, (k + 1) / 6, side),
              i === 0 ? glint : 0xeea354,
              0.68 + 0.18 * Math.sin(x * 13.46),
            )
          }
        }
      }
      for (const u of [-1, 1]) {
        pilaster(s, m, u * 2.94, 1.58, 0.57, 0.34, 11.06, true)
        pilaster(s, m, u * 3.74, 0.19, 0.41, 0.26, 13.83, true)
        swag(s, u * 1.37, 12.56, 0.73, 2.73, 1.07, false, 19)
        candles(s, u * 3.18, 12.96, 1.27)
      }
      s.box(0, 2.78, 0.51, 6.1, 0.21, 0.92, brass)
      s.texture(m.rail, () => s.panel(0, 2.99, 1.04, 6.21, 0.86, 0xffe3b2, 1.24, 1.05, 7))
      s.box(0, 3.85, 0.53, 6.28, 0.14, 1.21, glint)
      s.box(0, 12.35, 0.45, 7.53, 0.35, 1, gold)
      arch(s, m, 0, 12.6, 0.66, 3.92, 5.97)
      medallion(s, 0, 14.85, 1.21, 1.09)
      arch(s, m, 0, 12.65, 1.12, 1.36, 2.03)
      s.texture(m.filigree, () => s.panel(0, 0.01, 0.11, 6.06, 2.9, 0xffdaa9, 0.42, 0.86, 4, 2))
    })
  }
}
