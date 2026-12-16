import { type Room, pi } from '../shop/room'
import { finish as f } from '../shop/light'
import { paint, type Ink } from '../shop/print'
import { black, cream, dark, dot, label, logo, text, white } from './palette'

function drink(c: Ink, x: number, y: number, s: number) {
  c.save()
  c.translate(x, y)
  c.scale(s, s)
  const g = c.createLinearGradient(-45, 0, 45, 0)
  g.addColorStop(0, '#562a18')
  g.addColorStop(0.36, '#231715')
  g.addColorStop(0.89, '#633523')
  g.addColorStop(1, '#cf956c')
  c.fillStyle = g
  c.beginPath()
  c.moveTo(-43, -51)
  c.lineTo(-31, 62)
  c.lineTo(31, 62)
  c.lineTo(43, -51)
  c.fill()
  c.fillStyle = '#bd906b'
  c.fillRect(-44, -57, 88, 21)
  dot(c, 0, 60, 31, 6, '#442217')
  dot(c, 0, -57, 44, 10, '#e4af73')
  dot(c, 0, -60, 42, 8, '#a97047')
  for (let j = 0; j < 13; j++)
    dot(c, Math.sin(8.2 * j) * 29, -60 + Math.cos(j * 3.6) * 6, 8, 4, j % 2 ? '#f1c696' : '#663427')
  c.fillStyle = '#fff9ed5e'
  c.fillRect(21, -48, 4, 95)
  c.restore()
}
function fries(c: Ink, x: number, y: number) {
  c.save()
  c.translate(x, y)
  dot(c, 0, 0, 77, 75, '#a32e23')
  for (let j = 0; j < 28; j++) {
    c.save()
    c.translate(Math.cos(2.1 * j) * 44, Math.sin(3.182 * j) * 34)
    c.rotate(j * 0.39)
    c.fillStyle = '#b05c1f'
    c.fillRect(-7, -23, 13, 57)
    c.fillStyle = j % 2 ? '#ffbe51' : '#e99127'
    c.fillRect(-5, -25, 11, 57)
    c.restore()
  }
  c.restore()
}

// The two-column board above the display is modelled on the 2022 photos.
// No invented shop prices. The menu on the shop's site is subject to change.
function orderBoard() {
  return paint(840, 704, (c) => {
    c.fillStyle = '#fbf3e7'
    c.fillRect(0, 0, 840, 704)
    c.fillStyle = '#ae1d2c'
    c.fillRect(0, 0, 840, 96)
    logo(c, 358, 56, 699, 78)
    c.fillStyle = '#fbf3e7'
    c.fillRect(698, 19, 76, 119)
    dot(c, 736, 22, 38, 13, '#e4d5c7')
    dot(c, 736, 19, 35, 10, '#40241e')
    fries(c, 757, 164)
    fries(c, 797, 659)
    drink(c, 349, 404, 1.29)
    for (const [x, y, w, title, items] of [
      [
        18,
        119,
        349,
        'Hot Drinks',
        [
          'Coffee',
          'Hot Chocolate',
          'French Vanilla',
          'White Choc. Caramel',
          'Salted Caramel',
          'Hot Tea',
          'Vanilla Latte',
          'Caramel Latte',
          'Hazelnut Latte',
          'Mocha Latte',
        ],
      ],
      [
        18,
        333,
        229,
        'Cold Drinks',
        [
          'Iced Mocha',
          'Iced Vanilla Latte',
          'Iced Caramel Latte',
          'Iced Hazelnut Latte',
          'Iced Buckeye Latte',
          'Iced Coffee',
          'Fountain Drinks',
        ],
      ],
      [18, 506, 370, 'Salads', ['Greek Salad', 'Gyro Salad', 'Chicken Salad', 'Hummus Salad', 'Falafel Salad']],
      [
        422,
        119,
        265,
        'Gyros',
        [
          'Traditional Gyro',
          'Grilled Chicken',
          'Greek Sausage',
          'Falafel Gyro',
          'Vegetarian Gyro',
          'Steak Gyro',
          'Hummus Gyro',
          'Fish Gyro',
          'Philly Steak Gyro',
        ],
      ],
      [
        499,
        458,
        223,
        'Sides',
        [
          'Battered Fries',
          'Large Fries',
          'Cheddar Fries',
          'Mozzarella Sticks',
          'Onion Rings',
          'Fried Mushrooms',
          'Fried Zucchini',
          'Vegetable Samosas',
          'Hummus & Pita',
        ],
      ],
    ] as const) {
      text(c, title, x, y, 24, '#a62228', w, '900', 'left')
      c.fillStyle = '#e4d2bb'
      c.fillRect(x, y + 13, w, 1)
      let i = 0
      for (const item of items) {
        const v = y + 30 + i * 18
        text(c, item, x + 2, v, 14, '#392522', w * 0.75, '500', 'left')
        c.fillStyle = '#d8c7bb'
        for (let j = x + w * 0.77; j < x + w - 9; j += 6) c.fillRect(j, v + 3, 2, 1.6)
        c.fillStyle = '#76534d'
        c.fillRect(x + w - 9, v - 1, 9, 1.5)
        i++
      }
    }
    text(c, '12 oz.      16 oz.      20 oz.', 283, 120, 13, '#9a1922', 159)
    text(c, 'Sandwich     Combo', 617, 119, 12, '#652729', 128)
    text(c, 'COMBOS INCLUDE FRIES AND A FOUNTAIN DRINK', 597, 324, 13, '#9c2a2e', 356)
    text(c, 'Choose your toppings', 426, 359, 16, '#403027', 297, 'bold', 'left')
    text(c, 'Lettuce, tomato, onion, cucumber and peppers', 426, 382, 14, '#4b3d31', 379, '400', 'left')
    text(c, 'Tzatziki, tahini, hot sauce or ranch', 426, 402, 14, '#4b3d31', 379, '400', 'left')
  })
}

