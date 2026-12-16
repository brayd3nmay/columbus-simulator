import { BoxGeometry, Group, Mesh, MeshBasicMaterial } from 'three'
import { type Room, pi } from '../shop/room'
import { finish as f } from '../shop/light'
import { paint } from '../shop/print'
import { black, cream, dark, dot, label, pair, red, steel, surface as m, text, white } from './palette'
import { collectorShirt, framed } from './signs'
import { glass } from './light'

// Interior signage on the insides of the glass. The neon faces out to High.
function handbill(index: number) {
  return paint(164, 223, (c) => {
    c.fillStyle = index === 0 ? '#302830' : '#bc1f28'
    c.fillRect(0, 0, 164, 223)
    c.fillStyle = '#ffecdd'
    c.fillRect(8, 8, 148, 207)
    c.fillStyle = index === 0 ? '#32282b' : '#a72a29'
    c.fillRect(10, 10, 144, 203)
    text(c, ['MERCH', 'ORDER', 'ALL DAY', 'COFFEE', 'PORTAL'][index], 82, 37, 27, '#fff9e9', 139, '900')
    text(c, ['AVAILABLE', 'ONLINE', 'BREAKFAST', '& DONUTS', 'TO DONUTS'][index], 82, 62, 22, '#faf3e4', 134, '900')
    for (const [i, [x, y]] of [
      [113, 117],
      [50, 123],
      [81, 156],
    ].entries()) {
      dot(c, x, y, 36, 33, '#90532d')
      dot(c, x, y - 3, 35, 32, '#eda449')
      dot(c, x, y - 6, 32, 28, ['#643320', '#e5a768', '#ffefe1'][i])
      dot(c, x, y - 5, 11, 10, '#6c3220')
      if (i === 2)
        for (let j = 0; j < 27; j++) {
          const a = j * 5,
            rad = 22 + 5 * Math.sin(j * 9)
          c.fillStyle = ['#d22a2d', '#96a647', '#da9450'][j % 3]
          c.fillRect(x + rad * Math.cos(a), y - 5 + rad * Math.sin(a), 4, 2)
        }
    }
    text(c, 'BUCKEYE DONUTS', 82, 198, 14, '#fff1dd', 136, '900')
  })
}

function neon(r: Room, x: number, y: number, z: number, front: boolean) {
  const face = paint(320, 156, (c) => {
    c.fillStyle = '#241721'
    c.fillRect(0, 0, 320, 156)
    c.shadowBlur = 11
    c.shadowColor = '#2798ff'
    c.strokeStyle = '#379cf7'
    c.lineWidth = 5
    c.beginPath()
    c.ellipse(221, 88, 87, 60, 0.11, 0, pi * 2)
    c.stroke()
    c.save()
    c.translate(113, 57)
    c.rotate(-0.144)
    c.shadowColor = '#ff3228'
    c.font = 'italic bold 81px Georgia'
    c.textBaseline = 'middle'
    c.textAlign = 'center'
    c.fillStyle = '#ff937b'
    c.fillText('Open', 0, 0, 192)
    c.restore()
    c.shadowColor = '#ffc441'
    text(c, '24 hrs', 222, 97, 43, '#fff7a1', 144)
  })
  const reverse = paint(320, 156, (c) => {
    c.translate(320, 0)
    c.scale(-1, 1)
    c.drawImage(face, 0, 0)
  })
  const w = front ? 0.825 : 0.85,
    h = front ? 0.552 : 0.42
  r.panel(reverse, x, y, z + 0.016, w, h)
  r.box(x, y, z - 0.008, w + 0.024, h + 0.019, 0.01, 0x2a2630)
  r.panel(face, x, y, z - 0.017, w, h, pi)
  const top = y + h / 2
  for (const d of pair) r.cyl(x + d * w * 0.363, (top + 2.59) * 0.5, z, 0.003, 2.59 - top, black)
}

