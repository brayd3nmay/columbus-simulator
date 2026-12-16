import type { Bay } from '../stadium/geometry'
import { bleacher, block, brick, doors, glass, grille, lamp, rib } from './atlas'
import { dark, gray, rotate, sides, trim, type Site, type District } from './site'

function floodlights(s:Site,q:Bay,h=25) {
  const {main,near}=s
  main.box(q,0,h/2-.41,0,.42,h+1,.42,0x8b918f)
  main.box(q,0,h,0,5.82,2.87,.51,dark)
  for(const side of sides)main.strip(q,1.43*side,h-1.35,.28,2.71,2.71,lamp)
  near.strip(q,0,h-1.17,-.28,5.53,2.34,grille,2)
  for(const side of sides)near.box(q,side*1.45,h,-.36,.14,2.89,.23,gray)
  near.box(q,0,h-1.86,-.11,5.91,.22,1.72,gray)
  near.box(q,0,1.13,0,.89,3,.89,gray)
}

function board(s:Site,f:Bay,name:string) {
  const {main,near}=s
  for(const side of sides)main.box(f,side*5.2,3.2,0,.53,7.42,.63,dark)
  main.box(f,0,8.46,0,16.7,7.67,.84,dark)
  s.label(f,0,10.46,.53,16.46,1.73,name,true)
  main.strip(f,-5.17,5.36,.55,4.16,4.56,block)
  s.label(f,2.64,7.12,.63,10.38,1.75,'HOME     0   –   0     GUEST')
  near.box(f,0,12.35,0,16.88,.33,.92,trim)
}

function gate(s:Site,f:Bay,w:number,height:number) {
  const {near}=s
  const radius=w*.45,start=height-radius
  near.panel(f,0,start/2,.14,w*.9,start+.15,dark)
  for(let i=0;i<9;i++){
    const arc=(j:number,r:number)=>f(r*Math.cos(j*Math.PI/9),start+r*Math.sin(j*Math.PI/9),.2)
    near.quad(arc(i,radius),arc(i+1,radius),arc(i+1,radius+.3),arc(i,radius+.3),trim)
    near.quad(arc(i,radius),arc(i+1,radius),f(radius*Math.cos((i+1)*Math.PI/9),start-.08,.2),
      f(radius*Math.cos(i*Math.PI/9),start-.08,.2),dark)
  }
  near.strip(f,0,0,.18,w*.84,start,doors)
}

function stand(s:Site,f:Bay,width:number,depth:number,top:number,name:string,bays:number) {
  const {main,near}=s
  const rear=rotate(f,0,-depth/2,180)
  const h=top*.64
  main.wall(rear,width,h,brick,-1.4)
  const length=width/bays
  for(let j=0;j<bays;j++){
    const x=length*(j+.5-bays/2)
    const q=rotate(rear,x,0,0)
    main.box(q,length*.45,h*.48,.06,.67,h+1.3,.8,0x914a34)
    if(h>5.6)gate(s,q,Math.min(5.51,length-.8),5.38)
    else near.strip(q,0,.32,.12,length*.74,2.65,doors)
    main.strip(q,0,h,.14,length,top-h,rib)
    near.box(q,0,top,.31,length,.28,.79,trim)
  }
  for(const side of sides){
    const q=rotate(f,width*.5*side,0,90*side)
    main.wall(q,depth,h,brick,-1.03)
    main.quad(f(width*.5*side,-1,depth/2),f(width*.5*side,1,depth/2),
      f(width*.5*side,top,-depth/2),f(width*.5*side,-1,-depth/2),gray)
  }
  const rows=Math.floor(depth/.85)
  const point=(x:number,t:number,lift=0)=>f(x,1+(top-1)*t+lift,depth*(.5-t))
  main.panel(f,0,.15,depth/2,width,1.6,dark)
  for(let k=0;k<bays;k++){
    const x=(k/bays-.5)*width,r=x+length
    const seats=length-1.12
    main.quad(point(x,0),point(x+seats,0),point(x+seats,1),point(x,1),0xffffff,bleacher)
    main.quad(point(x+seats,0),point(r,0),point(r,1),point(x+seats,1),gray)
    for(let i=1;i<rows;i++){
      const t=i/rows
      near.quad(point(x,t),point(x+seats,t),point(x+seats,t,.22),point(x,t,.22),i%4?0x922132:gray)
    }
    near.box(f,x+seats+.52,top+.46,-depth/2,.073,.98,.074,dark)
  }
  near.box(f,0,top+.92,-depth/2,width,.087,.09,gray)
  const press=rotate(f,0,-depth*.41,0)
  main.box(press,0,top+1.57,0,width*.28,4.03,depth*.19,0x8a4b3d)
  main.box(press,0,top+3.61,0,width*.3,.44,depth*.23,0x52706c)
  main.strip(press,0,top+.5,depth*.096,width*.28,2.44,glass,4)
  s.label(rear,0,top+.32,.17,width*.28,2.75,name)
}

