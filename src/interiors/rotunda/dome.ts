import * as T from 'three'
import { Architecture, PI, tau, cos, sin, cream, bronze, brass } from './architecture'

function paintedSurface(width: number, height: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d')!)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  return map
}

function oculus() {
  const glass = paintedSurface(1024, 1024, (c) => {
    c.translate(512, 512)
    function circle(r: number, color: string) {
      c.fillStyle = color
      c.beginPath()
      c.arc(0, 0, r, 0, tau)
      c.fill()
    }
    circle(512, '#ffecc4')
    circle(490, '#fffefa')
    c.strokeStyle = '#554645'
    c.lineWidth = 3
    for (let i = 0; i < 48; i++) {
      c.rotate(tau / 48)
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(0, 512)
      c.stroke()
    }
    c.beginPath()
    c.lineWidth = 66
    c.strokeStyle = '#0c4a87'
    c.arc(0, 0, 357, 0, tau)
    c.stroke()
    c.lineWidth = 2
    for (let i = 0; i < 48; i++) {
      c.rotate(tau / 48)
      c.save()
      c.translate(0, 357)
      circle(22, '#fed768')
      for (let j = 0; j < 6; j++) {
        c.rotate(PI / 3)
        c.beginPath()
        c.ellipse(0, 13, 4, 9, 0, 0, tau)
        c.fillStyle = '#ff9a27'
        c.fill()
        c.stroke()
      }
      circle(6, '#ffeda1')
      c.restore()
    }
    circle(222, '#582f20')
    for (let i = 0; i < 24; i++) {
      c.rotate(PI / 12)
      c.beginPath()
      c.moveTo(0, 0)
      c.arc(0, 0, 216, 0.008, PI / 12 - 0.008)
      c.fillStyle = i % 2 ? '#bf3220' : '#ffec52'
      c.fill()
    }
    circle(51, '#11668a')
    circle(41, '#e2edff')
    circle(30, '#f0b63d')
    c.beginPath()
    c.moveTo(-38, 0)
    c.quadraticCurveTo(-4, -15, 36, 5)
    c.quadraticCurveTo(0, 72, -38, 0)
    c.fillStyle = '#739859'
    c.fill()
  })
  const disc = new T.Mesh(
    new T.CircleGeometry(4.46, 128),
    new T.MeshBasicMaterial({
      map: glass,
      color: new T.Color(1.28, 1.16, 1.08),
      side: T.DoubleSide,
    }),
  )
  disc.rotation.x = PI / 2
  disc.position.y = 36.58
  return disc
}

// Paint one vault coffer at high resolution. The lathe repeats the pattern
// around the drum, with the raised ribs and rings modeled separately.
function coffer() {
  const tile = paintedSurface(256, 2048, (c) => {
    const wash = c.createLinearGradient(0, 0, 0, 2048)
    wash.addColorStop(0, '#ffedc0')
    wash.addColorStop(0.46, '#f0c898')
    wash.addColorStop(0.88, '#eab78f')
    wash.addColorStop(1, '#926147')
    c.fillStyle = wash
    c.fillRect(0, 0, 256, 2048)
    c.translate(128, 0)
    for (const [w, color] of [
      [92, '#fff1c7'],
      [87, '#9c5941'],
      [81, '#e6a562'],
      [72, '#fec984'],
      [63, '#af8051'],
      [53, '#ded7b2'],
    ] as const) {
      c.fillStyle = color
      c.beginPath()
      c.roundRect(-w, 410 - w, w * 2, 1260 + 2 * w, w)
      c.fill()
    }
    c.save()
    c.translate(0, 1878)
    for (const [r, color] of [
      [95, '#9f663b'],
      [86, '#fed58f'],
      [74, '#fff2b4'],
      [63, '#b08253'],
      [54, '#e8e1c5'],
    ] as const) {
      c.beginPath()
      for (let i = 0; i < 8; i++) c.lineTo(r * cos(((i + 0.5) * PI) / 4), 1.4 * r * sin(((i + 0.5) * PI) / 4))
      c.fillStyle = color
      c.fill()
    }
    c.restore()
    c.translate(0, 172)
    c.scale(1, 0.8)
    for (let i = 0; i < 16; i++) {
      c.rotate(PI / 8)
      c.beginPath()
      c.ellipse(0, 61, 16, 49, 0, 0, tau)
      c.fillStyle = '#cb7b5d'
      c.fill()
      c.strokeStyle = '#ffda8f'
      c.lineWidth = 4
      c.stroke()
    }
    c.fillStyle = '#edb670'
    c.beginPath()
    c.arc(0, 0, 21, 0, tau)
    c.fill()
  })
  tile.wrapS = T.RepeatWrapping
  tile.repeat.x = 32
  const curve = Array.from({ length: 41 }, (_, i) => {
    const a = (i / 40) * Math.acos(4.415 / 9.46)
    return new T.Vector2(9.46 * cos(a), 27 + 10.83 * sin(a))
  })
  return new T.Mesh(new T.LatheGeometry(curve, 192), new T.MeshBasicMaterial({ map: tile, side: T.DoubleSide }))
}

