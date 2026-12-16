import * as T from 'three'
import { Floor, ink, lamp, pi, silver, snow, tau, texture } from './model'
import { bistro, chair, cup, laptop } from './study'
import { wall } from './architecture'

const lime = 0xc2cf7e
const cx = 12.738

// A curved sign mounted to a real suspended ring. All lettering and graphics
// are drawn here rather than fetching any external artwork at runtime.
function marquee(m: Floor) {
  const radius = 2.665,
    z = -11.952,
    y = 2.795
  const arc = (r: number, h: number, color: number, inward = false) => {
    const body = new T.CylinderGeometry(r, r, h, 80, 1, true)
    const mesh = new T.Mesh(
      body,
      new T.MeshPhongMaterial({ side: inward ? T.BackSide : T.FrontSide, color, specular: 0xeceff7, shininess: 39 }),
    )
    mesh.position.set(cx, y, z)
    m.scene.add(mesh)
  }
  arc(radius, 0.337, 0x9b9fa9)
  arc(radius - 0.433, 0.337, 0x878894, true)
  const bottom = new T.Mesh(
    new T.RingGeometry(radius - 0.434, radius, 80),
    new T.MeshPhongMaterial({ side: T.DoubleSide, color: 0xbabcc1 }),
  )
  bottom.position.set(cx, y - 0.169, z)
  bottom.rotation.x = pi / 2
  m.scene.add(bottom)
  for (let j = 0; j < 16; j++) {
    const a = (tau * j) / 16
    const x = cx + (radius - 0.22) * Math.cos(a),
      v = z + (radius - 0.22) * Math.sin(a)
    m.rod([x, y - 0.182, v], [x, y - 0.166, v], 0.068, 0x3f3f44, 'paint', 0.07, 9)
    m.rod([x, y - 0.19, v], [x, y - 0.175, v], 0.046, 0xffefb8, 'light', 0.048, 9)
    if (j % 2 === 0) m.box([x, 3.22, v], [0.016, 0.582, 0.016], silver)
  }
  const map = texture(1536, 176, (c) => {
    c.lineJoin = 'round'
    c.lineCap = 'round'
    c.strokeStyle = '#ffffee'
    c.lineWidth = 10
    c.fillStyle = '#698927'
    c.beginPath()
    c.ellipse(72, 100, 58, 49, -0.57, 0, tau)
    c.stroke()
    c.fill()
    c.beginPath()
    c.ellipse(72, 100, 39, 32, -0.57, 0, tau)
    c.fillStyle = '#c2bcbb'
    c.fill()
    c.beginPath()
    c.moveTo(27, 38)
    c.lineTo(163, 14)
    c.quadraticCurveTo(172, 71, 131, 156)
    c.quadraticCurveTo(65, 138, 27, 38)
    c.closePath()
    c.fillStyle = '#788f26'
    c.stroke()
    c.fill()
    c.lineWidth = 2.7
    for (let j = 0; j < 3; j++) {
      c.beginPath()
      c.ellipse(111, 85, 36, 12, (j * pi) / 3, 0, tau)
      c.stroke()
    }
    c.fillStyle = '#fffdea'
    c.beginPath()
    c.arc(110, 85, 4, 0, tau)
    c.fill()
    c.lineWidth = 9
    c.textBaseline = 'middle'
    c.font = '1000 162px Arial Black, Arial, sans-serif'
    c.save()
    c.translate(180, 82)
    const title = 'terra byte'
    const w = c.measureText(title).width
    c.scale(873 / w, 1)
    c.strokeText(title, 0, 0)
    c.fillStyle = '#cb2820'
    c.fillText(title, 0, 0)
    c.restore()
    c.strokeText('cafe', 1090, 82, 420)
    c.fillStyle = '#7b942b'
    c.fillText('cafe', 1090, 82, 420)
    for (let i = 0; i < 3; i++) {
      c.strokeStyle = '#e6d3b2'
      c.lineWidth = 2.28
      for (const x of [294, 763, 1183]) {
        c.beginPath()
        c.moveTo(x, 82 + i * 7)
        c.lineTo(x + 47, 82 + i * 7)
        c.stroke()
      }
    }
  })
  const sign = new T.Mesh(
    new T.CylinderGeometry(radius + 0.039, radius + 0.039, 0.686, 52, 1, true, -1.111, 2.222),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
  )
  sign.position.set(cx, y + 0.068, z)
  m.scene.add(sign)
}

