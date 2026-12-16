import { print } from '../campusShops/glass'
import { type Shop, dark, ivory, red, gold, steel, cream, bold, black, scarlet, fill } from './shop'

// West side of High looking towards Lane, including the two adjoining pizza
// and sandwich counters. References include the Lantern's November 2025
// High Street photos and the university district's business profiles.
// https://www.thelantern.com/2025/11/best-columbus-bars-for-the-game/
// https://www.librarybar.com/
export function library(s:Shop){
  const {l,r,p,h}=s
  s.wall(p.brick)
  s.box(l+.19,r-.19,0,2.45,.059,0x3d3637)
  for(let i=0;i<15;i++)s.face(l+.19,r-.19,.16*i,.16*i+.013,.065,dark)
  s.bay(l+.45,-.978,.54,2.38,p.bar,3,dark,-.93)
  s.bay(.96,r-.37,.54,2.38,p.sports,2,dark,-.79)
  s.entry(1.37)
  // Ribbed orange panels with a dark central lamp column.
  const t=Math.min(3.47,h-.67)
  s.box(l+.205,r-.205,2.421,t,.218,0xe56726,.01,.26)
  for(let x=l+.248;x<r-.242;x+=.157)s.face(x,x+.012,2.44,t,.222,0x9a3b1a,.13)
  s.box(.646,1.021,2.396,t+.05,.336,dark)
  s.box(.724,.942,2.817,2.935,.392,0xffc16a,.301,1.72)
  s.box(l,r,h-.143,h,.212,0x794d3c)
  const painted=s.art(288,242,(c,w,h)=>{
    fill(c,w,h,'#ef6613')
    c.strokeStyle='#932b15'
    c.lineWidth=4
    c.strokeRect(6,6,w-12,h-12)
    print(c,'The',178,63,107,38,'#28465b',bold,'#ffc883')
    for(let i=0;i<3;i++){
      c.fillStyle='#26475e'
      c.fillRect(43+i*12,113-i*12,7,67+i*12)
    }
    print(c,'Library',w/2,136,242,108,'#143e54','bold 100px Arial','#ffbd78')
    print(c,'BAR  &  PATIO',w/2,213,157,22,black)
  })
  // The sign sits askew over the right-hand end of the orange fascia.
  const cx=r-1.62,cy=h-.532,ang=.228
  const corner=(x:number,y:number,d:number):[number,number,number]=>[
    cx+x*Math.cos(ang)-y*Math.sin(ang),cy+x*Math.sin(ang)+y*Math.cos(ang),d]
  const box=[[-1.12,-.93],[1.12,-.93],[1.12,.93],[-1.12,.93]]
  for(let i=0;i<4;i++){
    const [x,y]=box[i],[u,v]=box[(i+1)%4]
    s.quad(corner(x,y,.119),corner(u,v,.119),corner(u,v,.464),corner(x,y,.464),dark)
    for(let j=1;j<12;j++){
      const a=x+(u-x)*j/12,b=y+(v-y)*j/12
      s.quad(corner(a-.015,b-.015,.469),corner(a+.015,b-.015,.469),
        corner(a+.015,b+.015,.469),corner(a-.015,b+.015,.469),0xffbc62,2.98)
    }
  }
  s.quad(corner(-1.12,-.93,.461),corner(1.12,-.93,.461),
    corner(1.12,.93,.461),corner(-1.12,.93,.461),painted,1.04)
}

// https://threesabovehigh.com/threes
export function threes(s:Shop){
  const {l,r,p,h}=s
  s.wall(p.brick)
  const top=Math.max(3.34,h-2.37)
  for(const y of [top+.114,h-.469,h-.203])s.box(l,r,y,y+.072,.158,0xd4b586)
  s.box(l,r,h-.136,h,.228,0x593a32)
  const n=6
  for(let i=0;i<n;i++){
    const x=l+(i+.5)*s.w/n
    s.bay(x-.562,x+.562,top+.371,h-.566,p.pane,1,ivory,-.19)
    s.box(x-.566,x+.566,h-1.048,h-.988,.157,ivory)
    if(i===1){
      s.box(x-.46,x+.44,top+.41,top+.809,.535,0xa49a8a)
      for(let j=0;j<7;j++)s.face(x-.39,x+.275,top+.47+j*.04,top+.49+j*.04,.54,0x635c55)
    }
  }
  s.box(l+.19,r-.19,0,top,.068,dark)
  s.roller(l+.47,-1.287,2.69)
  s.entry(1.13,0xdd212a,p.pane,true)
  s.roller(1.04,r-.493,2.69,4,3,p.bar)
  s.rail(1.02,r-.413)
  s.canopy(l+.159,r-.158,2.836,1.21)
  s.box(l+.159,r-.158,2.817,top,1.206,dark,.095)
  const copy=s.art(442,90,(c,w,h)=>{
    fill(c,w,h,black)
    for(let i=0;i<3;i++){
      c.fillStyle='#393841'
      c.fillRect(0,29*i+28,w,2)
      print(c,['T H R 3 E S    +    F O U R S','E Q U A L S','F I V E S  !'][i],w*.5,15+i*29,
        [365,158,153][i],20,'#f7f0de','bold 100px monospace')
    }
  })
  s.face(-3.33,3.33,2.869,top-.039,1.212,copy,.784)
  const logo=s.art(334,144,(c,w,h)=>{
    fill(c,w,h,'#151417')
    print(c,'THR',89,57,146,71,cream)
    print(c,'3',193,57,48,76,'#ed192c')
    print(c,'ES',270,57,95,71,cream)
    print(c,'A B O V E   H I G H',w/2,118,277,26,cream)
  })
  const x=l+.804
  s.sign(x,2.967,3.741,2.95,logo,1.19,1.222)
  s.face(r-3.989,r-.996,2.898,top-.044,1.215,logo,.859)
  s.festoon(l+.638,-.943,2.59,.28,13,.165)
  s.festoon(.91,r-.77,2.59,.28,13,.165)
}

