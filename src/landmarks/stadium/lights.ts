import { bay, type Bay } from './geometry'
import { horseshoe, south } from './bowl'
import { signPanel } from './signage'
import { northBoard, scoreUV, southBoard, videoBoard } from './scoreboards'
import type { Finishes } from './finishes'

function floodlights(f: Finishes,p: Bay,y: number,w: number,base: number) {
  const {steel,structure,white,halo} = f
  for (let k=0;k<4;k++) {
    structure.box(p,w*(k/3-.5),(y+base)/2,0,.29,y-base,.4,0xb7b4b0)
  }
  steel.box(p,0,y,0,w,2.13,.88,0x4c4c51)
  structure.box(p,0,y+1,0,w+.53,.26,1.02,0xc6c5c6)
  const count = Math.ceil(w/1.13)
  for (let n=0; n<count; n++) {
    const x = w*((n+.5)/count-.5)
    for(const row of [-1,1]){
      const cy=y+row*.485
      const lens=(i: number,r: number,z: number)=>p(x+r*Math.sin(i*Math.PI/4),cy+r*Math.cos(i*Math.PI/4),z)
      for(let i=0;i<8;i+=2){
        structure.quad(lens(i,.48,.45),lens(i+1,.48,.45),lens(i+1,.39,.58),lens(i,.39,.58),0x9ca4ab)
        structure.quad(lens(i+1,.48,.45),lens(i+2,.48,.45),lens(i+2,.39,.58),lens(i+1,.39,.58),0x9ca4ab)
        white.quad(p(x,cy,.58),lens(i,.39,.58),lens(i+1,.39,.58),lens(i+2,.39,.58),0xe5eefa)
      }
    }
  }
  if(y<52){
    // The two east light bridges carry long vinyl banners below their reflectors.
    const bottom=y-4.08
    signPanel(f.lettering,'sponsor',p,0,bottom+1.01,.245,w-.52,2.02)
    for(const edge of [bottom-.12,bottom+2.14]){
      structure.box(p,0,edge,.18,w,.071,.08,0x92969d)
      for(let k=0;k<=16;k++)steel.panel(p,(k/16-.5)*(w-.66),edge,.235,.048,.3,0x555b61)
    }
    for(const x of [-.34*w,.33*w])steel.box(p,x,y+1.85,0,.054,1.72,.064,0x6b6971)
  }
  // The lamps read through the haze even from above and at grazing angles.
  for (let n=-1;n<=1;n++) {
    const x = n*w*.32
    halo.panel(p,x,y,.66,w*.97,19,0xb4d8ff)
    halo.quad(p(x-w*.52,y+1.23,10),p(x+w*.52,y+1.23,10),
      p(x+w*.52,y+1.23,-10),p(x-w*.52,y+1.23,-10),0x94bfea)
  }
  halo.panel(p,0,y,.61,w*2.8,8,0xc7e5ff)
}

