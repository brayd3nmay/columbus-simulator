// Street and corner elevations checked against the public Franklin County
// Auditor photographs, keyed by parcel below. Roof plans follow Imagery2025.
import { elevation } from '../../../elevation'
import type { Bay } from '../../stadium/geometry'
import { beam, bush, door, post, rail, steps, walkway, windowBay } from '../details'
import type { Chapter } from '../chapters'
import { letters } from '../letters'
import type { Street } from '../materials'
import { block, cream, dormer, flue, gable, hip, ivory, left, panes, column, rear, right, roundel, zinc } from './features'

function cornice(st:Street,f:Bay,x:number,z:number,y:number,w:number,d:number,trim=ivory) {
  st.shell.box(f,x,y,z-d/2,w,.4,d,trim)
  st.shell.box(f,x,y+.26,z-d/2,w+.32,.17,d+.31,trim)
  st.stone.box(f,x,y-.21,z-d/2,w+.18,.11,d+.14,trim)
  const n=Math.ceil(w/.36)
  for(let i=0;i<n;i++)st.stone.panel(f,x-w/2+(i+.5)*w/n,y+.075,z+.02,.145,.18,0x9d9084)
}

function hedge(st:Street,f:Bay,x0:number,x1:number,z:number,r=.51) {
  const n=Math.ceil((x1-x0)/(r*1.4))
  st.stone.box(f,(x1+x0)/2,.05,z,x1-x0+r*1.8,.1,r*2.1,0x594335)
  st.shadow(f,(x0+x1)/2,z,(x1-x0+r*2.3)*1.45,r*4.51)
  for(let i=0;i<=n;i++){
    const x=x0+(x1-x0)*i/n, dz=z+Math.sin(i*5)*.09, h=r*(1.5+.18*Math.cos(i*3))
    post(st,f,x,dz,.06,h*.43,r*.8,0x304b23,r,6,st.hedge)
    post(st,f,x,dz,h*.43,h*.86,r,i%3?0x3b582e:0x476634,r*.81,6,st.hedge)
    post(st,f,x,dz,h*.86,h,r*.81,0x4b6a32,0,6,st.hedge)
  }
}

// Seven broad treads climb the grade between the sidewalk and the level
// front walk. Use the site's actual drop for the two sloping coping rails.
// The top flight on the porch rises another five steps above the lawn.
function terrace(st:Street,f:Bay,brick:number) {
  const x=-.06, start=7.35, end=11.55, run=end-start, width=2.78, landing=.106
  const [a,,b]=f(x,0,end), [c,,d]=f(x,0,0)
  const drop=elevation(c,d)-elevation(a,b)+landing
  const concrete=0xddd7cc
  steps(st,f,0,.06,3.52,1,1.76,5,concrete)
  for(const side of [-1,1]){
    for(let i=0;i<3;i++) {
      const y=1.14-.327*i
      st.stone.box(f,side*1.79,y*.5,.34+i*.58,.26,y,.59,cream)
      st.stone.box(f,side*1.79,y,.34+i*.58,.32,.082,.60,ivory)
    }
  }
  // Running the lawn stairs and landing through the same datum keeps
  // each tread level without adding an obstacle across the walking route.
  const first=1.76
  st.stairs(f,x,first,landing,start-first,()=>{
    for(let j=0;j<5;j++){
      const depth=(start-first)/5
      st.stone.box(f,x,landing/2,first+depth*(j+.5),width,landing,depth-.012,j%2?0xcdc6bc:0xcac3b8)
    }
  })
  steps(st,f,x,start,width,landing,run,7,concrete)
  st.anchor(f,x,end,()=>{
    for(const s of [-1,1]) {
      const sx=x+s*1.55
      for(const [z,y] of [[start,drop+.76],[end,.76]]) {
        st.wall.box(f,sx,y*.5,z,.62,y,.64,brick)
        st.wall.box(f,sx,y-.09,z,.672,.115,.69,0x964b38)
        st.stone.box(f,sx,y+.054,z,.71,.14,.73,0xe5d3b6)
      }
      const side=right(f),top=drop+.44
      for(const sign of [-1,1]){
        const xx=sx+sign*.197
        st.wall.quad(f(xx,0,start),f(xx,0,end),f(xx,.44,end),f(xx,top,start),brick)
      }
      beam(st,side,-start,top,-end,.44,sx,.11,.47,0xb36649)
    }
  })
}

