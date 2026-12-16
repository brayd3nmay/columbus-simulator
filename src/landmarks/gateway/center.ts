import { type Front } from '../fisher/studio'
import { concrete, metal } from '../engineering/frame'
import { type Block, ivory, iron, ochre, sandstone, vision } from './frame'
import { alley } from './terrace'

function curtain(b: Block, { f, width }: Front, n: number, top = 23.36) {
  const dx = (width - 0.74) / n
  b.s.marble.panel(f, 0, (top + 10.86) / 2, 0.029, width, top - 10.86, 0xd2b898)
  for (let j = 0; j < n; j++) {
    const x = dx * (j - (n - 1) / 2)
    const w = dx - 1.11
    b.facade(f, x, 16.78, 0.104, w, 10.73, Math.round(w / 1.622), 3, 0x446375, 0x574f42)
    for (const y of [14.834, 18.637]) b.core.panel(f, x, y, 0.25, w + 0.068, 0.857, 0x4d5555)
    b.s.marble.box(f, x + dx / 2, 16.706, 0.377, 0.853, 10.529, 0.941, 0xb79f84)
    b.detail.box(f, x + dx / 2, 21.79, 0.617, 0.966, 0.231, 0.94, ivory)
    b.s.lamps.box(f, x + dx / 2, 21.983, 0.74, 0.236, 0.246, 0.373, 0xffbf78)
  }
  b.core.box(f, 0, top - 0.432, 0.443, width + 0.49, 0.323, 1.54, sandstone)
  b.core.box(f, 0, top + 0.105, 0.852, width + 0.81, 0.196, 2.417, concrete)
  for (let j = 0; j < n * 2; j++)
    b.detail.box(f, width * ((j + 0.5) / (n * 2) - 0.5), top - 0.109, 1.08, 0.111, 0.151, 2.25, metal)
}

function alleyUpper(b: Block, i: number, stone = false) {
  const { f, width: w } = b.walls[i],
    n = Math.max(1, Math.round(w / 4.352)),
    dx = w / n
  const frame = stone ? metal : 0xb4ac97
  if (stone) b.s.marble.panel(f, 0, 7.969, 0.036, w, 5.103, sandstone)
  for (let j = 0; j < n; j++) {
    const x = dx * (j - (n - 1) / 2)
    b.facade(f, x, 7.945, 0.077, dx * 0.782, 3.519, 2, 1, vision, frame)
    b.detail.box(f, x, 9.86, 0.131, dx * 0.832, 0.153, 0.412, ivory)
    b.detail.box(f, x, 6.073, 0.118, dx * 0.833, 0.167, 0.298, concrete)
    if (stone) {
      b.detail.box(f, x, 7.075, 0.429, dx * 0.821, 0.094, 0.104, metal)
      for (let k = 0; k < 11; k++) b.detail.panel(f, x + dx * 0.76 * (k / 10 - 0.5), 6.567, 0.436, 0.041, 1.039, iron)
    }
  }
  b.parapet(f, 0, w, 10.83)
  b.band(f, 0, w, 5.36, concrete)
}

