import { bay } from '../stadium/geometry'
import { bar, east, north, pale, Site, south, steel, steps, west, type Wall } from './structure'

const crown=30.12
const ridge=33.5

function towerEnd(m:Site,f:Wall,front:boolean){
  const width=19.92
  m.wall(f,0,-.57,0,width,crown+.57)
  m.solid.box(f,0,.12,.034,width,1.35,.18,pale)
  for(const s of [-1,1]){
    m.brick.quad(f(s*width/2,crown),f(s*3.14,crown),f(s*3.14,ridge),f(s*width/2,crown),
      0xfff4e9,[0,0,1.43,1.04])
    bar(m.solid,f(s*width/2,crown),f(s*3.14,ridge),.096,pale)
    m.pier(f,s*3.17,5.72,.57,crown-5.72,.23,.32)
    for(let k=0;k<3;k++)m.solid.box(f,s*3.17,5.71-k*.131,.12,.57,.082,.26,0x9a513b)
    if(front) {
      m.arch(f,s*5.97,26.79,2.55,.23,.193,2.65)
      m.cell(f,'round',s*5.97,26,.061,1.85,1.85)
      m.solid.box(f,s*5.97,26.95,.123,.29,2.01,.11,0xa75740)
      m.window(f,s*1.28,26.09,'regular',1.85,1.8)
      m.pier(f,s*8.63,15.2,.31,11.62,.2,.24)
      // Narrow wedge windows follow the large blind arch.
      const pt=(x:number,y:number)=>f(x*s,y,.067)
      m.solid.quad(pt(4.18,22.04),pt(6.12,22.04),pt(6.12,22.73),pt(4.18,24.02),0x587486)
      bar(m.solid,pt(4.18,22.04),pt(6.12,22.04),.044,pale)
      bar(m.solid,pt(4.18,22.04),pt(4.18,24.02),.044,pale)
    }else{
      m.arch(f,s*7.71,26.32,1.75,.19,.169)
      m.pier(f,s*5.87,.46,.38,25.86,.22,.26)
      m.window(f,s*7.71,25.45,'arch',1.85,1.93)
      m.window(f,s*7.71,.93,'regular',1.89,2.08)
    }
  }
  m.wall(f,0,crown-.02,0,6.29,ridge-crown+1.12)
  m.solid.box(f,0,ridge+1.1,0,6.39,.18,.26,pale)
  if(front){
    m.arch(f,0,27.77,2.88,.24,.168,3.11)
    m.arch(f,0,16.51,8.51,.23,.19,8.97,28)
    m.arch(f,0,1.27,4.12,.48,.16,4.02,22)
    m.cell(f,'fan',0,1.26,.047,6.83,3.94)
    m.doorway(f,0,1.25,.15,3.57)
    steps(m,f,0,4.8,7,1.25)
    for(const s of [-1,1]){
      m.solid.box(f,s*4.49,.47,.81,3.91,1.47,1.68,0xc9c0ad)
      m.solid.box(f,s*4.49,1.21,.81,3.77,.16,1.54,0x788042)
    }
    // Inset mathematical pavement stones just outside the double doors.
    m.solid.box(f,0,-.365,5.34,11.1,.78,4.23,0xc8bdb1)
    m.pave(f,0,5.34,11.12,4.24,.046)
    for(let i=0;i<6;i++){
      const angle=i*Math.PI/3,x=4.06*Math.cos(angle),z=5.32+1.18*Math.sin(angle)
      m.solid.box(f,x,.056,z,1.73,.016,1.36,0xa68178)
      const point=(k:number)=>f(x+.48*Math.sin(k*Math.PI/6),.077,z+.44*Math.sin(k*Math.PI/3+i))
      for(let j=0;j<12;j++)bar(m.solid,point(j),point(j+1),.012,0x483c3e)
    }
  }else{
    m.cell(f,'fan',0,24.99,.069,10.82,5.47)
    m.arch(f,0,25.01,5.45,.27,.17,5.47,20)
    m.cell(f,'lecture',0,.84,.046,9.07,4.16)
    m.arch(f,0,.85,4.58,.22,.161,4.17,18)
    for(const s of [-1,1])m.pier(f,s*1.77,.8,.59,29.45,.26,.28)
  }
  const columns=front?[-5.17,-1.28,1.28,5.17]:[-7.71,-3.49,0,3.49,7.71]
  for(const [j,x] of columns.entries()){
    for(let i=0;i<5;i++){
      if(front&&Math.abs(x)>4&&i===4)continue
      const style=(i+j)%6===2?'shade':(i+j)%4===0?'dark':'regular'
      m.window(f,x,6.22+i*3.94,style,1.85,1.92)
    }
  }
}

