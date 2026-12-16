import { brick, doors, glass, grille, medal, rib, stone, vault } from './atlas'
import { dark, gray, red, rotate, sides, trim, type District } from './site'

function stJohn(zone:District) {
  const site=zone.site('a308409290',-609.73,-2260.46,-3.6)
  const {main,near,f}=site
  site.footprint(4.31,stone)
  // The white roof consists of intersecting barrel vaults, not a spherical dome.
  // Each curved section starts at one diagonal seam and ends in a raised lunette.
  const radius=32.1
  const profile=(x:number)=>31.41-9.28*(x/radius)**2
  for(let j=0;j<4;j++){
    const q=site.face(0,0,j*90)
    main.strip(q,0,4.25,38.32,60.6,18.01,stone,5)
    main.strip(q,0,8.15,38.42,46.5,13.51,rib,4)
    main.panel(q,0,22.06,38.57,60.6,.48,trim)
    main.strip(q,0,4.55,38.56,46.7,2.95,glass,5)
    main.quad(q(-30.3,22.25,38.32),q(30.3,22.25,38.32),q(32.5,22.25,31.7),q(-32.5,22.25,31.7),gray)
    for(let i=-10;i<=10;i++)near.box(q,2.28*i,14.77,38.55,.18,13.69,.35,0xd1c9be)
    for(const side of sides){
      main.strip(q,26.67*side,4.48,38.47,4.52,17.17,glass)
      for(let i=-1;i<=1;i++)near.box(q,side*26.67+1.6*i,13,38.61,.29,17.72,.42,trim)
    }
    // Corner stair towers, mechanical wells and the glazed lobby belt.
    const corner=rotate(q,34.31,34.31,45)
    main.strip(corner,0,4.24,.06,11.37,18.56,stone)
    main.strip(corner,0,5.45,.15,6.95,15.8,glass)
    main.box(corner,0,22.13,-3.09,11.4,1.51,6.67,0xb9b3ac)
    main.box(corner,0,23.56,-2.05,9.51,1.46,3.86,gray)
    near.strip(corner,0,23,.02,8.47,1.03,grille)
    near.box(corner,0,24.36,-1.87,9.83,.21,4.2,trim)
    for(let i=-2;i<=2;i++)near.box(corner,i*1.92,13.13,.29,.35,16.55,.56,trim)
    for(let i=-11;i<11;i++){
      const x=i*radius/11,b=(i+1)*radius/11
      const y=profile(x),h=profile(b)
      main.quad(q(x,y,radius),q(b,h,radius),q(b,h,Math.abs(b)),q(x,y,Math.abs(x)),0xffffff,vault)
      main.quad(q(x,22.03,radius),q(b,22.03,radius),q(b,h,radius),q(x,y,radius),0x75838f)
      main.quad(q(x,y-.65,radius+.28),q(b,h-.65,radius+.28),q(b,h+.12,radius+.28),q(x,y+.12,radius+.28),0xebe8de)
      if(i>-11)near.box(q,x,(y+22.1)/2,radius+.14,.16,y-21.96,.19,gray)
    }
    const door=rotate(q,0,42.43,0)
    main.box(door,0,3.98,.53,57.5,.48,1.69,gray)
    main.box(door,0,4,1.38,57.51,.27,.09,red)
    for(let i=-4;i<=4;i++){
      main.strip(door,6.19*i,-.18,.065,5.35,3.81,doors)
      near.box(door,6.19*i+2.85,1.91,.25,.36,4.24,.54,trim)
    }
    if(j%2===0){
      for(const side of sides){
        main.box(door,side*23.66,2.1,1.35,.57,4.24,2.69,gray)
        near.box(door,side*23.66,2.11,4.19,.52,4.29,.5,dark)
      }
      main.box(door,0,4.27,2.21,47.6,.41,4.77,trim)
      main.box(door,0,4.23,4.58,47.61,.29,.1,red)
      site.label(door,0,4.57,4.43,17.64,1.24,'ST. JOHN ARENA')
      main.strip(q,0,11.78,38.85,5.86,5.86,medal)
    }
  }
  main.box(f,0,32.57,0,3.66,2.53,3.66,gray)
  near.box(f,0,33.99,0,4.02,.45,4.02,trim)
}

