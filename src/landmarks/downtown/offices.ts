import { lit, Masonry, rect, Wall, windows } from './masonry.ts'
import { doors, equipment } from './riverfront.ts'

const glass = 0x1f344f, zinc = 0x726e67, steel = 0x83909b, bone = 0xdbceb6
const black = 0x18202a, brass = 0xb68e59, dark = 0x302e31
const amber = lit(bone,0xcf9a62)
const fin = lit(bone,0x46372a,0x27232a)

// The bank and its neighbor on State Street share a stone palette. The
// tower's projecting blue bays rise through the lower and upper setbacks.
// https://www.skyscrapercenter.com/building/fifth-third-center/23538
export function fifthThird(m: Masonry) {
  const core=m.prism(rect(-0.17,1.18,21.48,42.46,1.58),0,79.84,bone,zinc)
  for(const [i,wall] of core.entries()){
    const front=i%4===0
    const width=wall.length-0.42
    const count=front?8:Math.round(width/1.85)
    wall.panel(0,width,0.15,8.93,0.07,windows(black,count,2,0.94,0.94,glass))
    wall.panel(0,width,9.31,77.67,0.09,windows(bone,count,18,0.74,0.76,glass,0.92))
    if(i%2===1) continue
    for(let j=0;j<=count;j+=2) wall.relief((j/count-0.5)*width,0.49,0,80.49,0.39,fin)
    wall.relief(0,wall.length,8.84,9.35,0.41,bone)
    wall.relief(0,wall.length,77.61,78.26,0.44,amber)
  }
  const shaft=m.prism(rect(-0.17,-2.85,15.26,39.26,3.42),0,83.32,bone,zinc)
  for(const i of [0,1,7]) {
    const wall=shaft[i]
    const n=i===0?4:2, w=wall.length/n
    wall.panel(0,wall.length,1.27,77.65,0.14,windows(bone,n,20,0.78,0.72,glass))
    for (let j=0;j<n;j++) {
      const u=(j+0.5-n/2)*w
      wall.panel(u,w-0.41,i===0?9.27:21.41,61.73,0.2,
        windows(black,2,i===0?14:11,0.95,0.91,glass,0.78))
      wall.panel(u,w-0.41,63.05,75.78,0.22,windows(black,2,3,0.96,0.87,glass))
      wall.relief(u-w/2,0.386,0,83.43,0.33,fin)
    }
    wall.relief(0,wall.length,61.68,62.63,0.36,fin)
    wall.relief(0,wall.length,75.86,76.52,0.33,fin)
    wall.panel(0,wall.length-0.27,77.04,81.13,0.18,windows(bone,n,1,0.74,0.89,glass))
    wall.relief(0,wall.length,82.3,83.2,0.44,amber)
  }
  const front=shaft[0]
  front.relief(0,7.13,0,9.59,0.34,brass)
  const portal=m.box(-0.17,-22.79,6.48,0.24,0,8.57,black)[0]
  portal.panel(0,6.16,0.2,8.26,0.09,windows(black,4,3,0.91,0.92,glass))
  doors(portal,4.77)
  portal.label('21 EAST STATE',5.43,5.52,0.91,0.26,'#e5bc7b')
  front.pediment(0,8.43,83.28,87.21,0.04,fin)
  front.cornice(0,8.48,83.29,3.94,0.19,amber)
  front.disk(0,82.63,1.59,0.25,black)
  m.loft(rect(-0.16,-17.14,8.41,10.62),rect(-0.16,-17.14,0.18,10.62),83.27,87.23,zinc)
  const screen=m.prism(rect(-0.16,-1.44,11.94,32.67,1.94),83.31,91.91,dark,zinc)
  for(const wall of screen){
    const w=wall.length, bays=Math.max(1,Math.round(w/2.31))
    wall.panel(0,w,83.54,91.79,0.088,windows(black,3*bays,3,0.63,0.97,0x191d26,0.03))
    for(let j=0;j<bays;j++) wall.relief((j/bays-0.5)*w,0.15,83.22,92.24,0.33,black)
    for(const y of [84.1,87.66,91.86]) wall.relief(0,w,y,y+0.25,0.32,black)
  }
  for(const i of [2,6]){
    screen[i].label('FIFTH THIRD BANK',88.93,18.89,2.68,0.43,'#ecf7ff')
  }
}

