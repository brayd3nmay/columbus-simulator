import { rect, ring, type Point } from '../medical/geometry'
import { glow, paving, type Finish } from '../medical/surfaces'
import { type Lot, steel, silver } from './frame'

// Local coordinates for each diamond point from home plate to first and third.
// Triangulate in short patches so the clay stays close to the underlying grade.
function diamonds(l: Lot) {
  const g = l.ground,
    paint = 0xfff4df
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      function point(x: number, z: number): Point {
        return [sx * (12.83 + x) - 0.54, sz * (21.296 + z) - 0.28]
      }
      function patch(vertices: Point[], color: Finish, y = 0.086) {
        const p = vertices.map(([x, z]) => point(x, z))
        g.cap(sx * sz > 0 ? p : p.reverse(), y, color)
      }
      const clay = paving(0xc98456, 1200, 1200)
      const extent = (z: number) => (z <= 5.5 ? 29 : 5.5 + Math.sqrt(Math.max(0, 23.5 ** 2 - (z - 5.5) ** 2)))
      for (let j = 0; j < 11; j++) {
        const z = -6.2 + j * 3.2,
          v = z + 3.2
        const a = extent(z),
          b = extent(v)
        for (let i = 0; i < 9; i++) {
          const t = i / 9,
            u = (i + 1) / 9
          patch(
            [
              [t * (a + 6.2) - 6.2, z],
              [u * (a + 6.2) - 6.2, z],
              [u * (b + 6.2) - 6.2, v],
              [t * (b + 6.2) - 6.2, v],
            ],
            clay,
          )
        }
      }
      // Foul lines and batter's boxes, with one-foot-wide base bags.
      for (let i = 0; i < 12; i++) {
        const x = i * 3.4,
          u = x + 3.4
        patch(rect(x, 0, u, 0.15), paint, 0.166)
        patch(rect(0, x, 0.15, u), paint, 0.166)
      }
      const base = 18.29
      for (const [x, z] of [
        [0, 0],
        [base, 0],
        [0, base],
        [base, base],
      ]) {
        patch(rect(x - 0.214, z - 0.214, x + 0.214, z + 0.214), paint, 0.162)
      }
      for (const s of [-1, 1]) {
        const x = s * 0.95,
          z = s * -0.95
        const outline = (r: number): Point[] => [
          [x - 0.44, z - r],
          [x + r, z + 0.44],
          [x + 0.44, z + r],
          [x - r, z - 0.44],
        ]
        const outer = outline(1.24),
          inner = outline(1.11)
        for (let i = 0; i < 4; i++) patch([outer[i], outer[(i + 1) % 4], inner[(i + 1) % 4], inner[i]], paint, 0.168)
      }
      const mound = point(10.54, 10.54)
      const out = ring(...mound, 2.426, 24),
        inner = ring(...mound, 2.28, 24)
      for (let i = 0; i < 24; i++) g.cap([out[i], out[(i + 1) % 24], inner[(i + 1) % 24], inner[i]], 0.165, paint)
      patch(
        [
          [10.23, 10.701],
          [10.701, 10.23],
          [10.816, 10.345],
          [10.345, 10.816],
        ],
        paint,
        0.164,
      )

      for (const horizontal of [true, false]) {
        const box = (x: number, z: number, u: number, v: number, low: number, high: number, color: number) => {
          const [a, b] = horizontal ? point(x, z) : point(z, x)
          const [c, d] = horizontal ? point(u, v) : point(v, u)
          g.box(a, b, c, d, low, high, color)
        }
        // The paired covered benches and raked rows of silver bleachers.
        box(7.29, -8.58, 17.78, -8.41, 0.025, 2.439, 0x484456)
        box(7.11, -8.72, 17.96, -5.893, 2.438, 2.638, 0x704a49)
        for (const end of [7.36, 17.6]) box(end, -6.27, end + 0.124, -6.102, 0.053, 2.499, steel)
        box(7.62, -7.991, 17.38, -7.559, 0.373, 0.588, silver)
        for (let k = 0; k < 4; k++) {
          const z = -8.31 - k * 0.608
          box(0.2, z - 0.28, 6.74, z + 0.22, 0.232 + k * 0.328, 0.396 + k * 0.328, silver)
          for (const x of [0.538, 6.238]) box(x, z - 0.181, x + 0.17, z - 0.043, 0.058, 0.247 + k * 0.328, steel)
        }
      }
    }
  for (const [x, z] of [
    [-55, 0],
    [58, 0],
    [4, -64],
    [6, 64],
  ]) {
    g.round(x, z, 0.198, 0, 22.3, 0xb9c0c2)
    g.box(x - 1.959, z - 0.216, x + 1.96, z + 0.219, 21.88, 23.57, steel)
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 2; j++)
        for (const sign of [-1, 1]) {
          const a = x - 1.874 + i * 0.766,
            y = 22.01 + j * 0.73
          g.box(a, z + sign * 0.13, a + 0.637, z + sign * 0.433, y, y + 0.621, glow(0xfff7db, 0.72))
        }
  }
}

function bed(l: Lot, x: number, z: number, u: number, v: number, shrubs = true) {
  const g = l.ground
  g.box(x, z, u, v, 0.032, 0.143, 0xc7bfad, 0x96a05b)
  if (!shrubs) return
  const alongX = u - x > v - z
  const n = Math.max(1, Math.floor(Math.max(u - x, v - z) / 1.68))
  for (let i = 0; i < n; i++) {
    const t = (i + 0.45) / n,
      jitter = Math.cos((i + 1) * 7.4)
    const a = alongX ? x + (u - x) * t : (x + u) * 0.5 + 0.16 * jitter
    const b = alongX ? (z + v) * 0.5 + 0.179 * jitter : z + (v - z) * t
    const r = 0.623 + 0.081 * jitter
    const c = [0x547236, 0x59793d, 0x768b3d, 0x495f36][i % 4]
    g.cap(ring(a, b, r + 0.226, 7), 0.159, 0x5f693b)
    g.round(a, b, r, 0.158, r + 0.157, c, 7)
    g.round(a, b, r * 0.785, r + 0.133, r + 0.354, c, 6)
  }
}

export function grounds(l: Lot) {
  switch (l.key) {
    case 'service':
      diamonds(l)
      break
    case 'metro':
      l.pad(-33, 42.57, 32.75, 47.5)
      l.pad(-32.8, -42.65, -27, -1.63)
      l.pad(27, -42.6, 32.5, -1.625)
      for (const x of [-23.75, 5.617]) bed(l, x, 42.88, x + 17.53, 45.32)
      break
    case 'automotive':
      l.pad(-25, 37.68, 25, 40.03)
      bed(l, -22.412, 37.893, 8.726, 39.878)
      bed(l, 17.235, 38.112, 23.645, 39.96)
      break
    case 'vehicle':
      bed(l, -7.57, 5.819, -2.525, 8.217)
      bed(l, 3.424, 5.819, 8.168, 8.217)
      break
    case 'bank':
      for (const z of [-16.875, 5.231]) bed(l, 13.665, z, 16.264, z + 10.907)
      break
    case 'clinical':
      bed(l, -26.726, 10.416, -20.69, 12.248)
      bed(l, 14.733, 10.377, 24.885, 12.395)
      break
    case 'electro':
      bed(l, -25.139, 12.993, -16.886, 15.493)
      bed(l, -1.1, 15.031, 10.171, 17.818)
      break
    case 'research':
      for (const x of [-12.833, 4.267]) bed(l, x, 62.277, x + 8.731, 64.911)
  }
}
