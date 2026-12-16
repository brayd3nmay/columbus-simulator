import type { Bay } from '../../stadium/geometry'
import type { Chapter } from '../chapters'
import { bush, door, front, post, steps } from '../details'
import { letters } from '../letters'
import type { Street } from '../materials'
import { black, column, glass, lantern, mass, putty, roof, sash, side, white, windows } from './classical'

// Beta Theta Pi, 165 East 15th. Moody Engineering's as-built 2017 drone view
// https://moody-eng.com/beta-theta-pi-chapter-house and auditor 010-003159
// (2021–22). A deep flat portico sits forward of the three octagonal windows.
export function beta(st:Street,h:Chapter) {
  const f=front(h), face=-6.61,eave=11.344
  const shell:[number,number,number,number]=[-18.4,17.64,-22.19,face]
  mass(st,f,shell,eave,h.wall)
  // Break the long façade into slight returns, then carry the molded cornice across it.
  st.wall.box(f,-.47,5.38,face+.072,29.51,10.76,.28,h.wall)
  const wall=face+.221
  for(const [y,height,d,color] of [[.165,.33,.22,putty],[10.90,.565,.31,white],
    [10.617,.091,.413,putty],[11.173,.13,.451,putty],[11.313,.14,.562,white]]){
    st.shell.box(f,-.379,y,-14.422,36.223+d,height,15.841+d,color)
  }
  roof(st,f,[-18.81,18.05,-22.61,-6.23],eave+.041,2.938,6.2,0x514e50,h.wall)
  for(const [i,x] of [-8.42,-4.14,3.75,7.89].entries())dormer(st,f,x,face-1.51,i)
  // Louvered central cupola with a short hipped cap.
  st.shell.box(f,-.28,15.23,-14.29,2.11,2.22,2.12,white)
  for(const sideFace of [f,side(f,-1.34,-14.29,-1),side(f,.78,-14.29,1)]){
    for(let i=0;i<8;i++)st.stone.panel(sideFace,sideFace===f?-.28:0,
      14.724+i*.142,sideFace===f?-13.217:.016,1.53,.076,0x898685)
  }
  st.shell.box(f,-.28,16.42,-14.29,2.44,.22,2.43,putty)
  roof(st,f,[-1.60,1.04,-15.63,-12.95],16.59,.64,1.29,0x514f4e,white)
  for(const sign of [-1,1]){
    const xs=sign===1?[7.68,11.46,15.87]:[-16.56,-12.33,-8.33]
    xs.forEach((x,i)=>{
      const z=Math.abs(x)>15?face:wall
      for(let j=0;j<3;j++){
        if(sign===-1&&j===0&&i>0)continue
        if(sign===1&&i===0&&j<2)continue
        sash(st,f,x,[1.87,5.44,9.013][j],z,1.122,j===0?2.342:1.552,(3*i+j)%8,true)
      }
    })
    st.stone.box(f,sign*14.84-.251,5.41,face+.173,.116,10.68,.151,white)
    const sf=side(f,sign===1?17.64:-18.4,0,sign)
    windows(st,sf,[8.61,12.03,15.04,19.93].map(v=>sign*v),[5.44,9.013],1.116,1.56,true)
    windows(st,sf,(sign===1?[16.01,19.94]:[-8.61,-12.03,-15.04,-19.93]),[1.87],1.121,2.34,true)
    st.stone.box(sf,sign*17.41,5.42,.111,.106,10.69,.113,white)
  }
  windows(st,(x,y,z=0)=>f(x,y,-22.19-z),[-16.55,-12.5,-8.44,-4.41,-.31,3.71,7.59,11.51,15.64],
    [1.87,5.44,9.013],1.116,1.58)
  // Two asymmetrical white projecting bays at the front and a bow on the west return.
  bayWindows(st,f,-10.59,wall,6.99,5)
  bayWindows(st,side(f,17.64,0,1),11.433,.034,6.15,4)
  st.shell.box(f,7.68,3.516,wall+.263,1.71,6.572,.551,white)
  st.shell.box(f,7.68,6.799,wall+.277,1.98,.189,.744,putty)
  for(const [i,y] of [1.887,5.246].entries())sash(st,f,7.68,y,wall+.55,1.12,2.176,6-i)
  letters(st,f,h.letters,9.087,wall+.045,.697,undefined,9.56)
  letters(st,side(f,17.64,0,1),h.letters,9.087,.054,.704,undefined,10.26)
  for(const x of [-3.43,-.22,2.99])octagon(st,f,x,9.04,wall+.033)
  // Group of five windows over the painted entry with deep mullions and sidelights.
  st.shell.box(f,-.22,5.434,wall+.555,6.91,2.431,1.127,white)
  for(let i=0;i<5;i++)sash(st,f,-.22+1.296*(i-2),5.452,wall+1.134,.948,1.854,(i+3)%8)
  st.shell.box(f,-.22,4.24,wall+.527,7.02,.152,1.29,putty)
  st.shell.box(f,-.22,2.072,wall+.62,3.49,3.268,1.38,white)
  door(st,f,-.22,.44,wall+1.331,1.32,2.491,0x233d37)
  for(const sign of [-1,1]) {
    const x=sign*1.188-.22
    sash(st,f,x,1.749,wall+1.36,.553,2.343,sign<0?6:4)
    lantern(st,f,sign*2.142-.22,3.094,wall+.062)
    sash(st,f,sign*4.08-.22,1.853,wall+.038,1.046,2.403,3)
  }
  st.stone.box(f,-.22,3.613,wall+.704,3.815,.159,1.56,putty)
  st.stone.panel(f,-.22,3.196,wall+1.405,2.942,.371,glass)
  for(const x of [-1.023,-.22,.583])st.stone.panel(f,x,3.196,wall+1.422,.049,.393,white)
  st.shade.panel(f,-.22,4.129,wall+1.28,13.632,10.024,0x251d22)
  st.shade.panel(f,-.22,4.346,wall+.014,18.55,11.023,0x241926)
  st.shell.box(f,-.22,.222,-3.012,11.997,.452,6.809,putty)
  st.shadow(f,-.22,-3.591,17.3,12.12,.467)
  steps(st,f,-.22,.357,3.756,.404,.938,3)
  for(const sign of [-1,1]) {
    const x=sign*1.543-.22
    for(const z of [-.16,.474,1.125])st.stone.box(f,x,.548,z,.054,1.082,.057,black)
    st.stone.box(f,x,1.103,.477,.061,.072,1.33,black)
  }
  for(const [y,height,d,color] of [[7.318,.218,.457,putty],[7.624,.447,.213,white],
    [7.91,.099,.326,putty],[8.041,.16,.56,white],[8.18,.072,.619,0x71645c]]) {
    st.shell.box(f,-.22,y,-3.14,12.21+d,height,6.646+d,color)
  }
  for(const x of [-5.36,-1.963,1.523,4.92]){
    column(st,f,x,-.629,.446,7.217,.427,true)
    st.shadow(f,x,-.629,2.28,2.18,.469)
  }
  for(const x of [-5.36,4.92])column(st,f,x,wall+.543,.445,7.224,.401,true)
  for(const x of [-3.81,3.37]) {
    post(st,f,x,-3.911,6.467,7.214,.031,black)
    lantern(st,f,x,6.30,-4.26)
  }
  for(const [x,z,r] of [[-14,-4.24,.691],[-8.811,-4.41,.73],[-6.88,-2.405,.67],
    [6.873,-3.592,.529],[8.036,-4.01,.71],[10.268,-5.284,.737],[13.125,-4.914,.71]])
    bush(st,f,x,z,r,r*1.45)
}

