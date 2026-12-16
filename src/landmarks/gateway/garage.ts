import { slab } from '../fisher/components'
import { local } from '../fisher/studio'
import { type Bay } from '../stadium/geometry'
import { concrete, metal, east, west } from '../engineering/frame'
import { type Block, ivory, iron, dark } from './frame'

const blue = 0x4984ef
function sign(b: Block, f: Bay, x: number, y: number) {
  const point = (t: number, r: number, z: number) => f(x + r * Math.cos(t), y + r * Math.sin(t), z)
  for (let j = 0; j < 24; j++) {
    const a = (j * Math.PI) / 12,
      c = a + Math.PI / 12
    b.core.quad(point(a, 1.38, 0.16), point(c, 1.38, 0.16), f(x, y, 0.16), f(x, y, 0.16), dark)
    b.s.lamps.quad(point(a, 1.22, 0.19), point(c, 1.22, 0.19), point(c, 1.17, 0.19), point(a, 1.17, 0.19), blue)
  }
  b.lintel(f, 'P', x, y, 0.207, 1.26, 2.118, 0xb6c6ff)
}

function car(b: Block, f: Bay, x: number, z: number, y: number, k: number) {
  const d = b.detail
  const paint = [0x823538, 0xe0e0de, 0x60738b, 0xa4aaa9, 0x252c34, 0xc7c2b3, 0x24293d][k % 7]
  d.box(f, x, y + 0.199, z, 1.688, 0.35, 3.872, dark)
  d.box(f, x, y + 0.632, z, 1.861, 0.642, 4.354, paint)
  d.box(f, x, y + 1.147, z - 0.234, 1.674, 0.523, 2.51, 0x354859)
  d.box(f, x, y + 1.437, z - 0.251, 1.67, 0.077, 2.508, paint)
  for (const k of [-1, 1]) {
    d.quad(
      f(x - 0.814, y + 0.955, z + 1.451 * k - 0.198),
      f(x + 0.814, y + 0.958, z + 1.451 * k - 0.198),
      f(x + 0.814, y + 1.433, z + 1.249 * k - 0.211),
      f(x - 0.814, y + 1.433, z + 1.249 * k - 0.211),
      0x2f3f4c
    )
    d.panel(f, x + k * 0.667, y + 0.78, z + 2.182, 0.469, 0.141, ivory)
  }
}
export function garage(b: Block) {
  const { frame: f, core, detail, s } = b
  const floors = [3.354, 6.194, 9.038, 11.88, 14.735]
  b.walls.forEach(({ f, width: w }, i) => {
    if (w < 6 && i !== 3) return
    const n = Math.round(w / 8.086)
    if (w > 8) core.panel(f, 0, 7.105, -3.921, w, 16.667, 0x262d33)
    if (w > 11) b.pave(f, 0, -2.161, w, 4.62, 0x55565a, 0.048)
    for (const y of floors) {
      core.box(f, 0, y + 0.162, 0.038, w + 0.183, 0.976, 0.37, 0xb7b2a8)
      detail.panel(f, 0, y - 0.247, 0.231, w, 0.067, 0x726f69)
      for (let j = 0; j < n; j++) {
        const x = w * ((j + 0.5) / n - 0.5)
        if ((j + i) % 3 === 0) s.lamps.box(f, x, y - 0.39, -1.429, 0.824, 0.053, 0.19, 0xffde9d)
        if ((j + i) % 5 === 1 && y !== floors[0]) detail.box(f, x, y - 0.644, -1.821, 0.679, 0.519, 3.514, concrete)
      }
    }
    if (w > 11)
      for (let j = 0; j <= n; j++) {
        const x = w * (j / n - 0.5)
        core.box(f, x, 7.232, -0.34, 0.63, 16.212, 0.697, 0xa9a396)
        detail.box(f, x, 7.351, -2.63, 0.486, 15.03, 0.541, 0x757372)
        detail.box(f, x, 15.645, 0.029, 0.074, 0.694, 0.071, iron)
      }
    detail.box(f, 0, 15.901, 0.01, w, 0.063, 0.076, metal)
    detail.box(f, 0, 15.652, 0.01, w, 0.063, 0.076, metal)
  })
  for (const y of floors) {
    const holes =
      y > 14
        ? [
            b.ring([
              [20.388, -31.81],
              [20.388, 26.1],
              [38.41, 26.1],
              [38.41, -31.81],
            ]),
          ]
        : []
    slab(core, b.points, y, y > 14 ? 0xaba8a2 : 0x696966, holes)
    slab(core, b.points, y - 0.293, 0x60626a, holes)
  }
  core.quad(
    f(20.391, 14.741, -31.834),
    f(20.391, 11.88, 26.177),
    f(38.47, 11.88, 26.177),
    f(38.47, 14.741, -31.834),
    0xa5a29e
  )
  core.box(f, 20.339, 14.519, -2.741, 0.21, 2.94, 57.949, concrete)
  for (const z of [-34.7, -10.636, 13.6, 37.9]) {
    detail.box(f, -6.952, 14.768, z - 8.6, 51.89, 0.026, 0.167, 0xbcbcb7)
    for (let i = 0; i < 18; i++) {
      const x = -29.312 + i * 2.68
      detail.box(f, x, 14.784, z, 0.092, 0.029, 5.084, 0xe9dfad)
      if (i % 7 === 3) {
        detail.box(f, x, 16.73, z, 0.086, 4.427, 0.09, metal)
        detail.box(f, x, 18.9, z, 1.332, 0.149, 0.239, iron)
        s.lamps.box(f, x, 18.809, z, 1.122, 0.069, 0.195, 0xffd49a)
      }
      if (i < 17 && (Math.round(z * 7) + i * 127) % 11 < 3) car(b, f, x + 1.34, z, 14.737, i * 137 + Math.round(z) + 60)
    }
  }
  for (const [x, z] of [
    [-32, -44.2],
    [34.63, 43.565],
  ])
    b.block(x, z, 5.526, 6.67, 14.682, 18.214, 0x9b735d, 0x7c7e7d)
  // Two blue-lit stair towers flank the projecting PARK letters and
  // terminate the pedestrian axis. The left tower rotates with the OSM edge.
  const tower = (f: Bay, w: number, h: number, n: number) => {
    core.box(f, 0, h / 2, -2.849, w, h, 5.648, iron)
    for (const [g, width] of [
      [f, w],
      [local(f, w / 2, -2.85, east), 5.657],
      [local(f, -w / 2, -2.85, west), 5.657],
    ] as const) {
      b.facade(g, 0, h / 2, 0.059, width, h, n, 6, 0x335773, dark)
      for (let i = 1; i <= 6; i++) {
        const y = (h * i) / 6
        core.box(g, 0, y, 0.103, width + 0.163, 0.208, 0.347, metal)
        s.lamps.panel(g, 0, y, 0.29, width + 0.148, 0.082, blue)
      }
    }
    b.door(f, 0, 0.035, 0.142, 2)
  }
  const stair = b.walls[3],
    lift = b.walls[16]
  tower(lift.f, lift.width, 18.397, 6)
  tower(stair.f, stair.width, 19.77, 3)
  for (const angle of [0, east, west]) sign(b, local(stair.f, 0, -1.599, angle), 0, 21.481)
  for (const dir of [-1, 1]) detail.box(stair.f, 0.75 * dir, 20.897, -1.602, 0.081, 2.532, 0.094, metal)
  const wall = b.at(-35.329, 0.197, west)
  b.facade(wall, 0, 9.05, 0.142, 5.573, 18.03, 3, 6, 0x27394b)
  for (const [i, letter] of Array.from('PARK').entries()) {
    const y = 16.012 - i * 3.046
    core.box(wall, 0, y, 0.323, 2.263, 2.475, 0.699, dark)
    b.lintel(wall, letter, 0, y, 0.695, 2.116, 2.72, 0x657ecf)
  }
  for (let i = 1; i <= 6; i++) s.lamps.panel(wall, 0, i * 3.051, 0.519, 5.396, 0.083, blue)
  b.door(wall, 0, 0, 0.165, 2)
}

