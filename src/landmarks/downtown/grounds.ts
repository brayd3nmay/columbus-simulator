import { pavement } from './pavement.ts'
import { circle, lit, Masonry, rect, type Point } from './masonry.ts'

const iron = 0x263335, stone = 0xe5d9bf, gray = 0xb6a78c
const bronze = 0x4a4a3a, granite = 0xd5c8b4
const lantern = lit(0xffebc1,0xffae4d,0xffeeaf)

function paving(m: Masonry, x: number, z: number, width: number, depth: number, y: number, color: number) {
  m.face(rect(x,z,width,depth).reverse().map(([a,b]) => [a,y,b]), { base:color, course:3.52 })
}

function lamp(m: Masonry, x: number, z: number, y = 0.1, height = 3.81, globe = false) {
  const cap = y+height
  m.round(x,z,0.29,y,y+0.13,iron,8)
  m.round(x,z,0.23,y+0.13,y+0.71,iron,8,0.15)
  m.round(x,z,0.11,y+0.71,cap-1.04,iron,8,0.076)
  m.round(x,z,0.11,cap-1.04,cap-0.82,iron,6,0.25)
  if (globe) {
    m.round(x,z,0.18,cap-0.82,cap-0.61,lantern,10,0.31)
    m.round(x,z,0.31,cap-0.61,cap-0.38,lantern,10,0.26)
    m.round(x,z,0.26,cap-0.38,cap-0.23,lantern,10,0.08)
    m.round(x,z,0.08,cap-0.23,cap-0.05,iron,8,0.04)
    m.halos.add(x,cap-0.53,z,5.95,0xffdf97,0.29)
    return
  }
  m.round(x,z,0.23,cap-0.82,cap-0.18,lantern,6,0.37)
  for (let i=0; i<6; i++) {
    const a = Math.PI/3*(i-0.5)
    const post = (r:number) => rect(x+Math.cos(a)*r,z+Math.sin(a)*r,0.036,0.036)
    m.loft(post(0.23),post(0.37),cap-0.82,cap-0.18,iron)
  }
  m.round(x,z,0.44,cap-0.18,cap+0.08,iron,6,0.08)
  m.round(x,z,0.087,cap+0.08,cap+0.22,iron,6,0.043)
  m.halos.add(x,cap-0.48,z,6.17,0xffb769,0.28)
}

function bench(m: Masonry, x: number, z: number, side: number, alongX: boolean) {
  const slat = (u: number, v: number, w: number, d: number, y: number, h: number, color: number) => {
    if (alongX) m.box(x+u,z+v*side,w,d,y,y+h,color)
    else m.box(x+v*side,z+u,d,w,y,y+h,color)
  }
  for (const u of [-0.9,0.9]) {
    slat(u,0,0.075,0.48,0.08,0.46,iron)
    slat(u,0.27,0.075,0.065,0.54,0.58,iron)
    slat(u,-0.21,0.075,0.065,0.54,0.23,iron)
    slat(u,0,0.075,0.53,0.76,0.05,iron)
  }
  for (let i=0; i<4; i++) {
    slat(0,i*0.14-0.22,2.23,0.12,0.54,0.057,0x60513e)
    slat(0,0.232,2.23,0.052,0.69+i*0.114,0.093,iron)
  }
}

