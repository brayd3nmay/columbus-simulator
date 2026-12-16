import { base, bar, iron, steel } from '../northCampus/structure'
import { bay } from '../stadium/geometry'
import { aluminum, granite, membrane, shadow, zinc, type Parcel, type XY } from './site'

// Two covered links join the chemistry buildings. The east bridge changes
// heading at the five-sided service room in the middle of the court.
// https://library.osu.edu/osu-buckeye-stroll/c-buildings
// https://library.osu.edu/documents/university-archives/subject_files/Celeste%2C%20Richard%20F-%20Laboratory%20of%20Chemistry.pdf#page=10
export function skyway(m:Parcel) {
  const p=m.plan
  const baseY=4.98, high=11.91
  m.fitRoof(high,p.length>4?11.2:11.6)
  for(const {f,w} of m.shell(p,high,0,baseY,membrane)){
    for(let j=0;j<2;j++){
      m.curtain(f,0,baseY+.23+j*3.29,.053,w,3.28,'lab',0x99a7b7)
      m.solid.box(f,0,baseY+.169+j*3.29,.058,w+.103,.24,.209,iron)
    }
    for(let x=-w/2+.1;x<w/2;x+=1.62)m.solid.box(f,x,8.39,.119,.087,6.8,.168,steel)
    m.solid.box(f,0,high-.162,.044,w+.142,.314,.289,aluminum)
  }
  if(p.length>4){
    const service=[p[0],p[1],p[2],p[3],p[8]]
    for(const {i,w,f} of m.shell(service,baseY,0xecd2bc)){
      if(i===1)m.cell(f,'vent',1.31,1.14,.079,2.57,2.26)
      if(i===3)m.doorway(f,0,.327,.104,2.19,1)
      m.solid.box(f,0,baseY-.17,.068,w+.101,.276,.226,granite)
    }
  }
}

export function celeste(m:Parcel) {
  const top=18.98,p=m.plan
  m.fitRoof(top,16.7)
  const wings:XY[]=[...p.slice(0,7),[15.26,22.04],[-14.83,21.981],...p.slice(13)]
  for(const {f,w,i} of m.shell(wings,top,0xffe2cf)){
    if(i===7){
      const width=w-.86
      m.curtain(f,0,.125,.146,width,3.378,'band',0x899498)
      m.solid.box(f,0,3.61,.473,width,.276,1.06,shadow)
      m.entry(f,-4.91,4.26,'CELESTE LABORATORY',{depth:.21,shade:1.44})
      for(let k=0;k<3;k++){
        const y=3.83+k*5.02
        m.curtain(f,0,y,.095,width,1.72,'band',0xb2adaf)
        m.solid.box(f,0,y+1.46,.162,width,.18,.359,iron)
        m.pier(f,0,y+1.58,width,3.43,1.473,1.529,0xffdfcd)
        m.solid.box(f,0,y+1.573,.748,width,.12,1.493,0x744334)
      }
      m.solid.box(f,0,top-.078,1.026,width,.372,1.379,0x8f442f)
    }else if(i===4||i===10){
      for(const x of [-13.62,10.92]){
        m.entry(f,x,2.57,'CELESTE LABORATORY',{depth:.219})
        for(let j=0;j<3;j++)m.cell(f,'lab',x,4.19+4.69*j,.06,2.65,4.59)
      }
      for(let j=0;j<3;j++){
        m.curtain(f,0,5.97+4.54*j,.069,16.76,1.18,'band',0xb4adb0)
        m.pier(f,0,7.19+4.54*j,18.1,2.24,.416,.56)
      }
      // A dark slot separates the solid stair towers from the centre block.
      for(const x of [-16.88,15.52]){
        m.solid.box(f,x,9.47,.062,.74,18.86,.14,shadow)
        for(let j=0;j<4;j++)m.cell(f,'dark',x,1.31+4.17*j,.152,.619,2.93)
      }
    }else if(i===1){
      for(let j=0;j<4;j++)m.curtain(f,0,1.43+j*4.56,.061,w-2.26,1.68,'band')
      m.entry(f,.54,3.69,'CELESTE LABORATORY')
    }
  }
  for(const s of [-1,1]){
    // The wedge-shaped end walls rise above the capped membrane roof.
    const front=bay(.23+14.35*s,22.84,0)
    m.pier(front,0,-.85,1.46,23.95,.95,3.78,0xffe1cd)
    for(let k=0;k<2;k++){
      const n=(14.81-k*.83)*s+.21,t=(5.15-k*.83)*s+.21
      const face=bay(0,23.68-k*.72,0)
      m.brick.quad(face(n,18.85),face(t,18.85),face(t,19.83),face(n,23.13),0xf4d0b7,[0,0,1.94,1.23])
      bar(m.solid,face(n,23.13),face(t,19.83),.069,granite)
      m.solid.quad(face(n,23.13),face(t,19.83),face(t,19.83,-.73),face(n,23.13,-.73),0xb4846d)
    }
    for(const side of [-1,1]){
      const f=bay(12.52*s,-4.29+7.85*side,Math.PI/2+s*side*.91)
      m.solid.box(f,0,top+.119,0,12.11,.359,3.12,iron)
      for(let j=0;j<5;j++){
        const [x,,z]=f((j-2)*2.31,0)
        m.condenser(x,z,top+.33,.95)
      }
      m.solid.box(f,0,top+.779,1.724,12.23,1.73,.26,aluminum)
    }
  }
  // On the survey the central roof rises above two V-shaped fan courts.
  const raised:XY[]=[[-8.5,-26.51],[8.04,-26.51],[8.04,-20.34],[19.12,-20.34],
    [19.12,-17.1],[8.84,-8.66],[8.87,.32],[19.06,11.23],[19.06,16.96],
    [14.88,16.96],[14.88,22.94],[5.63,13.02],[1.34,12.34],[1.34,20.68],
    [-1.58,20.68],[-1.58,11.15],[-7.84,15.12],[-13.47,22.99],[-14.31,22.99],
    [-14.31,17.12],[-18.96,17.12],[-18.96,8.89],[-7.93,-.56],[-7.74,-5.98],
    [-18.99,-19.41],[-8.47,-19.41]]
  m.shell(raised,top+4,0xffdec3,top+.012)
  m.air(-.34,15.68,top,6.13,5.46,2.67)
  m.air(.22,3.14,top+4.02,8.58,4.36,1.93)
  m.solid.box(base,.34,top+1.03,20.16,14.38,1.52,1.79,zinc)
}
