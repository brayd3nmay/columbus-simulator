import { type Room, pi } from '../shop/room'
import { finish as f } from '../shop/light'
import { television } from '../shop/screen'
import { cream, dark, label, pair, red, steel, surface as m, white } from './palette'
import { framed } from './signs'

function stool(r: Room, x: number, z: number, yaw: number, guest = false, back = false) {
  r.frame(x, z, yaw, () => {
    if (back) {
      for (const d of pair)
        for (const s of pair) r.rod(0.143 * d, 0.655, 0.118 * s, 0.191 * d, 0.016, 0.188 * s, 0.014, steel, m.chrome)
      for (const d of pair) {
        r.rod(0.153 * d, 0.688, -0.142, 0.168 * d, 1.002, -0.169, 0.015, steel, m.chrome)
        r.rod(0.163 * d, 0.267, -0.155, 0.163 * d, 0.267, 0.158, 0.014, steel, m.chrome)
      }
      r.rod(0.163, 0.256, 0.158, -0.163, 0.256, 0.158, 0.013, steel, m.chrome)
      r.rounded(0, 0.941, -0.176, 0.394, 0.244, 0.067, red, m.vinyl).rotateX(-0.073)
    } else {
      r.cyl(0, 0.029, 0, 0.158, 0.041, 0x353135)
      r.cyl(0, 0.052, 0, 0.154, 0.029, steel, m.chrome)
      r.taper(0, 0.079, 0, 0.144, 0.069, steel, m.chrome)
      r.cyl(0, 0.353, 0, 0.079, 0.533, steel, m.chrome)
      r.cyl(0, 0.572, 0, 0.071, 0.048, 0x433d3d)
      r.taper(0, 0.582, 0, 0.114, 0.082, steel, m.chrome).rotateX(pi)
    }
    r.cyl(0, 0.643, 0, 0.181, 0.109, steel, m.chrome)
    r.cyl(0, 0.698, 0, 0.18, 0.016, 0x531018)
    r.cyl(0, 0.718, 0, 0.182, 0.035, red, m.vinyl)
    r.ball(0, 0.732, 0, 0.181, 0.033, 0.181, red, m.vinyl)
    r.block(0, 0, guest ? 0.405 : 0.351, guest ? 0.434 : 0.347)
    if (guest) r.guest(0, -0.036, -0.043, 0.737)
  })
}
function setting(r: Room, x: number, z: number, angle: number, food = false) {
  r.frame(x, z, angle, () => {
    const h = 1.032
    r.shadow(0, 0, 0.433, 0.287, h + 0.002)
    if (food) {
      r.cyl(0.032, h + 0.029, 0.008, 0.116, 0.041, red, f.polish).scale.z = 0.084
      r.cyl(0.032, h + 0.053, 0.008, 0.11, 0.006, white).scale.z = 0.08
      r.ring(0.042, h + 0.077, 0.007, 0.052, 0xb36625, f.polish).rotateX(-pi / 2)
      r.ring(0.042, h + 0.081, 0.007, 0.046, 0x71371a, f.polish).rotateX(-pi / 2)
      r.cyl(-0.134, h + 0.055, 0.074, 0.044, 0.112, red, f.polish)
      r.cyl(-0.134, h + 0.111, 0.074, 0.043, 0.007, white, f.polish)
      r.cyl(-0.134, h + 0.115, 0.074, 0.039, 0.004, 0x30130b)
      r.ring(-0.178, h + 0.059, 0.077, 0.029, red, f.polish)
      r.panel(label('Buckeye', '#ba1a29', '#fff2e5', 72, 36), -0.134, h + 0.062, 0.118, 0.062, 0.035)
    } else {
      r.box(0, h + 0.075, 0, 0.132, 0.15, 0.101, dark, f.polish)
      r.box(0, h + 0.076, 0.055, 0.094, 0.119, 0.009, white)
      r.box(0, h + 0.125, 0.065, 0.101, 0.018, 0.007, steel, m.chrome)
      r.cyl(-0.12, h + 0.066, 0.016, 0.026, 0.121, white, f.polish)
      r.ball(-0.12, h + 0.128, 0.016, 0.029, 0.018, 0.029, steel, m.chrome)
      r.cyl(0.113, h + 0.083, -0.014, 0.036, 0.152, red, f.polish)
      r.taper(0.113, h + 0.171, -0.014, 0.036, 0.032, red, f.polish)
      r.taper(0.113, h + 0.196, -0.014, 0.011, 0.041, red)
      r.cyl(0.113, h + 0.176, -0.014, 0.031, 0.013, 0xa7101f)
    }
  })
}

