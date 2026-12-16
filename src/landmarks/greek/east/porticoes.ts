import type { Bay } from '../../stadium/geometry'
import type { Chapter } from '../chapters'
import { beam, bush, door, front, post, rail, walkway, windowBay } from '../details'
import { letters } from '../letters'
import type { Street } from '../materials'
import { bed, both, casement, column, gable, hip, iron, ivory, row, sconce, shade, slate, stack, stair, turn, white } from './architecture'

function entablature(st:Street,f:Bay,y:number,w:number,depth:number,columns:number[],
                    base:number,r:number,square=false) {
  for(const x of columns)column(st,f,x,-.27,base,y,r,square)
  st.shell.box(f,0,y+.191,-depth*.5,w,.382,depth+.03,white)
  st.shell.box(f,0,y+.026,-depth*.5,w+.145,.108,depth+.146,ivory)
  st.shell.box(f,0,y+.408,-depth*.5,w+.22,.092,depth+.22,ivory)
  st.shell.box(f,0,y+.5,-depth*.5,w+.39,.115,depth+.39,white)
  st.shell.box(f,0,y+.563,-depth*.5,w+.43,.035,depth+.43,0x736d66)
}

function dormer(st:Street,f:Bay,x:number,y:number,z:number,w:number,rise:number) {
  st.shell.box(f,x,y+.73,z-1.28,w,1.47,2.56,white)
  gable(st,f,x,z-1.26,w,2.53,y+1.46,rise,white,slate,.10)
  row(st,f,[x],y+.75,z,w-.23,1.22,white)
}

