import { Masonry, iron, lamp, ledge, stone, trim, type Paint } from '../oval/masonry'
import { gardenArc as arc, gardenBoundary, shrubs } from './garden'
import { paving, prism, spine, strip, type Point, type Site } from './structure'

const concrete=0xb7ad9e
const granite=0x868276
const retaining:Paint={color:0xbaac99,finish:'ashlar'}
const panel:Paint={color:0xd2b7a2,finish:'pavers'}
const line:Paint={color:0x948b7f,finish:'pavers'}
const scarlet = 0xc92c3d

function whisperingWall(m:Masonry) {
  // Bowl of stepped concrete on College Road and the raised garden over the theater.
  const pt=(i:number,r:number,y:number):Point=>{
    const [x,z]=arc(i,r)
    return [x,y,z]
  }
  for(let i=0;i<24;i++) {
    for(let j=0;j<6;j++) {
      const r=3.24+j*.672, y=.32*j
      m.face(concrete,pt(i,r,y),pt(i+1,r,y),pt(i+1,r,y+.32),pt(i,r,y+.32),.44)
      m.face(0xd2c8b6,pt(i+1,r+.675,y+.32),pt(i,r+.675,y+.32),pt(i,r,y+.32),pt(i+1,r,y+.32))
    }
  }
  const outline=gardenBoundary()
  prism(m,outline,retaining,null,0,1.91)
  for(let i=0;i<outline.length;i++) {
    const a=outline[i],b=outline[(i+1)%outline.length]
    strip(m,ledge,a,b,.36,1.91,.15)
  }
  for(const i of [0,24]) strip(m,concrete,arc(i,3.21),arc(i,7.27),.27,0,1.92)
  m.frame(197.07,-1652.87,0,()=>{
    m.drum(granite,0,0,0,.82,.06,.82,32)
    m.drum(ledge,0,.06,0,.71,.011,.71,32)
  })
  m.frame(213.8,-1651.76,Math.PI/2-.0795,()=>{
    for(const i of [-3,-1,1,3]) {
      m.box(iron,i*3.12,.42,0,.79,.26,.26)
      m.panel(lamp,i*3.12,.47,.14,.55,.091)
    }
  })
}

function arrival(m:Masonry) {
  m.frame(...spine,()=>{
    // A flat path through the steel frame. The outer nosing fans into the plaza.
    prism(m,[[-10.14,.13],[1.42,0],[.83,4.48],[-.56,9.12],[-2.77,15.78],
      [-5.57,24.92],[-10.27,25.9]],panel,panel,.004,.038)
    for (const x of [-10.07,-6.28,-2.43]) {
      const z=x> -4 ? 14.82:25.17
      m.box(line,x,.046,z/2,.155,.011,z)
    }
    for(let i=0;i<8;i++) {
      const z=i*3.12+1.6, right=1.18-.268*z
      m.box(line,(right-10.13)/2,.043,z,right+10.13,.011,.081)
    }
    for(let i=0;i<5;i++) {
      const x=1.52+i*.31, y=.252-i*.049
      const line:Site[]=[[x,-9.94],[x,.11],[x-.62,4.59],[x-2.04,9.21],[x-4.27,15.81],[x-7.09-i*.29,24.82]]
      for(let j=1;j<line.length;j++) strip(m,ledge,line[j-1],line[j],.394,0,y)
    }
    for (let i=0;i<6;i++) m.box(0xbdb6a8,1.89,0,-2*i,.072,1.24,.072)
    m.box(trim,1.89,1.23,-5,.112,.066,10.1)
  })

  // The paved arms extending to High Street and south to Sullivant Hall.
  m.frame(226.58,-1679.22,-.071,()=>{
    m.box(paving,46.91,.006,0,93.82,.026,9.33)
    for (const s of [-1,1]) {
      m.box(line,46.8,.034,s*2.68,93.53,.013,.144)
      m.box(concrete,46.8,.034,s*4.53,93.53,.013,.215)
    }
    for(let i=0;i<31;i++) m.box(line,1.77+i*3,.033,0,.073,.012,9.15)
  })
  strip(m,paving,[211.1,-1636.04],[316.67,-1651.21],3.91,.002,.026)
  strip(m,paving,[317.71,-1652.11],[313.58,-1687.06],8.04,.004,.027)
  prism(m,[[314.78,-1682.2],[321.84,-1683.22],[325.22,-1660.04],[318.1,-1658.83]],
    panel,panel,.002,.035)
}