export function priceBoard(r: Room) {
  r.box(-1.803, 2.235, -1.098, 1.927, 1.272, 0.106, 0x641120)
  r.panel(orderBoard(), -1.803, 2.235, -1.04, 1.922, 1.268)
  // Legacy relief sign. Use an original baker’s toque, stripes and baked ring
  // in place of reproducing the shop mascot.
  r.box(-3.457, 2.266, -1.115, 1.386, 1.116, 0.119, 0x2e2124)
  r.box(-3.457, 2.268, -1.041, 1.394, 1.032, 0.078, 0xbb3528)
  r.ring(-3.115, 2.406, -0.929, 0.258, 0x512916, f.timber).scale.set(0.305, 0.375, 0.534)
  r.ring(-3.115, 2.406, -0.877, 0.281, 0xb57847, f.timber).scale.set(0.214, 0.277, 0.552)
  r.ring(-3.115, 2.406, -0.895, 0.303, 0x93603e, f.timber).scale.set(0.267, 0.33, 0.695)
  for (let i = 0; i < 3; i++)
    r.ring(-3.115, 2.406, -0.894, 0.149, 0x955e3b + i * 0x100e08, f.timber).scale.set(
      0.172 - i * 0.025,
      0.22 - i * 0.02,
      0.619 - i * 0.073
    )
  for (let i = 0; i < 15; i++) {
    let a = (pi * 2 * i) / 15
    r.ball(
      -3.115 + 0.212 * Math.sin(a),
      2.406 + 0.267 * Math.cos(a),
      -0.786,
      0.018,
      0.011,
      0.008,
      i % 2 ? 0xcc9a67 : 0xa0693a
    )
  }
  for (const [x, y, h] of [
    [-3.88, 2.593, 0.093],
    [-3.75, 2.622, 0.119],
    [-3.63, 2.592, 0.083],
  ])
    r.ball(x, y, -0.938, 0.126, h, 0.074, white, f.polish)
  r.rounded(-3.75, 2.501, -0.934, 0.373, 0.159, 0.116, white)
  r.panel(label('1969', '#fcf2dc', '#bc2028', 105, 48), -3.75, 2.504, -0.871, 0.146, 0.062)
  r.panel(
    paint(240, 136, (c) => {
      c.fillStyle = '#cf382b'
      c.fillRect(0, 0, 240, 136)
      text(c, 'Buckeye', 120, 35, 57, '#fff2dd', 232, '900')
      text(c, 'Donuts', 120, 85, 57, '#fff2dd', 207, '900')
      text(c, 'C O L U M B U S', 120, 124, 15, '#fff3d8', 177)
    }),
    -3.756,
    2.263,
    -0.992,
    0.663,
    0.369
  )
  for (let i = 0; i < 2; i++) r.box(-3.42, 2.019 - i * 0.033, -0.994, 1.258, 0.016, 0.029, cream)
  r.panel(label('A CAMPUS TRADITION', '#8d202a', '#fff8ee', 224, 49), -3.485, 1.887, -0.987, 0.579, 0.115)
  r.panel(label('COFFEE', '#e6efe0', '#375f35', 117, 47), -3.936, 1.881, -0.983, 0.209, 0.105)
  for (let i = 0; i < 3; i++) {
    const p = r.taper(-3.113 + i * 0.113, 1.742, -0.912, 0.061, 0.155, white, f.polish)
    p.rotateZ(pi + 0.52 - i * 0.23)
    r.cyl(-3.15 + i * 0.132, 1.804, -0.913, 0.062, 0.022, black).rotateZ(0.52 - i * 0.23)
    r.panel(
      label(['20oz', '16oz', '12oz'][i], '#ffefe0', '#61161c', 72, 39),
      -3.107 + i * 0.111,
      1.747,
      -0.857,
      0.077,
      0.041
    ).rotateZ(0.52 - i * 0.23)
  }
}

