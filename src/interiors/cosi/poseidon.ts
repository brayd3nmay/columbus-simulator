import * as T from 'three'
import { ScienceCenter, amber, aqua, rotation, tau, type Point } from './studio'

const marble = 0xabb2bf
const lapis = 0x536b97
const bronze = 0xea9640
const beveledRock = new T.DodecahedronGeometry(1)

function face(m: ScienceCenter) {
  // Taper the jaw, part the hair in stepped waves, then lay in the eye sockets,
  // brow, nose and beard as separate carved planes.
  const profile = [
    [0.22, -1.03],
    [0.47, -0.9],
    [0.659, -0.625],
    [0.785, -0.19],
    [0.818, 0.31],
    [0.773, 0.81],
    [0.51, 1.04],
    [0, 1.15],
  ]
  m.add(
    new T.LatheGeometry(
      profile.map(([r, h]) => new T.Vector2(r, h)),
      25,
    ),
    [0, 0, 0],
    [1, 1, 0.93],
    marble,
    'stone',
  )
  for (const s of [-1, 1]) {
    m.globe([0.748 * s, -0.165, -0.163], [0.202, 0.316, 0.182], marble, 'stone', rotation(0, 0, -s * 0.27))
    m.add(
      beveledRock,
      [s * 0.408, -0.295, 0.531],
      [0.346, 0.373, 0.181],
      marble,
      'stone',
      rotation(0, 0.39 * s, 0.31 * s),
    )
    m.at([s * 0.33, 0.078, 0.655], 0.39 * s, () => {
      m.globe([0, 0, 0.028], [0.231, 0.124, 0.035], 0x283951, 'stone', rotation(0, 0, s * 0.146))
      m.globe([0, -0.003, 0.068], [0.169, 0.068, 0.055], 0xb8d8f5, 'stone', rotation(0, 0, s * 0.146))
      m.globe([-s * 0.026, -0.007, 0.117], [0.056, 0.056, 0.022], 0x1d6a98, 'paint')
      m.oval([-s * 0.029, -0.016, 0.137], [0.033, 0.033, 0.008], aqua, 'light')
    })
    m.curve(
      [
        [s * 0.042, 0.151, 0.757],
        [s * 0.222, 0.211, 0.755],
        [s * 0.512, 0.273, 0.586],
        [s * 0.779, 0.324, 0.3],
      ],
      [0.08, 0.114, 0.097, 0.012],
      marble,
      'stone',
    )
    m.curve(
      [
        [s * 0.094, -0.362, 0.903],
        [s * 0.306, -0.397, 0.833],
        [s * 0.49, -0.634, 0.612],
        [s * 0.716, -0.613, 0.511],
      ],
      [0.084, 0.112, 0.119, 0.006],
      0xc9c7bd,
      'stone',
    )
    for (let j = 0; j < 5; j++) {
      const d = j * 0.168
      m.curve(
        [
          [s * (0.43 + j * 0.083), 0.58 - d, 0.424 - d * 0.88],
          [s * (0.857 + j * 0.09), 0.473 - d, 0.168 - d * 0.89],
          [s * (1.01 + j * 0.136), 0.824 - 1.72 * d, -0.096 - d],
          [s * (0.857 + j * 0.175), 0.918 - 2.8 * d, -0.211 - d],
        ],
        [0.118, 0.23, 0.19, 0.046, 0.001],
        j % 2 ? 0x7888a1 : 0x98a9be,
        'stone',
      )
      const x = 0.105 + j * 0.122
      m.curve(
        [
          [s * x, -0.387, 0.627 - 0.472 * d],
          [s * (x + 0.127), -0.786, 0.756 - 0.56 * d],
          [s * (x + 0.018), -1.25 + 0.25 * d, 0.91 - 0.784 * d],
          [s * (x - 0.192), -1.471 + 0.444 * d, 0.789 - 0.337 * d],
        ],
        [0.096, 0.189, 0.167, 0.083, 0.012],
        j % 2 ? 0x98a8b3 : marble,
        'stone',
      )
    }
  }
  m.rod([0, -0.303, 0.812], [0, 0.245, 0.707], 0.172, marble, 'stone', 0.087, 5)
  m.curve(
    [
      [-0.207, -0.503, 0.758],
      [0, -0.475, 0.838],
      [0.207, -0.503, 0.758],
    ],
    [0.024, 0.057, 0.024],
    0x4b596d,
    'stone',
  )
  m.curve(
    [
      [0, -0.558, 0.765],
      [0, -0.869, 0.897],
      [0, -1.229, 0.937],
      [0.24, -1.631, 0.932],
    ],
    [0.221, 0.293, 0.184, 0.007],
    0xb7b6b1,
    'stone',
  )
  m.rod([0, 0.623, 0], [0, 0.93, 0], 0.834, bronze, 'brass', 0.884, 40)
  m.ring([0, 0.63, 0], 0.841, 0.047, amber, 'brass', true)
  for (let j = 0; j < 12; j++)
    m.at([0, 0, 0], (j * tau) / 12, () => {
      const h = j % 2 === 0 ? 1.852 : 1.578
      m.rod([0, 0.924, 0.803], [0, h, 1.226], 0.247, bronze, 'brass', 0.007, 5)
      m.oval([0, 0.792, 0.873], [0.094, 0.136, 0.052], 0x32ccee, 'paint')
    })
}