export function buildDome(b: Architecture) {
  b.face()
  b.scene.add(oculus(), coffer())
  const warm = 0xf2b288
  b.profile(
    [
      [9.95, 13.1],
      [9.95, 27.42],
    ],
    warm,
  )
  b.profile(
    [
      [10.8, 13.03],
      [9.62, 13.1],
      [9.59, 13.22],
      [9.72, 13.27],
      [9.72, 13.67],
      [9.54, 13.78],
      [9.54, 13.85],
      [9.96, 13.92],
    ],
    bronze,
  )
  b.profile(
    [
      [9.73, 13.28],
      [9.73, 13.66],
    ],
    0xb96756,
  )
  b.profile(
    [
      [9.94, 24.9],
      [9.59, 25.06],
      [9.43, 25.07],
      [9.43, 25.18],
      [9.64, 25.29],
      [9.93, 25.38],
    ],
    cream,
  )
  b.profile(
    [
      [9.94, 26.74],
      [9.43, 26.74],
      [9.32, 26.94],
      [9.32, 27.11],
      [9.53, 27.2],
    ],
    bronze,
  )
  b.profile(
    [
      [9.34, 26.9],
      [9.26, 26.97],
      [9.34, 27.02],
    ],
    brass,
  )
  b.profile(
    [
      [4.68, 36.31],
      [4.57, 36.22],
      [4.37, 36.25],
      [4.34, 36.56],
      [4.46, 36.61],
    ],
    0x814831,
  )
  const panel = (r: number, h: number, span: number, color: number) =>
    b.profile(
      [
        [r + 0.16, 19.3 - h / 2],
        [r, 19.3 - h / 2],
        [r, 19.3 + h / 2],
        [r + 0.16, 19.3 + h / 2],
      ],
      color,
      12,
      PI - span / 2,
      span,
    )
  for (let i = 0; i < 12; i++) {
    b.face((i * tau) / 12)
    panel(9.91, 7.7, 0.438, 0xc48862)
    panel(9.835, 7.56, 0.428, 0xf6e7ca)
  }
  for (let i = 0; i < 64; i++) {
    b.face((i * tau) / 64)
    b.box(0, 24.88, -9.69, 0.29, 0.35, 0.57, cream)
    b.box(0, 24.59, -9.81, 0.22, 0.27, 0.32, brass)
    if (i % 2 === 0) {
      b.profile(
        [
          [9.9, 25.36],
          [9.9, 26.74],
        ],
        0xe4b168,
        4,
        PI - 0.058,
        0.116,
      )
      b.profile(
        Array.from({ length: 22 }, (_, j) => {
          const a = (j / 21) * 1.071
          return [9.34 * cos(a), 27 + 10.78 * sin(a)]
        }),
        0xe1a66b,
        2,
        PI - 0.023,
        0.046,
      )
      for (let j = 0; j < 4; j++) {
        const a = 0.17 + j * 0.23
        const z = -9.28 * cos(a),
          y = 27 + 10.74 * sin(a)
        for (const s of [-1, 1])
          b.rod(
            [s * 0.19, y - 0.2 * cos(a), z - 0.2 * sin(a)],
            [-s * 0.19, y + 0.2 * cos(a), z + 0.2 * sin(a)],
            0.032,
            0x729699,
          )
      }
    }
    for (let j = 0; j < 2; j++) {
      const x = (j - 0.5) * 0.47
      b.ball(x, 13.46, -9.66, 0.136, 0xd38256, 0.16, 0.055)
      b.ball(x, 13.46, -9.6, 0.055, brass)
    }
  }
  b.face()
}
