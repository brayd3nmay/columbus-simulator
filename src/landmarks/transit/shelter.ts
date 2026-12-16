import { Builder, glass, light, pool, shadow } from './build'
import { nameplate, poster } from './signs'
import type { Site } from './sites'

const dark=0x25383f,steel=0x829195,teal=0x367c7b,scarlet=0xb82940
const chalk=0xe2e4de,blue=0x116997,bronze=0x927a52
const warm=0xfff7da,halfTurn=Math.PI/2
// Concrete connectors across measured grass gaps to the adjacent OSM footway.
const approaches:Record<string,number>={a1835446370:2.68,a1837427814:2.15,a1108709136:.88}

// The campus stops use patinated hipped roofs with standing seams. The
// Statehouse and downtown families have ribbed, translucent barrel canopies.
function hip(g:Builder,w:number,d:number,y:number){
  const x=w/2,z=d/2,h=Math.min(.68,d*.23),ridge=x-.74*z
  for(const side of [-1,1]){
    g.panel([-x,y,side*z],[x,y,side*z],[ridge,y+h,0],[-ridge,y+h,0],teal)
    g.panel([side*x,y,-z],[side*x,y,z],[side*ridge,y+h,0],[side*ridge,y+h,0],0x357776)
    g.box(0,y-.05,side*z,w,.13,.072,dark)
    g.box(side*x,y-.05,0,.072,.13,d,dark)
    for(let i=-Math.floor(ridge/.43);i<=Math.floor(ridge/.43);i++){
      const u=i*.43
      g.panel([u-.017,y+.012,z*side],[u+.017,y+.012,z*side],
        [u+.017,y+h+.012,0],[u-.017,y+h+.012,0],0x5e9c90)
    }
  }
  g.box(0,y+h,0,ridge*2+.1,.068,.09,0x67a696)
}

function arch(g:Builder,w:number,d:number,y:number,trim:number,heritage:boolean){
  const x=w/2,z=d/2,h=Math.min(.57,d*.20)
  const count=Math.max(2,Math.round(w/1.82))
  const color=heritage?0x98aeb2:0x82bacb
  for(let i=0;i<8;i++){
    const t=i/4-1,r=t+.25
    const a=t*z,b=r*z,ya=y+h*(1-t*t),yb=y+h*(1-r*r)
    const strip=(u:number,v:number,dy:number,tint:number)=>
      g.panel([u,ya+dy,a],[v,ya+dy,a],[v,yb+dy,b],[u,yb+dy,b],tint)
    strip(-x,x,0,color)
    for(let j=0;j<=count;j++){
      const u=(j/count-.5)*(w-.09),size=j===0||j===count?.057:.024
      strip(u-size,u+size,.026,trim)
      if(j===0||j===count){
        const edge=u+Math.sign(u)*size
        g.panel([edge,ya+.026,a],[edge,yb+.026,b],[edge,yb-.093,b],[edge,ya-.093,a],trim)
      }
    }
  }
  for(const s of [-1,1]){
    g.box(0,y-.055,s*z,w,.147,.064,trim)
    g.box(0,y-.088,s*(z+.038),w-.088,.024,.023,heritage?bronze:steel)
  }
}

// A shallow rising canopy and a vertical blue station blade distinguish the
// Cleveland Avenue rapid-transit pair from the smaller neighbourhood shelters.
function wing(g:Builder,w:number,d:number,y:number){
  const x=w/2,z=d/2
  for(const h of [0,.16])g.panel([-x,y+h,-z],[x,y+h,-z],[x,y+h+.32,z],[-x,y+h+.32,z],chalk)
  for(const s of [-1,1]){
    g.panel([x*s,y,-z],[x*s,y+.16,-z],[x*s,y+.48,z],[x*s,y+.32,z],0xb8c5c9)
    g.box(0,y+.24+.16*s,s*z,w,.17,.085,chalk)
  }
  g.box(0,y+.336,z+.05,w,.047,.026,scarlet)
  g.box(-x+.22,1.92,0,.39,4.1,.48,blue)
  g.box(-x+.22,3.82,0,.414,.1,.513,warm,light)
  g.sign(-x+.22,3.39,.25,.341,.539,poster(5))
}

