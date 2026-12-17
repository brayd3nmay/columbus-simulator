import { Masonry, doorway, glass, iron, ledge, pane, slate, stone, trim, type Paint } from './masonry'
import { balconette, portal, shield } from '../plaza/portal'

const copper = 0x7f9498
const bronze = 0x414548
const metal = 0x616c70
const skylight = 0xa1bcc7
const east = Math.PI/2
const litRoom: Paint = { color: 0x497080, finish: 'lit' }

function eastEntrance(m: Masonry) {
  // Triple arched doors under the Grand Reading Room.
  for (let i = -1; i <= 1; i++) portal(m, i*5)
  for (const side of [-1,1]) {
    for (const x of [2.48,7.5,17.5,24.19]) m.uplight(side*x,.86,0,5.38,6.91)
    for (const x of [10,15,21.9,26.6]) pane(m, side*x, 1.25, 0, 1.07, 3.05)
    for (const x of [21.9,26.6]) {
      pane(m, side*x, 6.23, 0, 1.61, 3.25)
      pane(m, side*x, 10.84, 0, 1.61, 3.25)
    }
    m.box(stone, side*19.09, 5.58, .26, 1.42, 9.42, .6)
  }

  m.box(ledge, 0, 5.27, .23, 39.8, .26, .68)
  m.box(trim, 0, 5.54, .29, 39.8, .2, .86)
  m.box(ledge, 0, 14.72, .32, 39.8, .22, .92)
  m.box(stone, 0, 14.96, .21, 40, 1.24, .8)
  m.box(trim, 0, 16.17, .47, 40.1, .2, 1.0)
  for (let i = -3; i <= 3; i++) {
    pane(m, i*5, 5.96, 0, 3.71, 8.48, 5, 7, 0xb1b5b2, litRoom)
    m.box(metal, i*5, 9.74, .12, 3.75, .11, .15)
    m.box(metal, i*5, 12.94, .12, 3.75, .11, .15)
  }
  for (let i = 0; i < 8; i++) {
    const x = (i-3.5)*5
    m.uplight(x,5.78,1.23,3.66,10.8)
    m.drum(trim, x, 5.68, .56, .75, .38, .66, 12)
    m.drum(0xddd6c7, x, 6.03, .56, .6, 8.08, .49, 24)
    m.drum(ledge, x, 6.25, .56, .654, .09, .671, 16)
    m.drum(trim, x, 6.34, .56, .671, .089, .599, 16)
    m.drum(trim, x, 13.911, .56, .533, .121, .559, 16)
    m.drum(ledge, x, 14.08, .56, .54, .3, .7, 12)
    m.box(trim, x, 14.34, .6, 1.52, .37, 1.36)
    for (const s of [-1,1]) {
      m.arc(ledge, x + .56*s, 14.35, 1.31, .21, .21, 0, true)
      m.arc(trim, x + .56*s, 14.35, 1.33, .13, .13, 0, true)
    }
    if (i > 1 && i < 6) shield(m,x)
  }
  balconette(m)
  m.box(ledge,0,15.989,.537,39.9,.127,.7)
  m.box(trim,0,15.058,.422,39.9,.095,.652)
  for (let i=-59;i<=59;i++) m.box(trim,i/3,16.064,.72,.176,.149,.461)
  for (let i = -29; i <= 29; i++) m.box(trim, i, 16.42, .13, .23, .42, .44)
}

