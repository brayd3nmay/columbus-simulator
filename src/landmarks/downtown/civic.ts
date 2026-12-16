import { lit, Masonry, rect, windows, type Wall } from './masonry.ts'
import { bronzeDoors, mainCourtEntry } from './judicial.ts'
import { plant } from './towers.ts'

const limestone = 0xe5dfcf, marble = 0xe9e7e1, dark = 0x36363a, roof = 0x736e62
const stoneWash = lit(limestone, 0xce935c, 0x403238)
const coolWash = lit(marble, 0x9cbce0, 0x354862)
const gold = lit(0xb69d71, 0xffcc75)

// The matched pair of Georgia marble buildings on South Front Street.
export function frontStreet(m: Masonry) {
  // A narrow raised apron wraps each lobby. Split only this strip at
  // sidewalk scale so the tops, exposed edge and columns share the grade.
  const apron = 0xb8b2a9
  m.box(0, 0, 41.19, 41.19, 0, 1.1, apron)
  const lobby = m.box(0, 0, 41.2, 41.2, 0.96, 6, windows(dark, 18, 1, 0.93, 0.94, 0x465969, 1.19))
  for(const wall of lobby) {
    const edge = (u:number,d:number):[number,number,number] => {
      const [x,z] = wall.at(u*(41.2+2*d),d)
      return [x,0.96,z]
    }
    for(let i=0;i<24;i++) {
      const a=i/24-0.5, b=(i+1)/24-0.5
      m.face([edge(a,2.05),edge(a,0),edge(b,0),edge(b,2.05)],apron)
      wall.panel((a+b)*22.65,45.3/24,0,0.96,2.05,apron)
    }
  }
  const walls = m.box(0, 0, 46.74, 46.74, 6, 32.55, marble, roof)
  for (const wall of walls) {
    for (let j = -4; j <= 4; j++) {
      wall.panel(j * 4.84, 3.13, 6.41, 32.04, 0.09, windows(marble, 2, 6, 0.79, 0.45, 0x1c2e39, 0.69))
      const [x,z] = wall.at(j * 5.55, -1.1)
      m.box(x, z, 0.78, 0.78, 0, 6, stoneWash)
    }
    wall.relief(0, 46.74, 5.77, 6.1, 0.11, gold)
  }
  m.box(0, 0, 36.52, 36.52, 32.55, 38.35, windows(0x9a9489, 44, 1, 0.54, 0.96, 0x4d4a49, 0), roof)
  plant(m, -4.41, -10.51, 38.35, 4)
  plant(m, -4.41, -3.81, 38.35, 4)
  const stairSide = walls[3]
  for (let i = 0; i < 5; i++) stairSide.relief(0, 45.8, 0, 0.87 - i * 0.15, 0.76 + 0.49 * i, marble, 1.2)
}

