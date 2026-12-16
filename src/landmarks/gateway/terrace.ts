import type { City } from '../../data'
import { elevation } from '../../elevation'
import { bay, type Bay } from '../stadium/geometry'
import { local } from '../fisher/studio'
import { type Block, dark, ivory } from './frame'

// The city imagery and the Campus Partners gallery show low, young trees
// on the three edges of the seating area. Keep existing OSM tree centres.
export function squareTrees(city: City) {
  const { trees } = city
  const place = (f: Bay, u: number, v: number, h: number) => {
    const [x, , z] = f(u, 0, v)
    for (let i = 0; i < trees.length; i += 3)
      if ((trees[i] - x) ** 2 + (trees[i + 1] - z) ** 2 < 7.2) {
        trees[i + 2] = h
        return
      }
    trees.push(x, z, h)
  }
  const q = bay(367.36, -1730.64, 0.155)
  for (const [u, v, h] of [
    [-14.5, 50.5, 6.25],
    [-7, 51, 6.13],
    [0.1, 50.8, 6.91],
    [12.4, 51, 6.53],
    [21, 51, 5.83],
    [-23, 27, 7.32],
    [-16.5, 27, 7.83],
    [-8.2, 27, 7.41],
    [16.5, 27, 7.05],
    [22.2, 33, 6.91],
    [-21.5, 35, 6.53],
    [-13.7, 35, 6.27],
  ])
    place(q, u, v, h)
  const w = bay(437.08, -1574.06, -0.0598)
  place(w, -3.1, 22.2, 4.46)
  place(w, 3.3, 20.37, 4.17)
}

function level(b: Block, f: Bay) {
  const [x, , z] = f(0, 0)
  b.s.start(elevation(x, z))
}

function patio(b: Block, f: Bay, red: boolean, parasol: boolean, tilt: number) {
  const d = b.s.fine
  const canopy = red ? 0xd32832 : 0xe5ac43
  level(b, f)
  // Thin folded steel bistro chairs, folded slat backs and pedestal table.
  d.box(f, 0, 0.829, 0, 0.87, 0.067, 0.87, 0x916749)
  d.box(f, 0, 0.433, 0, 0.079, 0.718, 0.079, dark)
  d.box(f, 0, 0.112, 0, 0.47, 0.078, 0.47, dark)
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * Math.PI) / 3 + tilt
    const c = local(f, Math.sin(a) * 0.838, Math.cos(a) * 0.838, a)
    const chair = red ? (i === 2 ? 0xf09633 : 0xcf3b35) : 0x597839
    d.box(c, 0, 0.494, 0, 0.47, 0.057, 0.466, chair)
    for (const k of [-1, 1]) {
      d.panel(c, 0.214 * k, 0.509, 0.214, 0.043, 0.911, chair)
      d.panel(c, 0.214 * k, 0.249, -0.198, 0.046, 0.428, chair)
    }
    for (let j = 0; j < 4; j++) d.panel(c, 0, 0.692 + 0.078 * j, 0.242, 0.49, 0.06, chair)
  }
  if (!parasol) return
  d.box(f, 0, 1.704, 0, 0.043, 1.971, 0.043, 0x765d44)
  const apex = f(0, 2.83, 0),
    p = (j: number, h: number) => f(Math.sin((j * Math.PI) / 4) * 1.689, h, Math.cos((j * Math.PI) / 4) * 1.689)
  for (let i = 0; i < 8; i++) {
    const a = p(i, 2.364),
      c = p(i + 1, 2.364)
    d.quad(a, c, apex, apex, canopy - (i % 2) * 0x11100c)
    d.quad(p(i, 2.274), p(i + 1, 2.274), c, a, canopy)
  }
}

function planter(b: Block, f: Bay) {
  level(b, f)
  b.round(f, 0, 0, 0.024, 0.75, 0.396, dark, 0.58, 9, b.s.fine)
  b.round(f, 0, 0, 0.69, 0.806, 0.605, dark, 0.605, 9, b.s.fine)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      x = Math.cos(a),
      z = Math.sin(a)
    const top = f(0.636 * x, 0.948 + 0.24 * Math.sin(i * 13), 0.636 * z)
    b.s.leaves.quad(
      f(-0.226 * z, 0.705, 0.226 * x),
      f(0.226 * z, 0.705, -0.226 * x),
      top,
      top,
      i % 2 ? 0x8ba342 : 0x477634
    )
  }
  b.round(f, 0, 0, 0.66, 1.039, 0.429, 0x758a36, 0.098, 6, b.s.leaves)
}

