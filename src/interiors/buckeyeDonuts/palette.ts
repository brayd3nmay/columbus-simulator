import { paint, type Ink } from '../shop/print'
import type { Room } from '../shop/room'
export const red = 0xc31c2a,
  cream = 0xf2e7d7,
  white = 0xfff8ed,
  dark = 0x202025,
  black = 0x141419,
  steel = 0x919395
export const surface = { panel: 20, vinyl: 21, chrome: 22, ceiling: 23, outside: 24, case: 25, displayWindow: 26 }
export const pair = [-1, 1]
export const text = (
  c: Ink,
  caption: string,
  x: number,
  y: number,
  size: number,
  color: string,
  width: number,
  font = 'bold',
  align: CanvasTextAlign = 'center'
) => {
  c.font = font + ' ' + size + 'px Arial'
  c.fillStyle = color
  c.textAlign = align
  c.textBaseline = 'middle'
  c.fillText(caption, x, y, width)
}
export function label(title: string, bg = '#ac1727', ink = '#fff5df', width = 160, height = 52) {
  return paint(width, height, (c) => {
    c.fillStyle = bg
    c.fillRect(0, 0, width, height)
    text(c, title, width * 0.5, height * 0.53, height * 0.57, ink, width * 0.92, '900')
  })
}
export function dot(c: Ink, x: number, y: number, rx: number, ry: number, fill: string | CanvasGradient) {
  c.fillStyle = fill
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  c.fill()
}
export function logo(c: Ink, x: number, y: number, w: number, h: number, color = '#fffaf2') {
  for (const [letter, i] of Array.from('Buckeye Donuts', (letter, i) => [letter, i] as const)) {
    const dx =
      x +
      w *
        ([0.046, 0.119, 0.185, 0.25, 0.318, 0.38, 0.444, 0.49, 0.545, 0.621, 0.695, 0.766, 0.831, 0.889][i] - 0.466) *
        1.06
    c.save()
    c.translate(dx, y)
    c.rotate(-0.038 + 0.025 * Math.sin(i * 4))
    if (i === 9) {
      dot(c, 0, 0, h * 0.45, h * 0.425, '#2d1110')
      dot(c, 0, 0, h * 0.32, h * 0.298, '#44231c')
      dot(c, 0, -h * 0.029, h * 0.226, h * 0.211, '#df9953')
      dot(c, -h * 0.07, -h * 0.136, h * 0.11, h * 0.039, '#ffc682')
    } else {
      text(c, letter, 1.2, 2, h, color === '#fffaf2' ? '#8a0b1c' : '#fff1df', w * 0.082, '900')
      text(c, letter, 0, 0, h, color, w * 0.082, '900')
    }
    c.restore()
  }
}
export function branded(width = 248, height = 116) {
  return paint(width, height, (c) => {
    c.fillStyle = '#b91e2a'
    c.fillRect(0, 0, width, height)
    logo(c, width * 0.5, height * 0.36, width * 0.9, height * 0.33)
    text(c, 'COLUMBUS   •   OHIO', width * 0.5, height * 0.76, height * 0.14, '#fff4e4', width * 0.78)
  })
}
export function menuFrame(
  r: Room,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  title: string,
  texts: string[]
) {
  const panel = paint(236, 230, (c) => {
    c.fillStyle = '#fff1d4'
    c.fillRect(0, 0, 236, 230)
    c.strokeStyle = '#60181b'
    c.lineWidth = 3
    c.strokeRect(4, 4, 228, 222)
    text(c, title, 118, 25, 16, '#a52619', 208, '900')
    texts.forEach((s, i) => text(c, s, 118, 53 + i * 22, 15, i % 2 ? '#653522' : '#a0271b', 205, 'bold'))
    text(c, 'EACH          DOZ.', 118, 207, 12, '#8a291d', 176)
  })
  r.panel(panel, x, y, z, w, h)
}
