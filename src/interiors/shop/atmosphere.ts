import { paint } from './print'
import { finish as f } from './light'
import { pi, type Room } from './room'
import { brass, charcoal, colors, ivory, sides, steel } from './theme'
import { plant } from './wares'

function strings(r: Room) {
  const { t, width: w, depth: d, ceiling: h } = r
  const across = t.lounge || t.type === 'arcade'
  const half = across ? w : d * 0.81
  const rows = across ? [-d * 0.48, 0.53, d * 0.521] : [-w * 0.41, w * 0.41]
  for (const coord of rows) {
    r.frame(across ? 0 : coord, across ? coord : 0, across ? 0 : pi / 2, () => {
      const count = 24
      const y = (i: number) => h - 0.62 + 0.258 * Math.cos((i * pi) / 6)
      if (!across) for (const s of sides) r.rod(s * half, h - 0.361, 0, s * half, h, 0, 0.018, charcoal)
      for (let i = 0; i < count; i++) {
        const a = (2 * half * i) / count - half,
          b = a + (2 * half) / count
        r.rod(a, y(i), 0, b, y(i + 1), 0, 0.012, charcoal)
        r.cyl(a, y(i) - 0.073, 0, 0.024, 0.156, charcoal)
        const hue = across ? [0xff699a, 0xa771fa, 0x6cc2ff][i % 3] : 0xffca70
        r.ball(a, y(i) - 0.174, 0, 0.048, 0.074, 0.048, hue, f.glow)
        r.point(a, y(i) - 0.174, 0, 0.52, 0.49, hue)
      }
    })
  }
}

function pennant(r: Room, index: number) {
  const hue = [colors.berry, colors.ink, colors.jade, r.t.paint][index % 4]
  for (let i = 0; i < 13; i++) r.box(0, 2.352 - i * 0.092, 0.081, 1.117 - i * 0.084, 0.102, 0.044, hue, f.knit)
  r.box(0, 2.411, 0.099, 1.194, 0.055, 0.044, brass, f.brass)
  for (const s of sides) r.box(s * 0.29, 1.795, 0.104, 0.025, 1.293, 0.032, ivory).rotateZ(-s * 0.438)
  r.panel(
    paint(124, 123, (c) => {
      c.fillStyle = '#' + hue.toString(16).padStart(6, '0')
      c.fillRect(0, 0, 124, 123)
      c.fillStyle = '#fff1d4'
      c.font = '900 86px Georgia'
      c.textAlign = 'center'
      c.fillText(['14', '17', '64', '70'][index % 4], 62, 85, 114)
      c.font = 'bold 16px Arial'
      c.fillText('COLUMBUS', 62, 111)
    }),
    0,
    2.082,
    0.121,
    0.539,
    0.53
  )
}

function dartboard(r: Room) {
  const graphic = paint(256, 256, (c) => {
    c.translate(128, 128)
    for (let j = 0; j < 20; j++) {
      c.rotate(pi / 10)
      for (const [k, rad] of [128, 113, 107, 77, 72].entries()) {
        c.fillStyle = k === 0 ? '#1e1e22' : k % 2 ? (j % 2 ? '#136448' : '#ad3637') : j % 2 ? '#eee0bc' : '#202323'
        c.beginPath()
        c.moveTo(0, 0)
        c.arc(0, 0, rad, 0, pi / 10)
        c.fill()
      }
    }
    for (const rad of [17, 9]) {
      c.fillStyle = rad === 17 ? '#136448' : '#ad3637'
      c.beginPath()
      c.arc(0, 0, rad, 0, 2 * pi)
      c.fill()
    }
  })
  r.box(0, 1.838, 0.123, 1.292, 1.291, 0.164, r.t.timber, f.timber)
  r.panel(graphic, 0, 1.838, 0.212, 1.157, 1.157)
  for (const s of sides) {
    r.box(s * 0.932, 1.838, 0.208, 0.539, 1.291, 0.121, r.t.timber, f.timber)
    r.box(s * 0.932, 1.838, 0.279, 0.402, 1.166, 0.049, 0x22312a)
    for (let j = 0; j < 7; j++) r.box(s * 0.932, 1.562 + 0.111 * j, 0.312, 0.298, 0.01, 0.006, ivory)
  }
  r.mark(0, 0.71, 1.468, 'Games room')
}

