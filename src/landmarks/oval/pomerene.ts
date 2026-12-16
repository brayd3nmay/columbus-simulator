import { Masonry, dark, iron, lamp, ledge, pane, slate, stone, trim, type Paint } from './masonry'

const red: Paint = { color: 0xa25543, finish: 'brick' }

// Clustered mullions and pale limestone crossbars on the two principal elevations.
function casement(m: Masonry, x: number, y: number, z: number, w = 2.59, h = 2.57, count = 4) {
  m.panel(trim,x,y-.09,z+.052,w+.26,h+.24)
  m.panel(dark,x,y,z+.066,w,h)
  m.panel(m.windowLight(),x,y+.049,z+.085,w-.12,h-.11,.47)
  m.panel(trim,x,y+h*.543,z+.119,w,.11)
  for (let i = 1; i < count; i++) m.panel(trim,x+w*(i/count-.5),y,z+.114,.12,h)
  for (let i = 0; i < count; i++) m.panel(iron,x+w*((i+.5)/count-.5),y,z+.123,.023,h)
  m.box(ledge,x,y-.131,z+.09,w+.34,.13,.28)
  m.box(trim,x,y+h+.052,z+.09,w+.37,.133,.28)
}

function arch(m: Masonry, x: number, y: number, z: number, r: number, h: number) {
  m.panel(stone,x,y,z+.051,r*2+.85,h+r*.94)
  m.panel(iron,x,y,z+.087,r*2,h)
  m.arc(iron,x,y+h,z+.091,r,r*.6)
  m.arc(ledge,x,y+h,z+.131,r+.15,r*.6+.151,.16)
  m.arc(trim,x,y+h,z+.161,r+.246,r*.6+.237,.079)
  for (const side of [-1,1]) {
    m.box(ledge,x+side*(r+.09),y,z+.085,.18,h,.19)
    m.panel(dark,x+side*r*.5,y+.15,z+.103,r-.085,h-.21)
    m.box(0xc79861,x+side*.115,y+.78,z+.126,.032,.62,.046)
    m.box(iron,x+side*(r+.95),y+1.57,z+.112,.25,.69,.19)
    m.box(lamp,x+side*(r+.95),y+1.66,z+.207,.136,.48,.138)
  }
}

// Projecting oriels with corbelled bases over the two arched entrances.
function oriel(m: Masonry, x: number, y: number, z: number, h: number) {
  for (let i = 0; i < 4; i++) m.box(i%2 ? ledge : trim,x,y+i*.115,z+.073,1.56+i*.37,.115,.24+i*.225)
  const top = y+.46+h
  m.box(stone,x,y+.46,z+.298,2.18,h,.64)
  casement(m,x,y+.73,z+.626,1.84,h-.54,3)
  m.box(trim,x,top,z+.332,2.65,.18,.971)
  m.roof(stone,x,top+.18,z+.31,2.63,.62,1.01,1.49,.424)
  m.arc(ledge,x,y-.368,z+.241,.36,.431,0,true)
  m.arc(trim,x,y-.368,z+.269,.29,.347,0,true)
}

function crenels(m: Masonry, x: number, y: number, z: number, width: number, count: number) {
  const spacing = width / (count-.42)
  m.box(trim,x,y-.31,z,width+.12,.16,.67)
  for (let i = 0; i < count; i++) {
    const u = x+(i-(count-1)*.5)*spacing
    m.box(red,u,y,z,spacing*.58,.702,.445)
    m.box(trim,u,y+.702,z,spacing*.61,.105,.528)
  }
}

function gable(m: Masonry, x: number, y: number, z: number, width: number, rise: number) {
  const l = x-width*.5, r = x+width*.5
  m.face(red,[l,y,z],[r,y,z],[x,y+rise,z])
  for (const a of [l,r]) m.bar(trim,a,y,x,y+rise,z+.064,.193)
  m.box(trim,x,y+rise-.199,z,.134,.522,.31)
}

