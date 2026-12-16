import * as T from 'three'
import { ScienceCenter, ink, pi, steel, tau, texture, white } from './studio'

// A scale estimate for this reconstruction. The plane precesses at the real
// latitude-dependent rate in Columbus, even though a visit might last seconds.
const gravity = 9.80665
const length = 15
const pivot = length + 0.92
const maxAngle = Math.asin(1.53 / length)
const period = tau * Math.sqrt(length / gravity) * (1 + maxAngle ** 2 / 16 + (11 * maxAngle ** 4) / 3072)
const precession = (tau / 86164) * Math.sin((39.96 * pi) / 180)
const markerRadius = 1.181
const count = 88

function sunburst(m: ScienceCenter) {
  m.box([0, 7.92, -3.695], [7.1, 15.84, 2.75], white, 'paint')
  m.plane(
    [0, 4.14, -2.314],
    7.09,
    8.28,
    texture(1100, 1280, (c) => {
      const bg = c.createLinearGradient(0, 0, 0, 1280)
      bg.addColorStop(0, '#e7e7e5')
      bg.addColorStop(1, '#b0ada4')
      c.fillStyle = bg
      c.fillRect(0, 0, 1100, 1280)
      c.translate(550, 792)
      for (let j = 0; j < 24; j++) {
        c.rotate(tau / 24)
        c.beginPath()
        c.moveTo(-122, -368)
        c.lineTo(0, j % 2 ? -754 : -631)
        c.lineTo(122, -368)
        c.fillStyle = j % 2 ? '#fdb025' : '#ffd43b'
        c.fill()
      }
      const sun = c.createRadialGradient(-150, -210, 15, 0, 0, 463)
      sun.addColorStop(0, '#ff6b32')
      sun.addColorStop(1, '#d93225')
      c.fillStyle = sun
      c.beginPath()
      c.arc(0, 0, 451, 0, tau)
      c.fill()
      c.textBaseline = 'middle'
      c.textAlign = 'center'
      c.fillStyle = '#89231f'
      c.shadowColor = '#711410'
      c.shadowBlur = 24
      c.shadowOffsetY = 15
      c.font = '900 278px Arial,sans-serif'
      c.fillText('COSI', 0, 0)
      c.shadowColor = 'transparent'
      c.fillStyle = '#ffd133'
      c.fillText('COSI', -8, -12)
      c.font = '600 22px Arial,sans-serif'
      c.fillStyle = '#fff4da'
      c.fillText('C E N T E R   O F   S C I E N C E   A N D   I N D U S T R Y', 0, 127)
    }),
  )
}

