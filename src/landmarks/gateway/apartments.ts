import { type Front, type XY } from '../fisher/studio'
import { type Block, ivory, iron, vision, ochre, sandstone } from './frame'
import { concrete, metal } from '../engineering/frame'

function flank(b: Block, { f, width }: Front, row: number[], top: number, color = vision) {
  if (width < 3.12) return
  const n = Math.max(1, Math.round(width / 3.95)),
    step = width / n
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) * 0.5) * step
    for (const y of row) {
      const w = Math.min(2.16, step * 0.574)
      b.sash(f, x, y, 0.018, w, 2.399, iron, color, 2)
      b.detail.panel(f, x, y - 1.092, 0.13, w, 0.184, iron)
    }
  }
  b.parapet(f, 0, width, top, concrete)
}

function penthouse(b: Block, { f, width: w }: Front, n: number) {
  b.s.roof.panel(f, 0, 18.47, 0.028, w, 3.201, 0x565d5e)
  b.core.box(f, 0, 20.111, 0.669, w + 0.12, 0.193, 1.92, 0xa5a5a1)
  b.detail.box(f, 0, 19.998, 1.506, w + 0.42, 0.119, 0.288, metal)
  for (let j = 0; j < n; j++) {
    const x = w * ((j + 0.5) / n - 0.5)
    b.facade(f, x, 18.377, 0.079, (w / n) * 0.638, 2.17, 2, 1, 0x48616e)
    b.detail.box(f, x, 19.889, 0.785, 0.093, 0.193, 1.617, iron)
    b.detail.box(f, x, 16.899, 0.633, w / n - 0.487, 0.141, 1.171, concrete)
    b.detail.panel(f, x, 17.637, 1.169, w / n - 0.48, 0.064, iron)
    for (let i = 0; i < 11; i++) b.detail.panel(f, x + (w / n) * (i / 12 - 0.415), 17.282, 1.164, 0.039, 0.738, iron)
  }
}

function southwest(b: Block) {
  // East side of High: two separate apartment blocks over one long shop
  // podium. The silver tower and the overhanging penthouse turn the corner.
  const p = b.points
  const low = b.tier(p, -1.1, 5.601, ochre, 0xb7b4aa)
  for (const i of [1, 3, 4, 13, 14, 15, 17]) b.retail(i, 4.993, iron, sandstone)
  for (const i of [5, 6, 7, 10]) {
    const { f, width: w } = low[i]
    const n = Math.round(w / 7.21)
    for (let j = 0; j < n; j++) {
      const x = w * ((j + 0.5) / n - 0.5)
      b.s.roof.panel(f, x, 1.82, 0.053, Math.min(4.47, w / n - 0.5), 3.59, 0x7d7e7d)
      b.core.box(f, x, 3.72, 0.099, Math.min(4.59, w / n - 0.38), 0.34, 0.517, concrete)
    }
  }
  const north: XY[] = [p[17], p[18], p[0], p[1], p[2], p[3], b.coord(-2.35, -44.81), b.coord(-2.35, -13.53)]
  const n = b.tier(north, 5.594, 16.056, 0x936552, 0x858688)
  for (const i of [0, 6, 7]) flank(b, n[i], [7.48, 10.83, 14.099], 16.056, 0x394c55)
  const { f, width: w } = n[0]
  b.s.marble.panel(f, 0, 8.46, 0.109, w, 5.501, 0xd7c4a7)
  for (let i = -3; i <= 3; i++) b.sash(f, i * 4.19, 8.352, 0.127, 1.737, 3.104, metal, vision, 1)
  const northwest = n[5]
  b.facade(northwest.f, -2.93, 8.56, 0.079, northwest.width - 6.56, 4.71, 8, 2, 0x44525a)
  b.parapet(northwest.f, 0, northwest.width, 16.02)
  const corner = b.edge(17, 3)
  b.facade(corner.f, 0, 7.967, 0.128, corner.width - 0.511, 5.146, 3, 2, 0x345562)
  const south: XY[] = [
    p[15],
    p[16],
    b.coord(-2.36, -12.627),
    b.coord(-2.37, 22.56),
    b.coord(17.49, 27.017),
    b.coord(17.38, 45.92),
    p[13],
    p[14],
  ]
  const a = b.tier(south, 5.59, 19.973, 0xa85d44, 0x777572)
  for (const [i, wall] of a.entries()) {
    if (i === 1) continue
    flank(b, wall, [7.592, 10.993, 14.584], 19.973)
    if (i === 0 || i === 5 || i === 6 || i === 7) penthouse(b, wall, Math.max(1, Math.round(wall.width / 4.137)))
    else flank(b, wall, [18.224], 19.973)
  }
  const tower = low[15].f
  b.s.roof.box(tower, -20.297, 14.227, -7.067, 7.374, 18.013, 14.891, 0x424d53)
  b.core.box(tower, -20.297, 23.361, -7.037, 7.398, 1.396, 14.917, 0x939495)
  b.s.roof.box(tower, -19.129, 13.88, 0.336, 4.927, 17.357, 1.413, 0xcecdca)
  for (const y of [7.476, 10.892, 14.328, 17.756, 21.023]) {
    b.facade(tower, -19.088, y, 1.093, 1.956, 2.318, 2, 1, 0x506472)
  }
  b.detail.box(tower, -19.1, 22.658, 0.554, 5.004, 0.177, 1.39, concrete)
  b.plant(-14.88, -31.7, 16.021, 6.391, 11.81, 1.116)
  for (let i = 0; i < 8; i++) b.plant(-8.92, -9.03 + i * 4.98, 19.981, 2.442, 2.52, 0.819)
  b.plant(8.07, 34.1, 19.996, 6.46, 3.669, 1.01)
  b.plant(11.89, -27.381, 5.68, 7.131, 3.522, 0.95)
}

