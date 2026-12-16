import * as THREE from 'three'
import type { Museum, Point } from './model'

const ochre = 0xd1ab77
const cast = 0xe2c696
const umber = 0x735641
const ivory = 0xf9e6ba
const iron = 0x302f31

function bone(m: Museum, a: Point, b: Point, r: number, color = cast) {
  const mid = a.map((v, i) => (v + b[i]) / 2) as Point
  mid[1] += r * 0.42
  m.curve([a, mid, b], [r * 1.45, r * 0.94, r * 0.74, r * 0.75, r, r * 1.34], color, 'fossil', 7, 8)
  m.oval(a, [r * 1.45, r * 1.1, r * 1.7], color)
  m.oval(b, [r * 1.4, r * 1.26, r * 1.56], color)
}

function spine(m: Museum, path: Point[], count: number, start: number, end: number, color: number) {
  const line = new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p)))
  const points = line.getSpacedPoints(count)
  for (let i = 0; i < count; i++) {
    const p = points[i]
    const r = THREE.MathUtils.lerp(start, end, i / count)
    const v = points[i + 1].clone().sub(p)
    const [x, y, z] = p.toArray()
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), v.clone().normalize())
    m.add(
      new THREE.SphereGeometry(1, 7, 4),
      [x, y, z],
      [v.length() * 0.7, r, r * 1.04],
      i % 4 ? color : umber,
      'fossil',
      q,
    )
    // Neural spines and lateral processes of each vertebra.
    m.rod([x, y + 0.3 * r, z], [x - r * 0.55, y + r * 2.2, z], r * 0.65, color, 'fossil', r * 0.34, 6)
    m.rod([x, y + r * 0.45, z - r * 1.7], [x, y + r * 0.45, z + r * 1.7], r * 0.42, color, 'fossil', r * 0.39, 6)
  }
}

function theropodSkull(m: Museum) {
  for (const side of [-1, 1]) {
    const z = side * 0.18
    // Two open fenestrae and the orbit on each side of the skull.
    m.curve(
      [
        [0, 0, z * 0.9],
        [0.12, 0.24, z],
        [0.4, 0.26, z],
        [0.76, 0.09, z * 0.82],
        [1.07, -0.1, z * 0.43],
        [1.09, -0.2, z * 0.35],
      ],
      [0.055, 0.08, 0.059, 0.056, 0.06, 0.055],
      cast,
      'fossil',
      16,
      9,
    )
    m.curve(
      [
        [0, 0, z * 0.9],
        [0.06, -0.16, z * 1.08],
        [0.42, -0.11, z],
        [0.86, -0.18, z * 0.74],
        [1.09, -0.2, z * 0.35],
      ],
      [0.08, 0.057, 0.032, 0.054, 0.047],
      ochre,
      'fossil',
      14,
      9,
    )
    m.curve(
      [
        [0.13, -0.17, z],
        [0.24, 0.02, z],
        [0.2, 0.24, z],
      ],
      [0.052, 0.031, 0.054],
      cast,
    )
    m.curve(
      [
        [0.38, -0.11, z],
        [0.45, 0.04, z],
        [0.4, 0.25, z],
      ],
      [0.05, 0.033, 0.058],
      cast,
    )
    m.curve(
      [
        [0.73, 0.1, z * 0.8],
        [0.85, -0.08, z * 0.8],
        [0.71, -0.16, z * 0.85],
      ],
      [0.05, 0.072, 0.055],
      ochre,
    )
    m.curve(
      [
        [0.89, 0.005, z * 0.62],
        [0.92, -0.16, z * 0.68],
      ],
      0.045,
      cast,
    )
    m.curve(
      [
        [0.028, -0.12, z],
        [0.2, -0.37, z],
        [0.55, -0.57, z * 0.87],
        [0.9, -0.77, z * 0.29],
      ],
      [0.072, 0.059, 0.064, 0.047],
      ochre,
    )
    m.curve(
      [
        [0.05, -0.15, z],
        [0.17, -0.22, z],
        [0.36, -0.42, z],
        [0.66, -0.605, z * 0.68],
        [0.9, -0.77, z * 0.3],
      ],
      [0.045, 0.034, 0.04, 0.041, 0.035],
      cast,
    )
    // A curved tooth row with a narrowing bite toward the snout.
    for (let i = 0; i < 15; i++) {
      const t = i / 14,
        x = 0.39 + t * 0.65,
        y = -0.13 - 0.084 * t
      const dz = z * (1 - 0.56 * t * t)
      const h = 0.066 + 0.047 * Math.sin(t * Math.PI)
      m.curve(
        [
          [x, y, dz],
          [x - 0.009, y - h * 0.53, dz],
          [x - 0.033, y - h, dz],
        ],
        [0.022, 0.015, 0.001],
        ivory,
        'fossil',
        4,
        6,
      )
      if (i < 12) {
        const u = i / 11,
          x2 = 0.38 + u * 0.49,
          y2 = -0.425 - 0.325 * u
        const z2 = z * (1 - 0.65 * u * u)
        m.rod([x2, y2, z2], [x2 - 0.05, y2 + 0.085, z2], 0.019, ivory, 'fossil', 0.001, 6)
      }
    }
  }
  m.oval([0.13, 0.15, 0], [0.17, 0.1, 0.2], ochre)
  m.oval([0.973, -0.15, 0], [0.16, 0.096, 0.128], ochre)
  m.oval([0.88, -0.76, 0], [0.07, 0.047, 0.082], cast)
  // The transverse crest is the distinctive feature of Cryolophosaurus.
  m.curve(
    [
      [0.41, 0.24, -0.18],
      [0.445, 0.39, -0.14],
      [0.44, 0.42, 0],
      [0.445, 0.39, 0.14],
      [0.41, 0.24, 0.18],
    ],
    [0.038, 0.054, 0.063, 0.054, 0.038],
    ochre,
  )
  for (let j = -4; j <= 4; j++) {
    m.rod([0.43, 0.19, 0.036 * j], [0.45, 0.41 - 0.005 * j * j, 0.036 * j], 0.04, cast, 'fossil', 0.02, 7)
  }
}

