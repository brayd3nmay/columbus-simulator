import type { Bay } from '../../stadium/geometry'
import type { Chapter } from '../chapters'
import { beam, bush, door, post, rail, steps, walkway } from '../details'
import { letters } from '../letters'
import type { Street } from '../materials'
import { block, cream, flue, gable, hip, left, panes, rear, right, zinc } from './features'

// Reflections in undivided commercial glazing. Sash windows would give these
// houses the same white Georgian muntins as the more traditional brick houses.
function ribbon(st:Street,f:Bay,x:number,y:number,z:number,w:number,h:number,n:number,
                metal:number,sash=false) {
  st.shell.panel(f,x,y,z+.022,w+.09,h+.11,0x322825)
  st.stone.panel(f,x,y,z+.038,w+.048,h+.06,metal)
  const bay=w/n
  for(let i=0;i<n;i++) {
    const cx=x-w*.5+(i+.5)*bay
    // Re-use the glass portions of the sash atlas and its matching night
    // mask, skipping the three horizontal muntins and the border.
    const index=Math.abs(Math.floor(x*2+y*3+i*.77))%8
    const u=(index%4)*.25, v=1-(index>>2)*.5
    for(let j=0;j<4;j++){
      const x0=cx-bay/2+.032, x1=cx+bay/2-.032
      const y0=y+(h-.083)*(.25*j-.5), y1=y0+(h-.083)*.25
      const top=v-(10+(3-j)*61)/512
      st.sash.quad(f(x0,y0,z+.053),f(x1,y0,z+.053),f(x1,y1,z+.053),f(x0,y1,z+.053),
        0xe5e1da,[u+11/512,top-50/512,u+40/512,top])
    }
    if(sash)st.stone.panel(f,cx,y,z+.082,bay,.046,metal)
  }
  st.stone.box(f,x,y-h*.5-.025,z+.063,w+.09,.068,.127,metal)
}

