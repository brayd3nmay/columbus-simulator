import { lit, Masonry, rect, windows, type Point } from './masonry.ts'
import { plant } from './towers.ts'

const roof = 0x727579, dark = 0x313641, bronze = 0x514744
const amber = lit(0xe7c28c, 0xffbe68), cool = lit(0xdaebec, 0x88d5ff)

export function williamGreen(m: Masonry) {
  const brick = 0xac8775, stone = 0xc8a995, glass = 0x24364a
  // Spring Street terraces and the projecting five-bay main entrance.
  for (const sign of [-1, 1]) {
    for (const [w, d, h] of [[35, 38.5, 12.6], [29.8, 32.68, 15.52], [24.1, 25.2, 18.2]]) {
      const width = w + (sign > 0 ? 24 : 0)
      const x = sign * (14.8 + width / 2)
      m.box(x, 0.72, width, d, 0, h, windows(brick, 13, Math.round(h / 4.3), 0.96, 0.56, glass), roof)
    }
  }
  const entrance = m.box(0, 19.5, 30.07, 6.29, 0, 15.6, brick)[2]
  for (let i = -2; i <= 2; i++) {
    const u = i * 5.86
    entrance.panel(u, 4.33, 0.19, 5.31, 0.08, windows(dark, 3, 2, 0.95, 0.95, glass, 1.6))
    if (i === 0) entrance.panel(0, 4.36, 5, 10.34, 0.09, glass)
    entrance.disk(u, 10.2, 2.26, 0.11, dark)
    entrance.disk(u, 10.2, 1.99, 0.14, 0x324658)
    entrance.panel(u, 0.13, 8.23, 12.21, 0.21, stone)
    entrance.panel(u, 3.96, 10.14, 10.27, 0.21, stone)
    entrance.relief(u - 2.93, 0.48, 0.1, 15.31, 0.24, lit(brick, 0x957352, 0x2a2021))
  }
  const central = m.box(0, 0, 30.15, 39.9, 0, 132.4, brick, roof)
  for (const i of [0, 2]) {
    const wall = central[i]
    for (const [a, b, levels] of [[15.44, 54.6, 9], [63.46, 128.83, 15]]) {
      wall.panel(0, 29.35, a, b, 0.08, windows(brick, 15, levels, 0.88, 0.58, glass, 0.85))
    }
    wall.panel(0, 29.55, 55.3, 62.01, 0.14, windows(brick, 15, 1, 0.18, 0.9, glass, 0.34))
    for (let j = -2.5; j <= 2.5; j++) wall.relief(j * 5.77, 0.84, 15.55, 132.2, 0.48, stone)
    wall.relief(0, 29.9, 130.86, 131.3, 0.57, amber)
  }
  for (const sign of [-1, 1]) {
    for (const [x, w, d, h, levels] of [[19.27, 8.52, 35.64, 122.53, 24], [24.59, 3.22, 26.47, 111.63, 22]]) {
      const side = m.box(sign * x, 0, w, d, 12.61, h, brick, roof)
      for (const wall of side) {
        const bays = Math.max(1, Math.round(wall.length / 2.14))
        wall.panel(0, wall.length - 0.53, 15.49, h - 0.64, 0.081,
          windows(brick, bays, levels, 0.927, 0.62, glass, 0.89))
        wall.relief(0, wall.length, h - 1.05, h - 0.69, 0.17, amber)
      }
    }
  }
  m.box(0, 0, 26.96, 33, 132.4, 136.76, windows(stone, 12, 1, 0.91, 0.61, glass))
  m.box(0, 0, 25.51, 26.56, 136.76, 142.61, windows(stone, 15, 2, 0.94, 0.55, glass), roof)
  m.box(0, 0, 25.77, 26.86, 142.61, 143.01, amber)
  m.loft(rect(0, 0, 25.81, 26.97), rect(0, 0, 3.84, 3.84), 143, 155.09, lit(0x483637, 0x562a1b, 0x221421))
  m.box(0, 0, 3.86, 3.85, 155.09, 159.96, lit(bronze, 0xf39548))
  m.loft(rect(0, 0, 4.26, 4.26), rect(0, 0, 0.25, 0.25), 159.95, 161.62, bronze)
  m.round(0, 0, 0.16, 161.62, 177.27, dark, 7, 0.08)
  m.round(0, 0, 0.35, 177.27, 177.84, lit(0xab3232, 0xff351f), 8)
}