export function trackStadium(zone:District){
  const s=zone.site('a1143408290',-1396.86,-3035.06,-1.14)
  stand(s,s.face(0,0,90),161.4,24.69,13.79,'JESSE OWENS MEMORIAL STADIUM',19)
  for(const side of sides){
    const p=s.face(-4,side*73.11)
    s.main.box(p,0,7.86,0,14.5,16.3,12.8,0x8e4435)
    s.main.box(p,0,16.21,0,15.42,.46,13.77,trim)
    s.main.strip(rotate(p,0,0,-90),0,7.23,7.37,6.5,7.67,block)
    for(const x of [-1,1])floodlights(s,s.face(x>0?125:13,side*62.74,x>0?-90:90),27.8)
  }
  board(s,s.face(67.2,93.58,180),'JESSE OWENS STADIUM')
  for(const [id,x,z,w] of [['a1143408292',-1264.5,-3084.79,27.9],['a1143408294',-1265.5,-3020.96,93.8]] as const){
    const east=zone.site(id,x,z,-90.93),{main,f}=east
    for(let j=0;j<10;j++){
      const y=.41+.25*j
      main.box(f,0,y,3.76-j*.84,w,.31,.87,gray)
      main.box(f,0,y+.24,3.56-j*.84,w,.17,.37,trim)
    }
  }
}

export function lacrosseStadium(zone:District){
  const s=zone.site('a2230566516',-1234.13,-3234.95,-1.14)
  stand(s,s.face(0,0,90),96.1,15.82,8.16,'OHIO STATE LACROSSE',12)
  const pavilion=zone.site('a2295434562',-1188.73,-3304.7,-.51)
  pavilion.footprint(6.33)
  const q=pavilion.face(0,9.02)
  pavilion.ribbon(q,64.46,.9,4.83)
  pavilion.main.box(q,0,6.51,1.47,66.24,.58,3.28,trim)
  pavilion.entrance(rotate(q,0,.39,0),14.51,'BUCKEYE LACROSSE',2.33,true)
  board(s,s.face(42.68,63.36,180),'BUCKEYE LACROSSE')
  for(const side of sides){
    for(const x of [8.8,82])floodlights(s,s.face(x,side*43.57,x>20?-90:90),23.5)
    const goal=s.face(44,side*36.62)
    for(const r of sides)s.near.box(goal,r*.91,.76,0,.08,2.34,.09,0xe15422)
    s.near.box(goal,0,1.89,0,1.91,.09,.09,0xe15422)
  }
}

