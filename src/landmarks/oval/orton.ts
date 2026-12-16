import { Masonry, dark, doorway, iron, lamp, ledge, pane, rubble, type Paint } from './masonry'

const sandstone: Paint = { color: 0x886253, finish: 'rubble' }
const tile: Paint = { color: 0x9b503e, finish: 'slate' }
const brown = 0x63423b
const redstone = 0xa27560
const bronze: Paint = { color: 0xa58347, finish: 'dim' }
const half = Math.PI/2

function gable(m: Masonry, width: number, depth: number, eave: number, rise: number) {
  m.box(rubble,0,0,0,width,eave,depth)
  m.box(sandstone,0,0,0,width+.14,.49,depth+.14)
  m.box(ledge,0,2.67,0,width+.21,.32,depth+.21)
  m.box(sandstone,0,eave-.41,0,width+.4,.41,depth+.4)
  m.roof(tile,0,eave,0,width+.52,rise,depth+.49,0,depth+.49)
  m.box(brown,0,eave+rise-.08,0,.36,.21,depth+.55)
  for (const a of [0,Math.PI]) m.frame(0,0,a,()=>{
    const z = depth/2+.29
    m.face(rubble,[-width/2,eave-.1,z],[width/2,eave-.1,z],[0,eave+rise,z])
    for (const side of [-1,1]) m.bar(ledge,side*(width+.49)/2,eave,0,eave+rise+.14,z+.03,.23)
  })
}

function roseWindow(m: Masonry, x: number, y: number, z: number, r: number, rim: number) {
  const fill = m.windowLight()
  m.arc(fill,x,y,z+.12,r,r)
  m.arc(sandstone,x,y,z+.15,r+rim,r+rim,rim)
  m.arc(brown,x,y,z+.16,r+.05,r+.05,.12)
  m.box(brown,x,y-.1,z+.12,r*2+.1,.15,.27)
  for (const s of [-1,1]) m.panel(brown,x+s*r*.35,y,z+.21,.1,r*.94)
}

function entry(m: Masonry) {
  m.frame(.77,0,0,()=>{
    for (let i = 0; i < 15; i++) {
      const y = i*.185
      m.box(i % 2 ? ledge : 0xc1b099,0,y,2.96-i*.19,7.26,.2,6.02-i*.38)
      for (const side of [-1,1]) m.box(rubble,side*3.68,y,5.74-i*.38,.44,.57,.401)
    }
    m.box(rubble,0,2.73,.47,7.7,.31,1.05)
    m.panel(0x3b2a25,0,2.98,.05,6.49,3.81)
    m.arc(0x402a25,0,6.78,.07,3.27,3.27)
    m.arc(sandstone,0,6.78,.15,3.81,3.81,.84)
    for (let i = 0; i <= 18; i++) {
      const a = Math.PI*i/18
      m.bar(brown,2.98*Math.cos(a),6.78+2.98*Math.sin(a),3.81*Math.cos(a),6.78+3.81*Math.sin(a),.19,.053)
    }
    m.arc(brown,0,6.78,.23,3.06,3.06,.28)
    m.arc(redstone,0,6.78,.25,2.76,2.76,.14)
    doorway(m,0,3.01,.31,3.03,2.56)
    m.arc(dark,0,7.74,.34,.91,.91,0,true)
    m.arc(ledge,0,7.74,.36,.91,.91,.18,true)
    for (const side of [-1,1]) {
      for (let i = 0; i < 3; i++) {
        const x = side*(2.14 + i*.55)
        m.drum(redstone,x,3.03,.41,.21,3.46,.19,12)
        m.drum(brown,x,6.46,.41,.22,.32,.31,12)
        m.drum(brown,x,3.03,.41,.33,.3,.24,12)
      }
      m.uplight(side*1.9,3.1,.52,4.82,5.82)
      m.drum(lamp,side*1.9,5.49,.57,.15,.51,.14,8)
      m.drum(iron,side*1.9,6,.57,.18,.23,0,8)
    }
  })
}

function tower(m: Masonry) {
  m.frame(7.46,.035,0,()=>{
    m.drum(rubble,0,0,0,3.16,16.62,3.08,48)
    m.drum(ledge,0,2.5,0,3.26,.32,3.22,48)
    for (const y of [6.79,10.67]) m.drum(sandstone,0,y,0,3.21,.47,3.21,48)
    for (let i = -2; i <= 2; i++) m.frame(0,0,i*.52,()=>{
      pane(m,0,.61,3.16,.89,1.41,1,1,brown)
      pane(m,0,3.32,3.16,.98,2.99,1,2,brown)
      pane(m,0,8.43,3.13,.91,1.88,1,1,brown)
    })
    for (let i = 0; i < 6; i++) m.frame(0,0,i*Math.PI/3,()=>{
      m.panel(brown,0,12.42,3.16,.22,1.81)
      m.arc(sandstone,0,14.23,3.18,.49,.47)
    })
    m.drum(sandstone,0,16.24,0,3.15,.4,3.31,48)
    m.drum(brown,0,16.61,0,3.38,.27,3.31,48)
    m.drum(iron,0,16.88,0,1.19,3.96,1.19,16)
    // Brass chimes behind the Romanesque arcade.
    for (let i = 0; i < 8; i++) m.frame(0,0,i*Math.PI/4,()=>{
      m.uplight(0,16.94,2.7,2.2,3.88)
      m.drum(bronze,0,17.56,1.7,.54,.21,.36,12)
      m.drum(bronze,0,17.76,1.7,.38,.63,.22,12)
      m.drum(iron,0,18.36,1.7,.07,2.11,.07,6)
      m.drum(lamp,0,16.84,2.36,.21,.16,.18,8)
    })
    for (let i = 0; i < 24; i++) m.frame(0,0,i*Math.PI/12,()=>{
      m.drum(brown,0,16.87,3.01,.19,.24,.13,8)
      m.drum(redstone,0,17.11,3.01,.127,1.76,.105,8)
      m.drum(brown,0,18.86,3.01,.13,.31,.23,8)
      m.frame(0,0,Math.PI/24,()=>{
        m.arc(sandstone,0,19.1,3.13,.55,.79,.29)
        m.arc(brown,0,19.12,2.96,.54,.76,.28)
        m.arc(brown,0,19.15,3.2,.35,.54,.08)
        m.box(sandstone,0,19.79,3,.43,.33,.36)
        m.box(brown,0,20.21,3.29,.22,.17,.69)
        m.box(redstone,0,20.35,3.57,.18,.1,.24)
      })
    })
    m.drum(sandstone,0,19.77,0,3.06,.72,3.19,48)
    m.drum(rubble,0,20.48,0,3.19,.63,3.27,48)
    m.drum(brown,0,21.08,0,3.29,.2,3.56,48)
    m.drum(iron,0,21.27,0,3.58,.26,3.48,48)
    // Individual terracotta courses catch the light around the spire.
    for (let i = 0; i < 30; i++) {
      const r = 3.42 - i*.106
      m.drum(tile,0,21.53+i*.254,0,r,.261,r-.15,36)
    }
    m.drum(iron,0,29.12,0,.27,1.62,.02,12)
    m.drum(bronze,0,30.72,0,.12,.18,.08,8)
  })
}

