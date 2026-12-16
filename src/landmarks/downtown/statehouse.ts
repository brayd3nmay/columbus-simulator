import { grounds } from './grounds.ts'
import { lit, Masonry, rect, windows, type Wall } from './masonry.ts'

const stone = 0xe8dfca, white = 0xf8efdf, copper = 0x7eaaa0, trim = 0xbbae96
const light = lit(white, 0xffce8e, 0x88674b)
const shadow = lit(stone, 0x7c5a3b, 0x3a2a22)

function sash(wall: Wall, u: number, low: number, high: number, width: number) {
  wall.panel(u, width + 0.28, low, high, 0.06, trim)
  wall.panel(u, width, low, high - 0.14, 0.12, windows(0x493f36, 2, 3, 0.86, 0.93, 0x263445, 0.42))
  wall.relief(u, width + 0.48, low - 0.13, low + 0.06, 0.3, white)
  wall.relief(u, width + 0.52, high, high + 0.21, 0.28, stone)
}

function doricColumn(model: Masonry, x: number, z: number, low: number, high: number, radius: number) {
  if (Math.abs(x) > 25) model.halos.add(x - 1.13, low + 0.43, z, 5.78, 0xffcd82, 0.14)
  model.round(x, z, radius, low, high - 0.62, light, 16, radius * 0.82)
  model.round(x, z, radius * 0.88, high - 0.63, high - 0.28, white, 16, radius * 1.17)
  model.box(x, z, radius * 2.48, radius * 2.48, high - 0.28, high, light)
}

function flag(model: Masonry, z: number) {
  model.round(-21, z, 0.085, 17, 33, 0x9c9d96, 8)
  model.round(-21, z, 0.18, 33, 33.34, 0xe8b256, 8)
  // Small folded flags on the portico, viewed from either direction.
  for (let i = 0; i < 3; i++) {
    const x = -21 + i * 1.28, a = i % 2 === 0 ? z : z + 0.29, b = i % 2 === 0 ? z + 0.29 : z
    for (let j = 0; j < 13; j++) {
      const y = 30.48 + j * 0.156
      const color = i === 0 && j >= 6 ? 0x17385e : j % 2 ? white : 0xb21e37
      model.side([x, a], [x + 1.28, b], y, y + 0.156, color)
      model.side([x + 1.28, b], [x, a], y, y + 0.156, color)
    }
  }
}

function paneledDoors(wall: Wall, u: number, y: number) {
  const brass = lit(0xe0ae58, 0xb77931)
  const pane = lit(0x384553, 0xaa662e, 0xf7d796)
  wall.relief(u, 2.67, y, y + 4.59, 0.33, trim)
  wall.relief(u, 2.92, y + 4.54, y + 4.77, 0.51, white)
  wall.relief(u, 2.24, y, y + 4.23, 0.41, 0x4c3325)
  for (const sign of [-1,1]) {
    const center = u + sign * 0.55
    wall.panel(center, 0.96, y + 0.14, y + 2.91, 0.45, 0x765036)
    wall.panel(center, 0.81, y + 1.17, y + 2.79, 0.47, pane)
    wall.panel(center, 0.81, y + 0.19, y + 0.91, 0.47, 0x55321c)
    wall.panel(center, 0.97, y + 3.09, y + 4.07, 0.47, pane)
    wall.relief(u + sign * 0.12, 0.06, y + 0.92, y + 1.37, 0.53, brass)
  }
  wall.lamp(u, y + 2.17, 0.73, 4.05, 0xffbd64, 0.15)
}

