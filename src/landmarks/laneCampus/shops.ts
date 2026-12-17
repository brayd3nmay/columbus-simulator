import { concrete, east, iron, north, origin, slate, steel, stone, west } from '../arts/site'
import { bay, type Bay } from '../stadium/geometry'
import type { Parcel } from './shell'

export type Door=[number,number,number,number]
export const bakery:Door=[13.81,14.16,.775,5.48]
export const cafe:Door=[5.29,19.93,0,5.92]

function awning(m:Parcel,f:Bay,x:number,y:number,d:number,w:number){
  const t=m.trim
  for(let i=0;i<11;i++){
    const u=x+w*(i/11-.5),r=u+w/11
    const color=i%2?0x765e52:0xc9b191
    t.quad(f(u,y,d+1.18),f(r,y,d+1.18),f(r,y+1.12,d),f(u,y+1.12,d),color)
    t.panel(f,(r+u)*.5,y-.104,d+1.18,r-u,.21,color)
  }
  for(const s of [-1,1]){
    const u=x+s*w/2
    t.quad(f(u,y,d+1.18),f(u,y+1.12,d),f(u,y,d),f(u,y,d),0x786251)
    t.bar(f(u,y-.28,d),f(u,y-.063,d+1.11),.023,iron)
  }
}

function planter(m:Parcel,f:Bay,x:number,d:number,w:number){
  const t=m.trim
  t.box(f,x,.068,d,w,.68,1,0xad8c70)
  t.box(f,x,.4,d,w+.14,.124,1.124,stone)
  t.box(f,x,.487,d,w-.143,.072,.81,0x533f34)
  for(let i=0;i<w*3;i++){
    const u=x-w*.45+i*.297,v=d+.191*Math.sin(i*24),y=.575+.074*Math.cos(i*17)
    t.box(f,u,y,v,.41,.281,.383,i%3?0x4c6134:0x5d7339)
    for(const s of [-1,1])t.panel(f,u+s*.108,y+.135,v+.197,.074,.068,(i+s)%3?0xffedbe:0xb73229)
  }
}

function squareBay(m:Parcel,f:Bay,w:number,height:number){
  const a=m.skin,t=m.trim
  a.box(f,0,height*.5-.61,-2.073,w,height+1.22,4.16,0x85786e)
  a.box(f,0,height,-2.14,w+.75,.298,4.92,0x313238)
  t.box(f,0,height-.21,-2.14,w+.22,.144,4.53,0x53443f)
  for(let y=.52;y<height-.21;y+=.66)t.panel(f,0,y,.033,w-.08,.032,0x6c5e51)
  for(const s of [-1,1])t.box(f,s*(w/2-.37),height*.5,.043,.682,height,.187,0xa39587)
  m.bank(f,-w*.393,w*.393,.38,2.739,.096,5,true)
  t.box(f,0,3.37,.23,w-.38,.168,.668,iron)
  m.sign(f,'panera',0,4.064,.197,5.312,.787)
}

export function panera(m:Parcel){
  const a=m.skin,t=m.trim
  m.mass(-15.87,-16.06,4.52,-6.94,4.98,0xffe9c9)
  m.mass(-15.77,-7.07,12.153,11.546,4.96,0xffe9cc)
  m.mass(-15.81,11.18,-4.54,12.18,4.97,0xffe9cc)
  m.cap(-15.77,-7.07,12.153,11.546,4.96)
  m.cap(-15.87,-16.06,4.52,-6.94,4.98)
  const south=bay(0,12.18,0),right=bay(12.153,0,east)
  squareBay(m,bay(-.46,15.16,0),8.13,7.67)
  squareBay(m,bay(15.72,-3.19,east),7.96,6.92)
  for(const x of [-13.69,-10.38,-7.09]){
    m.bank(south,x-1.361,x+1.361,.41,2.92,.071,3)
    awning(m,south,x,2.74,.155,2.973)
  }
  for(const x of [-2.93,-6.02]){
    m.bank(right,x-1.3,x+1.3,.42,2.65,.044,3,true)
    awning(m,right,x,2.75,.12,2.888)
  }
  m.bank(bay(0,11.546,0),3.94,8.11,.386,2.74,.092,4,true)
  awning(m,bay(0,11.546,0),6.09,2.78,.121,4.48)
  const [x,z,yaw,w]=bakery,f=bay(x,z,yaw)
  a.box(f,0,3.89,-2.735,w,10.13,5.51,0x86705d)
  for(const s of [-1,1])a.box(f,s*2.17,4.37,.023,1.07,8.86,.33,0xb9ab97)
  a.wall(f,0,2.82,.045,3.37,1.65,0xffe1c4)
  for(const y of [8.11,9.02])a.box(f,0,y,-2.729,6.23,.286,6.229,iron)
  a.face(f,'high',0,4.485,.06,3.375,3.416)
  m.bank(f,-1.696,1.698,-.055,2.91,.052,3,true)
  m.entrance(f,0,-.043,.149,2.087)
  m.sign(f,'panera',0,3.493,.267,3.51,.663)
  t.box(f,0,2.89,.318,3.46,.086,.754,iron)
  for(const s of [-1,1]){
    t.face(f,'lamp',s*1.86,2.52,.2,.125,.351)
    planter(m,f,s*4.488,-.16,3.62)
  }
  // Patios front the west dining windows. Keep the corner route clear.
  m.rail(south,-10.249,.06,2.11,10.92,.751,iron,52)
  for(const x of [-13.3,-9.94,-6.74]){
    t.box(south,x,.773,1.12,.777,.083,.76,0x635348)
    t.box(south,x,.422,1.12,.092,.748,.081,steel)
    for(const s of [-1,1]){
      t.box(south,x+s*.64,.45,1.1,.42,.066,.48,slate)
      t.box(south,x+s*.86,.644,1.1,.064,.54,.48,iron)
      t.box(south,x+s*.708,.215,1.1,.08,.48,.31,iron)
    }
  }
  const service=bay(-15.85,0,west)
  m.entrance(service,-8.76,-.115,.109,1.42,true)
  for(const z of [-12.14,-4.68,1.46,7.94])m.window(service,z,1.21,1.317,1.43,'shade',.152)
  m.plant(-10.034,-11.31,4.99,5.61,4.42,.74)
  m.plant(-3.062,-3.412,4.973,3.32,2.474,1.69)
  m.plant(6.22,2.9,4.964,2.07,6.16,2.694)
}