function pedestal(m: ScienceCenter) {
  for (const [bottom, top, r, c] of [
    [0.009, 0.18, 1.77, 0x9fa8ad],
    [0.18, 0.262, 1.523, 0xfbc266],
    [0.269, 0.351, 1.428, 0xe8b059],
    [0.357, 0.439, 1.34, 0xfbc266],
    [0.445, 0.498, 1.26, 0xffd692],
  ]) {
    m.rod([0, bottom, 0], [0, top, 0], r, c, 'paint', r, 88)
    m.ring([0, top, 0], r, 0.008, 0xffd688, 'brass', true, 88)
  }
  m.rod([0, 0.49, 0], [0, 0.508, 0], 1.134, 0x294155, 'paint', 1.134, 88)
  for (let i = 1; i <= 5; i++) m.ring([0, 0.51, 0], i * 0.208, 0.005, 0xa7b4ad, 'paint', true)
  m.ring([0, 0.513, 0], 1.135, 0.014, 0xeacb82, 'brass', true, 88)
  for (let i = 0; i < count; i++)
    m.at([0, 0, 0], (i * tau) / count, () => {
      for (let j = 0; j < 3; j++) {
        m.box([0, 0.22 + 0.094 * j, 1.53 - 0.092 * j], [0.012, 0.092, 0.013], 0x97623d, 'brass')
      }
      m.box([0, 0.505, 1.182], [0.026, 0.008, 0.089], i % 11 ? 0x8f673e : ink)
    })

  // The open back of the low rail meets the wall around the exhibit.
  const radius = 2.894
  const arc = 2.488
  const path = []
  for (let j = 0; j <= 24; j++) {
    const a = ((2 * j) / 24 - 1) * arc
    const x = radius * Math.sin(a),
      z = radius * Math.cos(a)
    path.push(new T.Vector3(x, 1.048, z))
    if (j % 2 === 0) {
      m.rod([x, 0.007, z], [x, 0.061, z], 0.109, steel, 'brass', 0.056)
      m.rod([x, 0.06, z], [x, 1.016, z], 0.029, steel, 'paint')
      m.shadow(x, 0.007, z, 0.539, 0.539)
    }
  }
  m.add(new T.TubeGeometry(new T.CatmullRomCurve3(path), 88, 0.039, 8), [0, 0, 0], [1, 1, 1], steel, 'paint')
  const rail = new T.CylinderGeometry(radius, radius, 0.814, 72, 1, true, -arc, 2 * arc)
  m.add(rail, [0, 0.553, 0], [1, 1, 1], 0xc0dcf0, 'glass')
  m.at([1.49, 0, 2.482], 0.54, () => {
    for (let j = -1; j <= 1; j += 2) m.rod([0.651 * j, 0.049, 0], [0.651 * j, 1.048, 0], 0.022, steel)
    m.at(
      [0, 1.065, 0],
      0,
      () => {
        m.box([0, 0, 0], [1.75, 0.415, 0.046], ink)
        m.plane(
          [0, 0, 0.025],
          1.72,
          0.394,
          texture(1152, 268, (c) => {
            c.fillStyle = '#104858'
            c.fillRect(0, 0, 1152, 268)
            c.fillStyle = '#adf5db'
            c.font = 'bold 46px Arial,sans-serif'
            c.fillText('Foucault pendulum', 42, 72)
            c.fillStyle = '#ffffff'
            c.font = '33px Arial,sans-serif'
            c.fillText('The Earth turns beneath the pendulum. In Columbus,', 42, 139)
            c.fillText('the swing shifts about 9.7° clockwise each hour.', 42, 189)
            c.strokeStyle = '#7ad4cd'
            c.lineWidth = 5
            c.beginPath()
            c.arc(985, 135, 93, 0, tau)
            c.stroke()
            c.strokeStyle = '#febf42'
            c.beginPath()
            c.moveTo(985, 42)
            c.lineTo(1016, 174)
            c.stroke()
            c.beginPath()
            c.arc(1016, 174, 22, 0, tau)
            c.fillStyle = '#febf42'
            c.fill()
          }),
        )
      },
      -1.12,
    )
  })
}

function bobMaterial() {
  // Hand-painted equirectangular studio lighting for the polished brass bob.
  const map = texture(512, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256)
    for (const [y, col] of [
      [0, '#526c89'],
      [0.31, '#ffffff'],
      [0.47, '#ffd499'],
      [0.505, '#442310'],
      [0.555, '#79441b'],
      [0.76, '#efb057'],
      [1, '#3b2716'],
    ] as const)
      g.addColorStop(y, col)
    c.fillStyle = g
    c.fillRect(0, 0, 512, 256)
    c.fillStyle = '#ffffff'
    for (const x of [33, 90, 101, 216, 260, 304, 464]) c.fillRect(x, 30, 5 + (x % 12), 103)
  })
  map.mapping = T.EquirectangularReflectionMapping
  return new T.MeshPhongMaterial({
    color: 0xf0ad3f,
    specular: 0xfff3cf,
    shininess: 92,
    envMap: map,
    combine: T.MixOperation,
    reflectivity: 0.81,
  })
}

