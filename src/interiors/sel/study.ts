import { Floor, ink, oak, pi, red, silver, snow, tau } from './model'

export function screen(m: Floor, mode: number) {
  return m.graphic('desktop' + mode, 396, 238, (c) => {
    c.fillStyle = mode === 0 ? '#0d243a' : mode === 1 ? '#eaf2fb' : mode === 2 ? '#142e50' : '#192029'
    c.fillRect(0, 0, 396, 238)
    if (mode === 2) {
      const bg = c.createLinearGradient(0, 12, 396, 238)
      bg.addColorStop(0, '#111b37')
      bg.addColorStop(1, '#438cbc')
      c.fillStyle = bg
      c.fillRect(0, 0, 396, 238)
      c.translate(208, 122)
      c.lineWidth = 1.8
      for (let i = 0; i < 24; i++) {
        c.rotate(0.094)
        c.strokeStyle = 'hsl(' + (156 + i * 3) + ', 93%, ' + (87 - i * 1.52) + '%)'
        c.beginPath()
        c.ellipse(10, 0, 139 - i * 2.9, 34 + i * 0.96, 0, 0, tau)
        c.stroke()
      }
      return
    }
    c.fillStyle = '#a51c31'
    c.fillRect(0, 0, 396, 30)
    c.fillStyle = 'white'
    c.font = 'bold 14px Arial'
    c.fillText(mode === 1 ? 'University Libraries' : '18th Avenue Library', 12, 20)
    if (mode === 3) {
      c.fillStyle = '#e8ebee'
      c.font = 'bold 26px Georgia'
      c.fillText('Research notebook', 25, 71)
      c.font = '12px Arial'
      c.fillStyle = '#ed9283'
      c.fillText('Motion of a pendulum', 25, 94)
      for (let j = 0; j < 3; j++) {
        c.strokeStyle = ['#d6f2ff', '#ec7666', '#cbd872'][j]
        c.beginPath()
        for (let x = 0; x < 345; x++) {
          const h = Math.cos((x + j * 16) * 0.075) * Math.exp(-x * 0.004) * 53
          if (x === 0) c.moveTo(24, h + 159)
          else c.lineTo(x + 24, h + 159)
        }
        c.stroke()
      }
    } else if (mode === 1) {
      c.fillStyle = '#ffffff'
      c.fillRect(57, 43, 214, 191)
      c.fillStyle = '#252f3c'
      c.font = 'bold 14px Arial'
      c.fillText('Spectral analysis', 73, 66)
      c.fillStyle = '#cbd5e1'
      c.fillRect(285, 46, 97, 138)
      c.fillStyle = '#566276'
      for (let j = 0; j < 17; j++) c.fillRect(72, 79 + j * 8.6, 112 + m.random() * 65, 2)
      for (let j = 0; j < 24; j++) {
        c.fillStyle = 'hsl(' + j * 13 + ',60%,48%)'
        c.fillRect(290 + j * 3.6, 160, 3, -90 * m.random())
      }
    } else {
      c.font = '12px monospace'
      for (let j = 0; j < 15; j++) {
        let x = 12 + (j % 4) * 13
        for (let i = 0; i < 6; i++) {
          const w = 4 + m.random() * 50
          c.fillStyle = ['#5ad2c6', '#b6b9f9', '#f0e365', '#eb7674', '#e1ebfb'][Math.floor(m.random() * 5)]
          c.fillRect(x, 46 + j * 12.44, w, 4)
          x += w + 6
        }
      }
    }
  })
}

export function cup(m: Floor, x: number, h: number, z: number, large = false) {
  if (large) {
    const color = m.random() < 0.5 ? 0x367385 : 0xdb7569
    m.rod([x, h, z], [x, h + 0.214, z], 0.042, color, 'paint', 0.048, 10)
    m.rod([x, h + 0.21, z], [x, h + 0.253, z], 0.049, ink, 'paint', 0.04, 10)
    m.box([x, h + 0.26, z], [0.034, 0.036, 0.018], ink)
    return
  }
  m.rod([x, h, z], [x, h + 0.148, z], 0.034, snow, 'paint', 0.049, 11)
  m.rod([x, h + 0.045, z], [x, h + 0.109, z], 0.041, 0x895337, 'paint', 0.0475, 11)
  m.rod([x, h + 0.148, z], [x, h + 0.162, z], 0.053, 0xdad7c5, 'paint', 0.049, 11)
  m.rod([x, h + 0.162, z], [x, h + 0.175, z], 0.047, snow, 'paint', 0.043, 11)
}

