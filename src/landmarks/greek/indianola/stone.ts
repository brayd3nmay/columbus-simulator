import type { Bay } from '../../stadium/geometry'
import type { Chapter } from '../chapters'
import { beam, bush, door, post, rail, steps, windowBay } from '../details'
import { letters } from '../letters'
import type { Street } from '../materials'
import { block, cream, dormer, flue, gable, hip, left, panes, rear, right, roundel, zinc } from './features'

function ridgeWindow(st:Street,f:Bay,x:number,y:number,z:number,w:number,h:number,trim:number) {
  const r=w*.5
  st.stone.panel(f,x,y,z+.045,w+.136,h+.18,trim)
  st.stone.panel(f,x,y,z+.065,w,h,0x334554)
  for(let j=0;j<8;j++) {
    const pt=(k:number,a:number)=>f(x+Math.cos(k*Math.PI/8)*a,y+h*.5+Math.sin(k*Math.PI/8)*a,z+.054)
    st.stone.quad(pt(j,r+.078),pt(j+1,r+.078),pt(j+1,r),pt(j,r),trim)
    st.stone.quad(pt(j,r),pt(j+1,r),pt(j+1,0),pt(j,0),0x2c3d49)
  }
  st.stone.panel(f,x,y+r*.42,z+.084,.038,h+r*.91,cream)
  st.stone.panel(f,x,y,z+.084,w,.038,cream)
  st.stone.panel(f,x,y+h*.49,z+.084,w,.039,cream)
}

