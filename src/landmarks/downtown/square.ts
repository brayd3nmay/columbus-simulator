import { bankDoors, butcherAndRose, lexisOnThird, market65 } from './shops.ts'
import { latitude } from './hotels.ts'
import { lit, Masonry, rect, windows, type Finish, type Point, type Wall } from './masonry.ts'
import { plant } from './towers.ts'

const roof = 0x878681, dark = 0x232d36, bronze = 0x594938, granite = 0xc9b395
const ivory = 0xebe7dc, glass = 0x345472
const warm = lit(0xe3cab2, 0xffc270), red = lit(0xbe3241, 0xff2937)
const wash = lit(0xded3b8, 0xdb955e, 0x584432)

function revolvingDoors(wall: Wall, width: number, depth = 0) {
  wall.panel(0, width, 0.1, 4.15, depth + 0.09, windows(bronze, Math.round(width / 1.6), 2, 0.91, 0.96, glass, 1.59))
  wall.relief(0, width + 1, 4.1, 4.39, depth + 1.9, warm)
  wall.lamp(0, 4.02, depth + 2.23, 9.32, 0xffb368, 0.22)
}

export function keyBank(m: Masonry) {
  const walls = m.box(9.61, 0, 18.81, 57.73, 0, 83.09, dark, roof)
  for (const [i, wall] of walls.entries()) {
    const count = Math.round(wall.length / 1.54)
    wall.panel(0, wall.length - 0.31, 0.83, 78.42, 0.09, windows(0x273141, count, 20, 0.94, 0.57, 0x263847, 0.78))
    for (let j = 0; j <= count; j++) wall.relief((j / count - 0.5) * (wall.length - 0.19),
      0.16, 0, 78.41, 0.17, 0xabb3b1)
    wall.relief(0, wall.length, 78.56, 78.84, 0.32, red)
    wall.relief(0, wall.length, 82.84, 83.15, 0.32, red)
    wall.label('KeyBank', 80.71, 14.34, 3.86, 0.43, '#ffdfab')
    wall.lamp(0, 81, 0.52, 13.5, 0xff3b26, 0.23)
    if (i === 2) revolvingDoors(wall, 10.6, 0.18)
  }
  m.box(-9.37, -19.36, 19.32, 19.13, 0, 15.49, windows(dark, 9, 4, 0.94, 0.72, glass), roof)
  plant(m, 9.61, -7, 83.09)
  plant(m, 9.61, 6, 83.09)
}

export function chase(m: Masonry) {
  const main = m.box(0, 4.22, 34.72, 34.68, 0, 99.82, dark, roof)
  for (const wall of main) {
    wall.panel(0, 34.22, 5.03, 94.27, 0.09, windows(0x172732, 20, 23, 0.912, 0.69, 0x32648a, 0.92))
    wall.panel(0, 34, 94.52, 99.67, 0.09, windows(dark, 20, 1, 0.91, 0.96, 0x1e3042, 0.18))
    for (let j = -2.5; j <= 2.5; j++) wall.relief(j * 6.76, 0.47, 0, 100.04, 0.39, 0xadb5ba)
    wall.relief(0, 34.78, 99.31, 99.59, 0.42, lit(0x697a91, 0x4c8dfd))
  }
  revolvingDoors(main[2], 20.67, 0.46)
  main[2].label('CHASE', 6.62, 8.42, 2.05, 0.44)
  const lower=m.box(0,-11,49.37,21.2,0,5.42,windows(dark,18,1,0.88,0.86),roof)
  lexisOnThird(m,lower[3])
  const core = m.box(0, -2.27, 15.34, 33.94, 0, 108.5, 0xc1b8aa, roof)
  core[0].label('CHASE', 103.41, 11.1, 3.3, 0.28, '#5fafff')
  for (const i of [1,3]) core[i].panel(0, 33.2, 102.01, 106.6, 0.12, windows(dark, 24, 1, 0.39, 0.85, 0x263142, 0.05))
  plant(m, 0, -6.91, 108.5, 2)
}

