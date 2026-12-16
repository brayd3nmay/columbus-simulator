import { finish as f } from './light'
import { paint, type Print } from './print'
import { pi, type Room } from './room'
import { brass, charcoal, colors, ivory, milk, sides, steel } from './theme'
import { bottle } from './wares'

const palette = [...Object.values(colors), ivory]
function dye(r: Room) {
  return r.t.pick([...palette, r.t.paint, r.t.fabric])
}

export function books(r: Room, x: number, y: number, z: number, span: number) {
  let cursor = x - span / 2 + 0.022
  const end = x + span / 2
  while (cursor + 0.109 < end) {
    const w = 0.046 + r.t.random() * 0.061,
      h = 0.23 + r.t.random() * 0.126,
      align = cursor + w / 2
    const shade = dye(r)
    const d = 0.167 + r.t.random() * 0.057
    r.box(align, y + h / 2, z, w, h, d, shade, f.paper)
    r.box(align, y + h - 0.046, z + d / 2, w * 0.68, 0.018, 0.008, shade === ivory ? charcoal : ivory)
    if (r.t.random() > 0.22) r.box(align, y + 0.039, z + d / 2, w * 0.78, 0.009, 0.009, brass)
    cursor += w + 0.006
  }
}

export function stack(r: Room, x: number, y: number, z: number) {
  for (let i = 0; i < 4; i++) {
    const u = x + 0.018 * Math.sin(i * 5.11)
    r.box(u, y + 0.028 + i * 0.061, z, 0.307, 0.056, 0.432, dye(r), f.paper)
    r.box(u, y + 0.028 + i * 0.061, z + 0.219, 0.264, 0.043, 0.009, ivory)
  }
}

export function packages(r: Room, x: number, y: number, z: number, span: number, cans: boolean) {
  const count = Math.floor(span / (cans ? 0.176 : 0.246))
  const color = dye(r)
  for (let i = 0; i < count; i++) {
    const u = x + ((i + 0.5) / count - 0.5) * span
    const tone = i < count * 0.53 ? color : dye(r)
    if (cans) {
      r.cyl(u, y + 0.113, z, 0.074, 0.228, tone, f.polish)
      r.cyl(u, y + 0.228, z, 0.075, 0.016, steel, f.brass)
      r.cyl(u, y + 0.121, z, 0.075, 0.089, ivory)
      r.cyl(u, y + 0.12, z, 0.076, 0.023, tone)
    } else {
      const h = 0.278 + (i % 3) * 0.024
      r.box(u, y + h / 2, z, 0.201, h, 0.21, tone, f.paper)
      r.box(u, y + h * 0.618, z + 0.106, 0.157, 0.085, 0.013, ivory)
      r.box(u, y + h * 0.59, z + 0.116, 0.118, 0.013, 0.009, charcoal)
      r.box(u, y + 0.036, z + 0.107, 0.173, 0.028, 0.009, r.t.paint)
    }
  }
}

export function produce(r: Room, x: number, y: number, z: number, color: number) {
  r.box(x, y + 0.035, z, 0.82, 0.07, 0.683, r.t.oak, f.timber)
  for (const s of sides) {
    r.box(x, y + 0.12, z + 0.324 * s, 0.82, 0.169, 0.036, r.t.timber, f.timber)
    r.box(x + 0.394 * s, y + 0.12, z, 0.036, 0.169, 0.68, r.t.timber, f.timber)
  }
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++) {
      const u = x + (i - 1.5) * 0.183,
        v = z + (j - 1) * 0.188
      const rise = (j === 1 ? 0.063 : 0) + r.t.random() * 0.056
      r.ball(u, y + 0.171 + rise, v, 0.091, 0.101, 0.095, color, f.polish)
      r.ball(u + 0.022, y + 0.271 + rise, v, 0.039, 0.016, 0.021, colors.jade)
    }
}

export function mobile(r: Room, x: number, y: number, z: number, index: number) {
  const color = [0x417cc3, 0xab6574, 0x469381, 0xa1769b, 0xd88146][index % 5]
  r.box(x, y + 0.022, z, 0.261, 0.046, 0.214, steel, f.brass)
  r.rounded(x, y + 0.188, z, 0.179, 0.342, 0.028, charcoal).rotateX(-0.254)
  r.box(x, y + 0.191, z + 0.017, 0.152, 0.306, 0.01, color, f.glow).rotateX(-0.254)
  r.box(x, y + 0.296, z - 0.004, 0.142, 0.03, 0.01, milk, f.glow).rotateX(-0.254)
  for (let i = 0; i < 6; i++)
    r.box(
      x + ((i % 3) - 1) * 0.046,
      y + 0.15 - 0.046 * Math.floor(i / 3),
      z + 0.043 + 0.012 * Math.floor(i / 3),
      0.029,
      0.024,
      0.007,
      [ivory, colors.berry, colors.honey][i % 3],
      f.glow
    )
}

