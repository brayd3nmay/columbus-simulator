import { between, type Point } from '../stadium/geometry'
import { block, brick, doors, glass, grille, marquee, rib, roof, vault } from './atlas'
import { dark, gray, rad, red, rotate, sides, trim, wall, type District, type Site } from './site'

/** The four cylindrical lobbies sit outside the chamfered upper bowl.
 * Exactly one drum carries the curved LED marquee, facing Lane & Olentangy. */
function vestibule(site:Site,x:number,z:number,angle:number,gate:string,screen=false) {
  const f=site.face(x,z,angle)
  const {main,near}=site
  const edge=(i:number,y:number,r:number)=>f(Math.sin(i*Math.PI/16)*r,y,Math.cos(i*Math.PI/16)*r)
  const cap:Point[]=[]
  for(let i=-16;i<16;i++){
    const band=(lo:number,hi:number,r:number,color:number)=>{
      main.quad(edge(i,lo,r),edge(i+1,lo,r),edge(i+1,hi,r),edge(i,hi,r),color)
    }
    band(9.8,25.55,8.48,0xa9adb1)
    band(24.95,25.28,8.68,trim)
    cap.push(edge(i,25.56,8.49))
    if(i < -9 || i>=9)continue
    const [p,w]=wall(edge(i,0,9.93),edge(i+1,0,9.93))
    main.strip(p,0,-.39,0,w,3.66,doors)
    main.strip(p,0,3.23,0,w,7.1,Math.abs(i+.5)<5?glass:brick)
    near.box(p,-w/2,5.2,.09,.19,10.6,.22,dark)
    near.box(p,0,10.4,.22,w+.06,.4,1.15,trim)
    near.box(p,0,3.8,.78,w+.26,.33,1.8,dark)
    main.quad(edge(i,5,11.9),edge(i+1,5,11.9),edge(i+1,5.4,10),edge(i,5.4,10),trim)
    main.quad(edge(i,4.66,11.9),edge(i+1,4.66,11.9),edge(i+1,5,11.9),edge(i,5,11.9),gray)
    if(i>=-6&&i<6){
      const [u,v,U,V]=screen?marquee:glass
      const t=(i+6)/12
      const a=screen?u+(U-u)*t:u,b=screen?u+(U-u)*(t+1/12):U
      main.quad(edge(i,11,8.6),edge(i+1,11,8.6),edge(i+1,21.8,8.6),edge(i,21.8,8.6),0xffffff,[a,v,b,V])
      if(!screen)near.box(p,-w*.43,16.4,-1.2,.14,11,.26,trim)
    }
    if(i%3===0){
      const [q]=wall(edge(i-.5,0,9.85),edge(i+.5,0,9.85))
      near.box(q,0,13.32,0,.3,17.2,.3,gray)
      near.box(q,0,21.8,-.61,.29,.33,1.46,trim)
    }
    band(21.85,22.23,8.8,dark)
    band(10.7,11,8.8,red)
  }
  main.patch(cap,Array.from({length:30},(_,i)=>[0,i+1,i+2]),roof[0],roof[1])
  site.label(f,0,3.32,11.8,7.8,1.03,gate)
  if(screen) {
    // The Lane Avenue approach widens into a shallow fan of landing steps.
    for(let j=0;j<4;j++){
      const h=.76-.15*j
      near.box(f,0,h/2-.12,10.57+j*.51,12.93+j*.69,h+.24,.57,0xc3bbae)
    }
    for(const x of [-6.1,-2,2,6.1]){
      for(const z of [10.5,12])near.box(f,x,.72,z,.066,1.51-(z-10.5)*.38,.06,dark)
      near.quad(f(x,1.55,10),f(x,1.64,10),f(x,1.23,12.32),f(x,1.14,12.32),dark)
    }
  }
  if(!screen)main.strip(f,0,13,8.82,5.4,6,block)
}

/** Dimensions follow the 2025 Columbus orthophoto. Heights follow the 2022
 * USGS 3DEP roof surface, including the raised mechanical penthouse. */
