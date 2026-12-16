import { Wall, type Finish,lit } from '../downtown/masonry.ts'
import { Church, brick, stone, limestone, ashlar, slate, copper, iron, gold, lead, amber } from './architecture.ts'

const white=0xe3ded0

function clock(w:Wall,y:number,r:number) {
  w.disk(0,y,r+.11,.24,iron)
  w.disk(0,y,r,.27,lit(0xf0e1bc,0xffe8ab))
  for(let i=0;i<12;i++){
    const dx=Math.sin(i*Math.PI/6)*r,dy=Math.cos(i*Math.PI/6)*r
    w.brace(dx*.69,y+dy*.69,dx*.91,y+dy*.91,.068,.305,iron)
  }
  w.brace(0,y,-r*.48,y+r*.24,.07,.32,iron)
  w.brace(0,y,r*.68,y+r*.39,.046,.32,iron)
}

function crown(m:Church,walls:Wall[],eave:number,top:number,wall:Finish,trim:number){
  for(const w of walls){
    w.pediment(0,w.length,eave-.02,top,.02,wall)
    for(const sign of [-1,1])w.brace(0,top,sign*w.length/2,eave,.23,.16,trim)
  }
}

// Front of the restored German Village church. The clock stage and the four
// projecting gables are separate from the narrow, octagonal tiled steeple.
export function stMary(m:Church) {
  const clay=brick(0xb45a40), tile=0x493d3b
  const {front}=m.nave(0,1.57,19,43.33,12.37,21.24,clay,0x6c6461,7,'point',false,white)
  const z=-19.98
  const tower=m.box(0,z,6.5,6.64,-2,20.93,clay)
  const base=tower[0]
  m.box(0,z,6.83,6.97,20.73,21.18,clay)
  m.box(0,z,6.93,7.01,21.18,21.36,white)
  const bells=m.box(0,z,6.14,6.22,21.36,29.74,clay)
  crown(m,bells,29.74,34.54,clay,white)
  for(const bell of bells) {
    m.window(bell,0,3.04,21.94,30.74,'point',white,2,0x251f1d)
    if(m.detail){
      clock(bell,28.82,.93)
      for(let y=22.42;y<27.65;y+=.31)bell.panel(0,2.47,y,y+.092,.139,lead)
      for(const side of [-1,1])bell.relief(side*2.79,.48,21.4,29.84,.17,clay)
    }
  }
  m.spire(0,z,3.3,29.74,57.65,tile)
  if(m.detail) {
    for(const face of m.box(0,z,3.97,3.97,35.8,37.5,tile)){
      face.pediment(0,3.97,37.5,39.45,.02,tile)
      m.window(face,0,.99,36.1,38.08,'point',lead,1,iron)
    }
    for(const face of tower){
      for(let i=-5;i<=5;i++)face.relief(i*.52,.19,20.16,20.83,.115,clay)
      for(const side of [-1,1])face.relief(side*2.92,.54,-1.3,20.64,.15,clay)
    }
    for(const t of [-1,1]) {
      base.relief(t*2.71,.55,.49,19.72,.24,clay)
      base.relief(t*2.71,.59,5.1,5.36,.29,white)
      front.panel(t*6.04,5.69,4.15,4.29,.024,white)
      for(let i=0;i<10;i++){
        const x=t*(3.38+.58*i),y=20.62-Math.abs(x)*.94
        front.relief(x,.24,y-.43,y+.1,.17,clay)
      }
    }
    base.panel(0,.18,16.4,19.95,.1,white)
    base.panel(0,1.82,18.89,19.09,.12,white)
  }
  m.cross(0,z,60,2.64)
  for(const sign of [-1,1]) {
    const x=sign*6.02
    m.window(front,x,2.2,6.7,13.95,'point',white,2)
    m.door(front,x,2.41,1,5.18,'point',white,0x322724)
    m.stairs(front,x,4.46,1,3.1)
    m.buttress(front,sign*9.14,.68,13.12,clay,white)
    m.spire(sign*9.15,-20.24,.51,12.83,15.39,tile)
    m.cross(sign*9.15,-20.24,16.14,1.05)
  }
  base.panel(0,6.5,-2.2,1.17,.018,ashlar)
  m.window(base,0,2.38,7.04,15.89,'point',white,2)
  base.relief(0,3.75,6.66,6.89,.19,white)
  for(const t of [-1,1])base.panel(t*1.87,1.03,3.81,3.94,.11,white)
  m.door(base,0,3.73,1.27,6.76,'point',white,0x322724)
  m.stairs(base,0,6.45,1.27,3.32)
  if(m.detail)for(const side of [-1,1])base.relief(side*2.37,.29,3,3.76,.46,amber)
}