export function judicialCenter(m: Masonry) {
  const walls = m.box(6.74, 0, 22.5, 96.24, 0, 54.6, marble, roof)
  for (const i of [1, 3]) {
    const wall = walls[i]
    for (let j = -7; j <= 7; j++) {
      const u = j * 4.94
      wall.panel(u, 3.95, 4.29, 41.65, 0.12, windows(marble, 2, 10, 0.62, 0.59, 0x233344, 0.83))
      wall.panel(u, 2.39, 43.41, 49.77, 0.09, windows(dark, 3, 3, 0.89, 0.91, 0x243342, 0.59))
      wall.panel(u, 1.12, 50.5, 53.1, 0.1, dark)
      if (j % 3 === 0) wall.lamp(u, 49.82, 0.45, 11.2, 0xaed7ff, 0.12)
      wall.relief(u, 3.41, 49.72, 50.21, 0.35, coolWash)
    }
    for (const sign of [-1, 1]) {
      wall.panel(sign * 42.67, 6.42, 8.35, 41.75, 0.08, windows(marble, 3, 9, 0.59, 0.61, 0x233344))
      for (let j = -1; j <= 1; j++) wall.panel(sign * 42.67 + 1.74 * j, 0.84, 43.1, 49.69, 0.1, dark)
    }
    wall.relief(0, wall.length, 53.92, 54.56, 0.48, coolWash)
  }
  for (const i of [0, 2]) {
    walls[i].panel(0, 18.47, 3.98, 42, 0.07, windows(marble, 8, 10, 0.52, 0.58, 0x263846))
    walls[i].panel(0, 16.85, 43.01, 49.67, 0.09, windows(marble, 8, 1, 0.52, 0.96))
    walls[i].relief(0, walls[i].length, 53.92, 54.56, 0.47, coolWash)
  }
  const upper = m.box(6.74, 0, 16.8, 76.5, 54.6, 60, marble, roof)
  for (const side of upper) {
    side.panel(0, side.length - 2.85, 54.95, 59.24, 0.11, windows(marble, Math.round(side.length / 4.87), 2, 0.25, 0.69, 0x24364a, 0.73))
    side.relief(0, side.length, 59.56, 59.97, 0.55, gold)
  }
  for (let j = -2; j <= 2; j++) plant(m, 6.74, j * 13.9, 60, 2)
  for (const sign of [-1, 1]) {
    const wing = m.box(-9.24, 33.13 * sign, 9.87, 29.97, 0, 14.26, marble, roof)
    for (const wall of wing) {
      wall.panel(0, wall.length - 0.85, 3.98, 12.65, 0.12, windows(marble, Math.round(wall.length / 4.89), 1, 0.51, 0.9, 0x283946, 0.47))
      wall.relief(0, wall.length, 13.84, 14.23, 0.22, coolWash)
    }
    const pier = m.box(-15.80, 42.9 * sign, 4.25, 10.3, 0, 14.32, marble)
    pier[3].panel(0, 6.89, 3.98, 12.68, 0.12, windows(marble, 2, 1, 0.58, 0.97))
  }
  mainCourtEntry(walls[1])
  const portico = m.box(-10.36, 0, 11.92, 36.39, 0, 17.94, marble, roof)[3]
  for (let j = -2; j <= 2; j++) {
    const x = 5.51 * j
    portico.lamp(x, 4.38, 0.62, 10.1, 0xffbb6e, 0.17)
    portico.panel(x, 3.27, 4.11, 13.49, 0.14, windows(dark, 3, 5, 0.93, 0.92, 0x273847, 0.61))
    portico.relief(x, 3.72, 13.52, 14.21, 0.47, marble)
    portico.relief(x + 2.78, 1.87, 3.17, 14.61, 0.26, stoneWash)
    if (Math.abs(j) < 2) bronzeDoors(portico,x)
  }
  portico.relief(0, 36.66, 3.7, 4.1, 0.79, coolWash)
  portico.relief(0, 36.66, 17.5, 17.9, 0.42, coolWash)
  portico.label('THE SUPREME COURT OF OHIO',3.88,4.92,0.35,0.88,'#825740')
}

function cityHallEntrance(wall: Wall) {
  wall.relief(0, 5.98, 0, 15.84, 1.16, limestone)
  wall.panel(0, 3.86, 1.03, 13.39, 1.23, windows(0x603e37, 4, 4, 0.9, 0.96, 0x273541, 0.66))
  wall.relief(0, 4.64, 6.2, 6.85, 1.94, stoneWash)
  wall.relief(0, 6.37, 14.74, 15.44, 1.48, stoneWash)
}

