import { pi, tau } from './hall'

export function print(
  width: number,
  height: number,
  draw: (c: CanvasRenderingContext2D, w: number, h: number) => void,
) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext('2d')!, width, height)
  return canvas
}

export function lettering(title: string, subtitle = '', accent = '#ffab62') {
  return print(768, 176, (c, w, h) => {
    c.fillStyle = '#131322'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = accent
    c.lineWidth = 5
    c.strokeRect(7, 7, w - 14, h - 14)
    c.lineWidth = 2
    c.strokeRect(17, 17, w - 34, h - 34)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = '900 94px Arial,sans-serif'
    c.fillStyle = '#fff2d5'
    c.fillText(title, w / 2, subtitle ? 67 : 93, w - 62)
    if (subtitle) {
      c.font = 'bold 31px Arial,sans-serif'
      c.fillStyle = accent
      c.fillText(subtitle, w / 2, 136, w - 120)
    }
  })
}
export function marquee() {
  return print(1050, 330, (c, w, h) => {
    c.fillStyle = '#100c1c'
    c.fillRect(0, 0, w, h)
    c.lineWidth = 7
    c.strokeStyle = '#ff8e57'
    c.shadowColor = '#ff5a15'
    c.shadowBlur = 29
    c.beginPath()
    c.roundRect(63, 90, w - 126, 148, 40)
    c.stroke()
    c.shadowBlur = 0
    c.fillStyle = '#100c1c'
    c.fillRect(94, 50, w - 188, 195)
    c.translate(498, 166)
    c.rotate(-0.095)
    c.textAlign = 'center'
    c.fillStyle = '#ff5b8d'
    c.shadowColor = '#ed104d'
    c.shadowBlur = 32
    c.font = 'italic 900 196px Georgia,serif'
    c.fillText('Newport', 0, 32, 777)
    c.shadowBlur = 0
    c.strokeStyle = '#ffd0b8'
    c.lineWidth = 2
    c.strokeText('Newport', 0, 32, 777)
    c.rotate(0.095)
    c.fillStyle = '#ffc182'
    c.font = 'bold 32px Arial,sans-serif'
    c.fillText('M U S I C    H A L L     •     C O L U M B U S,   O H', 31, 123)
  })
}
export function poster(i: number) {
  const colors = ['#fb725a', '#66d6eb', '#bf84f5', '#e4bc58']
  return print(320, 456, (c, w, h) => {
    const hue = colors[i % 4]
    c.fillStyle = '#101529'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = hue
    c.lineWidth = 3
    c.strokeRect(7, 7, w - 14, h - 14)
    c.fillStyle = hue
    c.textAlign = 'center'
    c.font = 'bold 28px Arial,sans-serif'
    c.fillText('N E W P O R T', w / 2, 47)
    c.fillStyle = '#f8e6d1'
    c.font = 'bold 15px Arial,sans-serif'
    c.fillText('N O R T H   H I G H   S T R E E T', w / 2, 73)
    c.save()
    c.translate(w / 2, 207)
    for (let j = 0; j < 29; j++) {
      c.rotate(0.19 + 0.1 * i)
      c.beginPath()
      c.ellipse(0, 0, 120 - j * 2, 84 - j * 2, 0, 0, tau)
      c.lineWidth = 3
      c.strokeStyle = j % 2 ? hue : '#f6cfa1'
      c.stroke()
    }
    c.restore()
    c.fillStyle = hue
    c.font = '900 47px Arial,sans-serif'
    c.fillText(['NIGHT SIGNAL', 'DEEP CURRENT', 'LATE SHIFT', 'SOLAR TEMPLE'][i % 4], w / 2, 389, w - 32)
    c.fillStyle = '#f8e6d1'
    c.font = 'bold 19px Arial,sans-serif'
    c.fillText('L I V E   •   C O L U M B U S', w / 2, 426)
  })
}
export function rosette() {
  return print(1024, 1024, (c, w, h) => {
    c.fillStyle = '#2a2032'
    c.fillRect(0, 0, w, h)
    c.translate(w / 2, h / 2)
    for (const [r, hue, width] of [
      [510, '#7c523b', 20],
      [477, '#e49c51', 6],
      [440, '#684432', 35],
      [415, '#c28246', 5],
      [340, '#51313b', 148],
      [263, '#a36838', 13],
      [236, '#ca9559', 4],
      [168, '#633642', 88],
      [115, '#ad773c', 9],
      [66, '#31192e', 80],
    ] as const) {
      c.strokeStyle = hue
      c.lineWidth = width
      c.beginPath()
      c.arc(0, 0, r, 0, tau)
      c.stroke()
    }
    for (let j = 0; j < 48; j++) {
      c.rotate(tau / 48)
      c.fillStyle = '#c18655'
      c.beginPath()
      c.ellipse(0, 445, 12, 16, 0, 0, tau)
      c.fill()
      if (j % 2) continue
      c.strokeStyle = '#cb8e50'
      c.lineWidth = 3
      c.beginPath()
      c.moveTo(0, 402)
      c.bezierCurveTo(-84, 324, -16, 294, 0, 276)
      c.bezierCurveTo(16, 294, 84, 324, 0, 402)
      c.stroke()
      c.fillStyle = '#aa6743'
      c.beginPath()
      c.ellipse(0, 354, 16, 36, 0, 0, tau)
      c.fill()
      c.beginPath()
      c.ellipse(0, 180, 11, 39, 0, 0, tau)
      c.fill()
      c.rotate(pi / 24)
      c.strokeStyle = '#10111b'
      c.lineWidth = 4
      c.beginPath()
      c.moveTo(0, 412)
      c.lineTo(0, 273)
      c.stroke()
      c.rotate(-pi / 24)
    }
  })
}
