import type { Bay } from '../../stadium/geometry'
import type { Chapter } from '../chapters'
import { beam, bush, door, post, rail, steps, walkway, windowBay } from '../details'
import { letters } from '../letters'
import type { Street } from '../materials'
import {
  bed, block, chimney, column, cornice, dormer, gable, glazing, hedge, hip, iron,
  ivory, lamp, numberPlate, ornamental, path, rear, returns, side, sides, stone, undercut
} from './exterior'

// 212 E 15th. A double-gabled frame house on a fieldstone terrace. The walk
// enters on the east side and the iron stairs descend sideways, not forward.
export function deltaZeta(st:Street,f:Bay,h:Chapter) {
  const siding=0xe6d9c3, roof=0x655a55, face=-2.82, ridge=7.31, middle=-2.13
  block(st.shell,f,-8.91,4.78,face,-13.55,ridge,siding)
  block(st.shell,f,4.78,8.98,face,-13.56,5.37,siding)
  block(st.shell,f,-8.88,6.24,-13.54,-23.76,8.46,siding)
  block(st.wall,f,-8.83,3,-23.75,-30.32,8.4,0xb59c88)
  returns(st,f,-8.91,face,-13.55,3,[3.02,6.28])
  returns(st,f,-8.88,-13.6,-30.25,5,[2.03,5.57])
  returns(st,f,8.98,face,-13.56,3,[3.13])
  returns(st,f,6.24,-13.55,-23.76,3,[2.03,5.57])
  st.shell.box(f,-2.96,8.5,-22,11.92,.14,16.85,0x565152)
  st.shell.box(f,4.71,8.56,-18.7,3.34,.19,10.59,0x565152)
  for(const [x,z] of [[-3,-24],[-6.92,-18.83],[1.92,-27.23]]) {
    st.shell.box(f,x,8.79,z,1.66,.62,1.26,0xaaa69b)
    st.stone.box(f,x,9.14,z,1.79,.08,1.4,0x716960)
  }
  rear(st,f,-2.92,-30.32,11.75,4,[2.20,5.57])
  undercut(st,f,-.05,4.98,face+.024,17.82,3.82)
  st.shadow(f,0,-1.46,20.43,5.42,1.69)
  gable(st,side(f,1),8.18,4.78,10.74,13.82,ridge,3.04,st.shell,siding,roof)
  chimney(st,f,-8.66,-4.48,6.98,10.39,.82,0x7a5141)
  for(const x of [-6.47,2.24]) {
    // White timber edging and paired projecting cross gables.
    st.shell.box(f,x,6.305,-2.64,4.38,2.01,.38,siding)
    gable(st,f,x,-2.43,4.43,4.83,ridge,2.25,st.shell,0xe0d2ba,roof,ivory,.20)
    for(const s of sides){
      st.stone.box(f,x+s*2.05,6.51,-2.34,.18,2.01,.22,ivory)
      st.stone.box(f,x+s*.61,8.00,-2.37,.108,1.44,.125,ivory)
      beam(st,f,x+s*2.02,6.86,x+s*2.36,7.32,-2.32,.108,.18,ivory)
    }
    st.stone.box(f,x,7.52,-2.32,4.05,.17,.18,ivory)
    glazing(st,f,x,6.40,-2.39,2.01,1.62,3)
    st.stone.box(f,x,7.24,-2.31,2.85,.13,.18,ivory)
    for(const s of sides)st.stone.box(f,x+s*1.29,6.39,-2.34,.37,1.62,.13,0xc9bda8)
  }
  glazing(st,f,middle,6.37,face,1.53,1.29,2)
  dormer(st,f,middle,-3.86,8.01,1.43,1.22,2.92,'shed',roof)
  for(let i=0;i<33;i++)
    st.stone.panel(f,middle,1.71+i*.16,face+.009,13.51,.016,0xcfbfa9)
  for(const x of [-6.47,2.24,6.75]) {
    glazing(st,f,x,3.11,face+.03,2.31,2.41,3)
    glazing(st,f,x,4.52,face+.03,2.31,.37,3,ivory,0xc6b697)
    for(const s of sides)st.stone.box(f,x+s*1.58,3.23,face+.067,.75,2.89,.13,ivory)
  }
  // Full-width shallow roof over the colonnade.
  st.shell.box(f,0,5.16,-1.48,18.22,.37,3.44,ivory)
  st.slate.box(f,6.86,5.43,-7.03,4.48,.11,13.28,roof)
  cornice(st,f,0,5.36,.25,18.37)
  st.stone.box(f,0,5.42,.25,18.59,.12,.36,0xcdbda4)
  for(const x of [-8.64,-4.31,.02,4.28,8.60])column(st,f,x,-.07,1.62,4.98,.17)
  block(st.rock,f,-8.96,8.98,.23,face,1.59,0xba9680)
  st.stone.box(f,0,1.61,-1.23,18.22,.14,3.12,stone)
  door(st,f,middle,1.66,face+.02,1.01,2.25,0x2f2830)
  st.inscription(f,h,middle,4.18,face+.17,1.58,.36,'script',0x373125)
  for(const s of sides)lamp(st,f,middle+s*1.44,3.54,face+.13)
  // A Greek letter on each of the two short railing panels.
  st.stone.box(f,middle,1.60,1.05,3.02,.17,1.71,stone)
  st.rock.box(f,middle,.81,1.12,2.93,1.58,1.46,0xba967b)
  for(const s of sides) {
    const x=middle+s*1.06
    for(const k of sides){
      st.stone.box(f,x,2.16+k*.47,1.84,.82,.057,.057,iron)
      st.stone.box(f,x+k*.39,2.16,1.84,.052,.94,.052,iron)
    }
    letters(st,f,s===-1?'Δ':'Ζ',2.14,1.89,.59,iron,x)
    const frame=side(f,s)
    steps(st,frame,-s*1.04,s*middle+1.51,1.61,1.68,3.03,10,stone)
    for(const z of [.24,1.88]){
      beam(st,f,middle+s*1.46,2.64,middle+s*4.58,.95,z,.065,.06,iron)
      for(let i=0;i<14;i++)
        st.stone.panel(f,middle+s*(1.51+i*.23),2.15-i*.126,z,.032,1.02,iron)
    }
  }
  rail(st,f,-7.73,1.69,.21,2.15,.93)
  rail(st,f,5.52,1.69,.21,6.23,.93)
  block(st.rock,f,-9.02,5.66,3.64,3.18,.78,0x9b7e67)
  st.stone.box(f,-1.68,.784,3.42,14.93,.098,.55,0xcaab8b)
  walkway(st,f,6.91,.24,15.35,1.65)
  door(st,f,6.98,.04,.255,.88,1.41,0xc6b59e)
  numberPlate(st,f,'212',middle,4.67,face+.119,.14,false,0x7d5e44)
  for(const x of [-6.52,-2.14,2.22,6.57]) {
    st.stone.box(f,x,4.961,-1.35,.225,.035,.225,0x9e8b73)
    st.glow.box(f,x,4.931,-1.35,.148,.031,.148)
  }
  for(const x of [-8,-6.42,3.91])bush(st,f,x,2.36,1.06,1.43)
  hedge(st,f,.12,4.45,9.34,.58,9)
  hedge(st,f,-6.73,4.52,3.17,.84,3)
  bed(st,f,-.37,5.24,10.31,24,0xc3896b)
  for(let i=0;i<8;i++)bush(st,f,-5.8+i*1.38,5.97+.57*Math.sin(i),.47,.62,0x455928)
}