function stackTower(m: Masonry) {
  m.frame(.25, -46.15, 0, () => {
    m.box(stone, 0, 19.5, 0, 38.2, 19.95, 17.45)
    m.box(ledge, 0, 35.95, 0, 38.55, .36, 17.8)
    m.box(trim, 0, 39.15, 0, 38.75, .42, 18.05)
    m.roof(slate, 0, 39.57, 0, 38.88, 4.53, 18.15, 26, .25)
    m.box(metal, 0, 44.1, 0, 26.4, .33, .45)
    for (let i = -13; i <= 13; i++) m.drum(metal, i, 44.42, 0, .19, .55, .025, 6)

    for (const s of [0,Math.PI]) m.frame(0, 0, s, () => {
      for (const sign of [-1,1]) {
        for (const x of [6.36,16.59]) m.uplight(x*sign,20.37,8.725,x < 10 ? 7.8 : 5,17.9)
        for (const x of [5.03,8.6,13.1]) {
          const w = x === 5.03 ? 1.16 : 1.93
          const top = x === 5.03 ? 35.49 : 40.89
          if (top > 36) m.box(stone, x*sign, 39.42, 8.26, 2.76, 2.02, 1.54)
          for (let y = 21.22; y < top-1; y += 5.05) {
            pane(m, x*sign, y, y > 36 ? 9.03 : 8.73, w, 4.11, 2, 4)
          }
        }
        for (const x of [5.03,10.87,15.62]) {
          m.arc(0x975b4b, sign*x, 37.72, 8.77, .74, .74, 0, true)
          m.arc(0xbe8a69, sign*x, 37.72, 8.8, .36, .36, .11, true)
        }
        m.box(0x514347, 4.8*sign, 39.41, 7.28, .87, 2.95, 1.76)
        m.box(iron, 4.8*sign, 42.35, 7.28, 1.1, .26, 2.07)
        m.box(stone, 3.07*sign, 20.38, 8.96, .94, 21.8, .89)
      }
      m.box(stone, 0, 20.42, 8.72, 6.48, 21.8, .8)
      for (let i = 0; i < 4; i++) pane(m, 0, 21.16 + 5.18*i, 9.15, 3.88, 4.77, 5, 4, metal, litRoom)
      m.box(ledge, 0, 41.47, 9.17, 7.34, .36, 1.18)
      m.arc(stone, 0, 41.8, 9.45, 3.61, 1.66)
      m.arc(ledge, 0, 41.8, 9.49, 3.65, 1.72, .19)
      for (let i = 0; i < 12; i++) {
        const a = i*Math.PI/12, b = (i+1)*Math.PI/12
        const ax = Math.cos(a)*3.61, bx = Math.cos(b)*3.61
        const ay = 41.8 + Math.sin(a)*1.66, by = 41.8 + Math.sin(b)*1.66
        m.face(metal, [ax,ay,9.46], [ax,ay,0], [bx,by,0], [bx,by,9.46])
      }
      m.frame(19.1, 0, east, () => {
        for (const x of [-6.12,6.12]) m.uplight(x,20.37,0,5.18,15.7)
        for (const x of [-3.85,0,3.85]) {
          if (!x) m.box(stone, 0, 39.4, -.47, 2.57, 2, 1.54)
          for (let j = 0; j < (x ? 3 : 4); j++) pane(m, x, 21.16+j*5.14, j === 3 ? .3 : 0, x ? 1.01 : 1.86, 4.26)
        }
        for (const x of [-7,-3.85,3.85,7]) m.arc(0x9e6456, x, 37.74, .09, .64, .64, 0, true)
      })
    })
  })
}

function atrium(m: Masonry, z: number, depth: number) {
  m.box(iron, 0, 19.66, z, 27.23, .74, depth)
  m.roof(skylight, 0, 20.4, z, 27.16, 2.27, depth, 27.16, 0)
  for (let i = -8; i <= 8; i++) {
    m.roof(metal, i * 1.65, 20.43, z, .09, 2.3, depth, .09, 0)
  }
  m.box(metal, 0, 22.6, z, 27.38, .22, .29)
  for (const side of [-1,1]) {
    m.box(bronze, 15.8*side, 19.47, z, 1.23, 1.67, depth*.9)
    for (let i = -1; i <= 1; i++) m.drum(metal, 15.8*side, 21.06, z+i*3, .65, .77, .7, 8)
  }
}

