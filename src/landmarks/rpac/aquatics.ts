import { bay, type Point } from '../stadium/geometry'
import { random } from '../../data'
import { type Batches } from './materials'
import { band,base,doorway,glassWall,gunmetal,sheet,silver,slab,stone,
  stoneWall,vent,wall,type Site } from './geometry'

function pavilion(m:Batches) {
  const plan:Site[]=[[-42.7,51.4],[9.4,42.2],[9.6,143.9],[7.9,152.8],[-42,152.9]]
  slab(m.metal,plan,15.28,0xacb1b2)
  for(let i=0;i<plan.length;i++) {
    const side=wall(plan[i],plan[(i+1)%plan.length])
    stoneWall(m,side,15.46,0xbdb8aa)
    if(i===0) {
      // The recessed main entrance faces the plaza on the short, oblique side.
      const f=side.frame
      const entry=bay(-5.28,44.72,Math.atan2(-9.2,-52.1))
      m.metal.box(entry,0,2.34,.031,13.13,4.7,.13,gunmetal)
      sheet(m.water,{frame:entry,width:12.64},.03,4.36,.15,0xddf4fc,.82,.26)
      doorway(m,entry,7.84,true)
      m.lettering.panel(entry,0,5.18,.19,13.2,.98,0x312b2d)
      const north=wall([-41.7,51.06],[-15.51,46.43])
      sheet(m.water,north,3.16,.82,.18,0xa8c5cc,1.49,.075)
      m.metal.box(f,-20.2,10,.27,10.76,8.95,.72,gunmetal)
      for(let j=0;j<31;j++)m.metal.box(f,-20.2,6+j*.26,.69,10.67,.081,.23,silver)
    } else if(i===1||i===4){
      // Linear concrete brise-soleil along the competition pool.
      glassWall(m,side,13.92,4.95,true)
      const count=40
      for(let j=0;j<=count;j++) {
        const pos=side.width*(j/count-.5)
        m.metal.box(side.frame,pos,9.48,.83,.19,9.13,1.71,0xbcb7ae)
      }
      for(let j=0;j<4;j++)band(m.metal,side,5.06+j*2.92,.14,2.17,0xd6d2c6)
    } else if(i===3) {
      sheet(m.water,side,4.51,7,.11,0xa7c2c9,2.12,.55)
    }
  }
  // Raised north lights over the 50-metre pool.
  for(let i=0;i<5;i++) {
    const z=60.7+i*12.33
    m.metal.quad([-28.8,15.28,z],[-4.3,15.28,z],[-4.3,17.32,z+11.93],[-28.8,17.32,z+11.93],0x858b91)
    m.water.quad([-28.8,15.34,z+11.93],[-4.3,15.34,z+11.93],[-4.3,17.3,z+11.93],
      [-28.8,17.3,z+11.93],0x95bfd7,[0,0,1.5,.23])
    for(const x of [-28.8,-4.3]) {
      m.metal.quad([x,15.21,z],[x,15.21,z+11.93],[x,17.32,z+11.93],[x,15.21,z],silver)
    }
  }
  for(const x of [-24,-12]) vent(m,x,148.5,15.29,2.71)
}

function pool(m:Batches) {
  const plan:Site[]=[[-87,34.6],[-47.8,34.9],[-52.4,106.5],[-78.3,105]]
  slab(m.metal,plan,9.26,0xbcbebd)
  for(let i=0;i<4;i++) {
    const side=wall(plan[i],plan[(i+1)%4])
    stoneWall(m,side,9.34,0xbfc5c3)
    if(i===0||i===1) glassWall(m,side,8.6,.82,true)
    else sheet(m.water,side,4.95,3.88,.04,0x97b3c6,side.width/23,.29)
  }
  const pergola=wall([-87.14,34.78],[-82.88,65.92])
  for(let j=0;j<17;j++) m.metal.box(pergola.frame,j*1.9-15.3,8.61,-1.4,.13,.4,7.3,silver)
  const glass=wall([-87.38,34.6],[-47.8,34.9])
  for(let j=0;j<23;j++) {
    m.metal.box(glass.frame,j*1.7-18.82,8.29,1.4,.16,.45,4.38,silver)
  }
}

export function aquatics(m:Batches) {
  pavilion(m)
  pool(m)
  // Monumental stair landing and public path between the buildings.
  slab(m.metal,[[-48,-1],[50,-1],[50,34],[-48,34]],.054,0xc9c3b6)
  slab(m.metal,[[-44,34],[14,34],[14,44],[-44,54]],.061,0xbfb7a8)
  for(const x of [-33,-25,-17,-9,-1,7]) {
    m.metal.box(base,x,.063,16,.06,.016,31,0x989083)
  }
  for(const z of [18,23,28]) {
    m.metal.box(base,-10,.066,z,75,.015,.04,0x91897e)
  }
  const rand=random(1123)
  for(const x of [-36,-24,21,38]) {
    m.metal.box(base,x,.49,33.57,7,.83,2.53,stone)
    m.metal.box(base,x,.88,33.57,6.77,.08,2.24,0x69533e)
    // Low, overlapping crowns in the four planters along the terrace.
    for(let j=0;j<9;j++) {
      const h=1.25+rand()*.32, color=rand()>.6?0x8aab50:0x6f9844
      const at=(k:number,top:boolean):Point=>{
        const angle=k*Math.PI/3+j
        return [x+(j-4)*.68+Math.sin(angle)*(top ? .48 : .71),top ? h : .89,
          33.57+Math.cos(angle)*(top ? .69 : 1.13)]
      }
      for(let k=0;k<6;k++){
        m.garden.quad(at(k,false),at(k+1,false),at(k+1,true),at(k,true),color)
      }
      for(const k of [0,3])m.garden.quad(at(k,true),at(k+1,true),at(k+2,true),at(k+3,true),color)
    }
  }
  // Paving, benches and planting along the north-south pedestrian mall.
  m.cladding.quad([-7,.043,.05],[20,.043,.05],[20,.043,-117],[-7,.043,-117],0xc4b9a9,[0,0,3,9])
  for(let i=0;i<8;i++) {
    const z=-93.5+i*10.52
    if(i===4)continue
    m.metal.box(base,.49,.098,z,9.62,.164,9.13,0x878779)
    m.garden.quad([-4.23,.188,z+4.48],[5.21,.188,z+4.48],[5.21,.188,z-4.48],
      [-4.23,.188,z-4.48],0xa3b361)
    m.metal.box(base,4.89,.27,z,.74,.4,6.6,0x9f927f)
    for(let j=0;j<6;j++) m.metal.box(base,4.53+j*.14,.49,z,.119,.052,6.65,
      j%2===0?0xb58d67:0xa97853)
    m.metal.box(base,13.5,.084,z-3.5,3.9,.1,4.02,0x827762)
    m.garden.quad([11.6,.14,z-1.58],[15.4,.14,z-1.58],[15.4,.14,z-5.42],
      [11.6,.14,z-5.42],0x95815c)
  }
}