export function renaissance(m: Masonry) {
  const hotel = m.box(0, -20.22, 58.23, 21.1, 0, 76.22, 0xaaa296, roof)
  for (const i of [0,2]) {
    const wall = hotel[i]
    wall.panel(0, wall.length - 0.21, 2.22, 75.95, 0.12, windows(0x243342, 36, 21, 0.94, 0.82, 0x2e4056, 0.97))
    for (let j = -18; j <= 18; j++) wall.relief(1.608 * j, 0.13, 1, 75.92, 0.26, 0xb9bec1)
    wall.relief(0, 43.81, 70.19, 75.75, 0.39, dark)
    wall.label('RENAISSANCE', 72.94, 40.45, 5.51, 0.59, '#ffe9b9', 'Georgia, serif')
    wall.lamp(0,72.4,0.67,22.87,0xffc572,0.15)
  }
  const base = m.box(0, 10.59, 58.8, 40.69, 0, 18.25, windows(0x88796b, 18, 4, 0.76, 0.54, glass), roof)
  revolvingDoors(base[1], 16.4)
  latitude(m, base[3])
  m.box(-12,9.85,23.13,13.68,18.26,18.64,ivory)
  m.box(-12,9.85,21.87,12.34,18.64,18.75,0x4696a9)
  plant(m, 12, 12.16, 18.25)
  plant(m, 8.53, -20.12, 76.22, 5)
  plant(m, -14.66, -20.12, 76.22, 3)
}

export function capitolSquare(m: Masonry) {
  // Four folded setbacks facing the plaza shared with the Sheraton.
  const steps: Array<[number, number, Point[]]> = [
    [106.68,26,[[-23.8,-39.2],[-9.3,-39.2],[-5.5,-32.9],[-5.5,19.6],[-9,26.5],[-23.8,26.5]]],
    [99.6,24,[[-5.5,-32.9],[1.15,-25.7],[1.15,12.9],[-5.5,19.6]]],
    [92.3,22,[[1.15,-25.7],[7.23,-19.9],[7.23,6.8],[1.15,12.9]]],
    [85,20,[[7.23,-19.9],[13.55,-13.7],[13.55,0.37],[7.23,6.8]]],
  ]
  for (const [h,n,plan] of steps) {
    const tier = m.prism(plan, 0, h, granite, roof)
    if (n===20) market65(m,tier[0])
    for (const wall of tier) {
      const width = wall.length
      wall.panel(0, width, 4.86, 4.86 + 3.78 * n, 0.11, windows(granite, Math.max(1, Math.round(width / 1.75)), n, 0.967, 0.51, 0x24303d, 0.97))
      wall.panel(0, width, 0.23, 4.41, 0.09, windows(dark, Math.max(1, Math.round(width / 1.9)), 1, 0.92, 0.97, glass))
      wall.relief(0, width, h - 0.51, h - 0.21, 0.23, lit(0xe9d5ae, 0xfca552))
      if (width < 14) wall.lamp(0,h - 0.41,0.29,7,0xffb565,0.11)
    }
  }
  m.box(6.56, 19.44, 25.1, 22.47, 0, 7.83, windows(granite, 7, 2, 0.77, 0.63), roof)
  m.box(-12.91, 32.74, 21.8, 12.91, 0, 8.02, windows(granite, 9, 2, 0.76, 0.66), roof)
  m.box(16.03, -0.59, 9.38, 18.47, 0, 7.97, windows(0x544739, 5, 2, 0.91, 0.81), roof)
  plant(m,-15.37,-11.3,106.68,2)
  plant(m,-15.37,-2.22,106.68,2)
}