// Alpha Epsilon Phi, 200 E 17th. Franklin CO 010-005450. The broad elevation
// overlooks the diagonal walk while the narrow name panel faces Indianola.
// https://cmkelham.wordpress.com/2010/09/16/alpha-epsilon-phi-untitled-photo-200/
export function alphaEpsilonPhi(st:Street,f:Bay,h:Chapter) {
  const rock=0xaa957f, bronze=0x614830, sand=0xcab18d, warm=0xb29978
  const taupe=0xa19d8b, shade=0x898271, rust=0xa0533a
  block(st.shell,f,-11.67,11.67,-16.45,-1.39,10.81,taupe)
  block(st.shell,f,-12.53,12.37,-16.99,.12,10.99,sand,10.71)
  block(st.shell,f,-12.58,12.42,-17.04,.18,11.17,rust,10.98)
  block(st.shell,f,-12.62,12.44,-17.08,.21,11.27,zinc,11.16)
  block(st.shell,f,-12.47,12.24,-16.94,.12,11.31,0x686763,11.26)
  // The original flat roof has a compact service box and two vents.
  st.shell.box(f,4.11,11.56,-4.19,2.27,.49,1.34,0x8b8c88)
  for(const x of [3.5,4.75]){
    post(st,f,x,-4.19,11.8,11.89,.45,0x494b4a,.44,8)
    st.shell.box(f,x,11.88,-4.19,.67,.025,.61,0x2e3031)
  }
  for(const x of [8.63,10.43])post(st,f,x,-5.71,11.31,11.58,.23,zinc,.27,8)
  for(const x of [-11.48,-3.83,3.83,11.48]){
    block(st.rock,f,x-.32,x+.32,-1.53,-.53,10.72,rock)
    // Laced projecting headers give the stacked stone piers their serrated edge.
    for(let i=0;i<37;i++){
      const shift=(i%3-1)*.063
      st.stone.panel(f,x+shift,1.39+i*.25,-.50,.677,.117,i%2?0xc1ab8e:0x8c755e)
    }
  }
  for(const x of [-7.64,0,7.64]) {
    st.shell.panel(f,x,8.4,-1.374,7.08,4.5,shade)
    for(const y of [4.04,7.19]){
      st.stone.box(f,x,y,-1.03,7.27,.25,.87,sand)
      st.stone.panel(f,x,y-.157,-.89,7.05,.083,bronze)
    }
    if(x!==0)ribbon(st,f,x,2.62,-1.39,6.87,2.38,7,bronze)
    for(const dx of [-1.78,1.78])for(const y of [6.24,9.42]){
      ribbon(st,f,x+dx,y,-1.35,2.13,.94,3,bronze)
      st.stone.box(f,x+dx,y-.24,-1.2,.63,.43,.39,0xc2b8aa)
      for(const dy of [-.128,-.04,.048,.136])st.stone.panel(f,x+dx,y-.24+dy,-.995,.52,.029,0x514b44)
    }
    for(let i=0;i<28;i++)for(const y of [4.96,7.98])
      st.stone.panel(f,x-3.36+i*.248,y,-1.35,.018,1.37,0x88785d)
  }
  const l=left(f)
  for(const [frame,start,end,depth] of [[l,-16.46,-1.27,11.67],[right(f),1.27,16.46,11.67]] as const){
    const mid=(start+end)/2
    for(const x of [start+2.82,end-2.82])
      block(st.rock,frame,x-2.93,x+2.93,depth-.01,depth+.13,10.68,rock)
    block(st.shell,frame,mid-1.99,mid+1.99,depth-.02,depth+.15,10.69,warm)
    for(const y of [2.94,6.08,9.25])ribbon(st,frame,mid,y,depth+.15,1.93,1.17,2,bronze)
    st.stone.box(frame,mid,7.69,depth+.22,1.83,.81,.26,0xb39a79)
    letters(st,frame,h.letters,7.67,depth+.39,.465,cream,mid)
  }
  block(st.rock,l,-14.2,-2.33,11.65,17.93,1.64,rock)
  block(st.shell,l,-14.42,-2.17,11.63,18.06,1.81,sand,1.62)
  for(const x of [-12.96,-11.61,-10.26,-8.91,-7.56,-6.21,-4.86,-3.51])
    st.stone.panel(l,x,.43,17.96,.92,.39,0x413b32)
  for(const y of [.06,.79,1.32]) st.stone.box(l,-8.25,y,17.96,11.92,.06,.13,warm)
  rail(st,l,-3.44,1.8,17.86,2.63,.84,zinc)
  rail(st,f,-16.43,1.8,-2.26,2.82,.84,zinc)
  for(const z of [-4.51,-7.02,-9.53,-12.04])
    bush(st,f,-18.84,z,.69,.94,z<-8?0x425c35:0x5a6432)
  post(st,f,-15,-11,1.81,2.21,.27,zinc)
  st.stone.box(f,-15,2.22,-11,.58,.04,.57,zinc)
  panes(st,rear(f),[-9.39,-5.28,-1.32,2.75,6.8,9.87],[2.46,5.69,8.83],16.45,1.49,1.14,bronze,0xb9b1a8)

  block(st.rock,f,-11.99,11.99,-1.57,.54,1.22,rock)
  block(st.shell,f,-12.03,12.03,-1.43,.61,1.32,sand,1.2)
  door(st,f,0,1.32,-1.39,1.03,2.17,0x99522c,bronze)
  for(const s of [-1,1])ribbon(st,f,s*2.04,2.47,-1.39,2.66,2.11,4,bronze)
  st.shell.box(f,0,3.96,-.23,7.98,.25,2.55,rust)
  st.stone.box(f,0,3.81,-.24,7.95,.06,2.53,sand)
  st.inscription(f,h,0,3.95,1.06,2.57,.211,'script',0xfef1cc)
  letters(st,f,h.letters,6.26,-1.33,.375,cream)
  steps(st,f,-.11,.6,4.16,1.32,2.62,8)
  st.shadow(f,0,.47,29.56,4.13)
  walkway(st,f,-.11,3.22,4.21,3.8)
  for(const x of [-1.86,-.11,1.64]){
    for(const z of [.53,1.83,3.12])
      st.stone.box(f,x,1.75-(z-.53)*.48,z,.054,.94,.054,zinc)
    beam(st,right(f),-.53,2.22,-3.17,.94,x,.059,.057,zinc)
  }
  for(const s of [-1,1])for(const x of [3.43,5.2,7.12,9.02,10.86]){
    bush(st,f,x*s,1.17,.47,.73)
    if (x===3.43 || x===9.02)bush(st,f,x*s,1.17,.91,x===3.43?2.25:1.47,0x654437)
  }
}