// 94 E 15th. Two bands of black shutters framed by six round columns.
// https://www.thelantern.com/2021/01/greek-life-gets-creative-for-spring-recruitment/
export function fiji(st:Street,h:Chapter) {
  const f=front(h), wall=-2.91, eaves=8.38, chalk=0xf1eae0, shutter=0x27252b
  st.shell.box(f,0,eaves/2,-10.925,14.08,eaves,16.03,chalk)
  st.wall.box(f,6.23,3.68,-18.27,5.44,7.36,13.50,0xe3dcd2)
  st.shell.box(f,0,.427,-1.53,14.44,.854,3.16,chalk)
  st.shell.box(f,0,.89,-1.48,14.61,.108,3.30,ivory)
  entablature(st,f,7.86,14.15,-wall,[-6.77,-4.06,-1.35,1.35,4.06,6.77],.935,.26)
  shade(st,f,0,7.863,wall+.012,13.959,3.206)
  // Main side-gabled roof and the narrower rear ell have separate ridges.
  gable(st,turn(f,0,-7.91),0,0,10,14.08,eaves,3.64,chalk,0x413f44,.2)
  hip(st,f,0,-15.70,14.08,6.48,eaves,1.93,0x454349)
  gable(st,f,6.23,-18.27,5.44,13.50,7.36,1.82,chalk,0x59585c,.17)
  for(const s of both) {
    const side=turn(f,s*7.04,0,s)
    for(const y of [2.61,6.06])
      row(st,side,(s<0?[5.7,8.5,11.4,14.1,16.96]:[5.7,8.5]).map(x=>x*s),y,0,1.19,1.78)
    stack(st,f,s*6.29,-5.8,8.32,1.03,3.49,chalk)
    // Paired sash under short, flat-headed shed dormers.
    const x=s*3.15
    st.shell.box(f,x,9.32,-4.46,2.37,1.976,2.45,chalk)
    st.shell.box(f,x,10.31,-4.41,2.62,.16,2.68,white)
    st.shell.box(f,x,10.43,-4.40,2.74,.125,2.73,0x56565a)
    row(st,f,[x-.542,x+.542],9.479,-3.23,.93,1.34,white)
    for(const xx of [2.76,5.32]) {
      windowBay(st,f,s*xx,2.69,wall,1.02,1.95,Math.round(xx),white,shutter)
      windowBay(st,f,s*xx,6.09,wall,1.02,1.65,Math.round(xx+3),white,shutter)
    }
    windowBay(st,f,s*.473,6.09,wall,.501,1.47,4,white)
    st.stone.box(f,s*.94,2.11,wall+.09,.31,2.31,.1,shutter)
    st.stone.panel(f,s*.94,1.51,wall+.149,.32,1.07,chalk)
    st.stone.box(f,s*1.181,2.13,wall+.093,.138,2.423,.169,white)
    bed(st,f,s*4.82,.79,4.69,.65)
    for(let i=0;i<3;i++)bush(st,f,s*(2.06+.2*i),.71+.23*i,.30,.63+i*.131)
  }
  for(const y of [2.61,6.06]) {
    row(st,turn(f,8.96,0),[13.12,15.42,18.26,21.47,23.65],y,0,1.04,1.71)
    row(st,turn(f,0,-18.94,2),[-1.60,1.31,3.31,5.49],y,0,1.04,1.71)
    row(st,turn(f,6.23,-25.02,2),[-1.16,1.16],y,0,1.04,1.71)
  }
  door(st,f,0,.93,wall,1.486,2.39,0x211d22,white)
  st.stone.box(f,0,3.38,wall+.13,2.45,.14,.26,white)
  // Elliptical fanlight with a moulded archivolt and radial glazing bars.
  for(let i=0;i<14;i++) {
    const a=i*Math.PI/14,b=(i+1)*Math.PI/14
    const xp=Math.cos(a)*1.12,yp=3.415+Math.sin(a)*.55
    const xq=Math.cos(b)*1.12,yq=3.415+Math.sin(b)*.55
    st.shell.quad(f(0,3.415,wall+.16),f(xp,yp,wall+.16),f(xq,yq,wall+.16),f(0,3.415,wall+.16),0x334451)
    beam(st,f,xp,yp,xq,yq,wall+.187,.112,.115,ivory)
    if(i%2===0)beam(st,f,0,3.415,xp,yp,wall+.176,.023,.03,0x757277)
  }
  st.stone.box(f,0,4.026,wall+.179,.16,.24,.114,white)
  letters(st,f,h.letters,4.54,wall+.068,.50,shutter)
  st.stone.box(f,0,6.831,-1.59,.034,2.075,.034,iron)
  sconce(st,f,0,5.66,-1.77)
  stair(st,f,0,.143,4.12,.94,1.89)
  walkway(st,f,0,2.02,14.39,2.70)
}