function west(b: Block) {
  const p = b.points
  b.tier(p, -1.043, 6.398, 0xa27d5a, 0x838384)
  for (const i of [2, 4, 6, 8, 10, 11, 12, 21]) b.retail(i, 5.376, iron, 0xd2be9f)
  const top = [
    b.coord(-2.14, -43.12),
    p[4],
    p[5],
    p[6],
    p[7],
    p[8],
    p[9],
    p[10],
    p[11],
    p[12],
    p[13],
    b.coord(-18.21, 42.38),
    b.coord(-2.16, 42.26),
  ]
  const upper = b.tier(top, 6.31, 20.12, 0xb27b54, 0xa09f98)
  for (const [i, wall] of upper.entries()) {
    if (i === 3 || i === 9) continue
    flank(b, wall, [8.153, 11.561, 14.912, 18.364], 20.12)
  }
  // Barrister Club wraps the north end. It is lower than the apartment
  // wing. A long masonry plinth carries the glass corner room.
  const club = [
    p[20],
    p[21],
    p[0],
    p[1],
    p[2],
    p[3],
    p[4],
    b.coord(-2.14, -43.12),
    b.coord(-2.129, -37.575),
    b.coord(-16.226, -37.557),
  ]
  const walls = b.tier(club, 6.309, 10.711, 0xb88d66, 0xc6c5bb, b.s.marble)
  for (const { f, width: w } of walls)
    if (w > 4.3) {
      b.facade(f, 0, 8.29, 0.089, w - 0.764, 3.929, Math.round(w / 1.399), 1)
      b.parapet(f, 0, w, 10.711)
    }
  const { f: corner, width } = upper[3]
  b.s.roof.box(corner, 0, 13.991, -8.07, width, 22.003, 16.33, 0x646867)
  b.facade(corner, 0, 14.536, 0.153, width - 1.401, 17.426, 3, 5, 0x314250)
  b.core.box(corner, 0, 24.986, -8.11, width + 0.513, 0.274, 18.36, concrete)
  b.detail.box(corner, 0, 20.258, 0.539, width + 0.763, 0.151, 2.51, ivory)
  b.s.marble.box(corner, -3.29, 13.476, 0.233, 1.46, 16.091, 0.655, sandstone)
  b.lintel(corner, '1595', -3.289, 6.749, 0.622, 1.237, 0.395, iron)
  const { f: front, width: w } = upper[5]
  for (const u of [-16.726, -4.209, 8.344, 20.822]) {
    b.detail.box(front, u, 12.819, 0.103, 0.511, 13.872, 0.268, 0xc2946f)
  }
  b.detail.box(front, 0, 5.941, 0.126, w, 0.235, 0.422, ivory)
  const { f: end, width: across } = upper[9]
  b.facade(end, 0, 11.356, 0.079, across - 1.819, 10.697, 8, 3, 0x465465)
  for (let i = 0; i < 5; i++) {
    const x = ((i - 2) * across) / 5
    b.s.marble.box(end, x, 11.631, 0.27, 0.881, 12.266, 0.729, sandstone)
  }
  b.core.box(end, 0, 17.733, 0.14, across, 0.711, 0.829, sandstone)
  for (const [i, u] of [-28.65, -14.738, 11.253, 30.084].entries()) {
    b.plant(5.78, u, 20.159, 3.943, 5.274, i === 0 ? 1.82 : 0.93)
    b.plant(-6.13, u, 6.417, 3.61, 5.161, 1.03)
  }
  b.plant(2.01, 47.847, 20.151, 4.71, 3.151, 0.96)
}

export function apartments(b: Block) {
  if (b.b.id === 'a783202664') southwest(b)
  else west(b)
}