export function oldTrinity(m:Church){
  const red=brick(0xb8664d),tin=0x69717a
  const {front}=m.nave(0,.55,18.93,32.9,11.26,16.55,red,0x696967,6,'round')
  const z=-13.76
  const tower=m.box(0,z,6.32,6.69,-2.22,17.4,red)
  m.box(0,z,6.82,7.19,16.88,17.29,white)
  const bells=m.belfry(0,z,6.24,17.45,24.24,red,white,'round',2)
  crown(m,bells,24.28,27.4,red,white)
  m.spire(0,z,3.21,24.48,43.27,tin)
  for(const sign of [-1,1]){
    m.window(front,sign*6.05,2.1,3.69,10.81,'round',white,2)
    m.door(front,sign*6.05,2.28,.63,3.53,'round',white)
    m.stairs(front,sign*6.05,3.19,.63,1.6)
    m.buttress(front,sign*8.94,.76,11.28,red)
    for(const side of [-1,1]){
      const x=sign*2.77,t=z+side*2.77
      m.box(x,t,.77,.77,17.28,25.43,white)
      m.spire(x,t,.62,25.36,28.78,tin)
    }
  }
  if(m.detail)for(const b of bells)b.disk(0,25.01,.48,.11,white)
  m.cross(0,z,45,2.15)
  m.window(tower[0],0,3.2,6.6,15.41,'round',white,2)
  m.door(tower[0],0,3.88,.92,5.94,'round',white)
  m.stairs(tower[0],0,5.72,.92,2.32)
}

export function holyFamily(m:Church){
  const clay=brick(0xbc7050),grey=0x939c99,metal=0xcacfd1
  const {front}=m.nave(0,-3.53,18.61,35.17,9.83,17.32,clay,0x765949,6,'point',false,clay.base)
  m.nave(0,17.17,18.38,7.48,6.96,11.57,clay,slate,1,'round',true)
  m.nave(0,16.32,9,7.98,10.87,14.51,clay,slate)
  front.panel(0,18.61,-2,1.97,.026,limestone)
  m.window(front,0,2.97,6.65,13.76,'point',ashlar,3)
  m.door(front,0,3.56,.59,6.23,'point',limestone)
  m.stairs(front,0,4.19,.59,1.81)
  const center=m.box(0,-19.6,4.51,4.25,15.03,18.91,clay)
  m.box(0,-19.6,4.92,4.62,18.9,19.26,lead)
  const bells=m.belfry(0,-19.6,3.36,19.35,22.58,stone(grey),white,'point',1)
  crown(m,bells,22.6,25.29,grey,white)
  m.spire(0,-19.6,1.88,22.8,31.93,metal)
  m.cross(0,-19.6,33,1.42,iron)
  for(const sign of [-1,1]) {
    const x=sign*8.65
    m.window(front,sign*5.04,1.65,4.44,10.71,'point',ashlar,2)
    front.brace(0,6.84,sign*2.1,4.51,.34,.31,lead)
    if(m.detail){
      for(let i=0;i<6;i++){
        const z=-17.23+i*5.38
        const dormer=m.box(sign*6.15,z,2.66,1.58,11.1,12.84,clay)
        m.hip(sign*6.15,z,2.76,1.76,12.84,14.22,0x5c4440)
        m.window(dormer[sign>0?1:3],0,.94,11.32,12.71,'point',ashlar)
      }
      for(let i=-2;i<=2;i++)center[0].panel(i*.68,.32,17.19,17.63,.07,0x884533)
    }
    const turret=m.box(x,-20.46,1.26,1.58,-1.94,11.63,clay)
    m.window(turret[0],0,.46,6.02,9.55,'round',limestone)
    const cap=m.box(x,-20.46,1.32,1.35,11.62,13.15,grey)
    crown(m,cap,13.15,14.4,grey,white)
    m.spire(x,-20.46,.81,13.11,17.8,metal)
  }
}

