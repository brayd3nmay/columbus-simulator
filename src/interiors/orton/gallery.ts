import * as THREE from 'three'
import { Museum, texture, type Point } from './model'
import { megalonyx } from './skeletons'

const pi = Math.PI
const oak = 0xb86d3e
const walnut = 0x663b23
const trim = 0xe39b5b
const brass = 0xe4b473
const stone = new THREE.IcosahedronGeometry(1)
const mineral = new THREE.IcosahedronGeometry(1, 1)
const points = mineral.attributes.position
for (let i = 0; i < points.count; i++) {
  const x = points.getX(i),
    y = points.getY(i),
    z = points.getZ(i)
  const roughness = 1 + 0.19 * Math.sin(34 * x + 66 * y + 53 * z)
  points.setXYZ(i, x * roughness, y * roughness, z * roughness)
}
mineral.computeVertexNormals()
const crystal = new THREE.CylinderGeometry(0.57, 1, 1, 6)

type Cabinet = {
  title: string
  note: string
  type: 'cube' | 'prism' | 'rock' | 'fossil' | 'glow'
  palette: number[]
}

// Specimen groups drawn from https://ortonmuseum.osu.edu/exhibits/minerals-ohio
const minerals: Cabinet[] = [
  {
    title: 'Fluorite',
    note: 'Allen, Ottawa and Wood counties',
    type: 'cube',
    palette: [0x71e7bf, 0x714bb9, 0x91a5ff, 0xb673d6],
  },
  {
    title: 'Quartz',
    note: 'Huron and Licking counties',
    type: 'prism',
    palette: [0xfff1ee, 0xa4bdda, 0xcdb3e8, 0xffb79b],
  },
  {
    title: 'Pyrite',
    note: 'Franklin, Logan, Lucas and Ross counties',
    type: 'cube',
    palette: [0xe2b54f, 0xc28227, 0xffcd79, 0xffe095],
  },
  {
    title: 'Celestine',
    note: 'Ottawa and Wood counties',
    type: 'prism',
    palette: [0xa9e6e8, 0x6cacda, 0xe4edf6, 0x428ba9],
  },
  {
    title: 'Calcite',
    note: 'Erie, Lucas, Paulding and Wood counties',
    type: 'prism',
    palette: [0xffa24b, 0xffd482, 0xc98443, 0xbac4cf],
  },
]
const fossils: Cabinet[] = [
  {
    title: 'Ordovician',
    note: 'Trilobites lived on the seafloor.',
    type: 'fossil',
    palette: [0x7a6343, 0x9e8d79, 0xccb381],
  },
  {
    title: 'Silurian',
    note: 'Reefs grew in warm, shallow seas.',
    type: 'rock',
    palette: [0xb28964, 0x9b6f4a, 0x9b6941],
  },
  { title: 'Devonian', note: 'Armored fish ruled the seas.', type: 'fossil', palette: [0xac926e, 0x916c49, 0x77654e] },
  {
    title: 'Carboniferous',
    note: 'Swamp forests left beds of coal.',
    type: 'rock',
    palette: [0x594b45, 0x464546, 0x948478],
  },
  {
    title: 'Pleistocene',
    note: 'Glaciers shaped much of Ohio.',
    type: 'rock',
    palette: [0x7e664d, 0x998574, 0xc59f74],
  },
]
const endCases: Cabinet[] = [
  {
    title: 'Meteorites',
    note: 'The collection includes Allende and Murchison.',
    type: 'rock',
    palette: [0x384147, 0x66574e, 0x413e36],
  },
  {
    title: 'Fluorescent minerals',
    note: 'Ultraviolet light brings these colors to life.',
    type: 'glow',
    palette: [0x13e087, 0x9857ee, 0x2698ff, 0xff3359, 0xffab32],
  },
  {
    title: 'Ohio flint',
    note: 'Ohio’s official gemstone since 1965.',
    type: 'rock',
    palette: [0xa16f3d, 0x9cabb0, 0x6e5a42],
  },
]