function bench(g:Builder,x:number,z:number,w:number,campus:boolean){
  const tone=campus?0x99704d:0x788992
  const seats=Math.max(2,Math.round(w/.66))
  for(const side of [-1,1]){
    g.box(x+side*(w/2-.17),.17,z,.102,.60,.25,dark)
    g.box(x+side*(w/2-.17),.084,z,.31,.068,.37,steel)
  }
  g.box(x,.395,z+.134,w,.071,.067,dark)
  for(let j=0;j<4;j++)g.box(x,.48,z-.159+j*.106,w,.074,.089,tone)
  for(let j=0;j<3;j++)g.box(x,.626+j*.126,z-.197-j*.023,w,.103,.062,tone)
  for(let i=0;i<=seats;i++){
    const u=x+(i/seats-.5)*(w-.083)
    g.box(u,.652,z-.262,.052,.592,.051,dark)
    g.box(u,.604,z+.137,.042,.26,.046,dark)
    g.box(u,.746,z-.048,.05,.047,.444,dark)
  }
  g.floor(x,.073,z,w+.76,1.33,0xffffff,shadow)
}

function waste(g:Builder,x:number,z:number){
  for(let i=0;i<10;i++){
    const angle=i*Math.PI*.2,next=angle+Math.PI*.2
    const point=(a:number,y:number,r:number):[number,number,number]=>[x+Math.cos(a)*r,y,z+Math.sin(a)*r]
    g.panel(point(angle,-.08,.28),point(next,-.08,.28),point(next,.83,.317),point(angle,.83,.317),i%2?dark:0x384950)
    g.panel(point(angle,.83,.323),point(next,.83,.323),point(next,.96,.202),point(angle,.96,.202),steel)
    g.panel(point(angle,.9,.233),point(next,.9,.233),[x,.9,z],[x,.9,z],0x111d21)
  }
  g.floor(x,.072,z,1.13,1.03,0xffffff,shadow)
}

function platform(g:Builder,w:number,d:number) {
  const x=w*.5,z=d*.5
  g.floor(0,.051,0,w,d,0xb6aea3)
  // Carry the four exposed edges below the surrounding sidewalk.
  for(const s of [-1,1]){
    g.panel([-x,-.13,s*z],[x,-.13,s*z],[x,.051,s*z],[-x,.051,s*z],0x807e75,0,undefined,true)
    g.panel([x*s,-.13,-z],[x*s,-.13,z],[x*s,.051,z],[x*s,.051,-z],0x807e75,0,undefined,true)
  }
  const count=Math.round(w/1.79)
  for(let i=1;i<count;i++)g.floor(w*(i/count-.5),.056,0,.014,d,0x89877e)
  if(d>2.1)g.floor(0,.056,0,w,.014,0x89877e)
}

