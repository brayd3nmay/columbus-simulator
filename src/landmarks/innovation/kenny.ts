import { type Wall } from '../medical/geometry'
import { brick, glass, masonry, panel } from '../medical/surfaces'
import { type Lot, entry, graphite, steel, silver, snow } from './frame'
import { ridge } from './lane'

export function bays(
  l: Lot,
  w: Wall,
  start: number,
  end: number,
  n: number,
  y: number,
  height: number,
  width = 0.78,
  tint = 0x2e414d,
) {
  const d = l.near.near(w)
  const pitch = (end - start) / n
  for (let i = 0; i < n; i++) {
    const u = start + pitch * (i + 0.5),
      span = width * pitch
    w.face(u, span, y, y + height, 0.079, glass(Math.max(1, Math.round(span / 1.421)), Math.ceil(height / 3.45), tint, 0.663))
    d.project(u, span + 0.167, y - 0.098, y + 0.05, 0.236, silver)
    d.face(u, span + 0.086, y + height - 0.079, y + height + 0.063, 0.109, steel)
  }
}

export function clinical(l: Lot) {
  const m = l.core,
    d = l.near
  const walls = m.box(-24.571, -9.997, 24.571, 9.997, l.foot, 15.641, brick(0xb17451), 0x6e6967)
  for (const [k, w] of walls.entries()) {
    const n = k % 2 ? 5 : 12,
      pitch = w.length / n
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * pitch
      w.face(u, pitch * 0.45, -0.116, 14.55, 0.079, glass(1, 4, 0x313544, 0.748))
      d.near(w).project(u + pitch * 0.227, 0.202, -0.185, 14.57, 0.405, brick(0xad7051))
      d.near(w).project(u - pitch * 0.225, 0.192, -0.185, 14.57, 0.385, brick(0x9e6342))
    }
    w.project(0.5 * w.length, w.length + 0.618, 14.382, 15.945, 0.454, panel(0x443f42, n * 4, 1))
  }
  entry(l, walls[2], 17.417, 'Clinical Research and Innovation Facility', 8.409, 2.677, 0, 0.414)
  entry(l, walls[0], 24.244, '1960 Kenny Road', 4.839, 2.18, 0, 0.447)
  l.pad(-20.661, 9.82, 13.728, 17.237)
  l.bollards(-15.141, 15.977, 3.426, 0, 8)
  l.plant(-10.73, -4.27, 15.658, 13.278, 6.73, 1.127)
}

export function metro(l: Lot) {
  const m = l.core
  const edges = m.box(-27.767, -42.773, 27.766, 42.772, l.foot, 5.727, brick(0xb88965), 0xddded7)
  for (const [i, w] of edges.entries()) {
    w.strip(5.639, 5.926, 0.063, silver)
    const u = w.length * 0.5,
      n = i % 2 === 1 ? 5 : 3
    bays(l, w, 0.743, u - 3, n, 0.716, 3.255, 0.719)
    bays(l, w, u + 3, w.length - 0.748, n, 0.716, 3.255, 0.719)
    w.project(u, 5.879, -0.137, 6.213, 0.377, brick(0xb88965))
    entry(l, w, u, i === 2 ? 'Metro Early College High School' : '', 4.536, 1.731, 0, 0.405)
  }
  l.pad(-5.162, 42.51, 4.275, 52.067)
  for (const x of [-21.36, 10.14]) for (const z of [-27.424, -1.151, 20.768]) l.plant(x, z, 5.763, 6.702, 3.178, 0.963)
}

export function vehicle(l: Lot) {
  const m = l.core,
    d = l.near
  const walls = m.prism(l.outline, l.foot, 8.283, (w) => panel(0x485865, Math.ceil(w.length / 1.128), 1), 0xc9c9c8)
  for (const w of walls) {
    w.strip(8.181, 8.379, 0.081, silver)
    if (w.length > 11) bays(l, w, 1.351, w.length - 1.35, Math.floor(w.length / 5.3), 0.849, 2.349, 0.297)
  }
  for (const x of [-15.964, 15.79]) {
    const foyer = m.box(x - 3.322, 11.732, x + 3.341, 14.874, l.foot, 3.31, (w) => glass(Math.ceil(w.length / 1.72), 1))
    m.box(x - 3.621, 11.594, x + 3.639, 15.214, 3.207, 9.189, panel(0xd8dedc, 7, 9))
    entry(l, foyer[2], 3.327, '', 4.379, 0)
  }
  l.pad(-21.37, 14.307, 21.973, 20.159)
  l.pad(-8.975, 5.334, 11.192, 14.308)
  const wall = d.wall([10.94, 5.697], [-8.757, 5.697])
  wall.label('Commercial Vehicle Innovation Laboratory', 9.862, 13.495, 5.237, 0.788, 0.131)
}

export function automotive(l: Lot) {
  const m = l.core
  const edges = m.prism(l.outline, l.foot, 5.35, brick(0xa05c43), 0xcfc9bf)
  for (const w of edges) if (w.length > 25) bays(l, w, 0.614, w.length - 0.79, Math.ceil(w.length / 7.619), 0.679, 3.789, 0.777)
  const office = m.box(-24.419, 12.229, 24.434, 37.847, 5.325, 7.638, brick(0xa56649), 0xcfccc6)
  m.box(-23.63, -37.71, 0.249, -25.471, 5.346, 8.489, panel(0xb7b7bb, 13, 4))
  const front = office[2]
  front.project(24.126, 8.595, 0.116, 8.43, 0.408, brick(0x995742))
  front.face(24.126, 6.819, 0.393, 6.835, 0.448, glass(5, 2, 0x334554))
  front.label('Center for Automotive Research', 24.128, 7.299, 7.492, 0.575, 0.505)
  entry(l, front, 10.618, '', 4.034, 1.748, 0, 0.37)
  for (const edge of office) edge.strip(7.517, 7.744, 0.085, silver)
  l.plant(-17.638, 16.863, 7.676, 8.967, 4.818, 1.14)
}

