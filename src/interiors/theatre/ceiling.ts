import { Studio, gold, brass, bronze, glint, ivory, pi, tau, type Point } from './studio'
import type { Finishes } from './patterns'

const center = 12.55
const lamp = 0xffeeb4

// The central ruby-and-crystal fixture spans approximately 6.4 m vertically.
function chandelier(s: Studio) {
  const main = (profile: [number, number][], color: number, gain = 1) =>
    s.lathe(0, center, profile, color, 28, gain)
  main(
    [
      [16.64, 0.03],
      [17.52, 0.12],
      [18.31, 0.32],
      [19.23, 0.24],
      [20.17, 0.16],
      [22.98, 0.14],
    ],
    brass,
  )
  main(
    [
      [17.22, 0.08],
      [17.47, 0.26],
      [17.55, 0.46],
      [17.92, 0.64],
      [18.19, 0.7],
      [18.48, 0.5],
      [18.57, 0.28],
    ],
    0xca251b,
    1.4,
  )
  main(
    [
      [18.8, 0.16],
      [18.91, 0.45],
      [19.16, 0.58],
      [19.55, 0.63],
      [19.68, 0.44],
      [19.84, 0.13],
    ],
    0xbb1f13,
    1.68,
  )
  main(
    [
      [20, 0.46],
      [20.3, 0.31],
      [20.8, 0.23],
      [21.31, 0.31],
      [21.7, 0.6],
      [21.73, 0.18],
      [22.98, 0.15],
    ],
    bronze,
  )
  main(
    [
      [22.44, 0.14],
      [22.65, 0.43],
      [22.78, 0.58],
      [22.87, 0.93],
      [23.05, 1.23],
    ],
    gold,
  )
  for (const [y, r] of [
    [16.8, 0.13],
    [17.2, 0.22],
    [17.56, 0.54],
    [18.14, 0.72],
    [18.48, 0.54],
    [18.78, 0.34],
    [18.99, 0.54],
    [19.64, 0.59],
    [19.93, 0.47],
    [20.31, 0.33],
    [21.62, 0.58],
    [21.76, 0.55],
    [22.51, 0.37],
  ]) {
    main(
      [
        [y - 0.085, r * 0.85],
        [y - 0.047, r],
        [y + 0.036, r],
        [y + 0.081, r * 0.9],
      ],
      gold,
      1.15,
    )
  }
  for (const [y, rad, count] of [
    [18.53, 1.8, 18],
    [20.09, 1.32, 12],
    [21.8, 0.57, 8],
  ]) {
    const scale = rad / 1.8
    for (let i = 0; i < count; i++) {
      const a = (i * tau) / count,
        co = Math.cos(a),
        si = Math.sin(a)
      function point(w: number, h: number): Point {
        return [co * rad * w, y + h * scale, center + si * rad * w]
      }
      const curve = [
        [0.2, 0],
        [0.41, -0.42],
        [0.65, -0.66],
        [0.84, -0.69],
        [0.98, -0.49],
        [1, -0.16],
      ]
      for (let j = 1; j < curve.length; j++) {
        const [u, v] = curve[j - 1],
          [q, w] = curve[j]
        s.rod(point(u, v), point(q, w), 0.049 * scale, gold, 5, 1.23)
      }
      const [x, h, z] = point(1, 0)
      s.lathe(
        x,
        z,
        [
          [h - 0.16 * scale, 0.042],
          [h - 0.12 * scale, 0.17 * scale],
          [h - 0.06 * scale, 0.15 * scale],
          [h, 0.072 * scale],
        ],
        gold,
        8,
      )
      s.lathe(
        x,
        z,
        [
          [h, 0.06 * scale],
          [h + 0.38 * scale, 0.057 * scale],
        ],
        ivory,
        7,
        1.6,
      )
      s.orb(x, h + 0.45 * scale, z, 0.077 * scale, 0.144 * scale, lamp, 4.7, 6)
      s.glow(x, h + 0.48 * scale, z, 1.47 * scale, 1.1)
      s.glow(x, h + 0.49 * scale, z, 3.2 * scale, 0.31)
      // Faceted pendants, each hanging from its own small bronze cradle.
      const [tx, ty, tz] = point(0.75, -0.665)
      s.lathe(
        tx,
        tz,
        [
          [ty - 0.5 * scale, 0],
          [ty - 0.34 * scale, 0.087 * scale],
          [ty - 0.21 * scale, 0.049],
          [ty, 0],
        ],
        0xffe2bb,
        5,
        i % 3 === 0 ? 2.5 : 1.2,
      )
      if (i % 2 === 0) s.glow(tx, ty - 0.34 * scale, tz, 0.58, 0.72)
      // Strings of crystals catch individual highlights rather than forming a solid ring.
      for (let j = 0; j < 7; j++) {
        const f = j / 7,
          theta = a + (tau * f) / count
        const drop = Math.sin(pi * f) * 0.32 * scale
        const x1 = Math.cos(theta) * rad,
          z1 = center + Math.sin(theta) * rad
        const y1 = y - 0.17 * scale - drop
        s.lathe(
          x1,
          z1,
          [
            [y1 - 0.06, 0],
            [y1, 0.048],
            [y1 + 0.06, 0],
          ],
          glint,
          4,
          (i + j) % 3 === 0 ? 3.1 : 1.15,
        )
      }
    }
  }
  for (let j = 0; j < 4; j++) {
    const h = 16.69 + j * 0.176
    s.orb(0, h, center, 0.078 + j * 0.026, 0.15, j % 2 ? 0x981609 : glint, 1.35)
    s.glow(0, h - 0.07, center, 0.71, 0.64)
  }
}