// 010-026324. The gabled front with the red door is on Indianola; the
// chimney, terrace, and rear addition face the 15th Avenue approach.
// https://alphagammadeltahousing.org/locations/alpha-lambda-ohio-state-university/
// https://cmkelham.wordpress.com/2010/09/15/alpha-gamma-delta-untitled-photo-1832/
export function alphaGammaDelta(st:Street,f:Bay,h:Chapter) {
  const rubble=0xc5ad8e, dark=0x503c34, slate=0x4a5559, timber=0x604537
  const l=left(f),r=right(f),b=rear(f)
  // Flat central addition with an eaved, pitched wing across the back.
  block(st.rock,f,-8.43,5.81,-24.41,-2.12,7.57,rubble)
  block(st.rock,f,-8.42,-3.34,-2.14,-.91,7.58,rubble)
  block(st.shell,f,-8.49,5.85,-24.49,-7.16,7.64,0x978d7e,7.24)
  block(st.shell,f,-8.31,5.68,-24.34,-7.25,7.68,0xbdb7ac,7.63)
  gable(st,r,17.54,24.45,-8.44,5.86,7.47,2.17,slate,rubble,dark,st.rock)
  for(const z of [-14.3,-11.9]) {
    post(st,f,-1.1,z,7.68,8.09,.49,zinc,.47,8)
    post(st,f,-1.1,z,8.09,8.2,.59,0xbdb4a7,.53,8)
  }
  for(const x of [-6.31,-3.6,-.88,1.9,4.55])panes(st,b,[-x-.4,-x+.4],[2.58,5.86],24.41,.72,1.62)
  for(const z of [-21.31,-18.17,-14.8,-11.52,-8.35,-5.2,-2.1])
    panes(st,l,[z-.46,z+.46],[2.67,5.88],8.43,.83,1.59)
  for(const z of [12.69,15.87,19.48,22.43])
    panes(st,r,[z-.46,z+.46],[2.67,5.88],5.81,.82,1.62)

  // Three interlocked slate ridges and the dressed stone west elevation.
  gable(st,r,.91,9.12,-8.43,-1.42,7.58,2.92,slate,rubble,dark,st.rock)
  gable(st,r,2.12,9.11,-1.45,5.79,7.57,2.75,slate,rubble,dark,st.rock)
  block(st.rock,f,-3.46,2.43,-4.91,.07,7.63,rubble)
  gable(st,f,-3.46,2.43,-5.31,.07,7.61,2.75,slate,rubble,dark,st.rock)
  block(st.rock,f,2.32,6.66,-5.27,-1.95,7.57,rubble)
  gable(st,f,2.29,6.68,-6.02,-1.94,7.53,2.49,slate,rubble,dark,st.rock)
  block(st.rock,f,5.77,8.84,-10.31,-3.49,7.53,rubble)
  gable(st,r,3.59,10.33,4.78,8.89,7.5,2.41,slate,rubble,dark,st.rock)
  flue(st.rock,f,8.81,-6.96,11.41,.84,1.78,rubble)
  panes(st,r,[4.81,9.26],[6.04],8.84,.91,1.52)
  panes(st,r,[4.56,5.28,8.84,9.55],[2.76],8.84,.6,1.61)
  for(const z of [5.58,8.35])ridgeWindow(st,r,z,8.23,8.89,.72,.37,dark)
  panes(st,f,[7.2,8.1],[2.74,5.94],-3.49,.74,1.69)
  hip(st,f,5.76,8.82,-4.73,-3.38,4.14,.34,dark,dark)
  ridgeWindow(st,f,-.47,9.04,.07,.39,.88,dark)
  letters(st,f,h.letters,8.07,.098,.608,0x352725,-.47)
  panes(st,f,[-1.39,-.46,.47],[6.34],.07,.854,1.76)
  st.stone.box(f,-.47,2.99,.158,4.36,2.47,.19,dark)
  panes(st,f,[-2.02,-.98,.06,1.1],[2.99],.253,.982,2.16)
  windowBay(st,f,3.78,6.24,-1.95,1.02,1.73,5)
  roundel(st,f,5.54,2.93,-1.94,.368,timber,0x1d2730,1.52)
  for(const s of [-1,1])beam(st,f,5.35,2.93-.29*s,5.73,2.93+.29*s,-1.86,.034,.04,cream)
  // Recessed vermilion door with a miniature pediment and tapered supports.
  door(st,f,3.62,1.44,-1.95,1.02,2.11,0xc62728,0xddc49e)
  st.stone.panel(f,3.62,2.88,-1.716,.85,.87,0xd02e2a)
  st.glow.box(f,3.62,3.83,-1.47,.175,.075,.13)
  gable(st,f,2.69,4.53,-2.13,-1.23,3.91,.5,slate,0x8d765a,dark,st.shell)
  for(const x of [2.86,4.34]){
    post(st,f,x,-1.37,1.43,3.92,.079,0x836a57,.068,7)
    st.stone.box(f,x,3.83,-1.37,.215,.15,.224,0xaa8e73)
  }
  block(st.rock,f,2.33,4.78,-2.01,.89,1.42,rubble)
  st.stone.box(f,3.55,1.44,-.57,2.46,.06,2.95,0xbdaf99)
  steps(st,f,3.54,.89,1.99,1.45,2.95,9,0xb6a38c)
  for(const x of [2.51,4.57]) {
    rail(st,r,.48,1.44,x,2.62,.8,zinc)
    beam(st,r,-.89,2.23,-3.84,.81,x,.054,.044,zinc)
    for(let j=0;j<=3;j++)st.stone.box(f,x,1.83-j*.475,.9+j*.97,.044,.86,.051,zinc)
  }
  // Shallow glazed sun porch with timber half-braces under the sills.
  block(st.shell,f,-8.39,-3.48,-1.31,-.02,4.19,0xcbac8c)
  hip(st,f,-8.36,-3.51,-1.99,0,4.22,.57,slate,dark)
  for(const x of [-8.31,-7.27,-6.41,-5.56,-4.69,-3.58])
    st.stone.box(f,x,2.22,.034,.118,3.73,.121,timber)
  for(const y of [1.66,4.12])st.stone.box(f,-5.95,y,.056,4.93,.144,.134,timber)
  for(const s of [-1,1])beam(st,f,-5.96+s*2.26,1.56,-5.96+s*1.44,.62,.05,.093,.089,timber)
  panes(st,f,[-7.81,-6.85,-5.99,-5.14,-4.14],[2.95],.089,.757,2.03)
  dormer(st,f,-6.27,7.51,-1.19,1.47,1.23,slate,false,timber)
  for(let i=0;i<10;i++){
    const x=-7.97+i*1.016
    bush(st,f,x,.85+.36*Math.sin(i),.8,1.32+.24*Math.cos(i*3),i%2?0x475a2e:0x395236)
  }
  for(const x of [1.17,5.94])bush(st,f,x,1.27,.79,1.59,0x354a2c)
  // Terrace and retaining wall toward East 15th.
  block(st.rock,r,4.29,18.13,5.62,11.39,1.02,rubble)
  block(st.shell,r,4.24,18.22,5.72,11.45,1.1,0xc8bba9,1)
  rail(st,r,8.92,1.1,11.36,8.98,.83,zinc)
  steps(st,r,15.39,11.43,2.93,1.1,1.86,6)
  rail(st,f,10.18,1.11,-4.31,2.37,.83,zinc)
  for(const z of [-6.31,-9.73]){
    st.stone.box(f,10.28,1.87,z,1.13,.12,2.04,0x74533e)
    for(const x of [9.95,10.61])for(const dz of [-.8,.8])
      st.stone.box(f,x,1.45,z+dz,.096,.78,.086,zinc)
  }
  st.shadow(f,-.5,.34,8.14,2.32)
  st.shadow(r,9.35,11.43,12.63,1.69)
  door(st,r,15.87,1.11,5.81,1.64,2.4,0x51382d)
}