function press(f: Finishes) {
  const {stone,structure,glass,suites,red,steel} = f
  for(let j=12;j<27;j++) {
    // The western press box follows the curved plan of the bowl.
    const a = horseshoe(-j), b = horseshoe(-j-1)
    const A = a(.87,0), B = b(.87,0)
    const w = Math.hypot(B[0]-A[0],B[2]-A[2])
    const p = bay((A[0]+B[0])/2,(A[2]+B[2])/2,Math.atan2(A[2]-B[2],B[0]-A[0])+Math.PI)
    const strip = (batch: typeof stone, t: number, y: number, u: number, Y: number, color: number) => {
      batch.quad(a(t,y),b(t,y),b(u,Y),a(u,Y),color)
    }
    strip(structure,.738,43.55,1,43.55,0x77777a)
    strip(stone,.738,43.55,.738,44.2,0xe1d9d0)
    strip(red,.738,44.2,.738,44.77,0xd2112e)
    strip(glass,.738,44.77,.706,53.8,0x688898)
    strip(glass,1,43.55,1,53.8,0x445363)
    strip(stone,.69,53.8,1.035,53.8,0xd8d1c9)
    strip(stone,.69,53.8,.69,54.82,0xfffbea)
    strip(stone,1.035,53.8,1.035,54.82,0xe0dbdb)
    strip(stone,.69,54.82,1.035,54.82,0xd9dada)
    strip(structure,.73,54.86,.97,54.86,0xbec4c6)
    strip(stone,.79,54.91,.84,54.91,0xe3e1d8)
    for (let k=0; k<3; k++) {
      const at = .738-.0106*k
      const y = 44.92+3*k
      strip(stone,at-.004,y,at-.004,y+.35,0xf5f5f4)
      strip(stone,1.002,y,1.002,y+.38,0xe8e5dc)
      if ((j+k)%4 !== 0) {
        strip(suites,at-.01,y+.8,at-.012,y+1.29,0xffdfa3)
        strip(suites,1.002,y+.68,1.002,y+1.95,0xe8bb8c)
      }
    }
    for (let k=0; k<3; k++) {
      const c = horseshoe(-j-k/3), d = horseshoe(-j-k/3-.023)
      stone.quad(c(.733,44.8),d(.733,44.8),d(.697,53.9),c(.697,53.9),0xeee8de)
      stone.quad(c(1.004,43.6),d(1.004,43.6),d(1.004,53.9),c(1.004,53.9),0xd7dbdc)
    }
    stone.box(p,0,42.25,-w*.48,.66,3.8,.81,0xe8e2da)
    if (j%2===0) steel.box(p,0,55.34,-1.2,w*.63,.8,1.98,0x626968)
    if (j===12||j===26) {
      const r = j===12 ? a : b
      stone.quad(r(.738,43.55),r(1,43.55),r(1,54.82),r(.69,54.82),0xc9c9cc)
      const [x,,z] = r(.86,0)
      const end = bay(x,z,j===12 ? -2.97 : -.17)
      glass.panel(end,0,49.1,.43,13,7.2,0x486479)
      for(let n=-1; n<=1;n++) suites.panel(end,0,49.3+n*2.26,.52,12.9,.57,0xffdbb1)
    }
    if (j===14||j===19||j===24) {
      const [x,,z] = p(0,0,w*.79)
      const heading = Math.atan2(-x,-z*.28)
      floodlights(f,bay(x,z,heading),57.15,25,54.75)
    }
  }
}

