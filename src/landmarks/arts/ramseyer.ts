import { bay, type Bay } from '../stadium/geometry'
import { hip, oculus, pediment } from './historic'
import { type Site, concrete, east, frame, iron, marble, north, oldBrick, origin, slate, south, stone, west } from './site'

const verdigris=0x778989,brick=0xdfc5bb,school=bay(23.72,-150.66,-.209)

function coping(m:Site,f:Bay,w:number) {
  m.skin.box(f,0,-.23,.054,w+.11,2.65,.21,0x91877b)
  m.skin.box(f,0,1.04,.13,w+.23,.22,.27,stone)
  m.skin.box(f,0,4.97,.11,w+.16,.2,.21,0x927e6d)
  m.skin.box(f,0,14.51,.14,w+.47,.39,.47,stone)
  m.skin.box(f,0,14.83,.17,w+.67,.24,.59,0xaca79b)
  m.trim.box(f,0,15.01,.24,w+.67,.12,.57,verdigris)
  for(let j=0;j<9;j++)m.trim.panel(f,0,1.38+j*.39,.022,w,.042,0x703428)
  for(let j=0;j<w/.77;j++){
    const x=(j+.5)*.77-w/2
    m.trim.box(f,x,14.25,.218,.217,.27,.183,stone)
  }
}

function tall(m:Site,f:Bay,x:number,w=2.27,arched=true) {
  m.trim.panel(f,x,.58,.18,w*.76,.59,0x37393c)
  m.window(f,x,1.63,w*.91,2.62,'high',.064)
  m.window(f,x,5.38,w,3.34,'high',.067)
  m.skin.panel(f,x,9.25,.068,w,1.05,0x95877b)
  for(let i=-1;i<=1;i++)m.trim.panel(f,x+w*i*.28,9.25,.083,w*.2,.64,0x73635a)
  m.window(f,x,9.75,w,arched?2.68:3.31,'high',.07)
  if(arched){
    m.trim.arch(f,x,12.42,.091,w/2,w*.46,.182,0x7f483b,true)
    m.trim.box(f,x,12.7+w*.46,.145,.43,.41,.176,stone)
    m.trim.panel(f,x,12.79,.12,.051,.81,stone)
  }else m.trim.box(f,x,13.16,.09,w+.11,.21,.22,stone)
}

// The tower steps back behind the classroom roof. Its octagonal railing
// and round windows are visible from Woodruff and across North High.
function lantern(m:Site) {
  const a=m.skin,t=m.trim,x=70.92,z=-130.1
  const f=bay(x,z,-.209)
  m.mass(-3.62,-3.62,3.62,3.62,21.91,brick,f,17.82,stone)
  a.box(f,0,21.85,0,7.67,.34,7.67,stone)
  for(let i=0;i<8;i++){
    const angle=i*Math.PI/4-.209
    const face=(r:number)=>bay(x+r*Math.sin(angle),z+r*Math.cos(angle),angle)
    const w=(r:number)=>2*r*Math.tan(Math.PI/8)
    const wall=face(2.92),edge=face(3.37)
    a.wall(wall,0,21.88,0,w(2.92)+.02,6.92,oldBrick)
    a.box(edge,0,24.1,0,w(3.37)+.05,.22,.31,stone)
    a.box(edge,0,22.39,0,w(3.37)+.04,.23,.29,stone)
    for(let j=-2;j<=2;j++)t.column(edge,j*.53,22.51,0,.082,1.48,stone,5)
    a.box(wall,0,28.61,.081,w(3.13)+.06,.28,.36,stone)
    if(i%2===0){
      oculus(m,wall,0,26.54,.073,.68)
      for(const d of [-1,1]) {
        t.box(wall,d*.88,26.54,.079,.29,.25,.14,stone)
        t.box(wall,0,26.54+d*.93,.079,.25,.34,.14,stone)
      }
    }
    const q=(r:number,y:number,side:number)=>face(r)(side*w(r)/2,y)
    a.quad(q(3.29,28.73,-1),q(3.29,28.73,1),q(1.52,30.64,1),q(1.52,30.64,-1),verdigris)
    a.quad(q(1.52,30.64,-1),q(1.52,30.64,1),[x,31.53,z],[x,31.53,z],verdigris)
    t.bar(q(3.31,28.75,1),q(1.53,30.69,1),.05,slate)
  }
  t.box(origin,x,32.02,z,.09,1.92,.09,slate)
}