// https://www.universitydistrict.org/good-ud/horsehoecountrybar
export function horseshoe(s:Shop){
  const {l,r,p,h,mid}=s
  s.wall(p.brick)
  s.box(l,r,h-1.42,h,.082,0xc63438,.01,.13)
  for(let i=0;i<3;i++){
    const x=mid+(i-1)*s.w/3
    s.box(x-1.44,x+1.44,h-.112,h+.069,.158,0xb92f35)
  }
  const panel=s.art(594,78,(c,_w,h)=>{
    c.save()
    c.translate(21,h/2);c.rotate(-Math.PI*.5)
    print(c,'THE',0,0,59,21,'#ffffff')
    c.restore()
    print(c,'H O R S E S H O E',259,h/2,434,56,'#fffbe8')
    c.strokeStyle=cream;c.lineWidth=9
    for(let i=0;i<4;i++){
      c.beginPath()
      c.moveTo(495+i*22,13);c.lineTo(511+i*22,h*.5);c.lineTo(495+i*22,h-13);c.stroke()
    }
  })
  const lo=mid-5.54,hi=mid+5.54
  s.face(lo,hi,h-1.22,h-.206,.26,panel,.97)
  for(const [a,b] of [[l+.54,-1.365],[1.36,r-.54]]){
    s.bay(a,b,.231,2.548,p.sports,4,dark,-.93)
    s.bay(a,b,2.572,h-1.625,p.pane,4,ivory,-.24)
    s.box(a-.074,b+.074,h-1.65,h-1.475,.179,0xa54a39)
    s.rail(a,b)
  }
  s.entry(1.959)
  s.canopy(-1.26,1.26,2.76,1.16)
  s.bay(-1.073,1.073,2.88,h-1.62,p.pane,2,ivory,-.34)
  s.festoon(l+.55,-1.4,2.41,.277,12,.162)
  s.festoon(1.43,r-.55,2.41,.277,12,.162)
}

export function wings(s:Shop){
  const {l,r,h,p}=s
  s.wall(0xb58653)
  s.bay(l+.16,-1.12,.31,2.82,p.sports,2)
  s.bay(1.12,r-.16,.31,2.82,p.sports,2)
  s.entry(1.86)
  s.canopy(l,r,3.06,1.411,steel)
  const name=s.mark('BUFFALO WILD WINGS','#ffca3c',bold,undefined,black)
  s.face(l+.24,r-.24,3.13,3.857,.18,name,.92)
  const shield=s.art(146,138,(c,w,h)=>{
    c.fillStyle='#15151b'
    c.beginPath();c.arc(w/2,h/2,66,0,2*Math.PI);c.fill()
    c.fillStyle='#ffd343'
    c.beginPath();c.arc(w/2,h/2,59,0,2*Math.PI);c.fill()
    c.fillStyle=black
    c.beginPath()
    c.ellipse(62,72,41,26,.1,0,Math.PI*2)
    c.ellipse(102,84,19,21,0,0,Math.PI*2)
    c.fill()
    for(let j=0;j<3;j++){
      c.fillRect(32+29*j,87,8,17)
      c.fillStyle='white';c.beginPath()
      c.ellipse(57+j*4,62-j*8,21,4,.54,0,Math.PI*2);c.fill()
      c.fillStyle=black
    }
  })
  s.face(-.592,.592,h-1.397,h-.254,.225,shield,.93)
  s.canopy(l+.891,r-.891,h,1.143)
}