// Five small monochrome bakery scenes on the beam. Each cutout has its own
// framing, glass reflections, faded background, curtains and workbench.
function bakingPrint(c: Ink, idx: number) {
  const g = c.createLinearGradient(0, 0, 141, 158)
  g.addColorStop(0, '#c4c4b9')
  g.addColorStop(0.44, '#82827b')
  g.addColorStop(1, '#393a36')
  c.fillStyle = '#deded4'
  c.fillRect(0, 0, 160, 188)
  c.save()
  c.beginPath()
  c.rect(6, 6, 148, 176)
  c.clip()
  c.fillStyle = g
  c.fillRect(6, 6, 148, 176)
  c.fillStyle = '#2d2c2a'
  for (let i = 0; i < 14; i++) c.fillRect(i * 14 - 13, 9, 4, 117)
  for (let j = 0; j < 4; j++) {
    const y = 11 + j * 29
    c.fillStyle = '#c3c5bd'
    c.fillRect(5, y, 152, 4)
    c.fillStyle = '#383534'
    c.fillRect(5, y + 4, 152, 2)
    for (let i = 0; i < 7; i++) dot(c, 11 + i * 23, y + 25, 10, 5, '#393a39')
  }
  const person = (x: number, y: number, d: number, s: number, apron: boolean) => {
    c.save()
    c.translate(x, y)
    c.scale(d * s, s)
    c.rotate(0.09 - idx * 0.037)
    dot(c, 1, 52, 24, 42, apron ? '#d2d1c8' : '#30312f')
    dot(c, 1, 50, 16, 38, apron ? '#fffef1' : '#62645f')
    dot(c, 2, 1, 16, 22, '#595853')
    dot(c, -6, -3, 15, 19, '#1f1e1f')
    dot(c, 8, 3, 10, 15, '#b0aca1')
    dot(c, 12, 1, 2, 1, '#24211e')
    dot(c, 16, 6, 4, 2, '#c6c3bb')
    dot(c, 14, 12, 3, 1.4, '#242321')
    if (apron) {
      dot(c, 1, -19, 21, 14, '#e6e6dc')
      c.fillStyle = '#d2d2ca'
      c.fillRect(-16, -19, 36, 11)
    }
    c.strokeStyle = apron ? '#c4c2b6' : '#383731'
    c.lineCap = 'round'
    c.lineWidth = 13
    c.beginPath()
    c.moveTo(-15, 31)
    c.lineTo(-9, 63)
    c.lineTo(28, 71)
    c.stroke()
    dot(c, 29, 71, 9, 6, '#a6a59b')
    c.restore()
  }
  if (idx % 2 === 0) {
    person(39, 66, 1, 0.856, true)
    person(103, 55, -1, 0.99, idx === 4)
  } else person(idx === 1 ? 67 : 97, 63, idx === 1 ? 1 : -1, 1.37, idx === 1)
  c.fillStyle = '#a6a59d'
  c.fillRect(6, 129, 150, 47)
  c.fillStyle = '#30312f'
  c.fillRect(6, 163, 150, 32)
  c.fillStyle = '#e3e1d3'
  c.fillRect(6, 159, 150, 7)
  for (let i = 0; i < 12; i++) {
    const x = 16 + (i % 6) * 24,
      y = 138 + 14 * Math.floor(i / 6)
    dot(c, x, y, 11, 5, '#343432')
    dot(c, x, y - 2, 9, 3, '#c1bfb2')
    dot(c, x, y - 2, 3, 1.6, '#463e39')
  }
  c.fillStyle = '#fffdf135'
  c.rotate(0.41)
  c.fillRect(12 + idx * 27, -41, 19, 231)
  c.fillRect(36 + idx * 27, -46, 9, 236)
  c.restore()
}

