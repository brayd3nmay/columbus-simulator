import type { Bay } from '../stadium/geometry'
import { shrubs, block, curtain, east, entry, iron, north, rack, rail, rect, rooftop, side, south, stone,
  type Site, type Wall, west } from './details'
import { Pane, type Yard } from './materials'

const shell=0xad624a,buff=0xdac697
function bands(s:Site,wall:Wall,high:boolean){
  const {f,w,i}=wall,{yard:y}=s
  const count=high?4:3,base=high?3.46:.14,spacing=2.96
  const ceiling=base+count*spacing
  y.finish.box(f,0,ceiling+.42,0,w+.096,.84,.18,buff)
  y.finish.box(f,0,ceiling+.85,.015,w+.18,.095,.31,0xd6d0bc)
  y.finish.panel(f,0,base*.5-.17,.015,w,base+.37,high?stone:0xb3a68f)
  if(w<4.36)return
  const n=Math.round(w/3.48),d=(w-.87)/n
  for(let j=0;j<n;j++){
    const x=(j+.5-n/2)*d
    const wide=j%4===1||j%4===0&&j>0
    const width=wide?Math.min(d*.71,2.03):1.18
    if(wide)y.finish.panel(f,x,base+spacing*count/2,.024,width,spacing*count,buff)
    if(high){
      y.pane(f,x,1.63,.033,Math.min(1.8,d*.68),1.78,Pane.Aluminum,3*i+j,0xcfc7b3)
      y.detail.panel(f,x,.666,.045,Math.min(1.94,d*.71),.125,stone)
    }
    for(let k=0;k<count;k++){
      const a=base+spacing*(k+.71)
      y.pane(f,x,a,.061,width,1.54,Pane.Aluminum,7*i+5*j+k*3,0xe9e6db)
      y.detail.box(f,x,a-.81,.081,width+.06,.091,.174,0xbcb8a8)
    }
    if(j%4===3)y.detail.box(f,x+d*.44,ceiling/2,.098,.083,ceiling+.81,.12,0xc3bbaf)
  }
}

function lounge(s:Site,left:number,right:number,z:number,back:number,door:boolean){
  const {yard:y,f,b}=s
  const width=right-left,span=width-(door?3.4:.89)
  const g=side(f,(left+right)/2,z,north)
  block(s,rect(left,z,right,back),-.39,3.62,shell,0x928982)
  const x=door?1.29:0
  y.finish.box(g,0,3.69,.286,width+.4,.162,.86,0xd1cdc5)
  y.detail.box(g,0,3.42,.18,width+.16,.31,.47,0x512f2b)
  y.finish.panel(g,x,1.72,.049,span,3.05,0x503028)
  for(let j=0;j<4;j++){
    const u=x+span*((j+.5)/4-.5)
    y.pane(g,u,1.77,.077,span/4-.08,2.86,Pane.Ground,j,0xe2dcca)
    y.detail.box(g,u-span/8,1.76,.18,.095,2.95,.22,0xbbaf90)
  }
  for(let i=0;i<=6;i++)y.detail.box(g,x,.317+i*.48,.135,span,.085,.126,0xbdb698)
  y.detail.box(g,x,.217,.082,span+.12,.147,.23,0xb49b82)
  if(door)entry(y,g,-width*.5+1.47,.075,1.8,2.93,0x8c7765)
  y.sign(g,door?-width*.23:0,4.01,.577,Math.min(width*.77,b.name.length*.383),.73,b.name,0xdbd1b1)
  if(!door){
    const e=side(f,right,(z+back)/2,east)
    y.pane(e,0,1.74,.033,back-z-.49,2.95,Pane.Ground,5)
    for(let i=0;i<=6;i++)y.detail.box(e,0,.317+i*.48,.121,back-z-.51,.085,.129,0xbdb698)
  }
  if(b.name==='Halloran House')rack(y,g,2.24,4.22,6)
  if(!door)shrubs(y,g,0,.75,width*.83,.51)
}

function landing(s:Site,g:Bay,w:number,d:number){
  const {yard:y}=s
  y.finish.box(g,0,2.97,.55*d,w,.174,d+.21,0xc1bbb5)
  y.detail.box(g,0,2.858,.55*d,w-.165,.087,d,0x8f745a)
  entry(y,g,0,.21,2.14,2.61,0x97918b)
  for(const i of [-1,1]){
    const a=w*.5*i
    y.wall(g,a,1.34,d,.31,3.11,shell)
    y.finish.quad(g(a,-.21,0),g(a,-.21,d),g(a,2.92,d),g(a,2.92,0),0x9c503b)
  }
}

