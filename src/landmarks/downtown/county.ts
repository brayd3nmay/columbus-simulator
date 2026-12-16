import { lit, type Masonry, type Point, windows } from './masonry.ts'
import { equipment } from './riverfront.ts'

const granite = 0x424044, steel = 0xb8b5ac, concrete = 0xbdb1a1, glass = 0x243647

// 373 S High is the shared entry to the office tower and two court buildings.
// The atrium between them has a triangular skylight, not another office slab.
// https://www.franklincountyohio.gov/County-Government/Buildings/Buildings-Folder/Office-Tower
export function countyAtrium(m: Masonry) {
  m.box(-25.54,0,9.73,19.04,0,7.71,granite)
  m.box(-9.21,2.44,24.01,14.1,0,7.73,granite)
  m.box(11.85,0.45,19.15,18.09,0,7.75,granite)
  m.loft([[10.67,0.57],[18.2,-4.41],[18.2,5.55]],
    [[15.64,0.57],[15.77,0.45],[15.77,0.69]],7.74,9.52,0x47788a)
  const wing = m.box(24.37,0.47,6.25,12.05,0,7.5,granite)
  for (const side of wing) {
    side.panel(0,side.length-0.43,0.26,6.91,0.065,windows(granite,5,3,0.97,0.96,glass,1.16))
  }
  const entrance = m.box(28.88,0.44,3.02,7.24,0,7.92,granite)[1]
  entrance.panel(0,5.38,0.12,6.37,0.11,windows(granite,4,4,0.96,0.97,0x47728a))
  for (const s of [-1,1]) {
    const u=s*1.22
    entrance.relief(s*3.12,0.95,0,8.12,0.16,0x554e4b)
    const [x,z] = entrance.at(u,0.21)
    const revolving = m.round(x,z,1.19,0,2.49,glass,16)
    for (const wall of revolving) wall.panel(0,0.051,0,2.47,0.03,steel)
    m.round(x,z,1.23,2.48,2.91,steel,16)
    m.round(x,z,1.24,2.46,2.52,lit(steel,0xf7c597),16)
    entrance.lamp(u,2.24,1.49,3.23,0xffd4a1,0.19)
  }
  entrance.label('FRANKLIN COUNTY',7.5,5.07,0.55,0.127,'#f3e6cc','Georgia, serif')
  entrance.label('GOVERNMENT CENTER',7.12,5.1,0.53,0.127,'#f3e6cc','Georgia, serif')
  entrance.label('369 · 373 · 375 SOUTH HIGH STREET',6.72,5.08,0.43,0.127,'#e8d8bd','Georgia, serif')
}

export function municipalCourt(m: Masonry) {
  const plan: Point[]=[[-27.94,-13.84],[24.25,-13.84],[24.25,13.84],[-27.94,13.84]]
  const walls=m.prism(plan,0,86.23,concrete,0x938776)
  for(const i of [0,2]) {
    const wall=walls[i]
    wall.panel(0,49.29,0.18,6.7,0.08,windows(granite,17,2,0.94,0.94,glass))
    wall.panel(0,49.29,7.5,82.91,0.09,windows(concrete,33,18,0.978,0.53,glass,0.77))
    for(let j=0;j<=18;j++){
      const y=7.5+j*4.19
      wall.relief(0,49.44,y,y+0.96,0.41,0xb0a291)
      wall.panel(0,49.5,y+0.92,y+1.04,0.45,steel)
    }
    for (const u of [-25.12,25.12]) wall.relief(u,1.4,0,85.29,0.58,concrete)
    wall.relief(0,52.19,85.77,86.36,0.39,steel)
  }
  for(const [x,w,d,idx] of [[-28.5,1.5,14.9,3],[25.15,2.43,25.12,1],[27.76,3.08,20.67,1]]) {
    const pier=m.box(x,0,w,d,0,85.76,concrete,granite)[idx]
    pier.panel(0,d-1.73,0.19,6.6,0.08,windows(granite,7,2,0.92,0.96,glass))
    if (w<2) continue
    for(const s of [-1,1]) {
      pier.panel(s*5.12,4.68,7.31,83.03,0.13,windows(concrete,3,18,0.95,0.54,glass))
      pier.relief(s*8.26,0.88,0,85.61,0.35,steel)
    }
  }
  m.box(-6.72,1.8,22.12,9.2,86.21,87.78,0x948474)
  equipment(m,14.12,-6.1,86.24,2)
  for (const x of [-19.2,7.42]) m.round(x,0,0.14,86.2,90.2,steel,6)
}