export function beggs(m:Masonry) {
  const walls=m.box(0,0,35.61,24.34,0,46.73,bone,zinc)
  const high=55.42
  m.loft(rect(0,0,35.67,24.41),rect(0,0,31.36,19.97),46.7,high,windows(black,17,3,0.96,0.97,0x15477f,0.64),zinc)
  for(const [i,wall] of walls.entries()) {
    const bays=i%2===0?7:5
    const unit=(wall.length-0.35)/bays
    wall.panel(0,wall.length-0.22,0.2,7.17,0.092,windows(black,bays*3,2,0.96,0.96,glass))
    for(let j=0;j<bays;j++) {
      const u=(j+(1-bays)/2)*unit
      wall.panel(u,unit-0.42,7.62,46.63,0.072,windows(bone,2,10,0.68,0.66,glass,0.92))
    }
    for(let j=0;j<=bays;j++){
      const u=(j-bays/2)*unit
      wall.relief(u,0.75,7.08,46.88,0.41,fin)
      wall.relief(u,1.14,0,7.12,0.76,bone)
      wall.relief(u,1.24,6.56,7.45,0.88,fin)
      const [x,z]=wall.at(u,0.19)
      m.loft(rect(x,z,0.75,0.75),rect(x*0.879,z*0.822,0.65,0.65),46.82,55.71,fin)
    }
    wall.relief(0,wall.length,7.37,7.61,0.85,fin)
    wall.relief(0,wall.length,46.25,46.75,0.51,amber)
  }
  doors(walls[0],3.78)
  m.loft(rect(0,0,12.42,12.06),rect(0,0,8.26,7.93),high-0.01,59.91,0xc8bfac)
  equipment(m,10.51,2.43,high)
  equipment(m,-10.51,-2.43,high)
}

// The 150 E Gay tower has a precast waffle-grid frame with a notch at
// each corner. Project the column lines to preserve the deep set windows.
export function continentalTower(m:Masonry) {
  const limestone=0xc4b9a2, bronze=0x4d3b37
  const box=m.box(0,0,43.26,37.83,0,106.08,limestone,zinc)
  for (const [i,wall] of box.entries()) {
    const n=i%2===0?14:12, span=wall.length/n
    const face=wall.at(-wall.length/2,1.48)
    const offset=new Wall(m,face,wall.at(wall.length/2,1.48))
    wall.relief(0,wall.length,9.85,106.09,1.48,limestone)
    offset.panel(0,wall.length,10.19,105.34,0.075,windows(limestone,n,25,0.73,0.68,glass,0.88))
    wall.panel(0,wall.length,0.24,9.87,0.12,windows(bronze,n*2,3,0.95,0.96,0x386072,0.84))
    for(let j=0;j<=n;j++) {
      const u=(j-n/2)*span
      if(j%2===0) wall.relief(u,0.83,0,10.22,1.86,limestone)
      offset.relief(u,0.49,10.11,106.32,0.26,lit(limestone,0x322721,0x272324))
    }
    offset.relief(0,wall.length,9.92,10.33,0.38,fin)
    offset.relief(0,wall.length,105.4,106.11,0.39,fin)
    offset.panel(0,wall.length-2.05,8.07,9.78,0.01,windows(bronze,n*3,1,0.86,0.95,black,0.11))
  }
  const entry=box[2]
  doors(entry,4.79,3.07)
  entry.relief(3.07,6.34,4.43,4.79,3.67,bronze)
  entry.panel(3.07,6.17,4.45,4.54,3.71,amber)
  // Tenant window facing Gay Street. The market has a permit, but was
  // still listed as forthcoming in the December 2026 Columbus Navigator.
  const placard=new Wall(m,entry.at(-20.94,0.23),entry.at(-16.12,0.23))
  placard.panel(0,4.35,1.23,2.85,0.02,0x8b2e28)
  placard.label('TORO MEAT MARKET',2.31,4,0.59,0.051,'#f6e7cb')
  placard.label('COMING SOON',1.71,2.91,0.47,0.051,'#f6e7cb')
  const sign=m.box(-7.6,20.91,2.51,0.39,0,3.39,bronze)[2]
  sign.label('CONTINENTAL',1.77,2.22,0.36,0.06,'#f5c077','Georgia, serif')
  sign.label('TOWER',1.34,1.31,0.39,0.06,'#f5c077','Georgia, serif')
  sign.label('150 E GAY STREET',0.54,1.82,0.23,0.06,'#e9b26d')
  for(let i=-3;i<=3;i++)sign.brace(i*0.18,2.24,i*0.18,3.09,0.1,0.076,brass)
  m.box(-3.18,-1.89,19.86,17.81,106.04,108.37,0x908880)
  for (const x of [-9.69,6.91]) equipment(m,x,12.04,106.11,3)
}

