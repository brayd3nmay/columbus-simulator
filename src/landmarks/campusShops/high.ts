import { door, type Palette, print, windowBay } from './glass'
import type { Front } from './mesh'

const dark=0x282529,white=0xfff8e8,scarlet=0xe12230,sand=0xdac9ab,ivory=0xe9ddc5

// Buckeye Donuts and Moy's occupy one continuous buff masonry frontage.
// https://www.universitydistrict.org/good-ud/moys
export function moys(f:Front,p:Palette,width:number){
  const a=width/2+.034
  f.box(-a,a,0,8.205,.043,ivory)
  for(const y of [4.17,4.36,6.69,7.37,7.86,8.1])f.box(-a,a,y,y+.107,.215,ivory)
  const plaque=p.art(112,90,(c,w)=>{
    print(c,'燦記',w/2,20,62,27,'#ffe8c5','bold 100px serif')
    print(c,'飯店',w/2,48,62,27,'#ffe8c5','bold 100px serif')
    print(c,'1994',w/2,76,65,18,'#e73926')
  })
  for(const s of [-1,1]){
    const x=s*1.8
    windowBay(f,x-.55,x+.55,4.82,6.47,p.pane,1,sand,-.31)
    f.box(x-.53,x+.53,5.64,5.7,.16,ivory)
    // The southern door bears the address and restaurant name.
    f.face(x-.63,x+.63,.02,2.75,.065,dark)
    f.face(x-.48,x+.48,.41,2.36,.079,s>0?p.pane:0x332926,-.22)
    f.box(x+.34,x+.38,.99,1.38,.174,0xbaa27c)
    if(s>0)f.face(x-.28,x+.28,2.08,2.53,.129,plaque,.7)
    f.box(x-.59,x+.59,.01,.16,.349,0xbfb7aa)
    f.box(x-.54,x+.54,.16,.29,.215,0xb0a795)
    f.box(x-.68,x+.68,2.71,3.88,.27,sand)
    f.quad([x-.545,2.78,1.00],[x+.545,2.78,1.00],[x+.545,3.95,.27],[x-.545,3.95,.27],0xc22d43,.17)
    f.box(x-.545,x+.545,2.72,2.78,1.01,0x932333,.95,.3)
    for(const u of [x-.535,x+.535])f.box(u-.018,u+.018,2.74,2.78,.98,0xad9788,.15)
    const l=s<0?-a:2.41,r=s<0?-2.41:a
    f.box(l,r,0,4.15,.254,sand)
    for(let y=.45;y<4.09;y+=.397)f.face(l,r,y,y+.016,.259,0x87796c)
    const center=s*.63
    windowBay(f,center-.546,center+.546,.71,2.67,p.pane,1,sand,-.24)
    f.face(center-.476,center+.476,.81,s>0?1.58:2.59,.13,0xb1c7c3,.37)
    f.face(center-.545,center+.545,.015,.62,.147,p.mosaic)
    f.box(center-.574,center+.574,.62,.74,.241,ivory)
  }
  f.face(-.95,-.31,1.94,2.24,.136,p.open,1.34)
  const label=p.art(440,144,(c,w,h)=>{
    c.fillStyle='#f8e8ca'
    c.fillRect(0,0,w,h)
    print(c,"MOY'S",111,h/2,196,72,'#ae2229','bold 100px Georgia')
    print(c,'CHINESE',317,50,141,31,'#9c1623','bold 100px Georgia')
    print(c,'RESTAURANT',317,94,204,31,'#9c1623','bold 100px Georgia')
  })
  f.face(-1.198,1.198,3.2,4.1,.143,label,.43)
  for(const s of [-1,1]){
    const x=s*.63
    const letters=p.art(176,78,(c,w,h)=>{
      c.fillStyle='#16151a'
      c.fillRect(0,0,w,h)
      print(c,s<0?'燦 記':'飯 店',w/2,h/2,152,62,'#ecc178','bold 100px serif')
    })
    f.face(x-.516,x+.516,2.65,3.20,.13,letters,.36)
    f.box(x-.026,x+.026,2.63,3.20,.174,ivory)
  }
  f.box(-.141,.141,.018,3.20,.174,sand)
}

