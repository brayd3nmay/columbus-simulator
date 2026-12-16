import { random } from '../../data'
import { bay, type Bay } from '../stadium/geometry'
import { type Site, concrete, east, iron, north, origin, south, steel, west, white, zinc } from './site'

// The East Regional Plant is a pair of offset volumes. A bronze-toned aluminum
// screen hangs over the luminous, lower glass enclosure on the High St side.
export function chiller(m:Site){
  const a=m.skin,t=m.trim,seed=random(276)
  const sill=4.73,cap=19.42
  const glass=(f:Bay,w:number,y:number,n:number)=>{
    a.box(f,0,.06,-.04,w+.12,.98,.27,concrete)
    for(let j=0;j<n;j++){
      const x=(j+.5-n/2)*w/n
      a.face(f,'frost',x,.49,.02,w/n,y-.49,j%3===0?0xa5b3b6:0xc6cdd0)
      t.box(f,x-w/n/2,y/2,.067,.064,y,.11,0xb7c6ca)
    }
    t.box(f,0,y-.08,.084,w,.17,.24,zinc)
  }
  for(const s of [-1,1]){
    glass(bay(80.4+s*12.62,-64.45,s*east),11.78,9.58,7)
    glass(bay(80.4+s*12.62,-46.95,s*east),23.22,sill,14)
  }
  glass(bay(80.4,-70.27,north),25.24,9.58,14)
  glass(bay(80.4,-35.32,south),25.24,sill,14)
  a.box(origin,80.4,9.57,-64.43,25.24,.23,11.68,white)
  a.box(origin,80.4,sill,-43.66,29.09,.43,30.06,0x4c3e3c)
  a.box(origin,80.4,11.22,-43.63,28.6,11.94,29.6,0x453d3b)
  a.box(origin,80.4,12.29,-43.6,26.22,.3,7.64,0x514b44)
  for(let i=0;i<4;i++){
    const side=i%2===1,w=side?30:29
    const f=bay(80.4+Math.sin(i*east)*(side?14.48:0),-43.64+Math.cos(i*east)*15,i*east)
    const columns=16
    for(let j=0;j<columns;j++){
      const x=(j+.5-columns*.5)*w/columns,h=(cap-sill)/3
      const gap=(j%4===1||j===10)?.15:.023
      for(let k=0;k<3;k++)a.face(f,'screen',x,sill+k*h,.01,w/columns-gap,h+.01,
        [0xfde7d9,0xece8e5,0xfff6ed,0xf9dfc9][Math.floor(seed()*4)])
      t.box(f,x-w/(2*columns),sill+7.3,.045,.031,14.73,.065,0x70463d)
      if(j%4===1)t.box(f,x+w/(2*columns),sill+7.3,.026,.031,14.74,.052,0xc68566)
    }
    for(const h of [sill,9.66,14.53,cap])t.box(f,0,h,-.035,w+.05,.057,.14,0x795042)
    a.box(f,0,17.82,-.12,w,2.42,.06,0x59443a)
    if(side){
      const start=i===1?8.29:-12.95
      for(let j=0;j<10;j++)t.box(f,start+j*.51,4.33,-.82,.051,.74,.079,iron)
    }
  }
  // Twelve visible axial fans in two banks, with service walkways.
  for(const s of [-1,1]){
    for(let i=0;i<6;i++){
      const x=68.69+i*4.67,z=-43.62+s*9.53
      a.box(origin,x,17.62,z,4.39,2.57,8.59,0xbdb8ac)
      a.top(origin,x,z,18.925,4.23,4.23,0xffffff,'fan')
      t.top(origin,x,z+s*3.17,18.93,3.77,1.41,0xffffff,'vent')
      t.box(origin,x-2.14,19.55,z,.052,1.13,.052,steel)
    }
    t.box(origin,80.41,20.05,-43.62+s*9.53,28.06,.062,.066,zinc)
    t.box(origin,80.43,17.84,-43.62+s*4.38,27.67,.31,.64,zinc)
  }
  const door=bay(67.76,-49.86,west)
  m.entrance(door,0,0,.23,2.07)
  t.face(door,'vent',-6.12,.41,.22,5.15,3.17)
  t.box(door,-6.12,3.74,.43,5.43,.24,1.01,steel)
}