export function sheraton(m: Masonry) {
  const sections: Array<[number, number, Point[]]> = [
    [75.36,20,[[-14.81,-26.76],[-14.54,-33.53],[-6.9,-41],[19.67,-41.04],[19.61,-2.41],[9.63,-2.41]]],
    [68.1,18,[[-6.9,-41],[1.25,-49.84],[19.78,-49.84],[19.67,-41.04]]],
    [60.64,16,[[1.25,-49.84],[9.73,-58.5],[19.76,-58.5],[19.78,-49.84]]],
  ]
  for (const [h, floors, plan] of sections) {
    const walls = m.prism(plan,0,h,0xbda991,roof)
    for (const wall of walls) {
      const width = wall.length
      if (width < 10.2) continue
      wall.panel(0, width - 0.91, 4.21, h - 5.01, 0.1, windows(0xbda991, Math.round(width/1.6), floors, 0.93, 0.53, 0x47463f, 0.78))
      wall.panel(0, width - 0.83, h - 4.97, h - 3.37, 0.11, dark)
    }
    if (floors === 20) {
      walls[5].label('Sheraton',h - 1.84,11.3,3.58,0.31,'#ffdbb2','Georgia, serif')
      walls[3].label('Sheraton',h - 1.84,11.3,3.58,0.31,'#ffdbb2','Georgia, serif')
    }
  }
  const base = m.box(0, 28.46, 39.13, 60.98, 0, 8.18, windows(0xb7a997, 14, 2, 0.71, 0.78), roof)
  m.prism([[-19.5,-17.63],[-14.78,-26.65],[10,-2],[2,1],[-19.56,0.51]],0,8.15,granite,roof)
  revolvingDoors(base[1], 11.2)
  plant(m, 6.45,-31.43,75.36)
}

export function preston(m: Masonry) {
  const offsets = [[11.74,-9.45,61.3],[11.74,9.32,43.78],[30.57,-9.39,99.54],
    [30.57,9.33,99.54],[49.4,-9.39,89.85],[49.4,9.33,89.85]]
  for (const [x,z,h] of offsets) {
    const walls = m.prism(rect(x,z,18.83,18.59,1.36),0,h,ivory,roof)
    for (const wall of walls) {
      if (wall.length < 4.5) continue
      wall.panel(0,wall.length - 1.62,2.1,h - 2.31,0.09,
        windows(ivory,10,Math.round(h/4.13),0.59,0.73,0x283342,0.68))
      wall.relief(0,wall.length,h - 0.56,h - 0.14,0.2,0xb4b9bd)
    }
    plant(m,x,z,h,2)
  }
  const lobby = m.box(-34.04,3.29,47.83,26.17,0,12.28,windows(dark,17,3,0.92,0.95,glass,0.61),roof)
  m.box(-3.19,8.14,14.14,12.29,0,12.25,windows(dark,6,3,0.91,0.96),roof)
  revolvingDoors(lobby[3],10.1)
  butcherAndRose(m)
}

export function huntingtonBank(m: Masonry) {
  const sides = m.box(13.22,0,31.52,39.15,0,48.43,granite,roof)
  for (const wall of sides) {
    const bays = Math.round(wall.length / 2.76)
    wall.panel(0,wall.length - 2.92,10.21,43.23,0.11,windows(granite,bays,8,0.59,0.66,0x313440,0.76))
    wall.panel(0,wall.length - 2.92,43.82,46.86,0.12,windows(granite,bays,1,0.41,0.71))
    for (const y of [9.8,43.2,47.4]) wall.relief(0,wall.length,y,y + 0.57,0.42,lit(ivory,0x674521))
    wall.panel(0,wall.length - 2.41,0.22,8.56,0.1,windows(0x624e3f,bays,2,0.78,0.86,glass))
  }
  const front = sides[1]
  // The limestone above the entry has two string courses and an open
  // arcade of taller windows beneath the projecting roof cornice.
  front.panel(0,38.28,0,48.23,0.16,0xd7cec0)
  front.panel(0,37.84,5.17,38.67,0.23,windows(0xdcd5ca,13,9,0.56,0.65,0x223343))
  front.panel(0,37.83,39.13,45.69,0.24,windows(0xdcd5ca,13,1,0.57,0.93,0x334b45))
  for (const y of [9.91,18.39,38.71,45.84,47.86]) front.relief(0,39.25,y,y+0.48,0.47,ivory)
  for (let j=-4;j<=4;j++)front.relief(j*2.93,0.76,39.07,45.89,0.54,ivory)
  bankDoors(m,front)
  m.box(13.38,2.6,17.3,16.1,48.43,53.6,windows(granite,8,1,0.63,0.61),roof)
  m.box(12.4,2.63,9.21,10.31,53.6,57.81,granite,roof)
  m.box(-15.75,0,26.4,39.15,0,21.08,windows(granite,11,5,0.58,0.65),roof)
  plant(m,-14.84,4.81,21.08)
}