function arms(m: ScienceCenter) {
  for (const s of [-1, 1]) {
    const y = s < 0 ? 4.251 : 3.353
    m.curve(
      [
        [0.46 * s, 3.502, 0],
        [1.296 * s, 3.702, -0.049],
        [2.279 * s, 3.372, 0.257],
        [3.215 * s, y, 0.971],
      ],
      [0.658, 0.53, 0.432, 0.371, 0.446, 0.261],
      marble,
      'stone',
      16,
      14,
    )
    m.add(beveledRock, [s * 1.239, 3.586, 0.158], [0.739, 0.739, 0.622], lapis, 'stone')
    m.rod([2.883 * s, y - 0.267 * (y - 3.372), 0.706], [3.18 * s, y - 0.024, 0.95], 0.385, bronze, 'brass', 0.328, 18)
    m.globe([s * 3.303, y + 0.112, 1.059], [0.419, 0.204, 0.352], marble, 'stone')
    for (let j = 0; j < 4; j++) {
      const z = 0.82 + 0.15 * j
      const l = j === 1 ? 0.091 : 0
      m.curve(
        [
          [s * 3.401, y + 0.095, z],
          [s * (3.676 + l), y + 0.256, z],
          [s * (3.75 + l), y + 0.466, z - 0.067],
        ],
        [0.107, 0.09, 0.057],
        marble,
        'stone',
        6,
      )
    }
    m.curve(
      [
        [3.17 * s, y + 0.08, 1.227],
        [3.088 * s, y + 0.318, 1.386],
        [3.218 * s, y + 0.433, 1.415],
      ],
      [0.154, 0.108, 0.07],
      marble,
      'stone',
    )
  }
  // Luminous sea glass held over the water.
  m.globe([-3.332, 5.021, 1.051], [0.492, 0.492, 0.492], 0x72eaff, 'light')
  for (let j = 0; j < 3; j++) {
    m.add(
      new T.TorusGeometry(0.537, 0.016, 6, 36),
      [-3.332, 5.021, 1.051],
      [1, 1, 1],
      0xe1fdff,
      'light',
      rotation(0.42 + j * 0.615, 0.812 * j, -0.31),
    )
  }
}

function wave(m: ScienceCenter, s: number) {
  for (let j = 0; j < 4; j++) {
    const dx = j * 0.131
    const points: Point[] = [
      [0.24 * s, 1.511, -0.121],
      [s * (1.711 + dx), 1.37, -0.69],
      [s * (2.649 + dx), 2.384, -0.988],
      [s * (3.116 + dx), 3.32, -1.375],
      [s * (3.803 + dx), 3.661, -1.483],
      [s * (4.16 + dx), 3.346, -1.524],
      [s * (3.931 + dx), 3.039, -1.416],
    ]
    for (const p of points) {
      p[1] -= j * 0.151
      p[2] += j * 0.12
    }
    m.curve(
      points,
      [0.172, 0.291, 0.163, 0.157, 0.104, 0.091, 0.017],
      j === 0 ? 0xb0d7df : j === 1 ? 0x3297bf : 0x166887,
      'stone',
      31,
      7,
    )
  }
}

export function poseidon(m: ScienceCenter) {
  // A deliberately original wave-crowned sea god rising from basalt columns.
  for (let i = 0; i < 73; i++) {
    const a = i * 2.4,
      r = Math.sqrt(i / 73) * 3.93
    const x = Math.sin(a) * r,
      z = Math.cos(a) * r * 0.747 - 0.321
    const h = 0.743 + (1 - r / 4) * 1.54 + m.random() * 0.66
    const size = 0.382 + m.random() * 0.238
    const color = [0x34466c, 0x395883, 0x517e9a, 0x364a7a, 0x624e87][i % 5]
    m.rod([x, 0.306, z], [x, h, z], size, color, 'stone', size * 0.949, 6)
    m.add(
      beveledRock,
      [x, h - 0.062, z],
      [size, 0.304, size],
      color,
      'stone',
      rotation(m.random(), m.random(), m.random()),
    )
  }
  for (const s of [-1, 1]) wave(m, s)
  const profile = [
    [1.33, 0.932],
    [0.702, 2.425],
    [1.126, 3.124],
    [1.523, 3.693],
    [0.642, 4.087],
    [0.625, 4.92],
  ]
  m.add(
    new T.LatheGeometry(
      profile.map(([r, h]) => new T.Vector2(r, h)),
      22,
    ),
    [0, 0, 0],
    [1, 1, 0.794],
    marble,
    'stone',
  )
  for (const s of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      m.curve(
        [
          [0.067 * s, 2.382 + j * 0.262, 0.617 + j * 0.095],
          [0.811 * s, 2.679 + j * 0.195, 0.424 + j * 0.107],
          [s * 1.323, 3.02 + 0.201 * j, 0.203],
        ],
        [0.117, 0.149, 0.081],
        j % 2 ? lapis : 0x6888aa,
        'stone',
      )
    }
  }
  // A layered shell clasp holds the two sides of the mantle together.
  m.ring([0, 3.337, 1.133], 0.348, 0.052, bronze, 'brass')
  m.globe([0, 3.337, 1.125], [0.321, 0.321, 0.109], 0x37cfdc, 'brass')
  m.globe([0, 3.337, 1.21], [0.129, 0.129, 0.051], 0x94ecff, 'light')
  for (const s of [-1, 1]) {
    m.curve(
      [
        [0.218 * s, 3.548, 1.142],
        [0.771 * s, 3.772, 0.965],
        [1.311 * s, 3.994, 0.673],
      ],
      [0.053, 0.071, 0.051],
      bronze,
      'brass',
    )
    m.curve(
      [
        [0.224 * s, 3.125, 1.149],
        [0.598 * s, 3.215, 0.952],
        [1.227 * s, 3.641, 0.709],
      ],
      [0.035, 0.062, 0.049],
      bronze,
      'brass',
    )
  }
  arms(m)
  m.at([0, 5.233, 0.049], -0.111, () => face(m), 0.138)
}
