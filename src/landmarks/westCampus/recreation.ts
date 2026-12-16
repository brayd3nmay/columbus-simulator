import { band, curtain, door, single, steel, tile, vent } from './atlas'
import { back, cream, frame, left, lintel, right, sides, trim, type District, type Site } from './geometry'

/** The ARC fieldhouse has a shallow barrel profile, a lower service wing
 * and an angular climbing tower projecting through the northwest roof. */
function fieldhouse(s:Site){
  s.outline(6.217,tile)
  const a=18.658,w=63.77
  const height=(i:number)=>13.184-3.961*(i/8)**2
  for(let i=-8;i<8;i++){
    const x=a+i*w/16,u=x+w/16
    const v=i<0?48.51:60.8
    s.main.quad(s.f(x,height(i),-52.41),s.f(x,height(i),v),s.f(u,height(i+1),v),s.f(u,height(i+1),-52.41),0xe4e7e7,steel)
    for(const z of [-52.4,v]){
      s.main.quad(s.f(x,6.171,z),s.f(u,6.171,z),s.f(u,height(i+1),z),s.f(x,height(i),z),0x526370,steel)
      s.near.slat(s.f(x,height(i),z),s.f(u,height(i+1),z),.215,trim)
      s.near.strip(s.f,(x+u)/2,7.831,z+Math.sign(z)*.092,u-x-.112,1.398,band)
    }
    for(let j=-4;j<5;j++)s.near.slat(s.f(x,height(i)+.04,10.739*j),s.f(u,height(i+1)+.04,10.739*j),.092,trim)
  }
  s.main.facade(s.face(-13.226,-1.913,left),0,0,100.972,6.203,9.261,steel,0x53626b)
  s.main.facade(s.face(50.536,4.185,right),0,0,113.342,6.203,9.274,steel,0x53626b)
  s.main.facade(s.face(a,54.546,left),0,0,12.385,5.98,13.154,steel,0x53626b)
  const tower=s.face(-19.044,-54.143,32.07)
  s.main.box(tower,0,8.629,0,14.683,8.119,15.31,0x455961)
  s.main.cap(tower,0,12.699,0,14.786,15.656)
  s.ribbon(frame(tower,0,-7.671,back),13.866,9.327,2.811)
  s.ribbon(frame(tower,-7.401,0,left),14.746,9.319,2.901)
  const front=s.face(-31.747,-39.337)
  s.main.strip(front,8.978,.074,.186,12.974,4.757,curtain,2)
  const entry=frame(front,9.177,.29)
  s.portal(entry,'ADVENTURE RECREATION CENTER',7.467,.15,2.803)
  s.path(entry,6.157,19.84)
  s.sideDoor(s.face(-8.979,48.438),2.692)
  for(let j=0;j<5;j++){
    const x=-16.475+j*3.951
    s.main.strip(front,x,1.047,.098,1.596,1.307,single)
    s.near.box(front,x,.988,.072,1.697,.122,.253,trim)
    s.shrub(front,x,1.664,.817,j%2===0)
  }
  for(let j=0;j<43;j++)for(let i=0;i<9;i++){
    const x=-17.738+.782*j,y=.582+i*.628
    if((x<2||y>5.01)&&Math.cos(j*2.313+i*7.914)>.66)
      s.near.strip(front,x,y,.184,.217,.189,single)
  }
  for(const x of [4.658,13.621])for(const z of [4.141,6.917,9.693]){
    const y=s.grade(front,x,z)
    s.near.box(front,x,y+.49,z,.211,1.154,.211,0x414548)
    s.near.box(front,x,y+1.092,z,.221,.083,.221,trim)
  }
  const north=s.face(-37.882,-60.573,back)
  s.windows(north,5,21.686,1.208,1.384,1,0,single,.389)
  for(const x of [1.391,34.076]){
    const service=s.face(x,-60.591,back)
    s.main.strip(service,0,1.67,.041,7.815,2.362,vent)
    s.near.box(service,0,4.09,.128,7.948,.116,.383,trim)
  }
  s.windows(s.face(-13.283,-.072,left),14,75.516,.988,1.361,1,0,band,.836)
  for(const k of sides){
    const edge=s.face(k===1?50.673:-13.373,0,k*90)
    s.ribbon(edge,93.944,7.324,1.626)
    for(let j=-6;j<=6;j++)s.near.box(edge,j*7.452,3.198,.118,.231,9.948,.383,lintel)
  }
}

export function recreation(d:District){
  fieldhouse(d.parcel('arc'))
  const s=d.parcel('coffey')
  s.outline(3.53)
  s.block(0,-3.973,18.56,12.141,4.786,steel,3.492)
  s.coping(0,-3.973,18.56,12.141,4.769,trim)
  const entry=s.face(-5.24,2.167)
  s.main.strip(entry,0,-.083,.063,1.751,2.964,door)
  s.main.box(entry,0,3.128,.562,3.543,.154,1.288,cream)
  s.label(entry,'COFFEY ROAD',0,3.506,.069,4.197,.477,true)
  for(const side of sides){
    const f=s.face(side*9.391,-3.83,side*90)
    s.main.strip(f,0,1.33,0,1.427,1.61,single)
    s.near.box(f,0,3.162,0,12.363,.262,.336,cream)
  }
  s.windows(s.face(3.074,10.154),2,6.542,1.141,1.796,1,0,single,.644)
  s.near.box(s.f,2.977,3.271,10.163,8.836,.235,.384,lintel)
}