function specimen(m: Museum, c: Cabinet, i: number, scale: number) {
  const glow = c.type === 'glow'
  const hue = c.palette[i % c.palette.length]
  const rock = () => new THREE.Quaternion().setFromEuler(new THREE.Euler(m.random(), m.random(), m.random()))
  if (c.type === 'rock' || glow) {
    m.add(mineral, [0, 0.19 * scale, 0], [0.77 * scale, 0.54 * scale, 0.61 * scale], hue, glow ? 'uv' : 'fossil')
    for (let j = 0; j < 9; j++) {
      const r = scale * (0.24 + m.random() * 0.36)
      const x = scale * (m.random() - 0.5) * 1.22
      const y = 0.66 * r + scale * 0.3 * (1 - Math.abs(x / scale))
      const color = new THREE.Color(hue).multiplyScalar(0.47 + m.random() * 0.83)
      m.add(
        glow ? mineral : stone,
        [x, y, scale * (m.random() - 0.5) * 0.63],
        [r, r * 0.88, r],
        color.getHex(),
        glow ? 'uv' : 'fossil',
        rock(),
      )
    }
  } else if (c.type === 'fossil') {
    m.add(stone, [0, 0.41 * scale, 0], [1.19 * scale, 0.668 * scale, 0.79 * scale], hue, 'fossil', rock())
    m.oval([0, scale * 0.64, 0], [scale * 0.594, scale * 0.55, scale * 0.27], hue)
    // A coiled shell emerging from the fossil matrix.
    const path: Point[] = []
    for (let j = 0; j <= 24; j++) {
      const a = (j * pi) / 6,
        r = scale * (0.025 + 0.019 * j)
      path.push([r * Math.cos(a), scale * 0.74 + r * Math.sin(a), scale * 0.234])
    }
    m.curve(path, [0.015 * scale, 0.067 * scale, 0.132 * scale], 0xf4d4a3, 'fossil', 27, 5)
  } else {
    m.add(stone, [0, scale * 0.185, 0], [scale, scale * 0.38, scale * 0.73], 0x8f7971, 'stone')
    for (let j = 0; j < 7; j++) {
      const x = scale * (m.random() - 0.5) * 1.19
      const z = scale * (m.random() - 0.5) * 0.78
      const r = scale * (0.18 + m.random() * 0.214)
      const h = scale * (0.51 + m.random() * 0.92)
      const color = new THREE.Color(hue).multiplyScalar(0.55 + m.random() * 0.75)
      if (c.type === 'cube') {
        m.at(
          [x, r + 0.236 * scale, z],
          m.random(),
          () => m.box([0, 0, 0], [2 * r, 2 * r, 2 * r], color.getHex()),
          m.random() * 0.6,
        )
      } else {
        m.at(
          [x, scale * 0.14, z],
          m.random() * pi * 2,
          () => {
            m.add(crystal, [0, h * 0.42, 0], [r, 0.84 * h, r], color.getHex(), 'paint')
            m.rod([0, 0.84 * h, 0], [0, h, 0], 0.57 * r, color.getHex(), 'paint', 0, 6)
          },
          m.random() * 0.74,
        )
      }
    }
  }
  m.shadow(0, 0.005, 0, scale * 2.6, scale * 1.8)
}

function drawers(m: Museum, width: number, height: number, depth: number) {
  m.box([0, height / 2, 0], [width, height, depth], oak, 'wood')
  m.box([0, 0.048, 0], [width + 0.03, 0.096, depth + 0.035], walnut, 'wood')
  m.box([0, height - 0.044, 0], [width + 0.04, 0.088, depth + 0.04], trim, 'wood')
  const n = Math.round(width / 0.63)
  for (let j = 0; j < n; j++) {
    const x = ((j + 0.5) / n - 0.5) * width
    m.box([x, height * 0.53, depth / 2], [width / n - 0.08, height - 0.231, 0.023], walnut, 'wood')
    m.box([x, height * 0.53, depth / 2 + 0.015], [width / n - 0.112, height - 0.27, 0.043], oak, 'wood')
    m.oval([x, height - 0.198, depth / 2 + 0.051], [0.016, 0.016, 0.024], brass, 'brass')
  }
}

