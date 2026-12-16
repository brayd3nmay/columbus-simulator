import { type Point, lit, rect, windows } from '../downtown/masonry.ts'
import { Church, ashlar, brick, copper, gold, iron, lead, limestone, slate, stone } from './architecture.ts'

export function kingAvenue(m:Church){
  const tan=stone(0xae8964,2.9),brown=0x70574a,trim=0xd0bda2
  const shell:Point[]=[[-21.6,-22.31],[-11.8,-20.79],[-11.94,-19.4],[2,-18.04],[4.43,-18.16],[13.87,-14.88],[14.12,-4.61],[-22.91,-4.53],[-23.04,-12.12]]
  // Independent vestibules along King and Neil. The bell tower faces the corner.
  m.wing(-17.19,-.31,11.43,19.38,10.36,tan.base)
  const north=m.prism(shell,-2.8,10.6,tan,0x969390)
  for(const i of [0,2]) {
    const face=north[i]
    for(const sign of [-1,1])m.window(face,sign*face.length*.22,2.45,2.1,9.38,'round',trim,2)
  }
  m.door(north[4],0,3.13,.41,5.68,'round',trim,0xa76030)
  m.stairs(north[4],0,4.42,.41,1.41)
  m.window(north[4],0,2.97,6.36,9.89,'round',trim,3)
  m.wing(.12,15.62,46.29,13.04,10.41,0xb19a82,0xa5a59e,3)
  m.wing(16.03,15.49,14.12,13.21,12.99,tan.base,0x868584,3)
  const walls=m.box(.64,-2.35,30.21,23.1,-2.6,10.89,tan)
  m.hip(.64,-2.35,30.21,23.1,10.89,17.06,brown)
  const gable=m.nave(-.11,-5.5,17.46,21.64,10.97,17.28,tan,brown,0,'round')
  m.nave(.38,-4.56,29.95,15.59,10.95,17.31,tan,brown,0,'round',true)
  const x=17.06,z=-9.61
  const tower=m.box(x,z,6.42,6.54,-2.61,18.24,tan)
  for(const face of tower) {
    m.window(face,0,1.34,9.14,15.83,'round',trim)
    for(const side of [-1,1])m.buttress(face,side*2.75,.91,18.53,tan,trim,.47)
  }
  for(const face of tower.slice(0,2)){
    m.door(face,0,4.16,.93,6.24,'round',trim,0xb36b32)
    m.stairs(face,0,5.16,.93,2.08)
  }
  const top=m.belfry(x,z,6.56,18.12,24.07,tan,trim,'round',3)
  for(const wall of top)m.battlements(wall,24.18,6,tan,trim)
  for(const a of [-1,1])for(const b of [-1,1]){
    m.box(x+a*2.95,z+b*2.95,.96,.96,18.15,26.02,tan)
    m.box(x+a*2.95,z+b*2.95,1.14,1.14,26.02,26.3,trim)
  }
  m.window(walls[1],3.24,6.12,2.67,10.44,'round',trim,4)
  m.rose(gable.front,0,13.22,1.65,trim)
  m.buttress(north[2],0,.82,10.81,tan,trim,.47)
  for(const side of [-1,1])m.buttress(north[2],side*6.54,.74,10.62,tan,trim,.48)
  m.rose(walls[1],3.24,7.63,1.57,trim,.25)
  m.hip(.56,-4.56,5,5,17.01,18.21,lead)
  for(const i of [-1,1])m.buttress(walls[1],3.24+i*3.95,.8,10.75,tan,trim,.64)
}