function tower(m:Site) {
  towerEnd(m,bay(-1.06,-18.28,north),true)
  towerEnd(m,bay(-1.06,17.37,south),false)
  for(const s of [-1,1]){
    const f=bay(s>0?10.79:-11.02,-.42,s>0?east:west)
    const width=s>0?32.96:35.65
    m.wall(f,0,-.69,0,width,crown+.69)
    m.solid.box(f,0,crown,.043,width,.19,.27,pale)
    if(s>0){
      for(const k of [-1,1]){
        const corner=bay(9.8,k*16.48-.42,k===1?south:north)
        m.wall(corner,0,-.57,0,2.2,crown+.57)
        m.pier(f,k*16.43,0,.42,crown,.03,2.05)
        const z=k>0?17.37:-18.28
        m.wall(bay(8.91,(z+k*16.48-.42)*.5,east),0,0,0,Math.abs(z-k*16.48+.42)+.06,crown+.14)
        m.solid.quad([8.91,crown,z],[10.95,crown,z],[10.95,crown,k*16.48-.42],[8.91,crown,k*16.48-.42],steel)
      }
    }
    for(let i=0;i<8;i++){
      const x=(i-3.5)*3.85
      for(let level=0;level<7;level++){
        if(s>0&&level<3)continue
        if(s<0&&level<4&&Math.abs(x)<6)continue
        const style=level===6?'arch':(i+2*level)%4===0?'shade':(i+level)%5===1?'dark':'regular'
        m.window(f,x,level===0?1.8:2.28+level*3.94,style,1.82,1.91)
      }
      if(i%2===0){
        m.arch(f,x+1.925,25.66,3.35,.22,.172,3.63)
        for(const u of [x-1.46,x+5.31])m.pier(f,u,6.03,.27,19.66,.17,.23)
      }
    }
    const x=s>0?10.91:-11.03
    m.solid.quad([x,crown,-18.26],[x,crown,17.4],[-1.06+s*3.12,ridge,17.4],
      [-1.06+s*3.12,ridge,-18.26],steel)
    for(let i=0;i<32;i++) {
      const z=-17.92+i*1.12
      bar(m.solid,[x,crown+.03,z],[-1.06+s*3.12,ridge+.03,z],.034,0x818b92)
    }
  }
  m.roof(-1.06,-.41,6.27,35.6,ridge,0xc3c1bc)
  m.air(-1,1,ridge,4.36,8.72,1.12)
  m.air(-1,-8.5,ridge,2.33,3.63,.89)
}

function classrooms(m:Site) {
  // 209 W. 18th shares a party wall with the tower.
  const y=11.34
  for(const [f,w,n,blind] of [
    [bay(21.87,-17.55,north),22.26,4,true],
    [bay(32.95,-.64,east),33.85,6,false],
    [bay(21.87,16.25,south),22.26,4,false],
  ] as const){
    m.wall(f,0,-.55,0,w,y+.55)
    m.solid.box(f,0,.081,.025,w,1.1,.19,pale)
    m.solid.box(f,0,y,0,w,.145,.26,pale)
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      m.arch(f,x,1.25,2.17,.17,.177,2.12)
      if(!blind)m.cell(f,'lecture',x,1.25,.05,4.3,2.11)
      m.solid.box(f,x,1.19,.094,4.42,.15,.22,pale)
      m.cell(f,'study',x,7.29,.05,4.36,2.23)
      m.arch(f,x,7.3,2.21,.18,.153,2.2)
      m.solid.box(f,x,7.21,.093,4.48,.16,.23,pale)
      for(const side of [-1,1])m.arch(f,x+side*1.19,4.82,1.12,.18,.164,1.1,8)
      m.pier(f,x,4.59,.22,5.11,.197,.27)
      if(i>0)m.pier(f,x-w/(n*2),.57,.28,10.71,.169,.25)
    }
  }
  const corners=[10.76,32.95]
  for(let i=0;i<2;i++){
    const x=corners[i],u=i?27.45:16.22,z=i?16.25:-17.54,v=i?10.78:-12.04
    m.solid.quad([x,y,-17.54],[x,y,16.25],[u,13.8,10.78],[u,13.8,-12.04],steel)
    m.solid.quad([10.76,y,z],[32.95,y,z],[27.45,13.8,v],[16.22,13.8,v],steel)
  }
  m.roof(21.84,-.63,11.28,22.96,13.83,0x7a7b77)
  m.air(21.86,-7.84,13.83,9.95,5.4,1.35)
}

export function mathematics(m:Site) {
  tower(m)
  classrooms(m)
}
