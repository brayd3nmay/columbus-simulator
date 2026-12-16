import { type Room, pi } from '../shop/room'
import { finish as f } from '../shop/light'
import { paint } from '../shop/print'
import { black, cream, dark, dot, label, menuFrame, pair, red, steel, surface as m, text, white } from './palette'
import { glass } from './light'

function fountainSign() {
  return paint(242, 104, (c) => {
    const g = c.createLinearGradient(0, 0, 238, 104)
    g.addColorStop(0, '#891312')
    g.addColorStop(0.46, '#e6221d')
    g.addColorStop(1, '#b11712')
    c.fillStyle = g
    c.fillRect(0, 0, 242, 104)
    for (let i = 0; i < 70; i++) {
      dot(c, (i * 53) % 241, (i * 13.6) % 102, (i % 4) + 0.6, (i % 4) + 0.6, '#ffbb9030')
    }
    c.fillStyle = '#fff6de'
    c.font = 'italic 900 44px Georgia'
    c.textAlign = 'center'
    c.fillText('Coca-Cola', 121, 63, 212)
    text(c, 'C L A S S I C', 121, 84, 14, '#ffeed7', 136)
  })
}
function cooler(r: Room) {
  const pane = glass(r)
  r.frame(-0.58, 0.623, 0, () => {
    r.box(0, 0.871, 0, 0.597, 1.74, 0.671, red, f.polish)
    r.box(0, 0.09, 0.096, 0.606, 0.171, 0.537, dark)
    r.box(0, 0.878, 0.309, 0.593, 1.536, 0.014, black)
    r.box(0, 0.853, 0.337, 0.522, 1.34, 0.032, 0x221a18)
    const logos = ['Cola', 'Orange', 'Berry', 'WATER', 'Lime', 'Iced Tea', 'Classic'].map((v, i) =>
      label(v, ['#b81728', '#e3902d', '#97172a', '#284a8b', '#438238', '#e99b29', '#a4161f'][i], '#fff8e5', 74, 42)
    )
    for (const side of pair) {
      r.box(side * 0.285, 0.864, 0.429, 0.032, 1.598, 0.213, black)
      r.box(side * 0.255, 0.884, 0.503, 0.014, 1.462, 0.017, 0xdaebff, f.glow)
      r.box(side * 0.234, 0.886, 0.349, 0.011, 1.468, 0.015, 0xe3f1ff, f.glow)
      r.panel(fountainSign(), side * 0.301, 1.352, 0.019, 0.55, 0.282, (side * pi) / 2)
    }
    r.rounded(0, 1.626, 0.421, 0.613, 0.223, 0.239, dark)
    r.panel(fountainSign(), 0, 1.63, 0.544, 0.531, 0.161)
    r.box(0, 0.129, 0.414, 0.601, 0.143, 0.267, black)
    for (let i = 0; i < 5; i++) {
      const y = 0.211 + i * 0.255
      r.box(0, y, 0.43, 0.51, 0.017, 0.183, 0xf1f4fe, f.paper)
      for (let j = 0; j < 5; j++) {
        const x = (j - 2) * 0.092
        const key = (i + j * 3) % 7
        const body = [0x42201b, 0xf28c18, 0xc52c23, 0x69abb7, 0x67a356, 0xf0bea4, 0x281712][key]
        const band = [red, 0xeca130, red, 0x225fa9, 0x1b872e, 0xf2ce66, red][key]
        r.cyl(x, y + 0.096, 0.434, 0.041, 0.16, body, f.polish)
        r.taper(x, y + 0.178, 0.434, 0.036, 0.041, body, f.polish)
        r.cyl(x, y + 0.199, 0.434, 0.021, 0.027, band)
        r.cyl(x, y + 0.108, 0.434, 0.043, 0.069, band, f.polish)
        r.panel(logos[key], x, y + 0.109, 0.479, 0.054, 0.033)
        r.box(x + 0.016, y + 0.117, 0.47, 0.004, 0.109, 0.004, 0xbad9e7)
      }
    }
    pane(0, 0.846, 0.527, 0.526, 1.424)
    r.rod(0.263, 0.566, 0.546, 0.263, 1.154, 0.546, 0.018, dark)
    r.panel(label('ICE COLD', '#fffaf0', '#b41b24', 119, 50), -0.029, 0.998, 0.536, 0.153, 0.092)
    for (let j = 0; j < 4; j++) {
      r.box(0.028 + 0.008 * (j % 2), 1.785 + j * 0.089, 0.084, 0.424, 0.086, 0.36, white, f.paper)
      r.box(0.028 + 0.008 * (j % 2), 1.806 + j * 0.089, 0.084, 0.433, 0.016, 0.367, 0xe9e0d6)
    }
    r.block(0, 0.092, 0.609, 0.836)
  })
}

