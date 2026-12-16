import { block, brick, doors, glass, grille, rib, vault } from './atlas'
import { dark, gray, rotate, sides, trim, type District } from './site'

function woodyHayes(zone:District){
  const s=zone.site('a308409648',-1035.89,-3039.71,-.47)
  const {f,main,near}=s
  s.footprint(4.91)
  // Indoor practice hall. The four-bay football wing is considerably lower.
  s.faces(-10.85,22,130.9,71.4,(q,w,i)=>{
    main.wall(q,w,18.56,brick,4.8)
    main.strip(q,0,18.42,.02,w,1.98,rib,Math.ceil(w/15))
    main.box(q,0,20.12,.24,w+.31,.6,.86,trim)
    const spans=i%2?7:13
    for(let j=0;j<spans;j++){
      const x=w*((j+.5)/spans-.5)
      main.strip(q,x,11,.09,6.37,6.45,glass)
      near.box(q,x-w/(spans*2),11.18,.22,.7,13.2,.48,0x814134)
      if(i===0)main.strip(q,x,1.2,.15,5.75,5.34,j%4===2?doors:grille)
    }
    if(!i){
      s.label(q,0,8.48,.32,42,2.09,'WOODY HAYES ATHLETIC CENTER')
      main.strip(q,-27.5,7.72,.4,4.52,4.98,block)
    }
  })
  main.span(s.face(-10.85,22,90),71.84,131.28,20.23,u=>22.23-1.92*Math.abs(u),2)
  main.box(f,47.08,7.21,-26.1,51.58,4.89,38.17,0x914b3b)
  main.box(f,60.57,7.11,14.74,13.86,5,46.69,0x854439)
  main.box(f,47,9.75,-26.1,52,.41,38.62,0x999598)
  main.box(f,60.6,9.72,14.74,14.32,.53,47.12,0x999598)
  const east=s.face(73.1,-25.88,90)
  s.ribbon(east,37.81,.12,8.93)
  main.box(east,0,9.31,.44,39.51,.81,1.56,trim)
  for(let i=-4;i<=4;i++)near.box(east,i*4.22,4.62,.31,.22,9.17,.5,trim)
  s.entrance(east,15.3,'WOODY HAYES ATHLETIC CENTER',3.34)
  s.label(east,0,6.25,.57,13.62,2.05,'OHIO STATE',true)
  const eastLow=s.face(67.64,14.85,90)
  s.ribbon(eastLow,44.32,4.22,4.64)
  for(let j=-3;j<=3;j++)near.box(eastLow,j*6.85,4.83,.19,.66,9.24,.7,gray)
  const north=s.face(-3.72,-55.6,180)
  for(let j=-4;j<=4;j++)main.strip(north,j*12.83,.8,.2,9.2,3.45,glass)
  for(let j=-1;j<=1;j++)s.hvac(f,-12+24*j,4.94,-32.81,7,4.31)
  main.strip(s.face(-77.98,19,-90),0,7.2,.19,9.21,10.14,block)
}

function schumaker(zone:District) {
  const s=zone.site('a1058976782',-1164.64,-3064.37,-1.02)
  const {main,near,f}=s
  s.footprint(5.26)
  main.box(f,-9.88,7.63,-2.82,105.48,4.98,46.68,0xa35740)
  main.box(f,-9.88,10.1,-2.82,106.8,.43,47.4,trim)
  main.box(f,-26.98,10.94,-1.42,59.14,1.72,4.87,gray)
  near.strip(s.face(-26.98,1.04),0,10.45,.04,56.19,1.1,grille,5)
  for(const [x,z,angle,w] of [[-34.26,-27.51,180,53.65],[17.35,-31.38,180,50.7],
      [-31.71,26.41,0,68.85],[43.25,-14.08,90,27.41],[-70.39,-2.43,-90,21.24]]){
    const p=s.face(x,z,angle)
    main.wall(p,w,10.37)
    s.ribbon(p,w-2.18,.52,8.35)
    main.box(p,0,9.81,.36,w+.74,.69,1.32,trim)
    const n=Math.ceil(w/6)
    for(let i=1;i<n;i++)near.box(p,w*(i/n-.5),4.68,.43,.44,9.61,.58,dark)
  }
  // Covered connection to the west wing of the football complex.
  main.box(f,56,7.13,1.11,28.65,3.54,16.3,0x7c8386)
  for(const t of sides)s.ribbon(s.face(56,1.11+8.31*t,t>0?0:180),28,5.61,3.1)
  const entry=s.face(18.57,-31.47,180)
  s.entrance(rotate(entry,0,.93,0),14.69,'SCHUMAKER COMPLEX',4.18)
  main.strip(entry,0,5.73,.88,3.26,3.42,block)
  for(let i=0;i<3;i++)s.hvac(f,12+i*7,10.25,8)
}