export function pendulum(m: ScienceCenter) {
  sunburst(m)
  interpretation(m)
  pedestal(m)
  const swivel = new T.Group(),
    arm = new T.Group()
  swivel.position.y = pivot
  swivel.add(arm)
  m.scene.add(swivel)
  const cable = new T.Mesh(
    new T.CylinderGeometry(0.007, 0.007, length, 8),
    new T.MeshBasicMaterial({ color: 0x343939 }),
  )
  cable.position.y = -length / 2
  arm.add(cable)
  const profile = [
    [0.001, -0.432],
    [0.04, -0.268],
    [0.068, -0.243],
    [0.052, -0.205],
    [0.123, -0.166],
    [0.193, -0.094],
    [0.213, -0.035],
    [0.217, 0.005],
    [0.216, 0.044],
    [0.188, 0.115],
    [0.131, 0.178],
    [0.076, 0.197],
    [0.088, 0.218],
    [0.051, 0.247],
    [0.029, 0.283],
    [0.043, 0.301],
    [0.011, 0.358],
  ]
  const bob = new T.Mesh(
    new T.LatheGeometry(
      profile.map(([x, y]) => new T.Vector2(x, y)),
      48,
    ),
    bobMaterial(),
  )
  bob.position.y = -length
  arm.add(bob)
  const markers = new T.InstancedMesh(
    new T.SphereGeometry(0.032, 10, 7),
    new T.MeshPhongMaterial({
      color: 0xcbd8dd,
      specular: 0xffffff,
      shininess: 31,
    }),
    count,
  )
  m.scene.add(markers)
  const matrix = new T.Matrix4()
  const fallen = new Set<number>()
  const moving = new Map<number, { r: number; y: number; speed: number; dy: number }>()
  for (let j = 0; j < count; j++) {
    const a = (tau * j) / count
    markers.setMatrixAt(j, matrix.makeTranslation(Math.cos(a) * markerRadius, 0.539, Math.sin(a) * markerRadius))
  }
  const shadow = new T.Mesh(
    new T.PlaneGeometry(0.91, 0.78),
    new T.MeshBasicMaterial({
      map: texture(88, 88, (c) => {
        const g = c.createRadialGradient(44, 44, 0, 44, 44, 44)
        g.addColorStop(0, '#141820b8')
        g.addColorStop(1, '#14182000')
        c.fillStyle = g
        c.fillRect(0, 0, 88, 88)
      }),
      transparent: true,
      depthWrite: false,
    }),
  )
  shadow.rotation.x = -pi / 2
  m.scene.add(shadow)
  let t = 0
  let remainder = 0
  const physicsStep = 1 / 120
  const update = (dt: number) => {
    t += dt
    const azimuth = t * precession
    swivel.rotation.y = -azimuth
    const phase = (t * tau) / period - 0.407
    const angle = maxAngle * Math.sin(phase)
    arm.rotation.z = angle
    const x = (length + 0.432) * Math.sin(angle)
    shadow.position.set(x * Math.cos(azimuth), 0.524, x * Math.sin(azimuth))
    const step = tau / count
    const nearest = Math.round((azimuth + (x < 0 ? pi : 0)) / step)
    const index = ((nearest % count) + count) % count
    const gap = Math.cos(azimuth - nearest * step) * x - markerRadius
    const offset = Math.sin(azimuth - nearest * step) * x
    if (!fallen.has(index) && gap * gap + offset * offset < 0.044 ** 2) {
      moving.set(index, { r: markerRadius, y: 0.539, speed: 0.71, dy: 0.27 })
      fallen.add(index)
    }
    // Use a fixed physics step so the little balls roll down the tiers at
    // the same speed on a phone and on high-refresh displays.
    remainder += dt
    const steps = Math.floor(remainder / physicsStep)
    remainder -= steps * physicsStep
    for (const [k, s] of moving) {
      for (let n = 0; n < steps; n++) {
        s.r += s.speed * physicsStep
        s.dy -= physicsStep * gravity
        s.y += s.dy * physicsStep
        const ground =
          s.r < 1.26 ? 0.53 : s.r < 1.34 ? 0.471 : s.r < 1.43 ? 0.383 : s.r < 1.53 ? 0.294 : s.r < 1.77 ? 0.212 : 0.032
        if (s.y < ground) {
          s.y = ground
          s.dy *= -0.48
          s.speed *= 0.93
        }
        if (s.r > 2.49) {
          s.r = 2.49
          s.speed *= -0.31
        }
      }
      markers.setMatrixAt(k, matrix.makeTranslation(s.r * Math.cos(k * step), s.y, s.r * Math.sin(k * step)))
      markers.instanceMatrix.needsUpdate = true
      if (s.y <= 0.033 && Math.abs(s.speed) < 0.014) moving.delete(k)
    }
  }
  update(0)
  return update
}

