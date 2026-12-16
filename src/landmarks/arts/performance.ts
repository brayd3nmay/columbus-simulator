import { bay, type Bay } from '../stadium/geometry'
import { type Site, concrete, east, iron, north, origin, south, steel, west, white, zinc } from './site'

// College Road faces, with projecting aluminum blades, two-storey lobbies
// and much quieter recessed clerestories above the rehearsal rooms.
const sheet=0x7f8d98, blade=0x9da7ae

function curtain(m:Site,f:Bay,start:number,end:number,y:number,top:number,n:number,
  middle:boolean,depth=0,first=false) {
  const w=(end-start)/n,h=top-y
  for(let i=0;i<n;i++){
    const x=start+(i+.5)*w
    const key=i%11===4?'shade':i%7===3?'clear':i%5===2?'studio':first?'lobby':'clear'
    m.skin.face(f,key,x,y,depth,w+.002,h)
    if(first)m.trim.box(f,x,y+3.11,depth+.045,w,.076,.106,steel)
  }
  for(let i=0;i<=n;i++) {
    const x=start+i*w
    const fin=middle&&i>1&&i<n-1&&Math.abs(i-n*.54)>1.8
    const pier=first&&i%3===0
    const d=fin?.47:pier?.33:.1
    m.trim.box(f,x,y+h/2,depth+d/2,i===0||i===n?.16:fin?.28:pier?.19:.067,h,d,fin?blade:steel)
    if(fin)m.trim.box(f,x-.095,y+h/2,depth+.474,.045,h,.04,0xb4bac1)
  }
  for(const [k,r] of [[y,.095],[top,.105]])m.skin.box(f,(start+end)/2,k,depth+.02,end-start+.094,r,.14,steel)
}

function ribbon(m:Site,f:Bay,start:number,end:number,y:number,proj:number) {
  const w=end-start
  m.skin.box(f,start+w/2,y,proj/2-.12,w+.14,.64,proj+.31,sheet)
  m.trim.box(f,start+w/2,y-.291,proj+.058,w+.21,.114,.083,steel)
  const n=Math.ceil(w/2.1)
  for(let i=1;i<n;i++)m.trim.panel(f,start+i*w/n,y,proj+.057,.023,.49,steel)
}

function frontage(m:Site,x:number,a:number,b:number,high:number,music:boolean){
  const f=bay(x,0,west),n=Math.round((b-a)/1.82)
  const y=7.23,upper=12.31
  const recessed=music?.87:.18
  curtain(m,f,a,b-(music?3.74:0),-.75,y,n-2,false,-recessed,true)
  curtain(m,f,a,b,y,upper,n,true)
  ribbon(m,f,a,b,y,.56)
  ribbon(m,f,a,b,upper,.55)
  m.skin.box(f,(a+b-(music?3.74:0))/2,-.2,-recessed,b-a-(music?3.74:0),.89,.18,0x3d444d)
  if(high>a){
    curtain(m,f,a+.28,high,upper,15.54,Math.round((high-a)/1.85),false,-.71)
    ribbon(m,f,a,high,15.6,.18)
    m.skin.box(f,(a+high)/2,15.71,-2.3,high-a,.22,4.32,0xb7babe)
    m.skin.box(f,high+.02,13.94,-2.16,.2,3.39,4.38,sheet)
  }
  if(high<b)m.skin.box(f,(b+high)/2,12.51,-3.35,b-high,.18,6.62,0xbabbbc)
  for(const z of music?[93.2,111.83,144.52,170.08]:[16.55,48.52]){
    m.entrance(f,z,.045,-recessed,2.54,true)
    for(const s of [-1,1])m.trim.face(f,music?'poster2':'poster',z+s*2.34,.84,.042-recessed,.97,1.67)
  }
}

function topFloor(m:Site,f:Bay,a:number,b:number,y:number,h:number) {
  const w=b-a,n=Math.round(w/2.15)
  m.skin.panel(f,(a+b)/2,y+h/2,.058,w+.23,h+.27,iron)
  curtain(m,f,a,b,y,y+h,n,false,.095)
  m.trim.box(f,(a+b)/2,y+h+.07,.2,w+.28,.125,.33,steel)
}

