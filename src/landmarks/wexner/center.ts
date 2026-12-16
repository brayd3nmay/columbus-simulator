import { Masonry, iron, lamp, stone, type Paint } from '../oval/masonry'
import {
  ceiling, clay, doors, glass, glazing, paving, prism, red, spine, white, zinc, type Point,
} from './structure'

const right = Math.PI/2
const depth = 157.34
const bay = depth/42
const rail = [-10.13,-6.28,-2.43,1.42]

// A remnant of the earlier Armory. The masonry is split into separate arcs
// with dark recessed reveals and flares back outward at the parapet.
function turret(
  m:Masonry, x:number,z:number,r:number,h:number, from = -Math.PI, to = Math.PI,
  segments=24, paint:Paint=clay,
) {
  const lift = Math.min(3,h*.194)
  const profile = [[0,1],[h-lift*1.49,.788],[h-lift*.97,.982],[h-.12,.982],[h,1]]
  const pt = (i:number, y:number, scale:number):Point=>{
    const a=from+(to-from)*i/segments
    return [x+r*scale*Math.sin(a),y,z+r*scale*Math.cos(a)]
  }
  for (let i=0;i<segments;i++) {
    const u = i*r*(to-from)/segments
    for (let k=1;k<profile.length;k++) {
      const [y,b]=profile[k-1], [top,t]=profile[k]
      const a=pt(i,y,b), c=pt(i+1,y,b), d=pt(i+1,top,t), e=pt(i,top,t)
      m.face(k===4 ? zinc : paint,a,c,d,e,k===1 ? .49 : .91,u,y)
      if (i===0 && to-from<2*Math.PI) m.face(clay,[x,y,z],a,e,[x,top,z])
      if (i===segments-1 && to-from<2*Math.PI) m.face(clay,c,[x,y,z],[x,top,z],d)
    }
    m.face(iron,pt(i,h,1),pt(i+1,h,1),[x,h,z])
  }
}

function south(m:Masonry) {
  // Glass reading room behind a deep brick arch cut off by the adjacent wall.
  m.frame(-23.43,-11.12,0,()=>glazing(m,13.14,8.24,7,5))
  m.box(white,-23.43,8.22,-12.86,13.14,3.08,3.11)
  m.box(red,-18.3,4.91,-13.58,7.79,7.2,4.88)
  m.roof(clay,-18.3,10.55,-11.76,7.85,.77,1.61,7.85,3.06)
  m.box(clay,-18.3,11.31,-11.76,7.85,1.7,3.06)
  m.box(clay,-13.34,0,-13.52,4.66,13.13,5.92)
  m.roof(red,-13.34,12.19,-13.52,4.67,.76,5.93,5.66,7.06)
  m.box(red,-13.34,12.93,-13.52,5.67,1.96,7.07)
  m.box(zinc,-13.34,14.89,-13.52,5.74,.13,7.15)
  m.frame(-22.38,-9.96,0,()=>{
    const radius=3.54
    for (let i=0;i<24;i++) {
      const arc = (j:number,z:number):Point=>[radius*Math.cos(j*Math.PI/24),.3+radius*Math.sin(j*Math.PI/24),z]
      const a=arc(i,0), b=arc(i+1,0)
      if (b[0] > -.87) {
        m.face(clay,b,a,[a[0],8.73,0],[b[0],8.73,0])
        m.face(ceiling,b,arc(i+1,-1.3),arc(i,-1.3),a)
      }
    }
    m.box(clay,5.87,0,-.56,4.66,8.71,1.12)
    m.arc(white,0,.3,.04,3.57,3.57,.45)
    m.arc(zinc,0,.3,.053,3.24,3.24,.057)
    m.box(red,3.26,7.72,-.4,9.89,1.43,1.57)
    m.roof(clay,3.26,7.09,-.4,9.89,.64,.83,9.89,1.57)
    m.uplight(4.17,.45,.05,2.21,6.57)
  })
  turret(m,-11.25,-10.55,3.78,5.31,-1.45,.06,10)
  turret(m,-34.26,-15.66,2.47,7.18,-2.84,1.26,9,red)
  m.frame(-24.88,-10.26,0,()=>glazing(m,3.93,8.28,2,5))
  m.drum(0x29363b,-29.61,0,-12.49,2.35,17.34,1.59,16)
  turret(m,-29.61,-12.49,3.97,18.17,-.37,1.07,8)
  turret(m,-29.61,-12.49,3.97,17.42,-2.68,-.62,9,red)
  turret(m,-29.61,-12.49,3.97,17.74,1.22,3.57,10)
  for (const yaw of [-1.56,.23]) m.frame(-29.61,-12.49,yaw,()=>{
    m.face({color:0,finish:'wash'},[-1.5,.52,4.02],[1.5,.52,4.02],[1.5,13.5,3.2],[-1.5,13.5,3.2])
  })
  m.frame(-33.92,-20.11,-right,()=>{
    m.box(clay,0,0,-.73,12.21,6.74,1.39)
    m.box(red,0,6.71,-.8,12.68,1.21,1.78)
    m.frame(-3.88,.1,0,()=>glazing(m,4.18,5.06,2,3))
    m.uplight(1.27,.07,0,5.93,6.48)
  })
}

