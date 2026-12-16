import * as T from 'three'
import { lit, Masonry, rect, windows, Wall, type Finish, type Point } from './masonry.ts'

// Looking east from Dorrian Green, +Z is to the visitor's right.
// https://cosi.org/visit and https://mkskstudios.com/dialogue/grand-opening-dorrian-green
const pi = Math.PI,
  tau = pi * 2
const centerZ = -3.15,
  entryX = -45.83
const pearl = lit(0xf5f3e9, 0xd09665, 0x687ea2)
const warm = lit(0xfff8d6, 0xffc275)
const steel = 0x89959c,
  dark = 0x263648,
  metal = 0xc1c5c1
const silver = lit(0xf3efe4, 0x8494af, 0x343d53)
const amber = lit(0xd19f55, 0xffac53, 0x68442e)
// Light the entry as one atrium. Keep the shared city shader's sky reflection
// but dial back the randomly illuminated offices on these adjoining panels.
function lobbyGlass(bottom: number, top: number): Finish {
  return {
    base: 0x203445,
    grid: { bays: 1, floors: 1, width: 0.974, height: 0.974, glass: 0x456482, light: 0.087 },
    bottom,
    top,
  }
}
const blueGlass = lobbyGlass(0x38516c, 0xbf8e5c)
const transom = lobbyGlass(0x405e79, 0x91a7b7)
const sidelights = lobbyGlass(0x223b56, 0x556d7d)
type XYZ = [number, number, number]

// The vertical profile rolls inward at the roof. Thin white lips catch the
// light differently from the panels as they bend around the long arc in plan.
const profile = [
  [0, -0.104],
  [0.62, -0.118],
  [8.1, -0.238],
  [13.4, -0.141],
  [16.76, 0.132],
  [19.19, 0.718],
  [20.58, 1.497],
  [21.68, 2.989],
]
export function bowedWall(m: Masonry, a: number, westA: number, b: number, westB: number) {
  const bays = Math.max(1, Math.round((b - a) / 2.535))
  const wash = [0x283440, 0x6381a2, 0x435172, 0x384664, 0x354059, 0x32465a, 0x344762, 0x36445d]
  const point = (t: number, k: number, d: number): XYZ => [
    westA + (westB - westA) * t + profile[k][1] + d,
    profile[k][0],
    a + (b - a) * t,
  ]
  for (let j = 1; j < profile.length; j++) {
    const strip = (s: number, e: number, d: number, q: number, f: Finish) => {
      m.face([point(e, j - 1, q), point(e, j, q), point(s, j, d), point(s, j - 1, d)], f)
    }
    strip(0, 1, 0, 0, j === 1 ? steel : lit(0xe5e9ee, wash[j - 1], wash[j]))
    if (b - a < 1.4) continue
    for (let i = 0; i < bays; i++) {
      const u = i / bays
      strip(u, u + 0.06 / (b - a), -0.079, -0.017, j === 1 ? dark : 0x909aaa)
      strip(u + 0.06 / (b - a), u + 0.102 / (b - a), -0.016, -0.079, silver)
    }
  }
}

// Build the sign as raised metal strokes. The same letters can wrap the
// vertical flutes of the drum or stand off the rectangular gallery wall.
function letters(m: Masonry, x: number, z: number, y: number, w: number, drum = false) {
  const scale = w / 11.43
  const xyz = (u: number, h: number, offset: number): XYZ => {
    const a = (u - 5.715) * scale
    const xx = drum ? x + 9.32 * (1 - Math.cos(a / 9.32)) : x
    const zz = drum ? 9.32 * Math.sin(a / 9.32) : a
    return [xx - offset, y + (h - 2.38) * scale, z + zz]
  }
  const litFace = lit(0xfff9e4, 0xffeecc, 0xffedc9)
  const quad = (a: Point, b: Point, c: Point, d: Point) => {
    const corner = (p: Point, h: number) => xyz(p[0], p[1], h)
    m.face([corner(d, 0.314), corner(c, 0.314), corner(b, 0.314), corner(a, 0.314)], litFace)
    for (const [p, q] of [
      [a, d],
      [c, b],
    ])
      m.face([corner(p, 0), corner(q, 0), corner(q, 0.314), corner(p, 0.314)], steel)
    m.face(
      [d, c, b, a].map((p) => xyz(p[0] + 0.114, p[1] - 0.159, 0.116)),
      0x685b4c,
    )
  }
  const stroke = (points: Point[], r: number) => {
    const last = points.length - 1
    const closed = Math.hypot(points[0][0] - points[last][0], points[0][1] - points[last][1]) < 0.0001
    const cross = (i: number): [Point, Point] => {
      const t = points[i > 0 ? i - 1 : closed ? last - 1 : 0],
        v = points[i < last ? i + 1 : closed ? 1 : last]
      const d = r / Math.hypot(v[0] - t[0], v[1] - t[1]),
        dx = d * (v[1] - t[1]),
        dy = d * (t[0] - v[0])
      const [u, h] = points[i]
      return [
        [u + dx, h + dy],
        [u - dx, h - dy],
      ]
    }
    let [a, b] = cross(0)
    for (let j = 1; j < points.length; j++) {
      const [d, c] = cross(j)
      quad(a, b, c, d)
      a = d
      b = c
    }
  }
  const arc = (u: number, h: number, r: number, from: number, to: number, thickness: number) => {
    const points: Point[] = []
    for (let j = 0; j <= 28; j++) {
      const a = from + ((to - from) * j) / 28
      points.push([u + r * Math.cos(a), h + r * Math.sin(a)])
    }
    stroke(points, thickness)
  }
  arc(1.775, 1.947, 1.397, 0.43 * pi, 1.55 * pi, 0.333)
  arc(4.187, 2.813, 1.269, 0, tau, 0.623)
  const bend = new T.CatmullRomCurve3(
    [
      [8.957, 3.521],
      [8.063, 3.974],
      [7.053, 3.842],
      [6.685, 3.16],
      [6.991, 2.603],
      [8.591, 2.021],
      [8.803, 1.38],
      [8.382, 0.758],
      [7.63, 0.658],
      [6.491, 1.017],
    ].map(([a, b]) => new T.Vector3(a, b, 0)),
  )
  stroke(
    bend.getPoints(38).map((p) => [p.x, p.y]),
    0.38,
  )
  stroke(
    [
      [10.576, 0.659],
      [10.576, 2.902],
    ],
    0.493,
  )
  arc(10.569, 4.129, 0.664, 0, tau, 0.253)
  for (const u of [-0.314, 0, 0.314]) m.halos.add(x - 0.407, y, z + w * u, w * 0.312, 0xffd481, 0.159)
}