export function oneNationwide(m: Masonry) {
  const stone = 0xbab7b0
  const body = m.prism(rect(0, 0, 27.95, 79.17, 9.44), 0, 147.83, stone, roof)
  for (const i of [2, 6]) {
    const wall = body[i]
    wall.panel(0, 58.68, 3.7, 137.98, 0.12, windows(dark, 36, 37, 0.91, 0.72, 0x293540, 0.94))
    for (let j = 0; j <= 36; j++) {
      const x = (j / 36 - 0.5) * 58.68
      wall.relief(x, 0.56, 0, 138.42, 0.57, stone)
    }
    wall.relief(0, 58.98, 137.96, 138.43, 0.62, cool)
    wall.panel(0, 58.66, 138.4, 146.66, 0.12, windows(0x747474, 43, 1, 0.54, 0.99, 0x222d39, 0.03))
    wall.label('Nationwide', 142.35, 39, 8.8, 0.76)
    for (const sign of [-1, 1]) wall.relief(sign * 29.85, 1, 0, 147.72, 1.12, lit(stone, 0x547ffb, 0x243252))
  }
  for (const i of [0, 4]) body[i].panel(0, 1.19, 1.9, 144.48, 0.08, 0x807f7d)
  for (const i of [1, 3, 5, 7]) body[i].panel(0, 13.24, 0.28, 38, 0.08, lit(stone, 0x297ec8, 0x0d131e))
  plant(m, 0, 16, 147.83, 4)
  plant(m, 0, 6, 147.83, 4)
  m.round(0, -21.7, 0.17, 147.83, 161.65, dark, 8, 0.1)
  m.round(0, -21.7, 0.37, 161.65, 162.4, lit(0xaa372b, 0xff2920), 8)
}

export function nationwidePlaza(m: Masonry) {
  m.prism(rect(-36.12, -19.28, 22.34, 32.4, 5.5), 0, 9.45, windows(0xcecbc0, 5, 2, 0.81, 0.88))
  m.box(-54.51, 33.96, 46.33, 73.87, 0, 20.9, windows(0xc9c6bd, 21, 5, 0.84, 0.62), roof)
  m.box(-21.45, 51.12, 19.77, 39.26, 0, 20.85, windows(0xc9c6bd, 8, 5, 0.85, 0.61), roof)
  plant(m, -53.1, 40.4, 20.9, 4)
  plant(m, -55.3, 49.8, 20.9, 4)
}

