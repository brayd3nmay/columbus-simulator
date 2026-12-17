import { concrete, east, iron, north, origin, slate, steel, stone, west, white, zinc } from '../arts/site'
import { bay, type Bay } from '../stadium/geometry'
import type { Parcel, Plate } from './shell'

const deck=0xbbb8b1,underside=0x8b887f,shadow=0x333339,apron=0x99968e
type Structure='standard'|'unionNorth'|'lane'
const spacing={standard:3.01,unionNorth:2.72,lane:3.06}
const finishes=[0x8c4843,0x7e858a,0x4f5360,0xa7a6a0,0x374860]

function parked(m:Parcel,f:Bay,x:number,y:number,v:number,i:number) {
  const t=m.trim,paint=finishes[i%finishes.length]
  t.panel(f,x,y+.84,v,1.812,.493,paint)
  t.panel(f,x,y+1.231,v,1.41,.337,0x2d3944)
  t.panel(f,x,y+1.439,v,1.462,.087,paint)
  t.panel(f,x,y+.862,v+.017,.361,.131,concrete)
  for(const sign of [-1,1])t.panel(f,x+sign*.727,y+.927,v+.016,.234,.093,0xc33a34)
}

// Low vertices follow the same grade as the existing service roads.
function paving(m:Parcel,f:Bay,x:number,z:number,w:number,l:number,lanes=0){
  const rows=Math.ceil(l/2.37),cols=Math.ceil(w/2.37)
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    m.skin.top(f,x+w*((i+.5)/cols-.5),z+l*((j+.5)/rows-.5),lanes?.061:.047,w/cols,l/rows,
      lanes?0x747373:0x555358)
  }
  for(let i=1;i<lanes;i++){
    const u=x+w*(i/lanes-.5)
    for(let j=0;j<rows;j++)m.skin.top(f,u,z+l*((j+.5)/rows-.5),.081,.089,l/rows,0xecc973)
  }
}

// Each strip is a real ramp, including the soffits. Only the exposed
// multi-storey perimeter needs columns and lights. Hide the dark central
// volume behind the first row so the decks retain depth at pedestrian level.
function ramp(m:Parcel,f:Bay,left:number,right:number,back:number,front:number,
  low:number,high:number,n:number,outer:number,structure:Structure='standard',striped=true) {
  const a=m.skin,t=m.trim,w=right-left,l=front-back
  const h=(u:number)=>low+(high-low)*(u-left)/w
  const at:Bay=(u,y,v=0)=>f(u,h(u)+y,v)
  const step=spacing[structure],lane=structure==='lane'
  const edge=lane?.49:1.11
  const tint=lane?0x858587:deck
  const end=(u:number,y:number)=>f(u,h(u)+y,outer<0?back:front)
  for(let j=0;j<n;j++){
    const y=-step*j
    a.top(at,(left+right)/2,(front+back)/2,y,w,l,j===0?tint:apron)
    a.top(at,(left+right)/2,(front+back)/2,y-.27,w,l,underside)
    if(outer>=0)a.panel(at,(left+right)/2,y-.141,back,w,.282,concrete)
    if(outer<=0)a.panel(at,(left+right)/2,y-.141,front,w,.282,concrete)
    for(const u of [left,right])a.quad(at(u,y,back),at(u,y,front),at(u,y-.276,front),at(u,y-.276,back),concrete)
    if(outer){
      const lip=y-.27+edge
      a.quad(end(left,y-.27),end(right,y-.27),end(right,lip),end(left,lip),stone)
      t.bar(end(left,lip),end(right,lip),.053,concrete)
      t.bar(end(left,y-.289),end(right,y-.289),.033,underside)
      const bays=Math.max(1,Math.round(w/7.7))
      for(let i=0;i<bays;i++){
        const u=left+(i+.5)*w/bays,v=outer===1?front-3.41:back+3.41
        t.face(at,lane&&j%2===1?'cool':'lamp',u,y-.61,v,1.42,.082)
        t.top(at,u,v,y-.304,1.46,.21,0xffffff,'lamp')
        if(j>0&&(i+j)%3!==0)parked(m,at,u+.19,y,v+outer*1.93,i+j*2)
      }
    }
  }
  // Stalls follow the gradient. Angled stripes distinguish Lane Avenue.
  if(striped){
    const count=Math.floor((w-1.1)/2.63)
    for(const side of [-1,1]){
      const v=side===1?front-.39:back+.39
      for(let i=0;i<=count;i++){
        const u=(right+left)/2+(i-count/2)*2.63
        const shift=lane?side*.93:0
        t.quad(at(u-shift*.5,.047,v),at(u+.086-shift*.5,.047,v),
          at(u+.086+shift*.5,.047,v-side*5.21),at(u+shift*.5,.047,v-side*5.21),lane?0xe3bc61:white)
      }
    }
  }
  if(outer){
    const v=outer<0?back+.49:front-.49,piers=Math.max(1,Math.round(w/8.7))
    for(let i=0;i<=piers;i++){
      const u=left+.39+(w-.78)*i/piers
      a.box(f,u,h(u)*.5-.7,v,.53,h(u)+1.16,.57,concrete)
    }
    if(structure!=='unionNorth')m.rail(at,(right+left)/2,edge-.27,outer<0?back+.18:front-.18,w,.82,steel,Math.ceil(w/1.96))
  }
}