export function sacredHeart(m:Church){
  const buff=brick(0xc49a68),roof=0x7a7472
  const x=1.45
  const {front,sides}=m.nave(x,-.69,12.1,44.3,12.06,17, buff,roof,0,'round')
  for(const side of [-1,1]) {
    const aisle=m.nave(x+side*6.69,-1,3.25,36,6.69,8.24,buff,copper)
    const face=aisle.walls[side>0?1:3]
    for(let i=-3;i<=3;i++){
      m.window(face,i*4.6,1.43,2,5.86,'round',ashlar)
      m.buttress(face,i*4.6+2.26,.71,6.24,buff)
    }
    m.box(x+side*4.43,-21.25,1.39,3.49,-2.3,13.57,buff)
    m.round(x+side*4.43,-21.25,.92,13.57,16.64,buff,8)
    m.spire(x+side*4.43,-21.25,.94,16.64,18.4,slate)
    m.cross(x+side*4.43,-21.25,19.16,.93)
    for(const y of [5.8,11.97,13.56,15.43])m.round(x+side*4.43,-21.25,1.18,y,y+.18,limestone,8)
  }
  m.window(front,0,6.36,.42,10.29,'point',limestone,1,stone(0xb48864))
  m.surround(front,0,6.39,.42,10.31,'point',limestone,.22)
  m.surround(front,0,7.13,.42,10.82,'point',ashlar,.37)
  const inset=new Wall(m,front.at(-3,.166),front.at(3,.166))
  for(const side of [-1,1]){
    m.door(inset,side*1.28,2.07,.44,4.81,'round',limestone,0x503d31)
    inset.relief(side*2.43,.32,.4,4.99,.22,limestone)
  }
  inset.relief(0,.52,.42,4.97,.31,limestone)
  inset.relief(0,5.63,4.86,5.11,.25,limestone)
  if(m.detail)for(let i=-5;i<=5;i++)inset.panel(i*.45,.18,5.22,5.66,.196,limestone)
  for(const wall of sides)for(let i=-4;i<=4;i++){
    m.window(wall,i*4.36,1.26,8.7,11.31,'round',ashlar)
    m.buttress(wall,i*4.36+2.2,.47,11.54,buff,ashlar,.19)
  }
  m.rose(front,0,13.64,1.84,limestone)
  front.relief(0,7.93,10.86,11.64,.37,ashlar)
  if(m.detail)for(let i=-5;i<=5;i++)front.disk(i*.657,11.26,.23,.395,lead,8)
  m.stairs(front,0,8.33,.42,1.62)
  m.cross(x,-22.78,18.35,1.68)
  m.wing(-7.33,15.22,5.14,15.18,6.65,buff.base,copper)
  m.wing(8.24,16.76,6.27,9.55,6.79,buff.base,copper)
  const tower=m.box(11.97,9.95,4.67,4.6,-2.8,16.9,buff)
  for(const face of tower) {
    m.window(face,0,.83,5.4,7.41,'round',ashlar)
    m.window(face,0,.54,11.31,14.72,'round',ashlar)
    for(const y of [9,16.55])face.relief(0,face.length+.16,y,y+.21,.1,limestone)
  }
  const top=m.belfry(11.97,9.95,4.44,17.01,22.95,buff,limestone,'point',2)
  crown(m,top,23.07,24.4,buff,limestone)
  m.spire(11.97,9.95,2.47,23.13,28.07,slate)
  m.cross(11.97,9.95,29.4,1.6)
}

export function holyCross(m:Church){
  const red=brick(0x9d5544)
  const {front}=m.nave(0,-3.88,19.73,34.9,12.83,18.42,red,slate,6)
  m.wing(0,17.35,19.37,8.27,12.7,red.base,slate,3)
  const z=-17.85
  const tower=m.box(0,z,6.09,7.25,-2.6,18.63,red)
  m.window(tower[0],0,2.77,7.85,13.08,'point',limestone,2)
  m.window(tower[0],0,1.61,13.82,17.71,'point',limestone,2)
  tower[0].relief(0,5.92,7.03,7.21,.35,limestone)
  m.door(tower[0],0,3.54,.89,6.52)
  m.stairs(tower[0],0,5.43,.89,2.21)
  const cap=m.belfry(0,z,5.85,18.6,24.56,red,limestone,'point',2)
  crown(m,cap,24.59,27.88,red,limestone)
  m.spire(0,z,3.12,24.63,43.29,0x6e7981)
  if(m.detail)for(const face of cap)clock(face,24.86,.92)
  m.cross(0,z,45.4,2.37)
  for(const side of [-1,1]){
    m.window(front,side*6.02,2.44,6.74,12.35,'point',limestone,2)
    m.door(front,side*6.02,2.46,.82,5.64,'point',limestone)
    m.stairs(front,side*6.02,3.62,.82,2.18)
    m.spire(side*8.92,-21.35,.62,12.47,15.28,slate)
    m.cross(side*8.92,-21.35,16.06,.94,limestone)
    for(const u of [3.17,8.95])m.buttress(front,side*u,.88,16.2-u*.41,red)
  }
}