function scoreboardFrame(f: Finishes,p: Bay,reverse: Bay,y: number,w: number,h: number){
  const {lettering,steel,stone,structure,red}=f
  const top=y+h/2
  // Concrete piers, twin speaker covers, and the cut-out crest over the central panel.
  const wing=h*.351
  const end=w/2+wing
  const innerPost=14.73,outerPost=end-1.35
  for(const side of [-1,1]){
    const dx=(w/2+wing/2+.24)*side
    steel.box(p,dx,y,0,wing+.58,h+1,2.68,0x222531)
    signPanel(lettering,'pylon',p,dx,y,1.46,wing,h+.08)
    structure.box(p,dx,y+h/2+.26,0,wing+.67,.46,2.85,0xd5d1c9)
    structure.box(p,dx,y-h/2-.22,0,wing+.67,.38,2.84,0xdbd6d0)
    steel.box(p,side*(end+.48),y,-.4,.22,h,1.81,0x1e222f)
    for(const [x,base] of [[outerPost,top+.35],[innerPost,top+2.67]]){
      stone.box(p,x*side,base+1.11,-.38,1.49,2.35,2.63,0xe3d8c8)
      stone.box(p,x*side,base+2.34,-.38,1.91,.53,3,0xf5eadb)
      structure.box(p,x*side,base+2.6,-.38,2.06,.16,3.2,0x9c958c)
    }
    stone.box(p,side*(innerPost+outerPost)/2,top+.68,-.39,outerPost-innerPost+.78,.81,1.67,0xc8c2ba)
    for(let i=0;i<4;i++){
      const x=side*(i+.5)*end/4
      structure.box(p,x,y,-1.65,.31,h+1.4,.59,0x757378)
      steel.box(p,x,y-3.38,-1.95,1.32,1.74,.53,0x43454c)
    }
  }
  for(const z of [-.73,.73])steel.box(p,0,top+7.25,z,6.58,9.9,.67,0x27242d)
  steel.box(p,0,top+7.5,0,9.62,7.54,1.96,0x242631)
  steel.box(p,0,top+5.44,0,11.93,4.43,2.2,0x242631)
  steel.box(p,0,top+13.68,0,.11,4.04,.12,0x42424a)
  red.box(p,0,top+15.75,0,.21,.27,.23,0xbe1829)
  for(const face of [p,reverse])signPanel(lettering,'crest',face,0,top+8.46,1.22,13.7,10.04)

  // Score strip and wrapping fascia along the crest of the south stands.
  for(const side of [-1,1]){
    for(let i=4;i<8;i++){
      const a=south(side*i)(1,0), b=south(side*(i+1))(1,0)
      const frame=bay((a[0]+b[0])/2,(a[2]+b[2])/2,Math.atan2(side*(a[2]-b[2]),side*(b[0]-a[0]))+Math.PI)
      const span=Math.hypot(a[0]-b[0],a[2]-b[2])
      steel.box(frame,0,43.81,0,span+.15,2.22,.4,0x25222d)
      structure.box(frame,0,44.93,0,span+.18,.19,.57,0xb3aea9)
      signPanel(lettering,'section',frame,0,43.81,.26,span,1.38)
    }
    for(let i=0;i<4;i++) {
      const x=side*(16.33+4.05*i)
      structure.panel(p,x,42.42,1.68,3.74,.96,0x444752)
      for(let j=-2;j<=2;j++)steel.panel(p,x+.68*j,42.42,1.71,.15,.97,0x1c1b27)
    }
  }
  steel.box(p,0,42.32,1.08,62.83,1.73,1.06,0x15141b)
  f.screen.quad(p(-13.7,41.74,1.72),p(13.7,41.74,1.72),p(13.7,43.08,1.72),p(-13.7,43.08,1.72),0xffffff,scoreUV())
}

function board(f: Finishes,{z:center,angle,y,width,height:h}: typeof northBoard) {
  const {steel,stone,screen,sign,red,halo} = f
  const p = bay(0,center,angle)
  steel.box(p,0,y,0,width+2,h+1.1,2.55,0x2a2d38)
  videoBoard(screen,p,y,1.37,width,h)
  red.box(p,0,y-h*.5-.11,0,width+.55,.26,2.96,0xc0001a)
  for (let n=-1;n<=1;n++) {
    stone.box(p,n*width*.493,y-2,-1.37,.66,h+5.72,1.57,0xd8d3c7)
  }
  if (center>0) {
    scoreboardFrame(f,p,bay(0,center,angle+Math.PI),y,width,h)
    const top = y+h*.5+2.1
    steel.box(p,0,top,0,28.66,3.4,2.62,0x42313c)
    sign.panel(p,0,top,1.36,27.2,3.05)
    sign.panel(bay(0,center,angle+Math.PI),0,top,1.36,27.2,3.05)
    halo.panel(p,0,y+1.68,1.6,width*1.67,h*1.92,0x640317)
    for (const side of [-1,1]) {
      const x = side*width*.29
      f.wash.panel(p,x,y,-2.41,width*.62,h,0xf42929)
      for(let j=0; j<3; j++) stone.box(p,x,y+3.83*j-4,-1.64,width*.39,.18,.28,0x99989e)
    }
  } else {
    const reverse = bay(0,center,angle+Math.PI)
    sign.panel(reverse,0,y,2.24,width*.91,3.1)
    red.box(reverse,0,y+h/2-.34,1.36,width+.41,.34,.47,0xc61c2a)
    halo.panel(reverse,0,y+h/2-.29,1.81,width*1.56,8,0xcd201e)
  }
}

export function buildLights(f: Finishes) {
  press(f)
  for (const i of [12,26]) {
    const [x,,z] = horseshoe(i)(.982,0)
    floodlights(f,bay(x,z,Math.atan2(-x,-z*.74)),49.6,28,40.6)
  }
  board(f,southBoard)
  board(f,northBoard)
}