function brickBays(m:Site,f:Bay,start:number,end:number,n:number,low=true){
  const w=(end-start)/n
  for(let i=0;i<n;i++){
    const x=start+(i+.5)*w
    if(low){
      m.window(f,x,.56,w*.63,6.54,i%3===1?'clear':'studio',.076,false)
      m.trim.box(f,x,3.56,.13,w*.62,.13,.11,steel)
    }
    m.window(f,x,9.25,w*.61,3.47,i%4===2?'shade':'clear',.076,false)
    for(const s of [-1,1])m.trim.box(f,x+s*w*.307,10.89,.14,.089,3.72,.27,0x7f4634)
    m.trim.box(f,x,12.79,.13,w*.68,.104,.31,0x4c3f3e)
  }
}

export function theatre(m:Site){
  const a=m.skin,t=m.trim
  m.mass(-25.1,6.92,10.65,71.83,21.12)
  m.mass(10.65,6.97,14.15,34.86,21.13)
  m.mass(10.68,34.9,14.62,67.62,16.48,0xf5e8de)
  m.mass(-24.15,2.45,14.08,6.94,7.19,0xe3d1c2)
  m.mass(14.14,19.4,15.43,34.87,15.44,0xeee1d9)
  m.cap(-25.1,7,10.65,71.83,21.12,white)
  m.cap(10.71,34.94,14.62,67.6,16.48,sheet)
  m.plant(7.59,25.48,21.15,11.8,16.02,4.49)
  m.plant(-5.63,58.46,21.15,11.36,13.18,2.78)
  const ff=bay(0,71.83,south)
  brickBays(m,ff,-14.49,8.72,6)
  topFloor(m,ff,-24.27,10.5,15.66,3.03)
  topFloor(m,bay(-25.1,0,west),8.7,71.74,15.84,2.96)
  frontage(m,-28.86,13.12,75.61,73.64,false)

  // Glazed south entry faces its companion across the shared brick walk.
  const front=bay(0,75.61,south)
  curtain(m,front,-28.81,-18.72,-.42,7.22,6,false,-.18,true)
  curtain(m,front,-28.81,-18.72,7.28,12.37,6,false)
  for(const y of [7.23,12.3]){
    ribbon(m,front,-28.83,-18.73,y,.56)
    ribbon(m,bay(-18.72,0,east),-75.62,-71.77,y,.54)
  }
  for(const y of [7.23,12.3]){
    a.box(origin,-29.08,y,75.85,.53,.636,.551,sheet)
    a.box(origin,-18.48,y,75.85,.53,.636,.551,sheet)
  }
  const edge=bay(-18.72,0,east)
  curtain(m,edge,-75.61,-71.8,-.75,7.28,2,false,0,true)
  curtain(m,edge,-75.61,-71.8,7.29,12.35,2,false)
  m.entrance(front,-20.44,.04,-.18,2.5,true)
  t.face(ff,'theatre',-16.69,3.37,.16,3.06,.85)
  a.box(origin,-23.74,12.47,73.39,10.25,.21,4.42,0xb3b4b5)
  a.box(origin,-26.66,13.94,73.61,4.12,3.08,.12,steel)
  const back=bay(0,2.45,north)
  for(const x of [-7.1,3.2,14.11]) {
    t.face(back,'vent',x,0,.07,5.66,4.45,0xacaeaf)
    t.box(back,x,4.59,.3,6.04,.24,.78,zinc)
  }
  m.entrance(back,20.61,0,.045)
  brickBays(m,bay(0,6.92,north),-9.3,19.9,7,false)
  curtain(m,bay(-28.86,13.1,north),-3.83,0,-.4,15.41,3,false)
  const eastSide=bay(14.62,0,east)
  brickBays(m,eastSide,-67.32,-36.16,8)
  m.entrance(eastSide,-45.54,.1,.105,2.45,true)
  const lift=bay(15.43,0,east)
  t.face(lift,'vent',-26.75,4.94,.04,9.55,7.22)
  m.entrance(lift,-31.48,0,.065,2.29,true)
  topFloor(m,bay(14.15,0,east),-34.46,-7.98,16.27,2.32)
}