export function kenny(l: Lot) {
  const m = l.core
  const edges = m.prism(l.outline, l.foot, 4.102, brick(0xa7634b), 0xcbccc6)
  for (const w of edges) if (w.length > 9) bays(l, w, 0.43, w.length - 0.663, Math.ceil(w.length / 4.621), 1.081, 2.238, 0.391)
  const office = m.box(
    -13.614,
    -14.775,
    15.016,
    28.316,
    4.067,
    7.909,
    (w) => masonry(0xbf775b, Math.ceil(w.length / 4.381), 1, 0.427, 0.551),
    0xd0cdc8,
  )
  entry(l, office[1], 10.152, '1900', 4.678, 3.338, 0, 0.126)
  for (let i = 0; i < 3; i++) l.plant(-11.981, 2.657 + i * 6.223, 7.956, 6.272, 3.57, 1.043)
  l.pad(14.864, -12.026, 20.478, 3.738)
}

export function office(l: Lot) {
  const m = l.core
  const edges = m.prism(l.outline, l.foot, 5.371, panel(0xc6c9c7, 16, 2), 0xb4b3ad)
  for (const wall of edges) {
    wall.strip(-0.259, 0.965, 0.081, brick(0xb27455))
    if (wall.length > 13) bays(l, wall, 0.872, wall.length - 0.713, Math.ceil(wall.length / 8), 1.066, 1.431, 0.893)
  }
  m.box(-21.613, -54.054, 9.981, -12.16, 5.373, 7.193, panel(0xc5c5be, 21, 2))
  m.box(-21.537, 12.433, 21.383, 41.875, 5.321, 8.25, panel(0xcecfcd, 18, 2))
  const east = m.wall([21.575, 8.188], [21.575, 47.515])
  entry(l, east, 14.445, '960 Kinnear Road', 5.616, 3.747)
  m.box(-3.673, 2.348, -0.534, 5.389, 5.289, 15.952, panel(0xded9d4, 4, 13))
  l.plant(-16.723, -36.09, 7.195, 11.24, 3.67, 1.339)
}

export function store930(l: Lot) {
  const m = l.core
  const w = m.box(-12.296, -23.08, 12.292, 23.079, l.foot, 5.117, (w) => panel(0xc2bcb2, Math.ceil(w.length / 0.713), 1))
  for (const i of [0, 2]) {
    const a = i === 0 ? 14.858 : 6.338
    w[i].face(a, 5.53, 0.012, 4.315, 0.062, panel(0x8f9699, 1, 18))
    w[i].project(a, 6.02, 4.255, 4.67, 0.527, steel)
  }
  const gable = panel(0x8b8b83, 21, 1)
  // This low shed's ridge runs north to south.
  m.face(
    [
      [-12.429, 5.101, 23.157],
      [0, 6.64, 23.157],
      [0, 6.64, -23.139],
      [-12.429, 5.101, -23.139],
    ],
    gable,
  )
  m.face(
    [
      [12.429, 5.101, -23.139],
      [0, 6.64, -23.139],
      [0, 6.64, 23.157],
      [12.429, 5.101, 23.157],
    ],
    gable,
  )
  for (const s of [-1, 1])
    m.face(
      [
        [s * 12.429, 5.109, s * 23.122],
        [0, 6.64, s * 23.122],
        [-s * 12.429, 5.109, s * 23.122],
      ],
      0xaaa9a2,
    )
}

export function bank(l: Lot) {
  const m = l.core,
    d = l.near
  m.prism(l.outline, l.foot, -0.056, brick(0xc49b6c))
  const walls = m.prism(
    l.outline,
    -0.056,
    9.224,
    (w) => (w.length > 11 ? masonry(0xc1986e, Math.round(w.length / 3.921), 2, 0.41, 0.467) : brick(0xc49b6c)),
    0xaca499,
  )
  for (const w of walls) {
    w.project(w.length * 0.5, w.length + 0.178, 8.984, 9.537, 0.448, 0xd3bb95)
    w.strip(4.316, 4.633, 0.137, 0xd5c3ac)
  }
  const front = m.box(11.638, -2.784, 13.673, 3.813, l.foot, 10.781, (w) => glass(Math.ceil(w.length / 2), 4, 0x4a6f72))
  ridge(l, 11.673, -2.761, 13.714, 3.946, 10.772, 1.217, 0x667779, 0x6c8c90)
  const wall = m.wall([12.391, -16.057], [12.391, 17.759])
  wall.label('BMI FEDERAL CREDIT UNION', 8.727, 12.496, 9.867, 0.886, 0.435, '#27394b')
  entry(l, front[1], 3.286, '', 4.368, 4.037)
  for (const z of [-2.377, 3.239]) for (const x of [14.727, 16.964]) d.round(x, z, 0.231, -0.138, 3.55, 0xe9deca)
  d.round(20.693, -6.204, 0.092, -0.23, 12.155, silver)
  l.pad(12.12, -3.841, 21.114, 4.473)
  m.box(-9.115, -11.436, 8.337, 11.436, 9.213, 11.266, panel(graphite, 9, 3), snow)
}