export function threeNationwide(m: Masonry) {
  const brick = 0xb88779, trim = 0xe3cebf, glass = 0x303947
  m.box(-0.52, 9.25, 40.36, 78.33, 0, 24.83, windows(brick, 15, 6, 0.91, 0.51, glass), roof)
  m.box(26.32, -19.11, 17.57, 54.83, 0, 17.77, windows(trim, 10, 4, 0.87, 0.58, glass), roof)
  m.box(39.65, -37.22, 9.72, 18.6, 0, 13.21, windows(trim, 5, 3, 0.87, 0.58, glass), roof)
  m.box(29.74, 33.48, 30.74, 49.83, 0, 24.95, windows(brick, 10, 6, 0.92, 0.54, glass), roof)
  for (let i = 0; i < 4; i++) {
    const low = 18.8 + i * 9.8
    m.box(49.77 + 9.7 * i, (58.22 + low) / 2, 9.78, 58.22 - low, 0, 22.03 - 3.04 * i,
      windows(trim, 4, 5 - i, 0.89, 0.59, glass), roof)
  }
  for (const [w, d, top, stories, color] of [
    [40.6,31.69,116.81,20,brick], [31.3,49.28,107.99,18,brick], [19.38,59.46,119.78,20,trim],
  ]) {
    m.box(0, 0, w, d, 24.83, top, color, roof).forEach(wall => {
      const length = wall.length
      wall.panel(0, length - 1.57, 25.56, top - 6.6, 0.12,
        windows(color, Math.round(length / 1.99), stories, 0.963, 0.58, glass, 0.83))
      wall.relief(0, 0.89, 25.14, top - 5.6, 0.23, color)
      for (const y of [89, 94.2, 99, top - 6]) wall.panel(0, length, y, y + 0.59, 0.23, trim)
      wall.panel(0, length, top - 1, top - 0.5, 0.2, amber)
    })
  }
  m.loft(rect(0, 0, 19.38, 59.46), rect(0, 0, 19.38, 0.42), 119.77, 124.36, trim)
  for (const z of [-19.4, 19.4]) for (const x of [-17.33, 17.33]) {
    m.box(x, z, 6.1, 9.2, 92.42, 99.6, windows(trim, 4, 2, 0.95, 0.54, glass), roof)
  }
}

export function aep(m: Masonry) {
  const stone = 0xd4cdc1, silver = 0x89929d
  const plan: Point[] = [[-22.9,-22.4],[-14.8,-30.7],[0.6,-30.8],[22.9,-8.4],[22.9,8.9],[0.5,30.8],[-15.1,30.7],[-22.9,22.7]]
  const walls = m.prism(plan,0,139,stone,0xc1c2bc)
  const band=lit(0xa92329,0xe6302e)
  for (const [i,wall] of walls.entries()) {
    const width=wall.length
    const glazing = i===2 || i===4
    const groups = glazing?3:1
    if (i===7) {
      // The river-facing service core has no office windows. Narrow dark
      // joints flank the central recess under a projecting red badge.
      wall.panel(0,7.9,5.53,138.21,0.15,0xb6ada2)
      for (const side of [-1,1]) {
        wall.panel(11.72*side,0.81,4.43,134.83,0.19,0x283345)
        wall.relief(6.89*side,6.72,1.1,138.34,0.57,0xcfc5b7)
      }
      wall.relief(0,8.56,129.86,138.52,1.21,0x4a515b)
      wall.panel(0,8.19,130.31,138.48,1.24,band)
      wall.label('AEP',134.41,6.87,3.54,1.39)
    } else {
      for (let j=0; j<groups; j++) {
        const span=width/groups, u=(j-groups/2+0.5)*span
        const rows = glazing?28:30
        wall.panel(u,span-1.1,7.49,7.49+rows*4.24,0.14,
          windows(stone,Math.round(span/1.73),rows,0.976,0.448,0x26333e,0.84))
      }
      wall.panel(0,width-1.6,0.19,6.89,0.13,windows(silver,Math.round(width/1.68),2,0.96,0.93))
      wall.relief(0,width-1.61,6.76,7.11,0.29,0xafa395)
    }
    for (const side of [-1,1]) wall.relief(side*(width-0.61)*0.5,0.62,0,138.4,0.31,0xe1dcd1)
    wall.relief(0,width,137.98,139.05,0.39,band)
    if (glazing) {
      wall.panel(0,width-1.62,126.74,134.26,0.23,windows(dark,19,2,0.94,0.94,0x2f5366,0.63))
      wall.relief(0,width-1.58,126.12,126.81,1.44,cool)
      for(let j=-7;j<=7;j++) wall.relief(j*(width-1.78)/14,0.17,126.84,134.27,0.47,silver)
    }
    if (i===1 || i===3 || i===5) {
      wall.panel(0,6.77,134.42,138.02,0.47,band)
      wall.label('AEP',136.24,5.91,2.63,0.53)
    }
  }
  plant(m,-8,-8.55,139,3)
  plant(m,-8,-1.17,139,3)
  m.round(7.32,4.61,5.64,139,139.83,silver,8)
  m.round(7.32,4.61,5.56,139.83,140.77,0x506876,8,0.68)
  for (const s of [-1,1]) {
    const entry=walls[s<0?2:4]
    entry.relief(0,14.14,3.98,4.34,3.51,0xb6bdc0)
    entry.panel(0,8.19,0.08,3.87,0.24,windows(0x242c39,5,1,0.943,0.96,0x2e4351,1.1))
    entry.lamp(0,3.81,3.73,8.36,0xffcc8e,0.2)
  }
}