function tank(r: Room, x: number) {
  r.cyl(x, 1.3, 0.846, 0.619, 1.766, steel, f.brass)
  r.ball(x, 2.178, 0.846, 0.619, 0.326, 0.619, steel, f.brass)
  r.taper(x, 0.41, 0.846, 0.613, 0.729, steel, f.brass).rotateX(pi)
  for (const y of [0.658, 1.947]) r.cyl(x, y, 0.846, 0.639, 0.054, brass, f.brass)
  r.cyl(x, 1.44, 1.451, 0.158, 0.092, brass, f.brass).rotateX(pi / 2)
  r.cyl(x, 1.44, 1.51, 0.122, 0.044, ivory).rotateX(pi / 2)
  r.box(x, 1.478, 1.541, 0.012, 0.093, 0.009, charcoal).rotateZ(-0.496)
  r.rod(x, 2.429, 0.846, x, 2.749, 0.846, 0.052, steel, f.brass)
  r.rod(x, 2.749, 0.846, x, 2.749, 0.071, 0.051, steel, f.brass)
  r.block(x, 0.864, 1.264, 1.363)
}

export function clubMural(r: Room) {
  const art = paint(384, 192, (c) => {
    c.fillStyle = '#160f28'
    c.fillRect(0, 0, 384, 192)
    for (let j = 0; j < 8; j++) {
      c.strokeStyle = j % 2 ? '#f54398' : '#9a5ccd'
      c.lineWidth = 2
      c.beginPath()
      c.arc(192, 84, 72 + j * 8, 0, pi * 2)
      c.stroke()
    }
    c.fillStyle = '#160f28'
    c.fillRect(57, 46, 270, 84)
    c.shadowColor = '#af70ff'
    c.shadowBlur = 17
    c.fillStyle = '#f9efff'
    c.font = 'bold italic 47px Georgia'
    c.textAlign = 'center'
    c.fillText(r.t.lounge ? 'LIVE MUSIC' : 'GAME ROOM', 192, 105, 251)
    c.font = 'bold 14px Arial'
    c.fillText('C O L U M B U S', 192, 165)
  })
  r.box(0, 2.175, 0.172, 3.47, 1.786, 0.195, charcoal)
  r.panel(art, 0, 2.175, 0.283, 3.38, 1.69)
  r.halo(0, 2.14, 0.312, 4.85, 3, 0xbc4177)
}

export function decorate(r: Room) {
  const { t, depth: d, width: w } = r
  if (t.bar) {
    strings(r)
    if (t.side && !t.lounge && t.type !== 'arcade') {
      r.wall(0, () => {
        if (t.type === 'pub') dartboard(r)
        else if (t.type === 'taproom') for (const s of sides) tank(r, s * 3.001)
        else for (let i = -2; i <= 2; i++) r.frame(i * 1.522, 0, 0, () => pennant(r, i + 2))
      })
    }
    if (t.type === 'taproom' && !t.side) for (const side of sides) r.wall(side, () => tank(r, side * (d - 1.406)))
    if (t.type === 'pub' && !t.side) r.wall(-1, () => dartboard(r))
  }
  if (t.cafe) {
    const axis = t.side || 1
    for (let j = -1; j <= 1; j++) {
      if (!t.side && j === 0) continue
      const x = t.side ? axis * (w - 2.39) : j * w * 0.599
      const z = t.side ? j * d * 0.486 : -d + 2.264
      const y = r.ceiling - 1.344 - 0.211 * (j % 2)
      r.frame(x, z, 0, () => {
        plant(r, 0, 0, y, 0.646)
        for (const s of sides) r.rod(s * 0.126, y + 0.092, 0, 0, r.ceiling, 0, 0.012, brass, f.brass)
        r.cyl(0, y - 0.008, 0, 0.169, 0.047, brass, f.brass)
      })
    }
  }
  if (t.type === 'bistro' || t.type === 'bakery' || t.type === 'espresso') {
    for (const s of sides)
      if (t.side !== s) {
        for (const j of [-1, 0, 1]) {
          r.wall(s, () => {
            const x = j * d * 0.406
            r.box(x, 1.571, 0.098, 0.091, 3.131, 0.121, t.timber, f.timber)
            r.box(x, 2.261, 0.206, 0.041, 0.607, 0.069, brass, f.brass)
            r.cyl(x, 2.251, 0.304, 0.098, 0.464, 0xffe5ab, f.glow)
            r.halo(x, 2.263, 0.411, 1.175, 1.68)
            r.cyl(x, 2.494, 0.305, 0.119, 0.059, brass, f.brass)
            r.cyl(x, 2.02, 0.305, 0.119, 0.055, brass, f.brass)
          })
        }
      }
  }
}
