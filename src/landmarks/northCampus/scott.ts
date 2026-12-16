import { bay } from '../stadium/geometry'
import { base, bar, bikeStand, east, iron, north, pale, Site, south, steel, west, type Wall } from './structure'

const top=20.26
const panel=0x9fa9ab
const roof=0xe1dfd6

function screen(m:Site,f:Wall,w:number,h:number,y:number,frosted=false) {
  const count=Math.max(1,Math.round(w/8)),step=w/count
  const levels=Math.round(h/4.86)
  for(let i=0;i<count;i++){
    const u=(i+.5-count/2)*step
    for(let j=0;j<levels;j++)m.cell(f,frosted?'frosted':'curtain',u,y+j*h/levels,.04,step+.025,h/levels+.024)
  }
  for(let i=0;i<=count;i++)m.solid.box(f,-w/2+i*step,y+h*.5,.094,.096,h,.143,iron)
  for(let j=0;j<=levels;j++){
    const v=y+j*h/levels
    m.solid.box(f,0,v,.088,w+.07,.21,.21,steel)
    if(frosted&&j>0)m.solid.box(f,0,v-.27,.18,w+.07,.042,.26,iron)
  }
}

// Narrow strip windows contrast with the full-height glazed ends of the
// stairwells. The aluminum rails throw fine shadows on the cladding.
function ribbon(m:Site,f:Wall,w:number,levels=4,baseY=.15,depth=.03) {
  const span=w/Math.max(1,Math.round(w/10))
  for(let j=0;j<levels;j++) {
    const y=baseY+j*4.88+1.58
    for(let i=0;i<Math.round(w/span);i++)m.cell(f,'band',span*(i+.5)-w/2,y,depth,span+.025,1.47)
    m.solid.box(f,0,y-.009,depth+.038,w,.14,.21,steel)
    m.solid.box(f,0,y+1.47,depth+.038,w,.11,.26,iron)
  }
}

function cladding(m:Site,f:Wall,width:number,h=top){
  m.solid.box(f,0,h*.5-.28,-.15,width,h+.56,.31,panel)
  for(let i=0;i<Math.floor(h/.54);i++){
    m.solid.panel(f,0,.27+i*.54,.027,width,.036,0x656f74)
  }
  const n=Math.round(width/3.6)
  for(let i=1;i<n;i++)m.solid.panel(f,width*(i/n-.5),h*.5,.032,.035,h,0x6a7475)
  m.solid.box(f,0,h,.06,width+.16,.21,.17,pale)
}

function stairs(m:Site,x:number,z:number,depth:number,side:number){
  const w=6.12
  m.solid.box(base,x,top*.5-.22,z,w-.12,top+.49,depth-.1,0x485f68)
  for(const dir of [-1,1]){
    screen(m,bay(x+dir*w/2,z,dir===1?east:west),depth,top,0,true)
  }
  const f=bay(x,z+side*depth/2,side===1?south:north)
  screen(m,f,w,top,0,true)
  for(let k=0;k<5;k++){
    m.cell(f,'band',0,k*4.14+1.13,.146,w,.54)
    m.solid.box(f,0,k*4.14+1.1,.186,w,.073,.24,iron)
  }
  m.roof(x,z,w,depth,top+.03,roof)
}

