import { hotelLeveque, keep } from './hotels.ts'
import { lit, Masonry, rect, windows, type Wall } from './masonry.ts'

const terra = 0xe3d4b7, limestone = 0xf2e6cf, relief = 0xb7a990, bronze = 0x3f423e
const scarlet = lit(terra, 0xff305b, 0x842334)
const ivory = lit(limestone, 0xffdb9d, 0x866757)
const blue = lit(terra, 0x479aff, 0x344db3)

// Recessed vertical slots, spandrels and round-headed windows.
function slot(wall: Wall, offset: number, width: number, low: number, high: number, floors: number) {
  const spring = high - width / 2
  wall.panel(offset, width + 0.25, low - 0.12, spring, 0.055, relief)
  wall.disk(offset, spring, width / 2, 0.10, bronze, 14)
  wall.panel(offset, width, low, spring, 0.14,
    windows(bronze, 1, floors, 0.92, 0.72, 0x28354a, 0.8))
}

function wing(model: Masonry, x: number, z: number, w: number, d: number) {
  const walls = model.box(x, z, w, d, 0, 59.4, terra)
  for (const wall of walls) {
    const bays = wall.length > 24 ? 11 : 5
    const span = wall.length - 2.4
    if (wall === walls[3] && d > w) keep(model, wall)
    else if (wall === walls[2] && w > d) hotelLeveque(model, wall)
    else wall.panel(0, span, 0.5, 8.3, 0.065, windows(relief, bays, 2, 0.68, 0.74, 0x424454, 1.8))
    wall.relief(0, wall.length, 8.5, 9, 0.35, limestone)
    for (let i = 0; i < bays; i++) {
      const offset = (i - (bays - 1) / 2) * span / bays
      slot(wall, offset, 1.78, 10.2, 54.6, 14)
    }
    wall.panel(0, span, 55, 58, 0.08, windows(terra, bays, 1, 0.63, 0.65))
  }
  model.box(x, z, w + 0.52, d + 0.52, 59.4, 60.2, ivory, relief)
  model.box(x, z, w - 3.6, d - 3.6, 60.2, 73.4, terra).forEach((wall) => {
    const count = Math.floor(wall.length / 2.6)
    wall.panel(0, wall.length - 1, 60.5, 72.3, 0.08,
      windows(bronze, count, 4, 0.8, 0.64, 0x31465b))
    for (let i = 0; i <= count; i++) {
      const u = (i / count - 0.5) * (wall.length - 1)
      wall.relief(u, 0.65, 60.4, 73.5, 0.32, lit(terra, 0x7c5540, 0x1f1825))
    }
  })
  model.box(x, z, w - 3.1, d - 3.1, 73.4, 74, limestone, 0x76736b)
  model.box(x, z, w - 10, d - 10, 74, 76.4, bronze)
  for (let i = -1; i <= 1; i++) {
    const [cx, cz] = w > d ? [x + i * 4.6, z] : [x, z + i * 4.6]
    model.round(cx, cz, 1.8, 76.4, 77.1, relief)
    model.round(cx, cz, 1.45, 77.1, 77.2, bronze)
  }
}