function pediment(st:Street,f:Bay,y:number,z:number,w:number,rise:number,c:number) {
  const point=(i:number)=>f(w*(i/12-.5),y+rise*(1-((i-6)/6)**2),z)
  for(let i=0;i<12;i++){
    const a=point(i), b=point(i+1)
    st.stone.quad(a,b,f(0,y,z),a,c)
    beam(st,f,w*(i/12-.5),a[1],w*((i+1)/12-.5),b[1],z+.06,.116,.172,ivory)
  }
}

// 229 E 15th. Red Georgian brick with a white belt course, inset shutters,
// a segmental pediment, four curved dormers and the long stone balustrade.
export function triDelta(st:Street,f:Bay,h:Chapter) {
  const slate=0x716860, shutters=0x272832, ashlar=0xd9c9b0, eave=8.24
  block(st.wall,f,-12.05,12.06,0,-21.01,eave,h.wall)
  block(st.wall,f,-5.45,12.06,-21.01,-23.16,eave,h.wall)
  returns(st,f,-12.05,0,-20.96,6,[2.38,6.29])
  returns(st,f,12.06,0,-23.15,7,[2.38,6.29])
  rear(st,f,3.27,-23.16,17.37,5,[2.42,6.01])
  rear(st,f,-8.72,-21.01,6.55,2,[2.42,6.01])
  undercut(st,f,0,7.82,.019,24.04,1.34)
  undercut(st,f,0,4.85,.018,24.02,.31)
  // The roof becomes a flat service deck behind the front slope.
  hip(st,f,-12.28,12.29,.26,-21.14,eave,2.73,3.42,3.56,slate)
  st.slate.box(f,3.22,eave+.12,-22.11,17.57,.25,2.44,slate)
  for(const x of [-8.85,-4.65,4.76,8.71])st.shell.box(f,x,11.24,-11.61,.71,.53,.92,0xada9a2)
  for(const sign of sides) {
    chimney(st,f,sign*10.96,-4.27,8.14,11.34,.79,0x944e37)
    const frame=side(f,sign)
    st.shell.box(frame,10.5*sign,4.92,12.08,21.06,.128,.16,ashlar)
    cornice(st,frame,10.5*sign,eave,12.02,21.23,ashlar)
  }
  for(const x of [-5.59,-1.92,1.92,5.59])
    dormer(st,f,x,-.36,8.58,1.36,1.76,3.36,'round',slate,1,0xd4cdbb)
  cornice(st,f,0,eave,.015,24.35,ashlar)
  st.shell.box(f,0,4.92,.052,24.18,.128,.16,ashlar)
  st.shell.box(f,0,7.79,.08,24.24,.22,.32,ashlar)
  for(let i=0;i<55;i++)st.stone.panel(f,(i-27)*.439,7.86,.304,.141,.14,0xb4a18a)
  for(let i=-3;i<=3;i++) {
    const x=i*3.61
    windowBay(st,f,x,5.99,.01,1.21,1.74,i+2,ivory,shutters)
    if(i===0)continue
    windowBay(st,f,x,2.51,.01,1.21,2.36,i+5,ivory,shutters)
    const p=x-.112,q=x+.112
    st.stone.quad(f(p,3.81,.12),f(q,3.81,.12),f(q+.06,4.23,.12),f(p-.06,4.23,.12),ashlar)
  }
  st.stone.box(f,0,2.69,.12,2.04,3.59,.32,ashlar)
  door(st,f,0,.91,.28,1.11,2.43,0x221d21,ivory)
  glazing(st,f,0,3.67,.295,1.23,.47,4,ashlar,0x918984)
  for(const s of sides)st.stone.box(f,s*.93,2.54,.32,.31,3.12,.28,ashlar)
  cornice(st,f,0,4.18,.37,2.42,ashlar)
  pediment(st,f,4.18,.44,2.69,.49,ashlar)
  lamp(st,f,1.61,3.72,.03)
  numberPlate(st,f,'229',0,4.05,.588,.16,false,0x736245)
  letters(st,f,h.letters,4.38,.14,.342,0xb99251,3.65)
  block(st.wall,f,-11.93,11.92,2.82,0,.83,0x7c4031)
  st.shell.box(f,0,.848,1.44,24.01,.122,2.98,ashlar)
  for(const s of sides){
    const cx=s*6.93
    st.stone.box(f,cx,1.81,2.67,10.03,.152,.38,ashlar)
    st.stone.box(f,cx,1.03,2.67,10.03,.128,.35,ashlar)
    for(const x of [2.01,6.88,11.78]){
      st.stone.box(f,s*x,1.35,2.67,.41,1.01,.44,ashlar)
      st.stone.box(f,s*x,1.856,2.67,.49,.117,.50,ivory)
    }
    for(let i=0;i<20;i++) {
      const x=s*(2.51+.438*i+(i>=10?.49:0))
      // Square tapered balusters inset below the cap.
      post(st,f,x,2.67,1.07,1.32,.132,ashlar,.087,4)
      post(st,f,x,2.67,1.32,1.739,.132,ashlar,.093,4)
    }
    hedge(st,f,s*6.69,3.98,8.08,.79,8)
    hedge(st,f,s*3.01,8.14,1.87,.72,2)
    for(let i=0;i<4;i++)bush(st,f,s*(3.22+i*1.62),5.6,.69,.92,i===1?0x713c37:0x5c6d32)
  }
  for(const s of sides)bed(st,f,s*6.26,4.91,6.95,17,0xd4ab89)
  path(st,f,0,2.91,4.02,.91,11.89)
  // Inset, diagonal paving in the center of the walk.
  for(let j=0;j<5;j++)for(const s of sides){
    const z=5.16+j*1.25
    st.stone.quad(f(0,.049,z),f(s*1.25,.049,z+.76),f(s*1.25,.049,z+.87),f(0,.049,z+.111),0xa1907c)
  }
}

