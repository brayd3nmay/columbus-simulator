import * as T from 'three'
import { bay } from './stadium/geometry'
import { band,base,doorway,glassWall,gunmetal,roof,sheet,silver,slab,stone,stoneWall,vent,wall,
  type Site } from './rpac/geometry'
import { batches, type Batches } from './rpac/materials'
import { track } from './rpac/track'
import { aquatics } from './rpac/aquatics'

// The west roof carries an array of 367 solar panels in a stepped outline.
function solarArray(m:Batches) {
  const y=23.62
  for(let row=0;row<23;row++) for(let col=0;col<21;col++) {
    const edge=Math.min(col,20-col)+Math.min(row,22-row)
    const cutout=col>=6 && col<=13 && row>=6 && row<=15 &&
      Math.min(col-6,13-col)+Math.min(row-6,15-row)>0
    if(edge<4||cutout)continue
    const x=-65.5+(col-10)*1.29,z=-47.3+(row-11)*1.59
    m.photovoltaic.quad([x-.64,y,z+.79],[x+.64,y,z+.79],[x+.64,y+.17,z-.79],
      [x-.64,y+.17,z-.79],(row+col)%3===1?0xf4f6ff:0xbcd1e7)
    if(edge===4||row===0||row===22||col===0||col===20) {
      m.metal.box(base,x,y-.1,z,1.31,.16,1.61,0xc4beb2)
    }
  }
}

function gym(m:Batches) {
  // Upper glass volume follows the curved roof edge back to the glazed mall.
  const line:Site[]=[[-48,-78.8],[-36,-78.8]]
  for(let i=1;i<=13;i++) {
    const t=i/13
    line.push([-36+16*t+14.4*t*t,-78.8-36*t+10.3*t*t])
  }
  const curve:Site[]=[...line,[-6.06,-1.2],[-48,-1.2]]
  slab(m.metal,curve,20.68,0x8f9091)
  for(let i=1;i<line.length;i++) {
    const side=wall(line[i-1],line[i])
    const u=(i-1)*.134
    sheet(m.glass,side,7.6,13.09,0,0xc3d3e5,.134,.72,u)
    band(m.metal,side,20.73,.24,.38,gunmetal)
    m.metal.box(side.frame,side.width/2,14.22,.07,.14,13.16,.21,gunmetal)
  }
  glassWall(m,wall([-5.6,-104.5],[-6.06,-1.2]),20.71)
  glassWall(m,wall([-6.06,-1.2],[-48,-1.2]),20.69)
  stoneWall(m,wall([-48,-1.2],[-48,-78.8]),20.74)
  // The rec-center portal bridges the gap from the oval track to the first truss.
  m.metal.box(base,-49.7,12.25,-82.54,5.38,4.54,7.83,0x787276)
  m.metal.box(base,-50.04,10,-82.54,5.5,.55,7.9,gunmetal)
  m.metal.box(base,-50.04,14.62,-82.54,5.5,.28,7.9,silver)
  // The courtyard curtain wall is shaded with long metal outriggers.
  for(let i=0;i<32;i++) {
    const z=-101.4+i*3.1
    m.metal.box(base,-5.02-(z+101)*.0045,15.16,z,2.49,.18,.17,silver)
    m.metal.box(base,-5.02-(z+101)*.0045,10.6,z,2.49,.18,.17,silver)
  }
  for(const y of [10.6,15.16]) for(let i=0;i<4;i++){
    const x=-4.92+i*.25
    m.metal.box(base,x,y,-53,.17,.11,92.3,0x8c9398)
  }
  const court:Site[]=[[-81.4,-82],[-9,-105.3],[-5.6,-104.5],[-7.4,-77.8],[-81.4,-77.8]]
  slab(m.metal,court,9.68,0x8d949a)
  const front=wall(court[0],court[1])
  // Paved entrance terrace and corner pilasters ground the overhead track.
  m.cladding.quad(front.frame(-34,.059,7.3),front.frame(24,.059,7.3),
    front.frame(24,.059,-.3),front.frame(-34,.059,-.3),0xccc5bc,[0,0,3.6,1.2])
  glassWall(m,front,9.65)
  sheet(m.glass,wall(court[1],court[2]),0,10,.02,0xfffaff,.12,.62)
  const entry=bay(-51.4,-91.65,Math.atan2(-23.3,-72.4))
  doorway(m,entry,9.6)
  m.metal.box(entry,0,4.07,.53,13.64,1.34,1.25,gunmetal)
  m.sign.panel(entry,0,4.07,1.18,11.96,1.09)
  for(const x of [-79,-75.4]) m.metal.box(base,x,10,-80,2.8,20,4.07,0x736c65)
  m.metal.box(base,-90.2,9.31,-41.53,18,18.62,80.84,0x9a9590)
  roof(m,-90.2,-41.53,18.07,80.84,18.7,0x9e9c95)
  const west=wall([-99.21,-1.12],[-99.21,-81.92])
  stoneWall(m,west,18.73)
  glassWall(m,west,6.38,.29)
  sheet(m.glass,west,12.65,1.2,.125,0xb6ced7,3.4,.08)
  m.metal.box(base,-64.72,11.61,-50.94,33.49,23.22,56.18,0x8b8276)
  roof(m,-64.72,-50.94,33.55,56.24,23.3,0xa4a19d)
  const north=wall([-81.55,-79.1],[-47.92,-79.1])
  stoneWall(m,north,23.32,0x9e958c,9.72)
  sheet(m.glass,north,15.6,.94,.013,0xe7dbcd,1.95,.1)
  m.metal.box(base,-64.59,8.61,-11.9,33.42,17.23,21.85,0xa89482)
  roof(m,-64.59,-11.92,33.45,21.86,17.28,0x9f9d95)
  // Backfill the seam beside the lower roof of the west gym.
  const terrace=wall([-48.1,-.91],[-99.21,-.91])
  stoneWall(m,terrace,17.36,0xb1a79b,10.46)
  sheet(m.glass,terrace,13.9,1.42,.12,0xaabbca,2.3,.11)
  m.metal.box(base,-48.16,18.44,-40,.38,4.57,78.4,0x878789)
  for(let i=0;i<39;i++)m.metal.box(base,-99.6 + i*1.31,14.55,-.56,.08,5.43,.27,0xa09e98)
  const south:Site[]=[[-99.3,-1.4],[-48,-1.4],[-48,14.9],[-101,6.35]]
  slab(m.metal,south,10.54,0x999994)
  for(let i=1;i<4;i++) glassWall(m,wall(south[i],south[(i+1)%4]),10.54)
  for(const x of [-31,-24,-17]) vent(m,x,-69,20.71,1.76)
  for(const x of [-25,-16,-10]) vent(m,x,-22,20.71,2.2)
  solarArray(m)
}