function octagram(s: Studio, m: Finishes) {
  const top = 23.04
  const spoke = (i: number, r: number, h: number): Point => {
    const k = i % 2 === 0 ? 1 : 0.765
    return [Math.cos((i * pi) / 8) * r * k, h, center + Math.sin((i * pi) / 8) * r * k]
  }
  const profile = [
    [8.62, top, brass],
    [8.62, 22.92, glint],
    [8.75, 22.92, gold],
    [8.86, 22.71, bronze],
    [9.04, 22.69, brass],
    [9.09, 22.57, gold],
    [9.26, 22.58, 0xffad43],
    [9.58, 21.85, glint],
    [9.76, 21.82, gold],
    [9.93, 21.61, brass],
    [10.14, 21.54, bronze],
    [10.34, 21.58, gold],
    [10.61, 21.58, glint],
    [10.72, 21.62, brass],
    [10.86, 21.88, glint],
    [11.04, 21.84, bronze],
    [11.5, 21.86, gold],
    [11.67, 21.93, bronze],
    [12.18, 21.99, brass],
  ]
  for (let i = 0; i < 16; i++) {
    const p = spoke(i, 8.62, top),
      q = spoke(i + 1, 8.62, top)
    s.texture(m.star, () =>
      s.tri(
        [0, top, center],
        p,
        q,
        0xffffff,
        1.31,
        [0.5, 0.5],
        [0.5 + p[0] / 17.24, 0.5 + (p[2] - center) / 17.24],
        [0.5 + q[0] / 17.24, 0.5 + (q[2] - center) / 17.24],
      ),
    )
    // The outer ceiling meets the recessed rosette along its actual outline.
    const edge = (k: number): Point => {
      const x = Math.cos((k * pi) / 8),
        z = Math.sin((k * pi) / 8)
      const r = 1 / Math.max(Math.abs(x), Math.abs(z))
      return [14 * x * r, 22, center + 12.55 * z * r]
    }
    const a = spoke(i, 12.18, 21.99),
      b = spoke(i + 1, 12.18, 21.99)
    const uv = (p: Point): [number, number] => [p[0] / 1.44, p[2] / 1.44]
    s.texture(m.damask, () =>
      s.quad(a, b, edge(i + 1), edge(i), 0xffffff, 0.98, 0.74, uv(a), uv(b), uv(edge(i + 1)), uv(edge(i))),
    )
    for (let j = 0; j < profile.length - 1; j++) {
      const [r, y, c] = profile[j],
        [t, z] = profile[j + 1]
      const band = (gain = 1) =>
        s.quad(
          spoke(i, r, y),
          spoke(i + 1, r, y),
          spoke(i + 1, t, z),
          spoke(i, t, z),
          c,
          gain,
          gain,
          [0, 0],
          [6, 0],
          [6, 1],
          [0, 1],
        )
      if (j === 15 || j === 10) s.texture(m.filigree, () => band(j === 15 ? 1.15 : 2.9))
      else band(j === 6 ? 2.15 : 1.08)
    }
    // Sawn-gold points and a dark lacquer reveal frame the luminous inset.
    const across = (f: number, r: number, h: number): Point => {
      const a = spoke(i, r, h),
        b = spoke(i + 1, r, h)
      return [a[0] * (1 - f) + b[0] * f, h, a[2] * (1 - f) + b[2] * f]
    }
    for (let k = 0; k < 7; k++) {
      const f = k / 7,
        g = (k + 1) / 7,
        t = (f + g) / 2
      const r = k === 0 || k === 6 ? 12.45 : 12.94
      const a = across(f, 11.56, 21.85),
        b = across(g, 11.56, 21.85)
      const tip = across(t, r, 21.96)
      s.tri(a, b, tip, bronze, 0.74)
      s.tri(across(f + 0.03, 11.65, 21.83), across(g - 0.03, 11.65, 21.83), across(t, r - 0.37, 21.91), gold)
      s.rod(a, tip, 0.025, brass)
      s.rod(b, tip, 0.025, glint)
    }
    const p1 = spoke(i, 11.36, 21.84),
      p2 = spoke(i + 1, 11.36, 21.84)
    for (let k = 0; k < 5; k++) {
      const f = k / 5,
        x = p1[0] * (1 - f) + p2[0] * f,
        z = p1[2] * (1 - f) + p2[2] * f
      s.lathe(
        x,
        z,
        [
          [21.76, 0],
          [21.78, 0.066],
          [21.84, 0.11],
        ],
        glint,
        6,
        2.2,
      )
      s.glow(x, 21.71, z, 0.68, 0.5)
    }
  }
}