// Wrought-iron maritime emblem on a stone plinth in the lawn of 131 E 15th.
function anchor(st:Street,f:Bay,x:number,z:number) {
  const metal=0x494436
  st.rock.box(f,x,.136,z,1.04,.27,.72,stone)
  const segment=(u:number,y:number,v:number,t:number,w=.073)=>beam(st,f,x+u,y,x+v,t,z,w,.098,metal)
  segment(-.29,.33,.34,1.75,.11)
  segment(-.21,1.56,.63,1.19)
  for(const s of sides) {
    segment(-.29,.35,-.29+s*.38,.47)
    segment(-.29+s*.38,.47,-.29+s*.56,.75)
  }
  for(let i=0;i<10;i++) {
    const a=i*Math.PI/5,b=a+Math.PI/5
    segment(.37+.133*Math.cos(a),1.84+.133*Math.sin(a),.37+.133*Math.cos(b),1.84+.133*Math.sin(b),.041)
  }
}

// 131 E 15th. White columns are recessed into the brick rather than projecting
// from it. The letters run down the left pier. A second wing spans a rear arcade.
export function deltaGamma(st:Street,f:Bay,h:Chapter) {
  const slate=0x80766e, navy=0x292434, eave=7.02
  block(st.wall,f,-10.63,10.49,-1.86,-11.91,eave,h.wall)
  block(st.wall,f,-10.63,-4.24,0,-1.86,eave,h.wall)
  block(st.wall,f,4.24,10.49,0,-1.86,eave,h.wall)
  block(st.wall,f,-8.81,-1.84,-11.91,-32.95,7.04,0xa05944)
  block(st.wall,f,10.31,12.22,-10.08,-17.83,7.04,h.wall)
  block(st.wall,f,8.45,10.44,-11.91,-17.83,7.04,h.wall)
  // Keep the mapped drive open below the upper stories.
  st.wall.box(f,4.28,6.52,-30.16,12.27,6.22,5.62,h.wall)
  st.shell.box(f,4.28,9.68,-30.16,12.49,.18,5.79,0x716c65)
  rear(st,f,4.28,-32.97,12.19,4,[5.07,8.04])
  rear(st,f,-5.32,-32.95,6.88,2,[2.14,5.45])
  const rearFace=side(side(f,1),1)
  for (const x of [-1.21,3.16,7.51,10.10]){
    st.wall.box(f,x,1.72,-32.45,.63,3.45,.92,h.wall)
    for(let i=-2;i<=2;i++){
      const dy=.11*i*i
      st.wall.panel(rearFace,-x+i*.66,3.42-dy/2,32.98,.67,.19+dy,h.wall)
    }
  }
  st.wall.box(f,3.12,6.47,-22.58,14.58,6.25,9.56,h.wall)
  for(const x of [-1.15,3.15,7.54]){
    block(st.wall,f,x-.34,x+.34,-17.83,-27.40,3.57,h.wall)
    for(let i=-3;i<=3;i++) {
      const a=x+i*.55
      st.wall.panel(f,a,3.38-i*i*.032,-17.77,.56,.32+.064*i*i,h.wall)
    }
    glazing(st,f,x,5.12,-17.767,1.01,1.44,1)
    glazing(st,f,x,8.06,-17.767,1.01,1.38,1)
  }
  returns(st,f,-10.63,0,-11.91,4,[2.13,5.65])
  returns(st,f,10.49,0,-10.01,3,[2.13,5.65])
  returns(st,f,-8.81,-11.91,-32.95,6,[2.13,5.65])
  returns(st,f,10.42,-18.04,-32.95,4,[5.33,8.14])
  hip(st,f,-8.96,-1.72,-11.69,-33.08,7.04,2.59,2.68,2.54,slate)
  hip(st,f,-3.91,10.56,-17.71,-27.45,9.6,1.25,3.99,3.96,slate)
  hip(st,f,-10.81,10.72,.32,-12.15,eave,3.07,2.43,2.34,slate)
  for (const x of [-7.05,-3.09,0,3.09,7.05])
    dormer(st,f,x,-.06,7.61,1.28,1.88,1.87,'round',slate)
  for(const s of sides)chimney(st,f,9.43*s,-2.98,7.01,10.91,.89,h.wall)
  cornice(st,f,0,eave,.05,21.4)
  st.shell.box(f,0,6.87,-.91,8.58,.29,2.44,ivory)
  for(const s of sides) {
    for (const x of [5.92,8.88])for(const y of [2.04,5.59])
      windowBay(st,f,s*x,y,.01,1.31,1.68,x*y+s,ivory,navy)
    for (const y of [2.04,5.59])windowBay(st,f,s*2.86,y,-1.846,1.15,1.66,Math.floor(y*4)+s,ivory,navy)
    st.stone.box(f,s*4.11,3.58,-.03,.49,6.33,.54,ivory)
    st.stone.box(f,s*4.11,.55,-.03,.61,.24,.66,ivory)
    st.stone.box(f,s*4.11,6.53,-.03,.64,.24,.66,ivory)
    column(st,f,s*1.81,-.05,.43,6.78,.213)
    st.rock.box(f,s*3.02,.26,1.21,2.91,.52,2.49,0xbba181)
    st.stone.box(f,s*3.02,.54,1.22,3.02,.115,2.49,stone)
  }
  windowBay(st,f,0,5.61,-1.848,1.23,1.56,2,ivory,navy)
  st.stone.box(f,0,2.12,-1.72,2.42,3.38,.31,ivory)
  door(st,f,0,.43,-1.53,1.25,2.46,0x221e27)
  glazing(st,f,0,3.15,-1.51,1.23,.34,4,ivory,0x73716f)
  cornice(st,f,0,3.77,-1.36,2.52)
  for(const s of sides) {
    // The two scrolls terminate beneath the upper shutters.
    for(let i=0;i<7;i++) {
      const a=i*.21,b=(i+1)*.21
      beam(st,f,s*(1.22-.94*Math.sin(a)),4.4-.66*Math.cos(a),
        s*(1.22-.94*Math.sin(b)),4.4-.66*Math.cos(b),-1.27,.14,.23,ivory)
    }
    st.stone.box(f,s*.31,4.24,-1.29,.26,.23,.32,stone)
  }
  lamp(st,f,0,3.58,-1.13)
  numberPlate(st,f,'131',-4.11,2.32,.265,.181,true,0x71543a)
  undercut(st,f,0,6.67,-1.829,8.31,4.13)
  undercut(st,f,0,6.68,.012,21.04,1.04)
  letters(st,f,h.letters[0],5.17,.256,.397,0x866942,-4.11)
  letters(st,f,h.letters[1],4.62,.256,.399,0x866942,-4.11)
  block(st.shell,f,-4.29,4.29,.47,-1.87,.43,stone)
  steps(st,f,.06,.47,2.91,.43,.98,3,stone)
  for(const s of sides){
    hedge(st,f,s*6.86,1.18,4.92,.73,5)
    bush(st,f,s*8.85,2.07,.77,1.13,0x56402e)
  }
  anchor(st,f,-6.32,6.71)
  st.shadow(f,-6.32,6.71,2.44,1.66)
  st.shadow(f,0,-.30,10,5.51,.46)
}