function casement(m:Parcel,f:Bay,x:number,y:number,w:number,n:number,key:number){
  const a=m.skin,t=m.trim
  a.panel(f,x,y+1.067,.024,w+.11,2.131,iron)
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    a.face(f,(i+key)%5===0?'studio':(i+key)%3===0?'clear':'shade',u,y+.05,.049,w/n-.062,2.02)
  }
  t.panel(f,x,y+.309,.076,w,.102,iron)
  t.box(f,x,y-.031,.119,w+.131,.095,.24,slate)
}

export function point(m:Parcel){
  const a=m.skin,t=m.trim
  const graphite=0x49474b,gray=0xa39f98,red=0xc42f38
  const f=bay(0,cafe[1],0)
  // The two shoulders recede a full terrace before the middle steps back.
  a.box(origin,0,9.58,-.75,28.58,24.26,28.812,gray)
  a.box(origin,1.93,3.812,-17.44,24.724,11.76,4.817,graphite)
  a.box(origin,0,1.19,16.54,28.62,5.08,6.701,graphite)
  a.box(origin,0,9.596,16.13,28.593,11.846,5.067,gray)
  a.box(origin,0,17.015,15.54,28.528,3.023,3.848,gray)
  a.box(origin,0,18.588,14.85,12.65,6.242,2.571,gray)
  a.box(origin,0,9.1,19.197,12.85,11.17,1.419,graphite)
  a.box(origin,0,16.577,18.241,12.821,3.961,1.694,gray)
  const terraces=[[-10.24,7.062,8.071,-.23], [10.24,7.062,8.071,-.23],
    [-10.24,15.523,8.071,-1.359],[10.24,15.523,8.071,-1.359],
    [-10.24,18.551,8.071,-2.521],[10.24,18.551,8.071,-2.521],[0,18.56,12.821,-.852],[0,14.695,12.979,.15]]
  for(const [x,y,w,d] of terraces){
    t.box(f,x,y,d-1.11,w,.175,2.285,graphite)
    m.rail(f,x,y+.056,d,w,.8,iron,Math.ceil(3.35*w))
  }
  for(let j=0;j<6;j++){
    const y=4.29+2.93*j
    const frame=bay(0,[19.903,19.903,19.903,19.903,19.09,16.136][j],0)
    const sides=bay(0,[18.664,18.664,18.664,18.664,17.464,13.656][j],0)
    for(const s of [-1,1]){
      casement(m,frame,s*4.12,y,2.61,3,2*j+s)
      casement(m,sides,s*8.153,y,2.19,2,2*j-s)
      casement(m,sides,s*11.887,y,2.878,3,1+j*s)
    }
    casement(m,frame,0,y,3.41,4,j+14)
  }
  m.rail(f,0,3.897,.16,28.35,.985,iron,101)
  for(const x of [-13.94,-6.42,-2.215,2.211,6.43,13.949]){
    const edge=Math.abs(x)>12
    a.box(f,x,2.845,-.054,edge?.681:.61,8.291,.661,graphite)
    t.face(f,'lamp',x,2.135,.319,.149,.346)
  }
  a.box(f,0,6.946,-.131,28.59,.741,.609,graphite)
  m.sign(f,'point',0,6.931,.227,4.62,.678)
  m.bank(f,-13.75,13.771,.119,3.081,.061,23)
  m.entrance(f,cafe[0],-.056,.174,2.122)
  m.sign(f,'cuppa',cafe[0],3.118,.379,3.12,.446)
  m.entrance(f,0,-.043,.171,2.06)
  m.sign(f,'number',0,3.145,.295,1.162,.302)
  for(const x of [-10.36,0,10.36]){
    const y=x===0?3.96:3.631,w=x===0?12.791:7.957
    a.box(f,x,y,-.12,w,.412,1.257,red)
    t.box(f,x,y-.252,.12,w,.123,.65,slate)
    if(x)t.box(f,Math.sign(x)*6.322,3.78,.417,.262,.76,.192,red)
  }
  for(const s of [-1,1]){
    const side=bay(s*14.29,0,s*east)
    for(let j=0;j<6;j++)for(let i=-3;i<=3;i++)casement(m,side,i*3.779,4.316+j*2.932,2.17,2,j+i)
    for(let i=-3;i<=3;i++)t.panel(side,i*3.779-1.663,11.067,.016,.044,21.06,0x736e6a)
  }
  for(let j=0;j<6;j++)for(let i=-3;i<=3;i++){
    const lower=j<2
    casement(m,bay(0,lower?-19.851:-15.156,north),i*3.493-(lower?1.916:0),4.295+j*2.93,2.36,2,i-j)
  }
  m.cap(-14.28,-15.136,14.3,13.603,21.709,concrete)
  m.plant(-7.782,9.388,21.714,6.715,7.121,2.216)
  for(let i=0;i<3;i++)for(const x of [-5,4.322])m.plant(x,-10.774+4.266*i,21.715,2.351,2.231,.623)
}