export function ramseyer(m:Site){
  const a=m.skin,t=m.trim
  // The former University School follows Woodruff, at twelve degrees to
  // the campus grid. Its eastern return rotates back to face High Street.
  m.mass(0,0,56.72,19.65,14.98,brick,school)
  m.mass(3,19.63,23.17,22.55,14.94,oldBrick,school)
  m.mass(68,-138.94,88.64,-96.17,14.99,brick)
  hip(m,school,28.36,9.89,56.98,20.21,15.06,19.28,7.31,6.28,verdigris)
  hip(m,origin,78.27,-117.5,20.89,43.19,15.06,19.29,7.46,6.53,verdigris)
  m.plant(36.1,-138.1,19.34,4.23,2.6,1.02)
  lantern(m)

  const main=frame(school,28.36,0,north)
  coping(m,main,56.72)
  for(let i=0;i<7;i++){
    const x=-13.43+i*3.82
    tall(m,main,x,2.29)
    t.box(main,x+1.94,13.4,.134,.84,.29,.234,stone)
  }
  for(const x of [14.67,22.27,25.87])tall(m,main,x,1.69,false)
  for(const x of [18.35,-17.01]){
    a.box(main,x,2.27,.18,3.04,5.62,.42,stone)
    m.entrance(main,x,.66,.41,1.94)
    t.box(main,x,4.84,.37,3.33,.26,.67,marble)
    for(const s of [-1,1])t.face(main,'lamp',x+s*1.29,3.77,.43,.16,.52)
    m.window(main,x,5.42,2.08,7.38,'tall',.12)
    m.stairs(main,x,.19,3.68,.63,4)
  }

  const front=frame(school,50.25,-2.57,north)
  m.mass(45.98,-2.57,54.52,0,15.33,brick,school)
  hip(m,school,50.25,.32,8.76,6.1,15.21,18.94,3.91,2.51,verdigris)
  a.box(front,0,2.35,.12,8.53,6.14,.33,stone)
  a.box(front,0,14.54,.14,8.74,.36,.31,stone)
  for(let i=0;i<6;i++)t.panel(front,0,.82+i*.76,.304,8.53,.046,0xafa597)
  m.window(front,0,5.61,3.24,6.31,'tall',.089)
  t.arch(front,0,11.92,.115,1.61,1.68,.15,0x734438,true)
  t.box(front,0,13.64,.147,.44,.44,.25,marble)
  for(const d of [-1,1]){
    for(let i=0;i<10;i++)t.box(front,d*3.62,5.71+i*.84,.048,1.17,.12,.19,0x8c5243)
    t.column(front,d*1.43,1.17,.69,.255,3.29,stone)
    t.box(front,d*3.82,14.46,.21,.92,.81,.82,stone)
  }
  pediment(m,front,0,15.11,.51,8.83,1.96)
  oculus(m,front,0,15.57,.55,.42)
  pediment(m,front,0,4.47,.78,3.65,1.02,true)
  m.entrance(front,0,1.21,.32,2.07)
  m.plaque(front,'ramseyer',2.66,2.42,.331,1.23)
  m.stairs(front,0,.41,7.34,1.21,7)

  const shoulder=bay(83.91,-138.94,north)
  coping(m,shoulder,9.43)
  for(const x of [-2.76,1.04]){
    m.window(shoulder,x,2.12,1.46,2.23,'pale')
    m.window(shoulder,x,6.31,1.53,2.39,'high')
    m.window(shoulder,x,10.87,1.49,2.34,'high')
  }
  oculus(m,shoulder,3.36,12.81,.133,.58)
  m.entrance(shoulder,3.24,.27,.157,1.32)
  const outer=bay(88.64,-117.55,east)
  coping(m,outer,42.68)
  for(const u of [4.08,8.86,13.64,18.42])tall(m,outer,u,2.37,false)
  m.entrance(outer,.03,.22,.13,2.01)
  // The rounded bay looks east, across the lawn.
  for(let i=0;i<7;i++){
    const angle=(i-3)*.234
    const f=bay(80.07+13.14*Math.cos(angle),-107.94-13.14*Math.sin(angle),east+angle)
    const half=13.14*Math.tan(.117)
    a.wall(f,0,-1.3,0,half*2+.029,16.37,brick)
    coping(m,f,half*2)
    a.quad(f(-half,15.08),f(half,15.08),[80.07,19.2,-107.94],[80.07,19.2,-107.94],verdigris)
    m.window(f,0,1.71,2.01,2.46,'pale')
    if(i>0&&i<6)m.window(f,0,9.69,2.12,3.55,'high')
    t.panel(f,0,7.54,.082,.43,1.59,0x654b43)
  }
  const end=bay(78.16,-96.17,south)
  coping(m,end,20.41)
  for(const x of [-6.3,0,6.32])for(const y of [5.58,10.43])m.window(end,x,y,1.27,2.61,'pale')
  const westEnd=frame(school,0,9.82,west)
  coping(m,westEnd,19.63)
  for(const x of [-6.2,0,6.2])tall(m,westEnd,x,1.52,false)
  const inner=bay(68,-108.43,west)
  coping(m,inner,24.53)
  for(const x of [-8.31,-4.13,0,4.13,8.31])tall(m,inner,x,2.08,false)
  const back=frame(school,12.99,22.55,south)
  coping(m,back,20.17)
  for(const x of [-7.56,-3.8,0,3.8,7.56])tall(m,back,x,1.88,false)
  m.entrance(back,0,.13,.24,1.81)
  const link=frame(school,34.82,19.65,south)
  coping(m,link,23.21)
  for(let j=0;j<5;j++)tall(m,link,(j-2)*4.05,1.82,false)
  t.box(front,0,5.26,.72,.22,.75,.25,iron)
  t.box(front,0,5.56,.72,.36,.158,.35,concrete)
}

