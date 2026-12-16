import { type Room, pi } from '../shop/room'
import { finish as f } from '../shop/light'
import { black, dark, cream, label, red, steel, surface as m, white } from './palette'

// A short parallax view through the two storefronts, in the shop's local axes.
// North High and E 18th, curb lines and tree positions follow nearby OSM features.
function maple(r: Room, x: number, z: number, h: number) {
  const bark = 0x66503c
  r.shadow(x, z, h * 1.31, h * 0.951, 0.009)
  r.cyl(x, h * 0.282, z, h * 0.021, h * 0.59, bark, f.timber)
  for (let j = 0; j < 8; j++) {
    const angle = j * 2.399,
      scale = h * (0.137 + r.t.random() * 0.127)
    const u = x + Math.cos(angle) * scale,
      v = z + Math.sin(angle) * scale
    const y = h * (0.49 + r.t.random() * 0.302)
    r.rod(x, h * 0.333, z, u, y, v, 0.086, bark, f.timber)
    for (let k = 0; k < 3; k++) {
      const a = k * 2.3 + j
      const s = h * (0.081 + r.t.random() * 0.079)
      const value = r.t.pick([0x658331, 0x3d6e3c, 0x7d9d44, 0x416d29, 0x497e37, 0x719936])
      r.ball(u + s * Math.cos(a) * 0.83, y + s * 0.49, v + s * Math.sin(a) * 0.84, s * 1.22, s, s * 1.29, value, f.knit)
    }
  }
}
function distantHall(r: Room, x: number, z: number, greenRoof: boolean) {
  const wall = greenRoof ? 0x9e513c : 0x984d39
  r.frame(x, z, pi, () => {
    r.box(0, 6, 0, 42, 12, 7.4, wall, f.brick)
    r.box(0, 0.78, 3.801, 42, 1.56, 0.26, 0xb6977d)
    r.box(0, 11.59, 3.87, 42.77, 0.64, 0.59, 0xe3c593)
    r.box(0, 6.15, 3.83, 41.93, 0.269, 0.29, 0xd1b39a)
    if (greenRoof)
      for (const d of [-1, 1]) r.box(0, 12.72, d * 2.091, 42.4, 0.33, 4.661, 0x458c7a, f.brass).rotateX(0.353 * d)
    for (let i = 0; i < 14; i++)
      for (let j = 0; j < 2; j++) {
        const u = -19.45 + i * 3,
          y = 3.721 + j * 4.921
        const glass = j || greenRoof ? 2.077 : 2.873
        r.box(u, y, 3.841, glass, 3.816, 0.31, 0xc2b8aa)
        r.box(u, y, 4.013, glass - 0.18, 3.508, 0.071, j ? 0x607682 : 0x385567, f.glass)
        r.box(u, y, 4.066, 0.074, 3.507, 0.067, steel)
        r.box(u, y + 0.28, 4.066, glass - 0.19, 0.098, 0.067, steel)
      }
  })
}