function cabinet(m: Museum, c: Cabinet, width: number) {
  const glow = c.type === 'glow'
  const shade = glow ? 0x090925 : 0xe9dac4
  drawers(m, width, 0.687, 0.736)
  m.box([0, 1.65, -0.35], [width, 1.97, 0.069], shade, 'light')
  m.box([0, 2.739, 0], [width, 0.157, 0.79], oak, 'wood')
  m.box([0, 2.634, 0], [width, 0.041, 0.771], trim, 'wood')
  m.box([0, 2.598, 0.044], [width - 0.165, 0.023, 0.56], glow ? 0x7344f4 : 0xfff9d8, 'light')
  for (const s of [-1, 1]) {
    m.box([s * (width / 2 - 0.021), 1.66, 0], [0.043, 1.945, 0.77], walnut, 'wood')
    m.box([s * (width / 2 - 0.036), 1.66, 0.384], [0.07, 1.945, 0.041], oak, 'wood')
  }
  m.box([0, 1.662, 0.367], [width - 0.126, 1.969, 0.012], 0xb7d9ea, 'glass')
  m.plane(
    [0, 2.269, -0.312],
    width - 0.195,
    0.461,
    texture(768, 160, (cx) => {
      cx.fillStyle = glow ? '#07091d' : '#e9dac4'
      cx.fillRect(0, 0, 768, 160)
      cx.fillStyle = glow ? '#ff4d58' : '#3c221a'
      cx.font = 'bold 46px Georgia, serif'
      cx.textAlign = 'center'
      cx.fillText(c.title.toUpperCase(), 384, 69, 728)
      cx.fillStyle = glow ? '#bbcbff' : '#74513d'
      cx.font = '27px Georgia, serif'
      cx.fillText(c.note, 384, 124, 728)
    }),
  )
  if (glow) {
    m.plane(
      [0, 1.365, -0.311],
      width - 0.1,
      1.31,
      texture(512, 256, (ctx) => {
        for (let row = 0; row < 3; row++)
          for (let j = 0; j < 6; j++) {
            const x = (512 * (j + 0.5)) / 6,
              y = 236 - 87 * row
            const gradient = ctx.createRadialGradient(x, y, 0, x, y, 45)
            gradient.addColorStop(
              0,
              '#' + new THREE.Color(c.palette[(j + row) % c.palette.length]).getHexString() + '6c',
            )
            gradient.addColorStop(1, '#00000000')
            ctx.fillStyle = gradient
            ctx.fillRect(x - 45, y - 45, 90, 90)
          }
      }),
      true,
    )
  }
  for (let row = 0; row < 3; row++) {
    const y = 0.711 + row * 0.45
    m.box([0, y, 0], [width - 0.09, 0.032, 0.695], glow ? 0x111337 : 0xfff4dd, 'light')
    m.box([0, y, 0.345], [width - 0.09, 0.026, 0.023], glow ? 0x5840af : 0xa1bfb5, 'light')
    const count = Math.floor(width / 0.388)
    for (let j = 0; j < count; j++) {
      const x = width * ((j + 0.5) / count - 0.5)
      m.at([x, y + 0.019, -0.054], 0, () => specimen(m, c, j + row, 0.127 + 0.051 * m.random()))
      m.at(
        [x, y + 0.053, 0.232],
        0,
        () => {
          m.box([0, 0, 0], [0.151, 0.073, 0.006], glow ? 0x96a8ff : 0xfff9e6, 'light')
          m.tag(glow ? 'Fluorescence' : c.title)
        },
        -pi / 5,
      )
    }
  }
  m.shadow(0, 0.008, 0.329, width * 1.54, 0.87)
}

