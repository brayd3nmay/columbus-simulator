import { lit, rect } from '../downtown/masonry.ts'
import { Church, brick, stone, limestone, ashlar, slate, copper, iron, lead, gold } from './architecture.ts'

export function stJoseph(m:Church) {
  const stonework=stone(0xc1a674,2.36), trim=0xd9c49c,wallRoof=0x73736e, x=-24.94
  // The western enclosure is separated from the sanctuary by a garden.
  m.wing(28.92,-1.11,14.63,46.08,8.87,0xbea578,slate)
  m.hip(28.92,-1.11,14.63,46.08,8.87,11.25)
  m.wing(4.1,12.91,35.83,13.06,8.87,0xbea578,slate)
  m.hip(4.1,12.91,35.83,13.06,8.87,10.53)
  m.wing(-9.38,15.24,9.4,19.68,8.64,0xbea578)
  const {front}=m.nave(x,0,12.13,50.44,20.17,23.65,stonework,wallRoof,7,'point',false,trim)
  for(const sign of [-1,1]){
    const aisleX=x+sign*8.84
    const aisle=m.nave(aisleX,.13,5.63,49.98,11.91,13.94,stonework,wallRoof)
    const face=aisle.walls[sign>0?1:3]
    for(let i=0;i<7;i++) {
      const u=face.length*(i-3)/7
      m.window(face,u,3.05,2.49,11.34,'point',trim,3)
      m.buttress(face,u-face.length/14,1.02,12.14,stonework,trim,.9)
      if(m.detail) {
        const [a,b]=face.at(u-face.length/14,.15)
        m.spire(a,b,.69,12.18,14.67,ashlar,4)
      }
    }
    m.door(aisle.front,0,3.52,.86,7.44,'point',trim)
    m.rose(aisle.front,0,9.52,1.65,trim)
    m.door(front,sign*2.57,3.93,.89,7.6,'point',trim)
    m.window(front,sign*2.57,3.88,8.53,18.69,'point',trim,3)
    m.buttress(front,sign*5.37,1.09,20.23,stonework,trim,.76)
    const p=x+sign*5.37
    m.round(p,-25.61,.91,19.84,21.45,stonework,8)
    m.spire(p,-25.61,.93,21.45,23.25,trim,8)
    m.cross(p,-25.61,24.21,1.17,trim)
  }
  m.stairs(front,0,22.13,.89,2.85)
  front.relief(0,12.21,7.98,8.36,.4,trim)
  m.buttress(front,0,.73,19.35,stonework,trim,.65)
  m.rose(front,0,21.14,.8,trim)
  m.cross(x,-25.16,26.25,2.94,trim)
  // The cathedral was built without the pair of tall spires in its early drawings.
  // Preserve the flat bell tower and the much shorter pier on the opposite side.
  const tower=m.box(-14.69,-22.23,9.14,9.46,-2.4,24.8,stonework)
  for(const wall of tower) {
    for(const y of [8,17.41,24.15])wall.relief(0,wall.length+.14,y,y+.34,.24,trim)
    for(const sign of [-1,1])m.buttress(wall,sign*3.89,1.12,24.26,stonework,trim,.55)
    m.window(wall,0,2.65,9.16,16.78,'point',trim,2)
    m.window(wall,0,2.56,18.33,23.16,'point',trim,2)
  }
  m.door(tower[0],0,3.66,.85,7.46,'point',trim)
  m.stairs(tower[0],0,7.57,.85,1.9)
  const belfry=m.box(-14.69,-22.23,8.86,8.86,24.68,32.79,stonework)
  for(const face of belfry){
    m.window(face,0,2.19,25.63,31.88,'point',trim,2,lit(0x332d26,0xc98f53))
    if(m.detail)for(let y=26;y<30.46;y+=.29)face.panel(0,1.76,y,y+.09,.127,lead)
    for(const u of [-3.71,3.71])face.relief(u,1.29,24.84,32.79,.18,stonework)
  }
  m.box(-14.69,-22.23,9.18,9.18,32.79,33.17,trim,slate)
  m.cross(-14.69,-22.23,36.4,3.64,gold)
  m.box(-35.95,-24.19,2.07,2.71,-2,17.05,stonework)
  m.spire(-35.95,-24.19,1.41,17.02,21.77,trim)
  m.cross(-35.95,-24.19,22.55,1.11,trim)
}