export function music(m:Site){
  const a=m.skin,t=m.trim
  // The taller new volume sits alongside the retained concrete auditorium.
  m.mass(-24.9,90.71,-3.95,142.92,22.2)
  m.mass(-3.95,115.05,3.04,142.95,22.19)
  m.mass(-3.9,90.75,8.62,115.1,17.04,0xfcece2)
  m.mass(3.04,115.12,8.49,142.88,16.98,0xf1e1d6)
  m.mass(8.42,130.05,12.4,143,12.3,0xf5e0d0)
  m.cap(-24.9,90.71,-3.95,142.92,22.2,white)
  m.cap(-3.89,90.74,8.62,115.04,17.04,concrete)
  m.plant(-9.7,135.1,22.28,5.27,10.51,3.04)
  m.plant(1.41,104.72,17.1,6.99,7.52,2.23)
  topFloor(m,bay(-24.9,0,west),91.16,142.4,16.42,2.99)
  frontage(m,-29.87,88.81,175.22,142.73,true)
  const northFace=bay(0,90.71,north)
  brickBays(m,northFace,-7.73,19.93,7)
  topFloor(m,northFace,4.28,24.9,16.31,2.95)
  const northCorner=bay(0,88.81,north)
  curtain(m,northCorner,20.1,29.82,-.6,7.16,5,false,-.82,true)
  curtain(m,northCorner,20.1,29.82,7.23,12.3,5,false)
  curtain(m,northCorner,24.54,29.1,12.34,15.5,3,false,-.78)
  for(const y of [7.22,12.28])ribbon(m,northCorner,20.13,29.82,y,.52)
  curtain(m,bay(-20.1,0,east),-90.77,-88.81,-.66,12.34,1,false)
  m.entrance(northCorner,26.94,.01,-.81,2.6,true)
  brickBays(m,bay(8.62,0,east),-128.52,-91.33,9)
  t.face(northFace,'timashev',12.48,3.31,.18,3.02,.81)
  m.mass(-24.87,142.88,-13.14,167.94,10.91)
  m.mass(-24.8,167.98,-14.4,177.42,17.29)
  a.box(origin,-.96,4.42,173.1,26.88,12.83,9.46,slab)
  m.cap(-24.8,168,-14.4,177.39,17.29,sheet)
  // Metal-wrapped second floor cantilevers beyond the lobby's glass doors.
  const cantilever=bay(0,175.24,south)
  curtain(m,cantilever,-29.87,-24.79,7.28,12.3,3,false)
  for(const y of [7.24,12.32])ribbon(m,cantilever,-29.89,-24.77,y,.53)
  for(const y of [7.24,12.32])a.box(origin,-30.1,y,175.46,.52,.635,.57,sheet)
  a.box(origin,-27.34,7.18,173.34,5.03,.22,3.86,steel)
  a.box(origin,-27.34,12.4,173.34,5.03,.2,3.91,0xa5a7aa)
  for(const x of [-29.14,-27.44,-25.7])for(const z of [172.31,174.33]){
    t.top(origin,x,z,7.054,.27,.27,iron)
    t.top(origin,x,z,7.044,.19,.19,0xffffff,'lamp')
  }
  curtain(m,bay(0,171.46,south),-29.07,-24.74,-.65,7.23,2,false)
  m.entrance(bay(0,171.46,south),-26.78,-.04,.03,2.58,true)
  const end=bay(0,177.42,south)
  for(const x of [-19.7,-16.77]){
    m.window(end,x,.95,1.84,10.63,'studio',.068,false)
    t.box(end,x,5.28,.15,1.91,1.46,.22,steel)
  }
  t.panel(bay(-24.8,0,west),175.14,1.92,.059,3.12,.95,0x914e37)
  t.face(bay(-24.8,0,west),'timashev',175.14,1.5,.083,2.97,.82)
  // The original cast-concrete south screen and lower projecting gallery
  // remain exposed between the new music wing and the Wexner Center.
  const auditorium=bay(0,177.83,south)
  a.box(auditorium,-3.83,7.6,.13,21.12,5.71,.31,slab)
  a.panel(auditorium,-3.86,8.51,.305,20.04,1.04,0x514337)
  a.box(auditorium,-3.83,10.65,.2,21.14,.46,.47,0xb5a898)
  for(let j=0;j<24;j++)a.box(auditorium,-13.87+j*.87,8.51,.42,.319,1.12,.41,slab)
  for(let j=0;j<4;j++){
    a.face(auditorium,'clear',-11.73+j*5.17,-.47,.075,4.99,5.31,0xa39c92)
    a.box(auditorium,-14.31+j*5.17,2.27,.22,.42,5.48,.46,slab)
  }
  const lower=bay(0,180.23,south)
  a.box(lower,-3.66,3.4,-1.1,16.95,1.11,2.69,0xb5a38d)
  a.box(lower,-11.68,1.21,-1.17,.81,3.53,2.59,slab)
  for(let j=0;j<3;j++){
    const x=-8.47+j*5.23
    a.face(lower,'clear',x,.26,-.41,4.69,2.71,0x877f78)
    a.box(lower,x+2.62,1.16,-.36,.52,3.76,.95,slab)
    a.box(lower,x,.57,-.19,4.81,1.35,.59,0xb2a18f)
  }
  t.box(lower,-3.71,2.91,.232,16.84,.11,.12,0x958977)
  for(let j=0;j<8;j++)t.panel(lower,-11.67+j*2.17,3.41,.256,.03,1.04,0x91867b)
  weigel(m)
}

