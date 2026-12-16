import { Masonry, iron, lamp, stone, type Paint } from '../oval/masonry'
import { ceiling, doors, glass, glazing, hall, prism, warm, white, zinc } from './structure'

const granite = 0x858079
const limestone: Paint = {color: 0xd6c7ae,finish:'ashlar'}
const band = 0xb9ac96
export const radius = 61.45

function front(m:Masonry) {
  // Three tall bays sit in the bow of the south facade. The curved lintel
  // shares its radius with the Mershon lettering.
  const step = .277/13
  for (let i=-13;i<13;i++) {
    const angle = (i+.5)*step
    const x = radius*Math.sin(angle), z = radius*(Math.cos(angle)-1)
    const w=2*radius*Math.tan(step/2)+.01
    m.frame(x,z,angle,()=>{
      m.box(limestone,0,0,-1.64,w,16.83,3.28)
      m.box(granite,0,0,.036,w,1.21,.15)
      for(const [y,h,d] of [[12.86,.22,.43],[13.16,.1,.26],[16.67,.19,.46],[16.88,.12,.57]]) {
        m.box(band,0,y,.062,w+.01,h,d)
      }
    })
  }
  for (const a of [-.115,0,.115]) {
    m.frame(radius*Math.sin(a),radius*(Math.cos(a)-1),a,()=>{
      m.box(0xa19583,0,1.08,.076,5.32,11.82,.21)
      m.box(limestone,0,1.08,.198,4.99,11.63,.16)
      m.panel(0x223640,0,1.25,.31,4.47,10.86)
      for(const side of [-1,1]) {
        m.box(stone,2.58*side,1.11,.288,.45,11.43,.5)
        m.box(band,2.58*side,12.51,.281,.85,.24,.66)
        m.uplight(side*2.58,1.49,.57,2.43,11.38)
      }
      for (let j=0;j<5;j++) {
        const x=(j-2)*.88
        for(const y of [1.35,7.48]) m.panel(j===0 ? glass : warm,x,y,.349,.82,4.59,.25)
        m.box(zinc,x+.44,1.25,.383,.058,10.87,.081)
      }
      for(const y of [1.26,2.93,4.56,5.93,7.38,9.02,10.54,12.08]) {
        m.box(ceiling,0,y,.405,4.47,.086,.085)
      }
      m.box(iron,0,6.06,.353,4.44,1.25,.095)
    })
  }
  for (const [left,right] of [[-25.35,-16.66],[16.75,30.33]]) {
    const x=(left+right)/2, w=right-left
    m.box(stone,x,0,-2.13,w,16.66,1.91)
    m.box(granite,x,0,-1.09,w,1.17,.26)
    m.box(band,x,13.04,-1.11,w,.19,.27)
    m.box(band,x,16.55,-1.17,w+.14,.27,.42)
    for (const s of [-1,1]) {
      const dx=x+w*.271*s
      m.panel(granite,dx,1.44,-1.12,1.54,2.33)
      m.panel(glass,dx,1.51,-1.07,1.31,2.18)
      m.box(ceiling,dx,3.15,-1.05,1.31,.081,.11)
    }
  }
  // South terrace with a break in the balustrade at the middle window.
  for(const s of [-1,1]) {
    m.box(granite,13.24*s,.78,2.31,21.18,.185,.56)
    m.box(granite,13.24*s,0,2.31,21.18,.19,.52)
    for(let i=0;i<27;i++) m.box(granite,(2.88+i*.79)*s,.17,2.31,i%7===0?.49:.21,.61,.35)
    for(let i=0;i<4;i++) {
      const x=s*(5.2+i*4.3)
      m.drum(granite,x,.03,1.06,.37,.64,.63,8)
      m.drum(0x3e6546,x,.66,1.06,.54,.33,.27,8)
    }
  }
}

function side(m:Masonry) {
  m.frame(30.61,-11.15,Math.PI/2,()=>{
    glazing(m,9.14,3.53,9,2)
    doors(m,2.28)
    m.box(ceiling,0,3.85,4.28,9.11,.43,8.92)
    m.box(granite,0,4.26,4.28,9.33,.14,9.14)
    for (const s of [-1,1]) {
      m.box(granite,s*3.25,0,6.27,.68,3.86,.75)
      m.uplight(3.25*s,.17,6.67,1.56,3.61)
    }
    for (const x of [-3,0,3]) {
      for(const z of [1.77,4,7.56]) m.drum(lamp,x,3.77,z,.22,.12,.22,8)
    }
  })
  for (const z of [-20.2,-31.3,-42.8,-53.6]) {
    m.frame(30.62,z,Math.PI/2,()=>{
      for(const x of [-.94,.94]) m.panel(glass,x,1.57,0,1.53,2.71)
      m.box(band,0,1.33,.021,4.1,.26,.32)
    })
  }
  m.box(band,30.54,12.96,-30.53,.26,.23,57.68)
  m.box(band,30.54,16.56,-30.53,.42,.24,57.99)
}

export function auditorium(m:Masonry) {
  m.frame(...hall,()=>{
    const base:[number,number][]=[[-25.38,-2.98],[-25.42,-35.05],[-19.15,-61.07],[21.61,-60.77],
      [21.61,-59.42],[30.61,-59.44],[30.54,-2.98]]
    prism(m,base,limestone,ceiling,0,16.66)
    front(m)
    side(m)
    m.box(0xbdac91,3.25,16.66,-29.37,45.61,3.12,50.95)
    m.box(zinc,3.25,19.76,-29.37,45.98,.24,51.42)
    m.roof(0xd2d2ca,3.25,19.99,-29.37,45.81,3.77,51.17,31.51,32.06)
    for (let i=-8;i<=8;i++) m.roof(0xb9bcb8,3.25+i*1.87,20,-29.37,.093,3.8,51.15,.093,32.07)
    m.box(0xbcbcb9,3.25,23.76,-39.56,30.47,4.78,16.53)
    m.box(white,3.25,28.52,-39.56,30.92,.25,16.96)
    m.box(granite,3.25,24.14,-31.24,27.11,2.21,.16)
    for (let i=0;i<6;i++) m.box(ceiling,3.25,24.3+i*.35,-31.19,27.21,.093,.16)
    for (const x of [-13,3.2,19.4]) {
      m.box(zinc,x,16.52,-57.52,9.47,2.34,3.01)
      for(let j=0;j<3;j++) m.drum(iron,x+(j-1)*2.8,18.84,-57.52,1.21,.45,1.18,10)
    }
    // Service annex at a2985910254.
    prism(m,[[-19.15,-61.06],[-15.08,-78.03],[-2.14,-77.74],[-2.37,-60.95]],
      limestone,0xc3c0b7,0,6.33)
    m.frame(-2.12,-69.34,Math.PI/2,()=>{
      m.box(band,0,0,.093,16.72,.64,.23)
      for(const x of [-3.1,3.1]) {
        m.panel(iron,x,.69,.078,5.43,4.12)
        for(let j=0;j<13;j++)m.panel(zinc,x,.84+j*.29,.1,5.28,.255)
      }
    })
  })
}
