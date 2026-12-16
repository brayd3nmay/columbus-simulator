import { CatmullRomCurve3, Vector3 } from 'three'
import { Hall, brass, copper, cream, gold, iron, pi, steel, tar, tau, wood, type P } from './hall'
import { arch } from './galleries'
import { lettering } from './art'

export const top = 1.34
export const drum = top + 0.35
export const drumZ = -3.32

function audio(h: Hall, x: number, y: number, z: number, w: number, ht: number, d: number) {
  h.box(0x151518, x, y, z, w, ht, d)
  h.box(0x262833, x, y, z + d * 0.5, w * 0.93, ht * 0.894, 0.024)
  for (let i = -4; i <= 4; i++) h.box(tar, x, y + i * 0.092 * ht, z + d * 0.5 + 0.014, w * 0.9, 0.014, 0.014)
  h.box(steel, x + w * 0.25, y - ht * 0.35, z + d * 0.5 + 0.026, 0.097, 0.029, 0.014)
}

function instrument(h: Hall) {
  const cyan = 0x359ca2
  h.box(tar, 0, top + 0.17, drumZ, 3.41, 0.34, 2.31)
  for (const z of [drumZ - 0.98, drumZ + 1.14]) h.box(steel, 0, top + 0.303, z, 3.42, 0.07, 0.085)
  const rim = (x: number, y: number, z: number, r: number, c: number) => {
    h.strip(c, 22, (i, j) => [
      x + (r - 0.026 * j) * Math.cos((i * tau) / 22),
      y + (r - 0.026 * j) * Math.sin((i * tau) / 22),
      z,
    ])
  }
  // Kick drum with gilded double hoops and tension rods.
  const kick = drumZ + 0.63
  h.strip(cyan, 26, (i, j) => [
    0.37 * Math.cos((i * tau) / 26),
    drum + 0.371 + 0.37 * Math.sin((i * tau) / 26),
    kick + 0.461 * j,
  ])
  for (let i = 0; i < 22; i++) {
    const p = (j: number): P => [
      0.361 * Math.cos((j * tau) / 22),
      drum + 0.371 + 0.361 * Math.sin((j * tau) / 22),
      kick + 0.46,
    ]
    h.face(0xffcfac, [0, drum + 0.371, kick + 0.46], p(i), p(i + 1))
    if (i % 2 === 0) h.beam(steel, p(i), [p(i)[0], p(i)[1], kick], 0.014)
  }
  rim(0, drum + 0.371, kick + 0.47, 0.385, steel)
  rim(0, drum + 0.371, kick + 0.48, 0.237, copper)
  for (const [x, r, z, y] of [
    [-0.51, 0.19, 0.26, 0.59],
    [0.58, 0.239, 0.1, 0.46],
    [-0.25, 0.157, 0.49, 0.87],
    [0.19, 0.17, 0.49, 0.85],
  ]) {
    const a = drum + y
    h.cylinder(cyan, x, a, drumZ + z, r, 0.27)
    h.cylinder(cream, x, a + 0.143, drumZ + z, r, 0.018)
    h.cylinder(steel, x, a - 0.14, drumZ + z, r + 0.009, 0.031)
    h.cylinder(steel, x, a * 0.5 + drum * 0.5, drumZ + z, 0.015, y)
    for (let i = 0; i < 6; i++)
      h.cylinder(steel, x + r * Math.cos((tau * i) / 6), a, drumZ + z + r * Math.sin((tau * i) / 6), 0.01, 0.28)
  }
  for (const [x, z, y, r] of [
    [-0.85, 0.14, 0.91, 0.193],
    [0.91, 0.36, 1.22, 0.283],
    [-0.83, 0.74, 1.26, 0.246],
    [0.67, -0.23, 1.13, 0.24],
  ]) {
    const a = drumZ + z
    h.cylinder(steel, x, drum + y / 2, a, 0.016, y + 0.05)
    for (let i = 0; i < 3; i++)
      h.beam(
        steel,
        [x, drum + 0.24, a],
        [x + 0.23 * Math.cos((i * tau) / 3), drum, a + 0.23 * Math.sin((i * tau) / 3)],
        0.014,
      )
    h.strip(brass, 32, (i, j) => [
      x + r * Math.cos((i * pi) / 16) * j,
      drum + y - 0.05 * j,
      a + r * Math.sin((i * pi) / 16) * j,
    ])
    h.cylinder(gold, x, drum + y - 0.013, a, 0.056, 0.044)
  }
}