export function indianola(m:Church){
  const buff=stone(0xb5aa98,3.44),trim=0xe0d4bd
  const {front,sides}=m.nave(7.04,-12.14,20.38,41.67,8.41,14.74,buff,0x7b7468)
  m.nave(6.91,-23.2,20.42,18.71,8.36,14.84,buff,0x777064,0,'point',true)
  for(const face of sides) {
    for(let i=-3;i<=3;i++){
      m.window(face,i*5.63,2.78,1.81,7.62,'point',trim,2)
      m.buttress(face,i*5.63+2.74,.76,8.14,buff,trim)
    }
  }
  m.window(front,0,6.75,2.92,12.34,'point',trim,4)
  m.rose(front,0,9.63,1.64,trim,.24)
  for(const sign of [-1,1]){
    m.window(front,sign*6.01,2.15,1.72,7.7,'point',trim,2)
    m.buttress(front,sign*4.51,.87,11.09,buff,trim,.68)
    m.buttress(front,sign*9.43,.82,8.43,buff,trim,.63)
  }
  const x=16.9,z=-11.76
  const tower=m.box(x,z,6.74,7.83,-2.7,14.22,buff)
  for(const face of tower) {
    m.window(face,0,1.38,9.51,11.09,'point',trim,2)
    if(m.detail)for(const sign of [-1,1])m.buttress(face,sign*(face.length/2-.48),.82,14.33,buff,trim,.46)
  }
  for(const face of tower.slice(0,2)){
    m.door(face,0,3.58,.61,5.89,'point',trim,0x4d3020)
    m.stairs(face,0,4.89,.61,1.75)
    m.window(face,0,2.88,6,8.38,'point',trim,3)
  }
  const bells=m.belfry(x,z,6.91,14.09,19.06,buff,trim,'round',2)
  for(const face of bells)m.battlements(face,19.2,6,buff,trim)
  for(const a of [-1,1])for(const b of [-1,1]){
    m.box(x+a*3.19,z+b*3.22,.83,.83,14.22,20.91,buff)
    m.box(x+a*3.19,z+b*3.22,.94,.94,20.91,21.2,trim)
  }
  m.wing(-5.12,-2.07,4.66,21.65,5.14,buff.base,slate,1)
  // The education wing turns back onto the orthogonal street grid.
  const annex:Point[]=[[-10,4.19],[7.33,16.54],[2.37,23.59],[-7.22,32.86],[-20.26,23.48]]
  m.prism(annex,-3,9.82,windows(buff.base,6,3,.55,.58),0x687687)
  m.wing(-9.74,3.14,5.14,10.69,5.02,buff.base,0x98958c)
  m.wing(1.81,10.62,10.47,4.3,7.71,buff.base)
  if(m.detail) {
    for(let i=0;i<10;i++)m.box(-13+i*1.04,19.15+i*.75,.91,4.8,9.82,9.98,0x384658)
  }
}

export function stGregory(m:Church){
  const red=brick(0x9f5540),trim=0xae7958
  const facade=m.box(0,-4.67,11.76,27.05,-2.5,7.88,red,0x5c5960)
  m.wing(-1.13,13.5,9.49,9.75,4.31,red.base,slate,1)
  for(let i=-1;i<=1;i++){
    const u=i*3.18
    facade[0].panel(u,1.56,5.65,6.59,.048,iron)
    facade[0].relief(u,1.85,5.53,5.7,.09,limestone)
    facade[0].panel(u,1.16,5.78,6.46,.083,lit(0x3c4f57,0xc6945d))
  }
  if(m.detail){
    for(let i=-11;i<=11;i++)facade[0].relief(i*.48,.28,7.41,7.76,.115,trim)
    for(let i=0;i<3;i++)m.box(-2.1+i*2.21,-.38,1.01,1.46,7.88,8.41,ashlar)
  }
  for(const face of [facade[1],facade[3]])for(let i=-3;i<=3;i++)
    m.window(face,i*3.58,1.32,2.64,5.53,'round',trim)
  m.door(facade[0],3.5,2.41,.11,3.72,'round',trim,iron)
  facade[0].panel(-2.6,3.75,.64,3.16,.071,lit(0x34424d,0xb07644))
  m.box(0,-4.67,12,27.29,7.84,8.08,trim,0x5f6063)
  m.round(2.82,-16.75,.084,8.08,11.46,gold,6)
  m.cross(2.82,-16.75,12.8,2.46)
  m.box(2.82,-16.75,1.2,.14,12.44,12.56,gold)
}