export function townhouses(b: Block) {
  const north = b.b.id === 'a1022360380',
    h = north ? 10.847 : 11.094
  const walls = b.tier(b.points, -1.132, h, north ? 0xa8684f : 0xae755a, 0xb9b7ad)
  for (const [i, { f, width: w }] of walls.entries()) {
    if (i === (north ? 2 : 0)) continue
    const n = w > 15 ? 8 : 1
    for (let j = 0; j < n; j++) {
      const step = w / n,
        x = (j - (n - 1) / 2) * step
      const wide = n > 1 && j % 3 === 1
      if (wide) b.s.roof.box(f, x, 6.919, 0.219, step * 0.592, 6.551, 0.679, 0x756459)
      const z = wide ? 0.586 : 0
      for (const y of [5.329, 8.533]) {
        b.sash(f, x, y, z, step * 0.464, 2.106, iron, 0x3f5a6a, 3)
      }
      if (n > 1) {
        b.door(f, x - 1.588, 0, 0.118, 1)
        b.sash(f, x + 1.225, 1.662, 0, 2.911, 1.768)
        b.detail.box(f, x - 1.51, 2.841, 0.499, 2.232, 0.181, 1.15, iron)
        b.s.lamps.box(f, x - 1.51, 2.716, 0.562, 0.284, 0.081, 0.21, 0xffc977)
      } else b.sash(f, x, 1.798, 0, 1.833, 1.733)
    }
    b.parapet(f, 0, w, h, concrete)
  }
  for (let j = 0; j < 6; j++) b.plant(j * 9.77 - 24.54, -0.016, h, 1.973, 1.722, 0.747)
}
