import { type Point } from '../medical/geometry'
import { brick, glass, masonry, panel } from '../medical/surfaces'
import { type Lot, entry, steel, silver, snow } from './frame'
import { bays } from './kenny'
import { ridge } from './lane'

export function wave(l: Lot) {
  const m = l.core,
    d = l.near
  m.prism(l.outline, l.foot, -0.056, brick(0xd9d9db))
  const edges = m.prism(
    l.outline,
    -0.056,
    7.382,
    (w) => (w.length > 8 ? masonry(0xdadbdc, Math.round(w.length / 5.996), 2, 0.248, 0.536, 0.55) : brick(0xd9d9db)),
    0x8e8f8a,
  )
  for (const wall of edges) {
    wall.strip(7.229, 7.474, 0.091, 0x42658a)
    if (wall.length < 4.32) continue
    const edge = d.near(wall)
    edge.strip(8.202, 8.267, 0, steel)
    edge.strip(7.844, 7.889, 0.028, steel)
    for (let j = 0; j < wall.length; j += 2.604) edge.face(j, 0.069, 7.277, 8.215, 0.032, steel)
  }
  m.box(-16.088, -0.721, -6.71, 9.127, 7.273, 10.926, panel(0xc9cdd0, 12, 4))
  const glassEntry = m.box(-1.046, 7.112, 9.521, 9.659, l.foot, 7.263, (w) => glass(Math.ceil(w.length / 1.369), 2))
  const front = glassEntry[2]
  front.project(5.281, 11.114, 6.862, 7.477, 0.285, 0x476f8d)
  entry(l, front, 4.789, 'ElectroScience Laboratory', 6.64, 0.854, 0, 0, 0x416684)
  l.pad(-2.515, 9.267, 9.971, 14.716)
  const south = m.wall([47.292, 3.082], [10.135, 3.082])
  for (const u of [7.26, 23.763]) {
    south.face(u, 2.343, 0.018, 2.452, 0.107, glass(2, 1, 0x485055))
    south.project(u, 3.488, 2.477, 2.878, 1.049, 0x698aa7)
  }
}

export function electro(l: Lot) {
  const m = l.core,
    d = l.near
  const walls = m.prism(l.outline, l.foot, 9.186, (w) => panel(0xc2bbae, Math.ceil(w.length / 4.891), 4), 0xe5e5dd)
  for (const w of walls) {
    if (w.length > 10) {
      w.face(w.length * 0.5, w.length - 1.337, 1.66, 3.186, 0.091, glass(Math.floor(w.length / 1.553), 1, 0x365263))
      bays(l, w, 0.539, w.length - 0.671, Math.ceil(w.length / 3.566), 5.042, 7.145 - 5.042, 0.787, 0x556063)
    }
    w.strip(9.053, 9.292, 0.089, silver)
  }
  const lobby = m.box(-4.137, 12.481, 1.148, 17.514, l.foot, 8.849, (w) => glass(Math.ceil(w.length / 1.476), 2, 0x516d78))
  entry(l, lobby[2], 2.733, '', 4.293, 1.976)
  for (const x of [-4.285, 1.207]) d.box(x - 0.229, 16.815, x + 0.183, 17.836, -0.182, 9.836, snow)
  l.pad(-6.473, 17.09, 3.763, 26.553)
  const p = l.ground
  const monument = p.box(-16.269, 24.982, -9.651, 25.942, 0.264, 2.647, 0xe4e2da)[2]
  p.box(-16.42, 24.828, -9.469, 26.154, 0.085, 0.888, 0xc4b69f)
  monument.label('ElectroScience Laboratory Complex', 3.318, 5.961, 1.983, 0.399, 0.078, '#34373e')
  for (const x of [-26.95, 6.863, 22.537]) l.plant(x, 0.239, 9.229, 7.427, 5.137, 0.639)
}