export function stStephen(m:Church){
  const red=brick(0xa76951),white=0xe4dfce,x=-18.55
  const hall=m.nave(x,-.69,14.83,38.9,3.73,11.99,red,0x945446,0,'point',false,white)
  const f=hall.front
  f.panel(0,14.82,.6,3.73,.051,lit(0x263537,0xeab770))
  f.pediment(0,14.82,3.71,11.99,.051,lit(0x39505c,0xd2955d))
  for(let i=-5;i<=5;i++){
    const u=i*1.31,h=11.94-Math.abs(u)*1.11
    f.relief(u,.11,.26,h,.17,white)
  }
  if(m.detail)for(let i=0;i<4;i++){
    const y=3.44+i*2.15
    f.panel(0,Math.min(14.7,(11.99-y)*1.79),y,y+.08,.19,white)
  }
  for(const sign of [-1,1])f.brace(0,11.99,sign*7.51,3.58,.37,.29,white)
  m.box(x,21.99,17.1,7.31,-2.69,15.89,red,0x6b6257)
  m.box(x,21.98,17.47,7.58,15.86,16.21,ashlar,0x5c5c5a)
  m.box(-4.27,-18.17,13.52,3.67,-2.42,3.68,lit(0x4c6064,0xbd894f))
  m.box(-4.27,-18.17,13.83,3.94,3.65,3.98,white)
  for(let i=0;i<5;i++)m.box(-10.42+i*3.19,-20.12,.21,.24,-1.51,3.89,white)
  m.wing(-4.16,14.57,13.46,11.93,4.08,red.base,0x5f6062,1)
  m.wing(8.83,4.41,12.44,32.04,8.12,red.base,0x5b6061,2)
  m.wing(8.82,-15.81,12.31,8.42,4.23,red.base)
  m.wing(18.03,-19.35,15.06,11.48,4.47,red.base)
  m.nave(18.19,-18.88,13.5,7.77,5.22,9.61,red,0x945446)
  m.box(-12.2,-22.86,.23,.23,-1.74,17.7,white)
  m.box(-12.2,-22.86,4.15,.27,15.33,15.59,white)
}

function rotated(x:number,z:number,w:number,d:number):Point[]{
  return rect(0,0,w,d).map(([u,v])=>[x+u*.98163-v*.19081,z+u*.19081+v*.98163])
}

