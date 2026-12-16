import { Studio, gold, brass, bronze, glint, ivory, pi, tau, type Point } from './studio'
import type { Finishes } from './patterns'

// A cusped arch made of curved, tangent sections with stepped gilt archivolts.
export function arch(s: Studio, m: Finishes, x: number, y: number, z: number, w: number, h: number) {
  const shape = [
    [0, 1],
    [0.13, 0.98],
    [0.27, 0.91],
    [0.39, 0.76],
    [0.42, 0.64],
    [0.55, 0.66],
    [0.65, 0.63],
    [0.74, 0.54],
    [0.8, 0.4],
    [0.82, 0.29],
    [0.94, 0.25],
    [0.98, 0.13],
    [1, 0],
  ]
  const profile = [
    [0, 0, brass],
    [0.025, 0.05, glint],
    [0.05, 0.11, gold],
    [0.069, 0.09, bronze],
    [0.13, 0.06, brass],
    [0.145, 0.09, gold],
    [0.163, 0.08, glint],
    [0.176, 0.06, brass],
    [0.196, -0.03, bronze],
  ]
  function v(i: number, k: number, side: number): Point {
    const [a, b] = shape[i],
      [scale, d] = profile[k]
    return [x + side * w * a * (1 - scale), y + h * b * (1 - scale), z + w * d]
  }
  for (const side of [-1, 1]) {
    for (let i = 1; i < shape.length; i++) {
      s.texture(m.brocade, () => {
        const uv = (j: number): [number, number] => [w * shape[j][0], h * shape[j][1]]
        const behind = (j: number): Point => {
          const p = v(j, profile.length - 1, side)
          return [p[0], p[1], z - 0.11 * w]
        }
        s.tri([x, y, z - 0.11 * w], behind(i - 1), behind(i), 0xffca96, 0.98, [0, 0], uv(i - 1), uv(i))
      })
      for (let k = 0; k < profile.length - 1; k++) {
        s.quad(v(i - 1, k, side), v(i, k, side), v(i, k + 1, side), v(i - 1, k + 1, side), profile[k][2])
      }
    }
  }
  medallion(s, x, y + 0.36 * h, z, 0.22 * w)
}

export function medallion(s: Studio, x: number, y: number, z: number, r: number) {
  function petal(a: number, u: number, relief: number): Point {
    return [x + Math.cos(a) * u * r, y + Math.sin(a) * u * r, z + r * relief]
  }
  for (let i = 0; i < 12; i++) {
    const t = (i * pi) / 6
    const p = petal(t, 0.25, 0.1),
      q = petal(t - 0.18, 0.59, 0.12),
      u = petal(t, 0.97, 0.21)
    const v = petal(t + 0.18, 0.59, 0.12),
      tip = petal(t, 0.69, 0.37)
    s.tri(p, q, tip, brass)
    s.tri(q, u, tip, glint)
    s.tri(u, v, tip, gold)
    s.tri(v, p, tip, bronze)
  }
  s.orb(x, y, z + 0.1 * r, r * 0.31, r * 0.36, gold, 1, 6)
}