export function leveque(model: Masonry) {
  // The flanking hotel wings follow Front and Broad. The tower stands at
  // their intersection, about 23 m southwest of the footprint center.
  wing(model, -3.98, -28.26, 15.54, 33.28)
  wing(model, 27.96, 1.84, 32.5, 18.35)
  const shaft = model.box(0, -0.34, 23.4, 22.62, 0, 89.4, terra)
  for (const wall of shaft) {
    wall.panel(0, 16, 0.4, 7.6, 0.08, windows(relief, 5, 2, 0.69, 0.77, 0x354861, 1.8))
    wall.lamp(0, 6.93, 1.94, 9.3, 0xffc379, 0.24)
    wall.relief(0, 7.8, 6.6, 7.3, 1.7, lit(bronze, 0xf2c172))
    wall.relief(0, wall.length, 9.1, 9.7, 0.6, limestone)
    for (const sign of [-1, 1]) {
      const u = sign * (wall.length / 2 - 2.1)
      slot(wall, u, 1.42, 10.3, 55.3, 14)
      slot(wall, u, 1.42, 60.3, 85.5, 8)
      wall.relief(u, 3.35, 56, 59.5, 0.26, relief)
      wall.relief(u, 3.6, 86.4, 88, 0.29, limestone)
    }
    for (let i = -2; i <= 2; i++) {
      const u = i * 2.52
      slot(wall, u, 1.48, 10.4, 54.7, 14)
      slot(wall, u, 1.48, 58.8, 89.3, 10)
      wall.panel(u, 1.5, 55.7, 57.8, 0.11, 0x414850)
    }
    for (let i = -2.5; i <= 2.5; i++)
      wall.relief(i * 2.52, 0.48, 9.9, 89.5, 0.34, limestone)
  }
  model.loft(rect(0, -0.34, 23.4, 22.62), rect(0, -0.34, 18.9, 18.9), 89.4, 92, relief)
  const shoulders = model.box(0, -0.34, 18.6, 18.6, 89.3, 128.8, terra, 0x5f817a)
  for (const wall of shoulders) {
    for (let i = -2; i <= 2; i++) {
      const u = i * 2.52
      slot(wall, u, 1.48, 91.1, 112.8, 7)
      slot(wall, u, 1.48, 115.2, 127.9 - Math.abs(i) ** 2 * 0.96, 4)
      wall.panel(u, 1.48, 113.3, 114.4, 0.12, bronze)
    }
    for (let i = -2.5; i <= 2.5; i++) wall.relief(i * 2.52, 0.46, 91.3, 124.4, 0.35, limestone)
    wall.pediment(0, 18.6, 128.7, 132.8, 0.03, ivory)
    wall.cornice(0, 18.8, 128.6, 4.2, 0.25, bronze)
    wall.relief(0, 3.5, 128.1, 129, 0.41, relief)
  }
  for (const x of [-8.4, 8.4]) for (const z of [-8.74, 8.06]) {
    model.prism(rect(x, z, 3.65, 3.65, 0.7), 89.4, 114.1, terra)
    model.prism(rect(x, z, 3.94, 3.94, 0.82), 114.1, 115.1, ivory)
    model.prism(rect(x, z, 3.55, 3.55, 0.7), 115.1, 125, scarlet)
    model.halos.add(x*1.18, 118.6, z*1.18, 13.4, 0xff2659, 0.28)
    model.round(x, z, 2.18, 125, 126.2, ivory, 8, 1.74)
    model.round(x, z, 1.5, 126.2, 127.2, bronze, 8)
  }
  // Four pinnacles frame the octagonal observation gallery.
  model.box(0, 0, 15.5, 15.5, 128.8, 141.2, ivory).forEach(wall => {
    slot(wall, 0, 1.75, 133, 139.6, 2)
    for (const u of [-2.3, 2.3]) slot(wall, u, 1.75, 133.1, 136.3, 1)
    wall.relief(0, 8, 132.5, 132.9, 0.64, bronze)
    wall.cornice(0, 7.9, 139.8, 1.04, 0.2, relief)
  })
  for (const x of [-7.4, 7.4]) for (const z of [-7.4, 7.4]) {
    model.round(x, z, 2.06, 128.8, 140.7, ivory, 8, 1.67)
    model.round(x, z, 1.99, 140.7, 141.9, lit(terra, 0xffba65), 8, 1.41)
    model.round(x, z, 1.67, 143.88, 144.36, bronze, 8, 1.39)
    model.round(x, z, 1.32, 141.9, 145.8, ivory, 8)
    model.halos.add(x*1.13, 143.4, z*1.13, 14.8, 0xffad60, 0.18)
    model.round(x, z, 1.43, 145.8, 147.1, lit(terra, 0xffc87c), 8, 0.3)
  }
  model.round(0, 0, 7.67, 141.2, 155.4, blue, 8).forEach(wall => {
    wall.lamp(0, 147.23, 0.65, 18.8, 0x367eff, 0.14)
    for (const u of [-1.54, 0, 1.54]) slot(wall, u, 0.79, 144.1, 152.3, 3)
    for (let i = -1; i <= 1; i++) {
      wall.brace(i*1.95-0.92,155.3,i*1.95,154.33,0.13,0.22,bronze)
      wall.brace(i*1.95+0.92,155.3,i*1.95,154.33,0.13,0.22,bronze)
    }
    wall.relief(0, wall.length, 153.6, 154.2, 0.22, lit(terra, 0x88c8ff))
  })
  model.round(0, 0, 7.78, 155.4, 157, blue, 8, 6.87)
  model.round(0, 0, 6.88, 157, 159.1, ivory, 8, 6.14)
  model.round(0, 0, 6.18, 159.1, 160.2, lit(terra, 0xffbc6d), 8)
  model.round(0, 0, 5.34, 160.2, 164, scarlet, 8, 4.11)
  model.round(0, 0, 4.1, 164, 167.5, ivory, 8).forEach(wall => {
    wall.lamp(0, 166.83, 0.98, 13.4, 0xff9358, 0.14)
    wall.brace(-1.63,166.8,0,165.1,0.21,0.17,bronze)
    wall.brace(1.63,166.8,0,165.1,0.21,0.17,bronze)
    wall.disk(0,166.5,0.48,0.14,lit(0xd7a657,0xffd787),12)
  })
  model.round(0, 0, 4.3, 167.5, 169.3, lit(terra, 0xffc578), 8, 3.71)
  for (const [x, h] of [[-1.6, 188], [1.4, 183], [0.3, 177]]) {
    model.round(x, 0, 0.24, 169.3, h, bronze, 6, 0.1)
    model.halos.add(x, h + 0.59, 0, 4.91, 0xff2b1a, 0.52)
    model.round(x, 0, 0.42, h, h + 0.66, lit(0xb13935, 0xff2026), 8)
    if (h === 188) for (let i = 0; i < 7; i++) model.round(x, 0, 0.57, 170 + i * 2, 170.7 + i * 2, relief, 8)
  }
}
