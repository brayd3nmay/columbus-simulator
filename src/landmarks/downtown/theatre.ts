import { lit, Masonry, windows, type Wall } from './masonry.ts'
import { plant } from './towers.ts'

const roof = 0x878681, stone = 0xd6c1a6, ivory = 0xebe7dc
const bronze = 0x594938, dark = 0x1e2631, glass = 0x345472
const warm = lit(0xffedbc, 0xffc270)
const wash = lit(0xded3b8, 0xdb955e, 0x584432)

function entrance(front: Wall) {
  const brass = lit(0xe2ad52, 0xb36d26, 0xffdc93)
  const door = lit(0x4c4130, 0x4b230b, 0xcc843e)
  const glassPanel = lit(0x49464a, 0x3c2416, 0xad763c)
  front.panel(0, 16.34, 0.06, 4.23, 0.21, dark)
  for (let i = -5.5; i <= 5.5; i++) {
    const u = 1.21 * i
    front.panel(u, 1.16, 0.17, 3.59, 0.25, brass)
    front.panel(u, 1, 0.49, 2.52, 0.27, door)
    front.panel(u, 1, 2.71, 3.51, 0.27, glassPanel)
    front.relief(u, 1.09, 1.02, 1.09, 0.34, bronze)
    const pull = u + ((i + 5.5) % 2 ? -0.39 : 0.39)
    front.relief(pull, 0.076, 0.87, 1.36, 0.41, brass)
    front.disk(pull, 1.36, 0.076, 0.42, brass)
    front.disk(pull, 0.87, 0.076, 0.42, brass)
    front.panel(u, 0.99, 0.24, 0.39, 0.28, bronze)
    front.brace(u - 0.44, 2.8, u + 0.44, 3.41, 0.05, 0.28, brass)
    front.brace(u - 0.44, 3.41, u + 0.44, 2.8, 0.05, 0.28, brass)
  }
  for (const sign of [-1, 1]) {
    front.relief(sign * 7.8, 0.67, 0.13, 4.36, 0.57, stone)
    front.relief(sign * 7.8, 0.75, 0, 0.78, 0.61, bronze)
    front.lamp(sign * 4, 2.15, 0.9, 8.63, 0xffbb5d, 0.2)
  }
}

function marquee(m: Masonry) {
  // State Street canopy, with its shallow arched crest and rows of bulbs.
  const canopy = m.box(0, -35.8, 18.27, 4.68, 3.77, 5.54, dark)
  const front = canopy[0]
  for (const side of [front, canopy[1], canopy[3]]) {
    const width = side.length
    side.relief(0, width + 0.18, 3.77, 3.88, 0.12, warm)
    side.relief(0, width + 0.12, 5.43, 5.54, 0.12, warm)
    side.panel(0, width - 0.23, 4.21, 5.25, 0.07, 0x2b3542)
    const count = Math.round(width / 0.38)
    for (let i = 0; i < count; i++) {
      const u = width * ((i + 0.5) / count - 0.5)
      side.disk(u, 4.02, 0.068, 0.15, warm, 8)
      if (i % 5 === 2) side.lamp(u, 4.03, 0.22, 1.46, 0xffbc4f, 0.34)
    }
  }
  for (const side of [canopy[1], canopy[3]]) side.label('Ohio Theatre', 4.69, 4.11, 1.19, 0.16, '#ff7057', 'Georgia, serif')
  front.label('COLUMBUS   •   SINCE 1928', 4.69, 12.39, 1.08, 0.18, '#fff8d8', 'monospace')
  // Arc extruded through a thin sheet of dark metal.
  const crest = (u: number) => 8.09 - 1.53 * (u / 6.51) ** 2
  const z = -38.09
  for (let i = -12; i < 12; i++) {
    const a = i * 6.51 / 12, b = (i + 1) * 6.51 / 12
    const left = crest(a), right = crest(b)
    m.face([[a,5.54,z],[a,left,z],[b,right,z],[b,5.54,z]], dark)
    m.face([[b,5.54,z+0.25],[b,right,z+0.25],[a,left,z+0.25],[a,5.54,z+0.25]], dark)
    m.face([[a,left,z],[a,left,z+0.25],[b,right,z+0.25],[b,right,z]], bronze)
    front.brace(a, left, b, right, 0.09, 0.07, warm)
  }
  for (const sign of [-1,1]) {
    front.relief(sign * 6.51, 0.21, 5.54, 6.65, 0.08, dark, 0.31)
    front.disk(sign * 6.51, 6.61, 0.13, 0.16, warm)
  }
  front.label('Ohio Theatre', 6.71, 10.94, 2.27, 0.16, '#ff513b', '"Brush Script MT", cursive')
  front.lamp(0, 6.61, 0.39, 11.27, 0xff372b, 0.2)
  for (let i = -7; i <= 7; i++) {
    const x = 1.16 * i
    for (const z of [-35, -37.21]) {
      m.face([[x-0.17,3.76,z-0.17],[x+0.17,3.76,z-0.17],
        [x+0.17,3.76,z+0.17],[x-0.17,3.76,z+0.17]], warm)
    }
  }
}