function endFace(m:Parcel,f:Bay,x0:number,x1:number,roof:number,levels:number,structure:Structure='standard') {
  const a=m.skin,t=m.trim,w=x1-x0,x=(x0+x1)*.5,n=Math.max(2,Math.round(w/8.3))
  const thick=structure==='lane'?.48:1.16
  for(let k=0;k<levels;k++){
    const y=roof-spacing[structure]*k
    a.box(f,x,y+thick/2-.284,-.075,w,thick,.38,stone)
    t.panel(f,x,y-.328,.103,w,.095,underside)
    t.box(f,x,y+thick-.269,-.07,w,.089,.395,concrete)
    for(let i=0;i<n;i++){
      const u=x0+w*(i+.5)/n
      t.face(f,'lamp',u,y-.611,-2.71,1.46,.087)
      if(k>0&&(i+k)%4!==0)parked(m,f,u+.71,y,-1.56,i+k)
    }
  }
  for(let i=1;i<n;i++){
    const u=x0+w*i/n
    if(structure==='unionNorth')a.column(f,u+(u>0?1.87:-1.87),-1.25,-.93,.274,roof+1.28,concrete)
    else a.box(f,u,roof*.5-.79,-.53,.51,roof+1.5,.61,concrete)
  }
  if(structure!=='unionNorth')m.rail(f,x,roof+thick-.269,-.111,w,.82,steel,Math.ceil(w/1.96))
}

function highMast(m:Parcel,x:number,z:number,y:number){
  const t=m.trim
  t.box(origin,x,y+2.23,z,.127,4.51,.127,steel)
  t.box(origin,x,y+4.54,z,1.26,.093,.12,zinc)
  for(const s of [-1,1]) {
    t.box(origin,x+.59*s,y+4.61,z,.48,.144,.32,steel)
    t.top(origin,x+.59*s,z,y+4.522,.476,.319,white,'cool')
  }
}