// 010-037742. A deep corner lot with two column orders on 14th,
// and the longer stepped terrace and paired dormers toward Indianola.
// https://activities.osu.edu/involvement/student-organizations/find-a-student-org/?i=fad9d194-b8f8-4f7d-aae9-c05081837c0d
export function alphaDeltaPi(st:Street,f:Bay,h:Chapter) {
  const brick=0xa95240, roof=0x545657
  block(st.wall,f,-7.4,7.45,-32.9,-4.12,8.42,brick)
  block(st.shell,f,-7.46,7.51,-32.96,-4.06,.91,0xbfb09b)
  block(st.shell,f,-7.54,7.59,-33,-3.99,8.66,ivory,8.12)
  hip(st,f,-7.56,7.61,-33.05,-3.94,8.76,3.23,roof,ivory,5.8)
  block(st.shell,f,-1.4,1.4,-27.3,-9.71,12.04,0xc8c4bb,11.96)
  for(const s of [-1,1]) {
    flue(st.wall,f,s*7.09,-6.78,12.93,.86,1.1,brick)
    flue(st.wall,f,s*6.69,-20.8,12.18,.92,1.16,brick)
  }
  for(const x of [-7.1,7.15])for(let j=0;j<19;j++){
    const y=.96+j*.378
    st.stone.panel(f,x,y,-4.068,j%2?.66:.71,.295,0xac5844)
    st.stone.panel(f,x,y-.16,-4.064,j%2?.65:.7,.034,0x7b392a)
  }
  // Deep porch shade continues across the side bays below the balcony.
  st.wall.panel(f,0,2.63,-4.1,14.12,3.22,0x8b4036)
  st.wall.panel(f,0,6.32,-4.1,5.26,3.66,0x8f4135)
  for(const x of [-5.1,-2.55,2.55,5.1]) {
    panes(st,f,[x-.36,x+.36],[2.55,6.39],-4.12,.61,1.85)
  }
  door(st,f,0,.98,-4.12,1.68,2.56,0xe9ac34)
  panes(st,f,[-.39,.39],[6.39],-4.12,.69,2.23)
  // Recessed front pediment with an oculus behind the taller portico.
  gable(st,f,-2.71,2.71,-10.54,-1.68,8.89,2.64,roof,brick,ivory)
  roundel(st,f,0,9.98,-1.68,.49,ivory)
  for(const s of [-1,1]){
    beam(st,f,0,11.29,s*2.49,8.91,-1.53,.21,.24,ivory)
    for(let i=0;i<10;i++) {
      const x=.11+i*.242
      st.stone.box(f,x*s,11.07-x*.959,-1.58,.135,.18,.14,cream)
    }
  }
  cornice(st,f,0,-3.8,8.34,15.25,.43)
  block(st.shell,f,-7.28,7.28,-4.23,-1.33,.96,0xd7cbbb)
  block(st.shell,f,-3.3,3.3,-2.2,.06,1,0xd0c2ae)
  cornice(st,f,0,-1.26,4.44,14.67,3.06)
  for(const x of [-6.91,-6.46,-3.64,3.64,6.46,6.91])
    column(st,f,x,-1.72,.96,4.2,.164)
  for(const s of [-1,1]){
    rail(st,f,s*5.22,4.78,-1.35,4,.76,cream)
    rail(st,f,s*5.25,.96,-1.38,3.97,.81,cream)
    rail(st,s===1?right(f):left(f),s*2.75,4.78,7.1,2.61,.76,cream)
  }
  for(const x of [-2.7,-1.89,1.89,2.7])column(st,f,x,-.47,1,8.36,.335,ivory,true)
  cornice(st,f,0,.02,8.58,6.57,4.02)
  st.shell.box(f,0,8.94,-1.99,6.61,.07,4.02,0x9e978a)
  rail(st,f,0,4.78,-1.32,6.51,.76,ivory)
  st.stone.box(f,0,8.49,.065,2.6,.56,.175,ivory)
  const inscription:Bay=(x,y,z)=>f(x*1.17,y,z)
  letters(st,inscription,h.letters,8.49,.158,.287,0x38322b)
  for(const x of [-1.21,1.21]){
    st.stone.box(f,x,3.08,-3.98,.216,.419,.238,0x514330)
    st.glow.panel(f,x,3.08,-3.85,.127,.29)
  }
  terrace(st,f,brick)
  st.shadow(f,0,-.82,17.55,6.41)
  st.shadow(right(f),23.32,10.54,25.52,5.53)
  for(const s of [-1,1]){
    hedge(st,f,s<0?-6.5:2.4,s<0?-2.4:6.5,.63,.62)
  }

  const e=right(f)
  block(st.wall,e,10.49,15.96,7.2,9,8.43,brick)
  cornice(st,e,13.22,9.14,8.36,5.68,1.9)
  gable(st,e,10.35,16.1,3.18,9.12,8.68,1.84,roof,brick,ivory)
  panes(st,e,[12.28,14.06],[6.46],9,.91,1.78)
  door(st,e,13.2,.86,9,1.73,2.54,0x754436)
  block(st.shell,e,7,32.6,7.44,11.02,.86,0xc2b19f)
  for(const [x,w] of [[13.21,4.85],[26.39,11.97]]){
    cornice(st,e,x,10.72,4.31,w,3.48)
    rail(st,e,x,4.66,10.67,w-.25,.84,ivory)
    for(const dx of [-1,1])
      column(st,e,x+dx*(w/2-.51),10.22,.86,4.12,.197)
  }
  for(const x of [24.35,28.44])column(st,e,x,10.22,.86,4.12,.197)
  for(const x of [22.35,26.42,30.39]){
    panes(st,e,[x-.44,x+.44],[2.43,6.26],7.45,.79,2)
    panes(st,e,[x],[3.61,7.44],7.45,1.68,.28)
  }
  panes(st,e,[6.1,17.63,19.68],[2.58,6.37],7.45,.91,1.86)
  for(const x of [23.96,28.59])dormer(st,e,x,9.86,7.08,2.26,1.27,roof)
  steps(st,e,13.19,11.02,3.2,.86,1.73,5)
  walkway(st,e,13.19,12.73,24,1.75)
  hedge(st,e,17,31.7,11.57,.69)
  for(const x of [-3,0,3])dormer(st,rear(f),x,9.77,32.48,1.55,1.22,roof)
  for(const x of [-29.55,-25.23,-19.28,-14.5,-10.34])dormer(st,left(f),x,9.78,7.08,1.58,1.18,roof)
  panes(st,left(f),[-30.4,-27.2,-23.9,-20.6,-17.3,-14,-10.7,-7.4],[2.55,6.39],7.4,1.12,1.84)
  panes(st,rear(f),[-5.3,-2.64,0,2.64,5.3],[2.56,6.37],32.9,1.05,1.78)
}

