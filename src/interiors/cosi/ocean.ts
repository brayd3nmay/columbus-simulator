import * as T from 'three'
import { ScienceCenter, aqua, amber, ink, pi, radial, steel, tau, texture, rotation } from './studio'
import { poseidon } from './poseidon'
import { reef } from './reef'
import { centerX, nearDial, poolRadius, poolZ, water } from './water'

function tunnel(m: ScienceCenter) {
  m.box([0, 3.683, -8.831], [6.727, 1.102, 0.29], 0x10273c)
  m.plane(
    [0, 3.675, -8.677],
    6.651,
    1.053,
    texture(1192, 189, (c) => {
      const g = c.createLinearGradient(0, 0, 1192, 178)
      g.addColorStop(0, '#147fa7')
      g.addColorStop(0.341, '#073c6c')
      g.addColorStop(0.82, '#071a47')
      g.addColorStop(1, '#006997')
      c.fillStyle = g
      c.fillRect(0, 0, 1192, 189)
      c.lineWidth = 5
      for (const x of [47, 1120])
        for (let j = 0; j < 14; j++) {
          c.strokeStyle = '#9bf1eb88'
          c.beginPath()
          c.ellipse(x, 158, 122 + j * 22, 76 + j * 7, 0.44, 0, tau)
          c.stroke()
        }
      c.textAlign = 'center'
      c.font = 'bold 120px Arial, sans-serif'
      c.fillStyle = '#ecfeff'
      c.fillText('O C E A N', 596, 140)
    }),
  )
  m.box([0, -0.044, -11], [6.5, 0.088, 4], 0x233450)
  m.box([0, 3.245, -11.109], [6.521, 0.23, 3.94], ink)
  for (const s of [-1, 1]) {
    m.box([s * 3.361, 1.562, -11], [0.25, 3.13, 4.24], 0x132b46)
    m.box([s * 2.799, 0.008, -11], [0.062, 0.012, 4.011], aqua, 'light')
    for (const y of [0.27, 0.426, 1.587, 2.478]) m.rod([s * 3.162, y, -9.018], [s * 3.162, y, -13.032], 0.068, 0x5e7891)
  }
  for (let j = 0; j <= 5; j++) {
    const z = -9.118 - j * 0.754
    const hue = j % 2 === 0 ? aqua : 0x5d95fa
    for (const s of [-1, 1]) {
      m.box([s * 3.153, 1.523, z], [0.32, 3.098, 0.122], ink)
      m.box([s * 2.981, 1.5, z], [0.05, 2.993, 0.051], hue, 'light')
      m.rod([s * 3.158, 2.137, z], [s * 2.298, 3.112, z], 0.103, steel, 'paint', 0.098, 7)
      m.rod([s * 3.031, 2.087, z], [s * 2.218, 3.016, z], 0.037, hue, 'light')
    }
    m.box([0, 3.108, z], [6.379, 0.112, 0.201], ink)
    m.box([0, 3.042, z], [4.721, 0.035, 0.077], hue, 'light')
  }
  m.at([0, 3.529, -13.051], pi, () => m.sign([0, 0, 0], 5.74, 0.619, 'Entrance atrium', '', '#12334d', '#bbf7ff'))
}

