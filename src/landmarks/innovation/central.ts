import { type Point, type Wall } from '../medical/geometry'
import { brick, glass, panel } from '../medical/surfaces'
import { entry, type Lot, silver, snow, steel } from './frame'
import { bays } from './kenny'

function hatch(l: Lot, w: Wall, u: number, height: number) {
  const d = l.near.near(w)
  w.project(u, 4.591, -0.071, height + 0.256, 0.238, 0x808689)
  w.face(u, 4.233, 0.096, height, 0.295, panel(0xb5bdc5, 1, 16))
  d.face(u, 3.47, 0.61 * height, 0.724 * height, 0.381, glass(4, 1, 0x425561, 0.29))
  for (const q of [1, -1]) d.project(u + q * 2.731, 0.123, -0.163, 1.139, 1.16, 0xefba52, 0.957)
}

export function sherman(l: Lot) {
  const m = l.core,
    d = l.near
  const walls = m.prism(l.outline, l.foot, 5.28, (w) => panel(0xd6d6d0, Math.ceil(w.length / 0.583), 1), 0xb9b6b0)
  for (const w of walls) w.strip(5.179, 5.364, 0.131, silver)
  const east = m.wall([35.463, -22.609], [35.463, -7.215])
  entry(l, east, 4.472, 'Sherman Studio Art Center', 6, 2.462)
  const side = m.wall([-13.183, -22.795], [34.812, -22.795])
  for (let i = 0; i < 5; i++) hatch(l, side, 3.72 + i * 7.389, 4.013)
  m.box(-18.279, -8.52, -16.21, 14.794, 4.011, 5.733, 0x95252e)
  m.box(-16.767, -6.429, 10.234, -5.796, 4.237, 5.466, 0x842936)
  for (let i = 0; i < 5; i++) d.round(-33.28 + i * 2.357, 6.49, 0.189, 5.192, 6.995, silver)
  const sign = l.ground.box(38.453, -22.555, 38.637, -19.055, 0.636, 2.175, 0xdad9d1)[1]
  sign.label('Sherman Studio Art Center', 1.748, 3.219, 1.384, 0.281, 0.036, '#252a31')
  for (const z of [-22.621, -19.127]) l.ground.round(38.622, z, 0.069, 0.062, 2.293, steel, 6)
  l.pad(35.219, -20.29, 43.531, -13.513)
}

export function supercomputer(l: Lot) {
  const m = l.core
  const lower = m.prism(l.outline, l.foot, 4.097, brick(0x8d7059), 0x9da8a3)
  const top = m.box(-34.691, -23.025, 41.067, 24.597, 4.052, 6.203, 0x788a89, 0xbebfbd)
  for (const w of lower) {
    if (w.length < 17) continue
    const span = w.length - 0.431
    w.face(w.length * 0.5, span, 1.078, 3.847, 0.066, glass(Math.round(span / 0.828), 3, 0x4b5050))
    const near = l.near.near(w)
    // Inclined green metal fascia along the long mirrored elevations.
    const corners = [
      w.vertex(0, 3.839, 0.678),
      w.vertex(0, 6.336, -1.493),
      w.vertex(w.length, 6.336, -1.493),
      w.vertex(w.length, 3.839, 0.678),
    ]
    w.layer.face(corners, panel(0x718983, Math.ceil(span / 0.627), 1))
    near.strip(0.903, 1.182, 0.177, 0xb7a489)
  }
  for (const w of top) w.strip(6.163, 6.307, 0.093, silver)
  const front = m.wall([8.161, 24.947], [-8.514, 24.947])
  front.face(8.339, 9.133, 0.11, 6.395, 0.181, glass(6, 3, 0x464f58))
  for (const q of [1, -1]) {
    front.project(8.347 + q * 4.573, 0.667, -0.307, 6.872, 1.533, brick(0x987457))
    front.project(8.347 + q * 2.471, 0.545, -0.362, 1.114, 5.436, brick(0x987457))
  }
  front.project(8.394, 9.619, 6.377, 6.852, 1.534, 0xaf9f87)
  entry(l, front, 8.918, 'Ohio Supercomputer Center', 6.489, 0.71, 0, 0.215)
  l.pad(-11.521, 24.727, 9.327, 31.468)
  l.plant(8.895, -3.798, 6.231, 13.287, 4.008, 0.96)
}