export function continentalPlaza(m: Masonry) {
  const white = 0xe2dfd6, glass = 0x38627f
  const walls = m.box(0, 0, 51.35, 34.79, 0, 133.5, white, roof)
  for (const [i, wall] of walls.entries()) {
    const n = i % 2 ? 4 : 6
    const width = (wall.length - 0.85) / n
    for (let j = 0; j < n; j++) {
      wall.panel((j - (n - 1) / 2) * width, width - 0.64, 3.8, 132.77, 0.09,
        windows(white, 5, 33, 0.94, 0.62, glass, 0.77))
    }
    for (let j = 0; j <= n; j++) wall.relief((j - n / 2) * width, 0.67, 0, 133.52, 0.31, 0xf1ece2)
    wall.panel(0, wall.length - 0.8, 0.11, 3.87, 0.11, windows(dark, n * 4, 1, 0.92, 0.96, glass))
    if (i === 2) {
      wall.relief(0, 33.84, 66.63, 77.68, 0.51, 0x8a8d91)
      wall.label('HEXION', 72, 19.8, 5.1, 0.68, '#e1e7f4')
    }
  }
  plant(m, 7, 3.52, 133.5)
  plant(m, -9, 2.92, 133.5)
}

export function courthouse(m: Masonry) {
  const bright = 0xd6cdbf, concrete = 0x93897d, glass = 0x303e55
  m.box(-1.28, 27.47, 58.73, 19.63, 0, 29.78, windows(concrete, 18, 6, 0.74, 0.85, glass), roof)
  const core = m.box(0, 0, 56.26, 30.61, 0, 126.6, concrete, roof)
  for (const [i, wall] of core.entries()) {
    const long = i % 2 === 0
    const width = long ? 39.71 : 16.39
    wall.panel(0, wall.length - 1.09, 1.05, 122.91, 0.12,
      windows(concrete, long ? 23 : 13, 26, 0.81, 0.91, glass, 0.85))
    wall.relief(0, width, 0, 124.34, 2.34, bright)
    wall.panel(0, width - 1.1, 1.07, 123.79, 2.44,
      windows(bright, long ? 15 : 5, 26, 0.77, 0.77, glass, 0.91))
    for (const sign of [-1,1]) {
      wall.relief(sign * (width / 2 + 0.53), 0.86, 0, 126.14, 0.39, lit(concrete, 0x695757, 0x1b1c22))
    }
    if (!long) {
      wall.pediment(0, 30.6, 126.58, 141.39, 0.05, lit(concrete, 0x9a7956, 0x3f403e))
      wall.cornice(0, 30.64, 126.6, 14.77, 0.23, amber)
      wall.disk(0, 129.14, 6.42, 0.28, dark)
      wall.panel(0, 12.8, 126.3, 129.3, 0.31, dark)
      for (let k = -2; k <= 2; k++) {
        wall.panel(k * 2.38, 0.43, 126.22, 135.91 - k * k * 0.48, 0.4, bright)
      }
      wall.panel(0, 12.83, 129, 129.37, 0.45, bright)
    }
  }
  m.loft(rect(0, 0, 56.26, 30.62), rect(0, 0, 56.26, 0.24), 126.6, 141.4, 0x746e68)
}
