import { random } from '../../data'
import { Block, glass, light, metal, pool, type Point } from './street'

const steel=0x52646b, lightSteel=0x859698, wood=0xac7348
const red=0xbe1f33, oldWhite=0xf3e7d9, blueGrey=0x364e5c
const halfTurn=Math.PI/2

export function bench(g:Block,x=0,z=0) {
  for(const a of [-.73,.73]) {
    g.box(x+a,.039,z,.15,.202,.58,metal)
    g.box(x+a,.28,z,.115,.42,.32,metal)
    g.rail([x+a,.32,z-.2],[x+a,.89,z-.33],.062)
    g.rail([x+a,.46,z+.18],[x+a,.68,z+.18],.044)
    g.rail([x+a,.68,z+.18],[x+a,.68,z-.25],.05)
  }
  for(let i=0;i<4;i++)g.box(x,.46,z-.185+i*.125,1.79,.069,.11,wood)
  for(let i=0;i<3;i++)g.box(x,.574+i*.113,z-.231-i*.027,1.79,.096,.054,wood)
  g.shadow(x,z,2.62,1.46)
}

export function shelter(g:Block) {
  const blue=0x204e66
  for (const x of [-1.77,1.77]) {
    for(const z of [-.62,.53]) {
      g.box(x,1.34,z,.097,2.65,.095,blue)
      g.box(x,.085,z,.21,.35,.21,steel)
    }
    for(const h of [.29,.98,2.34])g.box(x,h,0,.083,.069,1.21,blue)
    g.panel([x,.29,-.6],[x,2.36,-.6],[x,2.36,.54],[x,.29,.54],0x81b2c8,glass)
  }
  for(const x of [-.65,.65])g.box(x,1.3,-.6,.06,2.74,.08,blue)
  for(const h of [.27,.99,2.33])g.box(0,h,-.602,3.53,.085,.094,blue)
  g.panel([-1.75,2.32,-.61],[1.75,2.32,-.61],[1.75,.27,-.61],[-1.75,.27,-.61],0x84b5cb,glass)
  for(let i=-6;i<=6;i++)g.box(i*.255,1.28,-.59,.145,.046,.028,oldWhite)
  g.box(0,2.56,-.035,4,.22,1.73,blue)
  g.box(0,2.71,-.035,3.83,.14,1.59,steel)
  for(const z of [-.92,.85])g.box(0,2.53,z,4.05,.079,.045,red)
  g.box(0,2.44,.59,3.52,.04,.09,oldWhite,light)
  g.box(1.776,1.34,-.055,.11,1.78,1.035,metal)
  g.sign(13,1.844,1.34,-.055,.97,1.69,halfTurn)
  g.sign(12,1.71,1.34,-.055,.97,1.69,-halfTurn)
  g.sign(12,-1.14,1.47,-.538,.58,.86)
  bench(g,-.03,-.23)
  g.shadow(0,0,6.1,2.76)
  g.shadow(0,.89,6.6,4.32,pool)
}

export function stop(g:Block,index:number) {
  g.round(0,.014,0,3.14,.055,.045,0x7b898e)
  g.box(0,.056,0,.21,.252,.21,steel)
  g.box(0,2.66,0,.115,.91,.556,metal)
  for(const dir of [-1,1])g.sign(index,dir*.063,2.66,0,.517,.872,dir*halfTurn)
  g.box(0,1.59,0,.127,.51,.31,blueGrey)
  g.sign(12,.069,1.59,0,.302,.483,halfTurn)
  g.sign(12,-.069,1.59,0,.302,.483,-halfTurn)
  g.shadow(0,0,.78,.79)
}

export function banner(g:Block,h:number,newPost:boolean) {
  const tall=h>5
  const y=tall?4.18:3.16, height=tall?1.93:1.38, width=tall?.88:.72
  if(newPost){
    g.round(0,.014,0,y+height*.5+.22,.071,.046,metal)
    g.round(0,-.066,0,.36,.176,.131,metal)
    g.round(0,.294,0,.07,.143,.143,steel)
    g.round(0,y+height*.5+.23,0,.12,.096,.063,lightSteel)
    g.shadow(0,0,.84,.85)
  } else {
    // Trim the existing lamp shaft. The city renderer supplies the pole and lamp.
    g.round(0,-.066,0,.29,.204,.173,metal)
    g.round(0,.222,0,.46,.165,.14,steel)
    g.round(0,.682,0,.036,.15,.15,metal)
  }
  for (const d of [-1,1]) {
    const Y=y+d*(height/2+.021)
    g.round(0,Y-.045,0,.09,.124,.124,metal)
    g.box(0,Y,(width+.21)/2,.052,.049,width+.27,metal)
    g.sign(11,.013*d,y,width/2+.155,width,height,d*halfTurn)
  }
}