export function shelter(g:Builder,s:Site,i:number){
  g.align(s)
  const campus=s.style==='campus',historic=s.style==='capitol',rapid=s.style==='express'
  const trim=historic?0x29443e:rapid?chalk:campus?0x27524f:s.style==='high'?0x5a7887:dark
  const w=s.width,d=s.depth
  const x=w/2-.18,z=d/2-.135,y=historic?2.84:campus?2.79:rapid?2.73:2.61
  const n=Math.max(2,Math.round(w/1.65))
  const tint=campus?0x80aba1:0x88b5c4
  const base=.19,lintel=y-.19
  const signWidth=Math.min(2.45,w*.51)
  platform(g,w+.32,d+.28)
  const approach=approaches[s.id]
  if(approach)g.floor(0,.042,d/2+approach/2,Math.min(w,2.83),approach,0xb6aea3)
  g.floor(0,.066,0,w+.17,d+.15,0xffffff,shadow)

  if(campus)hip(g,w,d,y)
  else if(rapid)wing(g,w,d,y)
  else arch(g,w,d,y,trim,historic)

  // Keep the front open. The glass is transparent to the renderer's
  // obstacle pass, so the solid horizontal rails also trace its footprint.
  for(const side of [-1,1]){
    const end=side*x
    for(const off of [-z,z]){
      g.box(end,(y-.24)/2,off,.114,y+.24,.114,trim)
      g.box(end,.066,off,.203,.379,.202,historic?0x807666:steel)
      if(historic){
        g.box(end,2.46,off,.174,.117,.174,bronze)
        g.box(end,.294,off,.194,.084,.194,trim)
      }
    }
    for(const h of [base,1.04,lintel]){
      g.box(end,h,0,.073,h===1.04?.048:.092,2*z,trim)
    }
    g.panel([end,.2,-z],[end,.2,z],[end,lintel,z],[end,lintel,-z],tint,glass)
    if(d>2.1)g.box(end,y*.5,0,.073,y,.073,trim)
    g.box(0,lintel,side*z,w-.22,.117,.128,trim)
    if(campus)g.box(0,lintel-.049,side*(z+.072),w-.32,.029,.024,scarlet)
  }
  g.panel([-x,base,-z],[x,base,-z],[x,lintel,-z],[-x,lintel,-z],tint,glass)
  for(let j=1;j<n;j++)g.box(-x+j*2*x/n,y*.5,-z,.076,y,.086,trim)
  for(const h of [base,1.04])g.box(0,h,-z,w-.35,h===1.04?.061:.137,.089,trim)
  for(let j=0;j<n;j++){
    const u=-x+(j+.5)*2*x/n
    g.box(u,1.394,-z,.156,.035,.011,0xe1e4db)
  }
  if(historic){
    for(let u=-x+.16;u<x-.055;u+=.217)g.box(u,.617,-z,.029,.817,.032,trim)
  }
  const bays=w>7?2:1
  // Shallow neighbourhood stops leave a clear standing bay on the right.
  const shallow=d<1.55
  const seating=shallow?x-.58:Math.min(x*2-1.19,bays*3.01)
  for(let j=0;j<bays;j++){
    const u=shallow?-x+.08+seating/2:(j-(bays-1)/2)*seating/bays-.4
    bench(g,u,-z+.321,seating/bays-.11,campus||historic)
  }
  if(s.bin)waste(g,x-.51,Math.min(.173,z-.312))

  // Information panel against the back glass and a two-sided arts panel.
  const px=x-.516
  g.box(px,1.449,-z+.083,.84,1.406,.11,trim)
  g.sign(px,1.449,-z+.142,.773,1.309,poster(campus?0:1))
  g.sign(px,1.449,-z+.021,.773,1.309,poster(campus?2:3),Math.PI)
  if(d>1.36&&!rapid){
    const dx=-x
    const size=Math.min(.926,d-.46)
    g.box(dx,1.34,0,.137,1.67,size+.067,trim)
    g.sign(dx+.073,1.34,0,size,1.59,poster(campus?0:1),halfTurn)
    g.sign(dx-.073,1.34,0,size,1.59,poster(campus?2:3),-halfTurn)
  }
  const h=signWidth*.246
  for(const u of [-1,1])g.box(u*signWidth*.345,lintel,z+.12,.068,.079,.237,trim)
  g.box(0,lintel-.079,z+.228,signWidth+.068,h+.073,.084,dark)
  g.sign(0,lintel-.079,z+.277,signWidth,h,nameplate(i))
  if(!rapid){
    g.box(x,1.56,z,.089,3.37,.093,steel)
    g.box(x,3.026,z,.384,.61,.119,trim)
    g.sign(x,3.026,z+.067,.35,.565,poster(campus?4:5))
    g.sign(x,3.026,z-.067,.35,.565,poster(campus?4:5),Math.PI)
  }
  if(s.lit){
    g.box(0,y-.147,0,w-.29,.093,.094,trim)
    for(let j=0;j<bays;j++){
      const u=(j-(bays-1)/2)*w/bays
      g.box(u,y-.154,0,w/bays*.63,.097,.19,dark)
      g.box(u,y-.214,0,w/bays*.604,.041,.141,warm,light)
    }
    g.floor(0,.083,.28,w+.32,d+1.28,0xffffff,pool)
  }
}
