import { bay, between, type Bay, type Point } from '../stadium/geometry'
import { type Site, concrete, east, frame, iron, marble, north, oldBrick, origin, red, slate, south, stone, west, white } from './site'

// Sloping perimeter roof with a recessed flat center, following the measured
// eave and ridge heights. The standing seams converge along the hips.
export function hip(m:Site,f:Bay,x:number,z:number,w:number,l:number,y:number,top:number,
  dx:number,dz:number,tone:number) {
  const a=m.skin,t=m.trim
  const corners=(sx:number,sz:number,h:number)=>[
    f(x-sx,h,z-sz),f(x+sx,h,z-sz),f(x+sx,h,z+sz),f(x-sx,h,z+sz)]
  const low=corners(w/2,l/2,y),high=corners(w/2-dx,l/2-dz,top)
  for(let i=0;i<4;i++) {
    const j=(i+1)%4
    a.quad(low[i],low[j],high[j],high[i],tone)
    t.bar(low[i],high[i],.083,tone)
    t.bar(high[i],high[j],.065,slate)
    const n=Math.round((i%2?l:w)/1.13)
    for(let k=1;k<n;k++){
      const p=between(low[i],low[j],k/n),q=between(high[i],high[j],k/n)
      t.quad(p,[p[0]+.046,p[1]+.052,p[2]+.046],[q[0]+.046,q[1]+.052,q[2]+.046],q,0x565b5c)
    }
  }
  a.top(f,x,z,top,w-2*dx,l-2*dz,0x706965)
}

export function bands(m:Site,f:Bay,w:number,eave:number,base=4.34,high=12.97){
  m.skin.box(f,0,-.45,.005,w+.09,2.33,.185,0xbab09e)
  m.skin.box(f,0,base,.064,w+.2,.4,.29,stone)
  m.trim.box(f,0,base+.24,.16,w+.37,.113,.28,marble)
  m.skin.box(f,0,high,.071,w+.21,.34,.33,stone)
  m.trim.box(f,0,high-.21,.081,w+.13,.087,.22,0x947c68)
  m.skin.box(f,0,eave-.3,.086,w+.46,.55,.44,stone)
  m.skin.box(f,0,eave-.058,.141,w+.61,.18,.64,marble)
  m.trim.box(f,0,eave-.68,.152,w+.29,.126,.22,0x725242)
  m.trim.box(f,0,eave+.041,.23,w+.67,.068,.6,0x5f5d55)
}

export function oculus(m:Site,f:Bay,x:number,y:number,d:number,r:number){
  const t=m.trim
  const pt=(i:number,k:number):Point=>f(x+k*Math.cos(i*Math.PI/9),y+k*Math.sin(i*Math.PI/9),d)
  for(let i=0;i<18;i++){
    t.quad(pt(i,r),pt(i+1,r),pt(i+1,r+.139),pt(i,r+.139),stone)
    t.quad(pt(i,r),pt(i+1,r),f(x,y,d),f(x,y,d),0x334859)
    if(i%3===0)t.bar(f(x,y,d+.032),pt(i,r),.022,iron)
  }
}

export function pediment(m:Site,f:Bay,x:number,y:number,d:number,w:number,rise:number,broken=false){
  const t=m.trim
  const a=f(x-w/2,y,d),b=f(x+w/2,y,d),c=f(x,y+rise,d)
  if(!broken)t.quad(a,b,c,c,0xa25845)
  t.box(f,x,y,d,w+.31,.215,.333,marble)
  for(const u of [a,b]){
    const dest=between(u,c,broken?.67:1)
    t.bar(u,dest,w>5?.193:.105,stone)
    for(let i=0;i<Math.ceil(w);i++){
      const [x1,y1,z1]=between(u,dest,i/Math.ceil(w))
      t.box(origin,x1,y1-.162,z1,.133,.22,.132,0xbaa78a)
    }
  }
}

function arpsBay(m:Site,f:Bay,x:number,w:number,addition=false){
  if(addition)m.skin.panel(f,x,9.45,.018,w+.11,12.25,0xd9d0bd)
  for(let j=0;j<4;j++)m.window(f,x,.95+3.96*j,w,j===0?2.61:2.36,
    addition?(j%3===1?'blind':'high'):(j%3===2?'triple':'dark'),.063,!addition)
}

function addition(m:Site,f:Bay,w:number,n:number,h:number,door?:number){
  const step=w/n
  for(let i=0;i<n;i++){
    const x=step*(i+.5-n/2)
    const k=step*.65
    m.skin.panel(f,x,h/2+.42,.024,k+.083,h-.79,stone)
    for(let j=0;j<4;j++){
      if(door!==undefined&&Math.abs(door-x)<k*.55&&j===0)continue
      m.window(f,x,.96+j*(h-3.57)/3,k,j===0?2.22:2.11,(j+i)%3===1?'blind':'high',.063,false)
    }
  }
  m.skin.box(f,0,-.06,.055,w+.1,1.08,.28,concrete)
  m.skin.box(f,0,h-.17,.055,w+.11,.37,.24,stone)
  if(door!==undefined){
    m.skin.box(f,door,1.94,.114,5.62,4.24,.37,stone)
    m.entrance(f,door,.63,.301,2.91)
    m.trim.face(f,'arps',door,3.59,.31,1.63,.37)
    m.stairs(f,door,.17,4.93,.67,4)
  }
}