export function annunciation(m:Church){
  const buff=brick(0xc79666), brown=0x715d52, trim=0x996744
  const x=19.59,z=47.66
  // The eastern apse, nave, dome and narthex have independent roof lines.
  const {front,sides}=m.nave(x,44.76,18.41,30.72,9.28,13.88,buff,brown,0,'round',false,trim)
  m.nave(x,z,28.23,13.32,9.36,13.86,buff,brown,0,'round',true,trim)
  for(const sign of [-1,1]){
    const aisle=m.nave(x+sign*10.78,49.21,6.24,21.25,5.41,7.33,buff,brown,0,'round',false,trim)
    const wall=aisle.walls[sign>0?1:3]
    for(let i=-3;i<=3;i++)m.window(wall,i*2.76,1.25,1.93,4.77,'round',trim)
    m.window(sides[sign>0?0:1],-sign*11.81,2.12,6.28,9.15,'round',trim,2)
  }
  m.rose(front,0,10.09,1.74,trim)
  for(const side of [-1,1]){
    const sidewall=m.box(x+side*7.68,30.4,3.19,2.22,-2.28,9.45,buff)
    m.rose(sidewall[0],0,7.88,.92,trim)
    m.window(sidewall[0],0,2.32,.94,5.28,'round',trim,2)
  }
  for(let i=-1;i<=1;i++)m.door(front,i*2.57,2.16,.51,4.26,'round',trim)
  m.stairs(front,0,8.82,.51,2.03)
  const apse=m.round(x,59.86,5.51,-2.7,8.67,buff,16)
  for(const w of apse)if(w.at(0,0)[1]>60.12)m.window(w,0,1.14,1.6,5.78,'round',trim)
  m.dome(x,59.86,5.77,8.67,11.12)
  const drum=m.round(x,z,7.72,10.21,15.66,buff,24)
  for(const w of drum)m.window(w,0,1.44,13.37,15.49,'round',trim)
  m.round(x,z,7.96,15.58,15.83,copper,24)
  m.dome(x,z,7.97,15.83,19.81)
  m.cross(x,z,22.17,2.67,gold)
  const tower=m.box(9.56,31.23,5.23,5.49,-2.66,18.56,buff)
  for(const w of tower){
    m.rose(w,0,16.19,1.28,trim)
    if(m.detail)for(const sign of [-1,1])w.relief(sign*2.21,.58,-1.9,18.8,.19,buff)
  }
  const cap=m.round(9.56,31.23,2.77,18.56,24.01,buff,8)
  for(const w of cap)m.window(w,0,1.43,19.23,23.33,'round',trim,1,lit(0x30231e,0x936340))
  m.dome(9.56,31.23,2.83,24.01,25.23)
  m.cross(9.56,31.23,26.4,1.42)
  // The social hall, arcade and western wing follow the off-axis OSM perimeter.
  m.wing(-.59,12.42,11.12,57.9,4.92,buff.base,brown,1)
  m.hip(-.59,12.42,11.12,57.9,4.92,6.94,brown)
  m.wing(14.91,-12.12,22.28,32.26,6.81,buff.base,0x8b867e)
  for(let i=0;i<3;i++){
    const a=25.16+2.18*i
    m.nave(a,-8.16,4.26,25.03-8.19*i,5.01,7.16,buff,brown)
  }
  const wings=[[10.84,-42.08,13.08,29.15,11.62,15.39],[-23.58,-42.97,13.37,43.13,5.86,8.15],
    [-7.62,-56.37,21.18,10.36,5.53,7.52],[-9.17,-24.39,20.07,10.63,5.69,7.27]]
  for(const [a,b,w,d,h,top] of wings){
    m.prism(rotated(a,b,w,d),-4.2,h,windows(buff.base,5,2,.48,.48),brown)
    m.loft(rotated(a,b,w+.14,d+.14),rotated(a,b,Math.max(.09,w-d),Math.max(.09,d-w)),h,top,brown)
  }
  m.wing(2.74,-38.16,5.07,24.61,8.11,buff.base,0x9b928a)
}

// King Avenue at the western corner of the sanctuary. The chime tower has
// horizontal louvres and a level parapet. Its shallow twin is on the east.
export function stNicholas(m:Church){
  const wall=brick(0x9e7958),roof=0x876a53
  const {front}=m.nave(.85,-6.55,13.82,22.92,10.05,14.22,wall,roof)
  const crossing=m.nave(.34,-4.56,19.35,11.06,10.08,14.38,wall,roof,0,'point',true)
  const west=m.box(-6.26,-15.93,5.18,5.85,-2.45,19.42,wall)
  const east=m.box(7.08,-16.32,4.39,5.27,-2.35,12.5,wall)
  m.box(-6.26,-15.93,5.45,6.08,19.42,19.69,ashlar,slate)
  m.box(7.08,-16.32,4.58,5.46,12.51,12.72,ashlar,slate)
  for(const face of west){
    m.window(face,0,2.2,4.17,6.15,'point',limestone,3)
    m.window(face,0,1.58,9.12,11.98,'point',limestone,2)
    m.window(face,0,2.33,13.85,18.42,'point',limestone,2,lead)
    if(m.detail){
      for(let y=14.05;y<=17.24;y+=.26)face.panel(0,2.02,y,y+.13,.158,limestone)
      for(const sign of [-1,1])face.relief(sign*(face.length/2-.27),.51,.22,19.95,.14,wall)
      for(const y of [2.5,7.07,18.78])face.relief(0,face.length+.22,y,y+.19,.23,limestone)
    }
  }
  for(const face of [front,crossing.front,crossing.back]){
    m.window(face,0,5.82,3.36,11.87,'point',limestone,4)
    m.buttress(face,3.32,.66,10.26,wall)
    m.buttress(face,-3.32,.66,10.26,wall)
    face.panel(0,face.length,-2.62,2.53,.027,ashlar)
  }
  m.door(east[0],0,2.78,.78,4.95)
  m.stairs(east[0],0,3.97,.78,2.2)
  m.window(east[0],0,1.84,7.4,11.24,'point',limestone,2)
  m.wing(.04,10.41,21.44,17.38,9.24,wall.base,roof)
  m.hip(.04,10.41,21.44,17.38,9.24,14.23,roof)
  m.round(.34,-4.56,1.06,13.98,15.73,copper,8)
  m.dome(.34,-4.56,1.17,15.72,16.44)
  m.cross(.34,-4.56,17.65,1.42)
  m.box(-6.26,-15.93,5.32,5.98,19.69,20.2,limestone,slate)
}