function fieldHouse(zone:District) {
  const site=zone.site('a308408840',-718.7,-2267.2,-3.17)
  const {main,near}=site
  site.footprint(8.82,stone)
  const truss=site.face(0,0,90)
  main.span(truss,62.57,119.34,8.81,u=>16.24-7.38*Math.abs(u),2)
  for(const side of sides){
    const q=site.face(0,side*31.25,side>0?0:180)
    for(let j=-8;j<=8;j++){
      const x=j*7.13
      main.strip(q,x,4.55,.11,5.94,3.39,glass)
      near.box(q,x-3.58,4.48,.22,.69,9.05,.53,trim)
    }
    main.box(q,0,8.65,.19,124.3,.46,.74,trim)
    main.box(q,0,4.37,.16,124,.26,.5,gray)
    for(const x of [-50,0,50])main.strip(q,x,0,.31,5.52,3.67,doors)
    if(side>0)site.entrance(rotate(q,17.6,.52,0),15.7,'FRENCH FIELD HOUSE',2.48,true)
    const end=site.face(side*62.17,0,90*side)
    site.ribbon(end,48.5,4.8,2.8)
    for(let i=-4;i<=4;i++)near.box(end,6.53*i,4.34,.41,.55,8.86,.64,trim)
  }
  for(let j=-2;j<=2;j++)site.hvac(truss,0,16.04,j*4.85,1.34,2.73)
}

function rink(zone:District){
  const site=zone.site('a308409532',-540.63,-2256.12,-3.07)
  const {main,near,f}=site
  site.footprint(4.98,stone)
  main.box(f,8.83,5.88,0,38.7,1.82,66.94,dark)
  main.span(site.face(8.83,0),39.1,67.58,6.74,t=>8.55-1.74*Math.abs(t),2)
  for(const side of sides){
    const q=site.face(8.83,33.62*side,side>0?0:180)
    main.panel(q,0,5.27,0,38.7,3.1,dark)
    site.label(q,2.05,4.45,.12,18.6,1.8,'OHIO STATE ICE RINK')
    main.strip(q,-8.89,4.08,.14,2.46,2.46,medal)
    for(const x of [-14.2,14.2])main.strip(q,x,-.18,.14,4.07,3.27,doors)
    const sidewall=site.face(8.83+side*19.53,0,90*side)
    main.panel(sidewall,0,5.37,0,66.7,2.87,dark)
    for(let j=-5;j<=5;j++)near.box(sidewall,j*6,2,.18,.27,4.32,.38,gray)
  }
  main.box(f,-19.1,2.14,32.15,14.37,5.15,2.87,gray)
  const entry=site.face(-19.1,33.64)
  main.strip(entry,0,-.33,.1,13.8,4.38,glass)
  site.entrance(entry,8.7,'ICE RINK',1.66,true)
  for(let j=0;j<3;j++)site.hvac(f,-23+5*j,5,16,3.46,2.15)
}

export function lane(zone:District){
  stJohn(zone)
  fieldHouse(zone)
  rink(zone)
}

export function owensNorth(zone:District){
  const site=zone.site('a308408916',-259.3,-2325.86,-3.42)
  const {main,near}=site
  site.footprint(3.23)
  const arch=site.face(0,0,90)
  main.span(arch,37.18,66.55,3.21,u=>3.36+7.22*Math.sqrt(Math.max(0,1-u*u)),24)
  for(const side of sides){
    const p=site.face(33.52*side,0,side*90)
    main.strip(p,0,0,0,34.56,5.29,brick,3)
    site.ribbon(p,27,4.78,2.32,.06)
    for(let i=-4;i<=4;i++)near.box(p,i*3.77,3.54,.25,.37,7.28,.55,trim)
    if(side===1)site.entrance(rotate(p,0,.41,0),12.26,'JESSE OWENS NORTH',2.1,true)
    const aisle=site.face(0,18.56*side,side>0?0:180)
    site.ribbon(aisle,54,1.31,1.68)
    for(let j=-4;j<=4;j++)near.box(aisle,j*6.32,1.58,.28,.5,3.3,.47,gray)
  }
  for(const z of [-22,-7,7,22])site.hvac(arch,0,10.5,z,1.55,1.24)
}