export function records(r: Room, x: number, y: number, z: number, span: number, sleeves: Print[]) {
  const n = Math.floor(span / 0.39)
  for (let j = 0; j < n; j++) {
    const u = x + ((j + 0.5) / n - 0.5) * span
    r.box(u, y + 0.164, z, 0.332, 0.328, 0.142, charcoal)
    r.panel(r.t.pick(sleeves), u, y + 0.165, z + 0.076, 0.319, 0.318)
    r.cyl(u + 0.018, y + 0.183, z + 0.064, 0.145, 0.009, charcoal, f.polish).rotateX(pi / 2)
  }
}
export function sleeveArt(r: Room) {
  return [r.t.paint, colors.atlas, colors.honey, colors.plum].map((tone, index) =>
    paint(128, 128, (c) => {
      c.fillStyle = '#' + tone.toString(16).padStart(6, '0')
      c.fillRect(0, 0, 128, 128)
      c.strokeStyle = '#ffe3ac'
      c.lineWidth = 2
      for (let j = 0; j < 9; j++) {
        c.beginPath()
        c.arc(47 + index * 10, 69, 10 + j * 6, 0, 2 * pi)
        c.stroke()
      }
      c.fillStyle = '#201e22'
      c.beginPath()
      c.arc(47 + index * 10, 69, 34, 0, pi * 2)
      c.fill()
      c.fillStyle = '#ed8c55'
      c.beginPath()
      c.arc(47 + index * 10, 69, 9, 0, pi * 2)
      c.fill()
      c.fillStyle = '#fff1d4'
      c.font = 'bold 13px Arial'
      c.fillText(['SCIOTO', 'SUNRISE', 'FELT', 'NIGHT SKY'][index], 8, 19)
    })
  )
}

export function cosmetics(r: Room, x: number, y: number, z: number, span: number) {
  const count = Math.floor(span / 0.23)
  const shade = dye(r)
  for (let j = 0; j < count; j++) {
    const u = x + ((j + 0.5) / count - 0.5) * span,
      h = 0.144 + 0.08 * (j % 2)
    r.cyl(u, y + h / 2, z, 0.067, h, j % 3 === 1 ? ivory : shade, f.polish)
    r.cyl(u, y + h + 0.029, z, 0.038, 0.058, brass, f.brass)
    r.cyl(u, y + h * 0.451, z, 0.069, 0.041, r.t.fabric)
  }
}

export function specs(r: Room, x: number, y: number, z: number) {
  const rim = r.t.pick([brass, charcoal, colors.berry, steel])
  r.cyl(x, y + 0.108, z - 0.037, 0.022, 0.216, steel, f.brass)
  r.box(x, y + 0.202, z + 0.041, 0.239, 0.012, 0.01, rim)
  for (const s of sides) {
    r.ring(x + 0.087 * s, y + 0.197, z + 0.057, 0.074, rim).scale.y = 0.061
    r.cyl(x + 0.087 * s, y + 0.197, z + 0.051, 0.058, 0.013, 0x36717d, f.glass).rotateX(pi / 2).scale.z = 0.045
    r.box(x + 0.156 * s, y + 0.21, z - 0.021, 0.014, 0.018, 0.154, rim)
  }
}

export function flowerpot(r: Room, x: number, y: number, z: number, large = false) {
  const k = large ? 1.39 : 1
  const tone = r.t.pick([colors.blush, colors.honey, colors.berry, ivory, colors.plum])
  r.taper(
    x,
    y + 0.125 * k,
    z,
    0.147 * k,
    0.25 * k,
    r.t.pick([ivory, r.t.paint, colors.atlas, colors.copper]),
    f.polish
  ).rotateX(pi)
  for (let j = 0; j < 6; j++) {
    const a = j * 2.4,
      h = 0.381 + 0.145 * r.t.random()
    const u = x + k * Math.sin(a) * 0.128,
      v = z + k * Math.cos(a) * 0.119
    r.rod(x, y + 0.22 * k, z, u, y + h * k, v, 0.011 * k, colors.jade)
    r.ball(u, y + h * k, v, 0.077 * k, 0.081 * k, 0.073 * k, tone)
    r.ball(u, y + (h + 0.049) * k, v + 0.021, 0.04 * k, 0.038 * k, 0.039 * k, colors.honey)
    r.ball(u, y + (h - 0.11) * k, v, 0.04 * k, 0.078 * k, 0.024 * k, colors.sage).rotateZ(a)
  }
}