function westLab(m:Site) {
  const front=bay(-24.42,-46.81,north),back=bay(-24.19,45.04,south)
  m.solid.box(base,-24.26,10.01,-.8,26.44,20.31,91.55,0x8c8985)
  for(const f of [front,back]){
    m.wall(f,0,-.58,.11,26.42,top+.62,0xf7d7cc)
    ribbon(m,f,25.87,1,-.55,.151)
    m.solid.box(f,0,.19,.135,26.48,.57,.26,pale)
    m.solid.box(f,0,top,.21,26.62,.29,.65,steel)
  }
  const westSide=bay(-37.62,-.91,west)
  m.wall(westSide,0,-.51,.03,91.89,top+.51,0xf6d6ce)
  m.solid.box(westSide,0,.51,.044,91.9,1.8,.29,pale)
  for(let i=0;i<7;i++){
    ribbon(m,bay(-37.66,-40.78+i*13.31,west),10.85,4,.28,.064)
  }
  for(const z of [-23.66,22.02]){
    m.solid.box(base,-37.74,10.22,z,1.36,20.47,6.66,steel)
    screen(m,bay(-38.5,z,west),6.56,top,.08)
  }
  // Long glass wall at the north end of the enclosed research court.
  screen(m,bay(-10.79,-11.1,east),38.08,top,0)
  const southeast=bay(-10.89,23.46,east)
  cladding(m,southeast,31.23)
  ribbon(m,southeast,30.61,4,.33,.076)
  for(let k=0;k<4;k++){
    m.solid.box(southeast,0,1.2+k*4.88,.11,30.72,.18,.27,pale)
  }
  m.doorway(southeast,-9.59,.04,.12,3.81)
  stairs(m,-12.73,41.56,7.88,1)
  stairs(m,-13.39,-42.17,10.6,-1)
  m.roof(-24.24,-.85,26.64,91.95,top+.04,roof)
  m.air(-24.56,-4.21,top+.15,16.89,70.44,5.21)
  m.air(-19.16,-37.4,top+.17,6.37,8.95,4.69)
  m.air(-27.9,33.81,top+.15,8.39,5.63,4.31)
  for(const z of [-32,-21,0,13,27,39])m.air(-13.62,z,top+.08,2.12,2.39,1.65)
  for(let i=0;i<5;i++){
    m.solid.box(base,-33.08,top+2.68,-30.36+i*13,.16,5.13,.12,iron)
  }
}

function northLab(m:Site) {
  m.solid.box(base,4.02,9.87,-34.45,30.88,20.63,16.98,steel)
  const street=bay(10.79,-42.99,north)
  cladding(m,street,36.59)
  ribbon(m,street,36.42,3,5.21,.084)
  for(let i=0;i<6;i++){
    m.cell(street,'curtain',-15.13+i*6.04,.04,.058,5.47,4.32)
  }
  m.solid.box(street,0,4.58,.65,36.71,.4,1.59,steel)
  for(const x of [-15.2,-9.1,-3.03,3.03,9.1,15.2]){
    m.solid.box(street,x,2.17,.19,.19,4.61,.34,pale)
  }
  screen(m,bay(4.1,-25.88,south),23.12,top,0,true)
  m.doorway(bay(10.31,-25.82,south),0,0,.18,4.15)
  m.roof(6.67,-34.48,33.16,17.12,top+.05,roof)
  m.air(4.8,-31.16,top+.2,17.81,6.44,3.06)
  m.air(8.13,-38.7,top+.2,15.27,5.03,2.79)
}