function doorBank(m: Masonry, x: number, z: number, angle: number, count: number) {
  const half = 0.664 * count
  const at = (u: number, d: number): Point => [
    x + u * Math.sin(angle) - d * Math.cos(angle),
    z + u * Math.cos(angle) + d * Math.sin(angle),
  ]
  const wall = new Wall(m, at(half, 0), at(-half, 0))
  m.prism([at(half, 0), at(-half, 0), at(-half, -2.64), at(half, -2.64)], 0, 4.305, dark)
  const panel = (u: number, w: number, lo: number, hi: number, d: number, f: Finish) => wall.panel(-u, w, lo, hi, d, f)
  const trim = (u: number, w: number, lo: number, hi: number, d: number, f: Finish) => wall.relief(-u, w, lo, hi, d, f)
  for (let j = 0; j < count; j++) {
    const u = -half + 1.328 * (j + 0.5)
    const fixed = j === 0 || j === count - 1
    panel(u, 1.282, 0.148, 2.612, 0.028, fixed ? sidelights : blueGlass)
    panel(u, 1.282, 2.722, 3.995, 0.029, transom)
    trim(u - 0.667, 0.092, 0.081, 4.021, 0.116, metal)
    trim(u, 1.294, 0.065, 0.227, 0.127, steel)
    panel(u, 1.276, 1.426, 1.451, 0.065, 0xe1ded1)
    if (fixed) {
      panel(u, 1.272, 0.813, 1.052, 0.047, lit(0x235071, 0x336890))
      for (let k = 0; k < 5; k++) panel(u, 0.814 - k * 0.107, 1.394 + k * 0.081, 1.431 + k * 0.081, 0.073, pearl)
    } else {
      const pull = u + (j % 2 ? 0.483 : -0.483)
      trim(pull, 0.049, 0.726, 1.395, 0.222, metal)
      for (const h of [0.737, 1.372]) wall.disk(-pull, h, 0.054, 0.231, silver, 10)
      wall.disk(-u, 1.683, 0.106, 0.063, warm)
      for (const s of [-1, 1]) wall.brace(-u + 0.053 * s, 1.664, -u, 1.711, 0.019, 0.069, dark)
    }
  }
  trim(half, 0.092, 0.081, 4.022, 0.116, metal)
  trim(0, half * 2 + 0.171, 2.587, 2.751, 0.152, steel)
  trim(0, half * 2 + 0.16, 3.947, 4.185, 0.214, metal)
  trim(0, half * 2 + 0.218, 4.185, 4.329, 0.247, amber)
  trim(0, half * 2 + 0.091, 3.932, 3.977, 0.224, warm)
  if (!angle) {
    trim(0, 3.467, 2.923, 3.597, 0.155, dark)
    wall.label('E N T R A N C E', 3.247, 2.972, 0.461, 0.162, '#fffaed')
  }
  for (const s of [-1, 1]) wall.lamp(s * half * 0.582, 3.925, 0.331, 3.691, 0xffbc67, 0.235)
}