export function terrace(b: Block) {
  const f = b.frame
  b.pave(f, 0, 38, 55.34, 33.7, 0x8c8983)
  b.pave(f, -17.45, 19.3, 17.69, 4.46, 0xc3b29b, 0.072)
  for (const [z, w] of [
    [24.8, 0.9],
    [28.13, 0.94],
    [48.8, 0.58],
  ])
    b.pave(f, 0, z, 55.34, w, ivory, 0.074)
  for (const x of [-26.4, 9.88, 24.26]) b.pave(f, x, 37.8, 1.17, 22.57, ivory, 0.074)
  for (const [u, v, h, tilt] of [
    [-22, 31, 0, 0.51],
    [-18.1, 32, 1, 0],
    [-11, 31, 0, 0.65],
    [-7.56, 32, 1, 0.29],
    [-3.49, 31.1, 1, 0.15],
    [0.87, 32, 1, 1.5],
    [4.1, 30.4, 0, 0.22],
    [14.6, 32.1, 1, 1.1],
    [18.4, 31, 0, 1.56],
  ])
    patio(b, b.at(u, v), true, !!h, tilt)
  for (const [u, v] of [
    [-26, 33],
    [-26, 45],
    [-17, 47.36],
    [4.47, 47.37],
    [5.43, 35.2],
    [5.96, 31],
    [11.2, 30.18],
    [12.4, 47.1],
    [22.52, 47.07],
    [23.21, 34.66],
  ])
    planter(b, b.at(u, v))
  for (const [x, w] of [
    [-5.88, 19.63],
    [17.23, 10.2],
  ]) {
    // Raised strip planters and a long, uninterrupted seat at the back.
    for (let j = 0; j < Math.round(w / 2); j++) {
      const u = x + w * ((j + 0.5) / Math.round(w / 2) - 0.5),
        a = b.at(u, 49)
      level(b, a)
      b.s.fine.box(a, 0, 0.222, 0, w / Math.round(w / 2), 0.603, 0.728, ivory)
      b.s.fine.box(a, 0, 0.54, 0, w / Math.round(w / 2) - 0.028, 0.117, 0.767, 0xdcd0bc)
    }
    b.hedge(f, x, 50.15, w)
    b.hedge(f, x + 0.31, 51.1, w - 0.73)
  }
  b.s.start(b.base)
}

// Measured alley strings hang across the east-west public mall. End heights
// are above the shop canopies. Give every wire an individual parabolic sag.
export function alley(b: Block) {
  const f = b.frame
  b.pave(f, 1, -31.74, 77.4, 13.81, 0xad7962)
  b.pave(f, -15.71, -23.96, 21, 2.13, 0xad7962)
  b.pave(f, -32, -27, 10, 11, 0xac745c, 0.072)
  for (const v of [-32.98, -29.04]) b.pave(f, 8.09, v, 59, 0.265, 0xd1a082, 0.075)
  for (let j = 0; j < 16; j++) {
    const x = -23.5 + j * 3.71
    const far =
      x < -16 ? -38.85 : x < 6.7 ? -36.56 + 0.17 * x : x < 10.83 ? -32.75 : x < 17 ? -34.77 : x < 29 ? -39.08 : -35.76
    const near = x < -7 ? -27.69 - 0.23 * (x + 7.14) : -25.56
    const n = Math.ceil((near - far) / 0.59),
      sag = (near - far) * 0.087
    const y = (t: number) => 6.33 + 0.138 * Math.sin(j * 2.81) - 4 * sag * t * (1 - t)
    for (let k = 0; k < n; k++) {
      const a = k / n,
        c = (k + 1) / n
      const z = far + (near - far) * a,
        t = far + (near - far) * c
      b.detail.quad(f(x, y(a), z), f(x, y(c), t), f(x, y(c) + 0.041, t), f(x, y(a) + 0.041, z), dark)
      const h = y((a + c) * 0.5),
        u = (z + t) * 0.5
      b.detail.panel(b.at(x, u, -Math.PI / 2), 0, h - 0.09, 0, 0.056, 0.201, dark)
      const bulb = 0xffb961
      const lamp = (j: number) =>
        f(x + 0.071 * Math.sin((j * Math.PI) / 2), h - 0.211, u + 0.071 * Math.cos((j * Math.PI) / 2))
      for (let r = 0; r < 4; r++) {
        const top = f(x, h - 0.129, u),
          bottom = f(x, h - 0.295, u)
        b.s.lamps.quad(lamp(r), lamp(r + 1), top, top, bulb)
        b.s.lamps.quad(lamp(r + 1), lamp(r), bottom, bottom, bulb)
      }
    }
  }
  for (const [u, v] of [
    [-33.5, -31],
    [-28.7, -32.11],
    [-8.92, -34.11],
    [-5.22, -34.04],
    [12.8, -27.5],
    [19.03, -36.71],
    [22.54, -36.71],
    [27.52, -36.7],
  ])
    patio(b, b.at(u, v), false, u < -26, u)
  for (const [x, z] of [
    [-37.26, -31.29],
    [-26.14, -32.48],
    [-12, -34.78],
    [17.18, -36.02],
    [26.16, -37.81],
  ])
    planter(b, b.at(x, z))
  b.s.start(b.base)
}