function chamber(m: ScienceCenter) {
  const mural = texture(1536, 720, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 720)
    g.addColorStop(0, '#051028')
    g.addColorStop(0.48, '#112460')
    g.addColorStop(1, '#041027')
    c.fillStyle = g
    c.fillRect(0, 0, 1536, 720)
    radial(c, 518, 308, 462, '#009cea77')
    radial(c, 1126, 417, 388, '#a316ac88')
    for (let i = 0; i < 31; i++) {
      const x = 1536 * m.random()
      c.fillStyle = '#66b8ff0a'
      c.beginPath()
      c.moveTo(x, 0)
      c.lineTo(x - 184, 676)
      c.lineTo(x + 77, 676)
      c.lineTo(x + 39, 0)
      c.fill()
    }
    for (let j = 0; j < 270; j++) {
      const x = m.random() * 1536,
        y = m.random() * 720
      c.beginPath()
      c.arc(x, y, 0.53 + m.random() * 4.61, 0, tau)
      c.strokeStyle = '#67b9fe65'
      c.stroke()
    }
    for (let j = 0; j < 8; j++) {
      c.beginPath()
      const y = 323 + j * 51
      c.moveTo(0, 720)
      c.lineTo(0, y)
      for (let x = 0; x <= 1536; x += 8) {
        c.lineTo(x, y + Math.sin(0.014 * x + j) * 79 + Math.cos(0.007 * x - j * 0.775) * 73)
      }
      c.lineTo(1536, 720)
      c.closePath()
      c.fillStyle = '#030b26a6'
      c.fill()
    }
  })
  m.box([0, 9.565, -23.5], [20, 0.332, 21], 0x07111c)
  m.box([0, 4.7, -34.11], [20, 9.4, 0.22], 0x0a1223)
  m.box([0, 6.282, -12.898], [20, 6.343, 0.204], 0x0d1e33)
  m.plane([0, 4.702, -33.996], 20, 9.408, mural)
  for (const s of [-1, 1]) {
    m.box([s * 6.625, 1.56, -12.898], [6.75, 3.123, 0.204], 0x0d1e33)
    m.box([s * 10.127, 4.701, -23.5], [0.255, 9.402, 21], 0x101627)
    m.at([s * 9.987, 4.7, -23.5], (-s * pi) / 2, () => m.plane([0, 0, 0], 21, 9.4, mural))
    m.box([s * 9.918, 0.093, -23.5], [0.164, 0.186, 21], 0x203448)
    m.box([s * 9.83, 0.142, -23.5], [0.039, 0.037, 21], 0x2dd3dc, 'light')
    // Fluted pilasters and the ribbed support beams above them.
    for (let j = 0; j < 5; j++) {
      const z = -14 - j * 4.817
      m.rod([s * 9.813, 0, z], [s * 9.813, 9.4, z], 0.292, 0x192440, 'paint', 0.301, 9)
      m.rod([s * 9.771, 6.472, z], [s * 7.309, 9.219, z], 0.167, 0x253851, 'paint', 0.152, 8)
      for (const y of [0.228, 1.964, 6.427]) m.rod([s * 9.813, y, z], [s * 9.813, y + 0.087, z], 0.342, 0x557691)
      m.shadow(s * 9.7, 0.019, z, 1.607, 1.607)
      if (s < 0) m.box([0, 9.244, z], [20, 0.212, 0.223], 0x26375a)
      for (let k = 0; k < 3; k++) {
        const x = s * (4.146 + 1.529 * k)
        const hue = [0xff4891, 0xf9a353, 0x39dafe][(j + k) % 3]
        m.rod([x, 9.24, z], [x, 8.721, z], 0.127, 0x192a45)
        m.rod([x, 8.718, z], [x, 8.68, z], 0.103, hue, 'light')
      }
    }
  }
}