function curvedPorch(s:Site){
  const {yard:y,f}=s
  const arc=(i:number,r:number,h:number)=>{
    const a=(i/11-.5)*1.164
    return f(36+r*Math.sin(a),h,18.12-r*Math.cos(a))
  }
  for(let i=0;i<11;i++){
    for(const [a,b,r,color] of [[3.05,3.21,18.36,0x97948b],[3.21,3.36,18.5,0xbcbbae],[3.36,3.46,18.6,0xd7d3ca]])
      y.finish.quad(arc(i,r,a),arc(i,r,b),arc(i+1,r,b),arc(i+1,r,a),color)
    y.finish.quad(arc(i,18.55,3.45),arc(i+1,18.55,3.45),arc(i+1,10,3.45),arc(i,10,3.45),0x908b84)
    y.finish.quad(arc(i,18.39,3.07),arc(i+1,18.39,3.07),arc(i+1,10,3.07),arc(i,10,3.07),0x897c6e)
    if(i<6){
      const angle=(i/11-.5)*1.164
      y.finish.box(f,36+17.96*Math.sin(angle),1.42,18.12-17.96*Math.cos(angle),.38,3.45,.44,0x884c35)
    }
  }
  const g=side(f,39,1,north)
  y.finish.box(g,0,1.31,-1.66,6.34,3.47,2.2,0x95948a)
  y.sign(g,0,3.81,.86,4.83,.78,'Houck House',0xb9a590)
  // Small painted heart on the porch wall.
  for(let i=0;i<28;i++){
    const p=(k:number,r:number)=>{
      const t=2*Math.PI*k/28
      return g(r*Math.sin(t)**3,1.49+r*(13*Math.cos(t)-5*Math.cos(t*2)-2*Math.cos(t*3)-Math.cos(t*4))/16,-.518)
    }
    y.detail.quad(p(i,1),p(i+1,1),p(i+1,.612),p(i,.612),0xb3142e)
  }
  for(const d of [-1,1]){
    y.detail.quad(g(d*2.28,.06,-.506),g(d*1.54,.07,-.506),g(d*.44,1.85,-.506),g(d*1.03,1.74,-.506),0xbb0f2a)
    for(let j=0;j<4;j++){
      const x=d*(1.06-j*.13)
      y.detail.quad(g(x,1.45,-.496),g(x-d*.09,1.45,-.496),g(x-d*.22,2.01-j*.029,-.496),g(x-d*.12,2.02-j*.029,-.496),0xc4112d)
    }
  }
  const door=side(f,45.76,4.35,east)
  y.finish.box(door,0,1.41,-.77,4.96,3.47,1.57,0xa86346)
  entry(y,door,0,.061,2.14,2.76,0xc3c5c1)
  y.finish.box(door,0,3.225,-1.5,5.53,.23,4.02,0xc1bbb1)
  y.finish.panel(door,0,3.53,-3.6,5.17,.59,0x9d6347)
}