export function bin(g:Block) {
  // Slatted steel receptacles with an inset opening and contrasting rim.
  const dark=0x172023
  g.round(0,.049,0,.8,.277,.309,dark)
  for(let i=0;i<10;i++){
    const t=i*Math.PI/5,x=Math.cos(t),z=Math.sin(t)
    g.rail([x*.268,.09,z*.268],[x*.3,.813,z*.3],.059,steel)
  }
  g.round(0,-.063,0,.192,.302,.31,metal,10)
  g.round(0,.812,0,.083,.34,.34,metal,10)
  g.round(0,.895,0,.066,.334,.276,steel,10)
  g.round(0,.962,0,.006,.19,.19,0x111217,10)
  g.shadow(0,0,1.42,1.28)
}

export function hydrant(g:Block) {
  g.round(0,.01,0,.87,.151,.112,red)
  g.round(0,-.06,0,.182,.184,.177,0x762725)
  g.round(0,.745,0,.09,.159,.159,0xd83b29)
  g.round(0,.832,0,.129,.155,.068,0xe34732)
  g.round(0,.96,0,.06,.04,.04,metal,6)
  for(const s of [-1,1])g.box(s*.173,.584,0,.131,.135,.141,red)
  g.box(0,.49,.146,.16,.16,.19,metal)
  g.shadow(0,0,.92,.95)
}

export function planter(g:Block,seed:number) {
  const rng=random(seed)
  g.box(0,.116,0,1.34,.39,.46,0x5a625c)
  g.box(0,.356,0,1.48,.35,.58,0x696b65)
  g.box(0,.556,0,1.56,.112,.644,0x96978a)
  g.box(0,.616,0,1.407,.027,.516,0x403125)
  const leaves=[0x345d39,0x468345,0x7c9b40,0x577947,0x37653f]
  for(let j=0;j<67;j++) {
    const a=rng()*Math.PI*2,x=rng()*1.33-.665,z=rng()*.36-.18
    const dx=Math.cos(a)*.215,dz=Math.sin(a)*.215,h=.72+rng()*.4
    g.panel([x-.15*dz,.619,z+.15*dx],[x+.37*dx-.29*dz,.48*h+.39,z+.37*dz+.29*dx],
      [x+dx,h,z+dz],[x+.43*dx+.26*dz,.54*h+.29,z+.43*dz-.26*dx],leaves[j%leaves.length])
  }
  const blossom=seed%2?0xeb4b41:0xf2b234
  for(let j=0;j<9;j++) {
    const h=.811+rng()*.229
    g.round(rng()*1.24-.62,h,rng()*.34-.17,.064,.04,.061,blossom,4)
  }
  g.shadow(0,0,2.72,1.54)
}

function bicycle(g:Block,color:number) {
  const z=.086
  for(const x of [-.525,.525]) {
    const rim=(t:number):Point=>[x+.33*Math.sin(t),.358+.33*Math.cos(t),z]
    for(let i=0;i<14;i++) {
      g.rail(rim(i*Math.PI/7),rim((i+1)*Math.PI/7),.039,0x232727)
      if(i<7)g.rail(rim(i*Math.PI/7),rim((i+7)*Math.PI/7),.011,lightSteel)
    }
  }
  const seat:Point=[-.162,.826,z],rear:Point=[-.525,.37,z],crank:Point=[-.04,.371,z],fork:Point=[.312,.827,z]
  for(const [a,b] of [[rear,crank],[rear,seat],[seat,fork],[seat,crank],[crank,fork]]){
    g.rail(a,b,.046,color)
  }
  g.rail([.525,.37,z],[.264,1.02,z],.046,steel)
  g.rail([.264,1.02,-.135],[.264,1.02,.314],.044,metal)
  g.box(-.175,.91,z,.235,.087,.13,metal)
  g.rail(seat,[-.175,.895,z],.033,metal)
  g.rail([-.119,.334,z],[.01,.43,z],.029,metal)
}

export function rack(g:Block,color:number) {
  const points:Point[]=[[-.38,.01,0],[-.38,.68,0],[-.309,.806,0],[-.193,.838,0],
    [.193,.838,0],[.309,.806,0],[.38,.68,0],[.38,.01,0]]
  for(let i=1;i<points.length;i++)g.rail(points[i-1],points[i],.057,steel)
  for(const x of [-.38,.38])g.box(x,.019,0,.12,.15,.23,metal)
  if(color)bicycle(g,color)
  g.shadow(0,0,2.165,.96)
}

export function patio(g:Block,color:number,canopy=true) {
  // One compact cafe bay, with an octagonal canvas shade and two bistro chairs.
  const top=.824
  g.round(0,-.06,0,.164,.23,.173,metal)
  g.round(0,.09,0,canopy?2.657:.69,.043,.032,steel)
  g.round(0,top-.061,0,.071,.472,.472,wood,12)
  for(const sign of [-1,1]) {
    const x=sign*.738,back=x+.179*sign
    g.box(x,.456,0,.438,.069,.424,wood)
    g.box(back,.81,0,.06,.219,.411,color)
    for(const z of [-.173,.173]) {
      g.rail([x-.223*sign,-.025,z],[x+.146*sign,.439,z],.036)
      g.rail([x+.223*sign,-.025,z],[x-.146*sign,.439,z],.036)
      g.rail([x+.146*sign,.439,z],[back,.875,z],.033)
    }
    g.round(.14*sign,top+.013,.214*sign,.138,.043,.055,oldWhite)
    g.shadow(x,0,1.5,1.15)
  }
  g.shadow(0,0,3.45,2.35)
  if(!canopy)return
  const spot=(i:number,y:number,r:number):Point=>[Math.cos(i*Math.PI/4)*r,y,Math.sin(i*Math.PI/4)*r]
  for(let i=0;i<8;i++){
    const a=spot(i,2.19,1.298),b=spot(i+1,2.19,1.298)
    g.panel(spot(i,2.78,.042),a,b,spot(i+1,2.78,.042),color)
    g.panel(a,b,spot(i+1,2.06,1.297),spot(i,2.06,1.297),i%2?color:oldWhite)
    g.rail(spot(i,2.74,.042),a,.02,steel)
  }
  g.round(0,2.752,0,.099,.095,.046,metal)
}