const cast=0xc7c2b9,light=0xddd6c9

function openSide(m:Site,f:Bay,w:number,h:number,count:number,entry=false){
  const a=m.skin,t=m.trim
  const step=h/5
  a.panel(f,0,h/2-.69,-5.31,w-.41,h+1.02,0x292934)
  // The intermediate decks really are open behind the concrete bands.
  for(let j=1;j<=5;j++){
    const y=j*step
    a.box(f,0,y+.29,-.16,w+.06,1.18,.42,cast)
    a.box(f,0,y-.21,-2.74,w,.33,5.23,0x8d8a85)
    t.box(f,0,y-.27,.051,w,.068,.051,0x8f8c86)
    t.box(f,0,y+.853,.047,w,.043,.056,light)
    t.panel(f,0,y-.41,-1.31,w,.18,0x615e5a)
    for(let i=0;i<count;i++){
      const x=(i+.5-count/2)*w/count
      t.face(f,'cool',x,y-.68,-3.19,2.13,.066)
      if(i%3!==1&&j<5){
        a.panel(f,x+.7,y+1.1,-2.46,2.18,.63,0x3c464c)
        a.panel(f,x+.7,y+1.35,-2.47,1.76,.63,0x2e3943)
      }
      t.panel(f,x-w/count*.5,y+.27,.063,.022,1.11,0xafaaa3)
    }
  }
  for(let i=0;i<=count;i++){
    const x=(i-count/2)*(w-1.6)/count
    a.box(f,x,h/2-.55,-1.39,.67,h+1.11,.7,0xaaa8a5)
    t.box(f,x,h+1.29,-.35,.05,.95,.06,iron)
  }
  t.box(f,0,h+1.74,-.36,w,.05,.073,iron)
  for(const x of [w/2-1.21,-w/2+1.21]){
    a.box(f,x,h/2-.62,-1.27,2.37,h+1.22,2.35,light)
    t.box(f,x,h+.59,-1.33,2.51,.69,2.51,light)
  }
  if(!entry)return
  const lane=-1.8
  for(let i=-1;i<=1;i++){
    const u=lane+4.16*i
    t.box(f,u,-.22,-.44,.97,.76,5.56,0xb9b5ab)
    t.box(f,u+.08,.76,.56,.43,1.55,.73,0xf4f0e7)
    t.box(f,u+.08,1.47,.56,.47,.23,.78,steel)
    t.box(f,u-.49,1.04,.39,.38,2.06,.45,iron)
    t.box(f,u-.48,1.42,.63,.34,.31,.055,0x596e77)
    t.face(f,'lamp',u-.49,1.5,.664,.24,.102)
    t.box(f,u-1.88,1.11,.89,3.48,.095,.068,white)
    for(let j=0;j<6;j++)t.box(f,u-.37-j*.57,1.12,.931,.254,.092,.026,0xbe3333)
    t.box(f,u-2.09,2.44,.14,2.62,.39,.18,0x393a43)
    t.face(f,'garage',u-2.09,2.27,.253,2.31,.33)
  }
}

