import { brick, glass, grille } from './atlas'
import { dark, gray, red, rotate, sides, trim, type District } from './site'
import type { Bay } from '../stadium/geometry'

export function nicklaus(zone:District){
  const site=zone.site('a1007778322',-992.75,-2764.92,-1.42)
  const {main,near,f}=site
  site.footprint(5.13,brick)
  // Intersecting slate roofs, rows of paired dormers and cream stone cornices.
  const slate=0x57616b
  main.span(site.face(-1.2,2.9),15.9,44.9,5.12,x=>11.45-6.25*Math.abs(x),2,slate)
  main.span(site.face(0,2.15,90),18.7,30.8,5.11,x=>13.24-8.06*Math.abs(x),2,slate)
  for(const side of sides){
    const p=site.face(15.14*side,2.14,side*90)
    for(const t of sides){
      const wall=site.face(15.07*side,t*15+2.5,side*90)
      main.strip(wall,0,1.14,.05,9.6,2.7,glass)
      main.box(wall,0,5.11,.24,12.3,.41,.57,trim)
      for(let j=-1;j<=1;j++)near.box(wall,j*3.92,2.6,.29,.53,5.23,.54,trim)
      for(let j=0;j<3;j++){
        const dormer=site.face(6.56*side-1.2,t*(11.46+j*4.21)+2.63,side*90,6.33)
        near.box(dormer,0,1.3,-1.61,2.46,2.87,3.16,trim)
        near.strip(dormer,0,.42,.03,1.54,1.86,glass)
        near.span(rotate(dormer,0,-1.42,0),2.83,3.66,2.73,u=>3.82-1.01*Math.abs(u),2,slate)
      }
    }
    main.strip(p,0,0,.48,17.5,5.48,brick)
    main.strip(p,0,5.15,.54,8.03,3.72,glass)
    main.box(p,0,5.24,.54,18.55,.42,1.12,trim)
    for(let i=-4;i<=4;i++)near.box(p,2.1*i,3.04,.78,.22,5.53,.45,trim)
    if(side===-1){
      site.entrance(rotate(p,0,1.12,0),8.8,'JACK NICKLAUS MUSEUM',2.66)
      for(let j=-5;j<5;j++){
        const pt=(i:number,h:number)=>p(Math.sin(i*.2)*6.3,h,1.17+3.41*Math.cos(i*.2))
        main.quad(pt(j,4.67),pt(j+1,4.67),pt(j+1,5.4),pt(j,5.4),trim)
        main.quad(pt(j,5.4),pt(j+1,5.4),p((j+1)*1.05,5.4,.84),p(j*1.05,5.4,.84),gray)
      }
      for(const s of sides)main.box(p,3.91*s,2.22,3.81,.56,4.85,.55,trim)
    }
    const end=site.face(0,side>0?25.47:-19.63,side>0?0:180)
    main.strip(end,0,0,.06,26,5.39,brick,3)
    for(let j=-2;j<=2;j++)main.strip(end,j*5.08,1.17,.12,2.96,3.48,glass)
  }
  site.hvac(f,9,5.14,-11)
}

function alumni(zone:District){
  const site=zone.site('a317529148',-797.38,-2643.27,-6.41)
  const {main,near,f}=site
  site.footprint(14.14)
  // A barrel-vaulted glass clerestory spans the central hall.
  const hall=site.face(11.6,-1.2,90)
  main.span(hall,12.91,24.5,14.02,u=>17.04+2.71*Math.sqrt(Math.max(0,1-u*u)),14,0x717c85)
  for(const side of sides){
    const q=site.face(11.6,-1.2+side*6.41,side>0?0:180)
    site.ribbon(q,24.32,14.13,2.93)
    for(let j=-3;j<=3;j++)near.box(q,3.66*j,15.61,.17,.28,3.4,.46,trim)
  }
  for(const [x,z,angle,width] of [[5.55,-16.35,186.7,35],[-8,12.58,-3.84,20],[14.3,16.2,-13.8,22.4],[30.66,-5.7,87,20]]){
    const p=site.face(x,z,angle)
    main.strip(p,0,1.09,.17,width,12.3,glass,Math.ceil(width/7))
    for(let i=0,n=Math.round(width/5);i<=n;i++){
      near.box(p,width*(i/n-.5),7.11,.41,.95,14.59,.81,gray)
    }
    for(const y of [4.5,8.77,13.79])main.box(p,0,y,.34,width+.5,.45,.82,trim)
  }
  const west=site.face(-30.59,0,-90)
  main.strip(west,0,-.3,0,20.1,14.4,brick,2)
  for(let i=-2;i<=2;i++)main.strip(west,i*3.38,4.1,.09,1.69,8.66,glass)
  site.entrance(west,7.6,'2200',1.16)
  site.label(west,0,8.8,.2,15.5,1.23,'LONGABERGER ALUMNI HOUSE')
  // The entrance has a blade-thin white canopy suspended from steel stays.
  main.box(west,0,4.26,2.54,11.4,.28,5.18,trim)
  for(const side of sides){
    const x=side*4.74
    near.quad(west(x,4.27,5),west(x+.13,4.27,5),west(x+.13,8.45,.05),west(x,8.45,.05),trim)
    near.box(west,x,2.02,4.61,.18,4.44,.18,trim)
    near.box(west,x,2.04,4.61,.37,.28,.37,dark)
  }
  const pavilion=site.face(-23,11.72)
  for(let i=-3;i<3;i++){
    const p=(x:number,z:number)=>pavilion(x*2.25,4.66+.14*z,z)
    main.quad(p(i,12),p(i+1,12),p(i+1,0),p(i,0),0xe0e3e6)
    near.quad(p(i,12),p(i,0),pavilion(i*2.25,4.38,0),pavilion(i*2.25,6.09,12),gray)
  }
  for(const s of sides)for(const z of [2,11])main.box(pavilion,s*6.58,2.55,z,.24,6.6,.24,trim)
  for(const x of [-16,-12,-8])site.hvac(f,x,14.16,-3,3.18,4)
}