function oppositeCorner(r: Room) {
  r.frame(-19.923, -3.92, pi / 2 - 0.176, () => {
    r.box(0, 8, 0, 34, 16, 3.68, 0x8f7666, f.brick)
    r.box(0, 2.03, 1.905, 34, 4.06, 0.46, 0x695c50)
    for (let j = 0; j < 11; j++) {
      const x = -15.37 + 3.062 * j
      r.box(x, 1.998, 2.164, 2.84, 3.46, 0.144, 0x2a4454, f.glass)
      r.box(x, 1.998, 2.243, 0.081, 3.5, 0.069, 0x9d9c93)
      r.box(x, 2.77, 2.231, 2.827, 0.066, 0.046, 0xb8c5c3)
      for (let i = 0; i < 4; i++) {
        const y = 5.591 + i * 2.98
        r.box(x, y, 1.926, 2.936, 2.745, 0.149, j % 3 === 0 ? 0xa69989 : 0xbbb9ae)
        r.box(x, y, 2.032, 2.657, 2.481, 0.178, 0x6d8393, f.glass)
        r.box(x, y, 2.139, 0.081, 2.533, 0.033, cream)
        r.box(x, y + 0.28, 2.139, 2.712, 0.068, 0.033, cream)
      }
    }
    r.box(0, 4.082, 2.074, 34, 0.275, 0.648, 0xd8c5ae)
  })
}
function campus(r: Room) {
  r.box(0, -0.163, 42, 139, 0.204, 43, 0x77974b)
  r.box(0, -0.077, 22.644, 138, 0.133, 4.083, 0xbfb8a8, m.outside)
  r.box(-0.72, -0.048, 41.6, 3.28, 0.082, 37.12, 0xc2b7a4, m.outside)
  r.box(-10.826, -0.037, 37, 2.511, 0.06, 37.33, 0xbbb4a7, m.outside).rotateY(-0.611)
  r.box(0, -0.134, 12.969, 143, 0.128, 15.14, 0x626064)
  for (let i = 0; i < 2; i++) r.box(0, -0.064, 12.81 + i * 0.282, 128, 0.011, 0.124, 0xecc244)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 13; j++) r.box(-36 + j * 6, -0.068, 7.29 + i * 3.795, 3.27, 0.011, 0.092, 0xf7eee0)
  for (let i = 0; i < 13; i++) r.box(-0.951, -0.059, 7.83 + i * 1.031, 3.658, 0.017, 0.467, 0xebe8d7)
  r.box(-0.895, -0.038, 20.932, 2.728, 0.041, 0.814, 0xce4930)
  for (let i = 0; i < 5; i++) r.box(-0.911, -0.012, 20.667 + i * 0.151, 2.632, 0.009, 0.023, 0x963824)
  r.box(-2.834, 1.19, 21.413, 0.058, 2.57, 0.061, steel, f.brass)
  r.box(-2.834, 2.521, 21.413, 0.683, 0.683, 0.063, 0xffb900).rotateZ(pi / 4)
  r.cyl(-2.839, 2.685, 21.374, 0.05, 0.068, dark).rotateX(pi / 2)
  for (const d of [-1, 1]) r.rod(-2.834, 2.524, 21.37, -2.823 + d * 0.14, 2.27, 21.37, 0.023, black)
  r.box(-2.839, 2.553, 21.37, 0.081, 0.176, 0.023, black)
  r.box(-5.308, 3.353, 21.606, 0.106, 6.78, 0.113, 0x192320)
  r.box(-5.326, 5.448, 21.606, 1.525, 0.066, 0.067, black)
  r.box(-5.761, 4.538, 21.599, 0.653, 1.762, 0.054, white)
  r.box(-5.761, 4.119, 21.566, 0.657, 0.076, 0.018, red)
  r.panel(label('OHIO', '#f1f3eb', '#b52c2b', 114, 65), -5.759, 4.716, 21.556, 0.612, 0.294, pi)
  r.ball(-5.328, 6.93, 21.606, 0.225, 0.335, 0.225, cream, f.glow)
  for (let i = -2; i < 4; i++) {
    const x = i * 14.51 + 2.105
    r.cyl(x, 2.851, 21.532, 0.064, 5.823, black)
    r.cyl(x, 0.413, 21.532, 0.162, 0.903, dark)
    r.taper(x, 5.76, 21.532, 0.178, 0.207, black)
    r.ball(x, 6.006, 21.532, 0.208, 0.284, 0.208, 0xffe2b3, f.glow)
    r.halo(x, 6.009, 21.401, 1.964, 1.964, 0xffdb8a, pi)
  }
  for (const [x, z, h] of [
    [-21, 23, 11],
    [-11, 23, 9.1],
    [-2, 23.12, 8.4],
    [6, 23, 9.5],
    [14, 23, 7.76],
    [-14, 42, 9.9],
    [6, 31, 9],
    [3, 50, 9.6],
    [-33, 27, 10],
    [-19, 33, 11],
    [-8, 43, 12],
    [19, 39, 9],
    [-1.89, 36.92, 9],
  ])
    maple(r, x, z, h)
  distantHall(r, 20, 59, false)
  distantHall(r, -26, 59, true)
  r.box(-15.77, 12.134, 53.821, 4.92, 23.91, 4.743, 0x8f4636, f.brick)
  r.box(-15.77, 22.073, 53.823, 5.444, 0.346, 5.063, 0xead7ac)
  r.cyl(-15.77, 20.012, 51.398, 1.086, 0.169, 0xede5b8).rotateX(pi / 2)
  r.rod(-15.77, 20.012, 51.264, -15.868, 20.825, 51.264, 0.058, dark)
  r.rod(-15.77, 20.012, 51.264, -16.233, 19.812, 51.264, 0.076, dark)
  r.taper(-15.77, 24.991, 53.823, 3.63, 3.971, 0x41735d).scale.set(3.139, 4.101, 3.139)
}

export function street(r: Room) {
  r.box(13, -0.106, 5.493, 43, 0.174, 4.077, 0xc7bdaf, m.outside)
  r.box(-2.683, -0.116, -1.972, 11.36, 0.189, 15.267, 0xc8b9a6, m.outside)
  r.box(-13.119, -0.15, -4.864, 10.021, 0.126, 24.821, 0x636164)
  r.box(-13.463, -0.082, -5.122, 0.129, 0.019, 21.532, 0xe4bf49)
  r.box(-7.886, -0.071, -0.548, 0.244, 0.167, 10.706, 0xb6aca7)
  r.box(-7.184, 0.261, -2.662, 1.036, 0.536, 3.33, 0xb2a492)
  r.box(-7.184, 0.534, -2.662, 1.165, 0.102, 3.573, 0xc4bfae)
  maple(r, -7.074, -2.418, 8.71)
  r.cyl(-5.494, 1.644, 6.073, 0.043, 3.316, steel)
  r.box(-5.494, 2.576, 6.082, 0.546, 0.611, 0.037, 0xe6e3dc).rotateY(0.13)
  r.box(-5.494, 2.057, 6.075, 0.639, 0.192, 0.037, 0xa8a4a0).rotateY(0.13)
  for (let i = 0; i < 4; i++) {
    const z = -1.146 + i * 0.986
    r.box(-4.902, 0.445, z, 0.471, 0.046, 0.521, 0x806858)
    r.box(-4.699, 0.722, z, 0.053, 0.51, 0.468, 0x6e6256)
    for (const d of [-1, 1])
      for (const side of [-1, 1]) r.cyl(-4.911 + 0.201 * d, 0.221, z + 0.222 * side, 0.017, 0.438, steel)
  }
  oppositeCorner(r)
  campus(r)
}