// 80 E 13th. Columns are in pairs at both corners, with single inboard
// columns, separate rear returns and letters fixed to the left rail.
// https://dtsalpha.com/images/house2019.jpg
export function deltaTheta(st:Street,h:Chapter) {
  const f=front(h), face=-3.20, brick=0x884539
  st.wall.box(f,0,3.96,-13.78,12.20,7.92,21.16,brick)
  shade(st,f,0,7.683,face+.021,12.089,3.416)
  const cross=turn(f,0,-7.66)
  gable(st,cross,0,0,8.92,12.2,7.92,3.34,white,0x615f60,.226)
  hip(st,f,0,-17.65,12.20,13.48,7.92,2.89,0x535256)
  for(const s of both) {
    stack(st,f,5.57*s,-7.15,7.84,.77,4.21,brick)
    dormer(st,f,s*3.56,7.94,-3.82,2.07,.64)
    const side=turn(f,s*6.1,0,s)
    row(st,side,[-1.01,0,1.01].map(x=>x+s*7.66),9.03,0,.78,1.81,white)
    for(const y of [2.69,6.08])row(st,side,[4.76,7.31,10.24,13.12,16.35,19.47,22.51].map(x=>x*s),y,0,1.19,1.69)
    st.stone.box(f,5.91*s,3.88,face+.08,.10,7.74,.118,white)
    casement(st,f,s*3.73,2.66,face,1.87,1.43,white,3)
    column(st,f,s*5.16,-2.85,1.17,7.22,.241)
    rail(st,f,s*3.4,1.18,-.29,3.35,.872)
    bed(st,f,s*3.56,.544,3.82,.69)
    bush(st,f,5.74*s,.05,.818,1.56,0x315128)
  }
  for(const y of [2.62,6.02])row(st,turn(f,0,-24.36,2),[-4.46,-1.53,1.53,4.46],y,0,1.24,1.72)
  for(const x of [-3.73,0,3.73])casement(st,f,x,6.07,face,1.82,1.52,white,3)
  st.shell.box(f,0,.54,-1.62,11,1.08,3.30,0xe1dacf)
  st.shell.box(f,0,1.09,-1.605,11.18,.16,3.40,white)
  entablature(st,f,7.22,10.99,3.25,[-5.16,-4.197,-1.768,1.768,4.197,5.16],1.15,.283)
  for(let i=-13;i<=13;i++)st.stone.box(f,i*.399,7.594,.112,.117,.093,.142,white)
  st.inscription(f,h,0,7.438,.043,3.58,.293,'script',0x342c2b)
  door(st,f,0,1.16,face,1.056,2.37,0xf5f0e8)
  gable(st,f,0,face+.096,1.87,.31,3.674,.49,white,ivory,.062)
  st.stone.box(f,0,3.684,face+.147,1.87,.132,.271,white)
  letters(st,f,h.letters,1.691,-.18,.765,white,-3.07)
  stair(st,f,0,.102,3.01,1.168,2.2)
  walkway(st,f,0,2.284,9.50,2.53)
}