function counters(r: Room) {
  // Classic U with a short arm facing the case and a longer return towards
  // the gallery. Keep the staff-side opening against the beverage tower.
  const laminate = (x: number, z: number, w: number, d: number) => {
    r.box(x, 0.987, z, w, 0.068, d, 0xb57e45, f.timber)
    r.box(x, 1.026, z, w, 0.012, d, 0xf7ebd2, f.polish)
  }
  laminate(0.415, 0.704, 0.45, 0.762)
  laminate(1.533, 0.856, 1.793, 0.46)
  laminate(2.641, -0.118, 0.429, 2.409)
  for (const [x, z, w, d] of [
    [0.404, 0.584, 0.151, 0.498],
    [1.543, 0.837, 2.113, 0.15],
    [2.642, -0.118, 0.147, 2.022],
  ]) {
    r.box(x, 0.477, z, w, 0.928, d, 0xe1d9ce, m.panel)
    r.box(x, 0.109, z, w + 0.019, 0.191, d + 0.019, 0x64625a)
    r.box(x, 0.798, z, w + 0.034, 0.016, d + 0.037, steel, m.chrome)
  }
  r.block(1.527, -0.163, 2.657, 2.501)
  r.block(3.508, -1.187, 1.237, 0.345, false)
  for (let i = 0; i < 4; i++) {
    const x = 0.464 + i * 0.591
    stool(r, x, 1.415, pi, i === 1)
  }
  stool(r, 2.754, 1.213, -2.52)
  for (let i = 0; i < 3; i++) stool(r, 3.126, 0.734 - i * 0.671, -pi / 2, i === 1)
  for (const x of [0.818, 1.877, 2.541]) {
    for (const d of pair) r.cyl(x + d * 0.123, 1.074, 0.648, 0.007, 0.116, steel, m.chrome)
    for (const y of [1.066, 1.103]) r.rod(x - 0.146, y, 0.648, x + 0.146, y, 0.648, 0.006, steel, m.chrome)
  }
  setting(r, 0.573, 0.738, 0)
  setting(r, 1.225, 0.893, 0, true)
  setting(r, 1.92, 0.791, 0)
  setting(r, 2.656, 0.134, pi / 2, true)
  setting(r, 2.599, -0.631, pi / 2)
  // Window ledge and the chrome-legged red swivel chairs.
  laminate(2.051, 4.009, 4.133, 0.445)
  r.box(2.054, 0.827, 4.071, 4.127, 0.274, 0.264, cream, m.panel)
  r.box(2.055, 0.937, 3.822, 4.129, 0.047, 0.062, 0xa66e37, f.timber)
  r.block(2.057, 4.035, 4.121, 0.498, false)
  for (let j = 0; j < 5; j++) {
    const x = 0.421 + j * 0.738
    stool(r, x, 3.423, j === 2 ? -0.123 : 0.067, j === 3, true)
  }
  setting(r, 0.818, 4.035, pi)
  setting(r, 2.141, 4.031, pi)
  setting(r, 2.64, 3.933, pi, true)
  setting(r, 3.438, 3.976, pi)
  r.mark(1.478, 1.921, 1.347, 'U counter')
  r.mark(2.132, 2.935, 1.552, 'Window seats')
  r.mark(3.496, 1.638, 0.727, 'Gallery wall')
  r.mark(3.666, 0.232, 1.217, 'Gallery wall')
}

function gallery(r: Room) {
  const tv = television(r)
  // The brick wall faces the entrance queue across the U.
  r.frame(4.137, 0, -pi / 2, () => {
    for (const [x, y, w, h, index] of [
      [-0.878, 2.19, 0.488, 0.777, 20],
      [-0.407, 2.112, 0.301, 0.631, 16],
      [0.102, 2.521, 0.253, 0.313, 7],
      [0.129, 2.114, 0.422, 0.211, 15],
      [0.542, 2.284, 0.301, 0.193, 17],
      [0.69, 1.635, 0.502, 0.766, 21],
      [0.001, 1.547, 0.681, 0.284, 19],
      [-0.863, 1.48, 0.456, 0.504, 23],
      [1.206, 1.945, 0.386, 0.281, 22],
      [1.303, 1.575, 0.315, 0.215, 12],
      [0.309, 1.827, 0.139, 0.136, 6],
      [-0.241, 1.838, 0.164, 0.137, 2],
    ])
      framed(r, x, y, 0.02, w, h, index)
    tv(1.141, 2.402, 0.115, 0.69)
    // Inner high pane at the front corner and Wi-Fi sticker.
    r.box(2.382, 1.852, 0.036, 1.433, 1.753, 0.093, 0xc63829)
    r.box(2.382, 1.829, 0.093, 1.173, 1.604, 0.058, 0xa59373, f.brass)
    r.box(2.382, 1.798, 0.131, 1.074, 1.426, 0.014, 0x85481a, m.displayWindow)
    r.box(2.382, 2.209, 0.144, 1.118, 0.067, 0.045, 0xc6b38d)
    r.box(2.382, 2.381, 0.148, 0.048, 0.326, 0.045, 0xc6b38d)
    r.panel(label('Wi-Fi', '#e9e4cd', '#29242b', 126, 52), 2.384, 1.571, 0.167, 0.21, 0.093)
    r.box(3.595, 1.919, 0.051, 0.994, 1.923, 0.166, 0xca3124)
    framed(r, 3.335, 1.844, 0.159, 0.24, 0.337, 5)
    for (const i of [0, 1]) {
      r.box(3.611, 1.419 + i * 0.182, 0.159, 0.63, 0.064, 0.023, 0x89683e, f.timber)
      for (let j = 0; j < 3; j++)
        r.cyl(3.39 + j * 0.197, 1.43 + i * 0.182, 0.193, 0.013, 0.065, steel, m.chrome).rotateX(0.68)
    }
  })
  r.frame(-0.338, 0, pi / 2, () => {
    tv(-1.462, 2.544, 0.096, 0.782)
    framed(r, -3.419, 2.501, 0.021, 0.281, 0.327, 1)
    framed(r, -3.021, 2.548, 0.021, 0.284, 0.369, 12)
    framed(r, -2.443, 2.546, 0.021, 0.481, 0.29, 8)
    framed(r, -2.037, 2.565, 0.021, 0.162, 0.265, 2)
    framed(r, -0.676, 2.533, 0.022, 0.347, 0.262, 6)
  })
}
export function diningRoom(r: Room) {
  counters(r)
  gallery(r)
}