export function ortonHall() {
  const m = new Masonry()
  m.frame(0,-11.55,half,()=>gable(m,23.1,41.4,11.5,8.14))
  m.frame(.79,-30.24,Math.PI,()=>{
    m.roof(tile,0,11.12,-13.11,18.4,6.33,7.1,0,7.1)
    gable(m,17.88,18.74,11.12,6.33)
    for (let i = -2; i <= 2; i++) {
      const x = i*3.04
      pane(m,x,.71,9.37,1.22,1.6)
      pane(m,x,3.48,9.37,1.6,2.82)
      pane(m,x,8.05,9.37,1.61,2.15)
      if (Math.abs(i) < 2) pane(m,x,11.92,9.72,1.4,1.93)
      for (const side of [-1,1]) m.frame(side*8.94,0,side*half,()=>{
        pane(m,x,3.38,0,1.55,3.01)
        pane(m,x,7.99,0,1.5,2.32)
      })
    }
  })

  // Cross gable above the pair of large windows on the east end.
  m.frame(-13.26,-5.53,0,()=>{
    m.roof(tile,0,11.42,0,14.47,5.13,11.8,0,11.8)
    m.face(rubble,[-7.29,11.17,5.92],[7.18,11.17,5.92],[0,16.6,5.92])
    for (const side of [-1,1]) {
      m.bar(ledge,side*7.44,11.29,0,16.57,5.96,.26)
      const x = side*2.68
      pane(m,x,3.77,5.53,4.2,6.46,3,4,brown)
      m.box(sandstone,x,10.26,5.69,4.8,.41,.44)
      for (let i = -1; i <= 1; i += 2) pane(m,x+i*.96,.56,5.53,.86,1.48,1,1,brown)
    }
    for (let i = -1; i <= 1; i++) {
      pane(m,i*1.42,12.33,5.93,.9,1.05,1,1,brown)
      roseWindow(m,i*1.42,13.39,5.93,.46,.27)
    }
  })
  for (const x of [-18.52,-7.94,15.83]) m.uplight(x,.49,0,x < -15 ? 4.2 : 6.31,11.57)
  for (const x of [-4.68,-3.16,11.84,13.41,15.15,16.8,18.48]) {
    pane(m,x,.47,0,.83,1.64,1,1,brown)
    pane(m,x,3.46,0,1.02,2.93,1,2,brown)
    pane(m,x,8.43,0,.98,1.88,1,1,brown)
    m.box(sandstone,x,6.56,.12,1.31,.42,.34)
    m.box(sandstone,x,10.4,.12,1.27,.35,.34)
  }
  for (const side of [-1,1]) {
    m.frame(side*20.7,-11.55,side*half,()=>{
      for (const x of [-6.21,0,6.21]) {
        if (x || side === 1) {
          pane(m,x,.53,0,1.72,1.67,2,1,brown)
          pane(m,x,3.48,0,3.96,3.62,3,3,brown)
          pane(m,x,7.67,0,3.97,1.19,3,1,brown)
          roseWindow(m,x,8.9,0,2,1)
        }
      }
      pane(m,0,13.12,.31,3.9,3.21,3,2,brown)
    })
    m.frame(15.06*side,-23.1,Math.PI,()=>{
      for (const x of [-3.04,0,3.04]) {
        pane(m,x,3.38,0,1.57,2.85)
        pane(m,x,8,0,1.57,2.32)
      }
    })
  }
  m.frame(-20.63,-11.34,-half,()=>{
    m.drum(rubble,0,0,0,3.4,11.25,3.41)
    m.drum(sandstone,0,11.23,0,3.53,.47,3.61)
    for (let i = -2; i <= 2; i++) m.frame(0,0,i*.55,()=>{
      pane(m,0,.54,3.38,.87,1.56,1,1,brown)
      pane(m,0,3.48,3.38,1.17,4.54,1,3,brown)
      roseWindow(m,0,8.04,3.43,.6,.24)
    })
  })
  entry(m)
  tower(m)
  m.drum(0x908779,27.23,0,14.22,1.14,1.22,.94,7)
  m.drum(0xa69989,27.23,1.21,14.22,.94,1.07,.26,7)
  return m.build('Orton Hall',2.665,-1497.27,Math.PI+.171)
}