export function board(g:Block,index:number) {
  for(const d of [-1,1]) {
    for(const z of [-.324,.324])g.rail([d*.236,-.035,z],[d*.063,1.02,z],.058,wood)
    g.box(d*.075,.549,0,.119,.823,.733,wood)
    g.sign(index,d*.141,.548,0,.67,.77,d*halfTurn)
  }
  g.box(0,.989,0,.192,.077,.795,wood)
  g.shadow(0,0,1.45,1.06)
}

// The setback at Midway is wide enough for two separate patios. Keep an open
// channel to the entrance, and keep the rail behind the mapped walking path.
export function terraces(g:Block,front:[number,number,number,number,number]){
  const [x,z,nx,nz]=front
  const frame=(u:number,v:number)=>g.frame({x:x+u*nz+v*nx,z:z-u*nx+v*nz,angle:Math.atan2(nx,nz)})
  const iron=0x212831
  for(const s of [-1,1]){
    const inside=2.23*s, outside=7.04*s
    const d=s>0?4.06:4.97
    const outer=s*5.83
    patio(frame(outer,d-1.6),red)
    patio(frame(3.47*s,d-1.55),red,false)
    planter(frame(outer,d+.36),66)
    planter(frame(s*3.51,d+.36),22)
    frame(0,0)
    for(const u of [inside,outside]) {
      g.box(u,1.416,d,.077,2.82,.077,iron)
      g.box(u,.469,d,.111,1.097,.111,iron)
      g.box(u,.971,(d+.42)*.5,.075,.073,d-.42,iron)
      g.box(u,.19,(d+.42)*.5,.069,.065,d-.42,iron)
      for(let i=.46;i<d;i+=.455)g.box(u,.58,i,.035,.74,.035,iron)
    }
    for(let j=0;j<=15;j++){
      const u=inside+(outside-inside)*j/15
      g.box(u,.58,d,.036,.826,.036,iron)
    }
    const mid=(inside+outside)/2
    g.box(mid,.967,d,4.84,.092,.094,iron)
    g.box(mid,.167,d,4.84,.059,.071,iron)
    g.box(mid,1.034,d,4.84,.067,.117,red)
    // Festoon cord, with short pendant stems below each suspension line.
    function bulb(i:number):Point{
      const t=i/13
      return [inside+t*(outside-inside),2.79-.41*Math.sin(Math.PI*t),d]
    }
    for(let i=0;i<13;i++){
      g.rail(bulb(i),bulb(i+1),.019,iron)
      const [u,y,v]=bulb(i)
      g.box(u,y-.048,v,.038,.097,.038,iron)
      g.box(u,y-.123,v,.071,.078,.071,oldWhite,light)
    }
    g.shadow(mid,d,6.1,4.2,pool)
    g.shadow(mid,d,6.4,.54)
  }
  board(frame(-1.93,5.45),14)
}

// Low stone pots fit in the narrow gaps between adjacent storefronts. The
// radial habit and the smaller flowers distinguish them from the railing boxes.
export function pot(g:Block,seed:number) {
  const r=random(seed)
  const tone=seed%2?0x444d52:0x857968
  g.round(0,-.075,0,.152,.203,.202,metal)
  g.round(0,.077,0,.456,.19,.273,tone)
  g.round(0,.533,0,.078,.288,.288,tone)
  g.round(0,.612,0,.015,.26,.255,0x3f2c25)
  for(let j=0;j<50;j++){
    const a=j*2.4,diameter=.13+.24*r(),x=Math.cos(a)*diameter,z=Math.sin(a)*diameter
    const y=.84+r()*.36-diameter*1.05
    const colors=[0x336633,0x44874b,0x679342,0x78a44d]
    g.panel([0,.62,0],[x*.45-z*.17,.879,z*.45+x*.17],[x,y,z],
      [x*.54+z*.21,.803,z*.54-x*.21],colors[j%4])
  }
  for(let j=0;j<7;j++){
    const a=r()*2*Math.PI
    g.round(Math.sin(a)*.153,.817+r()*.136,Math.cos(a)*.153,.064,.03,.069,
      j%3===1?0xffd877:0xef6a5c,4)
  }
  g.shadow(0,0,1.38,1.03)
}