function westWing(m: Masonry) {
  m.box(stone, 0, 0, -67.52, 64.2, 20.22, 15.04)
  m.box(ledge, 0, 20.16, -67.52, 64.4, .34, 15.3)
  for (const side of [-1,1]) {
    m.box(bronze, side*24.15, 20.5, -67.67, 12.2, 2.3, 10.8)
    m.box(ledge, side*24.15, 22.78, -67.67, 12.41, .21, 11.05)
    m.frame(side*32.1, -67.52, side*east, () => {
      for (let i = -2; i <= 2; i++) {
        const x = i*2.4
        pane(m,x,1.1,0,1.54,2.75)
        pane(m,x,5.35,0,1.54,9.12,2,8)
        pane(m,x,16.03,0,1.54,3.04)
      }
    })
    for (const x of [20.84,24.22,27.58,30.43]) {
      m.frame(side*x, -75.04, Math.PI, () => {
        pane(m,0,1.12,0,1.34,2.74)
        pane(m,0,5.35,0,1.34,9.12,2,8)
        pane(m,0,16.03,0,1.34,3.04)
      })
    }
  }

  // The west reading room follows the bend of the walkway.
  m.frame(0, -34.91, Math.PI, () => {
    for (let i = -5; i <= 5; i++) {
      const radius = 54, step = .081
      const w = 2*radius*Math.tan(step/2)
      m.frame(0, 0, i*step, () => {
        m.box(stone, 0, 0, radius-7.1, w+.03, 6.25, 14.2)
        if (i) pane(m, 0, .77, radius, 1.9, 4.84, 2, 4)
        else doorway(m, 0, .03, radius, 3.25, 4.09)
        m.box(glass, 0, 6.19, radius-6.82, w+.04, 10.9, 14.14)
        m.box(metal, 0, 6.91, radius-6.84, w+.06, .31, 14.71)
        m.box(metal, 0, 17.07, radius-6.83, w+.06, .47, 14.65)
        m.box(skylight, 0, 17.51, radius-5.79, w+.02, .26, 12.2)
        for (let j = 0; j < 3; j++) {
          m.panel(m.windowLight(), 0, 7.22 + j*3.24, radius+.34, w, 3.2, .22)
          m.box(metal, 0, 7.2 + j*3.24, radius+.35, w+.12, .16, .22)
        }
        for (let j = 1; j <= 12; j++) m.box(iron,0,7.34+j*.77,radius+.44,w+.12,.083,.14)
        for (const x of [-w/2,0]) m.box(metal, x, 7.12, radius+.45, .07, 10.08, .15)
        m.drum(ledge, -w/2, 6.18, radius-.18, .17, .78, .17, 8)
        if (Math.abs(i) <= 3) {
          m.box(glass, 0, 17.76, 41.6, 3.68, 2.5, 6.16)
          for (let j = 0; j < 4; j++) m.box(metal,0,17.95+j*.77,44.71,3.76,.13,.2)
        }
      })
    }
  })
}

export function thompsonLibrary() {
  const m = new Masonry()
  m.box(stone, 0, 0, -30, 61, 17.23, 60)
  m.box(ledge, 0, 0, -30.25, 61.52, .82, 60.4)
  for (const side of [-1,1]) m.box(ledge, side*18.88, 0, 0, 23.76, .82, .54)
  m.box(ledge, 0, 5.32, -30, 61.32, .18, 60.32)
  m.box(trim, 0, 16.78, -30, 61.83, .42, 60.83)
  m.box(ledge, 0, 17.16, -30, 61.42, .35, 60.42)
  m.roof(copper, 0, 17.51, -30, 61.74, 2.71, 60.74, 50.2, 49.2)
  m.box(0xccc6b9, 0, 20.21, -30, 50.25, .09, 49.25)
  for (let i = -24; i <= 24; i++) {
    m.face(metal,[i,17.54,.37],[i+.046,17.54,.37],[i+.046,20.28,-5.37],[i,20.28,-5.37])
    for (const side of [-1,1]) m.frame(0,-30,side*east, () => {
      m.face(metal,[i,17.54,30.87],[i+.046,17.54,30.87],[i+.046,20.28,25.1],[i,20.28,25.1])
    })
  }
  for (const x of [-13.4,13.4]) m.box(bronze,x,20.28,-13,.22,.13,16)
  m.box(bronze,0,20.28,-13.72,49.7,.13,.2)
  for (const side of [-1,1]) {
    m.frame(side*30.5, -30, side*east, () => {
      for (let i = -5; i <= 5; i++) {
        pane(m,i*5.19,1.28,0,1.33,3.07)
        pane(m,i*5.19,6.2,0,2.75,8.15,4,6,metal)
        m.box(ledge,i*5.19,14.55,.12,3.41,.35,.35)
      }
      for (let i = -4; i <= 4; i++) {
        m.box(stone,i*5.19+2.59,5.52,.22,1.06,10.95,.61)
        m.box(trim,i*5.19+2.59,14.91,.27,1.55,.42,.72)
      }
    })
    for (const z of [-17,-34,-50]) {
      m.box(bronze, side*21, 20.14, z, 3.53, 1.12, 2.6)
      m.box(iron, side*21, 21.18, z, 4.1, .31, 3.16)
    }
  }
  eastEntrance(m)
  westWing(m)
  atrium(m,-28.08,13)
  atrium(m,-64.8,14.64)
  const library=m.build('Thompson Library', -203.955, -1590.49, east+.149)
  // Only the solid tower shell is replaced by the walkable reading room.
  // The lower wings and atrium roofs stay visible through its windows.
  const tower=new Masonry()
  stackTower(tower)
  library.add(tower.build('Thompson book tower',0,0,0))
  return library
}
