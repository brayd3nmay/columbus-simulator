import { slab } from '../fisher/components'
import { faces, type XY, type Front } from '../fisher/studio'
import { arch, metal, shade } from '../engineering/frame'
import { type Block, iron, ivory, vision, sandstone } from './frame'

const trim = 0xd1bda0
function apartments(b: Block, { f, width: w }: Front, n: number, accent: boolean, inside = false) {
  const step = (w - 0.748) / n
  for (let j = 0; j < n; j++) {
    const x = step * (j - (n - 1) / 2)
    const bay = accent && (j === 1 || j === n - 2)
    const width = Math.min(2.987, step * 0.635)
    if (bay) {
      b.s.marble.box(f, x, 13.6, 0.387, step - 0.156, 10.15, 1.002, ivory)
      b.core.box(f, x, 18.835, 0.521, step + 0.123, 0.498, 1.369, ivory)
      b.detail.box(f, x, 8.508, 0.432, step + 0.112, 0.171, 1.041, trim)
    }
    for (const y of [6.98, 10.137, 13.312, 16.616]) {
      const z = bay && y > 8 ? 0.927 : 0.043
      if (inside) b.pane(f, x, y, z, width, 1.978, vision)
      else {
        b.sash(f, x, y, z, width, 2.041, iron, vision, width > 2.6 ? 3 : 2)
        b.detail.panel(f, x, y + 0.548, z + 0.096, width, 0.057, iron)
        if (!bay) b.detail.panel(f, x, y + 1.19, 0.06, width + 0.292, 0.218, ivory)
      }
    }
  }
  if (inside) return
  b.band(f, 0, w, 14.947, trim, 0.176, 0.26)
  b.band(f, 0, w, 8.466, trim, 0.172, 0.24)
  b.parapet(f, 0, w, 18.802, ivory)
}

export function highline(b: Block) {
  const { s, core, detail } = b
  const holes = b.b.holes.map((i, j) => {
    const p: XY[] = []
    const end = b.b.holes[j + 1] ?? b.b.p.length / 2
    for (let v = i; v < end; v++) p.push([b.b.p[2 * v], b.b.p[2 * v + 1]])
    return p
  })
  slab(core, b.points, 18.571, 0x555455, holes)
  for (const hole of holes) {
    slab(core, hole, 5.539, 0x82847a)
    const coords = hole.map(([x, z]) => [x - b.x, z - b.z])
    const x = coords.reduce((sum, q) => sum + q[0], 0) / coords.length
    const z = coords.reduce((sum, q) => sum + q[1], 0) / coords.length
    core.box(b.frame, x, 5.68, z, 5.537, 0.361, 3.162, 0x6a824b)
    for (const { f, width: w } of faces(hole)) {
      s.wall.panel(f, 0, 11.971, 0, w, 13.611, 0xa2624d)
      core.box(f, 0, 18.697, 0, w + 0.112, 0.201, 0.349, ivory)
      if (w > 4) apartments(b, { f, width: w }, Math.round(w / 3.678), false, true)
    }
  }
  b.walls.forEach(({ f, width: w }, i) => {
    const street = i > 28,
      brick = i === 38 ? 0xb06850 : i <= 5 || i >= 46 ? 0x90513e : 0xa45a44
    s.wall.panel(f, 0, 8.868, 0, w, 19.692, brick)
    if (w < 4) {
      core.box(f, 0, 18.707, 0, w + 0.173, 0.21, 0.342, ivory)
      if (w > 1.87) {
        b.facade(f, 0, 11.913, 0.053, w - 0.212, 12.859, 2, 4, 0x364851)
        for (const y of [5.582, 8.522, 11.851, 14.918]) {
          core.box(f, 0, y, 0.67, w, 0.172, 1.463, metal)
          detail.box(f, 0, y + 1, 1.318, w, 0.077, 0.094, metal)
          for (let k = 0; k < 13; k++) detail.panel(f, w * (k / 12 - 0.5), y + 0.542, 1.319, 0.034, 0.94, metal)
        }
      }
      return
    }
    apartments(b, { f, width: w }, Math.max(2, Math.round(w / 3.659)), i === 38)
    if (street || i === 1 || i === 5) {
      b.retail(i, 4.832, metal, i === 38 ? 0xaa674f : sandstone)
      b.band(f, 0, w, 5.131, trim, 0.207, 0.284)
      if (i === 38) {
        core.box(f, 0, 4.531, 0.656, 21.321, 0.295, 1.622, iron)
        b.lintel(f, 'STATEHOUSE', 0, 4.933, 1.424, 5.716, 0.602, ivory, true)
        core.panel(f, 0, 5.036, 1.415, 5.987, 0.887, shade)
        for (const x of [-12.57, 12.57]) arch(b, f, x, 3.466, 0.194, 1.548, 0.843, 0.242, trim, 0x304152)
      }
    } else {
      const n = Math.ceil(w / 4.3)
      for (let j = 0; j < n; j++) {
        const x = w * ((j + 0.5) / n - 0.5)
        if (j % 5 === 3) b.door(f, x, 0.041, 0.078, 1)
        else b.sash(f, x, 2.417, 0.012, 2.007, 2.533, metal, vision)
      }
    }
  })
  for (const [u, v, n, dx, dz] of [
    [-25, -43, 5, 9.665, 0],
    [-20.71, -34.982, 5, 1.813, 9.84],
    [-10.661, 2.48, 4, 9.911, 0],
    [28.372, -30.29, 8, 0, 9.474],
    [-7.615, 42.966, 4, 9.21, 0],
    [-11.417, 12.572, 3, 1.87, 9.947],
  ]) {
    for (let j = 0; j < n; j++) {
      const x = u + dx * j,
        z = v + dz * j
      b.plant(x, z, 18.592, 3.263, 2.41, 0.648)
      b.plant(x + 2.811, z, 18.598, 1.715, 2.432, 0.719)
    }
  }
}