export function covelli(zone:District) {
  const s=zone.site('a1058976796',-1344.55,-3205.4,-.71)
  const {main,near,f}=s
  s.footprint(5.67)
  main.box(f,-.41,7.41,5.22,81,3.81,58.12,0x898a8a)
  main.span(s.face(-.41,5.23,90),58.65,81.52,9.21,u=>12.71-3.44*Math.abs(u),2)
  const entry=s.face(-2.33,36.61)
  main.strip(entry,0,-.56,0,81.25,8.95,glass,8)
  main.box(entry,0,8.67,.65,82.48,.79,1.52,trim)
  for(let i=-6;i<=6;i++){
    near.box(entry,i*6.71,4.15,.41,.42,8.62,.72,gray)
    if(i%2!==0)main.strip(entry,i*6.71,0,.46,3.51,3.14,doors)
  }
  s.entrance(rotate(entry,0,.64,0),16.38,'COVELLI CENTER',4.2,true)
  main.strip(entry,-24.86,3.67,.53,4.4,4.56,block)
  for(const side of sides){
    const p=s.face(side>0?53.71:-51.49,-6.48,side*90)
    s.ribbon(p,43.08,.56,4.81)
    for(let k=-3;k<=3;k++)near.box(p,k*6.35,2.78,.19,.65,5.67,.81,trim)
    near.strip(s.face(40.31*side,5.28,side*90),0,6,.16,55.1,3.18,grille,6)
  }
  const wrestling=s.face(-36.48,-36.48,180)
  s.entrance(wrestling,17.6,'JENNINGS WRESTLING FACILITY',2.91,true)
  for(let j=-3;j<=3;j++)s.hvac(f,j*7,5.66,-30.1,4,3.32)
}

function tucker(zone:District) {
  const s=zone.site('a1393502350',-1105.45,-3219.83,-1.67)
  const {main,near,f}=s
  s.footprint(11.69)
  // Single-pitch roof, high on the west side above the spectator gallery.
  const height=(x:number)=>14.26-.093*x
  for(const [left,right,z] of [[-26.5,17.91,-55.32],[17.91,26.41,-45.32]]){
    const a=height(left),b=height(right)
    main.quad(f(left,a,55.22),f(right,b,55.22),f(right,b,z),f(left,a,z),0xfffdf8,vault)
    for(const v of [z,55.22]){
      main.quad(f(left,11.52,v),f(right,11.52,v),f(right,b,v),f(left,a,v),gray,rib)
      main.quad(f(left,a-.35,v+.04),f(right,b-.35,v+.04),f(right,b,v+.04),f(left,a,v+.04),trim)
    }
  }
  main.strip(s.face(-26.38,0,-90),0,11.5,0,110.5,5.23,rib,8)
  main.strip(s.face(26.17,5,90),0,11.48,0,100.5,.44,rib,8)
  const p=s.face(0,55.38)
  s.ribbon(p,37.84,.08,8.3)
  s.entrance(rotate(p,0,.21,0),14.58,'OHIO STATE TENNIS',3.13,true)
  s.label(p,0,9.09,.08,27.6,1.89,'TY TUCKER TENNIS CENTER')
  main.strip(p,-17,8.71,.17,3.54,3.67,block)
  const side=s.face(26.24,5,90)
  for(let i=-4;i<=4;i++){
    main.strip(side,10.53*i,3.14,.2,8.26,6.73,glass)
    near.box(side,i*10.53,9.98,.23,8.61,.36,.49,trim)
  }
  main.box(side,0,11.55,.52,100,.68,1.26,gray)
}

export function training(zone:District) {
  woodyHayes(zone)
  schumaker(zone)
  tucker(zone)
}
