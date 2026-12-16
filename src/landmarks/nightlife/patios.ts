import { print } from '../campusShops/glass'
import { type Shop, dark, cream, black, bold, book } from './shop'

// The upper house sits behind the ground-floor porch. Locate the front
// plane of the measured roof mesh instead of using the porch as its wall.
function house(s:Shop){
  const {profile}=s.b
  if(profile?.f!=='mesh')return
  const [x,z,nx,nz]=s.v.front!
  let l=Infinity,r=-Infinity,front=-Infinity,top=0
  for(let i=0;i<profile.p.length;i+=3){
    const dx=profile.p[i]-x,dz=profile.p[i+2]-z,d=dx*nx+dz*nz
    const y=profile.p[i+1],u=dx*nz-dz*nx
    if(y<profile.e+.7||d<front-.036)continue
    if(d>front+.036){l=Infinity;r=-Infinity}
    front=d
    top=s.h+.035+y-profile.e
    l=Math.min(l,u);r=Math.max(r,u)
  }
  if(r-l<7||top<s.h+2.7)return
  const d=front+.08
  s.face(l,r,s.h,top,d,0xe8dfce)
  for(let y=s.h+.096;y<top;y+=.161)s.face(l,r,y,y+.011,d+.004,0xb7afa3)
  for(let i=0;i<6;i++){
    const u=l+(r-l)*(i+.5)/6,a=s.h+.887,b=top-.754
    s.face(u-.681,u+.681,a-.11,b+.12,d+.017,0xfff9e9)
    s.face(u-.618,u+.618,a,b,d+.028,s.p.pane,-.29)
    s.face(u-.612,u+.612,(a+b)/2-.036,(a+b)/2+.031,d+.041,0xfff6e4)
    s.face(u-.019,u+.019,a,b,d+.038,0xfff6e4)
    for(const side of [-1,1]){
      const v=u+side*.954
      s.box(v-.23,v+.23,a-.092,b+.115,d+.113,dark,d-.013)
      for(let j=0;j<13;j++)s.face(v-.19,v+.19,a+j*.173,a+.016+j*.173,d+.119,0x454348)
    }
  }
  s.box(l-.126,r+.124,top-.171,top+.012,d+.224,0xddd4c2,d-.12)
}

// The wide setback on the east-facing side leaves six metres clear of
// seating near the curb. Keep the walk-in axis open between the tables.
function garden(s:Shop){
  for(const x of [-2.941,3.458]){
    for(const dir of [-1,1]){
      const leg=x+.725*dir
      s.box(leg-.057,leg+.057,0,.761,2.314,0x724632,1.032)
      s.box(leg-.068,leg+.068,.281,.388,2.644,0x4d3527,.707)
    }
    for(let i=0;i<5;i++){
      const z=1.288+i*.158
      s.box(x-.979,x+.979,.711,.796,z+.147,0xb87942,z)
    }
    for(const z of [.676,2.323])s.box(x-.962,x+.962,.396,.462,z+.323,0xae7138,z)
  }
  for(const x of [6.878,9.935,13.015,16.126]){
    const z=1.583
    s.box(x-.414,x+.414,.721,.796,z+.414,0xc99c67,z-.412)
    s.box(x-.068,x+.068,0,.73,z+.066,dark,z-.066)
    s.box(x-.314,x+.314,.018,.084,z+.311,dark,z-.312)
    for(const dir of [-1,1]){
      const a=x+.776*dir,u=a+.211*dir
      s.box(a-.222,a+.222,.414,.459,z+.226,dark,z-.226)
      for(const side of [-1,1]){
        const t=z+.19*side
        s.box(a-.21*dir-.018,a-.21*dir+.018,0,.442,t+.017,dark,t-.017)
        s.box(u-.017,u+.017,0,.896,t+.018,dark,t-.017)
      }
      for(let j=0;j<5;j++)s.box(u-.02,u+.021,.571+j*.078,.608+j*.078,z+.202,dark,z-.202)
    }
  }
}