// Former Holy Name, East Patterson. A carved stone wheel fills the central
// roundel above three recessed entrances.
export function guadalupe(m:Church){
  const buff=stone(0xd2c8b5,4.53),trim=0xe7ddc9,tile=0x9a5641,x=.48
  const {front,sides}=m.nave(x,-2.68,17.04,32.13,16.36,20.75,buff,tile,0,'round',false,trim)
  const transept=m.nave(x,4.88,21.48,7.76,16.28,19.22,buff,tile,0,'round',true,trim)
  for(const wall of [transept.front,transept.back]){
    for(const sign of [-1,0,1]){
      m.window(wall,sign*1.76,1.21,9.56,sign?13.22:14.63,'round',trim)
      m.window(wall,sign*.79,.69,16.18,17.68,'round',trim)
    }
  }
  for(const face of sides)for(const i of [-1,0,1]){
    const u=(face===sides[0]?-1:1)*(5.69+i*4.84)
    for(const sign of [-1,1])m.window(face,u+sign*.62,.98,10.88,14.47,'round',trim)
  }
  for(const sign of [-1,1]){
    const a=x+sign*8.12
    const base=m.box(a,-16.13,3.85,4.95,-2.43,9.26,buff)
    const turrets=m.round(a,-16.13,1.69,9.22,16.51,buff,8)
    m.round(a,-16.13,1.83,16.51,16.78,trim,8)
    for(const w of turrets)m.window(w,0,.88,14.13,15.73,'round',trim,1,iron)
    m.window(base[0],0,.88,3.46,5.99,'round',trim)
    const aisle=m.box(x+sign*9.11,-3.62,2.07,22.17,-2.43,9.29,buff)
    for(let i=-4;i<=4;i++)m.window(aisle[sign>0?1:3],i*2.16,1.03,5.22,8.34,'round',trim)
    m.buttress(front,sign*5.59,.71,17.08,buff,trim,.19)
  }
  for(const i of [-1,0,1])m.door(front,i*2.77,2.42,2.37,6.95,'round',trim,0x765642)
  m.stairs(front,0,10.27,2.37,4.86)
  front.relief(0,11.33,7.44,7.73,.23,trim)
  front.disk(0,11.77,3.44,.076,ashlar)
  front.disk(0,11.77,3.21,.118,trim)
  front.disk(0,11.77,2.83,.15,0xbfb8a8)
  if(m.detail){
    for(let i=0;i<20;i++){
      const a=i*Math.PI*.1
      front.disk(Math.cos(a)*2.32,11.77+Math.sin(a)*2.32,.33,.17,trim,10)
    }
    for(let i=-6;i<=6;i++)m.window(front,i*.73,.67,15.69,17.14,'round',trim,1,0x9c9180)
  }
  m.cross(x,-18.65,21.78,1.38,trim)
  m.wing(-1.64,13.53,24.1,10.13,6.06,buff.base,slate,2)
  m.round(x,12.73,5.55,6.03,16.41,buff,16)
  m.dome(x,12.73,5.69,16.34,18.89,copper)
  m.box(-5.15,11.56,1.44,1.56,6.06,24.04,buff)
  m.box(-5.15,11.56,1.65,1.73,24.04,24.3,ashlar)
}