function menus(m: Floor) {
  const lists = [
    ['Coffee', 'Brewed coffee', 'Cold brew', 'Caffè latte', 'Cappuccino', 'Espresso', 'Americano', 'Mocha'],
    ['Tea', 'Black tea', 'Green tea', 'Chai latte', 'Matcha latte', 'Iced tea', 'Herbal tea', 'London fog'],
    ['Bakery', 'Bagel', 'Blueberry muffin', 'Croissant', 'Chocolate chip cookie', 'Scone', 'Banana bread', 'Yogurt & fruit'],
    ['Lunch', 'Grilled cheese', 'Turkey sandwich', 'Hummus wrap', 'Garden salad', 'Chicken salad', 'Fresh fruit', 'Parfait'],
  ]
  for (let j = 0; j < 4; j++) {
    const x = 11.809 + (j - 1.5) * 0.923
    const map = m.graphic('Cafe menu ' + j, 384, 582, (c) => {
      c.fillStyle = '#94172d'
      c.fillRect(0, 0, 384, 582)
      c.fillStyle = '#fff9ec'
      c.fillRect(10, 86, 364, 480)
      c.font = 'bold 44px Arial'
      c.fillText(lists[j][0], 28, 57, 324)
      for (let k = 1; k < 8; k++) {
        const y = 66 + k * 57
        c.fillStyle = '#482f37'
        c.font = 'bold 26px Arial'
        c.fillText(lists[j][k], 29, y, 318)
        c.fillStyle = '#ded6c6'
        c.fillRect(28, y + 14, 329, 2)
      }
      c.fillStyle = '#6c8827'
      c.font = 'bold 25px Arial'
      c.fillText('terra byte cafe', 26, 536)
    })
    m.box([x, 2.231, -15.31], [0.901, 1.348, 0.072], ink)
    m.print([x, 2.231, -15.266], 0.864, 1.31, map)
    m.box([x, 3.119, -15.288], [0.022, 0.784, 0.022], ink)
  }
}

function display(m: Floor) {
  m.box([15.098, 0.969, -12.616], [3.626, 1.037, 0.834], ink)
  for (let j = 0; j < 3; j++) {
    const y = 0.627 + j * 0.286
    m.box([15.08, y, -12.024], [3.655, 0.036, 0.532], silver)
    m.box([15.08, y + 0.217, -12.19], [3.585, 0.019, 0.035], 0xffefb2, 'light')
    for (let i = 0; i < 11; i++) {
      const x = 13.46 + i * 0.322
      if (j === 2) {
        m.oval([x, y + 0.108, -12.019], [0.13, 0.079, 0.099], i % 3 === 0 ? 0x965934 : 0xeab66a, 'paint')
        m.oval([x, y + 0.061, -12.019], [0.129, 0.035, 0.101], 0x74943c, 'paint')
        m.oval([x, y + 0.036, -12.019], [0.13, 0.031, 0.099], 0xd89d57, 'paint')
      } else if (j === 1) {
        const frosting = [0x693422, 0xf4c794, 0xffcebb][i % 3]
        m.rod([x, y + 0.027, -11.999], [x, y + 0.108, -11.999], 0.071, 0xbd8c66, 'paint', 0.09, 8)
        m.oval([x, y + 0.129, -12], [0.097, 0.066, 0.084], frosting, 'paint')
      } else {
        for (const off of [-0.062, 0.062]) {
          m.rod(
            [x + off, y + 0.021, -11.998],
            [x + off, y + 0.193, -11.998],
            0.047,
            [0xe28b39, 0x9b3c38, 0x7daacd][i % 3],
            'paint',
            0.046,
            8,
          )
          m.box([x + off, y + 0.201, -11.998], [0.058, 0.039, 0.047], snow)
        }
      }
      if (i % 3 === 0) m.box([x, y + 0.026, -11.771], [0.117, 0.062, 0.019], snow)
    }
  }
  m.box([15.101, 1.055, -11.741], [3.638, 0.921, 0.026], 0xc6f5ff, 'glass')
  m.box([15.099, 1.517, -12.246], [3.675, 0.064, 1.072], 0x393233)
  for (const x of [13.284, 15.108, 16.917]) m.box([x, 1.035, -11.725], [0.037, 0.924, 0.041], 0x55505b)
  for (const x of [14.1, 15.58, 16.15]) {
    m.box([x, 1.676, -12.27], [0.251, 0.27, 0.08], ink)
    m.label([x, 1.682, -12.219], 0.22, 0.19, x < 15 ? 'Fresh' : 'Today', '#203226', '#fff4df')
  }
}

