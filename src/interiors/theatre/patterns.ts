import * as T from 'three'
import { tau, pi } from './studio'

type Paint = CanvasRenderingContext2D

function tile(size: number, draw: (g: Paint) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  draw(canvas.getContext('2d')!)
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.anisotropy = 4
  return tex
}

// Small repeated leaf, scroll and floral motifs redrawn for each finish.
function bloom(g: Paint, r: number, n: number) {
  for (let i = 0; i < n; i++) {
    g.beginPath()
    g.moveTo(0, 0)
    g.bezierCurveTo(-0.18 * r, -0.39 * r, -0.3 * r, -0.57 * r, 0, -r)
    g.bezierCurveTo(0.3 * r, -0.57 * r, 0.18 * r, -0.39 * r, 0, 0)
    g.fill()
    g.stroke()
    g.rotate(tau / n)
  }
  g.beginPath()
  g.arc(0, 0, 0.16 * r, 0, tau)
  g.fill()
  g.stroke()
}

function ornament(bg: string, fg: string, edge: string) {
  return tile(256, (g) => {
    g.fillStyle = bg
    g.fillRect(0, 0, 256, 256)
    g.fillStyle = fg
    g.strokeStyle = edge
    g.lineWidth = 2
    for (const [x, y] of [
      [0, 0],
      [256, 0],
      [0, 256],
      [256, 256],
      [128, 128],
    ]) {
      g.save()
      g.translate(x, y)
      bloom(g, 37, 8)
      for (let i = 0; i < 4; i++) {
        for (const s of [-1, 1]) {
          g.save()
          g.scale(s, 1)
          g.beginPath()
          g.moveTo(3, -21)
          g.bezierCurveTo(0, -40, 22, -66, 43, -56)
          g.bezierCurveTo(71, -45, 43, -19, 33, -30)
          g.bezierCurveTo(24, -40, 37, -51, 42, -41)
          g.bezierCurveTo(45, -37, 41, -35, 38, -36)
          g.bezierCurveTo(42, -27, 56, -40, 41, -50)
          g.bezierCurveTo(25, -59, 11, -40, 3, -21)
          g.fill()
          g.stroke()
          g.beginPath()
          g.moveTo(0, -70)
          g.quadraticCurveTo(26, -71, 30, -103)
          g.bezierCurveTo(30, -88, 58, -60, 70, -55)
          g.bezierCurveTo(49, -61, 39, -87, 34, -71)
          g.quadraticCurveTo(26, -53, 0, -70)
          g.fill()
          g.stroke()
          g.restore()
        }
        g.save()
        g.translate(0, -90)
        bloom(g, 21, 5)
        g.restore()
        g.rotate(pi / 2)
      }
      g.restore()
    }
  })
}

function medallion() {
  return tile(1536, (g) => {
    g.translate(768, 768)
    g.fillStyle = '#692516'
    g.fillRect(-768, -768, 1536, 1536)
    function star(r: number, c: string, lw: number, fill?: string) {
      g.beginPath()
      for (let i = 0; i < 16; i++) {
        const a = (i * pi) / 8,
          s = (i % 2 ? 0.765 : 1) * r
        g.lineTo(s * Math.cos(a), s * Math.sin(a))
      }
      g.closePath()
      if (fill) {
        g.fillStyle = fill
        g.fill()
      }
      g.lineWidth = lw
      g.strokeStyle = c
      g.stroke()
    }
    star(761, '#f5d799', 10, '#7d3f22')
    star(735, '#edc578', 22)
    star(700, '#eab261', 5, '#f1c779')
    star(683, '#5b311b', 7, '#a96739')
    star(657, '#ffebbc', 25)
    star(609, '#602510', 8, '#e4b96c')
    star(581, '#fff2bd', 16)
    star(560, '#4e2819', 4)
    for (let i = 0; i < 8; i++) {
      g.save()
      const capsule = (width: number, c: string, bg?: string) => {
        g.beginPath()
        g.moveTo(0, -530)
        g.lineTo(115, -400)
        g.lineTo(65, -224)
        g.lineTo(0, -165)
        g.lineTo(-65, -224)
        g.lineTo(-115, -400)
        g.closePath()
        if (bg) {
          g.fillStyle = bg
          g.fill()
        }
        g.strokeStyle = c
        g.lineWidth = width
        g.stroke()
      }
      capsule(32, '#8d4825', '#8e4322')
      capsule(22, '#fff0b9')
      capsule(5, '#bc7933')
      g.fillStyle = '#ffd38b'
      g.strokeStyle = '#7a3c17'
      g.lineWidth = 2
      g.translate(0, -389)
      bloom(g, 86, 12)
      g.translate(0, 136)
      bloom(g, 49, 8)
      g.translate(0, -217)
      bloom(g, 37, 8)
      g.restore()
      g.rotate(pi / 4)
    }
    star(217, '#7f431e', 22, '#f6d795')
    star(204, '#fff6d1', 13)
    star(163, '#84491e', 7)
    g.fillStyle = '#9c5228'
    g.strokeStyle = '#824119'
    g.lineWidth = 3
    bloom(g, 137, 16)
  })
}

export function finishes() {
  return {
    damask: ornament('#be7638', '#662914', '#f2af53'),
    brocade: ornament('#772317', '#96372b', '#cf843f'),
    carpet: ornament('#611411', '#903126', '#ba693f'),
    filigree: ornament('#834115', '#e4a143', '#ffdea1'),
    star: medallion(),
    panel: tile(384, (g) => {
      g.fillStyle = '#bd7340'
      g.fillRect(0, 0, 384, 384)
      g.translate(192, 192)
      for (const [width, color] of [
        [12, '#6d341b'],
        [20, '#eeaf55'],
        [31, '#ffdfaa'],
        [40, '#5c250f'],
      ] as const) {
        g.strokeStyle = color
        g.lineWidth = 6
        g.strokeRect(width - 192, width - 192, 384 - width * 2, 384 - width * 2)
      }
      g.fillStyle = '#d59b5e'
      g.strokeStyle = '#703014'
      g.lineWidth = 3
      bloom(g, 153, 12)
      g.fillStyle = '#ffcf85'
      bloom(g, 82, 8)
    }),
    rail: tile(192, (g) => {
      g.fillStyle = '#84521f'
      g.fillRect(0, 0, 192, 192)
      g.translate(96, 96)
      g.fillStyle = '#ffcf84'
      g.strokeStyle = '#552406'
      g.lineWidth = 3
      for (const r of [93, 82]) {
        g.beginPath()
        g.arc(0, 0, r, 0, tau)
        g.stroke()
      }
      bloom(g, 76, 12)
      bloom(g, 49, 8)
    }),
  }
}
export type Finishes = ReturnType<typeof finishes>