// Curved transverse arches at the spring of the rear coffers and over the stage.
function crossArch(s: Studio, m: Finishes, rear: boolean) {
  for (const side of [-1, 1]) {
    const p = (i: number, t: number, offset: number): Point => {
      const theta = (Math.max(0, i - 14) * pi) / 40
      const x = side * (Math.min(14, i) + (4 - t) * Math.sin(theta))
      const z = rear ? 25.5 : 0.76 + 6.39 * (x / 18) ** 2
      return [x, 18 + (4 - t) * Math.cos(theta), z + offset]
    }
    for (let i = 0; i < 34; i++) {
      for (const b of [-1, 1]) {
        s.quad(p(i, 0, b * 0.16), p(i + 1, 0, b * 0.16), p(i + 1, 0.59, b * 0.16), p(i, 0.59, b * 0.16), bronze)
        for (const h of [0.056, 0.216, 0.465, 0.586]) {
          s.rod(p(i, h, b * 0.18), p(i + 1, h, b * 0.18), 0.057, h === 0.465 ? glint : gold, 5)
        }
        s.texture(m.filigree, () =>
          s.quad(
            p(i, 0.175, 0.172 * b),
            p(i + 1, 0.175, 0.172 * b),
            p(i + 1, 0.464, 0.172 * b),
            p(i, 0.464, 0.172 * b),
            0xffe4b9,
            1,
            1,
            [0, 0],
            [i < 14 ? 3 : 1, 0],
            [i < 14 ? 3 : 1, 1],
            [0, 1],
          ),
        )
      }
      s.quad(p(i, 0.59, -0.16), p(i + 1, 0.59, -0.16), p(i + 1, 0.59, 0.16), p(i, 0.59, 0.16), brass)
    }
  }
}

export function ceiling(s: Studio, m: Finishes) {
  octagram(s, m)
  chandelier(s)
  crossArch(s, m, false)
  crossArch(s, m, true)
  // Quarter-vaults sweep into the long side walls. A separate rear coffered
  // ceiling keeps the uppermost seats below rather than inside the cornice.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 16; i++) {
      const rib = (t: number, z: number): Point => [
        side * (14 + 4 * Math.sin((t * pi) / 32)),
        18 + 4 * Math.cos((t * pi) / 32),
        z,
      ]
      s.texture(m.damask, () =>
        s.quad(
          rib(i, 0),
          rib(i, 45.39),
          rib(i + 1, 45.39),
          rib(i + 1, 0),
          0xffe9bd,
          1,
          1,
          [0, i * 0.28],
          [30, i * 0.28],
          [30, (i + 1) * 0.28],
          [0, (i + 1) * 0.28],
        ),
      )
    }
  }
  s.texture(m.damask, () =>
    s.quad(
      [-14, 22, 25.1],
      [14, 22, 25.1],
      [14, 22, 45.39],
      [-14, 22, 45.39],
      0xffffff,
      0.67,
      0.82,
      [0, 0],
      [19, 0],
      [19, 13],
      [0, 13],
    ),
  )
  for (const z of [25.6, 31.6, 37.6, 43.6]) {
    s.box(0, 21.55, z, 29, 0.48, 0.78, bronze)
    s.box(0, 21.52, z, 29, 0.09, 0.54, gold)
    s.texture(m.filigree, () =>
      s.quad(
        [-14, 21.51, z - 0.2],
        [14, 21.51, z - 0.2],
        [14, 21.51, z + 0.2],
        [-14, 21.51, z + 0.2],
        0xffffff,
        1,
        1,
        [0, 0],
        [49, 0],
        [49, 1],
        [0, 1],
      ),
    )
  }
  for (const z of [28.6, 34.6, 40.6]) {
    for (let i = -2; i <= 2; i++) {
      const x = i * 5.6
      s.box(x, 21.73, z, 4.39, 0.27, 3.6, gold)
      s.box(x, 21.7, z, 4.13, 0.05, 3.42, bronze)
      s.box(x, 21.67, z, 3.91, 0.06, 3.08, 0xffad53, 2.1)
      s.texture(m.panel, () =>
        s.quad(
          [x - 1.8, 21.66, z - 1.4],
          [x + 1.8, 21.66, z - 1.4],
          [x + 1.8, 21.66, z + 1.4],
          [x - 1.8, 21.66, z + 1.4],
          0xffe9af,
          1.24,
        ),
      )
    }
  }
}
