import { ScienceCenter, amber, ink, pi, radial, steel, tau, texture, white } from './studio'

function carpet(m: ScienceCenter) {
  const floor = texture(1792, 1280, (c) => {
    const bg = c.createLinearGradient(0, 0, 1740, 1200)
    bg.addColorStop(0, '#153d64')
    bg.addColorStop(0.56, '#295783')
    bg.addColorStop(1, '#197188')
    c.fillStyle = bg
    c.fillRect(0, 0, 1792, 1280)
    c.save()
    c.translate(896, 576)
    for (let i = 0; i < 8; i++) {
      c.beginPath()
      c.arc(0, 0, 189 + i * 68, 0, tau)
      c.lineWidth = 2 + (i % 3)
      c.strokeStyle = '#8ec2d174'
      c.stroke()
    }
    for (let i = 0; i < 16; i++) {
      const distance = 257 + (i % 7) * 68
      const x = Math.cos(i * 2.26) * distance,
        y = Math.sin(i * 2.26) * distance
      const r = 15 + i * 1.68
      c.fillStyle = ['#e0a42d', '#d15c2f', '#5cb999', '#61a5cc', '#704b80'][i % 5]
      c.beginPath()
      c.arc(x, y, r, 0, tau)
      c.fill()
      if (i % 3 === 0) {
        c.strokeStyle = '#ffe5afbd'
        c.beginPath()
        c.ellipse(x, y, r * 1.54, r * 0.34, -0.39, 0, tau)
        c.stroke()
      }
    }
    c.beginPath()
    c.arc(0, 0, 194, 0, tau)
    c.fillStyle = '#18304a'
    c.fill()
    for (let i = 0; i < 28; i++) {
      c.rotate(tau / 28)
      c.beginPath()
      c.moveTo(-18, 83)
      c.lineTo(0, i % 2 ? 169 : 151)
      c.lineTo(18, 83)
      c.fillStyle = i % 2 ? '#f5ac35' : '#d35a28'
      c.fill()
    }
    radial(c, 0, 0, 149, '#000000f5')
    c.restore()
    // Soft afternoon light comes in through the entrance curtain wall.
    c.save()
    c.transform(1, 0, 0.411, 1, -428, 0)
    for (let j = 0; j < 6; j++)
      for (let k = 0; k < 16; k++) {
        const y = 1280 - 123 * (j + 1)
        c.globalAlpha = 0.187 * (1 - j / 6)
        c.shadowColor = '#abd5ff'
        c.shadowBlur = 13
        c.fillStyle = '#badffa'
        c.fillRect(k * 112 + 8, y + 7, 98, 112)
      }
    c.restore()
    c.save()
    c.shadowColor = '#0a0b25da'
    c.shadowBlur = 43
    c.fillStyle = '#0a0b2594'
    c.fillRect(666, 249, 460, 178)
    c.fillRect(1136, 102, 397, 55)
    c.restore()
    for (let i = 0; i < 132000; i++) {
      c.fillStyle = i % 2 ? '#addeec20' : '#050b2125'
      c.fillRect(m.random() * 1792, m.random() * 1280, 1 + m.random() * 1.5, 1 + m.random() * 1.5)
    }
    for (const [x, y] of [
      [261, 680],
      [1480, 715],
      [905, 1053],
    ])
      radial(c, x, y, 370, '#c9fcff29')
    for (let i = 0; i < 10; i++) radial(c, 64 + 180 * i, 0, 201, '#090f21a6')
    for (let i = 0; i < 7; i++) {
      radial(c, 0, i * 200, 189, '#090f219d')
      radial(c, 1792, i * 200, 189, '#090f219d')
    }
  })
  m.at([0, 0, 1], 0, () => m.plane([0, 0, 0], 28, 20, floor), -pi / 2)
}