function gate(m:Parcel,f:Bay,x:number,n:number,label:Plate,y=0,sign=3.36){
  const a=m.skin,t=m.trim,pitch=3.74,w=n*pitch
  a.box(f,x,sign,-.29,w+.33,.89,.93,concrete)
  m.sign(f,label,x,sign,.232,Math.min(7.62,w-.17),.696)
  for(let i=0;i<=n;i++){
    const u=x+w*(i/n-.5)
    t.box(f,u,y-.195,.26,.72,.68,2.68,concrete)
    t.box(f,u,y+.84,.657,.45,1.52,.42,steel)
    t.panel(f,u,y+1.26,.872,.34,.278,iron)
    t.face(f,'cool',u,y+1.234,.894,.21,.109)
    t.box(f,u,y+.144,1.445,.59,.119,.221,0xedbc4b)
    if(i===n)continue
    const center=u+pitch*.5
    t.box(f,center,y+.94,.48,pitch-.55,.093,.071,white)
    for(let j=-2;j<=2;j++)t.panel(f,center+j*.68,y+.94,.52,.282,.091,0xac3229)
    m.sign(f,i===0&&n>1?'exit':'open',center,sign-.735,.168,1.51,.391)
    t.box(f,center,sign-1.08,-3.18,1.91,.114,.24,iron)
    t.face(f,'cool',center,sign-1.127,-3.031,1.81,.096)
  }
}

function staircase(m:Parcel,f:Bay,x:number,d:number,w:number,h:number,n:number){
  const a=m.skin,t=m.trim
  a.box(f,x,h*.5-.6,d-2.54,w,h+1.1,5.1,steel)
  for(let j=0;j<n;j++){
    const y=j*h/n
    for(let i=0;i<5;i++)a.face(f,i===2?'studio':'clear',x+w*((i+.5)/5-.5),y,d+.031,w/5,h/n)
    a.box(f,x,y,d+.063,w+.04,.561,.15,concrete)
    for(const s of [-1,1]){
      const face:Bay=(u,v,k=0)=>f(x+s*(w*.5+k),v,d-2.55-s*u)
      m.bank(face,-2.51,2.51,y,h/n,.066,3)
      t.box(face,0,y,.074,5.1,.49,.161,slate)
    }
  }
  for(let i=0;i<=5;i++)t.box(f,x+w*(i/5-.5),h*.5,d+.154,.085,h,.089,zinc)
  a.box(f,x,h+.055,d-2.47,w+.43,.187,5.52,steel)
  m.entrance(f,x,-.078,d+.156,1.84,true)
}

export function unionNorth(m:Parcel){
  const a=m.skin,t=m.trim
  paving(m,origin,0,0,88.1,39.13)
  a.box(origin,0,5.22,0,77.2,13.77,29.51,shadow)
  ramp(m,origin,-43.96,43.94,-19.48,0,13.76,13.76,5,-1,'unionNorth')
  ramp(m,origin,-43.96,43.94,0,19.49,12.36,12.36,4,1,'unionNorth')
  for(const s of [-1,1]){
    const face=bay(s*43.96,0,s*east)
    endFace(m,face,-19.48,0,s===1?12.36:13.76,s===1?4:5,'unionNorth')
    endFace(m,face,0,19.48,s===1?13.76:12.36,s===1?5:4,'unionNorth')
    a.box(face,0,7.55,-2.786,5.61,17.67,5.76,0xb56f52)
    a.wall(face,0,-1.13,.119,5.64,17.54)
    t.box(face,0,16.47,-2.79,5.87,.166,5.91,concrete)
    for(const x of [-17,17])highMast(m,s*33.3,x,13.11-Math.sign(x)*.69)
  }
  for(const x of [-7.08,12.26]){
    m.mass(x-2.1,-5.94,x+2.1,5.39,16.36,0xffefe3,origin,.59)
    m.cap(x-2.1,-5.94,x+2.1,5.39,16.36,concrete)
  }
  const f=bay(-43.96,0,west)
  m.entrance(f,0,-.03,.13,1.83)
  paving(m,f,9.74,4.61,11.27,9.66,3)
  paving(m,f,-10.18,3.73,7.616,7.61,2)
  gate(m,f,9.74,3,'north',.096,4.528)
  m.entrance(bay(0,-19.48,north),23.8,-.032,-.08,1.91)
  for(const z of [-15,15])for(const x of [-10.91,13.32])highMast(m,x,z,z<0?13.76:12.36)
}