function habitat(m: ScienceCenter) {
  // A compact yellow research submersible with acrylic ports and a view of its interior.
  m.at([7.114, 0, -18.816], -0.441, () => {
    m.shadow(0, 0.019, 0.074, 4.852, 7.599)
    for (const s of [-1, 1]) {
      m.rod([s * 0.73, 0.137, -1.968], [s * 0.73, 0.137, 1.731], 0.107, 0x495f73)
      for (const z of [-1.447, 1.266]) m.rod([s * 0.711, 0.13, z], [s * 0.711, 0.92, z], 0.097, steel)
    }
    const hull = [
      [0, -2.047],
      [0.351, -2.003],
      [0.722, -1.763],
      [1.031, -1.361],
      [1.227, -0.966],
      [1.318, -0.364],
      [1.333, 0.237],
      [1.264, 0.768],
      [1.033, 1.409],
    ]
    m.add(
      new T.LatheGeometry(
        hull.map(([r, h]) => new T.Vector2(r, h)),
        40,
      ),
      [0, 1.559, 0],
      [1, 1, 1],
      0xffa91c,
      'paint',
      rotation(pi / 2, 0, 0),
    )
    const throat = new T.CylinderGeometry(0.983, 1.065, 0.653, 32, 1, true)
    m.add(throat, [0, 1.553, 1.661], [1, 1, 1], 0xfabb12, 'paint', rotation(pi / 2, 0, 0))
    // Inverted shell normals for the inside of the glass hatch.
    const sleeve = throat.clone()
    const indices = sleeve.index!
    for (let i = 0; i < indices.count; i += 3) {
      const first = indices.getX(i)
      indices.setX(i, indices.getX(i + 2))
      indices.setX(i + 2, first)
    }
    sleeve.computeVertexNormals()
    m.add(sleeve, [0, 1.553, 1.653], [0.982, 1, 0.982], 0x223245, 'paint', rotation(pi / 2, 0, 0))
    m.rod([0, 1.553, 1.256], [0, 1.553, 1.347], 1.067, 0x122435, 'paint', 1.061, 32)
    m.ring([0, 1.553, 1.977], 0.948, 0.038, ink)
    m.ring([0, 1.553, 2.018], 0.88, 0.061, steel, 'brass')
    m.globe([0, 1.553, 2.01], [0.814, 0.814, 0.369], 0x3db1d6, 'glass')
    m.sign([0, 1.97, 1.362], 1.194, 0.383, 'C O S I', 'OCEAN RESEARCH', '#122435', '#cefbff')
    m.box([0, 1.375, 1.487], [1.449, 0.703, 0.241], 0x244052)
    m.box([0, 1.421, 1.634], [0.722, 0.534, 0.072], ink)
    m.plane(
      [0, 1.421, 1.672],
      0.667,
      0.495,
      texture(380, 280, (c) => {
        c.fillStyle = '#093147'
        c.fillRect(0, 0, 380, 280)
        c.strokeStyle = '#639ba9'
        for (let j = 1; j < 6; j++) {
          c.beginPath()
          c.arc(190, 140, 24 * j, 0, tau)
          c.stroke()
        }
        c.strokeStyle = '#71fae1'
        c.beginPath()
        c.moveTo(190, 140)
        c.lineTo(119, 43)
        c.stroke()
        for (let j = 0; j < 27; j++) {
          c.fillStyle = '#9afede'
          const a = m.random() * tau,
            r = m.random() * 120
          c.beginPath()
          c.arc(190 + r * Math.cos(a), 140 + r * Math.sin(a), 1 + 2 * m.random(), 0, tau)
          c.fill()
        }
      }),
    )
    m.rod([0, 1.015, 1.593], [0, 0.992, 1.874], 0.136, 0x415669)
    m.ring([0, 1.032, 1.85], 0.213, 0.029, steel)
    for (const s of [-1, 1]) {
      m.rod([s * 0.539, 1.469, 1.599], [s * 0.539, 1.469, 1.665], 0.132, 0x172a3c)
      m.rod([s * 0.539, 1.469, 1.665], [s * 0.539, 1.469, 1.67], 0.113, 0x91ecf2, 'light')
      m.rod([s * 0.539, 1.469, 1.675], [s * 0.519, 1.555, 1.675], 0.009, ink)
      for (let j = 0; j < 3; j++)
        m.box([s * (0.417 + j * 0.108), 1.234, 1.632], [0.071, 0.063, 0.049], [aqua, 0xff493b, amber][j], 'light')
    }
    for (let j = 0; j < 16; j++) {
      const a = (tau * j) / 16
      m.oval([0.881 * Math.sin(a), 1.553 + 0.881 * Math.cos(a), 2.089], [0.034, 0.034, 0.031], 0x363945, 'paint')
    }
    for (const s of [-1, 1]) {
      m.at([s * 1.241, 1.657, 0.113], (s * pi) / 2, () => {
        m.rod([0, 0, -0.12], [0, 0, 0.12], 0.543, 0x263442, 'paint', 0.481, 26)
        m.ring([0, 0, 0.129], 0.431, 0.037, steel)
        m.globe([0, 0, 0.12], [0.396, 0.396, 0.118], 0x14648a, 'brass')
      })
      m.rod([s * 0.869, 2.454, 0.581], [s * 0.869, 2.454, 1.377], 0.18, 0x223647)
      m.rod([s * 0.869, 2.454, 1.373], [s * 0.869, 2.454, 1.419], 0.159, 0xffefac, 'light')
      m.box([s * 1.247, 1.145, -1.04], [1.119, 0.104, 0.893], 0xeda11e)
      m.box([s * 1.682, 1.164, -1.036], [0.185, 0.873, 0.872], 0xe78b17)
    }
    m.rod([0, 2.623, -0.451], [0, 3.026, -0.451], 0.58, 0xe78b17)
    m.rod([0, 3.014, -0.451], [0, 3.116, -0.451], 0.614, 0x243049)
    m.curve(
      [
        [0, 3.108, -0.436],
        [0, 3.681, -0.436],
        [0, 3.831, -0.33],
        [0, 3.831, 0.061],
      ],
      0.101,
      amber,
      'paint',
    )
    m.rod([0, 3.831, 0.052], [0, 3.831, 0.15], 0.125, 0x283344)
  })
}