/** Free-hanging cast in Orton Hall's atrium, posed from public museum photographs. */
export function cryolophosaurus(m: Museum) {
  spine(
    m,
    [
      [-0.75, 3.63, 0],
      [-1.72, 3.41, -0.03],
      [-2.67, 3.22, -0.25],
      [-3.65, 3.05, -0.81],
      [-4.35, 3.21, -1.12],
    ],
    34,
    0.126,
    0.018,
    ochre,
  )
  spine(
    m,
    [
      [-0.75, 3.63, 0],
      [0.03, 3.57, 0],
      [0.76, 3.29, 0],
      [1.08, 3.2, 0.05],
    ],
    14,
    0.14,
    0.1,
    cast,
  )
  spine(
    m,
    [
      [1.08, 3.2, 0.05],
      [1.44, 3.38, 0.1],
      [1.68, 3.4, 0.16],
      [1.87, 3.3, 0.24],
    ],
    8,
    0.097,
    0.079,
    ochre,
  )
  m.at([1.87, 3.3, 0.24], -0.31, () => theropodSkull(m))

  for (const side of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const t = i / 11
      const x = -0.49 + t * 1.43
      const h = 3.66 - 0.44 * t * t
      const bow = 0.24 + 0.17 * Math.sin(t * Math.PI)
      const depth = 0.45 + 0.47 * Math.sin(t * Math.PI * 0.93)
      m.curve(
        [
          [x, h, 0.072 * side],
          [x - 0.15, h - 0.18, bow * side],
          [x - 0.24, h - depth * 0.62, bow * side * 1.12],
          [x - 0.23, h - depth * 0.88, bow * side * 0.85],
          [x - 0.17, h - depth, bow * side * 0.49],
        ],
        [0.033, 0.026, 0.019, 0.013, 0.003],
        i % 3 ? cast : ochre,
        'fossil',
        12,
      )
    }
    m.curve(
      [
        [1.08, 3.2, side * 0.08],
        [1.01, 3.06, side * 0.23],
        [0.92, 2.9, side * 0.31],
        [0.6, 3.03, side * 0.42],
      ],
      [0.046, 0.064, 0.088, 0.024],
      ochre,
    )
    for (let i = 0; i < 5; i++) {
      const x = 1.08 + i * 0.13
      const y = 3.16 + 0.035 * i
      m.curve(
        [
          [x, y, 0.06 * side],
          [x - 0.055, y - 0.095, 0.125 * side],
          [x - 0.22, y - 0.2, side * 0.16],
        ],
        [0.024, 0.018, 0.002],
        cast,
      )
    }
    // Shoulder, humerus, separate radius and ulna, and three grasping digits.
    const shoulder: Point = [0.9, 2.96, side * 0.305]
    const elbow: Point = [0.65, 2.6, side * 0.395]
    const wrist: Point = [1.035, 2.4 + side * 0.1, side * 0.43]
    bone(m, shoulder, elbow, 0.045)
    bone(m, elbow, wrist, 0.029)
    bone(m, [0.61, 2.55, side * 0.4], [1.02, wrist[1] - 0.065, side * 0.43], 0.024, ochre)
    for (let i = -1; i <= 1; i++) {
      const z = side * (0.43 + i * 0.044)
      const tip: Point = [1.14 + i * 0.054, wrist[1] - 0.165, z]
      bone(m, wrist, tip, 0.017, ochre)
      m.curve(
        [tip, [tip[0] - 0.016, tip[1] - 0.089, z], [tip[0] - 0.08, tip[1] - 0.156, z]],
        [0.031, 0.02, 0.001],
        umber,
      )
    }
    // Flared pelvic girdle, pubis and ischium.
    const z = side * 0.235
    m.curve(
      [
        [-1.24, 3.57, z * 0.65],
        [-0.89, 3.68, z],
        [-0.58, 3.64, z],
        [-0.29, 3.47, z * 0.9],
      ],
      [0.032, 0.112, 0.144, 0.032],
      ochre,
    )
    m.curve(
      [
        [-1.12, 3.6, z],
        [-0.865, 3.39, z],
        [-0.68, 3.505, z],
        [-0.45, 3.6, z],
      ],
      [0.058, 0.099, 0.057, 0.088],
      cast,
    )
    m.curve(
      [
        [-0.77, 3.51, z],
        [-0.57, 3.12, z * 0.73],
        [-0.37, 2.64, z * 0.35],
        [-0.23, 2.54, z * 0.24],
      ],
      [0.063, 0.053, 0.06, 0.079],
      ochre,
    )
    m.curve(
      [
        [-0.74, 3.39, z],
        [-0.94, 3.11, z * 0.7],
        [-1.02, 2.95, z * 0.41],
      ],
      [0.061, 0.04, 0.024],
      cast,
    )
    const hip: Point = [-0.745, 3.45, 0.306 * side]
    const knee: Point = [-0.21 + side * 0.22, 2.69, 0.33 * side]
    const ankle: Point = [-0.92 + side * 0.51, 1.77, 0.405 * side]
    const toes: Point = [-0.83 + side * 0.74, 1.25 + side * 0.018, 0.46 * side]
    bone(m, hip, knee, 0.092, ochre)
    bone(m, knee, ankle, 0.069)
    bone(m, [knee[0] - 0.11, 2.72, 0.39 * side], [ankle[0] - 0.04, 1.77, 0.465 * side], 0.037, ochre)
    for (let j = -1; j <= 1; j++) {
      const base: Point = [toes[0] + j * 0.031, toes[1], toes[2] + j * 0.064]
      bone(m, [ankle[0] + j * 0.019, ankle[1], ankle[2] + j * 0.037], base, 0.032)
      const knuckle: Point = [base[0] + 0.19, base[1] - 0.08, base[2] + j * 0.105]
      const claw: Point = [knuckle[0] + (j === 0 ? 0.17 : 0.09), knuckle[1] - 0.061, knuckle[2] + j * 0.07]
      bone(m, base, knuckle, 0.032, ochre)
      bone(m, knuckle, claw, 0.026, cast)
      m.curve(
        [claw, [claw[0] + 0.075, claw[1] - 0.032, claw[2]], [claw[0] + 0.137, claw[1] - 0.092, claw[2]]],
        [0.046, 0.03, 0.001],
        umber,
      )
    }
  }
  for (const [x, y, z] of [
    [-0.75, 3.63, 0],
    [1.07, 3.2, 0],
    [-2.67, 3.22, -0.25],
  ]) {
    m.rod([x, y, z], [x, 7.6, z], 0.005, iron, 'paint', 0.005, 5)
  }
}