function rotunda(m: Masonry) {
  const x = entryX + 9.18
  m.round(x, centerZ, 9.189, 4.103, 23.278, lit(0xd2a962, 0xffad56, 0x96612f), 72)
  m.round(x, centerZ, 9.239, 23.2, 23.362, pearl, 72)
  m.round(x, centerZ, 9.11, 23.362, 23.46, 0x8a99a5, 72)
  m.round(x, centerZ, 8.74, 23.46, 23.529, 0x578598, 72)
  // Corrugations in the bronze also conceal the joints of the three glass bays.
  const rib = (i: number, h: number, r: number): XYZ => {
    const a = (i * pi) / 164
    return [x - r * Math.cos(a), h, centerZ + r * Math.sin(a)]
  }
  for (let i = -81; i <= 80; i++) {
    const y = Math.abs(i + 0.5) > 72 || Math.abs(Math.abs(i + 0.5) - 25) < 4 ? 0.037 : 4.056
    m.face([rib(i + 1, y, 9.212), rib(i + 1, 23.206, 9.212), rib(i + 0.5, 23.206, 9.251), rib(i + 0.5, y, 9.251)], amber)
    m.face(
      [rib(i + 0.5, y, 9.251), rib(i + 0.5, 23.206, 9.251), rib(i, 23.206, 9.212), rib(i, y, 9.212)],
      lit(0xb88e53, 0xde8839, 0x6d482c),
    )
  }
  m.round(x, centerZ, 9.257, 4.023, 4.164, 0x624526, 64)
  doorBank(m, entryX, centerZ, 0, 6)
  for (const s of [-1, 1]) {
    const a = s * 0.907
    doorBank(m, x - 8.84 * Math.cos(a), centerZ + 8.84 * Math.sin(a), a, 4)
  }
  letters(m, entryX - 0.11, centerZ, 10.26, 8.689, true)
  m.halos.add(entryX - 0.47, 6.51, centerZ, 13.052, 0xffac5a, 0.179)
}

export function museumEntrance(m: Masonry) {
  rotunda(m)
  for (const side of [-1, 1]) poster(m, side)
  const natural = m.box(-47.45, 20.426, 4.852, 26.236, 0, 5.462, 0x849496, steel)[3]
  natural.relief(0, 26.44, 5.362, 5.548, 0.221, metal)
  natural.label('American Museum of Natural History', 3.652, 20.778, 2.023, 0.198, '#edf5fd')
  natural.panel(-5.35, 7.386, 0.173, 2.137, 0.087, windows(steel, 4, 1, 0.967, 0.968, 0x345875))
  for (let i = -48; i <= 48; i++) natural.panel(i * 0.265, 0.04, 0.156, 5.344, 0.043, 0x637587)
  for (const [z, d] of [
    [-38.9, 34.82],
    [56.85, 15.01],
  ]) {
    const annex = m.box(-43, z, 14.42, d, 0, 10.31, 0x939da4, 0x82878b)
    annex[3].panel(0, d, 9.979, 10.161, 0.1, lit(metal, 0x7e9db2))
    for (let j = 1; j < d / 0.266; j++) annex[3].panel(j * 0.266 - d * 0.5, 0.038, 0.161, 10.237, 0.056, 0x75828a)
    if (z < 0) letters(m, -50.289, -30.976, 5.672, 13.117)
  }
}

// Graphic exhibition pennants on the two returns of the entry court.
function poster(m: Masonry, s: number) {
  if (typeof document === 'undefined') return
  const ocean = s < 0
  const z = centerZ + s * 14.327,
    x = -47.951
  const canvas = document.createElement('canvas')
  canvas.width = 384
  canvas.height = 896
  const c = canvas.getContext('2d')!
  const bg = c.createLinearGradient(0, 0, 334, 881)
  bg.addColorStop(0, ocean ? '#058bad' : '#a32a3c')
  bg.addColorStop(0.53, ocean ? '#173560' : '#c04428')
  bg.addColorStop(1, ocean ? '#081632' : '#54122d')
  c.fillStyle = bg
  c.fillRect(0, 0, 384, 896)
  c.strokeStyle = ocean ? '#a7ffff44' : '#ffe1ac44'
  c.lineWidth = 2
  for (let j = 0; j < 28; j++) {
    c.beginPath()
    c.ellipse(80, 452, 90 + j * 21, 99 + j * 5, -0.65, 0, tau)
    c.stroke()
  }
  c.fillStyle = ocean ? '#79f4fc' : '#ffbc4b'
  c.beginPath()
  c.arc(192, 420, 156, 0, tau)
  c.fill()
  c.fillStyle = ocean ? '#143455' : '#551325'
  if (ocean) {
    // Humpback and calf silhouettes.
    const whale = new Path2D(
      'M 341,341 Q 352,469 239,494 L 277,574 Q 204,553 174,488 Q 102,469 26,395 Q 66,438 31,485 Q 14,455 9,401 Q -29,393 -39,333 Q 31,340 51,391 Q 201,438 283,359 Z',
    )
    c.fill(whale)
    c.save()
    c.translate(188, 169)
    c.scale(0.46, 0.46)
    c.fill(whale)
    c.restore()
    for (let j = 0; j < 7; j++) {
      c.fillStyle = '#f0feff'
      c.beginPath()
      c.arc(253 + Math.sin(j * 1.73) * 18, 362 - j * 16, 3 + j * 0.59, 0, tau)
      c.fill()
    }
  } else {
    c.fill(
      new Path2D(
        'M -4,493 Q 33,461 94,432 L 78,326 L 157,378 L 218,355 L 306,381 L 370,452 L 343,462 L 351,484 L 309,482 Q 253,519 185,493 L 114,542 L -8,584 Z',
      ),
    )
    c.fillStyle = '#ffcd77'
    c.fill(new Path2D('M 143,388 L 292,300 L 201,403 Z M 82,358 L 186,277 L 132,409 Z M 281,386 L 345,359 L 309,424 Z'))
    c.beginPath()
    c.arc(223, 423, 11, 0, tau)
    c.fill()
    c.strokeStyle = '#ffc759'
    c.lineWidth = 4
    c.beginPath()
    c.moveTo(349, 458)
    c.lineTo(260, 469)
    c.stroke()
  }
  c.textAlign = 'center'
  c.fillStyle = '#fffdf3'
  c.font = 'bold 36px Arial,sans-serif'
  c.fillText('C O S I', 192, 101)
  c.font = '900 73px Arial,sans-serif'
  c.fillText(ocean ? 'O C E A N' : 'DINOSAURS', 192, 717, 338)
  c.font = 'bold 24px Arial,sans-serif'
  c.fillStyle = ocean ? '#86f2ff' : '#ffd08f'
  c.fillText(ocean ? 'Waves and currents' : 'The ancient world', 192, 774)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const sign = new T.Mesh(new T.PlaneGeometry(4.083, 9.527), new T.MeshBasicMaterial({ map }))
  sign.position.set(x, 11.401, z)
  sign.rotation.y = -pi / 2
  m.signs.push(sign)
  for (const y of [6.599, 16.214]) m.box(x + 0.277, z, 0.711, 4.429, y - 0.062, y + 0.062, steel)
  m.halos.add(x - 0.27, 8.91, z, 6.48, ocean ? 0x4ac3ff : 0xfe5e33, 0.173)
}