export function ocean(m: ScienceCenter) {
  let school: (dt: number) => void
  let fountain: (dt: number, x: number, z: number) => void
  m.at([centerX, 0, 0], 0, () => {
    tunnel(m)
    chamber(m)
    galleryWall(m)
    habitat(m)
    school = reef(m, centerX)
    m.at([0, 0, poolZ], 0, () => {
      poseidon(m)
      fountain = water(m)
    })
  })
  m.lamp([centerX - 3.752, 4.963, poolZ + 2.014], 0x23c8ff, 122, 11)
  m.glow([centerX - 3.332, 5.021, poolZ + 1.441], [3.598, 3.598, 1], aqua, 0.79)
  m.lamp([centerX + 3.306, 2.628, poolZ + 3.826], 0xff2077, 149, 11)
  m.lamp([centerX + 0.767, 7.654, poolZ + 0.646], 0xff8834, 71, 8)
  m.lamp([centerX + 0.019, 0.859, poolZ + 3.573], 0x16e8ff, 38, 7)
  m.lamp([centerX + 4.995, 4.722, -15.719], 0x75bdff, 48, 8)
  return {
    update(dt: number, x: number, z: number) {
      school(dt)
      fountain(dt, x, z)
    },
    canWalk(x: number, z: number) {
      const dx = x - centerX
      if (z > -13.375) return Math.abs(dx) < 2.645
      if (z < -33.564 || Math.abs(dx) > 9.223) return false
      if (dx < -6.967 && Math.abs(z + 18.97) < 4.716) return false
      if (Math.hypot(dx, z - poolZ) < poolRadius + 0.42) return false
      if (Math.hypot(Math.abs(dx) - 2.46, z - poolZ - 4.598) < 0.742) return false
      const rx = dx - 7.114,
        rz = z + 18.816
      // Transform back into the submersible's frame for the fins and bow.
      const across = 0.904 * rx + 0.427 * rz
      const along = -0.427 * rx + 0.904 * rz
      if (Math.abs(across) < 2.073 && Math.abs(along + 1.04) < 0.706) return false
      return Math.hypot(across / 2.139, along / 2.815) > 1
    },
    zone(x: number, z: number) {
      if (z > -13.375) return 'Ocean entrance'
      if (nearDial(x, z)) return 'Ocean · Water jets on'
      if (x - centerX < -4.31 && Math.abs(z + 18.97) < 4.715) return 'Ocean · Reef life'
      if (Math.hypot(x - centerX - 7.114, z + 18.816) < 4.01) return 'Ocean · Research sub'
      return z < -20 ? 'Ocean · Poseidon fountain' : 'Ocean'
    },
  }
}