/** The gallery's Jefferson's ground sloth, rearing on its hind limbs and tail. */
export function megalonyx(m: Museum) {
  const dark = 0x836446,
    brown = 0x966f4a,
    pale = 0xcda274
  spine(
    m,
    [
      [-1.19, 0.25, 0],
      [-0.95, 0.45, 0],
      [-0.6, 0.99, 0],
      [-0.43, 1.37, 0],
    ],
    12,
    0.035,
    0.098,
    dark,
  )
  spine(
    m,
    [
      [-0.43, 1.37, 0],
      [0.13, 1.74, 0],
      [0.73, 1.96, 0],
      [0.98, 2.16, 0],
    ],
    16,
    0.096,
    0.054,
    dark,
  )
  m.oval([1.09, 2.25, 0], [0.16, 0.13, 0.117], dark)
  m.oval([1.255, 2.235, 0], [0.15, 0.072, 0.095], brown)
  m.oval([1.36, 2.225, 0], [0.06, 0.052, 0.056], 0x49382b)
  for (const side of [-1, 1]) {
    const z = side * 0.095
    m.curve(
      [
        [1, 2.22, z],
        [1.13, 2.116, z],
        [1.28, 2.133, z * 0.84],
        [1.37, 2.171, z * 0.53],
      ],
      [0.054, 0.042, 0.04, 0.033],
      brown,
    )
    m.curve(
      [
        [1.03, 2.27, z],
        [1.147, 2.195, z * 1.25],
        [1.229, 2.257, z],
      ],
      [0.035, 0.016, 0.02],
      dark,
    )
    for (let i = 0; i < 13; i++) {
      const t = i / 12,
        x = -0.27 + 0.98 * t,
        y = 1.52 + 0.45 * t
      const bow = 0.17 + 0.198 * Math.sin(t * Math.PI)
      m.curve(
        [
          [x, y, 0.044 * side],
          [x + 0.045, y - 0.094, bow * side],
          [x + 0.125, y - 0.376, bow * side],
          [x + 0.239, y - 0.54, bow * 0.38 * side],
          [x + 0.27, y - 0.55, 0.01 * side],
        ],
        [0.029, 0.023, 0.014, 0.019, 0.009],
        i % 4 ? dark : pale,
      )
    }
    m.curve(
      [
        [-0.69, 1.39, 0.26 * side],
        [-0.44, 1.26, 0.22 * side],
        [-0.18, 1.33, 0.19 * side],
        [-0.34, 1.48, 0.22 * side],
        [-0.69, 1.39, 0.26 * side],
      ],
      [0.08, 0.063, 0.067, 0.077, 0.069],
      brown,
    )
    m.curve(
      [
        [0.39, 1.89, 0.2 * side],
        [0.67, 1.83, 0.26 * side],
        [0.71, 1.73, 0.27 * side],
        [0.35, 1.73, 0.32 * side],
      ],
      [0.045, 0.078, 0.079, 0.028],
      dark,
    )
    const knee: Point = [0.01 + side * 0.13, 0.76, side * 0.36]
    const ankle: Point = [-0.31 + side * 0.13, 0.33, side * 0.397]
    bone(m, [-0.44, 1.31, side * 0.265], knee, 0.093, pale)
    bone(m, knee, ankle, 0.057, brown)
    bone(m, [knee[0], 0.765, side * 0.44], [ankle[0], 0.32, side * 0.47], 0.037, dark)
    const elbow: Point = [1.16 + side * 0.052, 1.48, side * 0.379]
    const palm: Point = [1.58 - side * 0.1, 2.04 + side * 0.08, side * 0.43]
    bone(m, [0.715, 1.791, side * 0.24], elbow, 0.065, dark)
    bone(m, elbow, palm, 0.052, brown)
    bone(m, [elbow[0] + 0.105, 1.426, side * 0.39], [palm[0] + 0.083, palm[1] - 0.02, side * 0.42], 0.038, brown)
    for (let j = -1; j <= 1; j++) {
      const toe: Point = [ankle[0] + 0.33, 0.243, ankle[2] + j * 0.086]
      bone(m, ankle, toe, 0.033, dark)
      m.curve([toe, [toe[0] + 0.074, 0.25, toe[2]], [toe[0] + 0.143, 0.223, toe[2]]], [0.042, 0.029, 0.001], brown)
      const base: Point = [palm[0] + 0.065, palm[1] + 0.142, palm[2] + j * 0.078]
      bone(m, palm, base, 0.034, pale)
      m.curve(
        [base, [base[0] - 0.025, base[1] + 0.091, base[2]], [base[0] - 0.168, base[1] + 0.188, base[2]]],
        [0.047, 0.047, 0.001],
        dark,
      )
    }
  }
  for (const [x, h] of [
    [-0.458, 1.35],
    [0.622, 1.86],
  ])
    m.rod([x, 0.21, 0], [x, h, 0], 0.022, iron)
}