// 141 E 15th. The dormers return down the long sides. A broken swan's-neck
// pediment sits above an off-centre door, separate from the large gold letters.
// https://www.phitauosu.com/alumni
export function phiTau(st:Street,h:Chapter) {
  const f=front(h), face=-3.18, brick=0x7f4136
  st.wall.box(f,.14,3.699,-7.56,16.02,7.398,8.5,brick)
  st.wall.box(f,1.97,3.69,-17.8,12.36,7.38,11.98,brick)
  st.wall.box(f,1.268,3.69,-3.248,13.746,7.38,.136,brick)
  st.shell.box(f,0,.202,-1.58,11.29,.404,3.281,ivory)
  st.shell.box(f,0,.417,-1.58,11.48,.096,3.42,0xada79e)
  const square=[-5.338,-2.669,0,2.669,5.338]
  entablature(st,f,6.78,11.301,3.22,square,.445,.190,true)
  for(let i=-20;i<=20;i++)st.stone.box(f,i*.27,7.143,.124,.103,.12,.115,white)
  st.inscription(f,h,0,6.997,.047,4.20,.272,'engraved',0x88765d)
  shade(st,f,0,6.752,face+.042,11.248,2.92)
  // Slate slopes wrap the shallow flat centre of the roof.
  st.shell.box(f,1.97,8.672,-14.62,6.12,2.71,17.57,0x67656a)
  st.slate.quad(f(-8.022,7.376,-3.08),f(8.337,7.376,-3.08),f(5.01,10.06,-6.66),f(-5.189,10.06,-6.66),0x56535a)
  st.shell.box(f,0,7.339,-3.445,16.431,.146,.65,white)
  st.shell.box(f,-2.641,8.682,-8.104,5.115,2.757,3.146,0x65646a)
  st.slate.quad(f(-8.022,7.376,-3.08),f(-8.022,7.376,-12.0),f(-5.189,10.06,-9.677),f(-5.189,10.06,-6.66),slate)
  st.slate.quad(f(-8.022,7.376,-12.0),f(-4.35,7.376,-12.0),f(-1.056,10.06,-9.677),f(-5.189,10.06,-9.677),slate)
  for(const s of both) {
    const x=1.97+6.34*s, a=1.97+s*3.065
    st.slate.quad(f(x,7.355,s>0?-3.08:-12),f(x,7.355,-23.92),
      f(a,10.05,-23.4),f(a,10.05,s>0?-6.66:-9.677),slate)
    const side=turn(f,x,0,s)
    for(const offset of [13.33,16.36,19.32,22.09])dormer(st,side,offset*s,7.398,-.393,1.60,.63)
    const xs=s>0?[5.28,8.03,10.5,13.26,16.35,19.28,22.16]:[13.26,16.35,19.28,22.16]
    for(const y of [1.935,5.18])row(st,side,xs.map(x=>x*s),y,-.155,1.21,1.63)
    for(const y of [1.855,5.18]) {
      if(s>0)row(st,turn(f,1.97,-23.795,2),[-4.6,-1.59,1.59,4.6],y,0,1.10,1.62)
      else row(st,turn(f,-7.87,0,-1),[-5.063,-7.429,-10.092],y,0,1.10,1.621)
    }
  }
  st.slate.quad(f(-4.37,7.355,-23.92),f(8.31,7.355,-23.92),f(5.035,10.05,-23.4),f(-1.095,10.05,-23.4),slate)
  for(const x of [-3.98,-1.324,1.324,3.98])dormer(st,f,x,7.33,-3.293,1.522,.664)
  for(const x of [-6.48,-3.98,-1.324,1.324,3.98,6.48]) {
    const z=x< -5.62?-3.31:face
    windowBay(st,f,x,5.112,z,.877,1.472,Math.round(x))
    if(Math.abs(x)>5.6)windowBay(st,f,x,1.92,z,.877,1.79,0)
    else if(x<3){
      for(const s of both)windowBay(st,f,x+s*.366,1.614,z,.635,2.247,x*4+s)
    }
  }
  for(const [i,x] of [-5.14,-2.55,.21].entries())
    letters(st,f,h.letters[i],5.103,face+.083,1.11,0xce9f47,x)
  const x=3.98
  door(st,f,x,.45,face,1.477,2.489,0x3b2220)
  st.stone.box(f,x,3.04,face+.140,1.91,.186,.244,white)
  for(const sign of both) {
    const a=x+sign*.948,b=x+sign*.41,c=x+sign*.147
    st.shell.quad(f(x,3.07,face+.078),f(a,3.07,face+.078),f(b,3.537,face+.078),f(c,3.509,face+.078),white)
    beam(st,f,a,3.108,b,3.531,face+.17,.121,.16,white)
    beam(st,f,b,3.531,c,3.509,face+.17,.121,.16,white)
    beam(st,f,c,3.509,c,3.361,face+.17,.121,.16,white)
  }
  post(st,f,x,face+.181,3.121,3.669,.102,ivory,.068)
  sconce(st,f,x-1.101,2.53,face)
  stair(st,f,4.38,.10,2.756,.461,1.034,false)
  walkway(st,f,4.38,1.13,14.67,1.92)
  bed(st,f,-1.284,.616,6.74,.61)
  bush(st,f,6.52,-.29,1.20,1.97)
  bush(st,f,-6.67,-.52,1.21,1.90)
  for(const [i,dx] of [-2.669,0,2.669].entries()) {
    const pole=turn(f,dx,.07,-1)
    beam(st,pole,.10,7.123,1.28,8.665,0,.034,.034,ivory)
    const red=[0xac3730,0xcc362b,0xa55d4b][i]
    st.stone.quad(f(dx,8.54,1.25),f(dx+.191,7.972,.854),f(dx+.121,6.938,1.021),f(dx-.075,7.375,1.264),red)
    st.stone.quad(f(dx-.07,8.477,1.25),f(dx,8.54,1.25),f(dx-.075,7.375,1.264),f(dx-.147,7.377,1.302),white)
  }
}