function shell(m: ScienceCenter) {
  m.box([0, 8.519, -9.09], [28, 10.78, 0.21], white)
  m.box([-12.625, 2.1, -9.12], [2.752, 4.2, 0.24], 0x173c52)
  m.box([4.625, 2.1, -9.12], [18.754, 4.2, 0.24], 0x183347)
  m.box([0, 13.72, -9.03], [28, 4.6, 0.18], 0xbecccd)
  for (const s of [-1, 1]) {
    m.box([s * 14.12, 8, 1], [0.24, 16, 20], 0xd4dde2)
    m.box([s * 13.97, 2.31, 1], [0.11, 4.62, 19.95], ink)
    m.box([s * 13.94, 1.52, 1], [0.122, 0.1, 19.95], s < 0 ? 0x00aed2 : 0xf4a52f, 'light')
    for (const z of [-7.5, -2.5, 2.5, 7.5]) {
      m.rod([12 * s, 0, z], [12 * s, 15.95, z], 0.306, 0x285065, 'paint', 0.306, 24)
      for (const y of [0.08, 4.39, 8.8, 12.16]) m.rod([12 * s, y, z], [12 * s, y + 0.17, z], 0.37, steel)
      m.shadow(12 * s, 0.008, z, 1.9, 1.9)
    }
  }

  // Clerestory and white mezzanine balconies around the main hall.
  for (const y of [4.57, 9.29]) {
    for (const s of [-1, 1]) {
      m.box([s * 12.27, y, 1], [3.48, 0.395, 20], white)
      m.box([s * 10.53, y + 0.344, 1], [0.19, 1.012, 20], white)
      m.box([s * 10.53, y + 1.03, 1], [0.034, 0.493, 20], 0xa8d0dc, 'glass')
      m.box([s * 10.53, y + 1.282, 1], [0.059, 0.061, 20], steel)
      for (let j = 0; j <= 10; j++) m.box([s * 10.53, y + 0.99, -9 + 2 * j], [0.056, 0.564, 0.055], steel)
      m.box([s * 10.492, y - 0.045, 1], [0.122, 0.151, 20], 0x163744)
    }
    m.box([0, y, -7.342], [21.25, 0.41, 3.32], white)
    m.box([0, y + 0.316, -5.716], [21.25, 1.045, 0.185], white)
    m.box([0, y + 1.027, -5.71], [21.25, 0.532, 0.023], 0xb2dce4, 'glass')
    m.box([0, y + 1.308, -5.71], [21.25, 0.053, 0.053], steel)
    m.box([0, y - 0.119, -5.683], [21.25, 0.14, 0.119], ink)
    for (let j = -6; j <= 6; j++) m.box([j * 1.706, y + 1.038, -5.71], [0.04, 0.56, 0.04], steel)
    for (let j = -10; j <= 10; j++) {
      m.rod([j, y - 0.248, -5.953], [j, y - 0.194, -5.953], 0.064, 0xfff3c5, 'light')
    }
  }

  // A continuous rippling graphic behind the lights of the upper landing.
  const band = texture(1350, 263, (c) => {
    const g = c.createLinearGradient(0, 56, 1157, 218)
    g.addColorStop(0, '#316989')
    g.addColorStop(0.49, '#233f71')
    g.addColorStop(1, '#594e89')
    c.fillStyle = g
    c.fillRect(0, 0, 1350, 263)
    for (let j = 0; j < 24; j++) {
      c.strokeStyle = '#cfe9ff40'
      c.lineWidth = 1.872
      c.beginPath()
      c.moveTo(-8, 201)
      for (let x = 0; x <= 1354; x += 8)
        c.lineTo(x, 117 + j * 6 + Math.sin(0.018 * x + j * 0.091) * 49 + Math.cos(0.009 * x) * 36)
      c.stroke()
    }
  })
  m.plane([0, 6.946, -8.961], 20.988, 4.077, band)
  for (const s of [-1, 1]) {
    m.at([13.968 * s, 0, 1], (-s * pi) / 2, () => {
      for (let j = -2; j <= 2; j++)
        for (const y of [6.21, 10.92]) {
          m.box([4 * j, y, 0.051], [2.926, 2.903, 0.082], 0x24475d)
          m.box([4 * j, y, 0.099], [2.806, 2.709, 0.023], 0x5c808c)
          m.box([4 * j, y, 0.125], [0.069, 2.776, 0.036], steel)
          m.box([4 * j, y + 0.913, 0.125], [2.874, 0.058, 0.037], steel)
        }
    })
  }
  // Skylight and structural trusses.
  m.box([0, 16.083, 1], [28, 0.152, 20], 0xdcebf7, 'light')
  for (let j = -7; j <= 7; j++) {
    m.box([2 * j, 15.88, 1], [0.112, 0.295, 20], 0xb4bcc4)
    m.box([2 * j, 14.914, 1], [0.067, 0.079, 20], 0x8da1af)
    for (let k = 0; k < 10; k++) {
      m.rod([2 * j, 14.91, -8 + 2 * k], [2 * j, 15.852, -9 + 2 * k], 0.03, steel, 'paint', 0.03, 6)
      m.rod([2 * j, 14.91, -8 + 2 * k], [2 * j, 15.852, -7 + 2 * k], 0.03, steel, 'paint', 0.03, 6)
    }
  }
  for (let k = 0; k <= 10; k++) m.box([0, 15.819, -9 + k * 2], [28, 0.106, 0.119], 0x657784)
}

