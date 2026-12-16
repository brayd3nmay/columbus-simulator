import { colorHex, paint, type Ink } from './print'
import type { Theme } from './theme'

export function branding(t: Theme) {
  return paint(768, 144, (c) => {
    const main = t.bold ? t.shop.name.toUpperCase() : t.shop.name
    const pale = t.soft || (!t.dark && t.hash % 3 === 2)
    const light = pale ? '#3c2625' : '#fff1d0'
    const key = colorHex(t.paint)
    c.fillStyle = pale ? '#f8e7c9' : t.lounge ? '#140f21' : t.dark ? '#1c1719' : '#243031'
    c.fillRect(0, 0, 768, 144)
    const aura = c.createLinearGradient(0, 0, 768, 0)
    aura.addColorStop(0, key + 'bd')
    aura.addColorStop(0.5, key + '19')
    aura.addColorStop(1, key + 'bd')
    c.fillStyle = aura
    c.fillRect(0, 0, 768, 144)
    c.lineWidth = 2
    c.strokeStyle = light + 'af'
    c.strokeRect(8, 8, 752, 128)
    if (t.vintage || t.type === 'pub') c.strokeRect(13, 13, 742, 118)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = light
    c.shadowBlur = t.dark ? 17 : 3
    c.shadowColor = t.dark ? (t.lounge ? '#f164ff' : key) : '#4221146c'
    c.shadowOffsetY = t.dark ? 0 : 2
    const font = t.bold ? '900 78px Arial, sans-serif' : (t.vintage ? 'bold ' : 'italic bold ') + '81px Georgia,serif'
    c.font = font
    const span = c.measureText(main).width
    const lineBreak = span > 1190 && main.includes(' ')
    if (lineBreak) {
      const words = main.split(' ')
      const split = words
        .slice(1)
        .map((_, i) => i + 1)
        .sort(
          (a, b) =>
            Math.abs(main.length / 2 - words.slice(0, a).join(' ').length) -
            Math.abs(main.length / 2 - words.slice(0, b).join(' ').length)
        )[0]
      c.font = font.replace(/\d+px/, '54px')
      c.fillText(words.slice(0, split).join(' '), 384, 49, 686)
      c.fillText(words.slice(split).join(' '), 384, 101, 686)
    } else {
      if (span > 700) c.font = font.replace(/\d+px/, '64px')
      c.fillText(main, 384, 67, 683)
      c.font = 'bold 14px Arial'
      c.fillText('C O L U M B U S    •    O H I O', 384, 112)
      c.fillRect(179, 111, 79, 1)
      c.fillRect(510, 111, 79, 1)
    }
    for (const x of [27, 741]) {
      c.save()
      c.translate(x, 72)
      c.rotate(Math.PI / 4)
      c.fillRect(-5, -5, 10, 10)
      c.restore()
    }
  })
}

export function caption(text: string, background = '#272129', ink = '#fff2d9') {
  return paint(256, 56, (c) => {
    c.fillStyle = background
    c.fillRect(0, 0, 256, 56)
    c.fillStyle = ink
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = 'bold 26px Arial'
    c.fillText(text, 128, 30, 228)
  })
}

export function board(title: string, items: string[], accent: number) {
  return paint(320, 224, (c) => {
    c.fillStyle = '#171f21'
    c.fillRect(0, 0, 320, 224)
    c.fillStyle = colorHex(accent)
    c.fillRect(0, 0, 320, 55)
    c.fillStyle = '#120a105c'
    c.fillRect(0, 0, 320, 55)
    c.lineWidth = 2
    c.strokeStyle = '#edd4a3'
    c.strokeRect(7, 7, 306, 210)
    c.fillStyle = '#ffefd6'
    c.font = 'italic bold 30px Georgia'
    c.textAlign = 'center'
    c.fillText(title, 160, 40, 274)
    c.font = '21px Arial'
    for (const [i, item] of items.slice(0, 4).entries()) c.fillText(item, 160, 89 + 34 * i, 279)
    c.strokeStyle = '#937a5a'
    for (let i = 1; i < items.length; i++) {
      c.beginPath()
      c.moveTo(98, 65 + i * 34)
      c.lineTo(222, 65 + i * 34)
      c.stroke()
    }
  })
}