export function older(s:Site){
  const {f,yard:y,b}=s,k=b.name.split(' ')[0]
  const archer=k==='Archer', houck=k==='Houck', linear=k==='Halloran'||k==='Haverfield'
  if(archer){
    block(s,[0,2.65,11.34,2.65,11.34,42.14,16.93,42.14,16.93,55.95,13.35,55.95,13.35,58.58,
      3.96,58.58,3.96,53.21,0,53.21],-.34,16.15,0xb96b4b,0x9c968e,e=>bands(s,e,true))
    block(s,rect(1.38,.1,7.42,3),-.28,15.65,shell,0xa39c8f)
    block(s,rect(11.38,42.12,15.69,48.5),3.36,18.81,shell,0xbcb5a8)
    const g=side(f,21.92,49.58,east)
    block(s,rect(16.73,42.67,21.89,56.48),-.38,3.63,0x855341,0xbbc0bc)
    curtain(y,g,1.48,.05,.13,3.47,9.41,5,2,Pane.Curtain,0xadb6b5)
    y.finish.box(g,0,3.81,-2.05,15.46,.31,7.76,0xb0b3b1)
    y.finish.box(g,-5.28,1.72,1.14,.23,4.03,.19,iron)
    y.finish.box(g,6.33,1.72,1.14,.23,4.03,.19,iron)
    entry(y,g,-4.92,.075,2.3,2.97,0xd2cec7)
    y.sign(g,-4.86,3.37,.125,3.49,.56,b.name)
    rooftop(y,f,5.6,25,16.2,5.31,9.83,2)
    shrubs(y,f,12.53,30.92,2.28,.58)
    rail(y,side(f,13.44,48.53,south),0,0,18.83,4.16,3,0xb0b3b4)
    return
  }
  if(linear){
    const hall=k==='Halloran'
    const start=hall?2.9:2.7,end=hall?54.24:53.68,z=hall?6.3:6.76
    const p=rect(start,z,end,17.73)
    block(s,p,-.39,9.85,shell,0x908a83,e=>bands(s,e,false))
    block(s,rect(.15,10.92,start+.03,16.5),-.33,9.71,shell,0x9d968b)
    block(s,rect(end-.01,9.36,end+(hall?3.1:3.43),16.37),-.29,9.81,shell,0x958e84)
    lounge(s,start,hall?18.24:17.19,.05,z+.05,true)
    if(!hall){
      block(s,rect(.17,3.76,2.76,10.98),-.31,3.5,0xba7355,0x9d9789)
      rail(y,side(f,1.4,3.66,north),0,0,1.25,2.56,8)
    }
    entry(y,side(f,.12,13.68,west),0,.028,2.07,2.42,0x8f8981)
    entry(y,side(f,end+(hall?3.1:3.43),14.12,east),0,.072,1.87,2.37,0x938e84)
    rooftop(y,f,9.44,11.47,9.88,4.14,2.82,2)
    rooftop(y,f,39.2,12.65,9.87,2.97,2.61,1)
    return
  }
  const hi=houck?16.15:9.85
  const end=houck?45.75:45.18,z=houck?6.67:3.76,d=houck?18.16:15.41
  const foot=houck?36.22:33.22
  const p=[2.58,z,end,z,end,foot,end-11.2,foot,end-11.2,d,3.26,d,3.26,d-3.1,.12,d-3.1,.12,z+1.14,2.58,z+1.14]
  block(s,p,-.39,hi,shell,0x918981,e=>bands(s,e,houck))
  if(houck){
    curvedPorch(s)
    landing(s,side(f,4.4,6.68,north),3.6,3.77)
    y.finish.box(f,41.77,1.6,6.73,7.94,3.45,8.21,0xa56a4c)
    entry(y,side(f,.1,9.42,west),0,.046,1.8,2.71)
  }else{
    lounge(s,k==='Norton'?34.25:35.76,end,.033,z+.05,false)
    landing(s,side(f,end,8.74,east),3.64,2.8)
    rack(y,side(f,end,20.12,east),0,1.56,4)
  }
  const front=side(f,end-6.3,foot,south)
  block(s,rect(end-9.86,foot-.03,end-4.33,foot+2.74),-.37,hi-.07,shell,0x8d867f)
  entry(y,front,-.78,2.77,1.89,2.59)
  rooftop(y,f,end-5.76,z+6.4,hi+.02,4.16,3.36,2)
  rooftop(y,f,19.22,z+4.06,hi+.02,1.66,2.09,1)
}

function limestoneWindows(y:Yard,g:Bay,x:number,top:number,w:number,index:number,count=4){
  for(let j=0;j<count;j++){
    const a=top-1.72-j*3.08
    const h=j===3?1.58:1.74
    y.finish.panel(g,x,a,.057,w+.27,h+.27,0xd3c3a6)
    y.pane(g,x,a,.088,w,h,Pane.Tudor,j*7+index*3,0xe5d2bd)
    y.detail.box(g,x,a-h*.5-.11,.124,w+.38,.158,.28,0xc8b599)
  }
}

function gable(y:Yard,g:Bay,x:number,w:number,base:number,rise:number){
  const p=g(x,base+rise,.16)
  const a=g(x-w/2,base-.03,.16),b=g(x+w/2,base-.03,.16)
  y.brick.quad(a,b,p,p,0x98563a,[0,0,w/2.16,rise/2.16])
  for(const d of [-1,1]){
    const u=x+w*d*.5
    y.finish.quad(g(x,base+rise,.23),g(u,base-.02,.23),g(u,base+.22,.23),g(x,base+rise+.26,.23),0xe0d0ad)
    for(let j=0;j<3;j++){
      const e=x+d*(.486-j*.058)*w
      const h=base+rise*(.044+j*.114)
      y.detail.box(g,e,h,.183,.31,.69,.27,0x925035)
      y.detail.box(g,e,h+.37,.196,.37,.078,.27,0xc9b396)
    }
  }
  y.finish.panel(g,x,base+.94,.199,.26,.88,0xc7b792)
  y.detail.panel(g,x,base+.94,.217,.122,.75,0x332525)
}

