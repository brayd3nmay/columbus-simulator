import { lit, Masonry, Wall, windows } from './masonry.ts'

const onyx = 0x25252a, shadow = 0x51483d, brass = lit(0xdcad5f, 0xab642a)
const globe = lit(0xffedc5, 0xffd883, 0xffefc3)
const stone = 0xefe4cd
const crimson = lit(0xb01931, 0x99101c, 0x3b1019)
const serif = 'Georgia, serif'

function planter(model: Masonry, wall: Wall, u: number, height: number) {
  const [x,z] = wall.at(u, 0.83)
  model.round(x,z,0.31,0,0.66,onyx,8,0.43)
  model.round(x,z,0.45,0.63,0.71,shadow,8)
  model.round(x,z,0.27,0.71,0.98,0x264024,8,0.46)
  model.round(x,z,0.46,0.98,height,0x416536,10,0.07)
  model.round(x,z,0.35,height-0.56,height+0.43,0x527434,8,0.025)
}

function entryLamp(wall: Wall, u: number, y: number) {
  wall.relief(u,0.45,y-0.73,y+0.73,0.39,onyx)
  wall.relief(u,0.38,y-0.6,y+0.6,0.52,globe)
  for (const k of [-1,0,1]) wall.panel(u+0.164*k,0.035,y-0.6,y+0.6,0.53,shadow)
  wall.lamp(u,y,0.67,3.9,0xffc47d,0.24)
}

// Segmented bronze revolving door with a cylindrical transom.
function revolving(model: Masonry, wall: Wall, u: number) {
  const [x,z] = wall.at(u,0.24)
  model.round(x,z,1.15,0.07,2.58,lit(0x455161,0x472f21,0xaa875a),20)
  model.round(x,z,1.19,2.56,2.83,brass,20)
  model.round(x,z,1.19,0.08,0.21,brass,20)
  for (let k = -4; k <= 4; k+=2) {
    const a = k * Math.PI / 10
    const [px,pz] = wall.at(u+1.15*Math.sin(a),0.24+1.15*Math.cos(a))
    model.round(px,pz,0.033,0.2,2.58,brass,6)
  }
  wall.lamp(u,2.15,1.49,5.41,0xffb462,0.15)
}

function arch(wall: Wall, u: number, radius: number, low: number, top: number) {
  const y = top-radius
  wall.disk(u,y,radius+0.15,0.13,0xb1a38d,24)
  wall.disk(u,y,radius,0.15,onyx,24)
  wall.disk(u,y,radius-0.1,0.17,0x485367,24)
  wall.disk(u,y,radius*0.44,0.19,onyx,16)
  wall.disk(u,y,radius*0.4,0.20,0x38475a,16)
  for (let j = -2; j <= 2; j++) {
    const a = j * Math.PI / 6
    wall.brace(u,y,u+radius*Math.sin(a),y+radius*Math.cos(a),0.054,0.21,onyx)
  }
  wall.panel(u,radius*2+0.3,low,y,0.22,0xb1a38d)
  wall.panel(u,radius*2,low+0.08,y+0.02,0.235,windows(onyx,4,3,0.93,0.94,0x35485c,1.42))
  wall.disk(u,top+0.37,0.24,0.14,0xb09f89,12)
  wall.disk(u,top+0.37,0.17,0.15,stone,8)
}

// The five arched dining room windows and striped awnings face Front Street.
export function keep(model: Masonry, wall: Wall) {
  wall.relief(0,wall.length,0,0.78,0.12,shadow)
  for (let j = -2; j <= 2; j++) {
    const u = j * 5.18
    arch(wall,u,1.58,3.66,7.74)
    wall.panel(u,1.98,5.22,5.98,0.29,crimson)
    if (Math.abs(j) === 1) {
      const sign = new Wall(model,wall.at(u-1,0),wall.at(u+1,0))
      sign.label('K E E P',5.58,1.55,0.59,0.33,'#fff1d2',serif)
    }
    wall.panel(u,3.95,0.13,3.22,0.19,windows(onyx,3,1,0.95,0.97,0x303d4d,1.75))
    wall.relief(u,4.19,2.91,3.32,0.27,onyx)
    for (let k = 0; k < 13; k++) {
      const left = u - 2.08 + 0.32 * k
      const [x1,z1] = wall.at(left,1.19), [x2,z2] = wall.at(left,0.24)
      const [x3,z3] = wall.at(left+0.32,0.24), [x4,z4] = wall.at(left+0.32,1.19)
      const stripe = k % 2 ? stone : crimson
      model.face([[x1,2.68,z1],[x2,3.02,z2],[x3,3.02,z3],[x4,2.68,z4]],stripe)
      wall.panel(left+0.16,0.32,2.41,2.68,1.19,stripe)
      if (k%2) wall.disk(left+0.16,3.17,0.08,0.29,brass,4)
    }
    wall.relief(u,4.18,2.63,2.67,1.18,onyx)
    wall.lamp(u,2.42,1.26,4.7,0xffba6b,0.25)
  }
  for (const k of [-1.5,-0.5,0.5,1.5]) planter(model,wall,5.18*k,Math.abs(k)<1?2.41:1.36)
  for (const side of [-1,1]) {
    wall.panel(side*14.5,1.81,0.16,7.26,0.21,windows(onyx,1,3,0.86,0.85,0x3b4a5b))
    entryLamp(wall,side*13.1,2.48)
  }
}

