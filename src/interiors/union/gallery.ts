import { paint } from './surfaces'

// Original prints and wayfinding graphics keep the three galleries distinct.
export function gallery() {
  const palette = ['#9b2b34', '#c47a31', '#d45645', '#253241', '#f3cb87']
  const captions = ['C O L U M B U S', 'T H E   O V A L', 'G O O D A L E', 'S C I O T O']
  return captions.map((caption, i) =>
    paint(256, 384, (c) => {
      c.fillStyle = '#f1e9d6'
      c.fillRect(0, 0, 256, 384)
      c.save()
      c.beginPath()
      c.rect(13, 13, 230, 304)
      c.clip()
      if (i === 0) {
        for (let j = 0; j < 24; j++) {
          c.fillStyle = palette[j % 5]
          c.fillRect(j * 10 + 8, 20 + ((j * 37) % 162), 7, 136 + (j % 3) * 19)
        }
      }
      if (i === 1) {
        c.fillStyle = '#942034'
        c.fillRect(0, 0, 256, 384)
        for (let j = 0; j < 15; j++) {
          c.strokeStyle = palette[4]
          c.lineWidth = j === 8 ? 6 : 2
          c.beginPath()
          c.ellipse(122, 175, 150 - 6 * j, 82 - 3 * j, -0.93, 0, 2 * Math.PI)
          c.stroke()
        }
      }
      if (i === 2) {
        c.fillStyle = '#f3d39b'
        c.fillRect(0, 0, 256, 384)
        for (let j = 1; j <= 7; j++) {
          const x = 28 + j * 26
          c.fillStyle = palette[j % 4]
          c.beginPath()
          c.arc(x, 90 + j * 16, 38, 0, 2 * Math.PI)
          c.fill()
          c.fillRect(x - 2, 90 + j * 16, 4, 224)
        }
      }
      if (i === 3) {
        c.fillStyle = palette[3]
        c.fillRect(0, 0, 256, 384)
        c.strokeStyle = '#86bebe'
        c.lineWidth = 4
        for (let j = -5; j < 35; j++) {
          const x = j * 12
          c.beginPath()
          c.moveTo(x, 0)
          c.bezierCurveTo(x - 215, 155, x + 130, 170, x - 38, 335)
          c.stroke()
        }
        c.fillStyle = palette[2]
        c.beginPath()
        c.arc(83, 81, 45, 0, 2 * Math.PI)
        c.fill()
      }
      c.restore()
      c.fillStyle = '#4b3533'
      c.font = 'bold 21px Georgia'
      c.textAlign = 'center'
      c.fillText(caption, 128, 357)
    })
  )
}

export function directories() {
  return [
    ['West Plaza', 'Roth Lounge', 'Union Market', 'Sloopy’s Diner', 'West stairs'],
    ['Ohio Union', 'Great Hall', 'Information Center', 'Grand staircase', 'Performance Hall'],
    ['High Street', 'East entrance', 'Bookstore', 'Great Hall Meeting Room', 'Potter Plaza'],
    ['Drinks', 'Coffee & tea', 'Chai latte', 'Hot cocoa', 'Iced drinks'],
    ['Bakery', 'Fresh pastries', 'Breakfast bagels', 'Cookies', 'Seasonal specials'],
    ['Lunch', 'Soup of the day', 'Classic sandwiches', 'Burgers', 'Fresh salads'],
  ].map(([title, ...rows], i) =>
    paint(512, 288, (c) => {
      c.fillStyle = i < 3 ? '#781830' : '#24222a'
      c.fillRect(0, 0, 512, 288)
      c.fillStyle = '#ffdda7'
      c.font = 'bold 37px Georgia'
      c.fillText(title, 24, 50)
      c.fillRect(25, 67, 452, 2)
      c.font = '26px Arial'
      c.fillStyle = '#fff3da'
      for (const [j, label] of rows.entries()) c.fillText(label, 28, 117 + j * 44)
    })
  )
}

export function directoryBoard(second: boolean) {
  return paint(512, 768, (c) => {
    c.fillStyle = '#29212a'
    c.fillRect(0, 0, 512, 768)
    c.fillStyle = '#ac172f'
    c.fillRect(0, 0, 512, 143)
    c.fillStyle = '#fffaf0'
    c.font = 'bold 54px Georgia'
    c.fillText('Ohio Union', 34, 93)
    c.fillStyle = '#c4bbac'
    c.font = 'bold 23px Arial'
    c.fillText(second ? 'SECOND FLOOR' : 'GREAT HALL', 36, 203)
    const arrow = second ? '→' : '↑'
    const items = [
      ['Ballroom', 'Level 2', arrow],
      ['Third-floor gallery', 'Via west stairs', arrow],
    ]
    if (!second) items.push(['Sloopy’s Diner', 'West lobby', '↖'])
    for (const [i, [label, note, direction]] of items.entries()) {
      const y = 274 + i * (second ? 226 : 168)
      c.fillStyle = '#fffcf4'
      c.font = 'bold 43px Arial'
      c.fillText(label, 35, y + 12, 335)
      c.font = '32px Arial'
      c.fillText(note, 35, y + 68)
      c.font = 'bold 90px Arial'
      c.fillText(direction, 383, y + 89)
      c.fillStyle = '#986f57'
      c.fillRect(37, y + 119, 437, 3)
    }
  })
}
