import { cafeDirectory } from './shops.ts'
import { lit, Masonry, rect, windows, type Point, type Wall } from './masonry.ts'

const metal = 0x424451, screen = 0x222d3c, roof = 0x777a80
const warm = lit(0xecc28a, 0xffc273), red = lit(0xaa2733, 0xff2e23)

export function plant(m: Masonry, x: number, z: number, height: number, count = 3) {
  m.box(x, z, 4.45 * count + 1, 5.6, height, height + 1.68, 0x63686a, 0xa1a3a3)
  for (let j = 0; j < count; j++) {
    const cx = x + (j - (count - 1) / 2) * 4.45
    m.round(cx, z, 1.98, height + 1.68, height + 2.34, 0x929693)
    m.round(cx, z, 1.74, height + 2.34, height + 2.43, 0x353836)
    m.round(cx, z, 0.28, height + 2.43, height + 2.59, 0xb2b5b6)
  }
}

function rooftopBeacons(m: Masonry, halfWidth: number, halfDepth: number, height: number) {
  for (const x of [-halfWidth, halfWidth]) for (const z of [-halfDepth, halfDepth]) {
    m.round(x, z, 0.13, height, height + 0.74, metal, 6)
    m.halos.add(x, height + 1.24, z, 4.4, 0xff3123, 0.58)
    m.round(x, z, 0.32, height + 0.74, height + 1.36, red, 8)
  }
}

// The Broad Street entrance is cut back under the pink granite tower.
// A two-storey glass corner projects over the east end of the colonnade.
function rhodesEntrance(m: Masonry, granite: number) {
  const tinted = windows(0x272524, 4, 2, 0.969, 0.984, 0x243935, 0.43)
  const stone = lit(granite,0x725346,0x39272c)
  const recess = m.box(0,-2.7,45.15,39.75,0,20.2,granite)
  const wall = recess[2]
  wall.panel(-4.55,34.82,0.03,8.46,0.19,windows(0x292a27,11,2,0.95,0.94,0x293e47,1.21))
  wall.panel(-3.22,6.9,0.14,3.38,0.24,windows(metal,5,1,0.9,0.96,0x1f3a44,1.87))
  for (const side of [-1,1]) {
    wall.relief(-3.21+side*2.64,0.21,0,3.47,0.34,0x837264)
    wall.lamp(-3.21+side*2.64,3.41,0.46,5,0xffb569,0.27)
  }
  m.box(-17.51,19.68,10.12,5.79,0,20.38,stone)
  m.box(0,19.68,45.15,5.79,17.99,20.58,granite)
  for (const u of [-6.85,3.56,16.54]) {
    const width = u>10?11.89:10.03
    const pane = m.box(u,19.64,width,5.19,7.11,18.06,tinted)
    m.box(u,19.64,width+0.13,5.34,6.22,7.12,0x453c39)
    pane[2].relief(0,width,12.96,13.07,0.04,0x2b302f)
    for (let k=-1;k<=1;k++) pane[2].relief(k*width/4,0.076,7.14,18.04,0.07,0x49443e)
  }
  for (const x of [-12.22,-1.54,9.69,20.62]) {
    m.box(x,19.51,1.77,2.8,0,6.54,stone)
    if(x<15)m.box(x,19.76,0.59,5.63,6.54,18.17,granite)
  }
  const canopy = m.box(3.36,21.87,12.65,5.73,9.91,14.49,stone)[2]
  m.box(3.36,21.82,12.65,5.64,6.11,6.82,stone)
  for (const u of [-5.27,5.27]) {
    m.box(3.36+u,21.88,2.12,5.71,6.03,10.02,stone)
    m.box(3.36+u,20.77,2.05,3.58,0,6.22,stone)
    canopy.lamp(u,5.97,0.23,6.4,0xffba67,0.23)
  }
  canopy.panel(0,8.39,6.82,9.91,-0.67,0x72574b)
  canopy.label('RHODES STATE OFFICE TOWER',6.48,7.51,0.46,0.05,'#f3e5cb')
}