function lakeFront(m: Masonry) {
  // a308409254. Long north-facing hall, its parapeted terrace and the west gable.
  m.box(red,8.3,-1.61,-7.87,40.8,14.68,15.74)
  m.box(stone,8.3,-1.72,-7.87,41,2.04,15.94)
  m.box(trim,8.3,3.72,-7.87,41.17,.24,16.04)
  m.box(iron,8.3,12.995,-7.87,41.33,.14,16.17)
  m.roof(slate,8.3,13.121,-7.87,41.33,5.23,16.17,41.33,0)
  m.box(iron,8.3,18.321,-7.87,41.38,.113,.145)
  for (const side of [-1,1]) {
    m.frame(8.3+side*20.4,-7.87,side*Math.PI/2,()=>{
      gable(m,0,13,.37,16.124,5.362)
      for (const x of [-4.36,4.36]) for (const y of [.707,4.81,9.214]) casement(m,x,y,0,2.19,2.48,3)
      m.box(red,0,-1.87,.238,1.5,21.75,.79)
      for(const y of [3.7,18.34,19.82]) m.box(trim,0,y,.221,1.684,.181,1.01)
      for(const x of [-.49,0,.49]) m.box(iron,x,19.98,.25,.36,.126,.48)
    })
  }
  for (const x of [-9.29,-4.75,-.21,4.33,26.45]) {
    for (const y of [4.75,9.35]) casement(m,x,y,0,x>25 ? 1.68 : 2.61,2.53,x>25 ? 3 : 4)
    if (x === -4.75) arch(m,x,-.31,.153,1.1,2.48)
    else casement(m,x,.68,0,1.37,2.12,2)
    m.uplight(x-1.93,.31,.173,4.73,10.78)
    if (x<8) {
      m.box(0x42716a,x+1.982,11.234,.153,.314,.439,.364)
      m.roof(0x54786b,x+1.982,11.672,.153,.446,.27,.506,.104,.172)
      m.box(0x47635a,x+1.982,11.078,.14,.175,.155,.217)
    }
  }
  m.box(red,17.27,0,.42,11.97,13.11,1.236)
  gable(m,17.27,13.11,1.052,11.99,5.32)
  m.roof(slate,17.27,13.11,-3.45,12.05,5.23,8.82,0,8.82)
  for (const x of [14.83,19.71]) for (const y of [4.75,9.35]) casement(m,x,y,1.045)
  casement(m,17.27,14.11,1.069,1.02,1.35,2)
  for(const x of [-11.287,25.01]) m.box(0x675c51,x,-.632,.093,.121,13.779,.143)
  for (const x of [11.32,23.22,-11.75,28.39]) {
    const z = x>11 && x<24 ? 1.11 : .063
    m.box(ledge,x,.11,z,.26,12.93,.34)
    for (let j=0; j<8; j++) m.panel(trim,x,4.32+j*1.076,z+.197,.55,.48)
  }
  m.box(red,8.73,.01,.41,4.52,12.12,1.55)
  crenels(m,8.73,12.1,1.008,4.6,4)
  arch(m,8.73,3.859,1.21,1.124,2.45)
  oriel(m,8.73,7.977,1.22,2.63)
  m.box(red,17.11,-1.71,4.33,14.44,5.5,8.92)
  m.box(stone,17.11,-1.75,4.33,14.63,1.92,9.03)
  m.box(ledge,17.11,3.79,4.34,14.75,.086,9.12)
  for (const x of [12.69,17.11,21.53]) {
    casement(m,x,.32,8.79,2.91,2.09,3)
    m.uplight(x+1.89,.21,8.95,2.77,3.85)
  }
  for (const [x,z,w,d] of [[17.11,8.68,14.44,.31],[24.17,4.9,.31,7.83]]) {
    m.box(red,x,3.844,z,w,1.043,d)
    m.box(trim,x,4.863,z,w+.106,.125,d+.106)
  }
  for (const x of [10.21,17.11,24.02]) {
    m.box(red,x,-1.25,8.775,.68,6.186,.593)
    m.box(trim,x,4.925,8.775,.77,.146,.74)
    m.roof(trim,x,5.071,8.775,.77,.176,.74,.235,.23)
  }
  for (let i=0; i<20; i++) m.box(stone,8.09,-1.45,8.704-i*.331,3.773,1.846+i*.18,.336)
  for(const x of [6.188,9.89]) {
    m.box(red,x,-1.57,5.48,.424,2.78,6.98)
    for(const s of [-1,1]) m.frame(x+s*.212,5.48,s*Math.PI/2,()=>{
      m.face(red,[-3.48,1.19,0],[3.48,1.19,0],[s*3.48,4.83,0])
      m.bar(trim,-s*3.48,1.19,s*3.48,4.83,.019,.147)
    })
    m.face(trim,[x-.226,1.273,8.96],[x+.226,1.273,8.96],[x+.226,4.91,2],[x-.226,4.91,2])
  }
}