// Alpha Gamma Sigma, 1918 Indianola. See the first-party house photo at
// https://ags-osu.org/ and assessor parcel 010-006329 for the current deck.
export function alphaGammaSigma(st:Street,f:Bay,h:Chapter) {
  const brick=0x8d4939,metal=0x332e2c, shake=0xbaaa96, deck=0x704e38
  block(st.wall,f,-4.93,4.97,-23.61,-.22,10.01,brick)
  block(st.wall,f,-4.93,4.97,-23.61,-7.11,10.41,brick,10)
  block(st.wall,f,-6.43,-4.86,-23.63,-7.11,10.36,brick)
  block(st.slate,f,-4.94,4.99,-.24,.06,10.01,shake,4.05)
  block(st.shell,f,-5.08,5.03,-23.75,-6.97,10.68,0x514c4e,10.38)
  block(st.shell,f,-6.46,-4.89,-23.72,-7.08,10.53,zinc,10.29)
  st.slate.quad(f(-5.13,10.08,.14),f(5.12,10.08,.14),
                f(5.12,11.54,-7.3),f(-5.13,11.54,-7.3),0x62564f)
  st.shell.box(f,0,10.04,.08,10.3,.18,.14,metal)
  st.shell.box(f,0,10.95,-7.2,10.18,1.19,.18,0x988678)
  for(const x of [-4.97,4.98]) {
    const ridge=f(x,11.52,-7.2)
    st.shell.quad(f(x,10.01,.04),f(x,10.01,-7.2),ridge,ridge,0x837568)
  }
  for(const x of [-1.63,0,1.63])for(const y of [5.84,8.56])
    ribbon(st,f,x,y,.06,.72,1.83,1,metal,true)
  for(let i=0;i<3;i++)letters(st,f,h.letters[i],8.21-i*1.23,.097,.936,0x27242b,-3.63)
  for(const x of [-4.82,-2.43,0,2.44,4.85])st.wall.box(f,x,2.27,-.12,.26,3.53,.34,brick)
  for(const x of [-3.62,-1.2,1.22,3.64]){
    ribbon(st,f,x,2.37,-.22,2.16,2.58,2,metal)
    st.glow.box(f,x,3.86,-.061,.12,.082,.14)
  }
  block(st.wall,f,-6.52,-4.88,-7.17,-.45,3.56,brick)
  st.slate.quad(f(-6.66,3.53,-.25),f(-4.81,4.44,-.25),f(-4.81,4.44,-7.14),f(-6.66,3.53,-7.14),0x67584d)
  st.shell.quad(f(-6.52,3.55,-.45),f(-4.88,3.55,-.45),f(-4.88,4.39,-.45),f(-4.88,4.39,-.45),0x827364)
  beam(st,f,-6.69,3.53,-4.81,4.44,-.26,.13,.13,metal)
  st.stone.box(f,-6.64,3.49,-3.69,.095,.14,6.86,metal)
  door(st,f,-5.68,.93,-.45,1.1,2.27,metal,0x674a3a)
  block(st.shell,f,-6.25,4.9,-.49,2.92,.96,deck,.67)
  for(const x of [-5.94,-3.51,-1.07,1.36,4.57])st.stone.box(f,x,.35,2.59,.15,.7,.15,deck)
  rail(st,f,-1.54,.96,2.77,8.96,.88,metal)
  for(const s of [-1,1])rail(st,s===1?right(f):left(f),-s*1.29,.96,s===1?4.8:6.11,2.87,.88,metal)
  steps(st,f,3.91,2.89,1.72,.96,1.68,6,deck)
  st.shadow(f,-.76,2.61,14.13,4.71)
  for(const x of [3.1,4.7]){
    beam(st,right(f),-2.8,1.87,-4.53,.9,x,.064,.069,metal)
    for(let i=0;i<9;i++) st.stone.box(f,x,1.4-i*.119,2.8+i*.216,.032,.94,.032,metal)
  }
  walkway(st,f,3.91,4.57,21.76,1.59)
  for(const x of [-5.17,-3.95,-2.68,-1.6,-.39,.82,1.96])
    bush(st,f,x,3.26,.82,x<-2?1.44:1.94,x<-2?0x395523:0x284023)
  // Paved terrace to the north side of the lawn.
  block(st.shell,f,-10.86,-4.88,3.04,10.69,.11,0xb1a99c)
  st.wall.box(f,-7.84,.31,10.73,6.07,.57,.21,brick)
  st.wall.box(f,-4.91,.31,7.52,.21,.57,6.43,brick)
  st.stone.box(f,-7.84,.63,10.73,6.18,.086,.28,cream)
  st.stone.box(f,-4.91,.63,7.52,.28,.086,6.51,cream)
  for(const z of [2.55,9.54,12.76,16.84,19.75])for(const y of [2.38,5.86,8.54]){
    ribbon(st,right(f),z,y,4.97,.79,1.79,1,metal,true)
    ribbon(st,left(f),-z,y,z<7?4.93:6.43,.84,1.73,1,metal,true)
  }
  for(const side of [-1,1])for(const z of [-8.04,-21.26])
    st.wall.box(f,side<0?-6.41:4.99,5.54,z,.32,11.08,1.28,brick)
  panes(st,rear(f),[-3.81,-1.16,1.85,4.43],[2.48,5.79,8.63],23.63,.94,1.68,metal,0x847b71)
}