export function firstCongregational(m:Church) {
  const rough=stone(0x787066,3.6),trim=0xd3c3aa,x=6.54, green=0x629181
  const {front,sides}=m.nave(x,-22.51,14.68,43.74,18.74,21.58,rough,green)
  const transept=m.nave(5.76,-13.58,27.72,11.98,15.32,19.42,rough,green,0,'point',true)
  for(const side of sides){
    const sign=side===sides[0]?-1:1
    for(let i=0;i<5;i++){
      const u=sign*(19.11-i*4.88)
      m.window(side,u,2.67,8.29,17.8,'point',trim,2)
      m.buttress(side,u-sign*2.34,.83,18.1,rough,trim,.79)
      m.window(side,u,1.38,3.19,5.5,'point',trim)
    }
    const [a,b]=side.at(sign*9.33,1.04)
    const aisle=m.box(a,b,2.19,23.74,-2.7,6.83,rough,green)
    const face=aisle[sign<0?1:3]
    for(let i=-2;i<=2;i++){
      m.window(face,i*4.79,1.57,2.98,5.25,'point',trim)
      m.buttress(face,i*4.79+2.17,.76,6.77,rough,trim,.54)
    }
  }
  for(const side of [-1,1]){
    m.buttress(front,side*6.32,1.45,19.74,rough,trim,1.43)
    m.buttress(front,side*4.95,.39,18.34,rough,trim,.43)
    const end=side===1?transept.front:transept.back
    m.window(end,0,5.72,6.1,16.47,'point',trim,4)
    for(const offset of [-4.88,4.88])m.buttress(end,offset,1,16,rough,trim)
  }
  m.rose(front,0,14.11,4.14,trim,.1,12)
  m.surround(front,0,9.55,7.88,19.25,'round',trim,.19)
  m.surround(front,0,9.03,7.77,18.97,'round',ashlar,.23)
  front.relief(0,9.1,7.36,7.74,.6,trim)
  for(const sign of [-1,1])m.buttress(front,sign*4.06,.84,7.4,rough,trim,.73)
  m.surround(front,0,7.19,1.04,7.39,'point',trim,.35)
  m.door(front,0,6.84,1.04,7.13,'point',trim,0x503125)
  m.stairs(front,0,8.87,1.04,3)
  // Slim copper fleche with an open lantern over the crossing.
  m.round(x,-13.45,1.6,20.78,27.3,stone(0x664e3f),8,1.36)
  for(let i=0;i<5;i++)m.round(x,-13.45,1.45-i*.11,27+i*.52,27.23+i*.52,green,8)
  m.round(x,-13.45,1.3,27,29.7,iron,8,.93)
  m.round(x,-13.45,.71,29.6,32.14,lit(0x313e40,0xb78b48),8)
  m.spire(x,-13.45,1.02,32.14,42.18,green)
  if(m.detail)for(let i=0;i<8;i++){
    const a=i*Math.PI*.25
    m.round(x+Math.cos(a)*.85,-13.45+Math.sin(a)*.85,.093,29.46,33.09,copper,5)
  }
  m.cross(x,-13.45,43,1.21,lead)
  m.wing(-10.42,2.24,17.84,25.33,9.75,0x877d6c,0x8b928e,3)
  m.wing(8.49,3.11,21.12,8.08,8.89,0x867c6d,green)
  m.wing(10.02,11.1,6.09,8.12,6.48,0x867c6d,green)
  m.nave(11.91,29.55,14.83,29.42,7.15,10.45,rough,green,5,'point')
  m.wing(16.22,-2.71,5.66,9.63,14.65,0x777168,green,3)
  m.wing(-3.67,-5.29,6.64,6.07,9.22,0x777168,green,2)
}