function sloth(m: Museum) {
  m.shadow(0, 0.009, 0, 4.05, 2.94)
  m.box([0, 0.086, 0], [2.782, 0.172, 1.35], 0x211f1c)
  m.box([0, 0.186, 0], [2.825, 0.059, 1.399], 0x216e59)
  for (const side of [-1, 1]) {
    m.shadow(-0.12 + side * 0.13, 0.219, 0.399 * side, 0.95, 0.39)
    for (const x of [-1.55, 1.8]) m.shadow(x, 0.004, 0.93 * side, 0.57, 0.57)
  }
  m.shadow(-1.06, 0.219, 0, 0.61, 0.33)
  megalonyx(m)
  for (const s of [-1, 1]) {
    for (const x of [-1.55, 1.8]) {
      m.rod([x, 0.005, s * 0.93], [x, 0.06, s * 0.93], 0.157, 0xaf977d, 'brass', 0.067)
      m.rod([x, 0.055, s * 0.93], [x, 0.853, s * 0.93], 0.023, 0xc9b49c, 'brass')
      m.oval([x, 0.88, s * 0.93], [0.048, 0.048, 0.048], 0xb39876, 'brass')
    }
    m.curve(
      [
        [-1.55, 0.875, s * 0.93],
        [0.13, 0.606, s * 0.93],
        [1.8, 0.875, s * 0.93],
      ],
      0.021,
      0x14362f,
      'paint',
      20,
      7,
    )
    if (s < 0)
      m.curve(
        [
          [-1.55, 0.875, 0.93],
          [-1.55, 0.693, 0],
          [-1.55, 0.875, -0.93],
        ],
        0.021,
        0x14362f,
        'paint',
        20,
      )
  }
  m.at([1.783, 0, 0], pi / 2, () => {
    m.rod([0, 0, 0], [0, 0.956, 0], 0.033, 0x294d42)
    m.box([0, 0.031, 0], [0.48, 0.062, 0.31], 0x294d42)
    m.at(
      [0, 1, 0],
      0,
      () => {
        m.box([0, 0, 0], [0.821, 0.455, 0.056], 0x784c31, 'wood')
        m.plane(
          [0, 0, 0.031],
          0.774,
          0.417,
          texture(736, 396, (c) => {
            c.fillStyle = '#efe9cb'
            c.fillRect(0, 0, 736, 396)
            c.fillStyle = '#325144'
            c.font = 'bold 49px Georgia, serif'
            c.fillText('Jefferson’s ground sloth', 39, 79)
            c.font = 'italic 36px Georgia, serif'
            c.fillText('Megalonyx jeffersonii', 39, 134)
            c.fillStyle = '#aa8148'
            c.fillRect(39, 167, 656, 3)
            c.fillStyle = '#44392a'
            c.font = '30px Georgia, serif'
            c.fillText('Found in Holmes County, Ohio, in 1890,', 39, 229)
            c.fillText('this skeleton has stood in Orton Hall since', 39, 277)
            c.fillText('1896. Look at the enormous curved claws.', 39, 325)
          }),
        )
      },
      -pi / 3,
    )
  })
}

function trilobite(m: Museum) {
  m.shadow(0, 0.005, 0, 4.79, 2.262)
  drawers(m, 2.784, 0.831, 1.089)
  m.box([0, 0.855, 0], [2.688, 0.059, 1.031], 0x2c3430)
  m.shadow(-0.326, 0.887, 0, 2.18, 1.157)
  m.shadow(0.862, 0.887, 0, 0.95, 0.631)
  for (const s of [-1, 1]) {
    m.box([s * 1.351, 1.153, 0], [0.014, 0.618, 1.068], 0xb7d5e8, 'glass')
    m.box([0, 1.153, s * 0.526], [2.69, 0.618, 0.013], 0xb7d5e8, 'glass')
    for (const t of [-1, 1]) m.box([s * 1.35, 1.154, t * 0.525], [0.019, 0.623, 0.019], brass, 'brass')
    m.box([0, 1.461, s * 0.528], [2.72, 0.022, 0.028], brass, 'brass')
  }
  m.box([0, 1.461, 0], [2.7, 0.012, 1.044], 0xb7d5e8, 'glass')
  m.oval([-0.326, 0.906, 0], [0.86, 0.066, 0.48], 0xbda686, 'stone')
  m.oval([-0.326, 0.992, 0], [0.732, 0.123, 0.34], 0x846953)
  for (let i = 0; i < 8; i++) {
    const x = -0.51 + i * 0.069
    m.curve(
      [
        [x - 0.054, 1.008, -0.337],
        [x, 1.115, -0.122],
        [x, 1.159, 0],
        [x, 1.115, 0.122],
        [x - 0.054, 1.008, 0.337],
      ],
      [0.018, 0.033, 0.036, 0.033, 0.018],
      0xc9a875,
    )
  }
  m.oval([0.087, 1.019, 0], [0.294, 0.151, 0.362], 0xc19b68)
  for (const s of [-1, 1]) m.oval([0.15, 1.161, s * 0.116], [0.061, 0.042, 0.044], 0x66523d)
  m.rod([0.862, 0.875, 0.028], [0.862, 1.017, 0.028], 0.022, 0x866b49, 'brass')
  m.at(
    [0.862, 1.044, 0.028],
    0,
    () => {
      m.box([0, 0, -0.014], [0.706, 0.415, 0.026], 0x68412c, 'wood')
      m.plane(
        [0, 0, 0],
        0.673,
        0.379,
        texture(632, 356, (c) => {
          c.fillStyle = '#e5d6ba'
          c.fillRect(0, 0, 632, 356)
          c.fillStyle = '#533b26'
          c.font = 'italic bold 61px Georgia, serif'
          c.fillText('Isotelus', 41, 91)
          c.font = '31px Georgia, serif'
          c.fillText('Ohio’s state invertebrate fossil', 41, 166)
          c.fillText('was a trilobite that lived in the', 41, 213)
          c.fillText('Ordovician seas.', 41, 260)
        }),
      )
    },
    -pi / 3,
  )
}