function interpretation(m: ScienceCenter) {
  // Two illustrated labels, each readable from the side aisles.
  for (const s of [-1, 1]) {
    m.at([s * 3.551, 0, -3.695], (s * pi) / 2, () => {
      m.box([0, 1.66, 0.028], [2.158, 2.794, 0.05], ink)
      m.plane(
        [0, 1.66, 0.061],
        2.084,
        2.699,
        texture(720, 936, (c) => {
          const bg = c.createLinearGradient(0, 0, 681, 815)
          bg.addColorStop(0, s < 0 ? '#075679' : '#742755')
          bg.addColorStop(1, '#151c3b')
          c.fillStyle = bg
          c.fillRect(0, 0, 720, 936)
          c.fillStyle = '#ffc575'
          c.font = 'bold 28px Arial,sans-serif'
          c.fillText('P H Y S I C S     /     M O T I O N', 48, 73)
          c.font = 'bold 57px Arial,sans-serif'
          c.fillStyle = '#ffffff'
          c.fillText(s < 0 ? 'Watch Earth turn' : 'Time one swing', 48, 158)
          c.save()
          c.translate(360, 412)
          if (s < 0) {
            c.strokeStyle = '#8ddede'
            c.lineWidth = 2
            for (let j = 0; j < 4; j++) {
              c.beginPath()
              c.ellipse(0, 0, 42 + j * 42, 169, 0, 0, tau)
              c.stroke()
              c.beginPath()
              c.ellipse(0, 0, 169, 42 + j * 42, 0, 0, tau)
              c.stroke()
            }
            c.fillStyle = '#ffd362'
            c.fillRect(-221, -3, 442, 6)
            c.strokeStyle = '#f6c149'
            c.beginPath()
            c.arc(0, 0, 207, pi * 1.112, pi * 1.887)
            c.stroke()
            c.beginPath()
            c.moveTo(206, -62)
            c.lineTo(180, -75)
            c.lineTo(201, -89)
            c.fill()
          } else {
            c.translate(0, -152)
            for (let j = -4; j <= 4; j++) {
              c.globalAlpha = j === 0 ? 1 : 0.35
              c.save()
              c.rotate(j * 0.149)
              c.fillRect(-2, 0, 4, 326)
              c.beginPath()
              c.arc(0, 318, 19, 0, tau)
              c.fillStyle = '#ffcd66'
              c.fill()
              c.restore()
            }
            c.globalAlpha = 1
            c.beginPath()
            c.arc(0, 0, 11, 0, tau)
            c.fill()
          }
          c.restore()
          const lines =
            s < 0
              ? [
                  'Watch the brass point pass over the',
                  'ring. A few hours from now, it will',
                  'cross a different spot as our planet',
                  'rotates beneath the pendulum.',
                ]
              : [
                  'Start counting at one end of the arc.',
                  'Stop when the bob returns to that',
                  'same end. A longer cable makes',
                  'each round trip take more time.',
                ]
          c.font = '34px Arial,sans-serif'
          lines.forEach((line, j) => c.fillText(line, 48, 687 + j * 51, 638))
        }),
      )
    })
  }
  m.at([0, 0, -5.081], pi, () => {
    m.box([0, 1.711, 0.028], [6.68, 1.393, 0.051], 0x182b4b)
    m.plane(
      [0, 1.711, 0.059],
      6.641,
      1.351,
      texture(1400, 285, (c) => {
        c.fillStyle = '#162b4a'
        c.fillRect(0, 0, 1400, 285)
        c.fillStyle = '#bfedff'
        c.font = 'bold 36px Arial,sans-serif'
        c.fillText('1', 92, 163)
        c.fillStyle = '#ffffff'
        c.font = 'bold 49px Arial,sans-serif'
        c.fillText('Admissions', 307, 157)
        c.fillText('Ocean', 1011, 157)
        c.fillStyle = '#ffbc35'
        c.fillRect(151, 63, 6, 163)
        c.strokeStyle = '#bde7f3'
        c.lineWidth = 7
        for (const s of [-1, 1]) {
          const x = s > 0 ? 1256 : 231
          c.beginPath()
          c.moveTo(x - 31, 141)
          c.lineTo(x + 31, 141)
          c.moveTo(x + s * 9, 116)
          c.lineTo(x + s * 34, 141)
          c.lineTo(x + s * 9, 166)
          c.stroke()
        }
        c.fillStyle = '#ffcb5c'
        c.font = 'bold 62px Arial,sans-serif'
        c.fillText('COSI', 689, 163)
      }),
    )
  })
}