export function pilaster(
  s: Studio,
  m: Finishes,
  x: number,
  base: number,
  z: number,
  r: number,
  h: number,
  twisted = false,
) {
  // Brass and ivory capitals with an optional spiral strip around the shaft.
  const profile: [number, number][] = [
    [0, 1.65],
    [0.12, 1.65],
    [0.22, 1.43],
    [0.29, 1.54],
    [0.47, 1.2],
    [0.83, 1.2],
    [1.03, 1.46],
    [1.19, 1.42],
    [1.36, 1.12],
    [1.57, 1.07],
    [h - 1.38, 0.87],
    [h - 1.28, 1.08],
    [h - 1.15, 1.13],
    [h - 1, 1.42],
    [h - 0.57, 1.59],
    [h - 0.46, 1.71],
    [h - 0.31, 1.57],
    [h - 0.16, 1.84],
    [h, 1.84],
  ]
  s.lathe(
    x,
    z,
    profile.map(([y, u]) => [base + y, r * u]),
    twisted ? brass : ivory,
    10,
    0.85,
  )
  for (const f of [1.03, h - 1.15, h - 0.46]) {
    const radius = f === h - 0.46 ? 1.77 : 1.52
    s.lathe(
      x,
      z,
      [
        [base + f, r * radius],
        [base + f + 0.057, r * radius],
      ],
      glint,
      10,
    )
  }
  s.box(x, base + h - 0.19, z, r * 3.5, 0.19, r * 3.5, gold)
  s.box(x, base, z, r * 3.36, 0.17, r * 3.36, bronze)
  if (twisted) {
    const point = (k: number, d: number): Point => {
      const t = k / 96,
        u = t * 6 * tau + d
      return [x + r * 1.1 * Math.cos(u), base + 1.5 + t * (h - 3), z + r * 1.1 * Math.sin(u)]
    }
    for (let k = 0; k < 96; k++) {
      for (const shift of [0, pi]) {
        s.quad(point(k, shift), point(k + 1, shift), point(k + 1, shift + 0.86), point(k, shift + 0.86), glint)
        s.quad(
          point(k, shift + 0.86),
          point(k + 1, shift + 0.86),
          point(k + 1, shift + 1.17),
          point(k, shift + 1.17),
          bronze,
        )
      }
    }
  }
  s.texture(m.filigree, () => s.panel(x, base + 0.21, z + r * 1.415, r * 1.59, 0.78, 0xffe3ac))
  medallion(s, x, base + h - 0.69, z + r * 1.54, r * 0.89)
}

// Swags taper to gathered corners. Fold thickness and scalloped fringes
// are geometric, so the drapes keep their shape when viewed from below.
export function swag(
  s: Studio,
  x: number,
  y: number,
  z: number,
  width: number,
  drop: number,
  scarlet = true,
  segments = 42,
) {
  const point = (i: number, v: number): Point => {
    const t = i / segments,
      a = t * pi
    const h = Math.max(0, Math.sin(a)) ** 0.55
    const off = 0.047 * drop * Math.sin(v * 9 * pi)
    return [x + (t - 0.5) * width, y - drop * (0.05 + (0.2 + 0.8 * v) * h), z + h * (drop * 0.083 + off)]
  }
  const size = segments === 42 ? 16 : 9
  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < size; j++) {
      const v = j / size,
        u = (j + 1) / size
      const c = j === size - 1 ? glint : scarlet ? 0xa5101c : 0xcb7337
      s.quad(point(i, v), point(i + 1, v), point(i + 1, u), point(i, u), c, 0.78 + 0.19 * Math.cos(v * 9 * pi))
    }
    if (segments === 42) {
      const a = point(i, 1),
        b = point(i + 0.54, 1)
      s.tri(a, b, [a[0], a[1] - 0.095, a[2]], gold)
    }
  }
}

export function candles(s: Studio, x: number, y: number, z: number, large = false) {
  const radius = large ? 0.44 : 0.24
  s.rod([x, y - 0.55, z - 0.19], [x, y - 0.13, z], 0.062, gold)
  for (let i = -1; i <= 1; i++) {
    const u = x + i * radius,
      h = y + 0.16 * (1 - Math.abs(i))
    s.rod([x, y - 0.16, z], [u, h, z], 0.034, glint)
    s.lathe(
      u,
      z,
      [
        [h - 0.06, 0.05],
        [h, 0.12],
        [h + 0.055, 0.08],
        [h + 0.22, 0.049],
      ],
      gold,
      6,
    )
    s.orb(u, h + 0.28, z, 0.061, 0.117, 0xffeaa1, 3.5, 6)
    s.glow(u, h + 0.31, z + 0.08, 1.17, 0.96)
  }
  s.glow(x, y + 0.24, z + 0.18, 3.6, 0.39)
}