// White marble piers and continuous dark glass at 250 E Broad.
// https://www.250eastbroad.com/
export function midland(m:Masonry) {
  const pearl=0xe2e5e2, navy=0x121d33
  const core=m.box(0,0,52.82,21.42,0,85.38,pearl,zinc)
  for(const [i,wall] of core.entries()) {
    const bays=i%2===0?7:3, span=(wall.length-0.61)/bays
    wall.panel(0,wall.length-0.51,0.16,6.05,0.11,windows(black,4*bays,2,0.95,0.96,glass))
    wall.panel(0,wall.length-0.51,10.83,79.91,0.13,windows(navy,4*bays,18,0.97,0.74,navy,0.71))
    for (let j=0;j<bays;j++) {
      const u=(j+(1-bays)/2)*span
      for (const s of [-1,1]) {
        const start=u+s*(span/2-0.69)
        wall.brace(start,79.85,start-s*0.78,80.66,0.79,0.14,pearl)
        wall.panel(u+s*span*0.38,0.11,10.89,79.96,0.15,navy)
      }
      wall.lamp(u,6.15,0.68,5.84,0xffca86,0.13)
    }
    for(let j=0;j<=bays;j++){
      const u=(j-bays/2)*span
      wall.relief(u,0.97,0,85.38,0.51,lit(pearl,0x3a3330,0x272c3b))
      wall.relief(u,1.24,0,6.21,0.57,pearl)
    }
    wall.relief(0,wall.length,6.19,10.87,0.49,pearl)
    wall.relief(0,wall.length,79.87,85.44,0.49,lit(pearl,0x353539,0x2f3b55))
  }
  doors(core[2],5.11)
  core[2].label('250 EAST BROAD STREET',8.56,12.61,1.01,0.62,'#393c41')
  m.box(5.04,0,19.06,13.04,85.33,87.16,steel)
  equipment(m,-16.39,0,85.4,3)
}

// The Encova tower faces Broad, with the low office podium to its south.
export function encova(m:Masonry) {
  const charcoal=0x3b393b, frame=0x68686a
  const walls=m.box(0,-27.06,40.12,25.86,0,87.2,charcoal,steel)
  for(const [i,wall] of walls.entries()){
    const bays=i%2===0?4:3, w=(wall.length-0.64)/bays
    wall.panel(0,wall.length,0.17,5.43,0.11,windows(black,bays*5,2,0.96,0.92,glass))
    wall.panel(0,wall.length,5.82,80.57,0.12,windows(charcoal,bays*6,19,0.94,0.72,0x212931,0.71))
    for(let j=0;j<=bays;j++) {
      const u=(j-bays/2)*w
      const entrance=i===0 && j===2
      wall.relief(u,0.86,entrance?5.69:0,87.23,0.41,lit(frame,0x675244,0x181e27))
      if(!entrance)wall.relief(u,1.11,0,6.23,0.48,0xc2b5a3)
    }
    wall.panel(0,wall.length,5.46,5.86,0.16,frame)
    wall.relief(0,wall.length,80.78,82.41,0.24,black)
    wall.panel(0,wall.length,82.56,86.57,0.09,windows(charcoal,Math.floor(wall.length/0.43),1,0.77,0.93,black,0))
    wall.relief(0,wall.length,86.83,87.23,0.45,frame)
    if(i===0 || i===1) {
      const u=i===0?8:-2
      const brand=new Wall(m,wall.at(u-9,0.7),wall.at(u+9,0.7))
      wall.relief(u,18.2,81.37,87.03,0.64,charcoal)
      brand.label('encova',84.28,15.92,4.47,0.04,'#faf9f0')
      brand.brace(3.21,85.81,4.27,83.62,0.57,0.1,lit(0x2ebbc1,0x18c1ce))
      brand.brace(4.21,83.66,5.54,86.09,0.54,0.12,lit(0x2ebbc1,0x18c1ce))
    }
  }
  const door=walls[0]
  doors(door,6.6)
  door.relief(0,8.36,4.57,4.88,1.62,frame)
  door.relief(4.56,2.19,1.44,2.2,0.22,charcoal)
  const directory=new Wall(m,door.at(3.45,0.24),door.at(5.67,0.24))
  directory.label('MOTORISTS CAFE',1.95,1.93,0.29,0.02,'#f5dfbd')
  directory.label('LOBBY',1.64,0.98,0.2,0.02,'#d7cfbd')
  m.box(0,-27.76,21.47,11.41,87.17,89.32,0xb5b7b7)
  equipment(m,-14.73,-22.67,87.19)
  const terrace=m.box(0,10.58,39.86,49.79,0,10.42,frame,zinc)
  for(const wall of terrace)wall.panel(0,wall.length-0.77,0.42,10.14,0.11,
    windows(frame,Math.floor(wall.length/2.22),3,0.94,0.62,glass))
  m.box(12.63,34.97,15.52,10.29,0,11.04,frame)
  m.box(-13.72,34.17,6,9.98,0,10.51,steel)
  equipment(m,6.41,26.91,10.43,3)
}