function diamond(zone:District,softball:boolean){
  const s=softball
    ? zone.site('a1143408308',-1220,-2963,-4.42)
    : zone.site('a1143408296',-1222.2,-2716.55,9.45)
  const {f,main,near}=s
  const scale=softball?.64:1
  const radius=softball?10.28:17.67,depth=softball?13:22.1,height=softball?6.45:10.1
  const end=softball?24:28
  const edge=(i:number,t:number,y=0)=>{
    const a=Math.max(0,Math.min(1,i/8))*Math.PI/2
    const r=radius+t*depth
    const x=-Math.cos(a)*r+Math.max(i-8,0)*end/4
    const z=Math.sin(a)*r+Math.min(i,0)*end/4
    return f(x,.83+height*t+y,z)
  }
  for(let i=-4;i<12;i++){
    const band=(u:number,v:number)=>main.quad(edge(i,u),edge(i+1,u),edge(i+1,v),edge(i,v),0xffffff,bleacher)
    band(0,.33);band(.38,1)
    main.quad(edge(i,.33),edge(i+1,.33),edge(i+1,.38),edge(i,.38),gray)
    main.quad(edge(i,1,-height-2),edge(i+1,1,-height-2),edge(i+1,1),edge(i,1),0xffffff,brick)
    main.quad(edge(i,0,-1.69),edge(i+1,0,-1.69),edge(i+1,0),edge(i,0),dark)
    main.quad(edge(i,1.02,1.31),edge(i+1,1.02,1.31),edge(i+1,.59,height*.41+2.42),edge(i,.59,height*.41+2.42),0x4c706e)
    main.quad(edge(i,.59,height*.41+2.42),edge(i+1,.59,height*.41+2.42),edge(i+1,.59,height*.41+2.16),edge(i,.59,height*.41+2.16),trim)
    for(let j=0;j<15;j++){
      const t=j/15
      near.quad(edge(i,t),edge(i+1,t),edge(i+1,t,.16),edge(i,t,.16),j%6?0x8e1829:trim)
    }
    const a=Math.max(0,Math.min(8,i))*11.25
    const xf=i>8?(i-8)*end/4:0,zf=i<0?i*end/4:0
    const p=rotate(f,xf,zf,a-90)
    near.box(p,0,height/2+.64,depth+radius+.08,.63,height+2.51,.57,0x833f34)
    near.box(p,0,height+.49,radius+depth*.72,.24,5.21,.24,gray)
    gate(s,rotate(p,i<0||i>=8?end/8:(depth+radius)*.099,depth+radius+.22,i<0||i>=8?0:5.62),softball?3.21:4.17,softball?3.9:5.3)
  }
  const press=s.face(0,0,-45)
  const w=softball?12.44:20.34
  main.box(press,0,height+1,radius+depth-.72,w,5.81,5.94,0x803e30)
  main.box(press,0,height+4.06,radius+depth-.64,w+1.09,.52,6.94,0x385653)
  s.label(press,0,height+.17,radius+depth+2.36,w-.75,2.27,softball?'BUCKEYE FIELD':'BILL DAVIS STADIUM')
  main.strip(rotate(press,0,radius+depth-3.91,180),0,height+2.21,0,w-.47,1.29,glass,3)
  // The brick outfield wall follows the same warning track as the turf decal.
  const fence=(x:number,z:number,u:number,v:number)=>{
    const p=(a:number,b:number,h:number)=>f(a*scale,h,b*scale)
    main.quad(p(x,z,-.54),p(u,v,-.54),p(u,v,2.77),p(x,z,2.77),0x31443e)
    near.quad(p(x,z,2.75),p(u,v,2.75),p(u,v,2.91),p(x,z,2.91),trim)
  }
  let x=-14,z=-94
  for(let j=1;j<=24;j++){
    const t=j/24,r=1-t
    const u=-14*r**3+3*22*r*r*t+3*77*r*t*t+94*t**3
    const v=-94*r**3-3*113*r*r*t-3*108*r*t*t-61*t**3
    fence(x,z,u,v);x=u;z=v
  }
  for(let j=1;j<=12;j++){
    const t=j/12,r=1-t,u=94*r*r+206*r*t+99*t*t,v=-61*r*r-70*r*t+2*t*t
    fence(x,z,u,v);x=u;z=v
  }
  fence(-14,-94,-16,0);fence(99,2,3,16)
  board(s,s.face(68*scale,-91*scale,-37),softball?'BUCKEYE SOFTBALL':'BUCKEYE BASEBALL')
  for(const [x,z,a] of [[-27,-30,73],[33,27,179],[28,-102,-12],[104,-35,-93]]){
    floodlights(s,s.face(x*scale,z*scale,a),softball?20:28.7)
  }
}