function dayWindows(m: ScienceCenter) {
  const day = texture(1536, 640, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 640)
    g.addColorStop(0, '#76b6ed')
    g.addColorStop(0.862, '#fff3d8')
    g.addColorStop(0.882, '#8dab68')
    g.addColorStop(1, '#b6b5a6')
    c.fillStyle = g
    c.fillRect(0, 0, 1536, 640)
    for (let i = 0; i < 31; i++) {
      const x = m.random() * 1536,
        y = 554 - m.random() * 77
      c.fillStyle = '#567493'
      c.fillRect(x, y, 49, 566 - y)
      for (let j = 0; j < 7; j++) {
        c.fillStyle = '#ffc778'
        c.fillRect(x + 4 + j * 6, y + 9, 4, 4)
      }
    }
    for (let i = 0; i < 27; i++) {
      const x = m.random() * 1536,
        y = 531 - m.random() * 143
      c.fillStyle = '#564533'
      c.fillRect(x - 4, y, 7, 583 - y)
      for (let k = 0; k < 26; k++) {
        c.fillStyle = ['#687c41', '#819644', '#b7a842', '#85af6e'][Math.floor(m.random() * 4)]
        c.beginPath()
        c.arc(x + (m.random() - 0.5) * 65, y + (m.random() - 0.5) * 55, 12 + m.random() * 25, 0, tau)
        c.fill()
      }
    }
    c.fillStyle = '#ecf1faaa'
    c.fillRect(0, 0, 1536, 640)
    radial(c, 1011, 408, 407, '#ffffffc2')
  })
  m.at([0, 0, 11], pi, () => {
    m.box([0, 7.58, -0.1], [28, 15.56, 0.182], 0x375571)
    m.plane([0, 7.98, 0.02], 28, 16, day)
    m.box([0, 7.98, 0.07], [28, 16, 0.031], 0xb5e6ff, 'glass')
    for (let j = -8; j <= 8; j++) m.box([j * 1.75, 8, 0.114], [0.138, 16, 0.171], 0x2c4f62)
    for (let j = 0; j <= 6; j++) m.box([0, j * 2.64, 0.142], [28, 0.109, 0.192], 0x2c4f62)
    for (let i = -1; i <= 1; i++) {
      m.box([i * 1.75, 1.32, 0.223], [0.061, 2.624, 0.061], 0x476574)
      m.box([i * 1.75, 1.121, 0.277], [1.74, 0.128, 0.074], steel)
      m.box([i * 1.75, 0.199, 0.267], [1.74, 0.399, 0.074], steel)
    }
    for (const s of [-1, 1]) m.box([2.625 * s, 1.322, 0.232], [0.099, 2.644, 0.124], 0x476574)
    m.box([0, 3.076, 0.246], [5.25, 0.759, 0.242], ink)
    m.sign([0, 3.084, 0.378], 5.13, 0.733, 'Dorrian Green', '', '#10253e', '#f8fbff')
  })
  m.box([0, 0.005, 9.819], [6.12, 0.011, 2.218], 0x142936)
}

function pendants(m: ScienceCenter) {
  const rainbow = [0xff555e, 0xff8760, 0xffcd59, 0x98ec93, 0x45dcfa, 0x5a78ff, 0xcb79ee]
  for (const s of [-1, 1])
    for (let i = 0; i < 7; i++) {
      const x = s * (3.634 + Math.sin(0.46 * i) * 3.66)
      const z = 6.74 - i * 1.772
      const color = rainbow[i]
      const h = 5.2 + 1.03 * Math.cos(i * 0.91)
      const length = 1.276 + m.random() * 0.99
      m.rod([x, h + length, z], [x, 15.9, z], 0.011, 0x393e4a, 'paint', 0.011, 5)
      m.box([x, h + length * 0.5, z], [0.22, length, 0.22], color, 'light')
      for (const dx of [-1, 1])
        for (const dz of [-1, 1]) {
          m.box([x + 0.118 * dx, h + length * 0.5, z + 0.118 * dz], [0.026, length + 0.09, 0.026], steel)
        }
      for (let j = 0; j <= 21; j++) m.box([x, h + (length * j) / 21, z], [0.277, 0.018, 0.277], 0x677483)
      m.glow([x, h + 0.5 * length, z], [1.246, length * 1.61, 1], color, 0.34)
    }
}