function galleries(m:Masonry) {
  // Free-standing sections on either side of OSM's east-west tunnel. The upper
  // slab bridges the gap, so the through-route remains open at walking height.
  prism(m,[[-33.9,-18.75],[-31.7,-14.42],[-28.3,-11.34],[-10,-11.34],[-10,-25.89],[-33.9,-25.89]],
    clay,zinc,0,8.16)
  prism(m,[[-33.9,-18.75],[-27.54,-12.5],[-10,-12.5],[-10,-32.42],[-33.9,-32.42]],white,ceiling,7.92,3.19)
  m.box(white,-21.96,4.46,-28.1,23.9,3.6,4.5)
  m.box(ceiling,-21.96,0,-31.32,23.9,8.17,2.21)
  for (let x=-32;x< -9;x+=2.75) {
    m.box(lamp,x,4.39,-28.1,.16,.09,3.2)
    m.box(zinc,x,0,-25.88,.13,4.49,.15)
    m.box(zinc,x,0,-30.21,.13,4.49,.15)
  }

  const back: [number,number][]=[[-25.79,-32.46],[-27.19,-35.5],[-30.54,-50.28],
    [-34.34,-49.43],[-34.23,-53.04],[-8.91,-58.79],[-17.56,-99.48],[-25.81,-99.57],
    [-30.13,-119.54],[-22.96,-121.16],[-25.37,-131.8],[-44.31,-131.68],[-47.55,-147.32],
    [-11.56,-155.76],[-9.63,-155.76],[-9.63,-32.46]]
  prism(m,back,stone,ceiling,0,10.01)
  prism(m,[[-25.9,-32.4],[-27.25,-35.5],[-30.65,-50.17],[-10.13,-54.85],[-10.13,-32.4]],
    0xdddace,0xdcdcd9,10.01,1.88)
  m.frame(-15.14,-32.32,0,()=>{
    m.panel(glass,0,5.57,.04,18.91,2.64)
    for (let i=-5;i<=5;i++) m.box(zinc,i*1.73,5.57,.082,.083,2.61,.13)
  })
  m.frame(-28.9,-42.6,-right+.222,()=>{
    m.panel(glass,0,2.75,.22,14.15,3.51)
    for (let i=-4;i<=4;i++) m.box(white,i*1.7,2.75,.29,.13,3.51,.21)
  })
  m.frame(-27.47,-152.19,.23,()=>{
    m.frame(0,0,Math.PI,()=>{
      glazing(m,30.95,7.58,18,4)
      doors(m,2.36)
    })
    m.box(ceiling,0,8.27,1.97,32.38,2.17,4.54)
    m.box(red,-13.13,0,2.16,3.72,13.1,4.94)
    m.box(red,-13.13,13.08,2.16,4.23,1.03,5.31)
    m.box(zinc,-13.13,14.09,2.16,4.39,.13,5.42)
  })

  // Two sloping roof lanterns and the service penthouses seen from above.
  for (const [x,z,w,d] of [[-22.65,-22,13.82,4.76],[-17.36,-107.85,12.61,5.16],[-32.64,-139.84,17,6.22]]) {
    m.box(ceiling,x,9.98,z,w+.53,1.33,d+.31)
    m.roof(0x85a8b4,x,11.31,z,w,1.74,d,w,0)
    for (let i=-5;i<=5;i++) m.roof(white,x+i*w/10,11.32,z,.12,1.8,d,.12,0)
    m.box(zinc,x,13.04,z,w+.21,.14,.27)
  }
  for (const [x,z] of [[-22.11,-40.16],[-19.3,-115.74],[-21.28,-137.41]]) {
    m.box(0x979796,x,10,z,5.27,3.84,6.55)
    m.box(white,x,13.82,z,5.66,.17,6.84)
    for (let j=0;j<6;j++) m.panel(0x484f52,x,12.04+j*.22,z+3.289,3.76,.086)
  }
}