// 55 E 15th. The two gabled wings of the 1951 house frame a recessed center.
// The three-story, flat-roofed addition closes only one side of the courtyard.
export function kappaKappa(st:Street,f:Bay,h:Chapter) {
  const slate=0x645e5d, face=-.21, wall=h.wall
  block(st.wall,f,-11.12,11.76,face,-14.58,7.04,wall)
  block(st.wall,f,-11.25,-4.80,2.89,face,7.28,wall)
  block(st.wall,f,5.04,11.76,3.22,face,7.28,wall)
  block(st.wall,f,-11.01,-4.67,-14.58,-16.39,7.12,wall)
  block(st.wall,f,5.36,11.82,-14.58,-19.49,10.42,wall)
  block(st.wall,f,-10.96,11.88,-19.49,-30.50,10.44,wall)
  returns(st,f,-11.12,face,-14.58,4,[2.56,5.62])
  returns(st,f,11.76,face,-14.58,5,[2.38,5.62])
  for(const s of sides) {
    returns(st,f,s<0?-10.96:11.88,-19.6,-30.46,4,[2.34,5.57,8.58])
    const sf=side(f,s)
    const x=s<0?10.96:11.88
    st.shell.box(sf,s*25.01,7.01,x,11.08,.15,.18,stone)
    st.shell.box(sf,s*25.01,10.48,x,11.19,.21,.26,stone)
    st.stone.box(sf,s*21.5,5.19,x+.12,.12,10.34,.12,ivory)
  }
  st.shell.box(f,8.61,10.47,-17.11,6.59,.14,4.93,0xb4aea4)
  undercut(st,f,.11,6.86,face+.029,9.88,1.28)
  // Rear elevation photographed by the county. Two belts and a shelter.
  const back=side(side(f,1),1)
  st.shell.box(back,-.46,7.02,30.53,22.86,.17,.16,stone)
  st.shell.box(f,.46,10.46,-25,23.02,.17,11.25,0xa39f97)
  st.shell.box(f,.46,10.56,-25,22.46,.04,10.73,0xd5d0c6)
  for(const x of [-7.7,7.3])st.stone.box(back,x,5.18,30.59,.15,10.38,.16,ivory)
  for(const y of [5.44,8.50]){
    glazing(st,back,-5.72,y,30.52,3.54,1.51,4)
    for(const x of [-1.98,.87,3.76])glazing(st,back,x,y,30.52,1.68,.75,2)
  }
  glazing(st,back,-2.86,2.07,30.52,7.66,1.91,8)
  st.shell.box(back,-3.04,3.42,31.27,9.48,.26,1.68,ivory)
  // Three dormers in the transverse roof between two brick cross gables.
  hip(st,f,-11.36,11.92,.03,-14.79,7.05,3.35,3.53,4.31,slate)
  for(const x of [-3.12,.12,3.36])dormer(st,f,x,-.33,7.27,1.82,1.38,2.62,'gable',slate,2)
  cornice(st,f,.11,7.16,face,10.3)
  for(const s of sides){
    const x=s<0?-8.02:8.40, z=s<0?2.90:3.23, width=s<0?6.45:6.72
    gable(st,f,x,z,width,8.79,7.28,2.23,st.wall,wall,slate,ivory,.28)
    chimney(st,f,x+s*(width/2-.30),-2.47,6.96,10.94,.64,wall)
    for (const k of sides) {
      st.shell.box(f,x+k*(width/2-.32),7.03,z+.11,.98,.33,.43,ivory)
      st.stone.box(f,x+k*(width/2-.32),6.84,z+.08,.83,.12,.31,0xb1a28d)
      st.stone.box(f,x+k*(width/2-.071),3.39,z+.071,.079,6.72,.093,stone)
    }
    // Round attic vent with a cast-stone surround and paired swags.
    const y=7.84
    const ring=(i:number,r:number)=>f(x+r*Math.cos(i*Math.PI/9),y+r*Math.sin(i*Math.PI/9),z+.082)
    for(let i=0;i<18;i++){
      st.stone.quad(ring(i,.382),ring(i+1,.382),ring(i+1,.302),ring(i,.302),ivory)
      st.stone.quad(ring(i,.302),ring(i+1,.302),f(x,y,z+.07),ring(i,.302),0x40424a)
    }
    st.stone.panel(f,x,y,z+.10,.59,.041,ivory)
    st.stone.panel(f,x,y,z+.11,.041,.59,ivory)
    for(const sign of sides) {
      for(let i=0;i<5;i++){
        const a=i/5,b=(i+1)/5
        beam(st,f,x+sign*(.38+a*.74),y-.12-.21*Math.sin(a*Math.PI),
          x+sign*(.38+b*.74),y-.12-.21*Math.sin(b*Math.PI),z+.071,.069,.10,stone)
      }
      st.stone.box(f,x+sign*1.12,y-.27,z+.08,.077,.45,.096,stone)
    }
    windowBay(st,f,x,5.65,z,1.03,1.64,5+s)
    if(s===-1) {
      st.stone.box(f,x,2.25,z+.192,3.24,2.64,.51,ivory)
      // The wide center light has two extra vertical muntins.
      for(const sign of sides)glazing(st,f,x+1.14*sign,2.40,z+.453,.83,1.57,1)
      glazing(st,f,x,2.40,z+.458,1.39,1.57,1)
      for(const sign of sides)st.stone.panel(f,x+sign*.42,2.40,z+.524,.028,1.53,ivory)
      st.slate.quad(f(x-1.78,3.68,z+.63),f(x+1.78,3.68,z+.63),
        f(x+1.44,4.04,z+.018),f(x-1.44,4.04,z+.018),0x766c60)
      st.stone.box(f,x,3.61,z+.201,3.44,.16,.78,stone)
      for(const u of [-.96,0,.96])st.stone.box(f,x+u,1.31,z+.45,.82,.38,.06,0xe6ddc9)
    } else {
      windowBay(st,f,x,2.42,z,1.13,1.84,2)
      for(const k of sides){
        beam(st,f,x-k*.67,1.42,x+k*.67,2.23,z+.37,.044,.05,iron)
        st.stone.box(f,x+k*.64,1.82,z+.37,.054,.91,.061,iron)
        st.stone.box(f,x,1.82+k*.402,z+.37,1.39,.057,.065,iron)
      }
    }
    const u=.11+s*3.31
    for(const v of [2.45,5.59])windowBay(st,f,u,v,face,1.33,1.71,v+s)
    const lx=.14+1.37*s
    glazing(st,f,.14+.89*s,1.99,face+.26,.237,1.91,1,ivory,0x88868c)
    lamp(st,f,lx,2.86,face+.18)
    st.gold.box(f,lx,3.049,face+.45,.24,.068,.24)
    st.gold.box(f,lx,2.67,face+.45,.22,.049,.21)
    hedge(st,f,x,4.38,5.65,1.09,5)
    hedge(st,f,s*3.14,3.10,3.07,.81,3)
    st.shadow(f,x,3.15,7.7,4.81)
  }
  st.stone.box(f,.14,2.28,face+.095,2.27,2.95,.26,ivory)
  door(st,f,.14,.87,face+.239,1.12,2.28,0x282535)
  glazing(st,f,.14,3.38,face+.24,1.31,.27,4)
  st.stone.box(f,.14,3.84,face+.25,2.52,.42,.52,ivory)
  numberPlate(st,f,'55',.14,3.84,face+.54,.19,false,0x856643)
  st.stone.box(f,.14,5.75,face+.15,2.95,2.14,.43,ivory)
  glazing(st,f,.14,5.77,face+.39,2.45,1.74,3)
  block(st.shell,f,-1.38,1.68,1.58,face,.871,stone)
  // The second flight at the sidewalk has a central iron handrail.
  // Keep the small grade change in the walk independent of the city terrain.
  const raised:Bay=(u,y,d=0)=>f(u,y+.27,d)
  steps(st,raised,.14,1.57,2.88,.60,1.38,4,stone)
  st.stone.box(f,.14,.136,2.26,2.88,.272,1.38,stone)
  const walk:Bay=(u,y,d=0)=>f(u,y+.239+(d-2.9)*.007,d)
  walkway(st,walk,.14,2.90,16.53,2.52)
  for(const s of sides) {
    const x=.14+s*1.26
    st.stone.quad(f(x,0,2.89),f(x,0,16.55),f(x,.38,16.55),f(x,.28,2.89),stone)
    const edge=.14+s*1.64
    st.stone.quad(f(x,.271,2.89),f(x,.36,16.55),f(edge,.035,16.55),f(edge,.035,2.89),0x698244)
  }
  steps(st,f,.14,16.53,3.12,.374,1.39,4,stone)
  const sf=side(f,1)
  beam(st,sf,-16.29,1.29,-17.94,.91,.14,.068,.067,iron)
  for(const [z,y] of [[16.59,1.23],[17.77,.94]])st.stone.box(f,.14,y*.5,z,.067,y,.067,iron)
  ornamental(st,f,-3.86,5.86,4.77)
  bed(st,f,-7.32,5.35,4.38,14,0xf0dbbb)
}