// 010-000059 / 010-038805. Front and side photographs:
// https://cmkelham.wordpress.com/2010/09/15/pi-beta-phi-untitled-photos-1845/
export function piBetaPhi(st:Street,f:Bay,h:Chapter) {
  const brick=0xa9654d,roof=0x48474b
  block(st.wall,f,-17.36,8.31,-16.85,-2.99,7.62,brick)
  block(st.wall,f,7.6,23.71,-12.86,-2.86,7.59,brick)
  block(st.wall,f,10.95,23.6,-22.39,-12.75,7.61,brick)
  hip(st,f,-17.38,7.8,-16.86,-3,7.67,3.82,roof,cream,4.59)
  hip(st,f,10.92,23.75,-18.42,-2.89,7.7,3.78,roof,cream,4.31)
  hip(st,f,7.5,11.16,-12.77,-2.9,7.63,1.92,roof)
  block(st.shell,f,11.12,23.75,-22.48,-17.88,7.86,0x817c77,7.55)
  for(const x of [-11.75,-8.55,-5.28,-2.02,1.25,4.53,14.9,17.37,19.78])
    dormer(st,f,x,9.04,-3.64,1.42,1.32,roof,false)
  for(const x of [5.84,9.21,12.74])dormer(st,left(f),-x,9.05,16.81,1.46,1.28,roof,false)
  for(const x of [6.76,11.82,16.93])dormer(st,right(f),x,9.05,23.12,1.43,1.32,roof,false)
  for(const x of [-11.82,-6.17,-1.24,4.27])dormer(st,rear(f),-x,9.04,16.3,1.34,1.35,roof,false)
  panes(st,rear(f),[-6,-2.93,.13,3.2,6.22,9.23,12.31,15.29],[2.15,5.62],16.85,1.03,1.66)
  panes(st,rear(f),[-21.76,-18.66,-15.32,-12.32],[2.15,5.64],22.39,1.04,1.74)
  for(const x of [-15.5,-12.57,-9.56]) {
    for(const y of [2.21,5.67])windowBay(st,f,x,y,-2.99,1.14,1.84,Math.round(x+y))
  }
  for(const x of [10.88,13.51,16.18,18.8,21.56]){
    for(const y of [2.21,5.67])windowBay(st,f,x,y,-2.86,1.08,1.75,Math.round(x+y))
  }
  // East-facing loggia. The doorway occupies the last bay of the colonnade.
  const floor=.57
  block(st.shell,f,-7.55,7.56,-3.06,.02,floor,0xcbb89c)
  st.wall.panel(f,0,3.87,-2.974,14.43,6.58,0x8c513c)
  for(const x of [-7.12,-3.59,-.04,3.51,7.08])column(st,f,x,-.42,floor,7.17,.241)
  cornice(st,f,0,.13,7.4,15.14,3.28)
  st.slate.quad(f(-7.65,7.74,.17),f(7.65,7.74,.17),f(7.65,8.04,-3.39),f(-7.65,8.04,-3.39),roof)
  for(const x of [-5.38,-1.85,1.69,5.29]){
    windowBay(st,f,x,5.77,-2.99,1.43,1.58,Math.round(x))
    if(x<4)windowBay(st,f,x,2.05,-2.99,1.39,2.25,Math.round(x)+2)
  }
  door(st,f,5.28,floor,-2.99,1.42,2.56,0xe7decf,ivory)
  panes(st,f,[4.31,6.25],[2.12],-2.99,.34,1.74)
  st.stone.box(f,5.28,3.29,-2.86,2.49,.45,.39,ivory)
  st.inscription(f,h,5.28,3.28,-2.65,1.82,.29,'script')
  for(const s of [-1,1]){
    beam(st,f,5.28+s*1.18,3.52,5.28+s*.43,4.1,-2.82,.19,.39,ivory)
    roundel(st,f,5.28+s*.43,3.98,-2.69,.183,ivory,cream)
  }
  for(const x of [3.94,6.64]) {
    st.stone.box(f,x,2.42,-2.76,.22,.55,.26,0x62513b)
    st.glow.panel(f,x,2.44,-2.61,.157,.32)
  }
  steps(st,f,0,.01,14.99,floor,1.09,3)
  st.shadow(f,0,.1,20.62,5.32)
  hedge(st,f,-2.66,2.64,3.74,.58)
  hedge(st,f,-16.24,-8.37,-1.79,.67)
  hedge(st,f,11.52,22.63,-1.8,.73)
  for(const x of [-7.93,8.26]) {
    bush(st,f,x,-.6,1.47,4.28,0x314937)
    bush(st,f,x,-.57,1.14,5.33,0x365542)
  }
  // The raised letters are actually on the parking-lot return.
  const l=left(f)
  panes(st,l,[-15.33,-12.91,-5.33],[2.2,5.66],17.36,1.02,1.57)
  panes(st,l,[-15.33,-12.91],[.48],17.36,.99,.46)
  block(st.wall,l,-11.93,-6.63,17.28,17.76,7.64,brick)
  letters(st,l,h.letters,3.31,17.79,.51,0x533629,-8.34)
  panes(st,right(f),[5.38,8.91,12.29,15.67,19.86],[2.2,5.65],23.71,1.03,1.67)
  panes(st,l,[-20.28,-16.72,-14.41],[2.2,5.65],-10.95,1.05,1.67)
  st.stone.box(l,-9.12,1.16,17.87,2.44,2.21,.33,0x564036)
  st.stone.box(l,-9.12,1.17,18.04,.068,2.22,.05,0x312722)
  for(const x of [-10.22,-8.02])for(const y of [.31,1.96])st.stone.panel(l,x,y,18.05,.31,.115,0x473b32)
  st.stone.box(l,-9.12,2.33,17.94,2.64,.13,.48,0x594939)
  for(const x of [-17.16,23.49])for(let j=0;j<15;j++)
    st.stone.box(f,x,.44+j*.47,x<0?-2.99:-2.86,j%2?.58:.73,.4,.16,0xab7257)
}