export function gallery(m: Museum) {
  // Open doorway to the atrium. The gallery has a lower, flat ceiling.
  const floor = texture(768, 1008, (c) => {
    c.fillStyle = '#ada394'
    c.fillRect(0, 0, 768, 1008)
    for (let y = 0; y < 21; y++)
      for (let x = 0; x < 16; x++) {
        c.fillStyle = 'hsl(35, 23%, ' + (68 + m.random() * 4) + '%)'
        c.fillRect(48 * x + 0.45, 48 * y + 0.45, 47.1, 47.1)
      }
    for (let i = 0; i < 70000; i++) {
      c.fillStyle = i % 2 ? '#33221612' : '#fff3e630'
      c.fillRect(m.random() * 768, m.random() * 1008, 0.6, 0.6)
    }
    for (let j = 0; j < 5; j++)
      for (const x of [175, 384, 593]) {
        const y = 112 + 200 * j
        const g = c.createRadialGradient(x, y, 0.01, x, y, 149)
        g.addColorStop(0, '#fff6dd93')
        g.addColorStop(1, '#fff6dd00')
        c.fillStyle = g
        c.fillRect(x - 160, y - 160, 320, 320)
      }
    for (const x of [61, 707]) {
      const edge = c.createLinearGradient(x, 0, x < 384 ? x + 75 : x - 75, 0)
      edge.addColorStop(0, '#3c292250')
      edge.addColorStop(1, '#3c292200')
      c.fillStyle = edge
      c.fillRect(x - 75, 0, 150, 1008)
    }
  })
  m.at([0, 0, -10.6], 0, () => m.plane([0, 0, 0], 9.6, 12.6, floor), -pi / 2)
  m.box([0, 3.25, -10.6], [9.6, 0.11, 12.6], 0xcdc2ae, 'light')
  m.box([0, 1.64, -16.96], [9.6, 3.28, 0.12], 0xd6cbb9)
  for (const s of [-1, 1]) {
    m.box([s * 4.85, 1.65, -10.6], [0.1, 3.3, 12.6], 0xe3d4bc)
    m.box([s * 2.946, 1.65, -4.43], [3.692, 3.3, 0.161], 0xe3d4bc)
    m.box([s * 1.104, 1.325, -4.361], [0.059, 2.65, 0.279], walnut, 'wood')
    m.box([s * 4.577, 2.991, -10.6], [0.457, 0.41, 12.6], 0xd8c6ab)
    m.box([s * 4.5, 2.818, -10.6], [0.764, 0.085, 12.6], walnut, 'wood')
    for (let i = 0; i < 5; i++) {
      const exhibit = (s < 0 ? minerals : fossils)[i]
      m.at([s * 4.344, 0, -6.15 - i * 2.179], (-s * pi) / 2, () => cabinet(m, exhibit, 2.178))
    }
  }
  m.box([0, 2.977, -4.445], [2.2, 0.676, 0.18], 0xd4c8b5)
  for (let i = 0; i < 3; i++) m.at([(i - 1) * 2.607, 0, -16.415], 0, () => cabinet(m, endCases[i], 2.607))
  for (let i = -6; i <= 6; i++) m.box([i * 0.747, 3.18, -10.6], [0.021, 0.027, 12.6], 0xb4aa98)
  for (let j = 0; j < 15; j++) {
    const z = -4.861 - j * 0.833
    m.box([0, 3.181, z], [9.6, 0.025, 0.021], 0xb4aa98)
    if (j % 3 === 1)
      for (const x of [-2.615, 0, 2.615]) {
        m.box([x, 3.156, z], [0.67, 0.049, 0.803], 0x917f71)
        m.box([x, 3.128, z], [0.637, 0.021, 0.771], 0xfffbea, 'light')
      }
  }
  m.at([0.091, 0, -8.75], -1.03, () => sloth(m))
  m.at([0, 0, -13.183], 0, () => trilobite(m))
}