export function center(b: Block) {
  const p = b.points
  const low = b.tier(p, -1.1, 10.874, 0xb97955, 0xc0c0b6)
  for (const i of [2, 3, 5, 7, 9, 11, 13, 15, 17, 19, 20]) b.retail(i, 5.19)
  for (const i of [5, 7, 9, 11, 13, 15, 17, 19]) alleyUpper(b, i, i === 19 || i === 7)
  const corner = low[2]
  b.s.marble.panel(corner.f, 0, 4.93, 0.007, corner.width, 11.21, sandstone)
  b.facade(corner.f, 0, 7.897, 0.088, corner.width - 0.719, 5.125, 4, 1)
  // Continuous glazed bookstore return at 11th. The primary doorway
  // on High remains the one supplied by the retail data.
  for (const i of [0, 1, 21]) {
    const { f, width } = low[i]
    b.facade(f, 0, 5.41, 0.076, width - 0.166, 10.383, 2, 3, 0x45657b, 0x554a3e)
    b.facade(f, 0, 16.749, 0.083, width - 0.197, 11.062, 2, 3, 0x45657b, 0x554a3e)
    for (const y of [3.08, 6.724, 10.902, 14.861, 18.702]) b.core.panel(f, 0, y, 0.212, width, 0.462, 0x3f4644)
  }
  b.core.box(corner.f, 0, 3.519, 0.411, corner.width, 0.643, 0.948, 0x443b34)
  b.lintel(corner.f, 'BARNES & NOBLE', 0, 3.59, 0.918, corner.width - 0.59, 0.968, 0xffedcb, true)
  b.detail.box(corner.f, 0, 3.932, 0.437, corner.width + 0.233, 0.172, 0.988, 0x897765)
  for (let k = -2; k <= 2; k++) b.s.lamps.box(corner.f, 1.677 * k, 3.171, 0.589, 0.312, 0.064, 0.201, 0xffcc83)
  b.pave(corner.f, 0, 2.562, 10.452, 5.22, 0xbda995, 0.065)
  const { f: street, width } = low[20]
  b.spans(20, 5.5, (x, w) => {
    const n = Math.max(1, Math.round(w / 6.448))
    b.s.marble.panel(street, x, 8.17, 0.049, w, 5.227, sandstone)
    b.band(street, x, w, 5.502, concrete)
    for (let j = 0; j < n; j++) {
      const u = x + w * ((j + 0.5) / n - 0.5)
      b.facade(street, u, 8.117, 0.097, w / n - 0.741, 4.179, 4, 1, vision)
      b.detail.box(street, u, 10.271, 0.13, w / n - 0.475, 0.212, 0.298, ivory)
    }
  })
  b.s.wall.panel(street, width / 2 - 5.057, 7.8, 0.235, 10.12, 4.924, 0xbc8262)
  b.facade(street, width / 2 - 5.045, 7.799, 0.278, 8.685, 3.926, 5, 1)
  const tower = [
    p[21],
    p[0],
    p[1],
    p[2],
    p[3],
    b.coord(29.03, -31.763),
    b.coord(29.069, 1.77),
    b.coord(-2.286, 1.731),
    b.coord(-2.222, 12.812),
    b.coord(-35.303, 19.783),
  ]
  const upper = b.tier(tower, 10.844, 23.347, 0xb18a68, 0xc0bdb7, b.s.marble)
  for (const [i, wall] of upper.entries()) {
    if (wall.width < 6) continue
    if (i === 9 || i === 3 || i === 4 || i === 8) curtain(b, wall, Math.max(1, Math.round(wall.width / 8.088)))
    else {
      const { f, width: w } = wall
      const n = Math.round(w / 4.28)
      for (let j = 0; j < n; j++)
        b.facade(f, w * ((j + 0.5) / n - 0.5), 17.38, 0.063, (w / n) * 0.77, 10.57, 2, 3, vision)
    }
  }
  // Long paired light wells on the two street elevations.
  const { f: bay } = low[12]
  b.s.marble.panel(bay, 0, 5.29, 0.031, low[12].width - 0.066, 10.427, 0xd1b793)
  b.core.box(bay, 0, 3.48, 0.103, 1.89, 3.682, 0.226, 0x453e39)
  b.detail.panel(bay, 0, 3.48, 0.228, 1.767, 3.555, 0x7e3f36)
  b.lintel(bay, 'G', 0, 4.21, 0.251, 1.203, 1.667, 0xf3d6ae, true)
  b.lintel(bay, 'GATEWAY', 0, 3.419, 0.251, 1.577, 0.414, 0xffdeb8)
  b.lintel(bay, 'UNIVERSITY DISTRICT', 0, 3.019, 0.251, 1.494, 0.177, 0xe9d299)
  for (const v of [2.571, 2.43, 2.289]) b.detail.panel(bay, 0, v, 0.239, 1.271, 0.038, 0xecdab3)
  b.detail.box(bay, 0, 5.474, 0.178, 2.571, 0.098, 0.553, 0x433e37)
  b.s.lamps.panel(bay, 0, 5.405, 0.26, 1.97, 0.049, 0xffc572)
  const { f: avenue } = low[3]
  b.facade(avenue, -33.851, 7.85, 0.09, 11.153, 4.436, 6, 1)
  const aw = low[3].width
  for (let j = 0; j < 10; j++) b.facade(avenue, -aw / 2 + 18.443 + j * 6.448, 7.89, 0.099, 5.613, 4.079, 4, 1)
  for (let j = 0; j < 8; j++) {
    const { f, width: w } = low[4],
      x = w * ((j + 0.5) / 8 - 0.5)
    b.facade(f, x, 7.859, 0.063, 5.413, 3.516, 3, 1)
    if (j % 3 === 0) b.door(f, x, 0, 0.09)
  }
  b.pave(street, 0, 1.371, width + 0.433, 2.881, 0xb59d89)
  b.pave(low[2].f, 0, 1.39, 9.72, 2.962, 0xbfa791)
  const F = b.frame
  for (const k of [-1, 1]) {
    b.s.roof.box(F, 0, 24.674, -16 + k * 9.73, 31, 2.862, 0.199, 0x85827d)
    b.s.roof.box(F, k * 15.5, 24.674, -16, 0.21, 2.862, 19.46, 0x85827d)
  }
  for (const x of [-8.183, -0.462, 7.279]) {
    b.plant(x, -14.461, 23.331, 4.539, 7.261, 3.009)
    b.plant(x, -21.488, 23.331, 4.359, 4.966, 2.217)
  }
  b.block(-24.691, 5.683, 7.87, 8.536, 23.298, 27.479, 0xa69c91, 0xabaaa3, b.s.roof)
  for (const [x, z] of [
    [36.45, -26.1],
    [37.72, -10.27],
    [37.82, 15.771],
    [19.46, 15.672],
    [3.3, 21.75],
    [-8.31, 19.192],
  ])
    b.plant(x, z, 10.879, 3.222, 2.46, 1.268)
  b.block(23.153, 13.466, 26.213, 6.617, 10.832, 13.167, 0x8e887d, 0xa8a8a5, b.s.roof)
}