function arpsPortal(m:Site,f:Bay,x:number){
  const t=m.trim,a=m.skin
  a.box(f,x,8.71,.27,9.03,18.52,.61,0x985242)
  a.wall(f,x,.1,.587,9,17.77,red)
  t.box(f,x,4.36,.62,9.17,.52,.33,stone)
  t.box(f,x,12.63,.64,9.34,.26,.41,stone)
  for(const s of [-1,1]){
    t.column(f,x+s*2.51,4.57,1.1,.377,7.96,stone,12)
    t.box(f,x+s*2.51,12.36,1.076,1.14,.23,1.099,marble)
    t.box(f,x+s*3.56,14.1,.671,1.21,1.62,.18,stone)
    for(let j=0;j<9;j++)t.box(f,x+s*4.05,5+j*.865,.676,.94,.18,.23,0xac644a)
    t.box(f,x+s*1.28,1.94,.73,.31,2.8,.3,stone)
    t.face(f,'lamp',x+s*1.85,2.62,.778,.195,.44)
  }
  for(const y of [5.01,9.02])m.window(f,x,y,3.3,2.67,'triple',.678)
  t.arch(f,x,12.59,.73,2.18,2.33,.41,marble)
  oculus(m,f,x,13.72,.79,.79)
  pediment(m,f,x,15.72,.85,9.29,1.95)
  m.entrance(f,x,.59,.623,2.11)
  m.plaque(f,'arps',x,3.88,.8,1.56)
  t.arch(f,x,3.49,.91,1.43,.88,.15,stone)
  m.stairs(f,x,.54,4.91,.62,4)
}

export function arps(m:Site){
  const t=m.trim
  m.mass(24.72,21.42,46.03,55.15,17.65,red)
  m.mass(46,37.66,76.89,55.14,17.67,red)
  m.mass(24.61,-11.21,43.38,21.5,13.75,oldBrick)
  m.mass(43.38,-11.13,48.09,21.59,5.58,oldBrick)
  m.mass(73.77,-.11,88.42,29.15,16.01,oldBrick)
  m.mass(76.8,29.13,88.43,55.04,16,oldBrick)
  m.cap(24.61,-11.21,43.39,21.43,13.76)
  m.cap(73.77,-.09,88.43,55,16.02)
  m.plant(40.1,18.38,13.8,3.7,3.4,1.79)
  hip(m,origin,35.4,38.34,21.55,33.74,17.68,21.38,8.74,8.1,0x575153)
  hip(m,origin,56.77,46.43,40.34,17.77,17.69,21.39,3.4,8.66,0x5e5551)
  const main=bay(0,55.15,south)
  bands(m,bay(50.85,55.15,south),52.14,16.35,4.3,12.64)
  for(const x of [29.11,44.12,50.14,56.18,62.19,68.22])arpsBay(m,main,x,3.64)
  for(const x of [73.77,79.01,84.44])arpsBay(m,main,x,3.55,true)
  for(let i=0;i<42;i++)t.box(main,25.36+1.13*i,15.68,.196,.18,.31,.31,stone)
  for(let i=0;i<7;i++)t.panel(main,50.44,.79+.49*i,.036,50.67,.07,0x803b31)
  arpsPortal(m,main,36.52)

  const w=bay(24.72,0,west)
  bands(m,bay(24.72,38.29,west),33.7,16.35,4.3,12.64)
  for(const z of [24,28.61,33.22,37.8,51.7])arpsBay(m,w,z,2.96)
  m.mass(22.91,40.05,24.8,49.17,17.14,red)
  const side=bay(22.91,44.62,west)
  bands(m,side,9.13,16.29)
  for(const u of [-1.72,0,1.72])m.window(side,u,4.61,1.16,8.05,'tall')
  m.entrance(side,0,.22,.12,2.26)
  for(const q of [-1,1]){
    t.box(side,q*2.83,8.54,.23,.53,8.23,.48,stone)
    t.box(side,q*3.58,8.54,.31,.38,8.56,.58,0x944e42)
  }
  addition(m,bay(24.61,5.13,west),32.64,6,13.75,2.84)
  addition(m,bay(34.01,-11.21,north),18.74,4,13.75)
  addition(m,bay(88.43,27.47,east),55.03,10,16,8.53)
  addition(m,bay(73.77,14.51,west),29.1,6,16)
  const court=bay(61.39,37.66,north)
  for(const u of [-11.9,-7.43,-3.01,1.52,6.02,10.48]){
    m.window(court,u,1.2,2.41,2.19,'dark')
    m.window(court,u,5.11,2.41,4.16,'triple')
    m.window(court,u,10.86,2.41,3.41,'triple')
    t.arch(court,u,14.27,.098,1.22,1.16,.23,0x9a5040,true)
  }
  for(let j=0;j<4;j++)for(let i=0;i<3;i++)m.window(bay(46.03,0,east),-34.51+i*4.51,1.21+j*3.88,2.58,2.32,'dark')
  m.entrance(bay(48.09,0,east),-13.17,.06,.13)
}