export function unionSouth(m:Parcel){
  const a=m.skin
  paving(m,origin,-2.81,1.91,85.94,55.57)
  a.box(origin,-2.8,7.19,1.89,75.15,16.16,45.62,shadow)
  ramp(m,origin,-45.71,-34.2,-25.76,-7.33,16.03,16.03,5,-1)
  ramp(m,origin,-34.2,-10.16,-25.76,-7.33,16.03,14.82,5,-1)
  ramp(m,origin,-10.16,22.88,-25.76,-7.33,17.86,16.03,5,-1)
  ramp(m,origin,22.88,40.05,-25.76,-7.33,16.03,16.03,5,-1)
  ramp(m,origin,-45.71,-26.7,-7.33,11.22,16.03,16.03,5,0)
  ramp(m,origin,-26.7,12.7,-7.33,11.22,16.03,18.23,5,0)
  ramp(m,origin,12.7,40.05,-7.33,11.22,16.03,16.03,5,0)
  ramp(m,origin,-45.71,40.05,11.22,29.54,16.03,16.03,5,1)
  const f=bay(-45.71,0,west),e=bay(40.05,0,east)
  endFace(m,f,-25.74,29.54,16.03,5)
  endFace(m,e,-29.54,25.74,16.03,5)
  staircase(m,f,-22.12,3.24,5.76,19.82,6)
  staircase(m,f,22.41,.76,6.63,19.24,6)
  a.box(f,-26.17,9.11,.991,2.48,20.85,3.83,zinc)
  staircase(m,e,-20.82,10.71,5.97,18.88,6)
  a.box(e,-20.82,9.08,2.59,5.88,19.58,6.16,steel)
  paving(m,f,3.11,4.01,23.48,8.43,4)
  paving(m,e,16.74,3.89,12.41,7.92,3)
  gate(m,f,3.14,4,'south',-.181,4.212)
  for(const x of [-26.94,22.72])gate(m,e,x,1,'park',.386,3.61)
  for(const x of [-35,-12.3,7.4,28.88])for(const z of [-7.18,11.56])highMast(m,x,z,z<0?16.045:16.054)
}

export function westLane(m:Parcel){
  const a=m.skin
  paving(m,origin,.03,0,51.58,56.47)
  a.box(origin,.02,2.32,.13,41.71,7.36,46.93,shadow)
  ramp(m,origin,-22.96,5.46,-28.11,-9.31,6.21,5.08,2,-1)
  ramp(m,origin,5.46,25.64,-28.11,-9.31,7.66,7.66,2,-1)
  ramp(m,origin,-25.71,-12.6,-9.31,9.73,6.21,6.21,2,0)
  ramp(m,origin,-12.6,9.88,-9.31,9.73,6.21,7.66,2,0)
  ramp(m,origin,9.88,25.64,-9.31,9.73,7.66,7.66,2,0)
  ramp(m,origin,-20.56,25.64,9.73,28.2,6.23,6.23,2,1)
  const e=bay(25.64,0,east),w=bay(-25.71,0,west)
  endFace(m,e,-28.17,-9.73,6.23,2)
  endFace(m,e,-9.73,28.17,7.66,2)
  endFace(m,w,-22.6,21.44,6.21,2)
  a.box(origin,-22.47,2.74,0,6.29,7.94,43.95,concrete)
  a.box(origin,-20.37,2.53,-18.73,5.12,7.26,18.53,concrete)
  a.box(origin,-18.37,2.62,18.92,4.32,7.21,18.31,concrete)
  paving(m,e,8.92,2.64,7.51,5.5,2)
  gate(m,e,8.92,2,'west',-.32,4.48)
  for(const x of [-15,16])for(const z of [-10,10])highMast(m,x,z,z>0||x<0?6.32:7.66)
}