// Small irregular leaf clusters and drifts of flowers share the building mesh.
function garden(m: Masonry, x: number, z: number, width: number, depth: number, flowers = false) {
  let seed = Math.abs(Math.floor((x+1)*317+(z-1)*123))
  const random = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  m.box(x,z,width,depth,0.038,0.285,gray,stone)
  m.box(x,z,width-0.39,depth-0.39,0.285,0.302,0x493725)
  const length = Math.max(width,depth)-0.59, breadth = Math.min(width,depth)-0.59
  const rows = Math.max(1,Math.round(breadth/0.76)), cols = Math.max(2,Math.round(length/0.78))
  const radius = Math.min(0.72, length/cols*0.78)
  const colors = [0x4d6929,0x497531,0x668737,0x455c2f]
  const petals = [0xa784ec,0xe9daff,0xec4a52,0xd3c1ff,0xffdd69]
  for (let i=0; i<cols; i++) for (let j=0; j<rows; j++) {
    const a = ((i+0.4+random()*0.2)/cols-0.5)*length
    const b = ((j+0.4+random()*0.2)/rows-0.5)*breadth
    const cx = x+(width>depth?a:b), cz = z+(width>depth?b:a)
    const foliage = colors[Math.floor(random()*colors.length)]
    const y = (flowers?0.47:0.77)+random()*0.16
    if (!flowers) {
      m.loft(rect(cx,cz,radius*1.62,radius*1.61),rect(cx,cz,1.11*radius,1.18*radius),0.301,y,foliage)
      continue
    }
    const points = rect(cx,cz,radius*1.7,radius*1.63,0.21)
    for (let k=0; k<points.length; k++) {
      const p = points[k], q = points[(k+1)%points.length]
      m.face([[p[0],0.30,p[1]],[cx,y,cz],[q[0],0.3,q[1]]],foliage)
    }
    for (let k=0; k<6; k++) {
      const h = y+random()*0.061
      const fx = cx+(random()-0.5)*0.78, fz = cz+(random()-0.5)*0.78
      const stripe = (b+0.17*a+2.8)*0.63
      const stripeIndex = (Math.floor(stripe)+petals.length)%petals.length
      const color = petals[(stripeIndex+(random()>0.89?1:0))%petals.length]
      for (const s of [-1,1]) {
        m.face([[fx-0.148*s,h-0.095,fz],[fx,h,fz+0.14*s],[fx+0.148*s,h-0.095,fz]],color)
        m.face([[fx,h-0.071,fz-0.137*s],[fx-0.115*s,h+0.03,fz],[fx,h-0.071,fz+0.137*s]],color)
      }
    }
  }
}