export function schott(zone:District){
  const site=zone.site('a60345126',-1102,-2513.5,-1.25)
  const {main,near,f}=site
  site.footprint(10.55,brick,-2.5)

  // The lower wall is masonry. A second skin of silvery metal wraps the bowl.
  const perimeter:Point[]=[]
  for(let j=0;j<4;j++){
    const cx=j<2?30:-30,cz=j===0||j===3?14:-14
    for(let i=0;i<=4;i++){
      const a=(j+i/4)*Math.PI/2
      perimeter.push([cx+36.6*Math.sin(a),27.45,cz+36.9*Math.cos(a)+1.55])
    }
  }
  function profile(p:Point,t:number){
    const nx=Math.max(-28,Math.min(28,p[0])),nz=Math.max(-8,Math.min(8,p[2]-1.55))
    return f(nx+(p[0]-nx)*t,37.23-9.78*t*t,1.55+nz+(p[2]-1.55-nz)*t)
  }
  for(let j=0;j<perimeter.length;j++){
    const a=perimeter[j],b=perimeter[(j+1)%perimeter.length]
    const [q,w]=wall(f(a[0],0,a[2]),f(b[0],0,b[2]))
    main.strip(q,0,9.9,0,w,17.55,rib,Math.ceil(w/17),0xd3dfe9)
    main.panel(q,0,11.4,.07,w,1.6,0x42474c)
    main.panel(q,0,27.3,.05,w,.56,0x747a80)
    near.strip(q,0,13.6,.12,w,2.2,grille,Math.ceil(w/13))
    const n=Math.ceil(w/12)
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      near.box(q,x,19.82,.08,.21,15.35,.35,trim)
    }
    const slices=Math.max(1,Math.round(w/16))
    for(let i=0;i<slices;i++){
      const left=between(a,b,i/slices),right=between(a,b,(i+1)/slices)
      for(let k=0;k<7;k++){
        const s=k/7,t=(k+1)/7
        main.quad(profile(left,t),profile(right,t),profile(right,s),profile(left,s),0xf7f3ed,vault)
      }
    }
  }
  main.box(f,0,36.91,1.55,56.1,.76,16.1,0xc7c5c1)
  main.box(f,0,37.65,1.55,62,.72,21,0xb3afaa)
  main.box(f,0,38.15,1.55,61.6,.64,20.7,0xe6e1d8)
  for(const s of sides){
    for(const x of [19,25])for(let j=0;j<4;j++)site.hvac(f,x*s,38.42,6.2*j-7.6,3.45,3.25)
    for(const i of [-1,0,1]){
      const p=site.face(0,1.55,s>0?0:180)
      near.quad(p(i*3,28.1,51),p(i*3+.4,28.1,51),p(i*3+.4,36,29),p(i*3,36,29),gray)
      for(const h of [12.6,19.5,26.9])near.box(p,3*i,h,51.14,.94,.76,1.28,dark)
      near.box(p,3*i,20.12,51.31,.45,16.4,.51,gray)
    }
  }
  // East public entrance and ticket lobby.
  const east=site.face(73.25,2.5,90)
  main.box(east,0,12.1,-4.8,32,4.62,9.64,gray)
  site.ribbon(east,32,6,7.63,.2)
  for(const i of sides){
    const glassWing=site.face(70.4,2.5+i*25,90)
    site.ribbon(glassWing,16,1.4,8,.24)
    main.box(glassWing,0,9.89,.24,16.75,.72,.75,trim)
    for(let j=0;j<4;j++)near.box(glassWing,j*4-6,4.76,.49,.62,9.65,.64,gray)
  }
  for(let i=-9;i<9;i++){
    const point=(n:number,y:number,r:number)=>east(Math.sin(n*10*rad)*r,y,Math.cos(n*10*rad)*r)
    const [q,w]=wall(point(i,0,8.14),point(i+1,0,8.14))
    main.strip(q,0,0,.05,w,14.58,glass)
    near.box(q,-w/2,7.3,.12,.14,14.7,.26,trim)
    main.quad(point(i,14.7,8.44),point(i+1,14.7,8.44),east((i+1)*.9,14.7),east(i*.9,14.7),gray)
    main.panel(q,0,14.37,.2,w,.57,dark)
  }
  site.entrance(rotate(east,0,8.28,0),9.4,'TICKETS',1.65,true)
  site.label(east,0,21.45,-6.2,26,2.65,'THE SCHOTTENSTEIN CENTER')

  // Practice gym wings on the Fred Taylor side, conference suites along Lane.
  for(const [x,z,r,width] of [[-99,-61.2,180,37],[-118.7,-43.6,-90,33],[-113.08,49,-85,35],
      [-80,64.5,5.2,60],[-21,60.9,1.85,53],[25,59.96,.3,39],[-6,-57.5,180,102]]){
    const p=site.face(x,z,r)
    site.ribbon(p,width-1,3.86,4.55,.52)
    main.box(p,0,9.46,.4,width,1.18,.77,trim)
    for(let j=.5,n=Math.floor(width/5);j<n;j++)near.box(p,width*(j/n-.5),4.71,.66,.47,9.44,.58,gray)
  }
  site.label(site.face(-21,61.1,1.85),0,8.67,.92,32.8,1.82,'JEROME SCHOTTENSTEIN CENTER')
  for(const [x,z] of [[-99,-44],[-92,47]]){
    main.box(f,x,10.96,z,33,.88,27,0xa6a4a1)
    for(let j=-1;j<2;j++)site.hvac(f,x+9*j,11.4,z,2.2,2.1)
  }
  vestibule(site,55.55,46.66,48,'SOUTHEAST',true)
  vestibule(site,55.82,-42.48,132,'NORTHEAST')
  vestibule(site,-63.6,-42.4,-136,'NORTHWEST')
  vestibule(site,-61.7,46.76,-40,'SOUTHWEST')
}
