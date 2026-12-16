import { Masonry, brick, doorway, iron, lamp, pane, rubble, slate, type Paint } from './masonry'

const band = 0x6b483e
const rock: Paint = { color: 0x997261, finish: 'rubble' }
const terraCotta = 0xa3533d

function portal(m: Masonry) {
  m.box(rock,0,0,0,26.97,1.58,.44)
  m.box(rubble,0,1.58,0,26.95,5.09,.34)
  m.box(band,0,6.61,0,27.1,.26,.61)
  m.box(rock,0,5.24,0,26.83,.61,.42)
  for (let i = 0; i < 8; i++) {
    const depth = 4.03-i*.43
    m.box(0xc3af9d,0,i*.17,depth/2,9.68,.18,depth)
    for (const side of [-1,1]) m.box(rock,side*4.78,i*.17+.1,depth-.25,.47,.37,.45)
  }
  m.panel(0x3e2720,0,1.32,.26,8.02,.65)
  m.arc(0x372321,0,1.94,.27,4.03,3.25)
  m.arc(rock,0,1.94,.31,4.88,4.02,.86)
  for (let i = 1; i < 21; i++) {
    const a = i*Math.PI/21, x = Math.cos(a), y = Math.sin(a)
    m.bar(band,4.03*x,1.94+3.21*y,4.88*x,1.94+4.02*y,.35,.048)
  }
  doorway(m,0,1.37,.38,2.31,2.33)
  for (const s of [-1,1]) {
    for (const x of [6.78,9.48]) {
      for (const dx of [-.65,.65]) {
        pane(m,x*s+dx,.25,.24,.82,.83,1,1,band)
        pane(m,x*s+dx,2.01,.24,.94,3.02,1,2,band)
      }
      m.box(rock,x*s,3.9,.32,2.72,.24,.37)
    }
    m.uplight(s*4.88,1.39,.46,5.6,6.01)
    m.drum(iron,4.69*s,1.51,.63,.08,.97,.08,8)
    m.drum(lamp,4.69*s,2.43,.63,.21,.44,.19,8)
    m.drum(iron,4.69*s,2.87,.63,.22,.14,0,8)
  }
}

function colonnade(m: Masonry, x: number, y: number, count: number, height: number, floors: number) {
  const w = 1.27
  m.frame(x,0,0,()=>{
    for (let i = 0; i <= count; i++) {
      const dx = (i-count/2)*w
      m.drum(terraCotta,dx,y,.19,.166,height,.147,10)
      m.drum(band,dx,y,.19,.21,.25,.18,8)
      m.drum(band,dx,y+height-.22,.19,.19,.22,.26,8)
      if (i < count) {
        for (let f = 0; f < floors; f++) pane(m,dx+w/2,y+f*height/floors+.25,0,.85,height/floors-.6,1,2,band)
      }
    }
  })
}

function wingWall(m: Masonry, n: number, w: number) {
  for (let i = 0; i < n; i++) {
    const x = (i+.5-n/2)*w/n
    for (const s of [-1,1]) pane(m,x+.56*s,.32,.12,.72,.77,1,1,band)
    const light = m.windowLight()
    pane(m,x,2.07,0,2.13,2.11,2,2,band,light)
    m.arc(light,x,4.17,.095,1.08,1.02)
    m.arc(band,x,4.17,.13,1.33,1.27,.26)
    colonnade(m,x,6.38,2,3.33,1)
  }
}

function block(m: Masonry, w: number, depth: number, h: number, rise: number) {
  m.box(brick,0,0,0,w,h,depth)
  m.box(rock,0,0,0,w+.14,1.61,depth+.14)
  m.box(band,0,1.58,0,w+.32,.27,depth+.32)
  m.box(band,0,6.04,0,w+.28,.25,depth+.28)
  m.box(rock,0,h-1.04,0,w+.23,1.07,depth+.23)
  m.box(iron,0,h,0,w+.54,.24,depth+.54)
  m.roof(slate,0,h+.23,0,w+.47,rise,depth+.47,w-depth*.68,.14)
  m.box(iron,0,h+rise+.21,0,w-depth*.68+.1,.19,.24)
}

export function hayesHall() {
  const m = new Masonry()
  m.frame(0,-9.08,0,()=>block(m,26.8,18.16,15.38,4.68))
  portal(m)
  for (const side of [-1,1]) {
    m.frame(side*19,-9.12,0,()=>{
      block(m,11.66,15.04,10.73,3.27)
      m.frame(0,7.52,0,()=>wingWall(m,3,11.1))
      m.frame(0,-7.52,Math.PI,()=>wingWall(m,3,11.1))
      m.frame(side*5.83,0,side*Math.PI/2,()=>wingWall(m,4,14.6))
    })
    for (const x of [5.11,11.78]) m.uplight(side*x,6.89,0,x < 10 ? 6.28 : 3.2,8.46)
    colonnade(m,side*8.41,6.92,4,7.32,2)
    m.frame(side*9.75,-18.16,Math.PI,()=>colonnade(m,0,6.61,4,7.56,2))
    m.frame(side*13.4,-9.08,side*Math.PI/2,()=>{
      for (let i = -3; i <= 3; i++) pane(m,i*2.27,11.16,0,1.26,2.9,1,2,band)
    })
  }
  colonnade(m,0,6.92,6,7.32,2)
  m.frame(.4,-31.2,Math.PI/2,()=>{
    block(m,27.21,12.32,11.03,4.15)
    for (const a of [0,Math.PI]) m.frame(0,0,a,()=>m.frame(0,6.16,0,()=>wingWall(m,7,26.46)))
    m.frame(13.605,0,Math.PI/2,()=>wingWall(m,3,11.6))
    m.box(brick,2.16,0,-8.17,4.58,11.54,4.67)
    m.box(iron,2.16,11.53,-8.17,4.87,.27,4.98)
    m.frame(2.16,-10.505,Math.PI,()=>doorway(m,0,.11,0,2.01,2.54))
  })
  return m.build('Hayes Hall',73.75,-1711.52,.167)
}