export function bicycle(r: Room, x: number, y: number, z: number) {
  const color = dye(r)
  for (const s of sides) {
    const u = x + s * 0.568
    r.ring(u, y + 0.381, z, 0.383, charcoal, f.plain)
    for (let i = 0; i < 6; i++) {
      const a = (i * pi) / 6
      r.rod(
        u - 0.309 * Math.cos(a),
        y + 0.381 - 0.309 * Math.sin(a),
        z,
        u + 0.309 * Math.cos(a),
        y + 0.381 + 0.309 * Math.sin(a),
        z,
        0.006,
        steel,
        f.brass
      )
    }
    r.rod(u, y + 0.381, z, x - 0.081, y + 0.412, z, 0.026, color)
  }
  for (const [u, v, a, b] of [
    [-0.568, 0.381, -0.207, 0.864],
    [-0.207, 0.864, 0.347, 0.851],
    [0.347, 0.851, 0.568, 0.381],
    [0.347, 0.851, -0.081, 0.412],
    [-0.081, 0.412, -0.232, 0.974],
    [0.347, 0.851, 0.307, 1.093],
  ])
    r.rod(x + u, y + v, z, x + a, y + b, z, 0.033, color, f.polish)
  r.box(x + 0.305, y + 1.094, z, 0.058, 0.047, 0.572, charcoal)
  r.rounded(x - 0.23, y + 0.98, z, 0.284, 0.064, 0.171, charcoal)
  r.ring(x - 0.081, y + 0.412, z + 0.059, 0.107, steel)
  r.cyl(x - 0.081, y + 0.412, z, 0.031, 0.311, steel, f.brass).rotateX(pi / 2)
}

export function shirt(r: Room, x: number, y: number, z: number, index: number, badge: Print) {
  const color = [r.t.paint, r.t.fabric, colors.ink, ivory, colors.plum][index % 5]
  r.rounded(x, y, z, 0.594, 0.756, 0.092, color, f.knit)
  r.cyl(x, y + 0.384, z, 0.124, 0.053, r.t.timber)
  for (const s of sides) {
    r.rounded(x + s * 0.329, y + 0.197, z, 0.216, 0.343, 0.119, color, f.knit).rotateZ(s * 0.45)
    r.box(x + s * 0.385, y + 0.076, z + 0.021, 0.216, 0.031, 0.093, ivory).rotateZ(s * 0.45)
    r.rod(x, y + 0.478, z - 0.101, x + s * 0.36, y + 0.293, z - 0.101, 0.013, brass, f.brass)
  }
  r.ring(x, y + 0.541, z - 0.101, 0.066, brass)
  r.panel(badge, x, y + 0.126, z + 0.051, 0.463, 0.106)
}

export function folded(r: Room, x: number, y: number, z: number) {
  const color = dye(r)
  for (let j = 0; j < 4; j++) {
    const u = x + r.t.random() * 0.027
    r.rounded(u, y + 0.037 + j * 0.073, z, 0.432, 0.078, 0.474, j % 2 === 0 ? color : r.t.paint, f.knit)
    r.box(u, y + 0.05 + j * 0.073, z + 0.239, 0.143, 0.038, 0.009, ivory)
  }
}

export function shelf(r: Room, x: number, y: number, z: number, span: number, row: number, sleeves: Print[]) {
  const { type } = r.t
  if (type === 'books') books(r, x, y, z, span)
  else if (type === 'cellar') {
    const count = Math.floor(span / 0.192)
    for (let j = 0; j < count; j++) bottle(r, x + ((j + 0.5) / count - 0.5) * span, y, z, 0.99)
  } else if (type === 'market') packages(r, x, y, z, span, row % 2 === 0)
  else if (type === 'tech' || type === 'optical') {
    const count = Math.floor(span / 0.376)
    for (let j = 0; j < count; j++) {
      const u = x + ((j + 0.5) / count - 0.5) * span
      if (type === 'tech') mobile(r, u, y, z, j + row)
      else specs(r, u, y, z)
    }
  } else if (type === 'vinyl') records(r, x, y, z, span, sleeves)
  else if (type === 'apparel') for (let j = -1; j <= 1; j++) folded(r, x + j * span * 0.306, y, z)
  else if (type === 'salon') cosmetics(r, x, y, z, span)
  else if (type === 'florist') for (let j = -2; j <= 2; j++) flowerpot(r, x + j * span * 0.195, y, z)
  else if (row % 2) packages(r, x, y, z, span, false)
  else cosmetics(r, x, y, z, span)
}