const slab=0xc7b8a2
function weigel(m:Site){
  const a=m.skin,t=m.trim
  a.box(origin,8.53,6.48,156.63,43.27,16.89,23.62,0xa09689)
  a.box(origin,5.42,14.96,156.63,36.98,.13,23.67,0xadaca8)
  // Follow the dogleg along the shared Wexner property line. The north
  // wall is angled to meet the older city grid at the end of the center.
  const corner=[[12.65,104.33],[33.29,108.78],[33.29,119.62],[24.61,115.45],[12.65,115.09]]
  for(let j=0;j<corner.length;j++){
    const [x,z]=corner[j],[u,v]=corner[(j+1)%corner.length]
    a.quad([x,-2,z],[u,-2,v],[u,8.03,v],[x,8.03,z],slab)
    a.quad([x,8.03,z],[u,8.03,v],[24.34,8.03,112.32],[24.34,8.03,112.32],0xb7b6ae)
    t.bar([x,8.14,z],[u,8.14,v],.104,slab)
  }
  for(const [lo,z,hi,end,h] of [[12.52,119.42,25.84,144.85,8.09],
    [13.39,168.43,33.34,183.58,7.25],[30.16,142.01,33.35,168.45,8.05]]){
    a.box(origin,(lo+hi)/2,(h-2)/2,(z+end)/2,hi-lo,h+2,end-z,0xb5ae9e)
    a.top(origin,(lo+hi)/2,(z+end)/2,h+.035,hi-lo,end-z,0xb7b6ae)
    m.cap(lo,z,hi,end,h,slab)
  }
  // The path behind the recital hall turns east to the service entrance.
  a.box(origin,24.86,3.19,117.63,2.07,8.32,5.37,concrete)
  const service=bay(23.825,117.19,west)
  m.entrance(service,0,.13,.023,2.24,true)
  m.plaque(service,'weigel',1.73,1.78,.089,.8)
  for(const f of [bay(12.68,115.1,-.0295),bay(23.825,119.42,north)]){
    t.box(f,5.53,.12,.063,11.06,.72,.17,0x8d877d)
    t.box(f,5.53,3.39,.078,11.07,.12,.21,0xb1a69a)
    for(let i=0;i<5;i++)t.panel(f,.82+i*2.33,3.67,.041,.024,7.68,0x867e74)
    t.box(f,9.41,3.18,.158,.16,7.21,.16,zinc)
    t.face(f,'vent',5.68,4.74,.062,2.81,1.52,0xb1b0ae)
    t.box(f,4.23,2.79,.179,.57,.16,.28,iron)
    t.face(f,'lamp',4.23,2.718,.327,.54,.073)
  }
  t.face(service,'vent',0,4.59,.034,2.63,1.18)
  m.entrance(bay(10.46,130.05,north),0,.09,.051,2.13)
  for(const z of [110.44,124.42,128.04])t.face(bay(12.5,0,west),'vent',z,1.39,.067,2.59,3.12)
  for(const [f,bounds] of [[bay(0,168.55,south),[4.62,29.97]],[bay(30.16,0,east),[-168.54,-144.89]]] as [Bay,number[]][]){
    const [l,r]=bounds
    a.box(f,(l+r)/2,11.68,.146,r-l,6.75,.47,slab)
    a.panel(f,(l+r)/2,12.24,.42,r-l-1.13,1.75,0x3c3431)
    for(let x=l+.61;x<r-.3;x+=.81)t.box(f,x,12.24,.51,.3,1.85,.27,slab)
    const span=(r-l)/4
    for(let i=0;i<4;i++){
      const x=l+span*(i+.5)
      a.face(f,'clear',x,-.68,.085,span-.41,9.06,0x958e89)
      a.box(f,x-span/2,3.34,.36,.58,10.15,.86,slab)
    }
    a.box(f,r-.25,3.21,.37,.62,10.54,.87,slab)
  }
  m.entrance(bay(0,177.83,0),8.56,-.31,.04,2.3)
}