// Midway's two raised garage doors, red balcony frame, string bulbs and broad
// roof overhang at the corner of 13th. https://commons.wikimedia.org/wiki/File:Midway_on_High.jpg
export function midway(f:Front,p:Palette){
  const l=-7.46,r=10.58
  f.box(l,r,0,6.7,.037,white)
  f.box(l,r,2.88,3.78,.103,0xce1e2d)
  f.box(l-.12,r+.12,6.55,6.82,1.26,0x535458)
  f.box(l,r,6.53,6.62,1.24,white,.14)
  const logo=p.art(544,184,(c,w,h)=>{
    c.fillStyle='#fff8e8'
    c.fillRect(0,0,w,h)
    print(c,'MID',131,73,221,108,'#181616','100px Arial')
    print(c,'WAY',380,73,269,108,'#140f0f','900 100px Arial')
    c.fillStyle='#c0192b'
    c.beginPath()
    c.moveTo(25,134)
    c.lineTo(403,151)
    c.lineTo(403,162)
    c.lineTo(25,154)
    c.fill()
    print(c,'ON HIGH',459,154,98,19,'#181616')
  })
  f.face(-6.88,-1.91,4.11,5.98,.086,logo,.24)
  for(const x of [-4.7,3.46,7.83]){
    windowBay(f,x-1.98,x+1.98,.25,2.79,x>5?p.bar:p.sports,4,dark,-.84)
    f.box(x-2,x+2,2.22,2.31,.16,dark)
  }
  door(f,p,'1728','MIDWAY',dark,1.92)
  windowBay(f,-1.20,8.71,3.35,6.20,p.pane,9,dark,-.33)
  f.box(-1.24,8.74,5.34,5.43,.18,dark)
  // Black mesh railing framed by the scarlet steelwork.
  f.box(-1.63,9.1,2.86,3.14,1.59,scarlet)
  f.box(-1.63,9.1,4.18,4.26,1.59,scarlet,1.46)
  for(let i=0;i<=12;i++){
    const x=-1.54+i*.875
    f.box(x-.025,x+.025,3.14,4.18,1.53,dark,1.49)
  }
  for(const x of [-1.56,9.04])f.box(x-.092,x+.092,2.86,4.26,1.61,scarlet,1.43)
  for(const y of [3.45,3.78])f.box(-1.6,9.1,y,y+.032,1.525,dark,1.47)
  for(let i=0;i<32;i++){
    const a=l+i*(r-l)/32,b=l+(i+1)*(r-l)/32
    const y=6.41-.57*Math.abs(Math.sin(i*Math.PI/16)),t=6.41-.57*Math.abs(Math.sin((i+1)*Math.PI/16))
    f.quad([a,y,1.18],[b,t,1.18],[b,t+.019,1.18],[a,y+.019,1.18],dark)
    f.face(a-.041,a+.041,y-.11,y,1.19,0xffc279,3.5)
  }
}

// The vintage two-level red neon projects across the sidewalk.
// https://www.ethylandtank.com/visit
export function ethyl(f:Front,p:Palette){
  const l=-13.71,r=7.21
  f.tile(l,r,0,9.2,.041,p.tan,3.34,3.05)
  f.box(l,r,8.88,9.22,.29,0xa37558)
  for(let i=0;i<48;i++){
    const x=l+i*.436
    f.box(x,x+.19,8.50,8.91,.18,0xb99278)
  }
  for(let i=0;i<8;i++){
    const x=l+1.41+i*2.59
    windowBay(f,x-.66,x+.66,4.83,7.68,p.pane,1,white,-.25)
    f.box(x-.66,x+.66,6.28,6.35,.19,white)
  }
  for(const x of [-11.44,-7.75,-3.89,3.96]){
    windowBay(f,x-1.56,x+1.56,.56,3.11,p.bar,2,white,-.75)
    f.box(x-1.6,x+1.6,2.49,2.56,.16,white)
    for(let i=0;i<13;i++){
      const u=x-1.5+i*.25
      f.box(u-.022,u+.022,.05,1.07,.337,dark,.293)
    }
    f.box(x-1.55,x+1.55,1.04,1.11,.357,dark,.277)
  }
  door(f,p,'19','Ethyl & Tank',0x3b3530)
  for(const x of [-10.32,-3.31,3.70]){
    f.box(x-3.27,x+3.27,3.47,3.66,1.90,0xd9dacb)
    f.box(x-3.27,x+3.27,3.61,3.70,1.94,white,.10)
    for(let i=-2;i<3;i++){
      const u=x+i*1.24
      f.quad([u-.052,3.46,1.21],[u+.052,3.46,1.21],[u+.052,3.46,1.32],[u-.052,3.46,1.32],0xffdeb0,2.86)
    }
  }
  const x=-.92
  const letter=(top:boolean)=>p.art(336,104,(c,w,h)=>{
    c.fillStyle='#f5e6ce'
    c.fillRect(0,0,w,h)
    c.shadowColor='#df2013'
    c.shadowBlur=5
    print(c,top?'E T H Y L':'T A N K',w/2,top?35:50,top?263:218,top?53:71,'#f44326','100px Arial','#6a342c')
    if(top)print(c,'AND',w/2,82,86,21,'#372620')
    else for(const y of [28,68])for(const u of [0,w-42]){
      c.fillStyle='#f03e29'
      c.fillRect(u,y,42,6)
    }
  })
  f.box(x-.054,x+.054,5.94,6.04,3.37,dark)
  for(const d of [.92,2.57])f.box(x-.045,x+.045,5.47,6.01,d+.06,dark,d)
  for(const top of [true,false]){
    const near=top?.57:.19,far=top?2.91:3.29,b=top?4.89:4.05,t=top?5.62:4.89
    f.box(x-.16,x+.16,b,t,far,0xcabfa7,near)
    f.blade(x,b,t,near,far,.17,letter(top),.98)
  }
  for(const y of [4.26,4.58])f.face(x-.16,x+.16,y,y+.05,3.302,0xff4527,3.4)
  const name=p.art(400,84,(c,w,h)=>{
    c.fillStyle='#2a2421'
    c.fillRect(0,0,w,h)
    print(c,'ETHYL  &  TANK',w/2,h/2,351,43,'#ffd3a7','bold 100px Georgia')
  })
  f.face(-1.28,1.28,2.60,3.15,.16,name,1.5)
}