function plazaSeating(m:Masonry) {
  strip(m,concrete,[303.31,-1670.27],[307.59,-1669.97],.72,0,.67)
  strip(m,concrete,[307.6,-1669.96],[311.41,-1669.7],.72,0,.67)
  for (const [x,z] of [[312.85,-1675.3],[320.11,-1670.84]]) {
    m.drum(concrete,x,0,z,1.12,.57,1.22,20)
    m.drum(0x6b543e,x,.57,z,1.05,.037,1.05,20)
  }
  for (const [x,z] of [[232.6,-1669.51],[250.9,-1666.43],[271.85,-1664.22],[291.07,-1663.4],
    [303.71,-1665.31],[309.51,-1666.52],[310.02,-1672.37]]) {
    m.frame(x,z,-.071,()=>{
      m.contact(0,0,3.8,3.29)
      for(const side of [-1,1]) {
        for (const s of [-1,1]) m.box(iron,.72*side,.01,.33*s,.081,.77,.071)
        m.box(iron,.72*side,.39,0,.071,.058,1.83)
        m.box(scarlet,0,.44,.84*side,2.11,.069,.37)
      }
      for (let i=-1;i<=1;i++) m.box(scarlet,0,.78,i*.285,2.21,.085,.266)
    })
  }
}

function pier(m:Masonry,x:number,z:number) {
  m.frame(x,z,.146,()=>{
    m.contact(0,0,3.12,3.19)
    m.box(ledge,0,0,0,1.49,.15,1.49)
    m.box(stone,0,.14,0,1.33,.82,1.33)
    m.box(trim,0,.85,0,1.44,.093,1.44)
    for(let i=0;i<4;i++)m.box(stone,0,.94+i*.654,0,1.207,.645,1.207)
    m.box(ledge,0,3.54,0,1.33,.14,1.33)
    m.box(trim,0,3.68,0,1.36,.416,1.36)
    m.box(stone,0,4.09,0,1.42,.099,1.42)
    for (let i=0;i<12;i++) {
      const a=i*Math.PI/12,b=(i+1)*Math.PI/12
      const y=(t:number)=>4.75-.589*Math.cos(t)
      m.drum(0xd5cbbd,0,y(a),0,.589*Math.sin(a),y(b)-y(a),.589*Math.sin(b),14)
    }
    for(const side of [-1,1]) {
      m.frame(0,0,side*Math.PI/2,()=>{
        m.panel(0x59473b,0,2.87,.619,.25,.38)
        m.uplight(0,.98,.63,1.14,2.51)
      })
    }
  })
}

function gateway(m:Masonry) {
  // The paired limestone piers at 15th and High and their curved wing walls.
  pier(m,317.78,-1659.53)
  pier(m,314.24,-1683.19)
  const walls:Site[][]=[
    [[317.78,-1659.53],[318.01,-1657.31],[318.38,-1656.08],[319.59,-1655.02],[321.11,-1654.64],[323.43,-1654.84]],
    [[314.24,-1683.19],[313.91,-1685.76],[314.26,-1687.21],[315.22,-1688.34],[316.48,-1689.12],[318.22,-1689.56]],
  ]
  for (const wall of walls) {
    for(let i=1;i<wall.length;i++) {
      strip(m,stone,wall[i-1],wall[i],.88,0,1.14)
      strip(m,ledge,wall[i-1],wall[i],.98,1.14,.14)
    }
    for (const i of [1,4]) {
      const [x,z]=wall[i]
      m.box(iron,x,1.28,z,.23,.066,.23)
      m.box(lamp,x,1.34,z,.189,.093,.189)
    }
  }
}

export function artsPlaza(m:Masonry) {
  whisperingWall(m)
  shrubs(m)
  arrival(m)
  plazaSeating(m)
  gateway(m)
}