function lancet(wall: Wall, u: number, width: number, sill: number, spring: number,
                jewel: number, out = 0.13) {
  const peak = spring + width * 0.65
  const pane = lit(0x304257, jewel)
  wall.panel(u, width, sill, spring, out, pane)
  wall.pediment(u, width, spring, peak, out, pane)
  for (const sign of [-1,1]) {
    const edge = u + sign * width / 2
    wall.brace(edge, spring, u, peak, 0.17, out + 0.11, granite)
    wall.relief(edge, 0.14, sill, spring, out + 0.12, granite)
  }
  wall.panel(u, 0.08, sill, peak, out + 0.08, bronze)
  for (let y = spring; y > sill; y -= 1.14) wall.panel(u, width, y - 0.06, y, out + 0.08, bronze)
  wall.relief(u, width + 0.36, sill - 0.24, sill, out + 0.24, granite)
}

function tracery(wall: Wall, u: number, center: number, radius: number, out: number, glass: Finish) {
  wall.disk(u, center, radius + 0.13, out, granite)
  wall.disk(u, center, radius, out + 0.03, glass)
  for (let i = 0; i < 8; i++) {
    const angle = Math.PI * i / 4
    wall.brace(u, center, u + radius * Math.cos(angle), center + radius * Math.sin(angle),
      0.05, out + 0.05, bronze)
  }
  wall.disk(u, center, radius * 0.26, out + 0.08, granite)
}