function screens(m:Parcel,f:Bay,start:number,w:number,n:number){
  const t=m.trim
  for(let i=0;i<n;i++){
    const u=start+w*(i+.5)/n
    t.box(f,u,15,.32,.092,20.3,.132,zinc)
    for(let j=0;j<6;j++)if((i+2*j)%4<2){
      const y=5.21+3.09*j
      t.face(f,'screen',u,y,.46,w/n-.18,3.01,(i+j)%4===0?0xbbbcc3:0xe6e6df)
      t.box(f,u,y+.025,.481,w/n-.13,.059,.101,white)
      t.face(f,'lamp',u,y+.08,.49,w/n-.35,.095,0xcb4436)
    }
  }
}

export function laneGarage(m:Parcel){
  const a=m.skin,t=m.trim,axis=bay(0,0,west)
  paving(m,origin,0,4.54,70.44,58.73)
  a.box(origin,0,10.31,4.5,59.91,23.84,48.65,shadow)
  // Three longitudinal ramps use the z coordinate as their run.
  ramp(m,axis,-24.67,-14.65,-35.12,35.12,23.98,23.98,7,-1,'lane',false)
  ramp(m,axis,-14.65,15.19,-35.12,-17.35,23.98,22.41,7,-1,'lane')
  ramp(m,axis,-14.65,15.19,-17.35,17.35,23.98,25.41,7,0,'lane')
  ramp(m,axis,-14.65,15.19,17.35,35.12,23.98,22.41,7,1,'lane')
  ramp(m,origin,-35.12,35.12,15.19,33.82,25.41,25.41,7,1,'lane')
  const front=bay(0,33.82,0)
  for(const s of [-1,1]){
    const wall=bay(s*35.12,0,s*east)
    const center=-s*24.51
    endFace(m,wall,center-9.3,center+9.3,25.41,7,'lane')
    a.wall(wall,-s*4.59,-1.27,.091,58.45,6.44)
    for(let i=-3;i<=3;i++)m.window(wall,-s*4.19+6.55*i,1.14,2.02,2.13,'studio',.172,false)
    screens(m,wall,-s*1.78-26.88,53.76,18)
    t.box(wall,-s*4.59,5.11,.17,58.55,.19,.43,zinc)
    for(const z of [-14.31,-4,6.3,15.26])highMast(m,s*17.11,z,24+(z+14.31)*.0475)
  }
  a.box(origin,-23.25,11.22,-29.28,11.78,25.54,9.21,concrete)
  a.box(origin,32.38,11.21,-27.66,5.39,25.6,6.05,concrete)
  a.box(origin,-31.76,13.86,30.3,6.76,30.52,7.14,0x9d5d49)
  a.wall(front,-31.76,-1.35,.16,6.74,27.02)
  for(let j=0;j<6;j++)m.window(front,-31.6,1.47+4.07*j,2.49,2.6,j%3===0?'studio':'dark',.25)
  m.bank(front,-35.05,-28.4,25.84,3.14,.17,5,true)
  t.box(front,-31.76,29.13,-3.35,7.12,.22,7.34,zinc)
  m.entrance(front,-31.88,-.042,.242,1.83,true)
  a.wall(front,3.36,-1.55,.079,8.91,6.82)
  for(const x of [-27.91,-14.31,-8.76,-3.08,10.22,16.36,22.54,26.67,34.49]){
    a.box(front,x,1.86,-.192,1.04,6.59,.52,0xb76744)
    a.wall(front,x,-1.4,.11,1.13,6.52)
  }
  paving(m,front,-21.09,3.58,11.64,7.43,3)
  paving(m,front,30.63,3.57,7.56,7.42,2)
  gate(m,front,-21.09,3,'lane',-.16,4.24)
  gate(m,front,30.63,2,'park',0,4.25)
  m.entrance(front,3.4,-.04,.116,2.04,true)
  screens(m,front,-27.73,62.64,21)
}

