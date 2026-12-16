import type { Hall } from './geometry'
import { storey, type Blocker } from './levels'
import { banner, sign } from './surfaces'

const pi = Math.PI
const brass = 0x52382a
const iron = 0x504b47
const white = 0xf6f4eb

function lantern(h: Hall, x: number, y: number, z: number, scale = 1) {
  const r = 0.155 * scale
  h.cyl(x, y, z, r, 1.16 * scale, 0xfffcde, true)
  for (const d of [-0.61, -0.5, 0.26, 0.44, 0.61]) {
    h.cyl(x, y + d * scale, z, r + 0.024, (Math.abs(d) > 0.57 ? 0.073 : 0.029) * scale, brass)
  }
  for (const d of [-1, 1]) {
    h.cyl(x + d * r, y, z, 0.015, 1.16 * scale, brass)
    h.cyl(x, y, z + d * r, 0.015, 1.16 * scale, brass)
  }
  for (const s of [-1, 1]) {
    h.glow(x, y, z + s * r * 1.14, 1.85 * scale, 3.5 * scale, s < 0 ? pi : 0)
    h.glow(x + s * r * 1.14, y, z, 1.85 * scale, 3.5 * scale, (s * pi) / 2)
  }
}

function chandelier(h: Hall, z: number) {
  h.cyl(0, 17.71, z, 0.38, 0.18, iron)
  h.cyl(0, 12.55, z, 0.26, 0.28, brass)
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6
    const x = 1.22 * Math.cos(a),
      v = 1.22 * Math.sin(a)
    h.beam(x, 12.55, z + v, 1.22 * Math.cos(a + pi / 6), 12.55, z + 1.22 * Math.sin(a + pi / 6), 0.079, brass)
    if (i % 2 === 0) {
      h.beam(0, 12.55, z, x, 12.55, z + v, 0.044, brass)
      h.beam(0.15 * x, 17.71, z + 0.15 * v, x, 12.58, z + v, 0.018, iron)
    }
    lantern(h, x, 11.66 + (i % 2) * 0.34, z + v, 1.23)
  }
}

function arch(h: Hall, z: number, r: number, base: number) {
  const n = 32
  for (let j = 0; j < n; j++) {
    const angle = ((j + 0.5) * pi) / n
    h.box(
      Math.cos(angle) * r,
      base + Math.sin(angle) * r,
      z,
      0.21,
      2 * r * Math.tan(pi / 2 / n) + 0.035,
      0.18,
      white
    ).rotation.z = angle
  }
}