function passage(m:Masonry) {
  // The white scaffold aligns to the city grid instead of the older campus grid.
  for (const [start,end] of [[2.78,7],[8,42]]) {
    const z=-(start+end)*bay*.5, d=(end-start)*bay
    m.box(ceiling,-6.39,0,z,7.33,4.94,d)
  }
  m.box(white,-6.39,4.87,-83.875,7.33,3.99,146.93)
  m.box(0x83aab9,-6.39,8.86,-83.875,6.96,.28,146.93)
  for (const x of [-9.92,-7.13,-3.06]) m.box(white,x,9.11,-83.875,.176,.19,146.93)
  m.frame(-6.39,-10.33,0,()=>{
    glazing(m,7.38,6.03,5,4)
    doors(m,2.44)
  })
  m.frame(-6.43,-157.41,Math.PI,()=>{
    glazing(m,7.42,7.36,5,4)
    doors(m,2.44)
  })
  for (const side of [-1,1]) {
    const x=side===1 ? -2.68 : -10.09
    for(let i=3;i<42;i++) {
      const z=-(i+.5)*bay
      if (side===-1 && (i < 15 || i>23)) continue
      m.frame(x,z,side*right,()=>{
        if (i!==7) glazing(m,bay,5.92,2,3)
        if(i===4) doors(m,2.43)
        if(i===7) m.panel(white,0,4.84,.017,bay,1.12)
        m.box(i%4===0 ? stone : white,0,5.91,.061,bay-.011,2.78,.19)
      })
    }
  }
  // Floor and roof decks split by the two crossing paths.
  m.box(paving,-4.39,.006,-78.68,11.97,.032,157.36)
  m.box(paving,-22.6,.01,-28.1,23.9,.034,4.23)
  m.box(white,-6.29,4.88,-28.12,7.68,.2,3.88)
  for (const x of rail) {
    for (const y of [4.62,8.48]) m.box(white,x,y,-depth/2,.143,.196,depth+.14)
    m.box(0xb1a38d,x,.042,-depth/2,.12,.014,depth)
  }
  for (let i=0;i<=42;i++) {
    const z=-i*bay
    for (const x of rail) {
      const start=x===rail[0] && i<3 ? 4.62 : 0
      if(x< -3 && i>3 && i<42) continue
      m.box(white,x,start,z,.148,8.68-start,.151)
      if (!start) {
        m.box(zinc,x,.04,z,.255,.13,.25)
        m.contact(x,z,1.32,1.35)
      }
    }
    for(const y of [4.64,8.51]) m.box(white,-4.355,y,z,11.71,.14,.141)
    if (i>=3) m.box(white,-6.39,9.1,z,7.12,.12,.114)
    if(i===42)continue
    if(i%2===0) {
      m.box(lamp,-.49,4.53,z,2.73,.077,.095)
      if (i>3) m.frame(-2.59,z-bay/2,right,()=>m.uplight(0,.19,0,3.1,5.73))
    }
    if(i<4) {
      for(let j=1;j<3;j++) m.box(white,-4.36,4.68,z-j*bay/3,11.64,.094,.107)
    }
  }

  // White sails over the vitrines and the street-facing brick piers.
  m.box(white,-2.31,6.23,-17.99,.29,3.17,12.51)
  for (const x of [-5.47,-3.23]) m.box(zinc,x,4.79,.038,.051,3.79,.046)
  for (const z of [-18.11,-15.51,-14.37,-11.78]) m.box(zinc,1.45,4.79,z,.046,3.79,.051)
  m.box(stone,-4.51,8.66,-21.46,4.67,2.37,10.18)
  turret(m,3.97,-24.86,2.04,10.73,-Math.PI,Math.PI,8,red)
  turret(m,3.91,-32.56,2.05,7.39,-Math.PI,Math.PI,8)
  for(const z of [-24.86,-32.56]) m.frame(3.97,z,right,()=>m.uplight(0,.32,1.96,3.17,6.97))
}

export function artsCenter(m:Masonry) {
  m.frame(...spine,()=>{
    galleries(m)
    south(m)
    passage(m)
  })
}