export function statehouse(model: Masonry) {
  model.box(0, 0, 57.55, 93.65, 0, 2.16, trim)
  model.box(0, 0, 57.2, 93.38, 2.16, 2.61, stone)
  // The west portico is recessed between the two chambers.
  for (const side of [-1, 1]) {
    const z = side * 32.58
    const wing = model.box(0, z, 56.9, 28, 2.61, 14.85, shadow)
    for (const wall of wing) {
      const n = wall.length > 40 ? 11 : 4
      for (let i = 0; i < n; i++) {
        const u = (i - (n - 1) / 2) * (n === 11 ? 4.6 : 4.78)
        if (Math.abs(u) < 0.01 && wall === wing[side > 0 ? 2 : 0]) paneledDoors(wall, u, 2.61)
        else sash(wall, u, 3.15, 6.56, 1.5)
        sash(wall, u, 10.24, 13.65, 1.5)
      }
      for (const u of [-1, 1]) wall.relief(u * (wall.length / 2 - 1.22), 1.7, 2.62, 14.84, 0.31, light)
      for (let i = 1; i < 12; i++) {
        const h = 2.72 + i * 0.98
        wall.panel(0, wall.length, h, h + 0.025, 0.04, trim)
      }
    }
    const end = wing[side > 0 ? 2 : 0]
    for (let j = 0; j < 6; j++) {
      const [x, tz] = end.at(4.6 * (j - 2.5), 1.55)
      doricColumn(model, x, tz, 2.61, 14.5, 0.76)
    }
    end.relief(0, 28, 14.25, 16.8, 2.68, light)
    end.pediment(0, 28, 16.8, 20.1, 2.62, shadow)
    end.cornice(0, 28.1, 16.8, 3.3, 2.72, white)
    model.box(0, side*47.89, 27.8, 2.66, 0, 2.61, trim, stone)
    for (const k of [-1,1]) {
      model.box(k*12.92, side*50.91, 1.98, 3.95, 0, 2.31, trim)
      model.box(k*12.92, side*50.91, 2.06, 4.01, 2.31, 2.46, stone)
    }
    for (let j = 0; j < 9; j++) {
      const tread = 2.8 + j * 0.42, [x, tz] = end.at(0, tread)
      model.box(x, tz, 23.92, 0.45, 0, 2.61 - j * 0.27, trim, stone)
    }
    model.loft(rect(0, z, 56.6, 27.75), rect(0, z, 34, 2.2), 16.99, 20.08, copper)
    for (let j = -1; j <= 1; j++) {
      const cx = 16.61 * j
      model.box(cx, z, 6.95, 5.2, 19.31, 20.62, copper)
      model.box(cx, z, 6.47, 4.78, 20.62, 20.83, 0x7b9294)
      for (let k = -2; k <= 2; k++) model.box(cx + 1.29 * k, z, 0.1, 4.82, 20.84, 20.92, 0x384747)
    }
    flag(model, side * 15.9)
  }
  const porch = model.box(0.65, 0, 46.55, 37.2, 2.61, 14.85, lit(0xbab09f, 0x6d452d, 0x302324))
  for (const i of [1, 3]) {
    const wall = porch[i]
    for (let j = 0; j < 8; j++) {
      const [x, z] = wall.at(4.52 * (j - 3.5), i === 3 ? 4.36 : 2.92)
      doricColumn(model, x, z, 2.61, 14.4, 0.97)
    }
    for (let j = -3; j <= 3; j++) {
      sash(wall, j * 4.52, 10.25, 13.57, 1.44)
      if (j === 0 || Math.abs(j) === 2) paneledDoors(wall, j * 4.52, 2.62)
      else sash(wall, j * 4.52, 3.15, 6.56, 1.51)
    }
  }
  for (let j = 0; j < 11; j++) {
    const x = -29 - j * 0.47, height = 2.61 - j * 0.231
    model.box(x, 0, 0.49, 37.38, 0, height, trim, stone)
    model.box(x - 0.22, 0, 0.12, 37.38, height - 0.056, height + 0.024, white)
  }
  for (const z of [-11.31,-2.28,2.28,11.31]) {
    for (const j of [0,5,10]) {
      const height = 2.61 - j * 0.231
      model.round(-29 - j * 0.47, z, 0.052, height, height + 0.97, 0x564435, 7)
    }
    for (const sign of [-1,1]) {
      const edge = z + 0.046 * sign
      const rail: [number,number,number][] = [[-33.87,1.21,edge],[-33.87,1.3,edge],[-28.9,3.61,edge],[-28.9,3.52,edge]]
      model.face(sign < 0 ? rail : rail.reverse(), 0x594123)
    }
    model.face([[-33.87,1.3,z-0.046],[-33.87,1.3,z+0.046],[-28.9,3.61,z+0.046],[-28.9,3.61,z-0.046]], 0xbb8a56)
  }
  const cornice = model.box(0, 0, 57.6, 93.56, 14.36, 16.54, light)
  for (const wall of cornice) {
    const n = Math.floor(wall.length / 1.25)
    for (let j = 0; j < n; j++) wall.relief((j - n/2 + 0.5) * wall.length / n, 0.4, 15.5, 16.33, 0.24, white)
  }
  model.box(0, 0, 58.12, 94, 14.28, 14.67, white)
  model.box(0, 0, 58.8, 94.5, 16.52, 16.98, white, copper)
  model.box(0, 0, 48.4, 23.86, 16.98, 19.33, shadow)
  model.loft(rect(0, 0, 49.05, 24.3), rect(0, 0, 49.05, 0.24), 19.31, 21.96, copper)
  for (const i of [1, 3]) {
    const wall = cornice[i]
    wall.pediment(0, 25.7, 16.98, 20.22, 0.14, shadow)
    wall.cornice(0, 25.9, 16.98, 3.29, 0.25, light)
  }
  // The Statehouse has a drum, a shallow copper roof and a raised central skylight.
  model.box(-0.54, -0.2, 23.8, 23.7, 19.2, 23.82, stone, copper)
  model.round(-0.54, -0.2, 12.26, 22.85, 24.38, light, 64)
  model.round(-0.54, -0.2, 11.93, 24.38, 35.41, light, 32).forEach(wall => {
    wall.lamp(0, 25.02, 0.35, 7.51, 0xffc875, 0.061)
    sash(wall, 0, 26.74, 30.66, 0.93)
    sash(wall, 0, 30.8, 34.31, 0.93)
    wall.relief(0, 1.45, 34.61, 35.06, 0.22, trim)
  })
  model.round(-0.54, -0.2, 12.02, 35.41, 36.32, light, 64, 12.69)
  model.round(-0.54, -0.2, 12.84, 36.32, 36.86, white, 64)
  model.round(-0.54, -0.2, 12.78, 36.86, 38.43, copper, 64, 4.96)
  model.round(-0.54, -0.2, 5.06, 38.43, 39.41, lit(0x93b3bd, 0xffdd91), 32)
  model.round(-0.54, -0.2, 5.35, 39.41, 40, 0x799696, 32, 1.2)

  // Glass atrium and Ohio Senate annex along Third Street.
  const connector = model.box(36.7, 0.27, 17.3, 37.5, 0, 15.88, windows(trim, 6, 3, 0.82, 0.79))
  for (const i of [0, 2]) for (let j = -2; j <= 2; j++) connector[i].relief(j * 3.92, 0.58, 0, 15.9, 0.27, light)
  for (let j = -8; j <= 8; j++) model.box(36.7, 0.27 + 2.13 * j, 17.4, 2.02, 15.88, 16.26, 0x84a4a3)
  const senate = model.box(59.62, 0, 28.6, 67.28, 0, 17.56, shadow)
  for (const wall of senate) {
    const bays = wall.length > 30 ? 13 : 5
    for (let j = 0; j < bays; j++) {
      const u = (j - (bays - 1) / 2) * 4.74
      if (wall === senate[1] && j === 6) paneledDoors(wall, u, 0.13)
      else sash(wall, u, 1.3, 4.81, 1.61)
      sash(wall, u, 7.16, 10.9, 1.61)
      sash(wall, u, 12.7, 16.45, 1.61)
    }
    wall.relief(0, wall.length, 5.65, 6.12, 0.39, white)
  }
  model.box(59.62, 0, 29.5, 68.2, 17.55, 18.25, light)
  model.loft(rect(59.62, 0, 29.55, 68.24), rect(59.62, 0, 8.4, 49), 18.25, 20.32, copper)
  model.box(51.92, 0, 13.2, 37.67, 18, 21.1, copper)
  grounds(model)
}
