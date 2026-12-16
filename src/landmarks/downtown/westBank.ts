import { lit, Masonry, windows, type Finish, type Point } from './masonry.ts'
import { bowedWall, dorrianGreen, museumEntrance, skylights } from './cosi.ts'

const white = 0xe7e6df, stone = 0xbbae9d, charcoal = 0x30404d
const roof = 0x969896, glass = 0x314d65
const gold = lit(0xd9b06e, 0xffbd60)
const wash = lit(white, 0xffcf9f, 0x5b5667)

// The long bowed shell faces Dorrian Green. Its outer wall and inner wall
// follow different curves in plan, tapering toward the parapet.
export function cosi(m: Masonry) {
  // Each station is [southing, west edge, east edge] in local meters.
  const stations = [
    [-158.6,-21.4,-18.9],[-156,-26.8,-15.6],[-152,-29,-11.6],[-140,-34.5,-6.1],[-125,-38.5,-2.25],
    [-119,-39.2,-16.9],[-94,-42.5,-16.9],[-57.1,-46.2,-16.9],[-56.2,-46.25,20.1],
    [-28,-47.3,20.1],[-13.1,-47.3,20.1],[-12.63,-37.1,20.1],[6.41,-37.1,20.1],
    [7.15,-47.31,20.1],[33.73,-47.16,20.1],[34.8,-47.01,5.1],[55,-43,5.42],
    [74,-38.24,5.7],[101,-33.6,6.3],[124,-26.1,6.6],[141,-19.17,6.9],[158.3,-9.55,7.1],
  ]
  const skin = lit(0xf4f3ec, 0x7187a5, 0x28354d)
  for (let i = 1; i < stations.length; i++) {
    const [a, westA, eastA] = stations[i-1], [b, westB, eastB] = stations[i]
    const cross = (offset: number): Point[] => [
      [westA + offset, a], [eastA, a], [eastB, b], [westB + offset, b],
    ]
    const top = cross(Math.min(3.02, (eastA-westA) * 0.82))
    m.loft(cross(0), top, 0, 21.68, skin, roof)
    m.prism(top, 21.68, 22.15, lit(white, 0x72b1ee), white)
    bowedWall(m, a, westA, b, westB)
  }
  for (const [z, d, east] of [[-88.9,63.3,-16.82],[96.65,123.41,6.94]]) {
    const wall = m.box(east - 3.41, z, 8.46, d, 0, 21.72, charcoal, roof)[1]
    wall.panel(0, d - 0.25, 0.33, 21.55, 0.14, windows(charcoal, Math.round(d / 2.5), 7, 0.96, 0.94, glass, 0.55))
    for (let j = -1; j <= 1; j++) {
      const u = j * d * 0.355
      wall.relief(u, 5.7, 0, 21.75, 2.12, lit(0xcea04a, 0xc17334, 0x3c2519))
    }
  }
  museumEntrance(m)
  dorrianGreen(m)
  // The original Central High School river facade remains on the east.
  const school = m.box(23.68, -10.88, 12.43, 91.46, 0, 19.45, stone, roof)[1]
  school.panel(0, 88.42, 0.5, 13.24, 0.09, windows(stone, 27, 3, 0.63, 0.78, 0x3a4247, 0.73))
  school.panel(0, 88.42, 14.93, 18.12, 0.09, windows(stone, 14, 1, 0.26, 0.65, 0x344358))
  school.relief(0, school.length, 13.77, 14.17, 0.38, wash)
  school.relief(0, school.length, 18.66, 19.32, 0.36, charcoal)
  for (const [z, w] of [[-55.36, 35.12], [28.11, 43.88]]) {
    const wing = m.box(47.18 - w / 2, z, w, 12.44, 0, 20.04, stone, roof)
    for (const wall of wing) {
      wall.panel(0, wall.length - 2.07, 1.51, 16.49, 0.09, windows(stone, Math.round(wall.length / 3.16), 3, 0.68, 0.81))
      wall.relief(0, wall.length, 18.62, 19.6, 0.31, wash)
    }
  }
  const portico = m.box(31.03, -12.58, 4.56, 19.94, 0, 19.86, stone, roof)[1]
  portico.panel(0, 15.81, 0.78, 13.56, 0.16, windows(charcoal, 6, 4, 0.9, 0.91, glass, 1.14))
  for (const u of [-7.46,-2.45,2.45,7.46]) {
    const [x,z] = portico.at(u, 0.95)
    m.round(x,z,0.74,1.1,14.62,wash,12,0.59)
    m.box(x,z,1.67,1.67,14.56,15.06,stone)
  }
  portico.relief(0, 17.68, 15, 16.43, 1.98, wash)
  portico.relief(0, 18.02, 16.43, 16.82, 2.13, gold)
  portico.label('COSI', 17.94, 5.6, 1.86, 0.24)
  for (let j = 0; j < 6; j++) portico.relief(0, 17.48, 0, 1.31 - 0.19 * j, 2.1 + j * 0.46, stone)
  skylights(m)
}

// Curved concrete ribs and a continuous public walk around the Veterans
// Memorial rooftop. The upper and lower edge heights vary independently.
type Edge = [number, number, number, number]
function band(m: Masonry, steps: number, sample: (t: number) => Edge, width: number, outer: Finish, top: Finish) {
  const at = (t: number) => {
    const [x,z,y,h] = sample(t)
    const [xa,za] = sample(t + 0.0001)
    const scale = width / Math.hypot(xa - x, za - z)
    const dx = (z - za) * scale, dz = (xa - x) * scale
    return [[x,y,z],[x,h,z],[x+dx,h,z+dz],[x+dx,y,z+dz]] as const
  }
  let a = at(0)
  for (let i = 1; i <= steps; i++) {
    const b = at(i / steps)
    for (let j = 0; j < 4; j++) {
      const k = (j+1)%4
      m.face([[...a[j]],[...a[k]],[...b[k]],[...b[j]]], j === 1 ? top : outer)
    }
    a = b
  }
}