// E Broad at Parsons. The main round apse and red sandstone detailing are
// on the street face. The L-shaped educational buildings wrap a small court.
export function broadPresbyterian(m:Church) {
  const buff=stone(0xbaab8f,3.12),red=0x92594d, roof=0x545555
  const main=m.nave(3.79,-16.03,34.2,18.63,11.64,21.06,buff,roof,0,'round',true,red)
  m.nave(10.18,-14.23,18.21,24.8,11.78,20.87,buff,roof)
  const apse=m.round(10.7,-27.34,5.79,-2.4,13.68,buff,16)
  m.round(10.7,-27.34,5.91,5.89,6.26,red,16)
  m.round(10.7,-27.34,5.93,13.38,13.76,red,16)
  m.round(10.7,-27.34,6.05,13.76,20.69,roof,16,.23)
  for(const face of apse){
    const [,z]=face.at(0,0)
    if(z>-28.83)continue
    m.window(face,0,1.5,1.38,5.66,'round',red)
    m.window(face,0,1.82,7.43,12.3,'round',red,1,stone(0xb3a283))
  }
  for(const end of [main.front,main.back]){
    m.window(end,0,6.54,4.51,15.25,'round',red,4)
    for(const off of [-7.84,7.84])m.buttress(end,off,.94,12.37,buff,red,.69)
  }
  for(const x of [-10.71,-3.99]) {
    const cap=m.nave(x,-22.2,6.42,6.18,11.57,16.53,buff,roof,0,'round',false,red)
    m.window(cap.front,0,4.08,3.08,11.13,'round',red,3)
    m.window(cap.front,0,.74,12.95,14.09,'round',red)
  }
  const porch=m.box(3.55,-27.65,4.91,4.56,-2.77,10.14,buff)
  m.hip(3.55,-27.65,4.91,4.56,10.14,13.39,roof)
  m.door(porch[0],0,2.42,.96,5.31,'round',red)
  m.stairs(porch[0],0,3.66,.96,2.25)
  m.window(porch[0],0,1.33,6.08,8.82,'round',red)
  const x=18.08,z=-27.76
  const shaft=m.box(x,z,5.71,5.74,-3,19.82,buff)
  for(const face of shaft){
    m.door(face,0,2.42,.75,5.12,'round',red,0x773f2f)
    for(const sign of [-1,1])m.window(face,sign*.86,.75,7.69,15.11,'round',red)
    for(let i=-1;i<=1;i++)m.window(face,i*1.06,.78,16.76,18.6,'round',red,1,iron)
    if(m.detail)for(const y of [5.76,15.66,19.92])face.relief(0,5.83,y,y+.18,.14,red)
  }
  m.stairs(shaft[0],0,4.18,.75,1.97)
  const bells=m.belfry(x,z,5.29,19.94,31.21,buff,red,'round',2)
  for(const b of bells){
    b.pediment(0,5.35,31.24,34.46,.09,buff)
    m.window(b,0,1.1,30.95,32.92,'round',red)
    for(const sign of [-1,1])b.brace(0,34.46,sign*2.68,31.24,.24,.14,red)
  }
  m.spire(x,z,3.11,31.39,45.32,0x819b95)
  m.cross(x,z,46.2,1.21,lead)
  m.box(18.66,-4.81,3.41,3.65,-2,15.95,buff)
  m.belfry(18.66,-4.81,3.21,15.88,18.23,buff,red,'round',1)
  m.spire(18.66,-4.81,1.84,18.32,23.73,roof)
  m.wing(-10.17,8.17,19.92,29.87,12.04,buff.base,0x91918b,3)
  m.wing(-1.52,-3.09,7.81,6.98,11.91,buff.base,0x8e8985,3)
  m.wing(-10.56,27.31,21.24,9.91,10.78,buff.base,roof,3)
  m.hip(-10.56,27.31,21.34,9.98,10.78,15.24,roof)
  m.nave(-17.09,4.21,6.04,27.16,12.12,14.73,buff,roof)
  m.wing(4,10.58,9.13,12.89,11.67,buff.base,0x888482,3)
  m.wing(11.99,7.76,14.82,17.84,10.66,buff.base,roof,3)
  m.hip(11.99,7.76,14.92,17.84,10.66,17.39,roof)
}

export function broadMethodist(m:Church){
  const green=stone(0x878875,3.21),trim=0xbd9e7d
  const {front}=m.nave(5.91,-12.23,16.37,44.22,9.57,19.12,green,slate,0,'point',false,trim)
  const cross=m.nave(5.13,-16.56,28.96,17.27,9.62,19.23,green,slate,0,'point',true,trim)
  for(const wall of [front,cross.front,cross.back]){
    m.window(wall,0,10.09,5.37,14.47,'point',trim,6)
    m.rose(wall,0,8.92,3.09,iron,.19,12)
    for(let i=-3;i<=3;i++)m.window(wall,i*1.53,1.22,1.14,4.65,'round',trim)
    for(const sign of [-1,1]){
      m.buttress(wall,sign*7.52,.89,10.22,green,trim,.69)
      const [a,b]=wall.at(sign*7.55,.21)
      m.spire(a,b,.79,10.16,13.27,slate)
    }
  }
  const t=m.box(16.48,-30.82,5.22,5.04,-2,13.4,green)
  m.door(t[0],0,3.24,.8,6.16,'point',trim)
  m.stairs(t[0],0,4.22,.8,1.67)
  const bells=m.belfry(16.48,-30.82,5.15,13.39,20.92,green,trim,'point',2)
  for(const w of bells){
    w.pediment(0,5.15,21.01,24.18,.06,green)
    m.window(w,0,.83,21.41,22.91,'point',trim)
  }
  m.spire(16.48,-30.82,2.99,21.1,34.22,0xd6d8d6)
  m.cross(16.48,-30.82,35.1,1.14,iron)
  m.box(-5.31,-27.91,5.05,4.7,-2,10.88,green)
  m.spire(-5.31,-27.91,2.86,10.88,18.83,slate)
  m.spire(5.94,-16.34,.94,18.63,24.55,lead)
  m.wing(5.12,1.56,28.62,16.69,8.89,0x898675)
  m.wing(-12.91,20.47,13.05,28.16,10.4,0x898675,0x98938b,3)
  m.wing(-5.26,14.24,6.39,8.33,9.37,0x898675)
}