function window(r: Room, x: number, w: number, poster: number | undefined, open = false, front?: number) {
  const pane = glass(r)
  r.box(x, 0.393, 0, w, 0.785, 0.151, 0xead8c3, m.panel)
  r.box(x, 2.744, 0, w, 0.269, 0.126, 0x45382d)
  r.box(x, 0.793, 0.038, w + 0.023, 0.052, 0.208, 0xa6a4a0, f.brass)
  for (const s of pair) r.box(x + (s * (w - 0.03)) / 2, 1.689, 0.037, 0.047, 1.817, 0.078, 0x8b887c, f.brass)
  pane(x, 1.689, 0, w - 0.06, 1.794)
  r.box(x, 0.962, 0.045, w, 0.108, 0.009, 0xdce8e5, f.paper)
  r.box(x, 2.59, 0.017, w, 0.055, 0.123, steel, f.brass)
  for (const d of pair) r.box(x + d * 0.157 * w, 2.736, 0.035, 0.032, 0.232, 0.058, steel, f.brass)
  r.box(x, 2.602, 0.107, w, 0.047, 0.042, 0x9a7d60)
  r.box(x, 2.485, 0.098, w - 0.024, 0.191, 0.019, cream)
  r.box(x, 2.392, 0.106, w - 0.009, 0.015, 0.033, 0x836653)
  r.cyl(x + 0.415 * w, 2.134, 0.119, 0.003, 0.594, 0xc9b79b)
  if (poster !== undefined) {
    if (front === undefined) r.panel(handbill(poster), x, 1.813, 0.048, 0.365, 0.495)
    else {
      const [u, y] = [
        [-3.74, 2.005],
        [-1.91, 1.385],
        [-0.2, 2.045],
        [0, 0],
        [3.24, 1.905],
      ][front]
      r.panel(handbill(poster), u, y, 0.048, 0.433, 0.603)
    }
  }
  if (open) neon(r, x, front === undefined ? 2.036 : 2.098, 0.084, front !== undefined)
}

function pendant(r: Room, x: number, z: number) {
  r.cyl(x, 2.835, z, 0.071, 0.027, steel, m.chrome)
  r.cyl(x, 2.435, z, 0.006, 0.814, steel, m.chrome)
  r.cyl(x, 2.036, z, 0.037, 0.067, steel, m.chrome)
  r.ball(x, 1.927, z, 0.085, 0.128, 0.085, 0xffe6bf, f.glow)
  r.cyl(x, 1.882, z, 0.074, 0.103, 0xffe7bc, f.glow)
  r.cyl(x, 1.834, z, 0.076, 0.022, white, f.glow)
  r.point(x, 1.919, z, 0.476, 0.58, 0xffd29a)
}