// Two distinct settings for Cazuelas. High Street north of Lane has an
// open-air beer garden. South Campus Gateway has storefront glass and a
// sidewalk patio. Keep their canopies above the same walkable paths.
// https://cazuelasmexicancantina.com/north-campus/
// https://cazuelasmexicancantina.com/south-campus-gateway/
export function cazuelas(s:Shop){
  const {l,r,h,p}=s
  const north=s.v.building==='a2449293980'
  const accent=north?0x8b4131:0xa3221a
  const lamps=north?[0xffb632,0x2ec9dc,0xeb3427,0xe4df9a,0x5bb35b]:[0xffbf63]
  s.wall(north?0xe7ddcb:p.brick)
  s.entry(1.557,accent)
  const disc=s.art(170,170,(c,w,h)=>{
    c.beginPath()
    c.arc(w/2,h/2,80,0,Math.PI*2);c.fillStyle='#bb3b21';c.fill()
    c.lineWidth=4;c.strokeStyle=cream;c.stroke()
    print(c,'CAZUELAS',85,46,119,24,cream,bold)
    for(let j=0;j<6;j++){
      c.beginPath();c.moveTo(33+j*18,104);c.lineTo(39+j*18,70-j%2*11)
      c.lineTo(52+j*18,103);c.fillStyle=j%2?'#ff9d25':'#ffd44f';c.fill()
    }
    c.beginPath();c.arc(85,89,38,0,Math.PI);c.fillStyle='#f9ebd7';c.fill()
    c.strokeStyle='#42232a';c.stroke()
    print(c,'CANTINA',85,139,72,14,cream,bold)
  })
  for(const [a,b] of [[l+.329,-1.02],[1.046,r-.363]]){
    const n=Math.max(1,Math.round((b-a)/3.537))
    for(let j=0;j<n;j++){
      const x=a+(b-a)*j/n,y=a+(b-a)*(j+1)/n
      s.bay(x+.09,y-.091,north?.55:.217,north?2.598:3.124,j%2?p.sports:p.bar,3,dark,-.94)
      if(north){
        s.box(x-.116,x+.116,.066,3.131,.281,0xece4d5)
        s.box(x-.179,x+.179,0,.784,.357,0xc9beaa)
        s.box(x-.192,x+.192,.743,.849,.372,0xf5ead6)
      }else s.box(x-.083,x+.069,.031,3.193,.26,accent)
    }
    s.rail(a,b)
    s.festoon(a,b,2.772,1.062,Math.ceil((b-a)*2.11),.23,lamps)
  }
  const name=s.mark('CAZUELAS',north?'#fbebd0':'#ee4324',book,undefined,north?'#771d18':'#ffd1a7')
  if(north){
    house(s)
    garden(s)
    s.awning(l+.09,r-.094,3.411,2.882,1.401,0x443026)
    s.box(l,r,h-.148,h,.267,0x754534)
    s.box(-2.564,2.573,2.965,h-.033,.313,0x75372a)
    s.face(-2.322,2.337,3.213,h-.213,.325,name,1.02)
    s.sign(-2.883,2.939,4.494,2.524,disc,1.177,.913)
    const colors=[0x159387,0xdb3632,0xffb52d,0x3a7da8]
    for(let i=0;i<44;i++){
      const x=l+.107+i*s.w/44
      s.quad([x+.16,2.916,1.409],[x+.16,2.916,1.409],
        [x+.36,3.147,1.409],[x,3.147,1.409],colors[i%4],.436)
    }
  }else{
    s.box(l,r,3.213,4.881,.181,0x302321)
    s.face(-2.517,4.903,3.789,4.643,.216,name,1.051)
    s.face(-1.092,3.525,3.344,3.727,.205,s.mark('MEXICAN CANTINA',cream),.988)
    s.face(5.243,6.625,3.264,4.646,.218,disc,.953)
    s.awning(l+.11,r-.117,3.303,2.877,1.62,0x29292c)
  }
  s.neon('OPEN',-1.919,1.926,1.134)
}

