import { door, type Palette, print, windowBay } from './glass'
import type { Front } from './mesh'

const wood=0x68432e,black=0x251e20,cream=0xfceacf,red=0xd51c2a

// Lane Avenue's red and white barrel canopy and the small round-headed
// windows above it. Photo in https://stepoutcolumbus.com/best-bars-to-watch-ohio-state-football-in-central-ohio/
export function varsity(f:Front,p:Palette){
  const l=-5.23,r=7.08
  f.tile(l,r,0,9.2,.045,p.brick,3.14,2.8)
  const window=p.art(124,208,(c,w,h)=>{
    c.fillStyle='#261812'
    c.beginPath()
    c.moveTo(0,h)
    c.arc(w/2,w/2,w/2,Math.PI,2*Math.PI)
    c.lineTo(w,h)
    c.fill()
    c.fillStyle='#4f6a7f'
    c.beginPath()
    c.arc(w/2,w/2,w*.39,Math.PI,2*Math.PI)
    c.lineTo(w*.89,105)
    c.lineTo(w*.11,105)
    c.fill()
    c.fillStyle='#314254'
    c.fillRect(13,113,w-26,83)
  })
  for(const x of [-3.26,-1.81,.83,3.47,4.92]){
    f.face(x-.562,x+.562,5.40,7.30,.089,window,-.31)
    f.box(x-.61,x+.61,5.33,5.41,.22,0x694336)
  }
  const roof=p.art(256,128,(c,w,h)=>{
    c.fillStyle='#3b4234'
    c.fillRect(0,0,w,h)
    for(let i=0;i<15;i++){
      c.fillStyle=i%2?'#798465':'#838a66'
      c.fillRect(0,i*9,w,5)
    }
    for(let i=0;i<14;i++){
      c.fillStyle='#4e573d'
      c.fillRect(i*19,0,2,h)
    }
  })
  for(let i=0;i<5;i++){
    const x=l+i*(r-l)/5
    f.quad([x,7.85,.68],[x+(r-l)/5,7.85,.68],[x+(r-l)/5,9.23,.07],[x,9.23,.07],roof)
  }
  f.box(l,r,7.78,7.88,.73,0x504d3b)
  for(const s of [-1,1]){
    const a=s<0?l+.49:1.06,b=s<0?-1.06:r-.49
    f.box(a,b,.028,1.13,.188,0xc3b49c)
    windowBay(f,a,b,1.16,2.88,p.sports,4,black,-.82)
  }
  door(f,p,'278','Varsity Club',wood)
  const sign=p.art(544,112,(c,w,h)=>{
    print(c,'Varsity Club',w/2,h/2,495,85,'#f42739','bold 100px Georgia','#691019')
  })
  f.box(-2.62,2.64,4.44,4.48,.25,0x673026)
  f.face(-2.75,2.75,4.02,5.14,.28,sign,1.13)
  const year=p.art(176,68,(c,w,h)=>{
    c.fillStyle='#e8bc70'
    c.fillRect(0,0,w,h)
    print(c,'EST. 1959',w/2,h/2,146,28,'#44291f','bold 100px Georgia')
  })
  f.face(2.90,4.34,4.27,4.83,.23,year,.57)
  const awning=p.art(640,64,(c,_w,h)=>{
    for(let i=0;i<40;i++){
      c.fillStyle=i%2?'#fff7e6':'#ed2439'
      c.fillRect(i*16,0,16,h)
      c.fillStyle='#53222355'
      c.fillRect(i*16,0,1,h)
    }
  })
  for(let i=0;i<10;i++){
    const a=i*Math.PI/20,b=a+Math.PI/20
    const y=2.88+.99*Math.cos(a),t=2.88+.99*Math.cos(b)
    const z=.06+1.58*Math.sin(a),d=.06+1.58*Math.sin(b)
    const section={...awning,y:awning.y+(9-i)*awning.h/10,h:awning.h/10}
    f.quad([l,t,d],[r,t,d],[r,y,z],[l,y,z],section,.21)
    for(const x of [l,r]) f.quad([x,2.87,z],[x,2.87,d],[x,t,d],[x,y,z],red,.21)
  }
  f.box(l,r,2.78,2.88,1.66,red,.08,.36)
  for(let i=0;i<9;i++){
    const x=l+.72+i*1.36
    f.box(x-.021,x+.021,3.99,4.04,.88,black)
    f.box(x-.098,x+.098,3.95,4.06,.98,black,.78)
    f.face(x-.077,x+.077,3.92,3.97,.99,0xffd38b,2.8)
  }
}