function car(m:Site,x:number,y:number,z:number,rot:number,color:number){
  const f=bay(x,z,rot),t=m.trim
  t.box(f,0,y+.31,0,1.75,.56,4.25,color)
  t.box(f,0,y+.61,0,1.73,.123,4.21,color)
  t.box(f,0,y+1.24,-.11,1.41,.105,1.88,color)
  for(const end of [-1,1]){
    const z0=1.59*end-.06,z1=.94*end-.11
    t.quad(f(-.8,y+.68,z0),f(.8,y+.68,z0),f(.705,y+1.2,z1),f(-.705,y+1.2,z1),0x374357)
    t.quad(f(.8*end,y+.68,-1.65),f(.8*end,y+.68,1.53),
      f(.705*end,y+1.2,.83),f(.705*end,y+1.2,-1.05),0x2a313e)
    for(const s of [-1,1])t.box(f,s*.84,y+.23,end*1.24,.17,.45,.58,0x26262a)
  }
  for(const s of [-1,1]){
    t.box(f,s*.58,y+.46,2.13,.48,.14,.08,0xdcdace)
    t.box(f,s*.58,y+.46,-2.13,.45,.19,.08,0x932531)
  }
}

export function garage(m:Site){
  const a=m.skin,t=m.trim
  const mid=-72.54
  for(const s of [-1,1]){
    const x=23.93+s*21.24,h=s===-1?14.37:15.64
    a.box(origin,x,h-.28,mid,34.83,.53,61.22,0xb9b7b1)
    a.box(origin,x,5.58,mid,25.83,14.04,51.21,0x35343b)
    openSide(m,bay(x,-41.99,south),34.68,h,5,s===-1)
    openSide(m,bay(x,-103.1,north),34.68,h,5)
    openSide(m,bay(x+s*17.34,mid,s*east),61.17,h,8)
    for(const sign of [-1,1]){
      for(let j=0;j<16;j++){
        const z=mid+(j-7.5)*2.67
        t.top(origin,x+sign*14.31,z,h+.025,4.69,.096,white)
        t.top(origin,x+sign*2.58,z,h+.023,4.68,.097,white)
      }
      for(let j=0;j<13;j++){
        const u=x+(j-6)*2.54
        t.top(origin,u,mid+sign*27.56,h+.023,.107,4.51,white)
      }
      for(const z of [mid-18,mid+18]){
        t.box(origin,x+sign*4.82,h+1.7,z,.107,3.4,.105,0x858580)
        t.box(origin,x+sign*4.82,h+3.48,z,.64,.13,.42,0x888a8b)
      }
    }
    const paints=[0xbf322b,0x313947,0xe1e0dc,0x48718b,0x7c828c]
    for(let i=0;i<6;i++){
      const q=i%2?1:-1
      car(m,x+q*(i%3===0?14.23:2.58),h+.04,mid+(i*2-5)*2.67,q*east,paints[(i*3+s+1)%paints.length])
    }
    for(const k of [-1,1]){
      a.box(origin,x+s*15.72,h+1.16,mid+k*28.9,3.23,2.33,2.94,light)
      a.box(origin,x+s*15.72,h+2.33,mid+k*28.9,3.31,.148,3.04,concrete)
    }
  }
  // Raised center connection and stair/elevator housings.
  a.box(origin,23.94,8.36,-72.33,8.42,18.69,56.14,0x98938d)
  a.box(origin,23.96,18.26,-72.67,11.73,1.46,51.14,0x605d5a)
  a.top(origin,23.96,-72.67,19.02,11.72,51.15,0x534f50)
  t.box(origin,23.96,19.055,-72.67,.145,.092,51.03,0x817b77)
  const f=bay(23.99,-44.22,south)
  for(let j=0;j<5;j++){
    const y=j*3.01
    a.face(f,'pale',.12,y+.08,.043,5.61,2.82)
    t.box(f,0,y-.03,.14,6.07,.21,.24,light)
  }
  for(const s of [-1,1])a.box(f,s*3.51,7.56,.14,1.21,17.47,1.18,cast)
  m.entrance(f,0,0,.16,2.21,true)
  t.face(f,'garage',0,3.32,.19,4.68,.62)
  t.box(origin,-11.01,.68,-39.67,.18,2.31,.17,steel)
  t.face(bay(-11.01,-39.59,-.4),'park',0,.48,.04,1.16,1.55)
}