export function research(l: Lot) {
  const m = l.core,
    d = l.near
  const faces = m.prism(l.outline, l.foot, 4.512, brick(0xab8663), 0x4b4b49)
  for (const wall of faces) {
    if (wall.length > 18)
      bays(l, wall, 0.478, wall.length - 0.514, Math.ceil(wall.length / 5.33), 0.933, 1.961, 0.576, 0x3f4746)
    wall.strip(4.412, 4.641, 0.073, 0x817264)
  }
  // Tall transverse shop bays visible in the return-height raster.
  for (const z of [-23.447, 9.427]) {
    const wing = m.box(-59.708, z, 62.311, z + 15.26, 4.479, 7.126, panel(0x726d65, 29, 1), 0x494846)
    for (const w of wing) {
      w.strip(5.033, 6.391, 0.082, glass(Math.ceil(w.length / 2.434), 1, 0x5b6368, 0.458))
      w.strip(7.068, 7.278, 0.125, 0x817468)
    }
  }
  m.box(-59.814, -36.263, -46.432, 30.167, 4.463, 7.131, brick(0xaa865c), 0x585859)
  m.box(-62.533, -46.643, -44.914, -36.263, 4.461, 7.223, brick(0xc0a07b), 0x888980)
  for (const x of [-28.21, 8.671, 36.292])
    for (const z of [-34.58, 27.52]) d.box(x, z, x + 0.718, z + 3.5, 4.491, 4.734, 0x8d8b83)
  const front = m.box(-11.429, 48.346, 14.761, 62.297, l.foot, 8.652, brick(0xb99868), 0x7a7977)[2]
  for (const start of [0.633, 15.722]) for (const y of [0.632, 4.832]) bays(l, front, start, start + 9.959, 2, y, 2.212, 0.772)
  front.project(12.943, 5.946, -0.339, 8.767, 0.519, brick(0xc0a076))
  front.face(12.913, 3.789, 3.958, 7.514, 0.576, glass(3, 1, 0x455257))
  front.label('PHYSICAL PLANT', 12.982, 4.928, 8.129, 0.583, 0.623, '#23282f')
  entry(l, front, 12.893, '', 3.439, 1.33, 0, 0.614, 0xc1b9a0)
  l.pad(-2.635, 62.117, 6.803, 71.164)
}

export function power(l: Lot) {
  const m = l.core
  const low = m.box(-18.942, -8.421, 18.904, 8.441, l.foot, 3.811, brick(0xb5895b), 0x7c7975)
  for (const w of low) bays(l, w, 0.764, w.length - 0.764, Math.ceil(w.length / 8.13), 0.865, 2.237, 0.839)
  m.box(-18.959, -8.451, -4.338, 0.156, 3.699, 8.021, brick(0xae895f), 0x8c8981)
  m.box(-4.321, -8.498, 8.356, 0.161, 3.797, 10.35, brick(0xae895f), 0x8c8981)
  m.box(8.362, -8.419, 18.922, 8.392, 3.753, 5.173, brick(0xb1916b), 0x999588)
  for (let i = 0; i < 6; i++) m.round(-4.453 + i * 1.567, 1.169, 0.188, 3.714, 10.691 - i * 0.387, silver)
  entry(l, low[2], 16.716, 'Power House', 3.457, 0.998)
}

// Plain sheet-metal service buildings, matched to each public photo and
// the principal ridge direction where it is visible from above.
const sheds: Record<string, [width: number, depth: number, h: number, pitch: number, color: number, eastWest: boolean]> = {
  annex: [11.628, 11.287, 5.27, 0.964, 0xcbc9c3, false],
  seagrant: [7.589, 3.479, 3.585, 1.416, 0xadb5b3, true],
  boathouse: [6.467, 5.976, 4.243, 0.792, 0xc1cbbd, false],
  storage234: [2.378, 4.417, 3.128, 0.676, 0xcac7bd, false],
  zoology: [3.288, 6.4, 3.487, 0.788, 0xcfcfcb, false],
}
export function shed(l: Lot) {
  const m = l.core
  const [width, depth, h, pitch, tint, across] = sheds[l.key]
  const walls = m.box(-width, -depth, width, depth, l.foot, h, (w) => panel(tint, Math.ceil(w.length / 0.54), 1))
  if (across) ridge(l, -width - 0.162, -depth - 0.204, width + 0.161, depth + 0.207, h, pitch, 0x979d9b, tint)
  else {
    for (const q of [-1, 1]) {
      const x = q * (width + 0.131)
      m.face(
        [
          [x, h, -q * depth],
          [0, h + pitch, -q * depth],
          [0, h + pitch, q * depth],
          [x, h, q * depth],
        ],
        0xabaca7,
      )
      m.face(
        [
          [x, h, q * depth],
          [0, h + pitch, q * depth],
          [-x, h, q * depth],
        ],
        tint,
      )
    }
  }
  const side = walls[2]
  const opening = l.key === 'zoology' ? 1.102 : Math.min(width * 1.076, 5.681)
  side.face(width, opening, 0.016, h - 0.392, 0.074, panel(0x8d9399, 1, 10))
  if (l.key === 'zoology')
    for (const q of [-1, 1]) {
      side.face(width + q * 1.331, 1.047, 0.03, 2.239, 0.081, 0x8c9393)
      side.face(width + q * 1.331, 0.802, 1.185, 2.028, 0.103, glass(1, 1))
    }
}