export function diamonds(zone:District){
  diamond(zone,true);diamond(zone,false)
  // Indoor bullpens and field-level dugouts either side of the two parks.
  for(const [id,x,z,a,w,d,h] of [
    ['a1143408298',-1249.65,-2763.9,1.24,8.1,28,3.7],
    ['a1143408300',-1167.43,-2706.4,17.25,28.4,11.3,3.7],
    ['a1143408378',-1265.41,-2761.89,4.48,19.2,31.4,8.6],
    ['a1143408310',-1242.07,-3008.6,-2.6,13.5,23,4.6]
  ] as const){
    const site=zone.site(id,x,z,a)
    site.footprint(h)
    const q=site.face(0,0,w>d?0:90)
    site.main.span(q,Math.max(w,d),Math.min(w,d),h-.05,t=>h+1.31-1.17*Math.abs(t),2,0x3b7168)
    site.main.strip(q,0,.9,Math.min(w,d)/2+.14,Math.max(w,d)*.85,2.45,glass,3)
    site.label(q,0,h-.74,Math.min(w,d)/2+.17,12.21,.78,'OHIO STATE',true)
  }
  const gatehouse=zone.site('a1143408380',-1233,-2669.17,-9.89)
  gatehouse.footprint(5.43)
  gatehouse.entrance(gatehouse.face(0,5.21),6.43,'TICKETS',1.44)
  gatehouse.main.box(gatehouse.f,0,5.55,0,11.91,.56,10.71,0x4d685e)
  const yard=zone.site('a925170550',-1215.81,-2896.8,-3)
  yard.footprint(5.12,brick)
  const shed=yard.face(-8.66,0,-90)
  for(let j=-4;j<=4;j++){
    yard.main.strip(shed,j*6.84,.08,.03,5.49,3.83,j===4?doors:grille)
    yard.near.box(shed,j*6.84,4.09,.13,5.84,.28,.34,trim)
  }
  yard.main.box(shed,0,5.15,-8.44,64.12,.31,17.92,gray)
}

export function nets(zone:District) {
  for(const [x,z,n] of [[-1019,-3238.4,6],[-1035.7,-3193.4,4]]){
    const s=zone.site('',x,z,-.8)
    for(let j=0;j<n;j++){
      const q=s.face((j+.5-n/2)*16.32,0)
      for(const a of sides)s.near.box(q,6*a,.51,0,.108,1.64,.11,dark)
      for(let i=0;i<8;i++)s.near.box(q,0,.31+i*.1,0,12,.028,.034,dark)
      s.main.box(q,0,1.09,0,12,.09,.05,trim)
    }
    for(const a of sides){
      s.near.box(s.f,0,3.2,18.6*a,16.32*n,.1,.11,dark)
      for(let j=-n;j<=n;j++)s.near.box(s.f,j*8.16,1.37,18.61*a,.106,3.73,.12,dark)
      for(let j=-1;j<=1;j++)floodlights(s,s.face(j*7.63*n,18.5*a,a>0?180:0),14)
    }
  }
  const ground=zone.site('',-1002.75,-3330,-.65)
  for(const side of sides){
    const q=ground.face(0,45.72*side)
    for(const end of sides)ground.near.box(q,1.83*end,.84,0,.13,2.62,.13,trim)
    ground.near.box(q,0,2.18,0,3.81,.13,.13,trim)
    ground.main.box(q,0,.39,1.31*side,3.77,1.08,.11,dark)
  }
  board(ground,ground.face(0,-56.18),'BUCKEYE FIELD HOCKEY')
  const box=zone.site('a884416702',-1038.73,-3330.53,-.5)
  box.footprint(3.77)
  box.main.strip(box.face(2.61,0,90),0,1.56,0,6.04,1.97,glass)
  box.main.box(box.f,0,3.94,0,5.6,.41,6.9,gray)
  for(const side of sides){
    // The two west stands leave a central gap for the field-level press box.
    for(const [z,w] of side>0?[[-3,35.3]]:[[-12.4,14.6],[10.7,13.8]]){
      const gallery=ground.face(37.82*side,z,-90*side)
      for(let j=0;j<5;j++){
        ground.main.box(gallery,0,.56+.41*j,1.68-j*.86,w,.24,.9,gray)
        ground.near.box(gallery,0,.83+.41*j,1.83-j*.86,w,.12,.35,trim)
      }
    }
    for(const z of [-36,36])floodlights(ground,ground.face(side*34,z,-90*side),21)
  }
  const practice=zone.site('',-1126.7,-2899,-.8)
  for(const z of [-50,0,50])for(const x of [-60,60])floodlights(practice,practice.face(x,z,x<0?90:-90),22.14)
  for(const [x,z] of [[-30.85,3.6],[30.6,-3.7]])for(const dir of sides){
    const q=practice.face(x,z+dir*54.86)
    practice.near.box(q,0,1.39,0,.13,3.68,.13,0xf7c933)
    practice.near.box(q,0,3.16,0,5.68,.12,.12,0xf7c933)
    for(const end of sides)practice.near.box(q,2.8*end,6.41,0,.1,6.59,.1,0xf7c933)
  }
}