// Frambes Avenue. Stone apron and rail kept close to the wall so the
// approach is at sidewalk level. https://www.outrinn.com/
export function outRInn(f:Front,p:Palette){
  const l=-4.10,r=5.49
  f.tile(l,r,0,8.19,.04,p.red,3.02,2.8)
  for(const x of [-3.02,-1.29,1.68,3.91]){
    f.box(x-.34,x+.34,5.05,5.85,.12,0x8b3332)
    f.face(x-.24,x+.24,5.14,5.76,.143,0x2e1920,.32)
    f.box(x-.38,x+.38,5.76,5.87,.211,0xb34a42)
  }
  for(const u of [-2.16,2.54]){
    f.box(u-1.8,u+1.8,6.42,7.21,.08,0x983e3f)
    f.quad([u-2.1,6.87,.081],[u+2.1,6.87,.081],[u+.004,8.61,.081],[u-.004,8.61,.081],0x983e3f)
    windowBay(f,u-.61,u+.61,6.56,7.42,p.pane,2,cream,-.23)
    for(const s of [-1,1]){
      const x=u+2.1*s
      f.quad([u,8.39,.43],[x,6.65,.43],[x,6.87,.43],[u,8.61,.43],0xc7bdb2)
      f.quad([u,8.61,.43],[x,6.87,.43],[x,6.87,.05],[u,8.61,.05],0x69615c)
      f.box(x-.25,x+.25,6.51,6.72,.48,0x7d7979)
    }
  }
  f.box(l,r,.08,3.66,.10,0x5d3329)
  for(let i=0;i<19;i++)f.face(l,r,.21+i*.177,.244+i*.177,.12,0x382620)
  door(f,p,'20','Out-R-Inn',wood,1.34)
  const badge=p.art(384,168,(c,w,h)=>{
    c.fillStyle='#e3dbb6'
    c.fillRect(0,0,w,h)
    print(c,'Out-R-Inn',w/2,57,333,68,'#382114','bold 100px Georgia')
    print(c,'20 E. FRAMBES',w/2,124,208,22,'#5b3824')
    c.strokeStyle='#744e37'
    c.lineWidth=4
    c.strokeRect(7,7,w-14,h-14)
  })
  const poster=p.art(256,216,(c,w,h)=>{
    c.fillStyle='#20325b'
    c.fillRect(0,0,w,h)
    print(c,'A University',w/2,67,234,55,'#ffedcb','bold 100px Georgia')
    print(c,'Tradition',w/2,138,205,51,'#ffedcb','bold 100px Georgia')
    print(c,'SINCE   1969',w/2,190,146,18,'#ffc956')
  })
  const specials=p.art(168,226,(c,w,h)=>{
    c.fillStyle='#f5c25f'
    c.fillRect(0,0,w,h)
    print(c,'MUG',w/2,48,132,53,'#89282a','900 100px Arial')
    print(c,'NITE',w/2,113,132,53,'#89282a','900 100px Arial')
    print(c,'OUT-R-INN',w/2,184,133,20,'#231714')
  })
  for(const s of [-1,1]){
    const a=s<0?l+.12:1.05,b=s<0?-1.03:r-.12
    windowBay(f,a,b,1.13,2.93,p.bar,3,wood,-.94)
    f.tile(a,b,.01,.68,.28,p.fieldstone,3.25,1.55)
    f.box(a,b,.68,.76,.327,0x9e9277)
    f.box(a,b,1.01,1.10,.351,0x7a573d,.19)
    for(const x of [a+.06,b-.07,(a+b)/2])f.box(x-.054,x+.054,.67,1.1,.325,wood)
  }
  f.face(-3.52,-1.65,1.29,2.73,.205,poster,.69)
  f.face(1.33,2.28,1.31,2.73,.205,specials,.62)
  f.face(2.65,5.03,1.46,2.61,.202,badge,.59)
  f.face(-.461,.461,2.46,2.87,.214,p.open,1.26)
  f.quad([l,3.12,1.84],[r,3.12,1.84],[r,4.30,.08],[l,4.30,.08],0x838482,.16)
  for(const x of [l,r])f.quad([x,2.89,.04],[x,2.89,1.84],[x,3.12,1.84],[x,4.30,.04],0x713339)
  f.box(l,r,2.79,3.12,1.84,0x972331,.13,.24)
  const text=p.art(576,64,(c,_w,h)=>{
    print(c,'OUT-R-INN',96,h/2,175,41,'#f7ecd1','bold 100px Georgia')
    print(c,'EST.   1969',295,h/2,112,24,'#f7ecd1','bold 100px Georgia')
    print(c,'PIZZA   •   SUBS',470,h/2,177,32,'#f7ecd1','bold 100px Georgia')
  })
  f.face(l+.16,r-.16,2.793,3.115,1.86,text,1.55)
  f.quad([-3.27,3.29,1.59],[-.69,3.29,1.59],[-.69,4.16,.32],[-3.27,4.16,.32],badge,.43)
}