export function trinity(m: Masonry) {
  const stone = { base: 0xb19470, course: 3.5 }, slate = 0x41434b
  const nave = m.box(2.42,0.92,46.98,15.21,0,12.22,stone)
  m.loft(rect(2.42,0.92,47.45,15.89),rect(2.42,0.92,47.45,0.15),12.22,19.4,slate)
  for (const i of [0,2]) {
    for (let j = -4; j <= 4; j++) {
      const u = j * 4.89
      lancet(nave[i],u,2.09,3.84,9.41,0xc7824b)
      nave[i].relief(u + 2.28,0.72,0,10.94,0.63,stone)
    }
  }
  const gable = nave[3]
  gable.pediment(0,15.91,12.22,19.51,0.72,stone)
  gable.cornice(0,15.91,12.22,7.29,0.8,granite)
  const jewel = lit(0x385470, 0xc08453)
  gable.pediment(0, 5.12, 11.37, 15.52, 0.76, jewel)
  gable.cornice(0, 5.34, 11.42, 4.09, 0.79, granite)
  for (let j = -1.5; j <= 1.5; j++) lancet(gable, j * 1.26, 1.19, 6.24, 11.42, 0xe59a61, 0.81)
  for (const sign of [-1, 1]) {
    tracery(gable, sign * 1.33, 12.36, 0.59, 0.89, jewel)
    gable.relief(sign * 5.31, 0.79, 0, 13.17, 1.02, stone)
    for (const y of [3.75, 8.1, 11.61, 13.11]) {
      gable.relief(sign * 5.31, 0.93, y, y + 0.19, 1.11, granite)
    }
    const [x, z] = gable.at(sign * 5.31, 0.43)
    m.loft(rect(x, z, 0.91, 1.11), rect(x, z, 0.08, 0.08), 13.26, 15.01, granite)
  }
  tracery(gable, 0, 13.75, 0.89, 0.89, jewel)
  tracery(gable, 0, 16.64, 0.57, 0.89, dark)
  gable.panel(0,0.26,18.64,20.87,0.91,bronze)
  gable.panel(0,1.52,20.05,20.31,0.91,bronze)
  const porch = m.box(-23.48,0.85,5.04,5.71,0,5.06,stone)[3]
  porch.pediment(0,5.79,5.05,6.83,0.1,stone)
  porch.cornice(0,5.84,5.08,1.81,0.23,granite)
  lancet(porch, 0, 3.21, 0.63, 3.48, 0x602a14)
  porch.panel(0, 2.93, 0.65, 3.48, 0.26, 0xb12630)
  porch.pediment(0, 2.93, 3.48, 5.32, 0.26, 0x821b20)
  porch.panel(0, 0.045, 0.62, 5.22, 0.27, bronze)
  for (const sign of [-1, 1]) {
    const u = 1.83 * sign
    porch.relief(u, 0.36, 0.39, 3.53, 0.45, granite)
    porch.brace(u, 3.53, 0, 5.71, 0.35, 0.43, granite)
    porch.disk(sign * 0.25, 1.61, 0.097, 0.37, bronze)
    for (const y of [1.33, 2.3]) porch.panel(1.19 * sign, 0.62, y, y + 0.1, 0.29, bronze)
  }
  for (let i = 0; i < 4; i++) porch.relief(0, 3.74, 0, 0.19 + i * 0.15, 1.65 - i * 0.35, granite)
  porch.lamp(0,1.76,0.53,6.33,0xffb960,0.18)
  // Low iron fences, boxwood beds and lamps beside the west entry.
  for (const sign of [-1, 1]) {
    const z = 0.81 + sign * 5.68
    m.box(-25.67, z, 2.96, 5.86, 0, 0.27, bronze, 0x546631)
    for (let j = -2; j <= 2; j++) {
      const offset = z + j * 1.07
      const h = 1.04 + 0.16 * Math.cos(2.2 * j)
      m.round(-25.53, offset, 0.74, 0.15, h, 0x30522b, 9, 0.68)
      m.round(-25.53, offset, 0.68, h, h + 0.34, 0x4e722c, 9, 0.16)
    }
    for (const y of [0.46, 1.08]) m.box(-27.11, z, 0.09, 6.27, y, y + 0.07, dark)
    for (let j = -12; j <= 12; j++) {
      const post = j % 6 === 0
      m.box(-27.11, z + j * 0.26, 0.07, post ? 0.09 : 0.036, 0, post ? 1.39 : 1.22, dark)
    }
    m.box(-27.01, z - sign * 3.09, 0.15, 0.15, 0, 2.09, dark)
    m.box(-27.01, z - sign * 3.09, 0.31, 0.31, 2.08, 2.46, warm)
    m.halos.add(-27.22, 2.3, z - sign * 3.09, 4.46, 0xffb45a, 0.25)
  }
  const tower = m.box(-19.71,-6.41,7.23,7.02,0,23.17,stone,slate)
  for (const wall of tower) {
    lancet(wall, 0, 2.61, 15.38, 19.28, 0x553016)
    for (let i = 0; i < 8; i++) wall.panel(0, 2.54, 15.49 + i * 0.48, 15.68 + i * 0.48, 0.16, dark)
    wall.relief(0, 0.18, 15.29, 19.32, 0.23, granite)
    tracery(wall, 0, 19.76, 0.59, 0.31, dark)
    tracery(wall, 0, 11.61, 0.43, 0.33, dark)
    lancet(wall, 0, 0.76, 6.18, 9.23, 0xba7842)
    for (const y of [3.59, 6.71, 9.79, 14.01, 17.43, 20.44, 22.78]) {
      for (const sign of [-1,1]) wall.relief(sign * 3.11, 0.72, y, y + 0.17, 0.39, granite)
    }
    for (const h of [12.48,14.43,22.19]) wall.relief(0,7.28,h,h + 0.39,0.26,wash)
    for (let i = -2; i <= 2; i++) wall.relief(1.24 * i,0.62,23.17,23.67,0.1,stone,0.46)
    for (const sign of [-1,1]) wall.relief(sign * 3.11,0.65,0.32,24.43,0.24,stone)
  }
  for (const x of [-22.77,-16.65]) for (const z of [-9.52,-3.31]) {
    m.loft(rect(x,z,1.13,1.13),rect(x,z,0.06,0.06),24.41,26.5,stone)
  }
  const aisle = m.box(11.21, 0, 29.4, 19.46, 0, 9.19, stone)
  for (const i of [0,2]) for (const j of [-1,0,1]) {
    const wall = aisle[i], u = j * 9.78
    wall.pediment(u, 9.79, 9.19, 13.68, 0.05, stone)
    wall.cornice(u, 9.81, 9.2, 4.54, 0.17, granite)
    for (const k of [-1,0,1]) lancet(wall, u + k * 1.59, 1.33, 2.18, 8.51, 0xbb7739)
    wall.relief(u + 4.57, 0.62, 0, 9.22, 0.64, stone)
    const [x, z] = wall.at(u, -2.91)
    m.loft(rect(x, z, 9.82, 6.18), rect(x, z, 0.11, 6.18), 9.18, 13.67, slate)
  }
}