function fountain(r: Room) {
  r.frame(0.153, -0.104, 0, () => {
    r.box(0, 0.519, 0, 0.843, 1.031, 0.735, cream, f.polish)
    r.box(0, 1.068, 0, 0.901, 0.093, 0.811, white, f.polish)
    r.box(0, 1.43, -0.132, 0.836, 0.635, 0.439, steel, f.brass)
    r.box(0, 1.193, 0.221, 0.844, 0.076, 0.321, black)
    for (let i = 0; i < 19; i++) r.box(-0.388 + i * 0.043, 1.229, 0.226, 0.007, 0.011, 0.289, 0x4f4e51)
    r.rounded(0, 1.743, 0.082, 0.89, 0.342, 0.676, dark)
    r.panel(fountainSign(), 0, 1.754, 0.425, 0.743, 0.246)
    for (const side of pair) {
      r.box(0.429 * side, 1.513, -0.03, 0.032, 0.828, 0.636, steel, f.brass)
      r.panel(fountainSign(), 0.448 * side, 1.609, -0.042, 0.565, 0.279, (side * pi) / 2)
    }
    const taps = ['Cola', 'Diet', 'Tea', 'Sprite', 'Soda', 'Zero', 'Cola', 'Lemon']
    for (let i = 0; i < taps.length; i++) {
      const x = (i - 3.5) * 0.096
      r.box(x, 1.535, 0.206, 0.089, 0.162, 0.189, 0x201f23)
      r.panel(
        label(
          taps[i],
          ['#be1a2a', '#b8b6a9', '#a54124', '#149250', '#236995', '#25252b', '#be1a2a', '#d6842a'][i],
          '#fffbe5',
          72,
          39
        ),
        x,
        1.531,
        0.308,
        0.077,
        0.058
      )
      r.cyl(x, 1.434, 0.248, 0.021, 0.043, dark)
      r.rod(x, 1.439, 0.19, x, 1.29, 0.206, 0.006, steel, m.chrome)
      r.rod(x, 1.29, 0.206, x, 1.272, 0.26, 0.006, steel, m.chrome)
    }
    r.box(0, 1.949, 0.047, 0.887, 0.086, 0.692, steel, f.brass)
    r.box(0, 2.201, 0.02, 0.793, 0.478, 0.633, 0x343132, m.panel)
    for (let i = 0; i < 17; i++) r.box(0.401, 2.014 + 0.024 * i, 0.021, 0.019, 0.012, 0.604, 0x202025)
    r.box(0, 2.453, 0.013, 0.813, 0.026, 0.668, steel, f.brass)
  })
}
function cupStation(r: Room) {
  for (let i = 0; i < 4; i++) {
    let x = 0.662,
      z = 0.121 - i * 0.124
    r.cyl(x, 0.779, z, 0.053, 0.742, steel, m.chrome)
    r.cyl(x, 1.129, z, 0.057, 0.037, dark)
    const h = 0.218 + i * 0.041
    r.taper(x, 1.126 + h * 0.5, z, 0.051, h, white, f.paper).rotateZ(pi)
    for (let k = 0; k < 9; k++) r.cyl(x, 1.16 + 0.012 * k, z, 0.046, 0.004, 0xbfbab1)
    r.cyl(x, 1.127 + h, z, 0.052, 0.009, 0xe6dfdc)
    r.box(x + 0.045, 1.064 + h, z, 0.008, 0.101, 0.047, red)
  }
  r.box(1.324, 0.898, -0.093, 1.044, 0.051, 0.706, steel, m.chrome)
  r.box(1.324, 0.877, -0.093, 1.012, 0.059, 0.671, 0x666364)
  for (const d of pair)
    for (const s of pair) r.cyl(1.324 + d * 0.464, 0.461, -0.093 + s * 0.292, 0.021, 0.907, steel, m.chrome)
  for (let j = 0; j < 2; j++) {
    for (let i = 0; i < 5; i++) {
      let x = 0.914 + i * 0.099
      const y = 1.012 + j * 0.187
      r.box(x, y, 0.193, 0.095, 0.171, 0.109, [0x652418, 0x635838, 0x31314b, 0x454424, 0x803539][i])
      r.box(x, y - 0.036, 0.253, 0.086, 0.064, 0.006, [red, 0xd49916, 0x5162a2, 0x577e3e, 0xe56647][i])
      r.box(x, y + 0.026, 0.253, 0.078, 0.044, 0.008, white)
    }
    r.rod(0.858, 1.002 + j * 0.183, 0.266, 1.367, 1.002 + j * 0.183, 0.266, 0.008, dark)
  }
  for (const x of [0.858, 1.367]) r.cyl(x, 1.097, 0.267, 0.007, 0.37, black)
  for (let j = 0; j < 12; j++) r.box(1.599, 0.934 + j * 0.007, 0.018, 0.206, 0.006, 0.184, j % 2 ? cream : white)
  r.cyl(1.608, 1.015, 0.245, 0.057, 0.148, steel, m.chrome)
  for (let j = 0; j < 13; j++) {
    const x = 1.608 + Math.sin(j * 5) * 0.019
    r.rod(
      x,
      1.053,
      0.243,
      x + Math.cos(j * 0.83) * 0.033,
      1.184 + r.t.random() * 0.044,
      0.242 + 0.039 * Math.sin(j),
      0.004,
      steel,
      m.chrome
    )
  }
}
function pass(r: Room) {
  // Ceiling track with short, tilted spots facing the old illuminated menu.
  r.rod(-0.59, 2.844, -0.637, 2.879, 2.844, -0.637, 0.017, black)
  for (let j = 0; j < 5; j++) {
    const x = -0.36 + 0.685 * j
    r.cyl(x, 2.793, -0.637, 0.014, 0.096, dark)
    r.cyl(x, 2.697, -0.68, 0.059, 0.135, 0x372926).rotateX(0.716)
    r.cyl(x, 2.644, -0.727, 0.049, 0.009, 0xffe095, f.glow).rotateX(0.716)
    r.halo(x, 2.646, -0.63, 0.298, 0.298, 0xfecc84)
  }
  r.box(0.343, 2.469, -1.427, 5.282, 0.824, 0.529, 0x2d1b15, f.timber)
  r.box(1.066, 2.65, -1.157, 3.878, 0.356, 0.026, 0x713f28, f.timber)
  for (let j = 0; j < 2; j++) {
    const x = 0.116 + 1.94 * j
    r.panel(label(j ? 'Donuts' : 'Buckeye', '#713f28', '#ffebc3', 364, 88), x, 2.642, -1.134, 1.166, 0.271)
    for (const d of pair) r.box(x + d * 0.85, 2.653, -1.123, 0.074, 0.136, 0.029, 0xe4d1b7)
  }
  const list = [
    ['CAKE', ['OLD FASHIONED', 'COCONUT', 'POWDERED', 'BLUEBERRY', 'BUTTERMILK', 'PEANUT']],
    ['GLAZED', ['GLAZED', 'STIX', 'RED VELVET', 'CHOCOLATE', 'DEVIL’S FOOD', 'CINNAMON']],
    ['FILLED', ['JELLY', 'APPLE SPICE', 'CUSTARD', 'LEMON', 'VANILLA CREAM', 'CHOCOLATE']],
    ['FANCY', ['BUCKEYE', 'CINNAMON BUN', 'LONG JOHNS', 'BOWTIE', 'APPLE FRITTER', 'CRONUT']],
    ['BREAKFAST', ['BAGEL', 'FRENCH TOAST', 'EGG & CHEESE', 'BACON & EGG', 'STEAK & EGG']],
    ['COFFEE', ['HOT COFFEE', 'ICED COFFEE', 'HOT CHOCOLATE', 'TEA', 'LATTE', 'MOCHA']],
  ] as const
  list.forEach(([title, items], i) => menuFrame(r, -0.562 + i * 0.65, 2.262, -1.142, 0.644, 0.375, title, [...items]))
  r.box(1.071, 2.046, -1.352, 3.89, 0.026, 0.342, 0xffe6af, f.glow)
  r.box(-0.222, 0.379, -1.622, 0.963, 0.757, 0.731, 0x88827c, f.brass)
  r.box(-0.222, 0.816, -1.622, 0.967, 0.114, 0.745, steel, m.chrome)
  for (let j = 0; j < 3; j++) {
    const y = 1.157 + j * 0.306
    r.box(-0.213, y, -1.705, 0.817, 0.025, 0.364, white)
    for (let i = 0; i < 13; i++) {
      const x = -0.572 + i * 0.059
      r.cyl(x, y + 0.093, -1.653, 0.026, 0.148, i < 9 ? cream : 0xc9a67a, f.paper)
      r.cyl(x, y + 0.173, -1.653, 0.028, 0.008, white)
    }
  }
  for (const d of pair)
    r.rod(-0.211 + d * 0.362, 0.99, -1.749, -0.211 + d * 0.362, 1.986, -1.701, 0.013, steel, m.chrome)
  r.box(0.828, 0.051, -1.97, 1.174, 0.1, 0.316, 0x92644a, f.timber)
  r.box(0.828, 0.142, -2.206, 1.178, 0.21, 0.319, 0x744a33, f.timber)
  r.box(0.828, 0.151, -3.301, 1.191, 0.3, 1.901, 0x9e9077, f.tile)
  r.box(0.382, 2.523, -3.836, 2.148, 0.441, 0.907, 0x777974, f.brass)
  r.box(0.382, 2.299, -3.403, 2.126, 0.026, 0.075, 0xffe2a9, f.glow)
  for (let i = 0; i < 4; i++) {
    r.box(0.232 + i * 0.51, 0.67, -3.721, 0.49, 1.159, 0.719, steel, f.brass)
    r.box(0.232 + i * 0.51, 0.885, -3.339, 0.342, 0.129, 0.031, 0x302b2b)
    r.box(0.232 + i * 0.51, 1.283, -3.711, 0.509, 0.063, 0.754, 0x4e5451)
  }
  r.box(1.485, 1.232, -2.046, 0.154, 2.321, 1.381, 0xf0d6b2, f.tile)
  for (let j = 0; j < 14; j++) {
    r.box(2.2, 0.077 + j * 0.153, -1.913, 1.608, 0.153, 0.051, j % 3 === 0 ? red : cream, f.tile)
  }
  r.box(2.161, 0.467, -1.595, 1.61, 0.913, 0.589, 0x443932)
  r.box(2.161, 0.957, -1.595, 1.654, 0.075, 0.656, steel, m.chrome)
  for (let i = 0; i < 3; i++) {
    const x = 1.65 + i * 0.435
    r.box(x, 1.287, -1.707, 0.377, 0.572, 0.254, dark)
    r.rounded(x, 1.574, -1.58, 0.403, 0.181, 0.522, steel, f.brass)
    r.cyl(x, 1.272, -1.42, 0.122, 0.276, i % 2 ? steel : 0x634323, i % 2 ? f.brass : f.polish)
    r.cyl(x, 1.405, -1.42, 0.136, 0.037, black)
    r.cyl(x, 1.124, -1.42, 0.136, 0.049, black)
    r.cyl(x, 1.043, -1.459, 0.069, 0.115, dark)
    r.box(x, 1.244, -1.274, 0.062, 0.035, 0.062, black)
    r.box(x, 1.28, -1.239, 0.018, 0.053, 0.013, i % 2 ? red : dark)
    r.panel(label(['Coffee', 'Decaf', 'Coffee'][i], '#302321', '#fff4e4', 80, 37), x, 1.574, -1.313, 0.211, 0.092)
  }
  // Only what is visible through the service pass is represented.
  r.box(0.323, 1.814, -3.547, 2.152, 0.038, 0.411, steel, m.chrome)
  for (let j = 0; j < 4; j++) {
    r.box(-0.346 + j * 0.385, 1.923, -3.511, 0.32, 0.161, 0.281, j % 2 ? cream : 0xaf8765)
    r.box(-0.346 + j * 0.385, 2.004, -3.511, 0.344, 0.017, 0.306, white)
  }
  for (let j = 0; j < 3; j++) {
    r.box(0.203 + j * 0.289, 2.141, -3.547, 0.254, 0.086, 0.207, j % 2 ? red : 0xad8852)
  }
  r.box(-0.471, 1.632, -2.61, 0.91, 0.026, 0.448, steel, m.chrome)
  r.box(-0.471, 1.672, -2.423, 0.91, 0.068, 0.037, steel, m.chrome)
  for (let j = 0; j < 6; j++) r.cyl(-0.749 + j * 0.112, 1.771, -2.571, 0.052, 0.198, j % 2 ? white : red)
  r.guest(0.83, -2.732, 2.56, undefined, true, 0.3)
}
export function service(r: Room) {
  cooler(r)
  fountain(r)
  cupStation(r)
  pass(r)
  r.block(-0.765, -1.825, 6.932, 4.18, false)
  r.block(0.691, -3.012, 7.859, 2.603, false)
  r.mark(-0.519, 1.49, 0.754, 'Drinks')
}