export function veterans(m: Masonry) {
  const center = -7.8
  // Expose only the annulus outside the glazed drum. Its plinth retains
  // the change of elevation at the edge of the grove on the west side.
  for (let i=0;i<72;i++) {
    const edge=(r:number,k:number):Point=>[center+r*Math.cos(k*Math.PI/36),r*Math.sin(k*Math.PI/36)]
    const step=(a:number,b:number,h:number,c:number)=>m.prism(
      [edge(b,i),edge(b,i+1),edge(a,i+1),edge(a,i)],0,h,c)
    step(26.39,28.47,0.21,0xc7c3bb)
    step(28.43,29.14,0.11,0xb7b5aa)
  }
  const concrete = lit(0xe6e8e7, 0x627e9b, 0x233750)
  const walls = m.round(center, 0, 26.74, 0, 12.95, charcoal, 56)
  for (const wall of walls) wall.panel(0, wall.length, 0.24, 12.65, 0.08,
    windows(charcoal, 2, 4, 0.95, 0.97, 0x274860, 0.8))
  const turn = 2 * Math.PI
  const entry = 0.79
  // Three intertwining arcs touch the ground in pairs. Their crests span
  // the tall glass entrance and lie just under the continuous parapet.
  for (const phase of [-1, 0, 1]) {
    band(m, 120, t => {
      const a = t * turn
      const y = 1.38 + 10.31 * Math.abs(Math.cos(a - entry + phase * Math.PI / 3)) ** 0.81
      const r = 28.2 + phase * 0.13
      return [center + r * Math.cos(a), r * Math.sin(a), Math.max(0, y - 1.46), y + 1.46]
    }, 1.27, concrete, white)
  }
  m.round(center, 0, 28.42, 12.21, 13.27, concrete, 72)
  const point = (u: number, distance: number): Point => [
    center + Math.cos(entry) * distance - Math.sin(entry) * u,
    Math.sin(entry) * distance + Math.cos(entry) * u,
  ]
  const approach = (w: number, from: number, to: number): Point[] => [
    point(-w, to), point(w, to), point(w, from), point(-w, from),
  ]
  const vestibule = m.prism(approach(3.98, 24.4, 27.76), 0.17, 3.39,
    windows(charcoal, 5, 1, 0.92, 0.95, glass, 1.51), charcoal)[0]
  m.prism(approach(4.41, 24, 29.13), 3.34, 3.57, charcoal)
  vestibule.relief(0, 7.74, 3.28, 3.35, 1.34, gold)
  vestibule.lamp(0, 3.18, 1.68, 8, 0xffb460, 0.21)
  m.prism(approach(2.34, 27.9, 42.16), 0, 0.12, 0xccc9bf)
  for (const distance of [31, 36, 41]) for (const sign of [-1,1]) {
    const [x,z] = point(sign * 2.48, distance)
    m.box(x, z, 0.16, 0.16, 0, 0.94, charcoal)
    m.box(x, z, 0.21, 0.21, 0.92, 1.05, gold)
    m.halos.add(x, 1.08, z, 3.28, 0xffc477, 0.31)
  }
  // The rising path curls around the north and east sides of the museum.
  const spiral = (t: number, inset: number, rail: boolean): Edge => {
    const a = 1.37 + 5.675 * t
    const r = 26.92 + t * (8.5 + 16.6 * Math.cos(a)) - inset
    const y = 13.22 - 13.08 * t
    return [center + r * Math.cos(a), r * Math.sin(a), rail ? y : 0, rail ? y + 0.04 + 0.58 * Math.min(1, 7 * t) : y]
  }
  band(m, 92, t => spiral(t, 0, false), 6.85, concrete, 0xbcb7a8)
  band(m, 92, t => spiral(t, 0, true), 0.33, concrete, white)
  band(m, 92, t => spiral(t, 6.54, true), 0.33, concrete, white)
  m.round(center, 0, 27.15, 13.27, 13.35, 0x879555, 56)
  m.round(center, 0, 17.16, 13.35, 13.39, 0xb6aea3, 48)
  m.round(center, 0, 12.33, 13.39, 13.51, 0x888579, 48)
  m.round(center, 0, 9.4, 13.51, 13.54, 0x596264, 48)
  band(m, 88, t => {
    const a = t * turn
    return [center + 16 * Math.cos(a), 16 * Math.sin(a), 13.4, 14.53]
  }, 0.48, white, white)
  const flag = m.round(9.4, 21.6, 0.12, 0, 23, 0xafb2b0, 8)
  flag[0].relief(0, 0.54, 0, 0.23, 0.61, gold)
  for (let i = 0; i < 13; i++) {
    const y = 20.4 + 0.18 * i
    const stripe = i % 2 ? white : 0xc23341
    m.box(11.63, 21.6, 4.36, 0.07, y, y + 0.18, stripe)
  }
  const canton = m.box(10.44,21.6,1.93,0.11,21.48,22.74,0x253d6a)
  for (const wall of [canton[0], canton[2]]) for (let row = 0; row < 9; row++) {
    const count = row % 2 ? 5 : 6
    for (let j = 0; j < count; j++) wall.disk((j - (count - 1) / 2) * 0.31, 21.57 + 0.135 * row, 0.047, 0.024, white, 5)
  }
}