export function rhodes(m: Masonry) {
  const granite = 0xc9aba2
  rhodesEntrance(m,granite)
  const shaft = m.box(0,0,45.15,45.15,20.11,180.6,granite,roof)
  for (const wall of shaft) {
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 11.15
      wall.panel(x,10.91,26.02,166.82,0.1,windows(granite,6,34,0.961,0.60,0x1b2530,0.84))
      wall.panel(x,10.84,167.44,176.72,0.13,0x1d1920)
      wall.panel(x,10.84,20.47,25.54,0.12,0x24222a)
      for (const h of [20.47,167.44]) wall.relief(x,10.83,h-0.32,h,0.54,0x967970)
    }
    for (let j=-2;j<=2;j++) {
      wall.relief(j*11.15,0.28,25.51,167.56,0.19,0xcbb3aa)
      for (const [low,high] of [[20.13,25.6],[167.11,176.98]]) {
        wall.relief(j*11.15,0.48,low,high,0.73,granite)
      }
    }
    wall.relief(0,45.5,176.76,180.7,0.61,lit(granite,0x462b23,0x21161c))
  }
  // Two external service cores at the north and east edges of the office floors.
  for (const [x, z, w, d, h, front] of [
    [0, -28.11, 44.7, 11.2, 190.2, 0], [28.9, -6, 12.68, 33.66, 186.3, 1],
  ]) {
    const core = m.box(x, z, w, d, 0, h - 6, granite, roof)
    const face = core[front]
    face.panel(-3, 5.1, 14.69, h - 12, 0.14, windows(metal, 3, 37, 0.92, 0.9, 0x233243, 0.44))
    face.relief(1.3, 0.37, 0.2, h - 6, 0.39, lit(0xd0ad9f, 0x47332b, 0x151823))
    face.panel(7.4, 1.44, 65.1, 159.7, 0.09, windows(granite, 1, 22, 0.62, 0.42, 0x1b2531))
    m.box(x,z,w*0.76,d*0.76,h-6,h,granite,roof)
    if (front===1) {
      const south=core[2]
      south.panel(-1.93,1.05,18.76,74.9,0.12,windows(granite,1,11,0.53,0.39,0x151a21))
      south.panel(-1.93,4.03,80.35,170.86,0.11,windows(metal,2,23,0.97,0.952,0x17212d,0.33))
      south.relief(-4.24,0.44,18.31,180.36,0.48,0xdbc3b9)
      south.relief(0.37,0.57,80.26,171.09,0.48,0xdbc3b9)
    }
  }
  m.box(27.95, -28.07, 13.26, 11.18, 0, 173.2, granite)
  m.box(-15.27,1.8,10.28,31.9,180.6,181.48,0x7c776d,screen)
  for (let i=0;i<6;i++) {
    const z=-10.9+i*5.04
    m.round(-15.27,z,2.42,181.48,182.12,0xa49e96,12)
    m.round(-15.27,z,2.09,182.12,182.24,0x414648,12)
    m.round(-15.27,z,0.43,182.24,182.37,0xaaa9a5,8)
  }
  for (const x of [-2, 6]) m.box(x, 3.8, 1.4, 10.2, 180.61, 180.74, 0xe6c968)
  m.box(2, 3.8, 7, 1.36, 180.61, 180.73, 0xe6c968)
  for (const sign of [-1, 1]) {
    m.box(2 + 11 * sign, 3.8, 0.36, 22.35, 180.61, 180.72, 0xe8c96e)
    m.box(2, 3.8 + 11 * sign, 21.94, 0.36, 180.61, 180.72, 0xe8c96e)
  }
  for (let i = 0; i < 3; i++) m.round(-8.48, -28.1, 4.64, 192 + i * 3.09, 192.42 + i * 3.09, metal, 16)
  for (let i = 0; i < 10; i++) {
    const angle = i * Math.PI / 5
    const x = -8.48 + 4.05 * Math.cos(angle), z = -28.1 + 4.05 * Math.sin(angle)
    m.round(x, z, 0.15, 190.2, 202.5, metal, 6)
    m.round(x, z, 0.24, 199.4, 203.5, 0xd6ddda, 6)
  }
  m.round(-8.48, -28.1, 0.28, 190.2, 205.61, metal, 8)
  m.halos.add(-8.48, 206.17, -28.1, 6.34, 0xff2b29, 0.62)
  m.round(-8.48, -28.1, 0.39, 205.61, 206.4, red, 8)
  rooftopBeacons(m, 21.83, 21.83, 180.7)
}