export function annex1212(l: Lot) {
  const m = l.core
  const shell = m.prism(l.outline, l.foot, 4.216, panel(0xa99f99, 11, 1), 0xd7d7d4)
  const hi = m.box(-5.194, -22.608, 22.339, 22.452, 4.213, 5.771, 0xc7b9b3, 0xdbdad6)
  for (const w of shell) {
    w.strip(4.043, 4.287, 0.053, steel)
    if (w.length > 26) {
      w.strip(0.23, 3.988, 0.041, brick(0x96313a))
      bays(l, w, 0.36, w.length - 0.417, Math.round(w.length / 5.174), 0.639, 2.684, 0.602, 0x26303b)
    }
  }
  for (const w of hi) w.strip(4.228, 5.591, 0.093, brick(0x9e3640))
  const west = m.wall([-32.097, 17.198], [-32.097, -22.612])
  entry(l, west, 3.556, '1212', 3.717, 1.596)
  entry(l, west, 34.927, '1218', 3.665, 1.517)
  l.plant(2.38, -7.11, 5.801, 7.498, 5.281, 0.817)
}

export function graybar(l: Lot) {
  const m = l.core
  const w = m.prism(l.outline, l.foot, 6.072, panel(0xe2e0da, 12, 2), 0x9a9893)
  m.box(-35.329, -40.111, 35.294, -14.397, 6.023, 7.967, panel(0xdbdad5, 12, 1), 0xa19e9c)
  for (const edge of w) {
    edge.strip(5.986, 6.18, 0.061, silver)
    if (edge.length > 34) {
      for (const u of [8, 15, edge.length - 4]) edge.face(u, 3.054, 4.227, 5.17, 0.074, glass(3, 1, 0x445865))
    }
  }
  const east = m.wall([28.782, -14.176], [28.782, 28.932])
  hatch(l, east, 9.538, 4.239)
  hatch(l, east, 19.37, 4.117)
  const south = m.wall([28.789, 29.132], [-18.334, 29.132])
  entry(l, south, 39.471, '1200 Kinnear Road', 4.893, 0.627)
}

export function kinnear1100(l: Lot) {
  const m = l.core
  const walls = m.prism(l.outline, l.foot, 6.524, brick(0xad8060), 0x929291)
  for (const w of walls) {
    w.strip(6.46, 6.681, 0.126, 0x454349)
    if (w.length < 11) continue
    const n = Math.round(w.length / 3.168)
    w.face(w.length * 0.5, w.length - 0.877, 1.651, 4.137, 0.044, glass(n * 3, 7, 0x74828a, 0.357))
    l.near.near(w).strip(1.452, 1.699, 0.17, silver)
  }
  const front = m.wall([40.024, 30.232], [-6.693, 30.232])
  entry(l, front, 21.291, '1100 Kinnear Road', 6.87, 2.823)
  m.box(-40.057, 23.413, -6.885, 25.601, 4.326, 5.345, steel)
  m.box(-37.117, -26.338, -24.511, 19.616, 6.431, 6.767, 0x817e7b)
  l.plant(12.874, -11.721, 6.584, 8.946, 4.716, 0.718)
  l.pad(12.275, 30.089, 24.375, 34.061)
}

export function steelwood(l: Lot) {
  const m = l.core,
    d = l.near
  const sides = m.prism(l.outline, l.foot, 5.788, brick(0xd4d2cd), 0x878787)
  const north = m.box(-44.781, -40.482, -22.441, -11.875, 5.722, 8.396, brick(0xd4d2cd), 0x939094)
  for (const w of [...sides, ...north]) {
    const y = sides.includes(w) ? 5.819 : 8.427
    w.strip(y - 0.184, y + 0.143, 0.098, 0x992333)
    if (w.length > 22 && y < 6) bays(l, w, 0.812, w.length - 0.737, Math.ceil(w.length / 6.252), 1.064, 2.288, 0.273, 0x596562)
  }
  const wall = m.wall([-2.605, -11.727], [-2.605, 10.286])
  const entrance = m.box(-2.809, -7.037, 0.646, 2.435, l.foot, 4.858, 0x922a36)[1]
  entry(l, entrance, 4.739, 'HOME OF THE BUCKEYES', 6.169, 1.363)
  wall.label('Steelwood Athletic Training Facility', 10.931, 13.622, 5.238, 0.709, 0.099, '#33343d', '#ebe9e7')
  l.pad(0.163, -6.973, 10.84, 2.363)
  for (let j = 0; j < 4; j++) l.plant(-42.729 + j * 15.343, 20.912, 5.813, 6.213, 5.772, 0.696)
  for (let j = 0; j < 5; j++) d.round(-18.141 + j * 6.129, -34.949, 0.331, 5.727, 6.884, silver)
}