export function reactor(l: Lot) {
  const m = l.core
  const shell = panel(0xe3ded3, 24, 1)
  m.prism(l.outline, l.foot, 3.578, shell)
  m.box(-8.716, -11.205, 10.824, 3.746, 3.487, 6.931, shell, 0xd3d1c8)
  m.box(-7.882, -11.113, 3.76, 3.701, 6.886, 10.889, shell, 0xe0dfd6)
  ridge(l, -10.874, 3.312, -0.161, 11.219, 3.568, 0.932, 0xc7c6be, 0xe4dfd7)
}

export function propagation(l: Lot) {
  const m = l.core
  for (const q of [-1, 1]) {
    const z = q * 3.4
    m.box(-12.619, z - 3.391, 12.632, z + 3.382, l.foot, 0.889, panel(0xb2baa4, 17, 1))
    for (let i = 0; i < 10; i++) {
      const at = (j: number): Point => [z - 3.386 * Math.cos((j * Math.PI) / 10), 0.88 + 2.866 * Math.sin((j * Math.PI) / 10)]
      const [v, y] = at(i),
        [w, h] = at(i + 1)
      m.face(
        [
          [-12.625, y, v],
          [-12.625, h, w],
          [12.63, h, w],
          [12.63, y, v],
        ],
        glass(18, 1, 0x91a99e, 0.393),
      )
      for (const s of [-1, 1]) {
        const a = s * 12.639
        const p: [number, number, number][] = [
          [a, 0.873, z],
          [a, h, w],
          [a, y, v],
        ]
        m.face(s > 0 ? p.reverse() : p, 0xbabfb3)
      }
    }
  }
}

export function village(l: Lot) {
  const m = l.core,
    d = l.near
  const shell = m.prism(l.outline, l.foot, 5.883, (w) => panel(0xb8ac98, Math.ceil(w.length / 1.839), 2), 0xb3ad9f)
  for (const w of shell) if (w.length > 8) bays(l, w, 0.248, w.length - 0.17, Math.ceil(w.length / 5.185), 0.869, 3.741, 0.666)
  m.box(-41.595, -1.57, 42.507, 16.617, 5.791, 8.984, (w) => glass(Math.ceil(w.length / 2.138), 1, 0x65757e, 0.427))
  ridge(l, -41.607, -1.663, 42.638, 16.854, 8.968, 4.193, panel(0x9e9fa5, 24, 2), 0xbabcb6)
  // Curved, aubergine-colored entry screen on Kinnear Road.
  const points: Point[] = []
  for (let i = 0; i <= 18; i++) {
    const angle = Math.PI * (0.941 + (i * 0.914) / 18)
    points.push([14.119 + 7.97 * Math.cos(angle), -7.127 + 7.836 * Math.sin(angle)])
  }
  points.push([19.287, 0.833], [7.039, -0.972])
  const curved = m.prism(points, l.foot, 9.399, (w) => panel(0x582f3b, Math.ceil(w.length / 0.541), 1), 0x929195)
  for (const w of curved) w.strip(9.296, 9.571, 0.085, steel)
  const entryGlass = m.box(9.156, -15.163, 14.433, -8.859, l.foot, 8.313, (w) => glass(Math.ceil(w.length / 1.34), 3, 0x456478))
  entry(l, entryGlass[0], 2.626, 'Science Village', 4.214, 1.641)
  for (let j = 0; j < 3; j++) {
    const x = -39.94 + 15.257 * j
    d.box(x, -6.98, x + 9.593, -5.214, 5.827, 6.258, 0x8e8880)
  }
  l.pad(5.152, -21.441, 21.634, -14.48)
}

export function diversity(l: Lot) {
  const m = l.core
  const sides = m.box(-44.441, -52.726, 44.469, 52.775, l.foot, 6.969, brick(0x906657), 0x8b8985)
  for (const w of sides) {
    w.strip(6.779, 7.068, 0.088, 0x84463b)
    const n = Math.floor(w.length / 13.69)
    for (let i = 1; i < n; i++) w.project((w.length * i) / n, 0.535, -0.248, 6.849, 0.177, brick(0x996d59))
  }
  const front = sides[0]
  front.project(20.852, 35.129, -0.081, 7.691, 0.792, brick(0xd4c9b2))
  front.face(20.754, 32.779, 0.832, 3.868, 0.861, glass(16, 1, 0x353332))
  front.project(20.773, 35.176, 7.603, 7.843, 0.873, 0x865c4f)
  entry(l, front, 19.04, 'Museum of Biological Diversity', 6.178, 1.272, 0, 0.913, 0x543e37)
  l.pad(-29.99, -63.068, -21.184, -52.642)
  for (const x of [-27.522, 6.527, 20.017]) for (const z of [-26.935, 14.712]) l.plant(x, z, 7.002, 6.222, 3.23, 0.768)
}