// The High Street memorial has a granite exedra, raised central plinth
// and two projecting ends. The cast bronze is represented in silhouette.
function memorial(m: Masonry) {
  const x = -90.74, z = -1.08
  paving(m,-98.5,z,12.8,17.05,0.121,0xddcbb7)
  m.box(x-3.22,z,8.26,14.53,0,0.23,gray)
  m.box(x-2.96,z,7.74,14.53,0.23,0.34,granite)
  const arc = (a: number, r: number): Point => [x-6+r*Math.cos(a),z+r*Math.sin(a)]
  for (let i=-7; i<7; i++) {
    const a = i*Math.PI/14, b = (i+1)*Math.PI/14
    const plan = (inner:number,outer:number) => [arc(a,outer),arc(b,outer),arc(b,inner),arc(a,inner)]
    m.prism(plan(6.1,7.13),0.32,1.61,granite)
    m.prism(plan(5.8,6.13),0.32,0.78,gray,stone)
    m.prism(plan(6.03,7.21),1.61,1.73,stone)
  }
  const tablet = m.box(x+0.38,z,1.47,6.53,0.34,3.67,granite)[3]
  m.box(x+0.38,z,1.57,6.72,3.67,3.85,gray,stone)
  m.box(x+0.38,z,1.59,6.84,3.85,3.93,stone)
  for (const k of [-1,1]) {
    tablet.disk(k*2.88,3.53,0.32,0.085,gray,20)
    tablet.disk(k*2.88,3.53,0.21,0.12,stone,16)
    const end = z+k*6.61
    m.round(x-6.13,end,0.95,0.13,0.55,granite,10)
    m.round(x-6.13,end,0.83,0.55,0.69,bronze,10)
    const cast = (a: number, b: number, r: number) => circle(x-6.1+a,end+b*k,r,9)
    const hem = cast(0.09,0.22,0.47)
    const waist = cast(0,0.23,0.23)
    m.loft(hem,waist,0.69,1.8,bronze)
    for (let j=0; j<9; j++) {
      const [a,b] = hem[j], [u,v] = waist[(j+1)%9]
      m.loft(circle(a,b,0.09,5),circle(u,v,0.038,5),0.7,1.79,bronze)
    }
    m.loft(waist,cast(-0.04,0.21,0.32),1.8,2.29,bronze)
    m.loft(cast(-0.04,0.21,0.32),cast(-0.09,0.2,0.11),2.29,2.49,bronze)
    m.loft(cast(-0.09,0.2,0.11),cast(-0.14,0.18,0.18),2.49,2.57,bronze)
    m.loft(cast(-0.14,0.18,0.18),cast(-0.11,0.17,0.17),2.57,2.79,iron)
    m.loft(cast(-0.11,0.17,0.17),cast(-0.09,0.17,0.065),2.79,2.85,iron)
    m.loft(cast(-0.19,0.55,0.10),cast(-0.06,0.46,0.13),1.81,2.34,bronze)
    m.loft(cast(-0.42,0.14,0.068),cast(-0.19,0.55,0.10),1.64,1.81,bronze)
    m.loft(cast(-0.19,-0.33,0.08),cast(-0.04,-0.07,0.12),1.9,2.34,bronze)
    m.loft(cast(-0.16,-0.36,0.29),cast(-0.30,-0.39,0.15),0.69,1.34,iron)
    m.loft(cast(-0.30,-0.39,0.15),cast(-0.29,-0.38,0.22),1.34,1.58,bronze)
    m.loft(cast(-0.29,-0.38,0.22),cast(-0.31,-0.39,0.08),1.58,1.69,bronze)
    m.round(x-6.42,end-0.39*k,0.127,1.69,1.89,iron,8,0.139)
    m.round(x-6.42,end-0.39*k,0.139,1.89,1.96,iron,8,0.048)
    lamp(m,x-1.9,z+9.23*k,0.025,5.66,true)
  }
  m.prism(rect(x-0.6,z,2.57,2.43,0.45),0.33,0.93,gray)
  m.prism(rect(x-0.6,z,2.36,2.24,0.42),0.93,1.21,stone)
  const pillar = m.loft(rect(x-0.6,z,2.19,2.03,0.36),rect(x-0.6,z,1.64,1.61,0.24),1.21,4.49,granite)
  pillar[6].label('W I L L I A M',3.79,0.89,0.18,-0.15,'#574939','Georgia, serif')
  pillar[6].label('M C K I N L E Y',3.55,1.05,0.23,-0.15,'#574939','Georgia, serif')
  m.prism(rect(x-0.6,z,1.97,1.94,0.34),4.49,4.68,gray,stone)
  m.round(x-0.6,z,0.88,4.68,4.89,bronze,10,0.68)
  for (const k of [-1,1]) m.round(x-0.62,z+k*0.145,0.13,4.89,5.73,bronze,7,0.16)
  m.round(x-0.6,z,0.49,5.64,6.52,iron,8,0.36)
  m.round(x-0.6,z,0.36,6.52,7.22,bronze,8,0.48)
  m.round(x-0.6,z,0.48,7.22,7.39,bronze,8,0.19)
  for (const k of [-1,1]) {
    const elbow = circle(x-0.57,z+0.48*k,0.128,7)
    m.loft(elbow,circle(x-0.6,z+0.36*k,0.153,7),6.65,7.21,bronze)
    if (k < 0) m.loft(elbow,circle(x-0.96,z-0.19,0.096,7),6.65,6.98,bronze)
    else m.loft(circle(x-0.87,z+0.49,0.083,7),elbow,6.13,6.65,bronze)
  }
  m.round(x-0.63,z,0.15,7.39,7.48,bronze,10,0.185)
  m.round(x-0.63,z,0.185,7.48,7.71,bronze,10,0.17)
  m.round(x-0.63,z,0.17,7.71,7.79,bronze,10,0.079)
  m.halos.add(x-2.2,0.66,z,5.2,0xffb05c,0.14)
  // Low interpretation plaque beside the west approach.
  for (const k of [-1,1]) m.box(x-5.63,z+8.64+k*0.63,0.073,0.073,0.1,1.34,iron)
  const plaque = m.box(x-5.63,z+8.64,0.11,1.49,0.73,1.53,bronze)[3]
  plaque.panel(0,1.42,0.77,1.49,0.02,iron)
  plaque.label('OHIO STATEHOUSE',1.36,1.14,0.165,0.04,'#f6dfa8','Georgia, serif')
  plaque.label('McKinley Memorial',1.12,1.25,0.172,0.04,'#ffeddb','Georgia, serif')
  plaque.label('1 9 0 6',0.90,0.45,0.15,0.04,'#f6dfa8','Georgia, serif')
}