export function cinema(b: Block) {
  const p = b.points
  const low = b.tier(p, -0.97, 12.106, ochre, 0x9e9f9e)
  for (const i of [0, 1, 7, 10, 11, 12]) b.retail(i, 5.193)
  for (const i of [1, 7, 11, 12]) {
    const { f, width } = low[i]
    b.spans(i, 5.594, (x, w) => {
      const n = Math.max(1, Math.round(w / 4.16))
      b.band(f, x, w, 5.514, 0xc2b29b)
      for (let j = 0; j < n; j++) {
        const u = x + ((j - (n - 1) / 2) * w) / n
        b.facade(f, u, 8.253, 0.071, (w / n) * 0.772, 4.069, 2, 1, vision)
        b.detail.box(f, u, 6.05, 0.135, (w / n) * 0.798, 0.168, 0.342, ivory)
        b.detail.box(f, u, 10.496, 0.118, (w / n) * 0.852, 0.144, 0.299, concrete)
      }
    })
    b.parapet(f, 0, width, 12.113)
  }
  const { f: street, width: w } = low[11]
  b.s.marble.panel(street, w / 2 - 6.34, 8.421, 0.228, 12.62, 6.998, 0xcac2ad)
  b.facade(street, w / 2 - 6.329, 8.442, 0.271, 11.4, 5.331, 6, 1, 0x556977)
  const { f: theater } = low[1]
  // The glazed stair lantern and silver head behind the red blade face
  // toward High. The hand-lettered cinema blade is part of nightlife.ts.
  b.s.roof.box(theater, -8.332, 14.129, -2.18, 4.198, 4.147, 4.348, 0x959c9e)
  b.facade(theater, -8.335, 14.053, 0.066, 3.825, 2.949, 3, 1, 0x6392a5)
  b.core.box(theater, -8.329, 16.25, -1.871, 4.448, 0.257, 5.049, concrete)
  b.facade(low[0].f, 0, 8.156, 0.076, 6.988, 5.712, 3, 1)
  const roof = b.tier(
    [
      b.coord(-13.3, -9.93),
      b.coord(-4.62, -9.92),
      b.coord(-4.56, -25.66),
      p[8],
      p[9],
      b.coord(-2.21, 27.522),
      b.coord(-2.22, 12.981),
      b.coord(-13.13, 12.961),
    ],
    12.023,
    16.542,
    0x9d725b,
    0xa7a59d,
    b.s.roof
  )
  for (const i of [1, 2, 3, 4]) {
    const { f, width } = roof[i]
    b.s.roof.panel(f, 0, 14.317, 0.072, width, 4.198, 0x7d7168)
  }
  b.block(18.581, -15.877, 35.082, 17.469, 16.482, 19.91, 0x524c49, 0x555557, b.s.roof)
  b.block(-8.757, -12.439, 13.621, 21.72, 16.437, 18.192, 0x777775, 0xb9b9b4, b.s.roof)
  // Loading side pilasters and side exits. The stage walls have no high
  // windows, unlike the two retail levels facing the pedestrian alley.
  for (const i of [8, 9]) {
    const { f, width: w } = low[i],
      n = Math.round(w / 7.96)
    for (let j = 0; j < n; j++) {
      const x = w * ((j + 0.5) / n - 0.5)
      b.s.wall.box(f, x - (w / n) * 0.49, 5.998, 0.079, 0.739, 12.015, 0.331, 0xa36147)
      if (j % 3 === 1) b.door(f, x, 0.04, 0.072, 2)
      if (j % 2 === 0) b.facade(f, x, 6.511, 0.067, 2.581, 3.189, 2, 1)
      else b.detail.box(f, x, 4.946, 0.151, 1.221, 0.591, 0.428, metal)
    }
    b.band(f, 0, w, 10.612, concrete)
  }
  b.plant(-21.63, -2.33, 12.105, 6.563, 3.984, 2.193)
  b.plant(-19.11, 15.322, 12.105, 4.953, 3.162, 1.782)
  for (const x of [-25.72, -19.534, -13.59, -7.46]) b.plant(x, 20.29, 12.158, 3.924, 2.98, 1.273)
  for (const x of [1.54, 7.04, 15.872]) b.plant(x, 1.56, 16.556, 4.002, 4.723, 1.683)
  for (const x of [4.31, 12.16, 18.88]) b.plant(x, 10.403, 16.497, 2.641, 2.551, 0.945)
  for (const z of [-2.24, 7.34, 16.39]) b.plant(z > 13 ? -0.27 : -4.869, z, 16.529, 2.29, 4.728, 1.648)
  b.s.roof.box(b.frame, 4.6, 17.312, 5.87, 16.455, 0.889, 1.19, 0xd5d5d1)
  b.s.roof.box(b.frame, 12.511, 17.312, 8.12, 1.19, 0.889, 5.459, 0xccc9bc)
  alley(b)
}