function disc(c: Ink, x: number, y: number, r: number, color: string) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, r, 0, 2 * Math.PI)
  c.fill()
}

export function poster(t: Theme, index: number) {
  return paint(208, 280, (c) => {
    const paper = '#f2dbb8',
      dark = '#202633',
      rust = '#b3342e',
      sand = '#ebaf62',
      jade = '#37726c'
    const colors = [rust, jade, sand, colorHex(t.paint), '#45688d']
    const tint = colors[(index + t.hash) % colors.length]
    c.fillStyle = paper
    c.fillRect(0, 0, 208, 280)
    c.fillStyle = tint
    c.fillRect(10, 10, 188, 220)
    c.save()
    c.beginPath()
    c.rect(10, 10, 188, 220)
    c.clip()
    const edition = t.type === 'sports' ? (index % 2 === 0 ? 5 : 2) : (index + t.hash) % 5
    if (edition === 0) {
      disc(c, 120, 94, 62, sand)
      for (let j = 0; j < 19; j++) {
        const h = ((j * 37) % 107) + (j === 10 ? 61 : 40)
        c.fillStyle = j % 3 === 0 ? jade : dark
        c.fillRect(j * 12, 230 - h, 11, h)
        c.fillStyle = paper
        for (let k = 0; k < h - 13; k += 11) c.fillRect(j * 12 + 3, 233 - h + k, 5, 4)
      }
    } else if (edition === 1) {
      for (let j = 0; j < 27; j++) {
        c.strokeStyle = j % 3 === 0 ? dark : paper
        c.lineWidth = j % 3 === 0 ? 5 : 3
        c.beginPath()
        c.moveTo(-10, j * 10)
        c.bezierCurveTo(70, j * 10 + 79, 108, j * 10 - 111, 227, j * 10 + 33)
        c.stroke()
      }
      disc(c, 87, 102, 42, rust)
    } else if (edition === 2) {
      c.fillStyle = tint
      c.fillRect(0, 0, 208, 280)
      for (let j = 0; j < 13; j++) {
        c.strokeStyle = j % 3 === 0 ? paper : sand
        c.lineWidth = 3
        c.beginPath()
        c.ellipse(104, 117, 119 - j * 6, 59 - j * 3.6, -0.91, 0, 2 * Math.PI)
        c.stroke()
      }
    } else if (edition === 3) {
      disc(c, 104, 105, 79, dark)
      for (let j = 0; j < 13; j++) {
        c.beginPath()
        c.arc(104, 105, 77 - j * 4, 0, 2 * Math.PI)
        c.lineWidth = 0.8
        c.strokeStyle = '#ffffff4d'
        c.stroke()
      }
      disc(c, 104, 105, 26, sand)
      disc(c, 104, 105, 5, rust)
      c.fillStyle = paper
      c.fillRect(30, 202, 148, 8)
    } else if (edition === 4) {
      for (let j = 0; j < 7; j++) {
        c.fillStyle = j % 2 ? jade : paper
        c.fillRect(j * 30 + 11, 103 + j * 9, 3, 179)
        disc(c, j * 30 + 11, 106 + j * 9, 23, j % 2 ? dark : sand)
      }
      disc(c, 154, 56, 29, jeweled(tint))
    } else {
      c.fillStyle = paper
      c.textAlign = 'center'
      c.font = 'bold 25px Arial'
      c.fillText('COLUMBUS', 104, 56)
      c.font = '900 111px Georgia'
      c.fillText(['14', '67', '28', '09', '61'][index % 5], 104, 174, 152)
      for (const y of [70, 190, 202]) c.fillRect(18, y, 172, 6)
    }
    c.restore()
    c.fillStyle = dark
    c.font = 'bold 18px Arial'
    c.textAlign = 'center'
    c.fillText(
      ['C O L U M B U S', 'S C I O T O', 'T H E   O V A L', 'H I G H   S T.', 'G O O D A L E', 'G A M E   D A Y'][
        edition
      ],
      104,
      261,
      183
    )
  })
}
function jeweled(color: string) {
  return color === '#ebaf62' ? '#e4cfad' : '#ebaf62'
}