function stillWindows(m:Site,f:Bay,u:number,modern=false){
  const w=modern?1.88:2.1
  m.skin.panel(f,u,8.41,.018,w+.06,8.43,modern?0x485454:0x948b7d)
  for(let i=0;i<4;i++)m.window(f,u,[.97,4.59,9,13.38][i],w,[2.43,3.27,3.57,2.43][i],
    i===3?'pale':modern?(i%2?'clear':'studio'):(i===0?'blind':'high'),.06,i===3)
  if(!modern)for(let j=-1;j<=1;j++)m.trim.panel(f,u+j*.62,8.41,.08,.43,.51,0xb0a991)
}

export function stillman(m:Site){
  const a=m.skin,t=m.trim
  m.mass(-98.55,-9.39,-61.61,11.15,16.88,oldBrick)
  m.mass(-81.08,11.17,-62.51,41.83,16.87,0xd5d0ca)
  hip(m,origin,-80.11,.86,37.14,20.62,16.91,20.5,8.74,7.91,0x61777a)
  hip(m,origin,-71.77,24.32,18.82,35.34,16.91,20.49,8.22,7.59,0x6a7476)
  const old=bay(-61.61,.88,east),modern=bay(-62.51,30.7,east)
  bands(m,old,20.5,16.87)
  bands(m,modern,22.26,16.87)
  for(let i=-2;i<=2;i++){
    stillWindows(m,old,i*2.89)
    stillWindows(m,modern,i*3.84,true)
  }
  m.entrance(modern,1.97,.106,.164,1.82)
  for(const u of [-8.43,8.43]){
    oculus(m,old,u,14.64,.09,.51)
    for(let i=0;i<14;i++)t.panel(old,u,4.7+i*.56,.071,2.27,.065,0x824535)
    for(const y of [1,5.22,9.79])m.window(old,u,y,.49,2.2,'pale')
  }
  const intro=bay(-61.61,1.32,east)
  for(const s of [-1,1])t.column(intro,s*1.27,.08,.44,.209,3.19)
  pediment(m,intro,0,3.31,.55,3.28,.87)
  a.box(intro,0,1.89,.041,3.19,3.71,.24,stone)
  m.entrance(intro,0,.22,.224,1.93)
  m.plaque(intro,'stillman',2.7,1.89,.18)
  const link=bay(-62.51,15.33,east)
  a.box(link,0,8.39,.035,8.43,16.82,.15,stone)
  for(let i=0;i<3;i++)m.window(link,(i-1)*1.78,4.51,1.74,7.65,'clear',.17,false)
  m.window(link,0,13.27,5.52,2.31,'high',.15)
  m.entrance(link,0,.14,.19,2.47,true)

  const end=bay(-71.79,41.83,south)
  bands(m,end,18.62,16.87)
  for(let i=-3;i<=3;i++)stillWindows(m,end,i*2.17,true)
  for(const s of [-1,1])oculus(m,end,s*8.28,14.43,.072,.74)
  const back=bay(-80.08,-9.39,north)
  bands(m,back,36.97,16.87)
  for(let i=0;i<11;i++)stillWindows(m,back,(i-5)*3.13)
  const westFace=bay(-98.55,.88,west)
  bands(m,westFace,20.54,16.87)
  for(const i of [-5.45,0,5.45])stillWindows(m,westFace,i)
  const rear=bay(-81.08,26.51,west)
  bands(m,rear,30.64,16.87)
  for(let i=0;i<8;i++)stillWindows(m,rear,(i-3.5)*3.42,true)

  // Low curved lecture room opening onto the pedestrian path.
  const arc=bay(-83.1,29.18,west)
  a.box(arc,0,1.89,-1.08,18.32,6.13,2.28,0x935446)
  for(let i=0;i<14;i++){
    const phi=(i+.5)*Math.PI/14-Math.PI/2
    const f=frame(arc,Math.sin(phi)*9.063,Math.cos(phi)*9.063,phi)
    const w=2*9.063*Math.tan(Math.PI/28)
    a.wall(f,0,-1,0,w,5.91,oldBrick)
    m.window(f,0,.99,w-.48,2.21,'dark')
    t.box(f,0,4.56,.081,w+.047,.139,.21,stone)
    a.quad(f(-w/2,4.92),f(w/2,4.92),arc(0,4.92),arc(0,4.92),0x8d8375)
  }
  t.box(origin,-80.2,20.7,.82,14.11,1.02,1.8,slate)
  t.box(origin,-80.2,21.24,.82,14.38,.18,2.22,white)
}