export function stJohn(m:Church){
  const red=brick(0xab6045)
  const {front}=m.nave(0,0,12.7,29.91,9.84,15.56,red,slate,5,'round')
  m.door(front,0,3.69,1.55,6.76,'round',limestone)
  m.stairs(front,0,5.03,1.55,3.09)
  for(const side of [-1,1]){
    m.window(front,side*4.37,1.48,4.9,9.46,'round',limestone)
    m.buttress(front,side*5.83,.68,10.95,red)
    m.spire(side*5.79,-14.99,.42,10.95,12.39,lead)
    m.cross(side*5.79,-14.99,13,.81)
  }
  for(let i=-1;i<=1;i++)m.window(front,i*1.65,1.41,7.63,i?11.15:12.28,'round',limestone)
  m.cross(0,-14.97,16.92,1.67)
  m.box(4.65,12.36,3.47,4.75,-2,15.41,red)
  m.belfry(4.65,12.36,3.55,15.43,19.87,red,limestone,'round',1)
  m.spire(4.65,12.36,2.08,20,24.88,copper)
  m.cross(4.65,12.36,26,1.38)
}

export function stFrancis(m:Church){
  const brickwork=brick(0xb98666)
  const {front}=m.nave(1.18,-5.47,15.15,14,7.9,12.49,brickwork,slate,3,'round')
  m.nave(1.2,6.02,17.02,11.42,9.02,12.22,brickwork,slate,2,'round',true)
  m.wing(0,12.66,18.06,8.25,7.89,brickwork.base,slate)
  const porch=m.nave(1.17,-14.45,9.34,4.36,6.73,8.18,brickwork,slate)
  for(let i=-1;i<=1;i++)m.door(porch.front,i*2.65,2.43,.57,5.87,'round')
  m.stairs(porch.front,0,9.34,.57,1.46)
  m.rose(front,0,9.78,1.42)
  m.cross(1.18,-12.3,13.84,1.68)
  m.round(1.1,5.23,5.75,8.52,12.64,brickwork,16)
  m.dome(1.1,5.23,5.95,12.64,17.54)
  m.round(1.1,5.23,.82,17.52,18.43,copper,8)
  m.spire(1.1,5.23,.96,18.36,19.35,copper)
  m.cross(1.1,5.23,20,.83)
}

export function stPatrick(m:Church){
  const clay=brick(0xa6503d),x=-14.27
  const {front}=m.nave(x,-9.64,15.53,36.39,9.8,17.03,clay,slate,6,'round')
  for(const sign of [-1,1]){
    const x1=x+sign*6.1
    const tower=m.box(x1,-26.83,3.74,4.05,-2,13.43,clay)
    m.window(tower[0],0,.67,4.59,7.14,'round',limestone)
    tower[0].panel(0,3.74,-1.7,.78,.018,ashlar)
    const t=m.belfry(x1,-26.83,3.74,13.44,17.71,clay,ashlar,'round',2)
    for(const face of t)m.battlements(face,17.87,4,clay,clay.base)
  }
  m.rose(front,0,12.95,1.39)
  for(const side of [-1,1]){
    front.brace(0,9.84,side*3.12,7.18,.14,.124,limestone)
    if(m.detail)for(let i=0;i<7;i++)front.relief(side*(.32+i*.51),.21,15.69-i*.476,16.27-i*.476,.093,clay)
  }
  m.door(front,0,5,1.25,8.1,'round',ashlar)
  m.stairs(front,0,6.46,1.25,2.41)
  m.cross(x,-27.5,19.2,2.43,gold)
  for(const side of [-1,1]){
    const z=side>0?17.37:-15.58
    m.wing(11.3,z,27.1,21.8,8.24,clay.base,slate)
    m.hip(11.3,z,27.1,21.8,8.24,side>0?9.24:12.09)
    m.wing(side>0?19:1.7,.8,7.08,11.66,5.2,clay.base)
  }
  m.wing(-13.57,20.43,20.48,12.72,9.92,clay.base,slate)
  m.hip(-13.57,20.43,20.48,12.72,9.92,13.17)
  m.wing(-12.23,10,16.56,8.52,8.9,clay.base,slate)
}