// https://www.joey-place.com/ The porch and arched casements give away
// the building's original use as a house.
export function joey(s:Shop){
  const {l,r,p,h}=s
  s.wall(0xd8d4c6)
  for(let i=0;i<32;i++)s.face(l,r,i*.133,i*.133+.008,.051,0xaea799)
  s.entry(1.283,dark,p.bar)
  for(const x of [l+2.211,r-2.107]){
    s.bay(x-1.219,x+1.22,.499,2.537,p.bar,3)
    s.rail(x-1.702,x+1.704,.971)
    s.bay(x-.617,x+.617,3.103,h-.398,p.pane,2)
    for(let i=0;i<15;i++){
      const a=i*Math.PI/15,b=(i+1)*Math.PI/15
      const arc=(u:number,r:number):[number,number,number]=>[x+Math.cos(u)*r,h-.446+Math.sin(u)*r*.68,.152]
      s.quad(arc(a,.711),arc(b,.711),arc(b,.606),arc(a,.606),dark)
    }
  }
  s.bay(-.802,.802,3.083,h-.192,p.pane,2)
  s.awning(l+.415,r-.529,3.03,2.797,1.669,dark,.12)
  s.festoon(l+.418,r-.552,2.692,1.532,27,.177)
  const name=s.art(178,204,(c,w,h)=>{
    c.fillStyle='#f9eee0'
    c.beginPath();c.roundRect(3,4,w-6,h-9,[73,73,14,14]);c.fill()
    c.strokeStyle='#2b2825';c.lineWidth=4;c.stroke()
    print(c,'★',89,47,45,41,'#331e1a',book)
    print(c,'JOEY’S',89,102,137,42,'#a12a30',bold)
    print(c,'PLACE',89,153,134,43,'#a12a30',bold)
    print(c,'2333  N  HIGH',89,184,100,12,black)
  })
  s.blade(-2.776,2.885,4.499,.648,2.059,.061,name,1.03)
  for(const y of [3.158,4.189])s.box(-2.812,-2.739,y,y+.056,1.182,dark)
  s.face(-1.981,1.988,2.544,2.932,1.676,s.mark("JOEY’S PLACE",cream,bold,black),1.105)
  s.face(r-2.445,r-1.627,1.368,1.751,.139,p.open,1.415)
}

// 2369 N High. The white window menu and the small gilded wheat are
// positioned on the glass rather than on a generic illuminated canopy.
export function maya(s:Shop){
  const {l,r,p,h}=s
  const gold='#e3b36b'
  s.wall(p.brick)
  for(const x of [l+2.232,r-2.268]){
    s.bay(x-.699,x+.699,4.303,h-.612,p.pane,1,0xe9e0ce,-.275)
    s.box(x-.694,x+.694,5.248,5.309,.167,0xe9e0ce)
    for(const y of [4.232,h-.611])s.box(x-.799,x+.799,y-.03,y+.088,.191,0xd7c9b5)
  }
  s.box(l,r,0,3.712,.059,0x191719)
  s.bay(l+.181,-.834,.124,2.713,p.pane,2,dark,-.219)
  s.bay(.835,r-.179,.124,2.713,p.pane,3,dark,-.304)
  s.entry(1.366,dark,p.pane)
  for(let x=l+.034;x<r-.056;x+=.078)s.face(x,x+.019,2.748,3.693,.073,0x34312f)
  const name=s.art(268,80,(c)=>{
    print(c,'M A Y A',158,41,192,55,gold,'100px Georgia')
    c.strokeStyle=c.fillStyle=gold
    c.lineWidth=3;c.beginPath();c.moveTo(32,14);c.lineTo(32,69);c.stroke()
    for(let j=0;j<4;j++)for(const d of [-1,1]){
      c.beginPath();c.ellipse(32+7*d,16+13*j,4,11,-.698*d,0,Math.PI*2);c.fill()
    }
  })
  s.face(-1.454,2.088,2.799,3.661,.105,name,1.043)
  const menu=s.art(140,162,(c,w)=>{
    for(const [i,line] of ['COFFEE','TEA','SMOOTHIES','PASTRIES'].entries()){
      print(c,line,w*.5,23+37*i,line.length*13,21,cream,'100px Arial')
    }
  })
  s.face(-3.426,-2.489,.956,2.016,.162,menu,.682)
  const seal=s.art(97,116,(c,w)=>{
    print(c,'M A',w*.5,33,83,44,gold,'100px Georgia')
    print(c,'Y A',w*.5,84,83,44,gold,'100px Georgia')
  })
  s.face(-.263,.263,1.397,2.019,.199,seal,.893)
  const hookah=s.art(87,118,(c)=>{
    c.lineWidth=3;c.strokeStyle=cream;c.lineJoin='round'
    c.beginPath()
    c.moveTo(24,99);c.bezierCurveTo(7,94,31,76,31,62)
    c.lineTo(42,62);c.bezierCurveTo(42,76,65,94,49,99);c.closePath()
    c.moveTo(20,105);c.lineTo(52,105)
    c.moveTo(36,62);c.lineTo(36,24);c.lineTo(27,10);c.lineTo(45,10);c.lineTo(36,24)
    c.moveTo(21,24);c.lineTo(51,24);c.moveTo(18,76);c.lineTo(53,76)
    c.moveTo(36,47);c.bezierCurveTo(78,34,42,121,78,78);c.lineTo(80,56)
    c.stroke()
  })
  s.face(1.281,1.911,1.123,1.98,.167,hookah,.78)
}