// Chi Omega, 1770 Indianola. Assessor 010-047083 and
// https://cmkelham.wordpress.com/2010/09/15/chi-omega-untitled-photos-1770/
export function chiOmega(st:Street,f:Bay,h:Chapter) {
  const brick=0xa95440, oak=0x76543a, trim=0x837264, stucco=0xc0aea0,roof=0x685648
  const r=right(f),l=left(f)
  block(st.wall,f,-17.26,5.51,-12.45,-1.12,6.8,brick)
  block(st.wall,f,5.12,17.28,-22.14,.01,7.12,brick)
  gable(st,r,1.12,12.46,-17.26,6.13,6.78,1.88,roof,stucco,trim,st.shell)
  gable(st,f,5.1,17.28,-22.17,.02,7.12,2.89,roof,brick,trim)
  flue(st.wall,f,12.62,-22.21,10.98,1.47,.47,brick)
  block(st.shell,f,-17.18,5.02,-1.17,-1.02,6.78,stucco,4.8)
  st.shell.box(f,-6,6.77,-.94,22.41,.23,.39,trim)
  for(const x of [-14.95,-12.83,-10.71,-8.59,-6.47,-4.35,-2.23,-.11])
    ribbon(st,f,x,5.82,-1.02,1.5,1.43,2,trim)
  // Projecting bay on the lower left, and the larger second-storey oriel.
  block(st.shell,f,-11.69,-8.08,-1.31,-.27,3.85,trim,1.69)
  ribbon(st,f,-9.86,2.78,-.27,3.41,1.9,4,trim)
  hip(st,f,-11.71,-8.05,-1.35,-.26,3.87,.31,roof,trim)
  block(st.shell,f,9.42,13.32,-.14,.89,6.15,trim,2.87)
  st.stone.box(f,11.37,2.96,.45,4.06,.22,1.19,oak)
  for(const x of [10.14,11.38,12.61]) {
    ribbon(st,f,x,5.15,.89,1.03,1.76,1,trim)
    st.stone.panel(f,x,3.66,.91,.92,.89,0x978371)
  }
  st.shell.box(f,11.37,6.24,.42,4.26,.33,1.34,trim)
  for(const x of [7.1,15.39]){
    for(const y of [2.36,5.22])ribbon(st,f,x,y,.01,1.31,1.82,2,trim)
    st.stone.panel(f,x,3.79,.05,1.3,.95,trim)
  }
  for(const x of [9.64,11.27,12.91])ribbon(st,f,x,8,.023,x===11.27?1.4:.77,1.08,x===11.27?2:1,trim)
  for(const z of [2.3,5.56,9.41,13.76,17.12,20.81])
    for(const y of [2.48,5.41])ribbon(st,r,z,y,17.28,1.53,1.51,2,trim)
  for(const z of [-10.92,-7.76,-4.66])ribbon(st,l,z,3.42,17.26,1.47,1.84,2,trim)
  letters(st,l,h.letters,7.5,17.29,.66,0x442f27,-6.1)
  panes(st,rear(f),[0,3.23,6.47,9.77,13.09,16.05],[2.41,5.21],12.45,1.47,1.53,trim,0xa4a197)
  panes(st,rear(f),[-15.35,-11.29,-8.13],[5.51],22.14,1.19,1.41,trim,0x97816d)
  for(const z of [-14.43,-17.56,-20.72])for(const y of [2.3,5.21])
    ribbon(st,l,z,y,-5.12,1.54,1.39,2,trim)
  door(st,rear(f),-15.26,.12,22.14,1,2.32,0x624a40,oak)
  st.stone.box(f,15.26,2.73,-22.58,1.98,.33,.98,trim)
  const back=rear(f)
  // Steel stair on the exposed rear gable, visible from the parking lot.
  block(st.stone,back,-12.61,-10.1,22.14,23.3,6.58,zinc,6.46)
  block(st.stone,back,-7.89,-6.06,22.15,24.46,3.39,zinc,3.28)
  rail(st,back,-11.71,6.58,23.26,1.75,.93,zinc)
  rail(st,back,-6.37,3.39,24.41,.61,.93,zinc)
  door(st,back,-11.68,6.58,22.14,.91,1.9,0x635544,trim)
  for(const s of [0,1]){
    const z=22.8+s*1.06, base=s===0?6.54:.05
    for(let j=0;j<15;j++) {
      const x=-10.93+j*.23, y=base+(3.38-base)*j/15
      st.stone.box(back,x,y,z,.24,.075,1.06,zinc)
      st.stone.panel(back,x,y+.43,z+.48,.036,.91,zinc)
    }
    beam(st,back,-10.97,base+.87,-7.43,4.25,z+.49,.065,.069,zinc)
    beam(st,back,-10.97,base-.03,-7.43,3.34,z+.49,.19,.078,zinc)
  }
  for(const x of [-7.66,-6.21])st.stone.box(back,x,1.66,24.21,.119,3.32,.118,zinc)

  // Set-back double oak doors under the stucco bridge and wall lantern.
  block(st.shell,f,.37,5.1,-1.22,-.48,6.79,stucco,3.89)
  st.stone.box(f,2.74,3.95,-.69,4.77,.24,.76,trim)
  ribbon(st,f,2.77,5.76,-.47,1.32,1.68,2,trim)
  door(st,f,2.75,1.27,-1.12,1.64,2.37,0x954727,oak)
  for(const x of [1.35,4.17])ribbon(st,f,x,2.5,-1.12,.62,2.03,1,oak)
  st.stone.box(f,2.73,4.67,-.24,.06,.46,.66,0x382d24)
  st.glow.box(f,2.73,4.38,-.04,.19,.27,.18)
  st.inscription(f,h,2.73,4.08,-.3,1.68,.2,'engraved',cream)
  letters(st,f,h.letters,3.61,-1.095,1.09,0x3c2c26,-2.38)
  block(st.rock,f,-3.7,5.1,-1.22,3.15,1.24,0x96826d)
  block(st.shell,f,-3.78,5.13,-1.18,3.18,1.3,0xc0b29f,1.24)
  for(const x of [-3.48,2.28]){
    const w=x<0?.54:5.18
    st.wall.box(f,x,1.58,2.99,w,.65,.36,brick)
    st.stone.box(f,x,1.94,2.99,w+.09,.1,.43,0xc9bca7)
  }
  steps(st,f,-1.79,3.17,2.89,1.3,2.33,7)
  walkway(st,f,-1.79,5.48,6.37,2.37)
  for(const x of [-15.38,-14.08,-12.89,-11.47,-9.99,-8.52,-7.22,-5.89,-4.53])
    bush(st,f,x,.29,.98,1.55+(x<-7?.21:0),0x354a27)
  for(const x of [-2.57,-1.74,-.89,-.04]) {
    post(st,f,x,-.12,1.29,1.63,.16,0x3d4927,.29,7)
    post(st,f,x,-.12,1.63,1.81,.29,0xe6af32,.05,7)
  }
  for(const x of [.32,1.24,2.16,3.08,4,4.92,5.84]){
    bush(st,f,x,3.89,.68,1.19,0x456535)
    for(const side of [-1,1]){
      post(st,f,x+side*.16,3.98,1.06,1.25,.147,0xc54459,0,6)
    }
  }
  st.shadow(f,11.72,.15,15.66,3.07)
  // The stylized carved owl at the right-hand end of the terrace.
  post(st,f,4.36,2.57,1.32,2.23,.29,0xb18554,.41)
  post(st,f,4.36,2.57,2.23,2.72,.41,0xc5996a,.26)
  for(const x of [4.19,4.53]){
    st.stone.box(f,x,2.49,2.86,.196,.175,.089,0x453225)
    st.stone.box(f,x,2.49,2.91,.08,.081,.021,0xe0a653)
  }
}