export function central(m:Church){
  const buff=stone(0xb8aa8c,2.63)
  const {front}=m.nave(0,-7.34,19.28,40.76,11.94,20.91,buff,copper,6,'round')
  m.nave(0,8.19,19.32,10.81,13.36,20.39,buff,copper,0,'round',true)
  m.wing(0,20.7,19.13,14.47,9.26,buff.base,slate,3)
  m.hip(0,20.7,19.13,14.47,9.26,11.76)
  m.door(front,0,3.87,.28,6.78,'round')
  m.window(front,0,3.69,8.15,17.43,'round',limestone,2)

  m.stairs(front,0,4.63,.28,.89)
  const parapet=m.box(0,-26.68,8.64,2.32,16.88,20.48,buff)
  m.battlements(parapet[0],20.48,4,buff,ashlar)
  m.rose(parapet[0],0,18.96,.74)
  for(const sign of [-1,1]){
    const x=sign*6.9, w=sign>0?6.52:5.12, z=-25.47, high=sign>0?27.4:24.81
    const walls=m.box(x,z,w,w,-2,high,buff)
    m.door(walls[0],0,3.76,.24,6.61,'round')
    m.stairs(walls[0],0,4.31,.24,.86)
    for(const wall of walls){
      m.window(wall,0,.69,8.2,14.23,'round',ashlar)
      m.window(wall,0,.66,15.23,high-3.44,'round',ashlar)
      if(m.detail)for(let i=-2;i<=2;i++)m.window(wall,i*.91,.64,high-2.47,high-.53,'round',ashlar)
    }
    m.box(x,z,w+.52,w+.52,high,high+.3,lead)
    m.loft(rect(x,z,w+.63,w+.63),rect(x,z,w*.37,w*.37),high+.29,high+2.37,copper)
    m.loft(rect(x,z,w*.37,w*.37),rect(x,z,.11,.11),high+2.36,high+6.12,copper)
    m.round(x,z,.083,high+6.02,high+7.1,lead,5)
  }
}

// St John's on East Mound. The bell tower is on the opposite side of the
// ridge from the main street. A lower education wing turns around the west.
export function moundStreet(m:Church){
  const ochre=brick(0xb88e67),trim=0xcfc6b7,x=1.44
  const {front,sides}=m.nave(x,0,13.77,31.33,13.42,17.84,ochre,copper)
  for(const side of sides)for(let i=-3;i<=3;i++)
    m.window(side,i*3.95,1.94,10.19,12.93,'round',trim,2)
  const aisle=m.nave(10.5,4.27,9.1,17.5,8.5,11.2,ochre,copper,0,'round',true)
  for(const u of [-2.21,0,2.21])m.window(aisle.walls[0],u,1.37,2.91,7.04,'round',trim)
  m.window(aisle.front,0,4.62,2.14,8.07,'round',trim,3)
  m.nave(-8.86,2.74,8.5,13.91,8.53,11.68,ochre,copper,0,'round',true)
  m.wing(-9.47,-8.99,11.43,9.17,8.89,0xab9174,0x9b9b93,2)
  m.wing(-3.96,13.51,5.87,4.15,9.4,0xab9174,0x9b9b93,2)
  for(let i=-1;i<=1;i++){
    m.door(front,i*3.01,2.59,.85,5.11,'round',trim)
    m.window(front,i*2.32,2,6.14,i?11.4:12.53,'round',trim,2)
  }
  m.rose(front,0,14.67,1.42,trim)
  m.stairs(front,0,11.64,.85,2.46)
  for(const side of [-1,1])m.buttress(front,side*5.85,.89,13.78,ochre,trim,.67)
  const z=14.57
  const t=m.box(8.08,z,4.55,4.49,-2,18.46,ochre)
  for(const face of t){
    m.window(face,0,1.18,10.03,15.82,'round',trim)
    face.relief(0,4.68,15.95,16.16,.14,trim)
  }
  m.belfry(8.08,z,4.59,18.39,23.23,ochre,trim,'round',2)
  m.hip(8.08,z,4.82,4.76,23.4,25.37,copper)
  m.cross(8.08,z,27,1.89,gold)
}