export function grounds(m: Masonry) {
  pavement(m)
  memorial(m)
  // West portico and its processional way. Flush pavers sit above the OSM
  // paths and beneath visitors' feet. Furniture sits outside the walkways.
  paving(m,-58.18,-1.13,48.3,5.8,0.107,0xe6d5ba)
  paving(m,-58.18,-1.13,48.3,4.59,0.119,0xbda998)
  paving(m,-37.71,0,7.42,37.59,0.127,0xe1ceaf)
  paving(m,-37.71,0,7.42,35.08,0.139,0xc9b7a8)
  // Leave a grate around the tree in the west plaza.
  m.round(-39.55,-7.28,1.19,0.13,0.164,iron,24)
  m.round(-39.55,-7.28,1.11,0.164,0.167,0x5a4739,24)
  for (let i=0; i<24; i++) {
    const a = Math.PI*i/12, dx = Math.cos(a), dz = Math.sin(a)
    m.face([[0.65,-0.03],[0.65,0.03],[1.16,0.03],[1.16,-0.03]].map(([r,d]) =>
      [-39.55+r*dx-d*dz,0.174,-7.28+r*dz+d*dx]),iron)
  }
  for (const k of [-1,1]) {
    lamp(m,-34.72,k*17.42)
    lamp(m,-38.85,k*4.74,0.1,3.81,true)
    for (const x of [-51.6,-70.9]) {
      lamp(m,x,k*3.65-1.08,0.025,4.84,true)
      bench(m,x-2.27,k*3.39-1.08,k,true)
    }
    garden(m,-34.69,k*20.17,10.5,1.88)
    garden(m,-36.09,k*22.03,7.65,1.87,true)
    garden(m,-30.53,k*35.96,2.74,14.9)
    for (const distance of [27.01,40.16]) {
      bench(m,-41.82,k*distance,1,false)
      lamp(m,-46.8,k*distance,0.025,4.84,true)
    }
    // Broad Street and State Street plazas, raised planting beds and lanterns.
    paving(m,0,k*71.17,21.65,36.51,0.12,0xebd8ba)
    paving(m,0,k*71.17,15.11,36.51,0.135,0xc1afa4)
    garden(m,0,k*71.18,7.09,12.43,true)
    garden(m,0,k*64.01,7.09,1.81)
    for (const side of [-1,1]) {
      lamp(m,side*12.92,k*51.48,2.46,3.18)
      lamp(m,side*10.18,k*66.31)
      lamp(m,side*10.18,k*80.37)
      for (const z of [55.86,63.06,72.86]) bench(m,side*9.55,k*z,side,false)
      garden(m,side*20.55,k*49.17,12.5,2.46)
      garden(m,side*20.55,k*51.18,11.17,1.6,true)
    }
    lamp(m,77.34,5.78*k)
    garden(m,75.87,21.7*k,2.26,18.73)
  }
  paving(m,86.54,0.62,24.69,8.23,0.127,0xdecab3)
}