const planters = [
  [-55.282, 3.36],
  [-64.558, 4.616],
  [-73.183, 3.461],
]
const seatWalls = [-31.981, -22.49, 4.609, 11.994]

function paving(m: Masonry) {
  // The plaza bands tighten up at the splash pad. Keep the accessible centre
  // flush with the street's ground plane, including the route to the doors.
  const strip = (x1: number, x2: number, z1: number, z2: number, h: number, c: number) => {
    m.face(
      [
        [x1, h, z1],
        [x1, h, z2],
        [x2, h, z2],
        [x2, h, z1],
      ],
      c,
    )
  }
  for (const [a, b, n, s, count] of [
    [-159, -131, -33.6, 14.32, 13],
    [-131, -109, -19.427, -2.72, 11],
    [-109, -84, -33.6, 14.32, 13],
    [-84, -50, -32.19, 12.32, 17],
    [-50, -41, -16.166, 7.22, 4],
  ]) {
    const d = (b - a) / count
    for (let j = 0; j < count; j++) {
      const x = a + j * d
      strip(x, x + d, n, s, 0.056, j % 2 ? 0x778393 : 0xe7ddca)
    }
  }
  // Pale ramp and landing. The two side approaches retain their contrasting bands.
  strip(-84, -45.9, -17.69, 3.96, 0.071, 0xd9ccb2)
  strip(-48.27, -45.91, -7.024, 0.72, 0.082, 0x444d58)
  for (const [z, d] of [
    [-27.47, 9.2],
    [8.64, 6.62],
  ]) {
    strip(-84, -52, z - d * 0.5, z + d * 0.5, 0.074, 0xcac2ac)
    for (let j = 0; j <= 18; j++) {
      const x = -83.49 + j * 1.731
      strip(x, x + 0.03, z - d * 0.5, z + d * 0.5, 0.081, 0x78716a)
    }
  }
  for (const u of seatWalls) {
    m.box(-63, u, 24.171, 0.562, 0.059, 0.534, 0xb7ae99)
    m.box(-63, u, 24.376, 0.665, 0.513, 0.626, 0xe1d2b6)
    for (let j = 0; j < 5; j++) {
      m.box(-53.089 - j * 4.781, u, 3.585, 0.534, 0.615, 0.699, 0x97633e)
    }
  }
}

export function dorrianGreen(m: Masonry) {
  paving(m)
  fossilGarden(m)
  seating(m)
  terrace(m)
  spectrum(m)
  playGarden(m)
  shadows(m)
}

// Small faceted metal extrusions share the building's shadow and lighting pass.
function rod(m: Masonry, p: XYZ, q: XYZ, r: number, c: Finish, end = r, sides = 6) {
  const a = new T.Vector3(...p),
    b = new T.Vector3(...q)
  const d = b.clone().sub(a).normalize()
  const u = Math.abs(d.y) < 0.99 ? new T.Vector3(0, 1, 0) : new T.Vector3(1, 0, 0)
  const v = new T.Vector3().crossVectors(d, u).normalize()
  u.crossVectors(v, d).normalize()
  const pt = (b: T.Vector3, t: number, r: number): XYZ =>
    b
      .clone()
      .addScaledVector(u, r * Math.cos(t))
      .addScaledVector(v, r * Math.sin(t))
      .toArray()
  for (let j = 0; j < sides; j++) {
    const t = (j * tau) / sides,
      n = ((j + 1) * tau) / sides
    m.face([pt(a, t, r), pt(a, n, r), pt(b, n, end), pt(b, t, end)], c)
  }
}