function truss(h: Hall, z: number, y: number, w: number) {
  for (const v of [-1, 1]) {
    for (const u of [-1, 1]) h.box(steel, 0, y + v * 0.145, z + u * 0.168, w, 0.045, 0.045)
    const n = Math.round(w / 0.32)
    for (let i = 0; i < n; i++) {
      const x = w * (i / n - 0.5),
        q = i % 2 ? 0.145 : -0.145
      h.beam(steel, [x, y + q, z + v * 0.168], [x + w / n, y - q, z + v * 0.168], 0.017)
    }
  }
  for (const x of [-0.38 * w, 0.38 * w]) {
    h.cylinder(iron, x, (12 + y) / 2, z, 0.033, 12 - y)
    h.box(tar, x, y + 0.28, z, 0.35, 0.25, 0.37)
  }
}

export function stage(h: Hall) {
  h.box(0x4a4657, 0, 6, -6.12, 23.24, 12, 0.24)
  h.box(tar, 0, top / 2, -2.87, 23.16, top, 6.46)
  h.box(iron, 0, top - 0.03, 0.34, 13.96, 0.06, 0.21)
  h.box(0x2f2225, 0, 6, -6.37, 23.18, 12, 0.33)
  h.box(tar, 0, 11.11, -0.57, 23.31, 2.13, 0.54)
  h.box(wood, 0, 9.18, -4.64, 13.47, 0.71, 0.45)
  arch(h, 0, 5.76, -0.12, 6.86, 3.72, true)
  h.rail([-5.36, 0.03, 1.21], [5.36, 0.03, 1.21], 1.07)
  for (const side of [-1, 1]) {
    h.box(iron, side * 11.55, 6, -3.05, 0.26, 12.06, 6.14)
    h.box(wallColor, side * 9.3, 5.76, -0.53, 4.75, 11.54, 0.63)
    h.box(tar, side * 9.21, 4.6, -0.15, 3.73, 7.4, 0.32)
    h.box(wood, side * 7.08, 3.54, -0.03, 0.49, 4.44, 0.24)
    h.box(gold, side * 7.08, 3.54, 0.113, 0.43, 4.44, 0.052)
    for (let i = -1; i <= 1; i++) h.box(i ? brass : copper, side * 7.08 + i * 0.153, 3.54, 0.16, 0.036, 4.45, 0.046)
    for (let i = 0; i < 15; i++) h.fruit(brass, side * 7.08, 1.56 + i * 0.28, 0.18, 0.109, 0.087, 0.049)
    arch(h, side * 9.26, 6, 0.22, 1.24, 2.11)
    for (let j = 0; j < 8; j++) {
      h.box(j === 7 ? gold : wood, side * 9.21, 4.3 + j * 0.22, 0.137, 2.28, 0.129, 0.17)
      for (let i = 0; i < 10; i++)
        h.fruit(brass, side * (8.19 + i * 0.221), 4.3 + j * 0.22, 0.26, 0.048, 0.048, 0.035)
    }
    h.box(cream, 4.71 * side, 4.84, -4.7, 0.78, 7.04, 0.77)
    for (let i = -2; i <= 2; i++) h.box(0xb4a999, 4.71 * side + i * 0.125, 4.84, -4.28, 0.038, 6.94, 0.09)
    for (const y of [1.48, 7.9, 8.29]) h.box(brass, 4.71 * side, y, -4.71, 1.12, 0.19, 1.01)
    h.rail([5.36 * side, 0.02, 1.21], [8.38 * side, 0.64, 0.64], 0.93)
    // Side legs of the black stage curtains and brass reveal. Fold thickness
    // remains visible from either side of the wraparound balcony.
    for (let j = 0; j < 42; j++) {
      const fold = (i: number, y: number): P => [
        side * (5.12 + i * 0.046),
        y,
        -2.88 + 0.12 * Math.sin(0.85 * i + y * 0.03),
      ]
      h.face(j % 7 < 3 ? 0x160d18 : 0x321520, fold(j, top), fold(j + 1, top), fold(j + 1, 8.94), fold(j, 8.94))
    }
    for (let j = 0; j < 3; j++) {
      const x = side * (7.56 + j * 0.086)
      h.box(j === 1 ? copper : gold, x, 3.67, 0.076, 0.072, 4.21, 0.113)
    }
    for (let i = 0; i < 48; i++) {
      const arc = (j: number, r: number, z: number): P => {
        const a = (pi * 0.5 * j) / 48
        return [side * Math.cos(a) * (6.87 + r), 5.76 + Math.sin(a) * (3.72 + r), z]
      }
      const v = arc(i, 0, -0.128),
        u = arc(i + 1, 0, -0.128)
      h.face(0x221824, v, u, [u[0], 10.35, -0.129], [v[0], 10.35, -0.129])
      h.face(0x1e1a28, v, u, [u[0], u[1], -2.62], [v[0], v[1], -2.62])
      h.face(0x682e27, arc(i, 0.36, 0.02), arc(i + 1, 0.36, 0.02), arc(i + 1, 0.87, 0.02), arc(i, 0.87, 0.02))
      h.beam(brass, arc(i, 0.397, 0.087), arc(i + 1, 0.397, 0.087), 0.029)
      h.beam(gold, arc(i, 0.837, 0.076), arc(i + 1, 0.837, 0.076), 0.064)
      const origin = arc(i + 0.5, 0.64, 0.063)
      h.fruit(i % 2 ? gold : brass, ...origin, 0.094, 0.146, 0.051, (pi * 0.5 * i) / 48)
      if (i % 4 === 0) {
        const [x, y, z] = arc(i, 0.47, 0.145)
        h.lamp(0xffad38, x, y, z, 0.044, 0.54)
      }
    }
    // Flown PA hangs over a pair of floor subs. Four angled wedge monitors.
    for (let i = 0; i < 6; i++) audio(h, side * 5.82, 5.89 - i * 0.432, -0.13 + 0.037 * i, 0.88, 0.412, 0.62)
    for (let i = 0; i < 2; i++) audio(h, side * 5.71, top + 0.38 + i * 0.75, -0.34, 1.06, 0.72, 0.89)
    h.cylinder(iron, side * 5.81, 6.85, -0.2, 0.026, 1.7)
    for (let i = 0; i < 2; i++) {
      const x = side * (1.03 + i * 2.14)
      h.box(tar, x, top + 0.167, 0.023, 0.84, 0.26, 0.48, h.matte, 0, -0.49)
      h.box(iron, x, top + 0.236, 0.152, 0.774, 0.15, 0.178, h.matte, 0, -0.49)
    }
    for (let j = 0; j < 2; j++) audio(h, side * 4.02, top + 0.36 + j * 0.76, -3.18, 0.95, 0.71, 0.67)
    for (let j = 0; j < 5; j++)
      h.box(0xff9438, side * (3.73 + j * 0.062), top + 1.31, -2.826, 0.025, 0.025, 0.025, h.lit)
  }
  truss(h, 0.31, 7.87, 14.83)
  truss(h, -4, 7.56, 10.36)
  for (let i = -11; i <= 11; i++) {
    const x = i * 0.556
    h.cylinder(iron, x, 7.54, 0.27, 0.024, 0.41)
    h.box(tar, x, 7.25, 0.29, 0.34, 0.49, 0.39, h.matte, 0, -0.41)
    const c = i % 2 ? 0xf3c694 : 0x7cd9ff
    h.lamp(c, x, 7.048, 0.446, 0.101, 1.21)
  }
  instrument(h)
  // Vintage poly keyboard on a double X stand.
  const keyX = 3.59,
    keyZ = -1.16
  for (const side of [-1, 1]) {
    const z = keyZ + 0.164 * side
    h.beam(steel, [keyX - 0.57, top, z], [keyX + 0.47, top + 0.93, z], 0.026)
    h.beam(iron, [keyX + 0.57, top, z], [keyX - 0.47, top + 0.93, z], 0.027)
  }
  h.box(0xbb3129, keyX, top + 0.941, keyZ, 1.52, 0.146, 0.421)
  h.box(cream, keyX, top + 1.025, keyZ - 0.024, 1.26, 0.04, 0.26)
  for (let i = 0; i < 34; i++) {
    const x = keyX - 0.591 + i * 0.036
    if (i % 7 !== 2 && i % 7 !== 6) h.box(tar, x, top + 1.058, keyZ + 0.043, 0.019, 0.027, 0.133)
    h.box(iron, x, top + 1.048, keyZ - 0.05, 0.003, 0.009, 0.166)
  }
  const banner = lettering('N E W P O R T', 'M U S I C    H A L L   •   C O L U M B U S', '#e08f41')
  h.box(tar, 0, 10.44, 0.192, 5.21, 1.17, 0.57)
  h.sign(banner, 0, 10.44, 0.501, 4.89, 1.04)
  // Stage cable runs, flight cases, boom stands and front lighting.
  for (const side of [-1, 1]) {
    const center = side < 0 ? -2.55 : 1.67
    const origin: P = [center - 0.29, top, -0.62]
    h.cylinder(iron, origin[0], top + 0.74, origin[2], 0.017, 1.48)
    for (let j = 0; j < 3; j++) {
      h.beam(
        iron,
        [origin[0], top + 0.18, origin[2]],
        [origin[0] + 0.31 * Math.cos((j * tau) / 3), top + 0.016, origin[2] + 0.31 * Math.sin((j * tau) / 3)],
        0.017,
      )
    }
    h.beam(steel, [origin[0] - 0.112, top + 1.36, origin[2] + 0.093], [center, top + 1.56, -0.81], 0.013)
    h.beam(iron, [center, top + 1.56, -0.81], [center, top + 1.59, -0.972], 0.029)
    h.fruit(steel, center, top + 1.59, -0.969, 0.046, 0.047, 0.073)
    const path = new CatmullRomCurve3(
      [
        [origin[0], top + 0.023, -0.62],
        [center - 0.72, top + 0.023, -0.31],
        [side * 3.76, top + 0.023, -0.49],
        [side * 4.81, top + 0.023, -1.1],
        [side * 4.92, top + 0.023, -2.24],
        [side * 3.98, top + 0.023, -2.84],
      ].map((p) => new Vector3(...p)),
    )
    const pts = path.getPoints(32)
    for (let j = 0; j < pts.length - 1; j++) h.beam(0x070811, pts[j].toArray(), pts[j + 1].toArray(), 0.014)
    for (let j = 0; j < 3; j++) {
      const x = side * (1.87 + j * 1.35)
      h.box(iron, x, top + 0.08, 0.254, 0.42, 0.121, 0.15)
      for (let i = -3; i <= 3; i++)
        h.box(side < 0 ? 0x82edff : 0xff8866, x + i * 0.049, top + 0.137, 0.28, 0.031, 0.019, 0.053, h.lit)
    }
  }
}
const wallColor = 0x362635