// 010-016148. The former Kappa Sigma building taken up by Pike in 2026.
// https://ohio-state-pike.beehiiv.com/p/pi-kappa-alpha-alumni-update-alumni-weekend
export function piKappaAlpha(st:Street,f:Bay,h:Chapter) {
  const white=0xebe5d9, roof=0x898780, black=0x2a2428
  const r=right(f)
  block(st.wall,f,-14.6,-5.39,-21.99,-6.86,8.38,white)
  block(st.wall,f,-5.49,5.32,-16.86,-3.95,8.43,white)
  block(st.wall,f,5.24,13.68,-17.73,-8.27,8.39,white)
  block(st.wall,f,4.7,11.52,-26.75,-17.62,8.36,white)
  block(st.wall,f,-5.58,-.86,-22.15,-16.73,8.38,white)
  gable(st,r,7.04,17.8,-14.65,13.66,8.38,3.24,roof,white,cream)
  block(st.wall,f,-14.59,-.89,-22.19,-13.18,10.43,white,8.26)
  block(st.shell,f,-14.67,-.84,-22.28,-13.11,10.51,0xbcb8ad,10.39)
  block(st.shell,f,4.66,11.55,-26.82,-17.59,8.52,0xb7b5af,8.2)
  block(st.shell,f,-14.57,-5.4,-7.05,-4.34,5.2,white)
  block(st.shell,f,-14.72,-5.39,-7.08,-4.21,5.37,cream,5.08)
  for(const x of [-12.87,-10.25,-7.68]){
    windowBay(st,f,x,6.85,-6.86,1.02,1.78,Math.round(x),ivory,black)
    if(x<-8)windowBay(st,f,x,3.17,-4.34,1.24,1.96,Math.round(x)+2,ivory,black)
  }
  door(st,f,-7.77,1.09,-4.34,1.21,2.46,cream)
  st.stone.box(f,-7.77,3.94,-4.23,1.86,.17,.57,cream)
  st.glow.box(f,-7.77,3.83,-4.12,.24,.054,.142)
  for(const x of [6.89,9.52,12.12])
    for(const y of [3.14,6.83])windowBay(st,f,x,y,-8.27,1.08,1.8,Math.round(x+y),ivory,black)
  panes(st,left(f),[-19.26,-15.44,-11.18,-8.25],[3.2,6.87],14.6,1.06,1.78)
  panes(st,r,[10.05,13.35,16.23],[3.12,6.88],13.68,1.05,1.77)
  panes(st,r,[19.47,22.26,25.04],[3.09,6.73],11.52,1.1,1.73)
  panes(st,rear(f),[2.84,5.98,9.16,12.48],[3.1,6.67],22.15,1.11,1.84)
  panes(st,rear(f),[-6.47,-9.95],[3.13,6.64],26.75,1.17,1.8)
  flue(st.wall,f,-5.38,-7.76,13.24,1.07,1.17,white)
  panes(st,r,[6.27],[3.13,6.79],5.32,1.16,1.96,cream)
  panes(st,left(f),[-5.38],[6.79],5.49,1.15,1.71,cream)
  panes(st,left(f),[-19.03,-22.21,-25.09],[3.17,6.86],-4.7,1.11,1.73,cream)
  panes(st,r,[18.09,20.86],[3.11,6.7],-.86,1.12,1.75,cream)
  for(const side of [-1,1]){
    const end=side<0?left(f):r, surface=side<0?14.65:13.66
    panes(st,end,[side*11.26,side*13.45],[9.51],surface,.8,1.12,cream)
  }
  // White hexastyle pediment and tall paired sash doors behind the columns.
  st.wall.panel(f,-.08,4.8,-3.94,9.86,7.25,0xd4cabc)
  block(st.shell,f,-5.54,5.4,-4.26,0,1.18,white)
  block(st.shell,f,-5.71,5.56,-4.22,.11,1.26,0x747071,1.13)
  for(const x of [-4.86,-3.1,-1.34,1.17,2.93,4.69])
    column(st,f,x,-.69,1.26,8.24,.34,ivory)
  cornice(st,f,-.08,.05,8.46,11.07,4.1)
  gable(st,f,-5.53,5.37,-12.39,.06,8.77,3.31,roof,white,ivory)
  roundel(st,f,-.08,10.17,.069,.674,cream,0x293843,1.05)
  for(const x of [-1.32,1.15]){
    windowBay(st,f,x,2.88,-3.95,1.51,2.61,1,cream)
    windowBay(st,f,x,6.42,-3.95,1.32,2.24,4,cream)
    roundel(st,f,x,7.52,-3.92,.68,ivory,0x314151,.68)
  }
  st.stone.box(f,-.08,5.2,-3.42,4.93,.14,1.1,zinc)
  rail(st,f,-.08,5.28,-2.95,4.8,.73,black)
  letters(st,f,h.letters,4.58,-3.9,.499,0x692534,-.73)
  for(const [x,width] of [[-3.98,1.24],[-2.22,1.24],[-.08,2.01],[2.05,1.24],[3.81,1.24]]){
    rail(st,f,x,1.26,-.54,width,.93,black)
    for(const s of [-1,1])beam(st,f,x-.37,1.735+s*.345,x+.37,1.735-s*.345,-.49,.049,.054,black)
  }
  const l=left(f)
  block(st.shell,f,-7.71,-5.36,-4.56,-.81,1.2,0xb2a899)
  steps(st,l,-2.69,7.7,2.83,1.2,2.17,7)
  for(const z of [-4,-1.36]) {
    rail(st,f,-6.45,1.2,z,2.36,.91,black)
    beam(st,f,-7.62,2.12,-9.94,.85,z,.06,.06,black)
    for(let j=0;j<=10;j++)st.stone.box(f,-7.62-j*.23,1.62-j*.124,z,.036,.94,.046,black)
  }
  walkway(st,l,-2.69,9.78,16.21,2.8)
  st.shadow(f,0,.01,14,4.47)
  hedge(st,f,-4.65,4.63,1.34,.49)
  for(const x of [-8.03,-6.26])bush(st,f,x,.25,.55,1.7)
}
