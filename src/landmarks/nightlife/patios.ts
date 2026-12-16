import { print } from '../campusShops/glass'
import { type Shop, dark, cream, black, bold, book, fill } from './shop'

// Two distinct settings for Cazuelas. High Street north of Lane has an
// open-air beer garden. South Campus Gateway has storefront glass and a
// sidewalk patio. Keep their canopies above the same walkable paths.
// https://cazuelasmexicancantina.com/north-campus/
// https://cazuelasmexicancantina.com/south-campus-gateway/
export function cazuelas(s:Shop){
  const {l,r,h,p}=s
  const north=s.v.building==='a2449293980'
  const accent=north?0x8b4131:0xa3221a
  s.wall(north?0xb79662:p.brick)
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
      s.box(x-.083,x+.069,.031,north?2.895:3.193,.26,north?0x70402a:accent)
    }
    s.rail(a,b)
    s.festoon(a,b,2.772,1.062,Math.ceil((b-a)*2.11),.23)
  }
  const name=s.mark('CAZUELAS',north?'#fbebd0':'#ee4324',book,undefined,north?'#771d18':'#ffd1a7')
  if(north){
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

export function maya(s:Shop){
  const {l,r,p,h}=s
  s.wall(p.tan)
  for(const x of [l+1.49,.821,r-1.628])s.bay(x-.762,x+.759,4.369,h-.696,p.pane,2,dark,-.498)
  s.box(l,r,0,3.751,.059,0x131218)
  s.bay(l+.333,-.902,.474,2.638,p.pane,3,dark,-.219)
  s.bay(.881,r-.322,.472,2.636,p.pane,4,dark,-.304)
  s.entry(1.427,dark,p.pane)
  const name=s.art(262,84,(c,w,h)=>{
    fill(c,w,h,'#1d1425')
    print(c,'M Ā Y Ā',w/2,29,216,46,'#f1cc9c',book)
    print(c,'C A F É   &   H O O K A H',w/2,68,178,12,cream)
  })
  s.face(-1.875,2.726,2.987,3.706,.291,name,1.202)
  s.canopy(l,r,2.807,1.133)
  s.face(l,r,2.682,2.714,1.14,0xb14fe0,2.497)
  for(const x of [l+.391,-.785,.778,r-.356]){
    s.box(x-.086,x+.086,.193,2.543,.215,0xad8865)
    s.face(x-.018,x+.018,.337,2.449,.224,0xf0b2ff,1.316)
  }
  s.face(-2.713,-1.767,1.285,1.728,.162,p.open,1.48)
}