// Broad Street marquee with a pale lightbox, bronze crest and scalloped edge.
export function hotelLeveque(model: Masonry, wall: Wall) {
  wall.relief(0,wall.length,0,1.03,0.11,0x6d6359)
  for (const side of [-1,1]) {
    for (let i = 0; i < 2; i++) {
      const u = side * (8.1 + 4.93 * i)
      arch(wall,u,1.6,3.58,7.74)
      wall.panel(u,3.26,0.44,3.05,0.18,windows(onyx,3,1,0.93,0.94,0x384759,1.41))
      wall.relief(u,3.45,3.04,3.23,0.25,shadow)
    }
    const j = side * 4.65
    wall.relief(j,1.3,0.34,2.71,0.19,brass)
    wall.panel(j,1.17,0.47,2.59,0.23,windows(shadow,1,1,0.92,0.94,0x303741))
    entryLamp(wall,j,3.78)
    planter(model,wall,side*6.04,1.41)
  }
  wall.panel(0,6.32,0.11,3.81,0.19,windows(shadow,6,1,0.93,0.96,0x473c31,0.95))
  revolving(model,wall,0)
  wall.relief(0,6.66,3.2,3.94,2.57,lit(0xfff8e9,0xffefd7))
  wall.relief(0,6.87,3.94,4.34,2.7,onyx)
  for (const y of [3.94,4.34]) wall.relief(0,6.93,y,y+0.06,2.75,brass)
  for (let i = -9; i <= 9; i++) {
    wall.disk(0.349*i,3.22,0.18,2.59,globe,12)
    if (Math.abs(i)>5) {
      wall.disk(0.346*i,4.16,0.136,2.72,brass,12)
      wall.disk(0.346*i,4.16,0.09,2.73,onyx,8)
    }
  }
  wall.label('HOTEL   LEVEQUE',3.58,5.02,0.61,2.63,'#241e18')
  wall.label('T H E   L E V E Q U E   T O W E R',4.13,3.42,0.24,2.76,'#edd199',serif)
  wall.label('5 0',2.68,0.46,0.29,1.49,'#302015',serif)
  wall.lamp(0,3.12,2.61,7.4,0xffc876,0.14)
  for (let i = -4; i <= 4; i++) for (let j = 0; j < 5; j++) {
    const [x,z] = wall.at(0.57*i,0.33+0.57*j)
    model.face([[x-0.28,0.145,z-0.28],[x-0.28,0.145,z+0.28],
      [x+0.28,0.145,z+0.28],[x+0.28,0.145,z-0.28]],(i+j)%2?stone:0xa19b91)
  }
}

// Latitude 41 opens onto N Third. Bar 41 is inside the lobby.
export function latitude(model: Masonry, front: Wall) {
  const wall = new Wall(model,front.at(-3.2,0),front.at(-1.2,0))
  front.relief(0,front.length,0,4.54,0.09,0xb4ad9e)
  front.relief(0,front.length,4.39,4.61,0.38,shadow)
  for (let j = -5; j <= 5; j++) {
    if (j === 0) continue
    const u = j * 3.61
    front.panel(u,3.32,0.34,4.12,0.14,windows(onyx,2,2,0.95,0.96,0x3b4854,1.74))
    front.relief(u,3.4,0.16,0.37,0.21,onyx)
    front.relief(u,3.45,4.08,4.22,0.28,onyx)
  }
  wall.relief(0,7.7,0.02,4.41,0.23,onyx)
  wall.panel(0,7.48,0.13,4.06,0.3,windows(shadow,6,1,0.94,0.97,0x3d494d,0.86))
  revolving(model,wall,0)
  wall.relief(0,8.36,3.15,4.1,2.37,crimson)
  for (const y of [3.13,4.1]) wall.relief(0,8.44,y,y+0.052,2.41,brass)
  wall.label('L A T I T U D E   4 1',3.64,6.15,0.81,2.44,'#ffe2a0',serif)
  for (const k of [-1,1]) {
    entryLamp(wall,3.82*k,2.17)
    planter(model,wall,4.52*k,1.42)
    wall.lamp(2.51*k,3.05,2.39,4.9,0xffb761,0.17)
  }
  const directory = new Wall(model,wall.at(-3.42,0),wall.at(-1.7,0))
  directory.relief(0,1.51,1.25,1.94,0.35,brass)
  directory.panel(0,1.46,1.28,1.91,0.38,onyx)
  directory.label('BAR 41',1.71,1.14,0.32,0.41,'#ffe6b8',serif)
  directory.label('L O B B Y',1.43,0.85,0.2,0.41,'#ffe6b8')
}