function eastLab(m:Site){
  // The north corner entrance is set back from the higher west wing.
  m.solid.box(base,26.46,9.89,-4.63,21.96,20.63,67.02,panel)
  const short=bay(21.93,-42.99,north)
  cladding(m,bay(29.04,-40.54,east),4.96)
  m.solid.box(short,0,10,-1.46,14.34,20.13,2.51,panel)
  const stair=bay(32.69,-38.17,north)
  m.pave(stair,0,3.95,8.87,8.08,.074)
  screen(m,stair,7.77,top,.01)
  m.doorway(stair,0,.04,.25,5.56)
  m.solid.box(stair,0,3.86,1.45,8.05,.34,3.39,iron)
  m.solid.box(stair,0,4.26,3.02,7.98,1.04,.34,iron)
  m.cell(stair,'scott',0,3.85,3.21,7.79,.81)
  for(const x of [-3.76,3.76])m.solid.box(stair,x,1.96,2.61,.13,3.97,.13,steel)
  screen(m,bay(37.51,-29.92,east),16.46,top,0)
  const long=bay(37.87,3.66,east)
  m.wall(long,0,-.41,.06,50.78,top+.45,0xf4dad1)
  m.solid.box(long,0,.76,.12,50.9,1.72,.35,pale)
  for(const z of [-13.39,3.69,20.72]){
    ribbon(m,bay(37.94,z,east),14.17,4,.45,.054)
  }
  const inside=bay(15.37,-.93,west)
  cladding(m,inside,51.61)
  ribbon(m,inside,51.28,4,.34,.091)
  const end=bay(26.46,28.94,south)
  cladding(m,end,22.23)
  ribbon(m,end,17.88,4,.22,.078)
  screen(m,bay(15.09,26.69,west),4.97,top,0)
  m.doorway(bay(15.02,26.64,west),0,0,.19,4.02)
  m.roof(26.64,-4.48,22.47,67.33,top+.04,roof)
  m.air(27.18,-17.25,top+.08,15.17,16.42,4.48)
  m.air(32.19,1.13,top+.08,9.21,18.86,4.42)
  m.air(22.55,-.81,top+.09,10.72,11.32,3.37)
  m.air(25.79,18.4,top+.07,16.28,15.27,4.21)
  m.air(29.37,-32,top+.08,11.46,7.41,3.64)
  m.air(19.51,-31.13,top+.08,6.88,6.21,3.82)
  // Sculpted, zinc-clad high bay at the southeastern corner.
  const corners=[[14.47,28.66],[37.97,28.71],[37.97,41.83],[27.75,44.12],[14.31,42.59]]
  for(let i=0;i<corners.length;i++){
    const [a,b]=corners[i],[u,v]=corners[(i+1)%corners.length]
    const f=bay((a+u)/2,(b+v)/2,Math.atan2(v-b,a-u))
    const w=Math.hypot(a-u,b-v)
    m.solid.quad([a,11.52,b],[u,11.52,v],[26.37,12.78,36.14],[a,11.52,b],0xb1b4b1)
    m.solid.box(f,0,5.58,-.21,w+.12,11.91,.39,0xb3b4b3)
    for(let j=.3;j<w;j+=.71)m.solid.box(f,j-w/2,5.76,.02,.034,11.5,.077,0x787e83)
    if(i===1||i===4){
      m.cell(f,'curtain',0,.3,.11,w-.81,10.36)
      for(let j=0;j<8;j++)m.solid.box(f,0,6.39+j*.56,.41,w-.84,.27,.87,iron)
    }
  }
}

function footbridge(m:Site){
  // The passage under the bridge joins the two courtyards. OSM traces
  // its plan as part of the building even though the crossing is public.
  const d=5.02
  m.solid.box(base,2.22,12.21,10.58,26.69,13.2,d-.12,iron)
  for(const s of [-1,1]){
    const f=bay(2.22,10.57+s*d/2,s===1?south:north)
    screen(m,f,26.72,13.15,5.69,true)
    m.solid.box(f,0,5.52,0,26.82,.44,.18,iron)
    for(let i=0;i<7;i++)m.solid.box(f,-11.9+i*3.94,12.19,.17,.084,13.59,.14,steel)
  }
  m.solid.box(base,2.22,5.46,10.58,26.82,.32,d+.17,iron)
  m.roof(2.22,10.58,26.83,d+.06,19.05,roof)
  for(let i=0;i<7;i++){
    const x=i*3.68-8.95
    m.cell((u,y,d=0)=>[x+u,5.26-d,10.54+y],'bulb',0,-1.26,0,.16,2.52)
    bar(m.solid,[x-.2,5.23,8],[x-.2,5.23,13.1],.064,steel)
  }
}

export function scott(m:Site) {
  westLab(m)
  northLab(m)
  eastLab(m)
  footbridge(m)
  bikeStand(m,bay(20.1,-46.41,north))
  bikeStand(m,bay(-8.45,-49.1,north))
}