export function laptop(m: Floor, mode: number, h = 0.757) {
  m.box([0, h + 0.01, 0], [0.344, 0.018, 0.235], silver)
  m.box([0, h + 0.021, -0.049], [0.297, 0.005, 0.115], ink)
  for (let j = 0; j < 4; j++) m.box([0, h + 0.024, -0.084 + j * 0.026], [0.295, 0.0015, 0.003], 0x60616b)
  m.box([0, h + 0.021, 0.05], [0.106, 0.003, 0.072], 0x90979d)
  m.at(
    [0, h + 0.018, -0.112],
    0,
    () => {
      m.box([0, 0.109, 0], [0.343, 0.219, 0.011], ink)
      m.box([0, 0.109, -0.008], [0.343, 0.219, 0.008], silver)
      m.box([0.107, 0.14, -0.013], [0.059, 0.056, 0.003], 0x9d202e)
      m.box([0.107, 0.14, -0.016], [0.038, 0.032, 0.003], snow)
      m.print([0, 0.108, 0.0065], 0.329, 0.195, screen(m, mode))
    },
    -0.266,
  )
}

export function computer(m: Floor, mode: number) {
  m.box([0, 0.768, -0.014], [0.253, 0.024, 0.196], 0x171e27)
  m.box([0, 0.893, -0.055], [0.069, 0.233, 0.042], ink)
  m.box([0, 1.082, -0.056], [0.273, 0.204, 0.067], 0x1b1b21)
  m.box([0, 1.088, 0], [0.537, 0.34, 0.051], ink)
  m.box([0, 0.926, 0.027], [0.049, 0.007, 0.003], silver)
  if (mode >= 0) m.print([0, 1.092, 0.027], 0.509, 0.302, screen(m, mode))
  else m.box([0, 1.093, 0.026], [0.506, 0.3, 0.002], 0x1c2026)
  m.box([-0.016, 0.769, 0.332], [0.414, 0.026, 0.151], ink)
  for (let n = 0; n < 5; n++) m.box([-0.019, 0.784, 0.281 + n * 0.025], [0.387, 0.003, 0.005], 0x656770)
  m.oval([-0.316, 0.776, 0.327], [0.033, 0.029, 0.058], ink, 'paint')
  m.shadow(0, 0.758, 0, 0.52, 0.31)
  m.shadow(0, 0.758, 0.343, 0.66, 0.25)
}

type Style = 'metal' | 'mesh' | 'seminar'

/** Castors and perforated backs on the study floor, brushed ladder chairs in the café. */
export function chair(m: Floor, x: number, z: number, yaw: number, style: Style, occupied = false, h = 0.452) {
  m.disc(x, z, 0.338)
  m.at([x, 0, z], yaw, () => {
    m.shadow(0, 0.006, 0, 1.19, 1.07)
    if (style === 'metal') {
      m.box([0, h - 0.026, 0], [0.411, 0.047, 0.39], silver)
      for (const s of [-1, 1]) {
        for (const side of [-1, 1])
          m.rod([0.203 * s, 0.016, side * 0.207], [s * 0.179, h - 0.013, side * 0.163], 0.018, silver, 'paint', 0.018, 5)
        m.rod([0.181 * s, h, -0.175], [0.183 * s, h + 0.393, -0.238], 0.02, silver, 'paint', 0.021, 6)
        m.box([0.186 * s, h - 0.186, 0], [0.025, 0.029, 0.372], silver)
      }
      for (const a of [-0.088, 0, 0.088]) m.rod([a, h + 0.125, -0.196], [a, h + 0.39, -0.237], 0.014, silver, 'paint', 0.014, 5)
      m.box([0, h + 0.114, -0.197], [0.379, 0.04, 0.032], silver)
      m.box([0, h + 0.394, -0.235], [0.365, 0.059, 0.037], silver)
    } else {
      const seminar = style === 'seminar'
      m.box([0, h - 0.04, 0], [0.466, 0.08, 0.446], seminar ? red : 0x424849)
      m.box([0, h - 0.089, 0], [0.416, 0.022, 0.399], ink)
      m.at(
        [0, h, -0.179],
        0,
        () => {
          m.box([0, 0.217, -0.016], [0.4, 0.316, 0.046], seminar ? 0x292834 : 0x455352)
          m.box([0, 0.371, -0.015], [0.411, 0.035, 0.058], ink)
          for (const s of [-1, 1]) m.box([0.193 * s, 0.167, -0.015], [0.032, 0.415, 0.044], ink)
        },
        -0.156,
      )
      if (!seminar) {
        m.box([0, h * 0.42, 0], [0.076, h * 0.75, 0.076], ink)
        for (let j = 0; j < 5; j++)
          m.at([0, 0, 0], (j * tau) / 5, () => {
            m.box([0, 0.082, 0.122], [0.047, 0.032, 0.26], ink)
            m.box([0, 0.046, 0.233], [0.049, 0.077, 0.068], 0x14161c)
          })
      } else {
        for (const s of [-1, 1])
          for (const f of [-1, 1])
            m.rod([s * 0.229, 0.012, f * 0.227], [s * 0.176, h - 0.021, f * 0.159], 0.018, ink, 'paint', 0.02, 5)
      }
    }
  })
  if (occupied) m.guest(x, z, yaw, h)
}