export function cityHall(m: Masonry) {
  const bronze = 0x6f4636, slate = 0x555d63
  const wings = [[0,-19.49,61.34,9.8,0],[0,19.49,62.18,9.8,2],
    [-22,0,17.86,29.43,3],[23.87,0,19.54,29.43,1]]
  // Four wings and an open central courtyard.
  m.box(0, 0, 31.68, 31.68, 0, 0.47, 0xb4afa0)
  for (const [x,z,w,d,f] of wings) {
    const outer = m.box(x, z, w, d, 0, 15.49, limestone, slate)
    for (const wall of outer) {
      const bays = Math.max(2, Math.round(wall.length / 3.41))
      wall.panel(0, wall.length - 1.47, 1.26, 12.01, 0.07, windows(limestone, bays, 2, 0.58, 0.77, 0x47312e, 0.77))
      wall.relief(0, wall.length, 13.36, 13.82, 0.45, stoneWash)
    }
    const interior = m.box(x * 0.77, z * 0.89, f % 2 ? 9.3 : 37.9, f % 2 ? 34.2 : 8.32, 0.48, 19.93, bronze, slate)
    for (const wall of interior) {
      wall.panel(0, wall.length - 1.08, 1.1, 19.42, 0.09, windows(bronze, Math.round(wall.length / 2.86), 4, 0.64, 0.63, 0x2a3342))
      wall.relief(0, wall.length, 19.43, 19.98, 0.3, 0x353e48)
    }
  }
  for (const sign of [-1,1]) {
    const facade = m.box(0, sign * 25.5, 42.43, 5.85, 0, 15.59, limestone, slate)[sign > 0 ? 2 : 0]
    facade.panel(0, 23.5, 1.19, 11.8, 0.09, windows(limestone, 7, 2, 0.71, 0.83, 0x523727, 0.88))
    facade.relief(0, facade.length, 12.25, 13.21, 0.49, stoneWash)
    facade.panel(0, 23.36, 13.5, 14.73, 0.11, windows(limestone, 7, 1, 0.29, 0.91, 0x3e3335, 0.47))
    for (const sx of [-1,1]) {
      const [x,z] = facade.at(sx * 16.66, -0.31)
      const entrance = m.box(x, z, 7.58, 1.55, 0, 16.26, limestone, slate)[sign > 0 ? 2 : 0]
      cityHallEntrance(entrance)
      for (const cx of [-2.86,2.86]) {
        const [cx1,cz1] = entrance.at(cx, 1.35)
        m.round(cx1, cz1, 0.56, 0.1, 13.21, stoneWash, 12, 0.44)
        m.round(cx1, cz1, 0.75, 13.21, 13.78, limestone)
      }
    }
  }
  const columns = m.box(-32.61, 0, 4.48, 26.11, 13.11, 15.61, stoneWash, slate)[3]
  for (let j = 0; j < 8; j++) {
    const [x,z] = columns.at((j - 3.5) * 3.44, -1)
    m.round(x, z, 0.81, 0.18, 12.39, stoneWash, 16, 0.68)
    m.round(x, z, 0.89, 12.39, 13.16, limestone, 16, 0.99)
  }
}

export function capitalSuites(m: Masonry) {
  const panels = 0x926f51
  const tower = m.box(-18.27, 0, 18.5, 89.97, 0, 51.68, panels, roof)
  const west = tower[3]
  west.panel(0, 86.14, 5.28, 50.73, 0.09, windows(panels, 34, 13, 0.96, 0.8, 0x6f5541, 0.54))
  for (const i of [0,2]) tower[i].panel(0, 15.2, 3.18, 49.24, 0.11, windows(panels, 4, 13, 0.53, 0.65))
  for (const z of [-36.48, -11.73, 8.8, 36.45]) {
    m.box(-18.21, z, 10.86, 11.74, 51.68, 57.76, 0x92765c, roof)
    plant(m, -18.21, z, 57.76, 2)
  }
  for (let i = 0; i < 13; i++) {
    const y = 5.28 + i * 3.47
    west.relief(0, 88.88, y, y + 0.46, 0.29, 0x554438)
  }
  for (const sign of [-1,1]) {
    for (let j = 0; j < 3; j++) west.panel(sign * (42 - j * 2.25), 2.1, 6, 42 + j * 3.58, 0.33, 0x584332)
  }
  west.relief(10.6, 9.35, 0.19, 54.15, 0.55, windows(0x573e25, 5, 15, 0.92, 0.96, 0x55657a, 0.56))
  west.relief(0, 88, 50.49, 51.57, 0.72, gold)
  west.panel(0, 86.64, 0.13, 5.2, 0.1, windows(dark, 28, 1, 0.92, 0.96, 0x263e54, 1.47))
  m.box(0, 0, 18.21, 89.81, 0, 18.84, windows(panels, 11, 5, 0.66, 0.6), roof)
  m.box(18.42, 0, 18.19, 89.8, 0, 28.6, windows(panels, 11, 8, 0.67, 0.67), roof)
  m.loft(rect(0, -14.7, 15.7, 33.62), rect(0, -14.7, 0.98, 30.21), 18.84, 24.86, 0x49717e)
}