// https://www.theoonlane.com/ and https://www.victorylapbar.com/columbus
export function onLane(s:Shop){
  const {r,p,h}=s
  s.wall(0x626267)
  s.entry(1.097)
  for(const x of [-1.31,1.31]){
    s.tile(x-.31,x+.31,0,2.973,.28,p.brick,3.2,3.1)
    s.face(x*.654-.143,x*.654+.143,.197,2.73,.137,p.pane,-.45)
  }
  s.canopy(-1.86,1.86,3.04,1.329)
  const logo=s.art(326,112,(c,w,h)=>{
    fill(c,w,h,'#f4eee6')
    c.fillStyle='#af1932';c.fillRect(0,0,105,h)
    print(c,'O',54,63,81,76,'#fff4e1',bold)
    print(c,'on Lane',215,45,196,46,black)
    print(c,'WOOD FIRED PIZZA',213,88,188,16,black)
    print(c,'★',82,21,27,27,'#f39c3a')
  })
  s.face(-1.454,1.454,3.066,h-.082,1.331,logo,.86)
  s.box(-1.46,1.46,3.035,h-.065,1.32,dark,1.12)
  const span=r-1.708,count=Math.max(2,Math.round(span/3.2))
  for(let j=0;j<count;j++){
    const a=1.61+j*span/count,b=1.61+(j+1)*span/count
    s.bay(a+.085,b-.083,.191,2.779,j%2?p.bar:p.sports,2,dark,-.73)
    s.rail(a,b)
    s.box(a-.052,a+.052,0,3.56,.285,dark)
  }
  s.box(1.607,r,2.62,3.633,1.88,0xa90820,.126,.32)
  s.canopy(1.566,r,3.728,1.935)
  s.festoon(1.673,r-.18,2.621,1.798,38,.13)
}

export function victory(s:Shop){
  const {l,r,p}=s
  s.wall(dark)
  s.entry(1.84)
  s.bay(l+.16,-1.054,.158,3.923,p.sports,2)
  s.roller(1.074,r-.217,3.868,5,4)
  s.canopy(l,r,4.425,1.542)
  const banner=s.art(336,172,(c,w,h)=>{
    fill(c,w,h,'#ed102d')
    print(c,'C O L U M B U S,  O H I O',w*.5,19,183,13,cream)
    print(c,'V I C T O R Y',w*.5,62,289,54,cream)
    print(c,'L A P',w*.5,127,143,54,cream)
    for(const [i,t] of ['COLD','BEERS','GOOD','TIMES'].entries()){
      print(c,t,i<2?49:w-49,113+26*(i%2),61,17,cream)
    }
  })
  s.box(-1.61,1.61,2.542,4.147,.245,red)
  s.face(-1.58,1.58,2.574,4.116,.255,banner,1.035)
  s.rail(1.12,r-.19)
  s.festoon(1.683,r-.278,3.233,.291,16)
  s.neon('GO BUCKS',2.934,1.82,1.842)
  s.sign(r-.437,3.039,3.918,1.954,banner)
}

export function cottage(s:Shop){
  const {l,r,p,h}=s
  s.wall(p.brick)
  s.bay(l+.28,-.845,.31,2.669,p.bakery,2)
  s.bay(.862,r-.28,.31,2.669,p.bakery,2)
  s.entry(1.168)
  const sign=s.art(270,99,(c,w,h)=>{
    fill(c,w,h,'#ebecdc')
    print(c,'Cottage Inn',w/2,35,237,46,'#b72329')
    print(c,'P  I  Z  Z  A',w/2,77,188,18,'#1f3951')
  })
  s.face(l+.184,r-.184,2.834,3.374,.172,s.mark('G O U R M E T   P I Z Z A',cream,bold,'#df782c'),.83)
  s.sign(r-1.423,h-1.14,h-.54,1.858,sign,1.18)
  s.neon('PIZZA',l+1.38,1.888,1.07)
}

export function jimmy(s:Shop){
  const {l,r,p,h}=s
  s.wall(p.brick)
  s.entry(1.186)
  for(const [a,b] of [[l+.155,-.797],[.797,r-.155]])s.bay(a,b,.304,2.661,p.bakery,2)
  const badge=s.art(144,144,(c,w,h)=>{
    c.fillStyle=black
    c.beginPath();c.arc(w*.5,h*.5,69,0,2*Math.PI);c.fill()
    c.strokeStyle='#efd8b9';c.lineWidth=3;c.stroke()
    print(c,'JJ',72,79,81,61,scarlet,bold,cream)
    print(c,'JIMMY JOHN’S',72,33,79,13,cream)
    print(c,'SANDWICHES',72,119,77,11,cream)
  })
  s.awning(l+.137,r-.137,3.251,2.891,1.086,dark)
  s.blade(r-.298,3.181,4.19,.257,1.273,.059,badge,1)
  s.box(r-.361,r-.236,3.76,3.821,.854,steel)
  s.face(l+.464,r-.464,3.322,Math.min(4.104,h-.13),.179,s.mark("JIMMY JOHN’S",cream,bold,black),1)
  s.box(l,r,h-.094,h,.196,gold)
}