export function huntington(m: Masonry) {
  const granite = 0xad8277, darkGlass = 0x285679
  const main = m.box(0, 0, 36.78, 17.52, 0, 147.62,
    windows(0x192433, 9, 35, 0.983, 0.949, darkGlass, 0.41), roof)
  for (const i of [1, 3]) {
    const wall = main[i]
    for (const y of [26, 65, 104, 141]) {
      wall.lamp(0,y + 0.46,0.91,12.14,0x8cc5ef,0.073)
      wall.relief(0, 17.66, y, y + 0.68, 0.8, metal)
      wall.relief(0, 17.66, y + 5.68, y + 6.35, 0.8, metal)
      for (let j = -1; j <= 1; j++) {
        const u = j * 5.72
        wall.brace(u - 2.86, y + 0.23, u + 2.86, y + 6.04, 0.59, 0.84, lit(0xa6a3a2,0x596978))
        wall.brace(u - 2.86, y + 6.04, u + 2.86, y + 0.23, 0.59, 0.86, lit(0x938675,0x596978))
      }
    }
    for (let k=-4;k<=4;k++) wall.relief(k*1.94,0.071,5.12,147.61,0.14,metal)
    wall.panel(0,17.48,0.08,5.14,0.18,windows(metal,9,2,0.96,0.96,0x384434,0.95))
    if (i===1) {
      // Recessed brass-framed entrance, under the long glass canopy.
      const canopy = m.box(24.25,0,11.9,28.12,4.47,4.71,0x698c96,0x82a5b3)[1]
      canopy.label('H U N T I N G T O N   C E N T E R',4.66,11.84,0.73,0.15,'#fff1d0')
      for (let j=-6;j<=6;j++) {
        m.box(24.23,j*2.29,11.87,0.082,4.39,4.76,0x565960)
        if (Math.abs(j)===3 || Math.abs(j)===6) {
          m.round(29.11,j*2.29,0.092,0,4.56,0xc2c6bd,8)
          canopy.lamp(j*2.29,4.28,0.12,6.5,0xffcc94,0.14)
        }
      }
      for (let j=-1;j<=1;j++) {
        m.round(19.01,j*3.45,1.48,0,3.18,windows(metal,1,1,0.93,0.96,darkGlass,1.13),12)
        m.round(19.01,j*3.45,1.52,3.18,3.51,lit(0xa88955,0xbb773b),12)
      }
    }
  }
  for (const sign of [-1, 1]) {
    for (const [z, w, d, h] of [[11.05, 42.4, 4.64, 151.84], [15.69, 48.17, 4.7, 154.06]]) {
      const links=m.box(0,sign*z,w,d,0,h,windows(0x332f33,2,37,0.975,0.96,darkGlass,0.38),roof)
      if ((sign<0&&z>13)||(sign>0&&z<13)) cafeDirectory(links[1],sign<0)
      for (const i of [1,3]) for(let j=1;j<37;j++){
        const y=h*j/37
        links[i].relief(0,d,y-0.19,y+0.16,0.18,granite)
      }
    }
    const wing = m.box(0, sign * 22.72, 55.44, 9.43, 0, 156.06, granite, roof)
    const exterior = wing[sign > 0 ? 2 : 0]
    for (const wall of wing) {
      const bays = wall.length > 19 ? 21 : 3
      wall.panel(0, wall.length - 0.8, 5.63, 151.96, 0.13,
        windows(granite, bays, 35, 0.57, 0.71, 0x334b63, 0.93))
      wall.panel(0, wall.length - 0.8, 0.31, 5.54, 0.13, windows(granite, bays, 1, 0.85, 0.93))
    }
    exterior.relief(0, 2.82, 5.41, 154.24, 0.24, granite)
    exterior.relief(0, 54.56, 151.97, 156.06, 0.33, 0x926c5d)
    for (const s of [-1,1]) {
      const center=s*12.06
      m.box(center,sign*22.69,17.43,1.02,156.06,156.61,metal)
      for (let j=-3;j<=3;j++) m.box(center+j*2.83,sign*22.69,0.11,1.82,156.18,157.17,0x918a81)
    }
  }
  rooftopBeacons(m, 26.77, 26.54, 156.06)
  m.box(-34.9, -0.03, 14.2, 34.13, 0, 8.9, windows(granite, 9, 2, 0.92, 0.7))
  m.box(0.03, -34.5, 8.86, 14.16, 0, 7.1, darkGlass)
}