function admissions(m: ScienceCenter) {
  const x = 6.932
  m.shadow(x, 0.007, -6.601, 8.59, 2.32)
  m.box([x, 0.485, -6.758], [6.013, 0.971, 0.92], 0x163048)
  m.box([x, 0.547, -6.286], [5.881, 0.68, 0.052], 0x3ea4ac)
  m.box([x, 1.001, -6.761], [6.195, 0.087, 1.043], white)
  m.box([x, 1.058, -6.361], [6.18, 0.011, 0.109], amber, 'light')
  m.sign([x, 0.563, -6.253], 5.816, 0.633, 'Admissions', '', '#316169', '#f8fcf3')
  for (let j = -1; j <= 1; j++) {
    const a = x + j * 1.915
    m.box([a, 1.172, -6.679], [0.079, 0.245, 0.064], ink)
    m.box([a, 1.442, -6.67], [0.659, 0.385, 0.087], ink)
    m.box([a, 1.432, -6.62], [0.593, 0.335, 0.026], 0x296371, 'light')
    m.box([a, 1.433, -6.594], [0.141, 0.023, 0.019], white, 'light')
    m.box([a, 2.709, -8.913], [1.882, 1.213, 0.12], ink)
  }
  const screens = [
    ['01', 'OCEAN', '#125884', '#78dbde', 'Waves & currents'],
    ['02', 'PLANETARIUM', '#462573', '#fa87e9', 'Explore the night sky'],
    ['03', 'DINOSAURS', '#a04519', '#f4c673', 'Life before us'],
  ]
  for (const [i, [number, title, color, dot, caption]] of screens.entries()) {
    m.plane(
      [x + (i - 1) * 1.915, 2.708, -8.837],
      1.822,
      1.142,
      texture(512, 320, (c) => {
        c.fillStyle = color
        c.fillRect(0, 0, 512, 320)
        c.fillStyle = dot
        c.beginPath()
        c.arc(469, 15, 150, 0, tau)
        c.fill()
        c.strokeStyle = '#ffffff77'
        for (let k = 0; k < 6; k++) {
          c.beginPath()
          c.arc(474, -11, 123 + k * 12, 0, tau)
          c.stroke()
        }
        c.fillStyle = '#ffffff'
        c.font = 'bold 34px Arial,sans-serif'
        c.fillText(number, 41, 70)
        c.font = 'bold 49px Arial,sans-serif'
        c.fillText(title, 41, 226, 425)
        c.font = '24px Arial,sans-serif'
        c.fillText(caption, 41, 273)
      }),
    )
  }
  m.box([x, 3.751, -7.377], [6.562, 0.295, 3.023], 0x203d4d)
  m.box([x, 3.558, -6.079], [6.29, 0.035, 0.179], 0xffeed1, 'light')
}

function panels(m: ScienceCenter) {
  for (const s of [-1, 1]) {
    m.at([13.861 * s, 0, 1], (-s * pi) / 2, () => {
      const stars = texture(1408, 420, (c) => {
        const g = c.createLinearGradient(0, 0, 1408, 420)
        g.addColorStop(0, s < 0 ? '#14131e' : '#081933')
        g.addColorStop(0.64, s < 0 ? '#613e76' : '#075ea1')
        g.addColorStop(1, '#121a41')
        c.fillStyle = g
        c.fillRect(0, 0, 1408, 420)
        for (let i = 0; i < 1400; i++) {
          c.fillStyle = '#eaf9ffb1'
          const r = 0.3 + 1.8 * m.random()
          c.fillRect(m.random() * 1408, m.random() * 420, r, r)
        }
        const disk = c.createRadialGradient(930, 33, 26, 1143, 219, 217)
        disk.addColorStop(0, s < 0 ? '#fff2ae' : '#b6f0ff')
        disk.addColorStop(0.69, s < 0 ? '#ef8c38' : '#148fe3')
        disk.addColorStop(1, '#10153a')
        c.fillStyle = disk
        c.beginPath()
        c.arc(1143, 219, 164, 0, tau)
        c.fill()
        for (let j = 0; j < 8; j++) {
          c.strokeStyle = '#fffbccaa'
          c.lineWidth = 4
          c.beginPath()
          c.ellipse(1143, 219, 202 + j * 12, 29 + j * 3, -0.398, 0, tau)
          c.stroke()
        }
        c.fillStyle = '#ffb94d'
        c.font = 'bold 34px Arial,sans-serif'
        c.fillText('C O S I     /     S P A C E', 74, 109)
        c.fillStyle = '#ffffff'
        c.font = 'bold 92px Arial,sans-serif'
        c.fillText(s < 0 ? 'Planetarium' : 'Our solar system', 74, 251, 766)
        c.font = '38px Arial,sans-serif'
        c.fillText(s < 0 ? 'A sky full of questions' : 'Eight planets orbit our Sun.', 78, 318)
      })
      m.plane([0, 2.421, 0], 9.34, 2.79, stars)
      m.box([0, 0.744, 0.082], [9.8, 0.094, 0.163], white)
    })
  }
}

export function atrium(m: ScienceCenter) {
  carpet(m)
  shell(m)
  dayWindows(m)
  pendants(m)
  admissions(m)
  panels(m)
  m.lamp([0.78, 6.45, 3.8], 0xffefd7, 69, 14)
  m.lamp([-6.46, 4.41, 2.7], 0xabcfff, 47, 13)
  m.lamp([6.51, 3.55, -4.25], 0xffe2ad, 29, 10)
}