// Service bays are spaced by the door and window modules, with each block
// using its own curb and roof line from the aerial and LiDAR data.
function studio(l: Lot, tint: number, h: number, roof: number) {
  const faces = l.core.prism(l.outline, l.foot, h, brick(tint), roof)
  for (const w of faces) {
    w.strip(h - 0.071, h + 0.164, 0.063, 0xc1bbb4)
    if (w.length < 19) continue
    const n = Math.max(1, Math.floor(w.length / 13))
    for (let i = 0; i < n; i++) {
      const u = (w.length * (i + 0.5)) / n
      w.face(u, (0.78 * w.length) / n, 1.263, 2.684, 0.071, glass(6, 1, 0x47515a, 0.456))
      l.near.near(w).face(u, (0.794 * w.length) / n, 1.179, 1.29, 0.178, 0xd5c8b9)
    }
  }
}
export function distribution(l: Lot) {
  studio(l, 0xa97854, 7.162, 0x7c7b7b)
  const m = l.core
  const glassTower = m.box(
    -61.181,
    -30.419,
    -52.12,
    -17.431,
    l.foot,
    10.842,
    (w) => glass(Math.ceil(w.length / 1.541), 4, 0x4d6c7b),
    0xaab5b9,
  )
  const front = glassTower[3]
  for (const u of [0, 5.694, 12.931]) front.project(u, 0.298, -0.294, 10.936, 0.301, 0xe0ddd3)
  entry(l, front, 6.912, '1275–1305 Kinnear Road', 5.682, 3.151)
  const north = m.wall([-17.251, -57.036], [60.695, -57.036])
  entry(l, north, 43.713, '', 4.147, 2.742)
  for (let i = 0; i < 5; i++) m.box(-54.11, -31.225 + 21.832 * i, 54.122, -30.762 + 21.832 * i, 7.133, 7.488, 0xafaba4)
  for (const x of [-15.66, 8.723, 44.433]) for (const z of [-51.4, 39.154]) l.plant(x, z, 7.263, 5.426, 2.776, 0.879)
  l.pad(-67.187, -31.027, -60.939, -15.771)
}

export function logistics(l: Lot) {
  studio(l, 0xac704d, 7.203, 0x726f70)
  const m = l.core
  const north = m.wall([-32.748, -54.266], [3.663, -54.266])
  north.face(19.724, 27.851, 5.273, 7.494, 0.148, panel(0xaeb8b3, 7, 7))
  const left = m.wall([-32.87, 54.086], [-32.87, -54.181])
  entry(l, left, 69.546, '1245–1255 Kinnear Road', 6.231, 2.271)
  for (let i = 0; i < 4; i++) l.plant(-28.331, -46.528 + i * 21.87, 7.236, 4.981, 3.212, 0.817)
  l.pad(-37.544, -21.421, -32.311, -9.623)
}

export function training(l: Lot) {
  studio(l, 0xa4a6aa, 6.379, 0x828280)
  const m = l.core,
    d = l.near
  m.box(-35.709, 23.776, 11.702, 72.881, 6.357, 7.999, panel(0xa6a6a1, 8, 2))
  const north = m.wall([-35.712, -73.94], [26.317, -73.94])
  north.face(44.528, 33.722, 0.534, 4.11, 0.142, glass(22, 1, 0x61717a))
  north.project(44.459, 34.495, 4.072, 4.412, 2.843, snow)
  for (let i = 0; i < 6; i++) {
    const u = 29.485 + i * 6.131
    north.project(u, 0.163, 0.041, 4.107, 2.415, silver, 2.225)
    const e = d.near(north)
    for (const q of [-1, 1]) {
      const p: Point = e.at(u, 2.385),
        a = e.at(u + q * 0.969, 2.385)
      const at = e.at(u + 0.106, 2.386),
        end = e.at(u + q * 0.969 + 0.101, 2.385)
      e.layer.face(
        [
          [p[0], 2.835, p[1]],
          [a[0], 4.094, a[1]],
          [end[0], 4.094, end[1]],
          [at[0], 2.835, at[1]],
        ],
        silver,
      )
    }
  }
  entry(l, north, 50.409, '1165 Kinnear Road', 5.016, 0, 0, 0.192)
  l.pad(3.713, -77.915, 25.873, -73.927)
  l.plant(-30.717, 31.266, 8.124, 8.399, 6.073, 1.031)
  l.plant(-30.284, -36.983, 6.412, 7.288, 6.365, 1.017)
}