function riffeClock(wall: Wall) {
  wall.disk(0, 15.26, 2.58, 0.21, 0x805e40)
  wall.disk(0, 15.26, 2.31, 0.28, lit(0xf8e4c9, 0xffd293))
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, s = Math.sin(a), c = Math.cos(a)
    wall.brace(s * 1.77, 15.26 + c * 1.77, s * 2.1, 15.26 + c * 2.1, 0.13, 0.33, metal)
  }
  wall.brace(0, 15.26, 1.48, 16.2, 0.11, 0.35, screen)
  wall.brace(0, 15.26, -1.1, 15.93, 0.17, 0.37, screen)
}

export function riffe(m: Masonry) {
  const pink = 0xd8b5a3, glass = 0x285772, copper = 0x629186
  const body = m.prism(rect(0, 1.34, 60.8, 39.9, 9.45), 0, 123.38, pink, roof)
  for (const [i, wall] of body.entries()) {
    const w = wall.length
    wall.panel(0, w - 0.39, 8.2, 122.37, 0.08,
      windows(pink, Math.round(w / 1.92), 25, 0.91, 0.51, glass, 0.86))
    for (let j = 0; j < 25; j++) {
      const y = 8.22 + j * 4.56
      wall.panel(0, w, y, y + 0.21, 0.15, 0x836b60)
    }
    if (i !== 0 && i !== 4) {
      wall.relief(0, w * 0.43, 1, 122.37, 0.19, windows(metal, 5, 29, 0.936, 0.775, glass, 0.35))
      for (const u of [-1, 1]) wall.relief(u * w * 0.27, 0.97, 1, 123.09, 0.26, pink)
    }
  }
  const top = m.prism(rect(0, 1.34, 56.35, 37.2, 8.13), 123.38, 139.58, pink, roof)
  for (const [i, wall] of top.entries()) {
    const w = wall.length
    wall.panel(0, w - 0.42, 123.75, 138.95, 0.1, windows(pink, Math.round(w / 2.1), 4, 0.73, 0.64, glass))
    if (i % 2 === 1) {
      wall.panel(0, w * 0.42, 123.76, 136.75, 0.17, windows(metal, 4, 4, 0.91, 0.94, glass))
      wall.relief(0, 0.5, 123.88, 136.91, 0.27, pink)
    }
    wall.lamp(0,139.41,0.47,10.24,0xffb561,0.12)
    wall.panel(0, w, 139.05, 139.54, 0.29, warm)
  }
  m.loft(rect(0,1,47.1,31.1),rect(0,1,23.1,13.9),139.58,153.5,lit(copper,0x426355,0x17282b))
  m.loft(rect(0,1,19.61,35.37),rect(0,1,7.31,29.37),139.57,149.12,copper)
  // The low arts center wraps the tower. The glazed clock pavilion turns
  // the corner of High and State Streets.
  m.box(-51, -2.3, 53, 37, 0, 19.3, windows(pink, 12, 4, 0.79, 0.44), roof)
  const base: Point[] = [[-10.1,-52.1],[42.2,-52.1],[51.44,-42.9],[51.44,-9.9],[42.2,-0.56],[30.6,-0.56],[-10.1,-18.9]]
  const podium = m.prism(base, 0, 14.57, pink, copper)
  for (const wall of podium) {
    const bays = Math.max(3, Math.round(wall.length / 2.19))
    wall.panel(0, wall.length - 0.46, 0.35, 4.5, 0.08, windows(pink, bays, 1, 0.8, 0.92, glass, 1.59))
    wall.panel(0, wall.length - 0.46, 6.1, 9.9, 0.08, windows(metal, bays, 1, 0.95, 0.94, glass, 0.91))
    for (const y of [4.96, 10.25, 13.04]) wall.relief(0, wall.length, y, y + 0.27, 0.33, 0x9d7663)
    wall.lamp(0,14.25,0.54,8.85,0xffbe74,0.135)
    wall.relief(0, wall.length, 14.1, 14.58, 0.22, warm)
  }
  m.loft(base, base.map(([x,z]) => [x * 0.66 + 7.8, z * 0.64 - 10.32]), 14.56, 18.08, copper)
  const pavilion = m.prism(rect(38.92, 8.47, 16.74, 16.74, 4.87), 0, 17.34, pink)
  for (const [i, wall] of pavilion.entries()) {
    wall.panel(0, wall.length - 0.3, 0.5, 10.42, 0.11, windows(metal, 4, 2, 0.92, 0.89, glass, 1.29))
    for (const h of [11.01, 13.14, 16.91]) wall.panel(0, wall.length, h, h + 0.29, 0.15, 0x886c5d)
    if (i === 3 || i === 2 || i === 4) riffeClock(wall)
  }
  m.round(38.92, 8.47, 9.16, 17.34, 22.58, copper, 8, 0.54)
  m.round(38.92, 8.47, 0.14, 22.58, 24.78, metal, 8)
}