function galleryWall(m: ScienceCenter) {
  m.at([0, 0, -13.011], pi, () => {
    m.plane(
      [0, 6.744, 0],
      19.958,
      5.431,
      texture(1336, 364, (c) => {
        const g = c.createLinearGradient(0, 0, 0, 364)
        g.addColorStop(0, '#061024')
        g.addColorStop(1, '#215281')
        c.fillStyle = g
        c.fillRect(0, 0, 1336, 364)
        for (let j = 0; j < 7; j++) {
          c.strokeStyle = '#8ef9ff42'
          c.lineWidth = 2
          c.beginPath()
          c.moveTo(0, 364)
          for (let x = 0; x < 1344; x += 8) c.lineTo(x, 207 + j * 29 + Math.sin(x * 0.0083 + j * 0.527) * 64)
          c.lineTo(1336, 364)
          c.closePath()
          c.fillStyle = '#07224c55'
          c.fill()
          c.stroke()
        }
        for (let i = 0; i < 51; i++) {
          const a = m.random() * tau
          const x = 660 + 528 * Math.cos(a),
            y = 141 + 54 * Math.sin(a) + m.random() * 91
          const r = m.random() * 11 + 4
          c.fillStyle = '#0b1c39'
          c.beginPath()
          c.ellipse(x, y, r * 1.351, r * 0.537, 0, 0, tau)
          c.fill()
          c.beginPath()
          c.moveTo(x - r * 0.73, y)
          c.lineTo(x - r * 1.75, y + r * 0.59)
          c.lineTo(x - r * 1.75, y - r * 0.59)
          c.fill()
        }
      }),
    )
    for (const s of [-1, 1]) {
      m.box([6.243 * s, 1.721, 0.042], [4.567, 1.975, 0.071], ink)
      m.plane(
        [6.243 * s, 1.721, 0.091],
        4.491,
        1.898,
        texture(1024, 433, (c) => {
          c.fillStyle = s < 0 ? '#12366a' : '#0b4764'
          c.fillRect(0, 0, 1024, 433)
          c.fillStyle = '#88e3f2'
          c.font = 'bold 29px Arial,sans-serif'
          c.fillText('O C E A N     /     W A T E R   J E T S', 56, 72)
          c.font = 'bold 52px Arial,sans-serif'
          c.fillStyle = '#ffffff'
          c.fillText(s < 0 ? 'Follow the arc' : 'Lift the stream', 56, 163)
          c.font = '35px Arial,sans-serif'
          const lines =
            s < 0
              ? ['The water rises from the nozzle.', 'Gravity slows its climb, then pulls', 'it down toward the pool.']
              : ['Stand inside a colored circle at', 'the fountain. What changes when', 'you step outside the circle?']
          lines.forEach((line, j) => c.fillText(line, 56, 236 + j * 56, 578))
          const hue = s < 0 ? '#ff6cac' : '#64defe'
          c.lineWidth = 8
          for (let j = 0; j < 3; j++) {
            c.strokeStyle = hue
            c.globalAlpha = 0.33 + 0.33 * j
            c.beginPath()
            c.moveTo(711, 299)
            c.quadraticCurveTo(834, 119 - 101 * j, 953, 299)
            c.stroke()
          }
          c.beginPath()
          c.ellipse(833, 307, 161, 31, 0, 0, tau)
          c.stroke()
        }),
      )
      m.box([s * 6.613, 0.209, 0.034], [6.821, 0.079, 0.072], s < 0 ? 0xef4386 : aqua, 'light')
    }
  })
}