export function dispatch(m: Masonry) {
  const stone = 0xccb69f
  const main = m.box(0,0,56.64,19.25,0,26.45,stone,roof)
  for (const wall of main) {
    const bays = Math.round(wall.length/1.98)
    wall.panel(0,wall.length - 2.94,0.53,7.26,0.08,windows(stone,Math.floor(bays/2),2,0.74,0.83,glass,1.05))
    wall.panel(0,wall.length - 2.94,8.29,21.97,0.08,windows(stone,bays,3,0.71,0.68,glass,0.82))
    for (const y of [7.54,21.95,25.86]) wall.relief(0,wall.length,y,y + 0.33,0.39,wash)
    wall.panel(0,wall.length - 2.94,22.64,25.41,0.09,windows(stone,bays,1,0.58,0.73,glass,0.58))
  }
  const west = main[3]
  west.label('OHIO CHAMBER OF COMMERCE',7.74,13.9,0.83,0.47,'#47352b')
  for (const u of [-7.9,-2.64,2.64,7.9]) west.relief(u,0.58,8.31,21.82,0.31,stone)
  // Open steel frame, with the sign facing the Statehouse.
  for (const z of [-7.66,0,7.66]) m.box(-24.01,z,0.29,0.27,26.45,40.54,dark)
  for (const y of [28.74,30.7,33.5,36.23,40.01]) m.box(-24.01,0,0.22,16.57,y,y + 0.17,dark)
  const sign = m.box(-24.1,0,0.22,17.43,28.77,29.95,dark)[3]
  sign.label('Dispatch',38.42,18.61,4.57,0.21,'#ff4830','Georgia, serif')
  sign.label('OHIO’S GREATEST',34.66,14.68,1.98,0.21,'#ff552d')
  sign.label('HOME NEWSPAPER',32.12,16.43,1.82,0.21,'#ff552d')
  sign.lamp(0,36.28,0.45,17.91,0xff3423,0.26)
  sign.panel(0,17.2,29.46,29.86,0.13,warm)
  plant(m,7.34,0,26.45,2)
}

export function broadStreetOffice(m: Masonry) {
  const walls = m.box(0,0,10.39,57.12,0,24.01,windows(0x9e735d,4,6,0.68,0.68),roof)
  const front = walls[2]
  front.panel(0,10.38,0.11,23.83,0.1,windows(granite,4,6,0.64,0.69,0x353e46,0.83))
  for (const h of [4.07,19.87,23.67]) front.relief(0,10.57,h,h + 0.43,0.47,wash)
  revolvingDoors(front,6.21,0.33)
}