function dormer(st:Street,f:Bay,x:number,z:number,i:number) {
  st.shell.box(f,x,12.724,z-1.721,1.789,1.609,3.56,white)
  sash(st,f,x,12.66,z+.083,1.038,1.151,2+i)
  st.shell.box(f,x,13.511,z-1.751,2.07,.157,3.803,putty)
  st.slate.box(f,x,13.629,z-1.751,2.171,.105,3.927,0x605f5b)
  for(const s of [-1,1])for(let j=0;j<6;j++)
    st.stone.box(f,x+s*.896,12.193+j*.218,z-1.131,.023,.033,2.23,putty)
}

function octagon(st:Street,f:Bay,x:number,y:number,z:number) {
  const point=(j:number,r:number)=>f(x+r*Math.cos((j+.5)*Math.PI/4),
    y+r*Math.sin((j+.5)*Math.PI/4),z)
  for(let i=0;i<8;i++){
    st.shell.quad(point(i,.788),point(i+1,.788),point(i+1,.694),point(i,.694),white)
    st.shell.quad(f(x,y,z),point(i,.697),point(i+1,.697),f(x,y,z),glass)
  }
  for(const s of [-1,1]) {
    st.stone.panel(f,x,y+s*.237,z+.019,1.21,.049,putty)
    st.stone.panel(f,x+s*.237,y,z+.019,.049,1.21,putty)
  }
}

function bayWindows(st:Street,f:Bay,x:number,z:number,w:number,n:number) {
  st.shell.box(f,x,1.883,z+.338,w,3.415,.714,white)
  st.shell.box(f,x,3.509,z+.37,w+.155,.169,.936,putty)
  st.shell.box(f,x,3.657,z+.393,w+.31,.129,.996,white)
  for(let i=0;i<n;i++)sash(st,f,x+w*((i+.5)/n-.5),1.944,z+.704,.974,2.118,(i*3+4)%8)
}