export function ohioTheatre(m: Masonry) {
  const front = m.box(0, -24.62, 44.68, 17.68, 0, 24.11, stone, roof)[0]
  m.box(0, 8.55, 44.68, 49.93, 0, 20.56, 0x956653, roof)
  m.box(0, 24.2, 35.41, 17.88, 20.53, 29.32, 0x876151, roof)
  for (const y of [4.51, 17.5, 22.73]) {
    front.relief(0, 44.78, y, y + 0.55, 0.66, wash)
    front.relief(0, 44.95, y + 0.36, y + 0.62, 0.89, ivory)
    for (let j = -31; j <= 31; j++) front.relief(j * 0.7, 0.33, y - 0.26, y, 0.51, ivory)
  }
  front.panel(0, 41.14, 18.21, 22.34, 0.14, windows(stone, 9, 1, 0.38, 0.68, glass, 0.93))
  for (let i = -4; i <= 4; i++) {
    const u = i * 41.14 / 9
    for (const dy of [18.71, 21.78]) front.relief(u, 2.41, dy, dy + 0.19, 0.4, ivory)
    for (const sign of [-1, 1]) front.relief(u + sign * 1.01, 0.24, 18.71, 21.85, 0.29, ivory)
  }
  front.panel(0, 16.73, 4.75, 17.46, 0.12, 0x716151)
  for (const sign of [-1,1]) {
    front.panel(sign * 15, 12.68, 0.26, 4.41, 0.12, windows(bronze, 4, 1, 0.85, 0.94))
    for (const u of [9.22,18.64,21.31]) {
      front.relief(sign * u, 1.08, 4.93, 17.68, 0.49, ivory)
      front.relief(sign * u, 1.49, 16.95, 17.51, 0.71, stone)
      front.disk(sign * u, 16.79, 0.33, 0.56, stone)
    }
    front.relief(sign * 14.05, 2.29, 5.51, 11.34, 0.35, 0xbda180)
    front.pediment(sign * 14.05, 3.38, 11.33, 12.46, 0.48, stone)
    front.cornice(sign * 14.05, 3.77, 11.41, 1.21, 0.53, ivory)
    for (const u of [12.76, 15.34]) front.relief(sign * u, 0.28, 5.51, 11.34, 0.44, ivory)
  }
  for (let i = -1.5; i <= 1.5; i++) {
    const [x,z] = front.at(i * 4.54, 0.97)
    m.round(x, z, 0.71, 4.29, 16.61, wash, 14, 0.62)
    m.round(x, z, 0.76, 16.61, 17.34, ivory, 14, 1.03)
    m.box(x, z, 2.12, 2.12, 17.34, 17.56, ivory)
    for (let j = -1; j <= 1; j++) front.disk(i * 4.54 + j * 0.55, 17.13, 0.26, 1.91, stone)
  }
  // Brass stanchions flank the carpet under the marquee.
  m.box(0, -35.71, 6.38, 4.53, 0.1, 0.16, 0x8c2031)
  for (const side of [-1,1]) {
    const x = side * 3.06
    for (const z of [-37.61, -35.98, -34.35]) {
      m.round(x, z, 0.21, 0.16, 0.27, bronze, 10, 0.07)
      m.round(x, z, 0.045, 0.26, 1.13, 0xd49d4b, 8)
      m.round(x, z, 0.11, 1.1, 1.24, warm, 10, 0.05)
    }
    for (const z of [-37.61, -35.98]) {
      for (let i = 0; i < 8; i++) {
        const z0 = z + 1.63 * i / 8
        const z1 = z + 1.63 * (i + 1) / 8
        const y0 = 1.03 - 0.23 * Math.sin(Math.PI * i / 8)
        const y1 = 1.03 - 0.23 * Math.sin(Math.PI * (i + 1) / 8)
        m.face([[x-0.036,y0,z0],[x-0.036,y1,z1],[x+0.036,y1,z1],[x+0.036,y0,z0]], 0xb42131)
        for (const dir of [-1, 1]) {
          const edge = x + dir * 0.036
          const quad: [number, number, number][] = [[edge,y0,z0],[edge,y0-0.065,z0],[edge,y1-0.065,z1],[edge,y1,z1]]
          m.face(dir < 0 ? quad : quad.reverse(), 0x851828)
        }
      }
    }
  }
  entrance(front)
  marquee(m)
  plant(m, 5.17, 0, 20.56)
}