export function oneColumbus(m: Masonry) {
  const pink = 0x966e65, glass = 0x4e7998
  const slab = m.box(0, -1.41, 55.8, 28.43, 0, 72.91, windows(pink, 22, 17, 0.95, 0.62, glass, 0.81))
  for (const i of [1, 3]) slab[i].relief(0, 2.02, 0, 72.95, 0.14, pink)
  const fins = (extent: number, low: number, high: number) => {
    for (let i = -extent; i <= extent; i++) {
      const x = 6.16 * i + 0.38
      m.prism([[x - 3.08, 12.69], [x + 3.08, 12.69], [x, 15.5]], low, high,
        windows(0x694e50, 2, Math.round((high - low) / 4.3), 0.98, 0.91, glass, 0.58), roof)
    }
  }
  fins(2, 0, 97)
  fins(1, 97, 101)
  fins(0, 101, 105)
  for (const sign of [-1,1]) {
    m.prism(rect(sign * 22, 9.45, 11.72, 12.1, 2.39), 0, 93, windows(pink, 6, 22, 0.94, 0.48, glass), roof)
  }
  for (const [w, from, to] of [[55.8,72.91,97],[43.85,97,101],[31.3,101,105],[25.6,105,111.6]]) {
    const half = w / 2, inset = Math.max(0.24, half - 12.73)
    const pentagon: Point[] = [[-half,-15.55],[half,-15.55],[half,0],[inset,12.78],[-inset,12.78],[-half,0]]
    const tier = m.prism(pentagon, from, to, 0x66616b, roof)
    for (const wall of tier) {
      wall.panel(0, wall.length, from, to - 0.29, 0.06, windows(pink, Math.max(1, Math.round(wall.length / 2.58)),
        Math.max(1, Math.round((to - from) / 4.24)), 0.975, 0.92, glass, 0.69))
      wall.panel(0, wall.length, to - 0.27, to, 0.09, lit(pink, 0x7ec9fe))
    }
    if (to === 111.6) tier[0].label('U.S. Bank', 108.52, 15.48, 3.9, 0.32)
  }
}