// The sculpture garden outside the natural history wing.
function fossilGarden(m: Masonry) {
  const x = -60.946,
    z = 20.776
  const rust = lit(0x9d5434, 0x834a1c, 0x381c11),
    copper = lit(0xcd7952, 0xd0652e, 0x4c2921)
  m.prism(rect(x, z, 5.961, 12.318, 0.822), 0.013, 0.428, 0xbab39e, 0x77764b)
  m.box(x, z, 2.858, 9.118, 0.421, 0.562, 0x615850, 0x9f9b82)
  const p = (u: number, h: number, d: number): XYZ => [x + d, h, z + u]
  const pipe = (a: XYZ, b: XYZ, r: number, q = r, f: Finish = rust) => rod(m, a, b, r, f, q)
  const spine = (u: number) => 2.607 + 0.601 * Math.cos((u + 0.071) * 0.879)
  for (let j = 0; j < 24; j++) {
    const u = -2.397 + j * 0.286
    const r = 0.196 - Math.max(0, u - 1) * 0.049
    pipe(p(u, spine(u), 0), p(u + 0.292, spine(u + 0.292), 0), r, r * 0.98)
    pipe(p(u, spine(u) - 0.011, 0), p(u + 0.119, spine(u) + r * 2.041, 0), r * 0.542, 0.018, copper)
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 11; j++) {
      const u = -1.741 + j * 0.293,
        w = 0.825 - 0.126 * u * u,
        y = spine(u)
      pipe(p(u, y, 0), p(u + 0.117, y - 0.426, w * s), 0.057)
      pipe(p(u + 0.117, y - 0.426, w * s), p(u + 0.253, y - 1.064, 0.827 * w * s), 0.054)
      pipe(p(u + 0.253, y - 1.064, 0.827 * w * s), p(u + 0.452, y - 1.475, 0.14 * s), 0.046, 0.017, copper)
    }
    for (const k of [-1, 1]) {
      const u = k * 1.223
      const step = u + s * k * 0.324
      pipe(p(u, spine(u) - 0.065, 0), p(u, 2.298, s * 0.69), 0.179, 0.228)
      pipe(p(u, 2.34, s * 0.69), p(u - 0.267 * k, 1.537, s * 0.803), 0.228, 0.137)
      pipe(p(u - 0.267 * k, 1.531, s * 0.803), p(step, 0.694, s * 0.871), 0.133, 0.186)
      m.round(x + s * 0.871, z + step, 0.229, 0.533, 0.747, rust, 8, 0.164)
    }
    const eye = p(-2.674, 2.208, s * 0.486)
    pipe(p(-1.942, 2.418, s * 0.199), eye, 0.294, 0.219)
    pipe(eye, p(-3.799, 1.538, s * 0.175), 0.217, 0.164)
    pipe(p(-3.812, 1.55, s * 0.175), p(-2.501, 1.403, s * 0.276), 0.111, 0.137)
    pipe(p(-2.501, 1.399, s * 0.276), p(-2.097, 2.318, s * 0.317), 0.14)
    pipe(eye, p(-4.022, 3.087, s * 0.596), 0.169, 0.008, copper)
    for (let j = 0; j < 5; j++) {
      const a = j * 0.379,
        b = a + 0.394
      const edge = (t: number) => p(-2.211 + 0.605 * Math.cos(t), 2.263 + 1.38 * Math.cos(t), s * 1.21 * Math.sin(t))
      pipe(eye, edge(a), 0.063, 0.097)
      pipe(edge(a), edge(b), 0.097)
      pipe(edge(a), p(-2.2 + 0.671 * Math.cos(a), 2.263 + 1.593 * Math.cos(a), s * 1.407 * Math.sin(a)), 0.106, 0.008, copper)
    }
  }
  pipe(p(-3.458, 1.819, 0), p(-4.041, 2.459, 0), 0.137, 0.011, copper)
  pipe(p(-3.262, 1.821, -0.312), p(-3.262, 1.821, 0.312), 0.188)
  for (const u of [-3.84, -1.967, 1.686, 3.824]) {
    m.round(x - 2.042, z + u, 0.162, 0.426, 0.596, steel)
    m.halos.add(x - 2.068, 0.741, z + u, 3.944, 0xff813b, 0.497)
  }
}

function seating(m: Masonry) {
  const red = lit(0xdc352b, 0x7b161b, 0x4d1122)
  for (const [x, z] of [
    [-89, -23.81],
    [-96.21, -24.29],
    [-104.13, -24.44],
    [-88.373, 6.315],
    [-96.394, 5.011],
    [-103.493, 5.428],
    [-134.585, 12.127],
    [-140.523, -33.541],
  ]) {
    m.round(x, z, 0.19, 0.04, 0.16, steel, 8)
    m.round(x, z, 0.047, 0.119, 3.016, metal, 6)
    m.round(x, z, 0.596, 0.798, 0.861, red, 12)
    m.round(x, z, 1.503, 2.511, 2.977, red, 10, 0.119)
    m.round(x, z, 1.508, 2.424, 2.521, red, 10)
    for (const s of [-1, 1]) {
      m.box(x + 0.908 * s, z, 0.468, 0.517, 0.087, 0.445, steel)
      m.box(x + 0.908 * s, z, 0.518, 0.537, 0.443, 0.498, red)
      m.box(x + 1.113 * s, z, 0.052, 0.524, 0.426, 0.926, red)
    }
  }
  for (const x of [-128, -120, -111, -102.842, -95.332, -87.255, -79.009, -70.711, -62.029]) {
    for (const s of [-1, 1]) {
      const z = -11.34 + s * (x > -84 ? 10.486 : 8.184)
      if (x > -84 && s > 0) continue
      m.round(x, z, 0.11, 0.049, 3.693, steel, 6)
      m.round(x, z, 0.131, 3.593, 4.67, warm, 6)
      m.round(x, z, 0.142, 4.668, 4.735, dark, 6)
      m.halos.add(x, 4.203, z, 6.271, 0xffbd69, 0.338)
    }
  }
}