function fawcett(zone:District){
  const site=zone.site('a308408828',-749.21,-2866.48,-9.4)
  const {main,near,f}=site
  site.footprint(5.57,brick,-2.3)
  main.box(f,-44,5.75,23.46,38.98,1.13,41.11,0x98938c)
  // The tall conference block is offset toward the south side of a broad,
  // low podium. Recessed window ribbons alternate with brick fins.
  site.faces(-12.88,24.7,16.11,37.12,(q,w,i)=>{
    main.wall(q,w,36.22,brick,5.41)
    const n=i%2?11:4,step=(w-2.6)/n
    for(let j=0;j<n;j++){
      const x=step*(j+.5-n/2)
      if(!(i%2)&&j>0&&j<n-1)continue
      main.strip(q,x,6.7,.06,step*.51,28.68,glass,1,0x686e79)
      for(let k=0;k<=8;k++)near.box(q,x,6.66+3.55*k,.18,step*.57,1.29,.26,0x614c45)
      near.box(q,x-step*.3,21.11,.18,.2,29.9,.35,0xaa7866)
    }
    main.box(q,0,36.28,.06,w+.32,.52,.61,trim)
    main.panel(q,0,35.41,.22,w,.94,dark)
  })
  main.box(f,-12.88,35.97,24.7,16.2,.4,37.2,gray)
  main.box(f,-8.11,38.74,32.16,6.32,6.04,13.81,0x915541)
  main.box(f,-8.11,41.89,32.16,6.87,.46,14.2,gray)
  near.strip(site.face(-4.74,32.16,90),0,37,.17,9.8,3.62,grille)
  for(let i=0;i<4;i++)site.hvac(f,-16,36.21,9.35+i*7)
  const band=(q:Bay,w:number)=>{
    site.ribbon(q,w,.64,3.94)
    for(let j=0,n=Math.round(w/4);j<=n;j++)near.box(q,w*(j/n-.5),2.54,.27,.48,5.82,.65,trim)
    main.box(q,0,5.35,.15,w+.7,.48,.7,gray)
  }
  band(site.face(28.34,45.04),67.6)
  band(site.face(-40.04,44.51),45.68)
  band(site.face(64.1,31.42,90),25.21)
  band(site.face(30,17.82,180),62.88)
  const lobby=site.face(-11.57,52.49)
  site.entrance(lobby,8.36,'FAWCETT CENTER',3.42)
  for(const side of sides)main.box(lobby,side*4.32,2.43,-3.92,.58,6.1,8.3,0x874936)
  const sign=site.face(-43.3,52.4)
  main.box(sign,0,1.05,0,14.2,2.91,.85,0x8b4f41)
  main.box(sign,0,2.39,0,14.45,.23,.96,trim)
  site.label(sign,0,.72,.48,12.6,1.52,'FAWCETT CENTER',true)
  for(let j=0;j<3;j++)site.hvac(f,22+j*8,5.58,24.9)
  // Red lattice broadcast mast northwest of the broadcast studios.
  const tower=site.face(-76.41,-25.5)
  for(const s of sides){
    near.quad(tower(s*2,0,-1),tower(s*2+.29,0,-1),tower(.18,47),tower(0,47),red)
    near.quad(tower(s*2,.25,1),tower(s*2,.25,1.28),tower(0,47,.24),tower(0,47),red)
  }
  for(let j=0;j<13;j++){
    const w=3.92-j*.28
    near.box(tower,0,1.4+3.48*j,0,w,.14,w*.54,j%2?red:trim)
  }
}

export function riverside(zone:District) {
  alumni(zone)
  fawcett(zone)
}