// Small original illustrations match the mix of monochrome clippings,
// record sleeves and local memorabilia on the brick wall.
export function framed(r: Room, x: number, y: number, z: number, w: number, h: number, index: number) {
  const poster = paint(160, 188, (c) => {
    const cool = index % 4 === 1
    const fg = cool ? '#202735' : '#241d19',
      bg = cool ? '#cdcabf' : '#e0cab2'
    c.fillStyle = bg
    c.fillRect(0, 0, 160, 188)
    if (index >= 30) {
      bakingPrint(c, index - 30)
    } else if (index === 19) {
      c.fillStyle = '#22201d'
      c.fillRect(4, 4, 152, 180)
      for (let i = 0; i < 3; i++) {
        c.fillStyle = ['#c2ad88', '#ac603b', '#c7c5ba'][i]
        c.fillRect(9 + i * 48, 29, 46, 129)
        if (i === 0) {
          text(c, '1969', 32, 54, 17, '#672722', 35, '900')
          dot(c, 32, 102, 16, 24, '#864022')
          dot(c, 32, 102, 7, 11, '#cba76a')
        } else {
          c.fillStyle = '#4b4642'
          c.fillRect(61 + (i - 1) * 48, 38, 37, 29)
          for (let j = 0; j < 11; j++) c.fillRect(61 + (i - 1) * 48, 71 + 7 * j, 31 + (j % 3) * 3, 2)
        }
      }
    } else if (index === 16) {
      c.fillStyle = '#31302c'
      c.fillRect(3, 3, 155, 182)
      for (let j = 0; j < 4; j++) {
        const y = 6 + j * 45
        c.fillStyle = ['#a69462', '#ab9165', '#6b5544', '#74846f'][j]
        c.fillRect(9, y, 142, 42)
        c.fillStyle = '#271f17'
        c.fillRect(15, y + 28, 132, 7)
        for (let i = 0; i <= j; i++) {
          const x = 38 + ((i * 37 + j * 29) % 94)
          dot(c, x, y + 14, 7, 5, '#312721')
          dot(c, x, y + 22, 12, 8, i % 2 ? '#3b3932' : '#ceb486')
        }
      }
    } else if (index === 23) {
      c.fillStyle = '#2c414c'
      c.fillRect(7, 7, 146, 173)
      c.fillStyle = '#6b95a4'
      c.fillRect(14, 14, 132, 156)
      for (let i = 0; i < 6; i++)
        dot(c, 72 + i * 10, 63 + i * 11, 42 - i * 4, 39 - i * 4, i % 2 ? '#cfbeaa' : '#395261')
      for (let j = 0; j < 5; j++) {
        c.fillStyle = '#1c323f'
        c.fillRect(24 + j * 24, 92 - (j % 3) * 9, 15, 63 + (j % 3) * 9)
        c.fillStyle = '#d6ddd7'
        c.fillRect(29 + j * 24, 97 - (j % 3) * 9, 3, 19)
      }
    } else if (index === 20) {
      c.fillStyle = '#102138'
      c.fillRect(5, 5, 150, 138)
      for (let i = 0; i < 178; i++)
        dot(c, 8 + ((i * 37) % 144), 8 + ((i * 23.53) % 132), i % 6 === 0 ? 1.4 : 0.65, 0.91, '#fff6ef')
      dot(c, 105, 53, 35, 34, '#4f8bb0')
      dot(c, 89, 45, 38, 34, '#162d4b')
      for (let i = 0; i < 8; i++) {
        c.fillStyle = i % 2 ? '#d7dae7' : '#d96447'
        c.beginPath()
        c.moveTo(35, 129)
        c.lineTo(27 + i * 12, 84 - i * 10)
        c.lineTo(40, 129)
        c.fill()
      }
      text(c, 'STAR', 80, 154, 23, fg, 122, '900')
      text(c, 'WARS', 80, 174, 23, fg, 117, '900')
    } else if (index === 21) {
      for (let i = 0; i < 30; i++) {
        c.fillStyle = ['#29272c', '#7a3324', '#262d25', '#af8050', '#795621'][i % 5]
        c.fillRect(6 + (i % 5) * 30, 5 + Math.floor(i / 5) * 25, 29, 24)
        dot(c, 21 + (i % 5) * 30, 17 + Math.floor(i / 5) * 25, 9, 9, i % 2 ? '#342725' : '#111119')
        dot(c, 21 + (i % 5) * 30, 17 + Math.floor(i / 5) * 25, 4, 4, i % 2 ? '#c69b54' : '#897257')
      }
      text(c, 'BEATLES ’45', 80, 172, 21, fg, 138, '900')
    } else if (index % 3 === 0) {
      const sky = c.createLinearGradient(0, 0, 0, 188)
      sky.addColorStop(0, cool ? '#394962' : '#9a6551')
      sky.addColorStop(0.69, bg)
      sky.addColorStop(1, fg)
      c.fillStyle = sky
      c.fillRect(6, 6, 148, 176)
      dot(c, 87, 72, 24, 26, '#fff5dd')
      for (let i = 0; i < 17; i++) {
        const v = 59 + ((i * 57 + index * 16) % 77)
        c.fillStyle = i % 3 ? fg : '#5c5348'
        c.fillRect(6 + i * 8.6, v, 10, 159 - v)
        c.fillStyle = bg
        for (let j = v + 3; j < 155; j += 7) c.fillRect(8 + i * 8.6, j, 3, 3)
      }
    } else {
      c.fillStyle = fg
      c.fillRect(6, 6, 148, 134)
      for (let i = 0; i < 28; i++) {
        c.fillStyle = i % 2 ? '#beb49a24' : '#e7ddce31'
        c.fillRect(9 + ((i * 47) % 130), 11 + ((i * 29) % 128), 14, 1 + (i % 8))
      }
      const persons = index === 22 ? 4 : index % 5 === 2 ? 2 : 1
      for (let j = 0; j < persons; j++) {
        c.save()
        c.translate(79 + (j - (persons - 1) / 2) * 35, persons > 1 ? 66 + j * 5 : 51)
        c.rotate(Math.sin(index * 3.4 + j * 11) * 0.131)
        if (persons > 1) c.scale(0.636, 0.871)
        dot(c, 0, 6, 24, 29, bg)
        dot(c, -1, -9, 25, 17, '#322d2a')
        dot(c, -11, 4, 3, 1.4, fg)
        dot(c, 8, 5, 3, 1.4, fg)
        dot(c, -1, 21, 7, 1.5, '#7e5a4b')
        c.fillStyle = index === 22 ? '#59778b' : cool ? '#606068' : '#a28976'
        c.beginPath()
        c.moveTo(-42, 88)
        c.lineTo(-31, 42)
        c.lineTo(1, 31)
        c.lineTo(35, 48)
        c.lineTo(46, 88)
        c.fill()
        c.fillStyle = bg
        c.fillRect(-12, 36, 23, 38)
        c.restore()
      }
      c.fillStyle = bg
      c.fillRect(0, 140, 160, 48)
      for (let i = 0; i < 5; i++) {
        c.fillStyle = '#71563b'
        c.fillRect(16, 153 + i * 5, 129 - (i % 2) * 47, 1.4)
      }
    }
    for (let i = 0; i < 1300; i++) {
      c.fillStyle = i % 2 ? '#f5edd520' : '#30231427'
      c.fillRect((i * 47) % 159, (i * 39.56) % 188, 1.7, 1.5)
    }
  })
  r.box(x, y, z, w + 0.027, h + 0.027, 0.038, 0x201a19, f.polish)
  r.box(x, y, z + 0.024, w + 0.009, h + 0.009, 0.011, index % 4 ? black : 0xab804f)
  r.panel(poster, x, y, z + 0.034, w - 0.014, h - 0.014)
}

export function collectorShirt(r: Room) {
  const shirt = paint(172, 158, (c) => {
    c.fillStyle = '#a92126'
    c.fillRect(0, 0, 172, 158)
    c.fillStyle = '#db3d4f'
    c.fillRect(6, 7, 160, 145)
    text(c, 'Buckeye', 86, 34, 28, '#fff0e8', 149, '900')
    text(c, 'Donuts', 86, 60, 28, '#fff0e8', 146, '900')
    text(c, '50', 86, 111, 79, '#ffd9d5', 136, '900')
  })
  r.box(-0.577, 2.545, 0.019, 0.331, 0.412, 0.055, dark)
  r.panel(shirt, -0.577, 2.545, 0.052, 0.298, 0.378)
  for (const i of [-1, 1]) {
    r.box(-0.577 + 0.199 * i, 2.662, 0.018, 0.11, 0.139, 0.056, black).rotateZ(-i * 0.17)
    r.box(-0.577 + 0.192 * i, 2.663, 0.056, 0.086, 0.11, 0.014, 0xdd3d46).rotateZ(-i * 0.17)
  }
}