function education(m:Batches) {
  // Physical Activity and Education Services, east of the glass bridge.
  const plan:Site[]=[[20.1,-115.9],[32,-116.5],[123,-109.4],[123,-100.2],[106.2,-100.3],
    [106.4,-77.4],[63.1,-77.4],[63.1,-20.2],[76.5,-20.6],[76.7,-1],[51,-1],
    [51,1.12],[20.1,1.12]]
  slab(m.metal,plan,14.58,0x9a9996)
  for(let i=0;i<plan.length;i++) {
    const a=plan[i],b=plan[(i+1)%plan.length]
    const side=wall(a,b)
    stoneWall(m,side,14.65,i===1?0xaaa296:stone)
    if(i===0||i===1) {
      const last=i===1
      const right:Site=[last?82:b[0],last?-112.6:b[1]]
      const front=wall(a,right)
      glassWall(m,front,3.97,.16)
      sheet(m.glass,front,7.45,1.01,.09,0xf3efde,front.width/20,.09)
      if(last) {
        const wing=wall(right,b)
        sheet(m.glass,wing,6.7,3.1,.2,0x8e999b,2.5,.24)
        for(let j=0;j<23;j++) {
          m.metal.box(wing.frame,15-j*1.37,8.28,.53,.25,3.38,.94,silver)
        }
      }
    } else if(side.width>18) {
      for(let j=0;j<3;j++) {
        sheet(m.glass,side,1.37+j*4,1.96,.08,j===0?0xd9ceab:0x958b85,side.width/25,.16)
      }
    }
  }
  m.metal.box(base,52.12,18.5,-90.9,60.48,8.24,25.3,0x9f988a)
  roof(m,52.12,-90.9,60.54,25.34,22.69,0xa3a096)
  const fascia=wall([21.8,-103.79],[82.41,-103.79])
  stoneWall(m,fascia,22.69,0x99978f,14.46)
  sheet(m.glass,fascia,16.65,.97,.041,0xddcca7,3.11,.08)
  m.metal.box(base,51.5,22.89,-89.7,22.13,.42,2.42,gunmetal)
  m.glass.quad([40.5,23.14,-88.57],[62.52,23.14,-88.57],[62.52,23.14,-90.84],
    [40.5,23.14,-90.84],0x8fa8b1,[0,0,1,.125])
  const gymSide=wall([20.03,-.6],[20.03,-115.93])
  sheet(m.glass,gymSide,.32,3.53,.16,0xd2d1b4,4.43,.22)
  for (const z of [-14,-55,-96]) doorway(m,bay(19.81,z,-Math.PI/2),4.12)
  roof(m,41.55,-39.4,42.99,76.64,14.74,0x9b9c9a)
  // Lower south side of the pedestrian mall is spanned above the plaza.
  m.metal.box(base,1.17,9.52,6.82,98.06,5.94,15.66,silver)
  for(const x of [-40,-28,-16,-4,8,20,32,44]) {
    for(const z of [2.41,10.91]) m.light.box(base,x,6.5,z,3.8,.11,.18)
  }
  for (const side of [wall([-47.9,-1.1],[50.2,-1.1]),wall([50.2,14.78],[-47.9,14.78])]) {
    glassWall(m,side,11.67,6.89)
    band(m.metal,side,6.68,.41,.36,gunmetal)
  }
  roof(m,1.2,6.78,98.13,15.7,12.57,0xc7cbce)
  for (const x of [-46,-11,22,48]) {
    m.metal.box(base,x,3.41,6.82,.74,6.82,15.16,0xafa99d)
  }
  for (const x of [27,30,33,70]) vent(m,x,-97,22.71,1.5)
}

export function createRPAC(): T.Group {
  const m=batches()
  gym(m)
  track(m)
  education(m)
  aquatics(m)
  const result=new T.Group()
  result.name='Recreation and Physical Activity Center'
  result.position.set(-490,0,-1580)
  result.rotation.y=.145
  for(const [name,batch] of Object.entries(m)) batch.addTo(result,'RPAC '+name)
  return result
}