function glazing(r: Room) {
  // Widths and offsets shared with the exterior model.
  const pane = glass(r)
  const wall = 4.25
  r.frame(0, wall, pi, () => {
    let previous = -4.17
    for (const [i, [a, b]] of [
      [-4.16, -2.61],
      [-2.53, -1.33],
      [-1.25, 0.22],
      [0.98, 2.02],
      [2.74, 3.68],
      [4.17, 4.17],
    ].entries()) {
      r.box((a + previous) / 2, 1.44, 0, a - previous, 2.88, 0.245, red, m.panel)
      previous = b
      if (i === 5) continue
      if (i === 3) {
        r.box(1.5, 2.588, 0, 1.04, 0.576, 0.211, 0xc2b8a7)
        r.box(1.5, 2.393, 0.113, 1.031, 0.136, 0.011, 0x566060)
        r.box(1.5, 0.108, 0, 1.04, 0.216, 0.097, steel, f.brass)
        r.box(1.5, 2.263, 0, 1.04, 0.091, 0.109, steel, f.brass)
        r.box(1.5, 1.067, 0.02, 0.948, 0.055, 0.107, steel, f.brass)
        for (const d of pair) r.box(1.5 + d * 0.493, 1.134, 0, 0.063, 2.266, 0.116, steel, m.chrome)
        r.box(1.5, 1.027, 0.109, 0.876, 0.062, 0.056, steel, m.chrome)
        r.cyl(1.105, 1.089, 0.114, 0.016, 0.445, steel, m.chrome)
        for (const d of pair)
          r.rod(1.105, 1.089 + d * 0.194, 0.108, 1.105, 1.089 + d * 0.194, 0.029, 0.013, steel, m.chrome)
        pane(1.5, 1.165, 0, 0.947, 2.091)
        r.panel(label('1998', '#27272d', '#f8e5bc', 126, 61), 1.5, 2.394, 0.129, 0.263, 0.108)
        r.panel(label('PUSH', '#26262a', '#f7ece0', 97, 42), 1.268, 1.148, 0.037, 0.147, 0.053)
        r.panel(label('OPEN ALWAYS', '#ae1824', '#fff2e5'), 1.5, 1.625, 0.037, 0.311, 0.102)
        r.panel(label('CLOSED NEVER', '#ede4da', '#7d181c'), 1.5, 1.518, 0.037, 0.311, 0.102)
      } else {
        const x = (a + b) / 2
        window(r, x, b - a, [1, 2, 4, 0, 0][i], i === 1, i)
        if (i < 3) pendant(r, x + (i === 1 ? -0.446 : 0.143), 0.326)
      }
    }
    for (const d of pair) {
      const x = 1.5 + d * 0.665
      r.box(x, 1.342, 0.153, 0.29, 2.676, 0.19, 0xaaa69c)
      r.panel(label(d > 0 ? 'HIGH ST' : 'ENTRANCE', '#41413e', '#fff7e6', 120, 54), x, 1.621, 0.251, 0.22, 0.086)
    }
  })
  r.frame(-4.17, 0, pi / 2, () => {
    r.box(2.588, 1.44, 0, 3.37, 2.88, 0.19, red)
    r.box(-4.018, 1.44, 0, 0.512, 2.88, 0.19, red)
    for (let i = 0; i < 3; i++) {
      const x = -3.02 + i * 1.61
      window(r, x, 1.51, i === 0 ? undefined : i === 1 ? 3 : undefined, i === 0)
      if (i !== 2) r.box(x + 0.805, 1.44, 0, 0.1, 2.88, 0.176, red)
      pendant(r, x + (i === 0 ? -0.24 : 0.183), 0.261)
    }
  })
}