export function atrium(h: Hall, block: Blocker) {
  const red = banner(true),
    gray = banner(false)
  const thirdFloor = sign('Third-floor gallery', '#81132b')
  for (const s of [-1, 1]) {
    // Sloping roof panels and the clerestories above the side galleries.
    h.box(3.35 * s, 17.13, 0, 6.93, 0.18, 56, 0xfefefa).rotation.z = -s * 0.26
    h.box(9 * s, 15.53, 0, 6, 0.21, 56, 0xf3ebdb)
    h.box(6.84 * s, 16.12, 0, 0.22, 1.2, 56, 0xe9f8ff, true)
    for (let v = -28; v <= 28; v += 2) h.box(6.72 * s, 16, v, 0.2, 1.4, 0.095, white)
    for (let v = 1; v <= 22; v++) h.box(v * 0.29 * s, 17.902 - v * 0.0772, 0, 0.019, 0.031, 56, 0xbfbbac)
    for (let z = -20; z <= 20; z += 8) {
      const x = 6.14 * s
      h.box(x, 2.24, z, 1.02, 4.48, 1.02, 0x482a27)
      h.box(x, 0.32, z, 1.12, 0.64, 1.12, 0x786b64)
      h.box(x, 0.65, z, 1.14, 0.045, 1.14, 0xb5aba1)
      for (const u of [-0.25, 0.25]) h.box(x + u, 2.55, z, 0.013, 3.79, 1.028, 0xb5ada1)
      for (const y of [1.72, 2.78, 3.84]) h.box(x, y, z, 1.031, 0.018, 1.031, 0xbdb3a7)
      block(x, 0, z, 1.12, 1.12)
      h.cyl(x, 10.76, z, 0.46, 11.05, white)
      h.cyl(x, 5.37, z, 0.5, 0.24, 0xb7b3a9)
      h.box(x - 0.61 * s, 4.28, z, 0.26, 0.12, 0.18, iron)
      lantern(h, x - 0.77 * s, 4.16, z, 1.08)
      const art = (z + 20) % 16 === 0 ? gray : red
      const pole = 5.02 * s
      for (const face of [-1, 1]) {
        h.panel(art, pole, 10.46, z + face * 0.018, 5.02, 0.94, face < 0 ? pi : 0).rotateZ(-pi / 2)
      }
      for (const y of [7.94, 12.98]) h.box(5.37 * s, y, z, 1.73, 0.06, 0.07, 0xe8cfac)
    }

    // Glass vestibule below the two transverse galleries at each end.
    h.box(0, 9, s * 28.17, 24, 18, 0.34, 0xe5dfd3)
    for (let j = -5; j <= 5; j++) {
      h.box(j * 1.18, 13.95, s * 26.28, 0.07, 6.94, 0.11, iron)
      h.box(j * 1.4, 5.25, s * 27.83, 0.112, 10.5, 0.13, iron)
      if (Math.abs(j) < 4) h.box(j * 1.4 + 0.11, 1.1, s * 27.68, 0.055, 0.74, 0.095, iron)
    }
    for (const y of [0.12, 2.5, 3.85, 6.2, 9.5, 11.8, 13.65, 15.48, 17.31]) {
      h.box(0, y, s * (y > 10 ? 26.28 : 27.83), y > 10 ? 12 : 14, 0.09, 0.118, iron)
    }
    arch(h, s * 26, 5.95, 11.4)
    h.box(0, 1, s * 27.68, 11, 0.07, 0.09, iron)
    h.box(0, 2.79, s * 27.66, 6.04, 0.62, 0.22, iron)
    h.panel(sign(s > 0 ? 'High Street' : 'West Plaza', '#45372e'), 0, 2.8, s * 27.53, 4.47, 0.56, s > 0 ? pi : 0)
    for (const d of [-1, 1]) {
      h.box(d * 9.89, 12.16, s * 27.91, 3.31, 0.54, 0.22, 0x4b3332)
      h.panel(thirdFloor, d * 9.89, 12.16, s * 27.77, 3.16, 0.395, s > 0 ? pi : 0)
    }
    h.box(0, 0.005, s * 26.42, 9.6, 0.01, 2.66, 0x433e41)
    for (const x of [-7.46, 7.46]) {
      h.box(x, 7.7, s * 27.64, 0.83, 15.4, 0.62, 0x633f2b)
      h.box(x, 2.22, s * 27.27, 0.52, 1.7, 0.14, brass)
      lantern(h, x, 2.22, s * 27.1)
    }
  }

  for (let z = -20; z <= 20; z += 8) {
    arch(h, z, 5.95, 11.51)
    for (const side of [-1, 1]) {
      const x = side * 6.14
      h.beam(x, 16.12, z, 0, 17.77, z, 0.136, white)
      h.beam(x, 16.12, z, x * 0.55, 16.39, z, 0.075, white)
      h.beam(x, 16.12, z, x * 0.7, 15.68, z, 0.084, white)
      h.beam(x * 0.55, 16.39, z, x * 0.55, 16.81, z, 0.061, white)
      h.beam(0, 17.77, z, x * 0.55, 16.39, z, 0.092, white)
    }
  }
  for (const z of [-14, 0, 14]) chandelier(h, z)
}