function westTower(m: Masonry) {
  m.box(red,0,-1.72,-2.97,10.93,19.94,5.94)
  m.box(stone,0,-1.78,-2.97,11.05,3.1,6.12)
  m.box(trim,0,6.77,-2.97,11.11,.195,6.22)
  crenels(m,0,18.168,-.187,11,7)
  m.drum(red,-4.63,-1.68,.12,1.184,21.639,1.184,8)
  for (const y of [1.26,6.71,16.87,19.89]) m.drum(trim,-4.63,y,.12,1.316,.195,1.316,8)
  m.box(red,4.758,1.29,.126,1.32,14.08,1.04)
  m.roof(ledge,4.758,15.37,.126,1.418,.758,1.118,.83,.547)
  for (const y of [1.24,6.74]) m.box(trim,4.758,y,.126,1.432,.178,1.195)
  arch(m,0,1.22,.022,1.85,3.482)
  oriel(m,0,6.43,.078,5.64)
  casement(m,0,14.094,.01,2.16,2.54,3)
  for(const x of [-2.58,2.58]) m.uplight(x,1.52,.145,5.167,16.114)
  for(let i=0;i<9;i++) m.box(ledge,0,-.938,.298+i*.354,7.71,2.207-i*.152,.366)
  for(const x of [-3.866,3.866]) {
    m.box(red,x,-1.32,1.69,.651,3.23,3.39)
    m.box(trim,x,1.89,1.69,.782,.19,3.439)
  }
}

export function pomereneHall() {
  const m = new Masonry()
  lakeFront(m)
  // Rear lecture wing wraps the former gym. Lower metal roofs fill its interior.
  m.box(red,8,-1.66,-21.69,39.33,13.01,12.26)
  m.box(red,6.218,-1.56,-43.04,42.57,12.91,30.64)
  m.box(stone,6.218,-1.662,-43.04,42.69,2.357,30.77)
  m.box(ledge,6.218,11.347,-43.04,42.84,.204,30.851)
  m.box(iron,6.218,11.549,-43.04,42.147,.104,29.783)
  m.box(0x83888a,4.387,11.635,-44.178,18.56,.36,21.334)
  for (const x of [0,5,10]) {
    for (const z of [-40,-46]) {
      m.box(ledge,x,11.983,z,3.567,.774,3.753)
      m.box(iron,x,12.744,z,3.074,.053,3.426)
    }
  }
  m.roof(slate,21.34,11.46,-36.975,12.67,4.498,43.284,0,39.352)
  m.frame(33.02,-21.167,Math.PI/2,()=>westTower(m))
  m.frame(27.504,-42.64,Math.PI/2,()=>{
    m.box(trim,0,6.804,0,31.399,.185,.33)
    for (let i=-3; i<=3; i++) {
      const x = i*4.292
      if (i%2) {
        m.box(red,x,6.935,.069,3.94,4.591,.643)
        gable(m,x,11.526,.424,3.941,2.579)
        m.roof(slate,x,11.52,-1.916,4.144,2.61,4.468,0,4.468)
        casement(m,x,7.16,.404,2.88,4.012,4)
      } else casement(m,x,8.189,0,1.851,2.535,3)
      for (const y of [1.243,4.186]) casement(m,x,y,0,1.843,2.053,3)
    }
  })
  m.box(red,-13.1,-1.62,-15.039,3.21,14.75,4.83)
  m.box(stone,-13.1,13.12,-15.039,3.412,.238,5.033)
  m.frame(-14.717,-15.039,-Math.PI/2,()=>{
    arch(m,0,-.163,0,1.063,2.37)
    for(const y of [4.62,9.043]) casement(m,0,y,0)
  })
  for (const [x,z,w,count,a] of [[6.214,-58.364,42.5,10,Math.PI],[-15.066,-43.04,30.56,7,-Math.PI/2],[-11.68,-22.6,9.99,2,-Math.PI/2]]) {
    m.frame(x,z,a,()=>{
      for (let i = 0; i<count; i++) {
        const u = ((i+.5)/count-.5)*w
        if (a === Math.PI && i === 5) arch(m,u,.05,0,1.029,2.524)
        else pane(m,u,.851,0,1.475,2.294,2,2,ledge)
        for(const y of [4.253,7.769]) pane(m,u,y,0,2.256,2.647,3,2,trim)
      }
    })
  }
  const group = m.build('Pomerene Hall',-205.95,-1400.42,Math.PI+.148)
  group.userData.elevationAnchor = [-206,-1400]
  return group
}