export function mendoza(s:Site){
  const {yard:y,f}=s
  const t=12.71
  block(s,rect(13.04,0,22.58,48.48),-.36,t,0x985035,0x78716a,({f:g,w,i})=>{
    if(i===3)return
    const n=i===1?9:2
    for(let j=0;j<n;j++)limestoneWindows(y,g,w*((j+.5)/n-.5),t,2.45,i+j)
  })
  const ridge=(z:number)=>f(17.48,t+2.73,z)
  for(const z of [0,48.47])y.finish.quad(f(12.95,t,z),f(22.76,t,z),ridge(z),ridge(z),0x884330)
  for(const x of [12.95,22.76])y.finish.quad(f(x,t,0),f(x,t,48.47),ridge(48.47),ridge(0),0x777169)
  for(const [a,b] of [[.09,12.54],[18.46,30.52],[35.45,48.43]]){
    const center=(a+b)/2,w=b-a
    const front=side(f,.16,center,west)
    block(s,rect(.16,a,13.17,b),-.34,t,0x9c543a,0x796e63,({f:g,i})=>{
      if(i===1||i===3)return
      for(const j of [-1,1])limestoneWindows(y,g,j*3.48,t,2.92,4*i+j)
    })
    for(const d of [-1,1]){
      const x=d*w*.296
      gable(y,front,x,4.96,t,3.46)
      limestoneWindows(y,front,x,t,2.86,2+d)
      limestoneWindows(y,front,d*1.11,t,.87,14+d,center>20?3:4)
      const z=center+x
      for(const z1 of [z-2.51,z+2.51])y.finish.quad(f(.1,t,z1),f(10.61,t,z1),f(10.61,t+3.46,z),f(.1,t+3.46,z),0x716c66)
      const last=f(10.61,t+3.46,z)
      y.finish.quad(f(10.61,t,z-2.51),f(10.61,t,z+2.51),last,last,0x793e32)
      const roof=side(f,7.94,center+d*w/2,d===1?south:north)
      for(const x of [5.21,10.67])y.finish.quad(f(x,t,center+d*w/2),f(x,t,center),f(7.94,t+2.91,center),f(7.94,t+2.91,center+d*w/2),0x726c66)
      gable(y,roof,0,5.34,t,2.91)
    }
    const mid=(center>20)
    if(mid){
      for(const dir of [-1,1])shrubs(y,front,dir*3.77,.81,3.88,.57)
      y.finish.box(front,0,1.29,.114,2.59,2.96,.3,0x693326)
      entry(y,front,0,.267,1.53,2.48,0x75432b)
      y.detail.panel(front,0,1.13,.425,1.28,1.67,0x6c3923)
      for(const i of [-1,1])rail(y,side(front,i*1.46,1.4,east),0,0,0,2.65,3)
    }
    if(center>20&&center<30)y.sign(front,0,6.18,.14,3.3,.43,'Mendoza House',0xe3d1b0)
  }
  for(const [a,b] of [[12.54,18.46],[30.51,35.45]]){
    const mid=(a+b)/2
    const g=side(f,2.99,mid,west)
    for(const d of [-1,1]){
      const x=d*((b-a)*.5-.47)
      y.finish.box(g,x,1.36,-.542,1.02,3.2,1.06,0x8f4833)
      y.wall(g,x,1.36,0,1.02,3.2,0x9e4f33)
      y.finish.box(g,x,3,.06,1.27,.19,1.31,stone)
      y.detail.box(g,x,3.21,.08,.81,.29,.91,0xb7a385)
      y.detail.box(g,x,3.44,.08,.46,.22,.46,0xb7a385)
      entry(y,side(f,10.31,mid+d*(b-a)*.5,d===1?north:south),0,.08,1.91,2.56,bronzeDoor)
    }
    // Wrought-iron leaves held open on either side of the entrance walk.
    for(const d of [-1,1]){
      const leaf=side(g,d*((b-a)*.5-.85),-1.18,east)
      for(let j=0;j<3;j++)rail(y,leaf,0,0,.1+j*.945,2.36,9)
    }
    limestoneWindows(y,side(f,13,mid,west),0,t,2.79,21)
  }
}
const bronzeDoor=0x643b29