function casement(st:Street,f:Bay,x:number,y:number,z:number,n:number,h=1.56,w=.73) {
  const k=w+.16
  st.stone.box(f,x,y,z+.024,k*n+.18,h+.33,.173,0xc7ae8d)
  st.stone.panel(f,x,y,z+.126,k*n+.014,h+.12,0x635647)
  panes(st,f,Array.from({length:n},(_,i)=>x+k*(i-(n-1)*.5)),[y],z+.131,w,h,0xbfae96,0x998d81)
  st.stone.box(f,x,y-h/2-.14,z+.15,k*n+.29,.16,.32,0xc8b59c)
}

// 010-003917, 1861 Indianola. Limestone, unusual nested cross gables,
// a long brown tile ridge interrupted by a pair of dormers, and a glazed bay.
// https://www.kappaalphatheta.org/find-a-chapter/college-chapters/alpha-gamma
export function kappaAlphaTheta(st:Street,f:Bay,h:Chapter) {
  const rock=0xcfba9d, red=0x754435, fascia=0x49312b, sand=0xb69b7d, bronze=0x4e3829
  const l=left(f),r=right(f),b=rear(f)
  block(st.rock,f,-7.21,.42,-23.94,.08,7.07,rock)
  block(st.rock,f,.41,7.97,-23.95,-8.91,7.06,rock)
  block(st.rock,f,7.89,19.61,-35.97,-9.63,7.1,rock)
  gable(st,f,-7.23,.44,-23.97,.08,7.07,4.04,red,rock,fascia,st.rock)
  gable(st,r,9.63,19.74,-7.37,19.68,7.05,4.08,red,rock,fascia,st.rock)
  gable(st,f,7.91,19.66,-36,-14.71,7.06,3.87,red,rock,fascia,st.rock)
  gable(st,f,.39,8.04,-24.04,-14.7,7.07,3.48,red,rock,fascia,st.rock)
  flue(st.rock,f,11.79,-14.51,12.84,1.32,1.46,rock)
  flue(st.rock,f,-3.91,-22.19,12.02,1.31,1.13,rock)
  // Offset entrance tower and the returning stone wing.
  block(st.rock,f,.38,2.31,-9.44,-5.94,7.03,rock)
  block(st.rock,f,2.24,6.8,-10.02,-4.72,7.83,rock)
  gable(st,f,2.23,6.81,-13.13,-4.72,7.81,2.69,red,rock,fascia,st.rock)
  gable(st,r,5.96,12.6,-3.36,4.68,6.99,3.11,red,rock,fascia,st.rock)
  for(const y of [2.12,5.37]) {
    casement(st,f,-3.39,y,.08,3,1.55,.78)
    casement(st,r,3.57,y,.42,3,1.54,.72)
    casement(st,f,17.43,y,-9.63,2,1.55,.75)
    casement(st,f,9.33,y,-9.63,2,1.55,.73)
  }
  casement(st,l,-14.61,8.19,7.37,2,1.43,.75)
  for(const z of [-26.32,-30.19,-33.94])
    for(const y of [2.09,5.38])casement(st,l,z,y,-7.89,2,1.41,.72)
  casement(st,f,-3.39,7.99,.08,2,1.34,.69)
  st.stone.panel(f,-3.39,9.61,.125,.24,.73,bronze)
  for(const y of [4.48,7.14])casement(st,f,4.45,y,-4.72,2,1.33,.65)
  door(st,f,4.47,.58,-4.72,1.13,2.36,0x3f261d,sand)
  st.stone.box(f,4.47,3.03,-4.64,1.64,.25,.289,0xc6b290)
  st.stone.box(f,4.47,3.32,-4.64,.25,.37,.31,0xc6b290)
  for(const x of [3.47,5.47]){
    st.stone.box(f,x,2.15,-4.48,.18,.4,.22,bronze)
    st.glow.panel(f,x,2.15,-4.36,.091,.216)
  }
  // Small dark letters on the limestone above the Gothic surround.
  letters(st,f,h.letters,3.34,-4.44,.347,0x4f392b,4.47)
  block(st.rock,f,.43,6.83,-6.02,-.16,.52,rock)
  block(st.shell,f,.48,6.91,-5.98,-.14,.58,0xc7b79f,.48)
  steps(st,f,4.42,-.15,2.46,.58,1.1,3)
  for(const x of [1.26,2.41,6.23])bush(st,f,x,.04,.621,1.02)
  for(const x of [10.72,15.42])dormer(st,f,x,8.37,-10.38,1.96,1.43,red,true,0xc3b49a)
  // Leaded bay and the two scarlet garden chairs.
  block(st.rock,f,10.95,15.95,-9.67,-8.4,3.69,rock)
  casement(st,f,13.45,2.19,-8.39,5,2.12,.761)
  casement(st,f,13.45,5.34,-9.63,2,1.45,.87)
  hip(st,f,10.93,15.97,-10.11,-8.31,3.73,.83,red,sand)
  for(const x of [10.93,12.31]){
    const color=0xc2272a
    st.stone.box(f,x,.43,-6.41,.81,.1,.83,color)
    for(const s of [-1,1]){
      st.stone.box(f,x+s*.401,.63,-6.38,.12,.092,.92,color)
      for(const z of [-6.69,-6.11])st.stone.box(f,x+s*.362,.304,z,.081,.59,.081,color)
    }
    for(let i=-2;i<=2;i++)beam(st,r,6.77,.415,6.98,1.25-Math.abs(i)*.094,x+i*.146,.082,.123,color)
  }
  block(st.rock,f,6.84,18.77,-9.63,-4.82,.24,rock)
  for(let i=0;i<11;i++)bush(st,f,6.89+i*1.17,-4.76,.637,.626+.154*Math.cos(i))
  for(let i=0;i<7;i++)bush(st,f,-6.39+i*.99,.58,.542,.71+.076*Math.sin(i*4))
  st.shadow(f,-3.4,.11,8.46,2.34)
  st.shadow(f,11.97,-4.76,16.29,1.87)
  // South and north cross-gables, including the projecting bay on the return.
  for(const z of [-21.38,-17.81,-13.06,-9.42,-5.73,-2.09])
    for(const y of [2.11,5.36])casement(st,l,z,y,7.21,2,1.55,.71)
  for(const x of [12.66,15.62])casement(st,r,x,5.36,19.61,2,1.62,.73)
  block(st.rock,r,11.74,16.76,19.48,20.16,3.68,rock)
  casement(st,r,14.26,2.09,20.16,4,1.97,.89)
  casement(st,r,14.26,8.27,19.69,2,1.49,.73)
  for(const z of [20.69,24.26,27.78,31.12,34.17])
    panes(st,r,[z-.46,z+.46],[2.12,5.32],19.61,.78,1.51,sand,0x958873)
  for(const x of [-5.16,-1.48,2.23,5.92])panes(st,b,[x-.42,x+.42],[2.15,5.39],23.95,.728,1.58,sand,0x8d816c)
  for(const x of [-17.62,-14,-10.6])casement(st,b,x,5.32,35.97,2)
  door(st,b,-13.99,.14,35.97,1.62,2.42,0x67574c,sand)
  for(const x of [-17.62,-10.59])casement(st,b,x,2.15,35.97,2,1.6,.75)
  for(const x of [-15.25,-12.77])casement(st,b,x,8.14,36,1,1.3,.67)
  hip(st,b,-15.22,-12.76,35.94,36.98,2.95,.42,0x48736a,bronze)
  for(const x of [-15.22,-12.76])st.stone.box(b,x,1.4,36.88,.109,2.8,.114,bronze)
}