function terrace(m: Masonry) {
  const leaf = lit(0x78913b, 0x283718, 0x34462d)
  for (const s of [-1, 1]) {
    const z = centerZ + s * 6.35
    for (let i = 0; i < 4; i++) {
      const x = -52.307 - i * 6.174
      m.round(x, z, 0.148, 0.066, 0.893, steel, 8)
      m.round(x, z, 0.151, 0.889, 0.985, warm, 8)
      m.round(x, z, 0.165, 0.98, 1.011, steel, 8)
      m.halos.add(x, 0.944, z, 2.791, 0xffbd68, 0.298)
    }
    for (const [x, w] of planters) {
      m.prism(rect(x, z, w, 1.341, 0.218), 0.076, 0.681, 0xc8bfad, 0x685338)
      for (let j = -4; j <= 4; j++) {
        const u = x + (j * w) / 10
        m.round(u, z + 0.147 * Math.sin(j), 0.515, 0.617, 0.966 + 0.091 * Math.cos(j * 1.74), leaf, 5, 0.27)
        for (let k = 0; k < 3; k++) {
          const a = k * 2.13 + j * 3.441
          const h = 1.061 + 0.128 * Math.sin(a * 2.189)
          const stem: XYZ = [u + 0.177 * Math.cos(a), h, z + 0.241 * Math.sin(a)]
          rod(m, [u, 0.792, z], stem, 0.017, 0x4a752e, 0.011, 3)
          const [bx, , bz] = stem
          for (let side = 0; side < 4; side++) {
            const point = (o: number): XYZ => [bx + 0.112 * Math.cos(o + a), h + 0.077, bz + 0.096 * Math.sin(o + a)]
            m.face([stem, point(side * 1.571), point((side + 1) * 1.571)], j % 3 ? 0xf7b318 : 0xdb452a)
            m.face([stem, point((side + 1) * 1.571), point(side * 1.571)], j % 3 ? 0xffdf85 : 0xfe8778)
          }
        }
      }
    }
  }
  fountain(m)
}