export function table(m: Floor, x: number, z: number, w: number, d: number, h = 0.754, wood = false) {
  m.block(x, z, w, d)
  m.box([x, h - 0.023, z], [w, 0.046, d], wood ? oak : snow, wood ? 'wood' : 'paint')
  m.box([x, h - 0.076, z], [w - 0.146, 0.064, d - 0.133], 0xa3a7ac)
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      m.box([x + s * (w / 2 - 0.075), h / 2 - 0.026, z + t * (d / 2 - 0.08)], [0.073, h - 0.05, 0.074], snow)
      m.shadow(x + s * (w / 2 - 0.075), 0.005, z + t * (d / 2 - 0.08), 0.385, 0.385)
    }
  m.shadow(x, 0.004, z, w * 1.62, d * 2.03)
}

export function workstations(m: Floor, x: number, z: number, seats: number, lab = false) {
  const w = seats * 1.25
  table(m, x, z, w, 1.502)
  if (lab) {
    m.box([x, 1.036, z], [w, 0.529, 0.042], 0xbdc5be)
    m.box([x, 1.33, z], [w, 0.046, 0.037], silver)
  }
  for (let j = 0; j < seats; j++)
    for (const s of [-1, 1]) {
      const u = x + (j - (seats - 1) / 2) * 1.25
      const seated = m.random() < 0.489
      chair(m, u, z + s * 1.051, s > 0 ? pi : 0, 'mesh', seated)
      m.at([u, 0, z], s > 0 ? 0 : pi, () => {
        m.at([0, 0, 0.211], 0, () => computer(m, seated ? Math.floor(m.random() * 4) : m.random() > 0.59 ? 2 : -1))
        if (seated) {
          cup(m, 0.388, 0.756, 0.423, m.random() > 0.62)
          m.box([-0.389, 0.767, 0.243], [0.249, 0.022, 0.26], 0xb73336)
          m.box([-0.389, 0.785, 0.243], [0.238, 0.017, 0.259], snow)
          m.box([-0.442, 0.8, 0.243], [0.022, 0.011, 0.182], ink)
        }
        if (m.random() > 0.715) {
          m.box([0.421, 0.874, 0.168], [0.163, 0.233, 0.257], ink)
          m.box([0.427, 0.945, 0.301], [0.093, 0.021, 0.008], 0x455361)
        }
      })
    }
}

export function bistro(m: Floor, x: number, z: number, h = 0.755, r = 0.443) {
  m.disc(x, z, r)
  m.shadow(x, 0.006, z, r * 2.7, r * 2.7)
  m.rod([x, 0.012, z], [x, 0.042, z], 0.281, 0x92969b, 'paint', 0.267, 14)
  m.rod([x, 0.028, z], [x, h - 0.03, z], 0.044, silver, 'paint', 0.044, 9)
  m.rod([x, h - 0.042, z], [x, h, z], r, snow, 'paint', r, 20)
}

export function libraryShelves(m: Floor, x: number, z: number, n: number, yaw = 0) {
  const width = n * 1.11
  m.block(x, z, width, 0.41, yaw)
  m.at([x, 0, z], yaw, () => {
    const x = 0,
      z = 0
    m.box([x, 1.095, z - 0.154], [width, 2.19, 0.089], 0x453325, 'wood')
    const books = m.graphic('shelves', 1008, 144, (c) => {
      c.fillStyle = '#2c201d'
      c.fillRect(0, 0, 1008, 144)
      let u = 0
      while (u < 1008) {
        const w = 6 + m.random() * 26
        const y = 12 + m.random() * 41
        c.fillStyle = ['#b07a4e', '#476f66', '#584545', '#e7d2a2', '#963232', '#444e6c', '#455870', '#786547', '#a8a190'][
          Math.floor(m.random() * 9)
        ]
        c.fillRect(u, y, w - 1.4, 144 - y)
        c.fillStyle = '#f1e3c4'
        c.fillRect(u + 1.2, 110, w - 4, 17)
        c.fillStyle = '#2e2c32'
        c.fillRect(u + 2, 116, w - 6, 2)
        for (let j = 0; j < 5; j++) {
          c.fillStyle = j === 0 ? '#e3ca9f' : '#fff5d89d'
          c.fillRect(u + 1.3, y + 5 + j * 4, w - 4, j === 0 ? 1.75 : 1)
        }
        u += w
      }
    })
    for (let j = 0; j <= n; j++) m.box([x + j * 1.11 - width / 2, 1.092, z], [0.046, 2.178, 0.393], oak, 'wood')
    for (let i = 0; i < 7; i++) {
      const y = 0.118 + i * 0.339
      m.box([x, y, z], [width, 0.042, 0.404], oak, 'wood')
      if (i === 6) continue
      for (let j = 0; j < n; j++) m.print([x + (j - (n - 1) / 2) * 1.11, y + 0.174, z + 0.162], 1.068, 0.311, books)
    }
    m.shadow(x, 0.005, z, width * 1.6, 1.64)
  })
}