function counter(m: Floor) {
  m.block(12.77, -15.622, 9.821, 7.706)
  wall(m, 7.821, -15.481, 7.973, pi / 2, lime, 0.221)
  m.box([12.75, 0.49, -12.362], [9.5, 0.972, 1.121], 0x472e2c, 'wood')
  for (let j = 0; j < 10; j++)
    m.box([12.753, 0.112 + j * 0.071, -11.795], [9.49, 0.061, 0.06], j % 2 ? 0x9c5834 : 0x965532, 'wood')
  m.box([10.816, 1.004, -12.365], [5.771, 0.071, 1.195], snow)
  m.box([10.514, 1.157, -12.468], [3.542, 0.387, 0.72], 0x342b2c)
  m.box([10.514, 1.369, -12.47], [3.617, 0.058, 0.824], snow)
  m.box([12.697, 1.16, -12.336], [0.398, 0.278, 0.343], ink)
  m.box([12.697, 1.377, -12.358], [0.478, 0.284, 0.061], 0x1e2229)
  m.label([12.697, 1.371, -12.324], 0.43, 0.239, 'Welcome', '#1a2331', '#ffedc9', 'Terra Byte Café')
  m.label([12.696, 0.847, -11.767], 0.89, 0.232, 'ORDER HERE', '#779438')
  for (let k = 0; k < 6; k++) {
    const x = 9.182 + k * 0.306
    m.rod([x, 1.397, -12.37], [x, 1.671, -12.37], 0.063, [0x684037, 0x78442b, 0x342c34][k % 3], 'paint', 0.049, 9)
    m.box([x, 1.552, -12.318], [0.076, 0.115, 0.014], 0xecdcb1)
    m.box([x, 1.721, -12.38], [0.036, 0.11, 0.042], ink)
    m.box([x + 0.039, 1.766, -12.38], [0.104, 0.021, 0.03], ink)
  }
  for (const x of [11.31, 11.52, 11.69]) {
    m.rod([x, 1.403, -12.26], [x, 1.674, -12.26], 0.069, snow, 'paint', 0.084)
    for (let j = 0; j < 7; j++) m.rod([x, 1.542 + j * 0.021, -12.26], [x, 1.549 + j * 0.021, -12.26], 0.087, 0xd3c9ba)
  }
  m.box([12.28, 0.517, -17.694], [8.49, 1.021, 1.28], 0x574947)
  m.box([12.28, 1.038, -17.694], [8.55, 0.087, 1.35], silver)
  m.box([10.18, 1.361, -17.34], [1.867, 0.573, 0.674], ink)
  for (const x of [9.655, 10.216, 10.793]) m.rod([x, 1.634, -17.241], [x, 1.946, -17.241], 0.099, 0x4e3532, 'paint', 0.16)
  m.box([15.578, 1.392, -16.45], [1.503, 2.757, 1.163], silver)
  m.box([15.578, 1.16, -15.831], [1.232, 2.019, 0.091], 0x2c404c)
  for (let j = 0; j < 6; j++) {
    const h = 0.264 + j * 0.321
    m.box([15.579, h, -15.707], [1.2, 0.03, 0.197], snow, 'light')
    for (let i = 0; i < 7; i++)
      m.rod(
        [15.1 + i * 0.159, h, -15.683],
        [15.1 + i * 0.159, h + 0.214, -15.683],
        0.052,
        [0x4a8a91, 0xf5b126, 0xa93531][(j + i) % 3],
        'paint',
        0.045,
        6,
      )
  }
  display(m)
  m.guest(12.84, -13.523, -0.065, undefined, true)
  m.guest(9.607, -14.677, 2.788, undefined, true)
  m.shadow(12.76, 0.006, -11.767, 13.195, 2.311)
  menus(m)
  marquee(m)
  lamp(m.scene, [12.635, 2.536, -11.253], 0xffe8bd, 5.11, 7)
  lamp(m.scene, [14.771, 1.906, -11.318], 0xffecbb, 2.68, 3.4)
}