// Transparent spray is separate from the collision mesh so the public splash
// pad stays walkable. The whole fountain takes a single additional draw.
function fountain(m: Masonry) {
  const points: number[] = [],
    uv: number[] = [],
    indices: number[] = []
  for (let i = 0; i < 5; i++) {
    const x = -128 + i * 4.06
    for (const s of [-1, 1]) {
      const z = -11.3 + s * 4.619
      const c = lit(0xa7daef, i % 2 ? 0x2ce0f8 : 0x8271e4)
      m.round(x, z, 0.339, 0.068, 0.121, steel, 10)
      m.round(x, z, 0.176, 0.12, 0.139, c, 10)
      const h = 1.62 + 0.417 * Math.sin(i * 1.327)
      const start = points.length / 3
      for (let j = 0; j <= 18; j++) {
        const t = j / 18,
          r = 0.027 + 0.015 * t * t
        const tilt = Math.atan2(4 * h * (1 - 2 * t), 4.275)
        for (let k = 0; k < 5; k++) {
          const a = (k * tau) / 5
          points.push(
            x + r * Math.cos(a),
            0.137 - 0.091 * t + 4 * h * t * (1 - t) + r * Math.sin(a) * Math.cos(tilt),
            z - s * 4.275 * t + s * r * Math.sin(a) * Math.sin(tilt),
          )
          uv.push(t, i + s * 0.203)
          if (j === 18) continue
          const a0 = start + j * 5 + k,
            a1 = start + j * 5 + ((k + 1) % 5)
          indices.push(a0, a1, a1 + 5, a0, a1 + 5, a0 + 5)
        }
      }
      m.halos.add(x, 0.237, z, 3.927, i % 2 ? 0x44d4ff : 0x8683ff, 0.538)
    }
  }
  const foam = new T.BufferGeometry()
  foam.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  foam.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  foam.setIndex(indices)
  foam.computeVertexNormals()
  const water = new T.MeshPhongMaterial({
    color: 0xa1deff,
    emissive: 0x337ec8,
    specular: 0xf5fdff,
    shininess: 58,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
  })
  const seconds = { value: 0 }
  water.userData.night = true
  water.onBeforeCompile = (shader) => {
    shader.uniforms.seconds = seconds
    shader.vertexShader =
      'varying vec2 flow;\n' + shader.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n flow=uv;')
    shader.fragmentShader =
      'uniform float seconds; varying vec2 flow;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      float ripple=sin((flow.x-seconds*.76)*136.+flow.y*23.);
      diffuseColor.a=clamp(.561+.241*ripple+.223*sin(371.*flow.x-116.*seconds),.16,1.);
      diffuseColor.rgb+=.55*max(0.,ripple);
    `,
      )
  }
  const jets = new T.Mesh(foam, water)
  jets.onBeforeRender = () => {
    seconds.value = performance.now() * 0.001
  }
  m.signs.push(jets)
}

// A wind sculpture interpreting the faceted reflectors in Dorrian Green.
// The metal facets turn on local axes with a slight height-dependent lag.
function spectrum(m: Masonry) {
  const x = -95.33,
    z = 112.41
  m.round(x, z, 3.242, 0.009, 0.092, metal, 32)
  m.round(x, z, 1.106, 0.092, 0.457, steel, 16, 0.928)
  m.round(x, z, 0.161, 0.444, 10.638, silver, 10, 0.087)
  const facets = new T.BufferGeometry()
  facets.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [
        -0.21, -0.21, -0.21, 0.21, -0.21, -0.21, 0.21, 0.21, -0.21, -0.21, 0.21, -0.21, -0.21, -0.21, 0.21, 0.21, -0.21, 0.21,
        -0.21, 0.21, 0.21,
      ],
      3,
    ),
  )
  facets.setIndex([0, 1, 2, 0, 2, 3, 0, 4, 5, 0, 5, 1, 0, 3, 6, 0, 6, 4])
  const foil = facets.toNonIndexed()
  foil.computeVertexNormals()
  const iridescence = new T.MeshPhongMaterial({
    side: T.DoubleSide,
    color: 0xc6e1fa,
    shininess: 70,
    specular: 0xfefbde,
    emissive: 0x263b64,
  })
  const seconds = { value: 0 }
  iridescence.userData.night = true
  iridescence.onBeforeCompile = (shader) => {
    shader.uniforms.seconds = seconds
    shader.vertexShader =
      'uniform float seconds;\n' +
      shader.vertexShader
        .replace(
          '#include <beginnormal_vertex>',
          `
      #include <beginnormal_vertex>
      float t=seconds*.724+instanceMatrix[3].y*2.41;
      mat2 spin=mat2(cos(t),sin(t),-sin(t),cos(t));
      objectNormal.xz=spin*objectNormal.xz;
    `,
        )
        .replace(
          '#include <begin_vertex>',
          `
      #include <begin_vertex>
      transformed.xz=spin*transformed.xz;
    `,
        )
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_maps>',
      `
      #include <normal_fragment_maps>
      float alignment=dot(normal,normalize(vViewPosition));
      diffuseColor.rgb*=.779+.549*cos(vec3(.721,2.733,4.969)+alignment*11.);
    `,
    )
  }
  const prisms = new T.InstancedMesh(foil, iridescence, 42)
  const f = new T.Object3D()
  for (let j = 0; j < 42; j++) {
    const t = j / 41,
      a = j * 2.39996,
      r = 2.745 * (1 - t) + 0.112,
      y = 3.116 + 7.644 * t
    f.position.set(x + r * Math.cos(a), y, z + r * Math.sin(a))
    f.rotation.set(0.413 * Math.sin(a), a, 0.497 * Math.cos(a))
    f.updateMatrix()
    prisms.setMatrixAt(j, f.matrix)
    rod(m, [x, y - 0.762, z], f.position.toArray(), 0.037, steel, 0.029, 5)
  }
  prisms.onBeforeRender = () => {
    seconds.value = performance.now() * 0.001
  }
  m.signs.push(prisms)
  m.halos.add(x, 0.688, z, 5.11, 0x87d9ff, 0.331)
}

// Roof strip locations and the playground follow Columbus' 2025 aerial.
// https://maps.columbus.gov/arcgis/rest/services/Imagery/Imagery2025/MapServer
export function skylights(m: Masonry) {
  // One linear ridge runs almost the full length of the shell.
  const spine = (x: number, z: number): Point => [x - 19.27 + 0.019 * z, z]
  m.prism([spine(-2, -138), spine(2, -138), spine(2, 115), spine(-2, 115)], 22.15, 22.879, steel, 0xf4f1e3)
  for (const z of [-108.6, -75.84, 42.41, 77.36, 106.59]) {
    const [x] = spine(0, z)
    m.box(x + 7.318, z, 14.64, 5.31, 21.759, 22.913, metal, 0xf5f0e3)
    m.box(x + 10.915, z, 3.162, 2.147, 22.916, 23.368, steel)
  }
  // The roof of the front drum is surrounded by the atrium glazing.
  const skylight = windows(dark, 16, 11, 0.963, 0.924, 0x5388a5, 0.528)
  for (const [a, b] of [
    [-44.1, -21.53],
    [-16.95, 10.59],
  ]) {
    const glass: XYZ[] = [
      [a, 22.252, -14.43],
      [a, 22.252, 10.36],
      [b, 22.252, 14.27],
      [b, 22.252, -14.43],
    ]
    m.face(glass, skylight)
    m.face([...glass].reverse(), lit(0x5f7d8f, 0x40649a))
    for (let j = 0; j < 10; j++) {
      const x = a + ((b - a) * (j + 0.5)) / 10
      m.box(x, -1.972, 0.094, 24.91, 22.256, 22.387, steel)
    }
  }
  m.round(entryX + 9.18, centerZ, 8.804, 23.526, 23.63, metal, 56)
  for (const x of [-13.2, -5.062, 3.056]) {
    m.box(x, -0.353, 6.909, 22.22, 22.285, 23.05, metal, 0xeae9e2)
  }
  m.box(-4.179, -42.087, 27.261, 27.36, 22.142, 23.22, metal, 0xdeddd8)
  for (const x of [-17.625, 9.25]) m.box(x, -42.087, 0.358, 27.36, 23.191, 23.756, pearl)
  for (const z of [-55.601, -28.582]) m.box(-4.179, z, 27.261, 0.358, 23.191, 23.756, pearl)
  for (let j = 0; j < 16; j++) {
    const z = -44.661 + j * 4.417
    m.box(22.636, z, 8.807, 2.601, 19.449, 22.918, steel, 0xd7d9dc)
    m.box(22.636, z + 1.649, 8.863, 0.674, 19.449, 22.877, 0x49677d)
  }
}

function playGarden(m: Masonry) {
  const deck: Point[] = [
    [-108.3, 28.2],
    [-97.19, 22.74],
    [-93.7, 14.35],
    [-86.916, 14.35],
    [-86.617, 70.29],
    [-98.97, 59.219],
    [-104.922, 41.48],
  ]
  m.prism(deck, 0, 0.046, 0x205782, 0x357b90)
  for (const [x, z, r] of [
    [-92.626, 24.38, 5.41],
    [-97.1, 40.62, 4.38],
    [-93.239, 55.57, 3.987],
  ]) {
    m.round(x, z, r, 0.043, 0.067, 0x488f8c, 24)
    m.round(x, z, r * 0.702, 0.067, 0.078, 0x355a8c, 24)
  }
  const colors = [0xff922d, 0x74c451, 0xf2ce3d]
  for (let j = 0; j < 3; j++) {
    const x = -98.553 + j * 1.695,
      z = 40.83
    const p = (a: number): XYZ => [x, 1.172 * Math.sin(a) + 0.064, z + 1.172 * Math.cos(a)]
    for (let i = 0; i < 10; i++) rod(m, p((i * pi) / 10), p(((i + 1) * pi) / 10), 0.084, colors[j], 0.084, 5)
  }
  for (const x of [-94.176, -90.193]) {
    rod(m, [x, 0.051, 22.915], [x, 2.417, 24.217], 0.073, steel)
    rod(m, [x, 0.051, 25.51], [x, 2.417, 24.217], 0.073, steel)
  }
  rod(m, [-94.307, 2.409, 24.217], [-90.067, 2.409, 24.217], 0.078, metal)
  for (const x of [-93.104, -91.281]) {
    for (const u of [-0.261, 0.261]) rod(m, [x + u, 0.493, 24.27], [x + u, 2.41, 24.217], 0.017, steel, 0.017, 4)
    m.box(x, 24.27, 0.63, 0.313, 0.421, 0.503, 0xff7f1f)
  }
}

// Ground the edge of the entrance court and its low furniture with a small
// batch of feathered contact shadows. These have no collidable surface.
function shadows(m: Masonry) {
  const points: number[] = [],
    colors: number[] = [],
    indices: number[] = []
  const contact = (x: number, z: number, w: number, d: number, y: number, fade: number) => {
    const k = points.length / 3
    for (const offset of [0, fade])
      for (const [u, v] of rect(x, z, w + offset * 2, d + offset * 2)) {
        points.push(u, y, v)
        colors.push(0.008, 0.011, 0.016, offset ? 0 : 0.429)
      }
    indices.push(k, k + 2, k + 1, k, k + 3, k + 2)
    for (let j = 0; j < 4; j++) {
      const a = k + j,
        b = k + ((j + 1) % 4)
      indices.push(a, b, b + 4, a, b + 4, a + 4)
    }
  }
  for (const s of [-1, 1]) {
    for (const [x, w] of planters) contact(x, centerZ + s * 6.35, w, 1.202, 0.091, 0.665)
    for (let i = 0; i < 4; i++) contact(-52.307 - i * 6.174, centerZ + s * 6.35, 0.176, 0.176, 0.093, 0.417)
  }
  for (const z of seatWalls) contact(-63, z, 24.177, 0.57, 0.092, 0.567)
  contact(-45.756, centerZ, 1.419, 10.108, 0.094, 1.17)
  contact(-60.949, 20.778, 5.823, 12.069, 0.038, 1.423)
  contact(-60.947, 20.779, 1.813, 6.829, 0.574, 0.869)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 4))
  geo.setIndex(indices)
  const mat = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    vertexColors: true,
    side: T.DoubleSide,
    forceSinglePass: true,
  })
  m.signs.push(new T.Mesh(geo, mat))
}