function ceiling(r: Room) {
  r.box(0, 2.935, 0, 8.46, 0.11, 8.75, 0xdad3c8, m.ceiling)
  for (const x of [-3.0, -1.8, -0.6, 0.6, 1.8, 3.0]) {
    for (const z of [-3.0, -1.8, -0.6, 0.6, 1.8, 3.0]) {
      if ((x === 0.6 || x === 3.0) && (z === -0.6 || z === -1.8)) {
        r.box(x, 2.855, z, 0.59, 0.041, 1.185, 0x676765)
        r.box(x, 2.828, z, 0.562, 0.024, 1.154, 0xfff8ec, f.glow)
      } else if ((x === -1.8 && z === 1.8) || (x === 1.8 && z === 1.8)) {
        r.box(x, 2.856, z, 0.579, 0.034, 0.579, 0x888783)
        for (let i = 0; i < 4; i++)
          r.box(x, 2.824 - i * 0.015, z, 0.522 - i * 0.081, 0.016, 0.522 - i * 0.081, i % 2 ? 0x8f8c85 : 0xe2d7cc)
      } else if (x === 1.8 && z < 0) {
        for (let i = 0; i < 6; i++) r.cyl(x, 2.859 - i * 0.014, z, 0.151 - i * 0.021, 0.015, i % 2 ? dark : steel)
      } else if (z > 0 || x === -1.8) {
        r.cyl(x, 2.866, z, 0.106, 0.026, 0xa09887)
        r.cyl(x, 2.849, z, 0.084, 0.017, 0xfff5da, f.glow)
      }
    }
  }
  // A pair of three-bladed fans above the dining counter.
  const geometry = new BoxGeometry(0.107, 0.017, 0.63)
  const material = new MeshBasicMaterial({ color: 0x968f89 })
  for (const x of [0.87, 2.64]) {
    const z = 0.431
    r.cyl(x, 2.813, z, 0.074, 0.136, steel, m.chrome)
    r.cyl(x, 2.757, z, 0.108, 0.065, steel, m.chrome)
    r.cyl(x, 2.693, z, 0.071, 0.067, 0x635f5e, f.brass)
    const fan = new Group()
    fan.position.set(x, 2.685, z)
    for (let j = 0; j < 3; j++) {
      const blade = new Mesh(geometry, material)
      const angle = (j * 2 * pi) / 3
      blade.rotation.order = 'YXZ'
      blade.rotation.set(0, angle, 0.089)
      blade.position.set(0.364 * Math.sin(angle), 0, 0.364 * Math.cos(angle))
      fan.add(blade)
    }
    r.scene.add(fan)
    r.animations.push((dt) => (fan.rotation.y += dt * (x > 2 ? 1.33 : 1.722)))
  }
}
export function buildShop(r: Room) {
  r.box(0, -0.033, 0, 8.47, 0.066, 8.68, 0xe3ded3, f.floor)
  r.box(0, 1.44, -4.33, 8.59, 2.88, 0.123, 0xb3a59d, f.tile)
  r.box(4.213, 1.44, 0, 0.112, 2.88, 8.656, 0x924435, f.brick)
  r.box(4.103, 0.064, 0, 0.05, 0.128, 8.616, 0x382c25)
  r.box(-1.498, 0.006, 3.31, 1.269, 0.012, 1.596, 0x403d3f, f.knit)
  for (let i = 0; i < 28; i++) r.box(-2.093 + i * 0.044, 0.0125, 3.31, 0.009, 0.003, 1.543, 0x241f23)
  r.box(-1.505, 0.014, 4.165, 1.17, 0.023, 0.108, steel, m.chrome)
  r.mark(-1.502, 3.444, 0.9, 'High Street entrance')
  glazing(r)
  ceiling(r)
  // Beam separating the order queue from the U counter.
  r.box(-0.526, 2.545, 1.512, 0.351, 0.692, 4.916, 0xc52828, m.panel)
  r.box(-0.501, 1.096, 3.939, 0.36, 2.219, 0.347, 0xc6332b, m.panel)
  // Laminate waste station by the entrance, next to the window seats.
  r.box(-0.514, 0.451, 3.586, 0.423, 0.879, 0.324, 0xb58453, f.timber)
  r.box(-0.514, 0.901, 3.586, 0.446, 0.023, 0.346, 0xe2b776, f.timber)
  r.cyl(-0.514, 0.915, 3.584, 0.118, 0.009, 0x2e211b)
  r.box(-0.514, 1.107, 3.756, 0.427, 0.458, 0.032, 0xcc9f69, f.timber)
  r.box(-0.514, 1.223, 3.615, 0.449, 0.034, 0.324, 0xe5be89, f.timber)
  r.box(-0.514, 0.448, 3.416, 0.359, 0.797, 0.016, 0xb78652, f.timber)
  r.cyl(-0.663, 0.692, 3.386, 0.006, 0.109, steel, m.chrome)
  for (const d of pair)
    r.rod(-0.663, 0.692 + d * 0.054, 3.386, -0.663, 0.692 + d * 0.054, 3.428, 0.006, steel, m.chrome)
  r.panel(label('Buckeye Donuts', '#cd9e6a', '#472a1f', 147, 54), -0.514, 1.287, 3.735, 0.295, 0.071, pi)
  r.block(-0.514, 3.612, 0.432, 0.364)
  r.panel(handbill(0), -0.501, 1.641, 3.757, 0.206, 0.29, pi)
  r.block(-0.501, 3.939, 0.361, 0.349)
  r.frame(-0.707, 0, -pi / 2, () => {
    collectorShirt(r)
    for (let i = 0; i < 5; i++)
      framed(r, -0.091 + i * 0.411, 2.524 + (i % 2 ? 0.044 : -0.026), 0.026, 0.253, 0.31, 30 + i)
  })
  r.box(-2.48, 2.281, -1.204, 3.282, 1.165, 0.169, red, m.panel)
}