function banquette(m: Floor) {
  // The continuous oak spline separates the tiled dining area from the desks.
  const span = 22.9
  const at = (angle: number, offset: number): [number, number] => [
    29.146 - (span - offset) * Math.cos(angle),
    2.522 + (span - offset) * Math.sin(angle),
  ]
  for (let i = -10; i <= 10; i++) {
    const angle = i * 0.036
    const [x, z] = at(angle, 0)
    const yaw = pi / 2 + angle
    m.block(x, z, 0.889, 0.333, yaw)
    m.at([x, 0, z], yaw, () => {
      m.box([0, 0.741, 0], [0.838, 1.482, 0.213], 0x634126, 'wood')
      for (let j = 0; j < 18; j++) {
        const wood = [0xbb7334, 0xe49d46, 0xd3883f, 0xd39442][Math.floor(m.random() * 4)]
        m.box([0, 0.103 + j * 0.077, 0], [0.822, 0.069, 0.242], wood, 'wood')
      }
      m.box([0, 1.503, 0], [0.863, 0.075, 0.291], 0xf0ad57, 'wood')
      m.shadow(0, 0.005, 0.123, 2.24, 1.686)
      if (Math.abs(i) > 8) return
      m.box([0, 0.204, 0.377], [0.819, 0.372, 0.592], 0xa06031, 'wood')
      m.box([0, 0.42, 0.411], [0.816, 0.112, 0.589], 0x282a32)
      for (let j = 0; j < 3; j++) m.box([0, 0.567 + 0.145 * j, 0.202], [0.825, 0.143, 0.146], 0x414148)
      m.box([0, 0.942, 0.201], [0.808, 0.126, 0.147], 0x34343b)
    })
    if (Math.abs(i) > 8) continue
    const [u, v] = at(angle, 0.435)
    m.block(u, v, 0.86, 0.647, yaw)
    if (i % 2) continue
    const [tx, tz] = at(angle, 1.111),
      [qx, qz] = at(angle, 1.857)
    bistro(m, tx, tz, 0.747, 0.422)
    chair(m, qx, qz, yaw + pi, 'metal', i === 4 || i === -6)
    if (i !== 4 && i !== -8) {
      m.guest(u, v, yaw, 0.461)
      m.at([tx, 0, tz], yaw, () => {
        if (i % 4 === 0) cup(m, -0.188, 0.747, 0.047)
        else {
          m.at([0, 0, -0.104], pi, () => laptop(m, Math.abs(i) % 3, 0.747))
          cup(m, 0.229, 0.747, 0.068, i > 0)
        }
      })
    }
  }
}

function line(m: Floor) {
  for (const x of [9.341, 11.079, 12.817]) {
    const z = -9.093
    m.block(x, z, 0.089, 2.198)
    for (const s of [-1, 1]) {
      const v = z + s * 1.097
      m.rod([x, 0.002, v], [x, 0.048, v], 0.164, ink, 'paint', 0.142)
      m.rod([x, 0.05, v], [x, 0.971, v], 0.033, ink)
      m.rod([x, 0.841, v], [x, 0.962, v], 0.055, 0x4e5055)
    }
    m.box([x, 0.871, z], [0.019, 0.073, 2.19], 0x618939)
  }
  m.box([10.21, 0.88, -7.996], [1.746, 0.073, 0.027], 0x658936)
  m.block(10.21, -7.996, 1.748, 0.051)
  m.box([11.954, 0.871, -10.191], [1.745, 0.073, 0.027], 0x658936)
  m.block(11.954, -10.191, 1.747, 0.044)
  m.box([12.817, 1.145, -8.003], [0.33, 0.348, 0.055], ink)
  m.label([12.817, 1.144, -7.967], 0.31, 0.287, 'ENTER', '#263e35', '#fffbec', 'Terra Byte Café')
}

export function cafe(m: Floor) {
  banquette(m)
  counter(m)
  line(m)
  m.guest(14.853, -11.087, pi + 0.16)
  for (let i = 0; i < 6; i++) {
    const z = 10.503 - i * 3.086
    const x = i % 2 ? 14.918 : 13.278
    bistro(m, x, z, 0.758, 0.545)
    for (let j = 0; j < 3; j++) {
      const a = -0.352 + (j * tau) / 3
      chair(m, x - 0.828 * Math.sin(a), z - 0.828 * Math.cos(a), a, 'metal', (i + j) % 3 === 0)
    }
    cup(m, x - 0.26, 0.758, z + 0.088, i === 1)
    if (i % 2 === 0) m.at([x, 0.01, z], 2.773, () => laptop(m, i % 4))
  }
}
