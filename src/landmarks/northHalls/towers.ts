import { shrubs, block, canopy, curtain, east, entry, iron, north, post, rack, rail, rect, rooftop, side, south,
  type Site, type Wall, west } from './details'
import type { Bay } from '../stadium/geometry'
import { Pane, type Yard } from './materials'

// The three North Towers share a T plan. Their glass vestibules, wall
// openings, plinth and mechanical levels differ. These represent the
// standing exteriors before the announced renovation and removal work.
export function tower(s:Site){
  const {yard:y,b,f}=s
  const jones=b.name==='Jones Tower',drackett=b.name==='Drackett Tower'
  const left=jones?3.28:2.59,right=jones?61.63:drackett?59.1:58.25
  const center=(left+right)/2
  const stem=jones?28.26:drackett?25.72:24.91
  const back=jones?26.62:drackett?26.47:25.76
  const front=jones?37.68:drackett?37.49:36.92
  const stories=drackett?11:12
  const h=3.03,base=jones?3.96:drackett?6.49:5.03,top=base+h*stories
  const brick=jones?0xad6345:drackett?0xb76040:0xb76b4d
  const outline=[left,back,stem,back,stem,2.54,stem+4.79,2.54,stem+4.79,.06,stem+10.96,.06,
    stem+10.96,back,right,back,right,back+4.88,right+2.5,back+4.88,right+2.5,front-1.36,
    right,front-1.36,right,front,left,front,left,front-1.36,.07,front-1.36,.07,back+4.77,left,back+4.77]
  const windows=({f:g,w,i}:Wall)=>{
    const main=i===12
    const n=main?(jones?20:17):Math.round(w/(jones?2.79:3.48))
    const cornice=jones?0xc7b9a4:0xc9b697
    y.finish.box(g,0,top+.58,.036,w+.07,1.12,.19,cornice)
    y.detail.box(g,0,top+1.16,.049,w+.19,.12,.27,0xe5d8bf)
    if(w<7.12)return
    const dx=(w-2.04)/n
    for(let k=0;k<n;k++){
      const j=Math.min(k,n-1-k)
      const x=dx*(k+.5-n*.5)
      const plain=j<2
      const narrow=jones||j===0||j===3||j===4
      const width=narrow?.953:1.88
      if(!plain)y.finish.panel(g,x,base+h*stories/2,.038,width+.12,h*stories,
        jones?0x938c79:drackett?0xabaab0:0xcdc7bc)
      for(let i=0;i<stories;i++){
        const mid=base+h*(i+.605)
        y.pane(g,x,mid,.071,width,1.36,Pane.Dark,k*11+i*5+j,0xcbd0ce)
        if(i<3)y.detail.box(g,x,mid-.724,.068,width+.15,.088,.165,0x95897d)
      }
      if(k%2===1)y.detail.panel(g,x,top+.54,.158,.35,.34,0xab9679)
    }
    if(main){
      const name=jones?'Jones':drackett?'Drackett':'Taylor'
      const x=jones?-10:drackett?4.79:6.41
      for(const [k,text] of [name,'Tower'].entries()){
        const u=dx*Math.round(x/dx)+dx*(jones?0:.5)
        y.sign(g,u,base+1.79-.53*k,.16,1.73,.4,text,0xe8d6be)
      }
    }
  }
  block(s,outline,-.43,top,brick,0x948a7d,e=>{
    windows(e)
    const g=e.f
    if(!jones)y.finish.panel(g,0,base/2-.1,.023,e.w,base+.37,0xcfc2ab)
    if(e.w>6){
      const n=Math.round(e.w/3.45)
      for(let i=0;i<n;i++){
        const x=(i+.5-n/2)*e.w/n
        if(e.i===12&&Math.abs(x)<11.95)continue
        y.pane(g,x,base*.62,.058,.93,1.57,Pane.Dark,i*3)
      }
      if(jones)y.detail.box(g,0,2.83,.057,e.w,.25,.18,0xcfc2ab)
    }
  })
  block(s,rect(stem+.43,back-9.4,stem+10.45,back+.23),top,top+4.08,brick,0xaba497)
  rooftop(y,f,stem+5.36,7.76,top,6.94,3.87,3)
  for(const x of [left+8,right-8])rooftop(y,f,x,back+4.84,top,3.29,2.55,1)
  for(const [u,z,d] of [[.06,back+7.07,west],[right+2.51,back+7.07,east],[stem+7.99,.05,north]])
    entry(y,side(f,u,z,d),0,.089,1.96,2.46,0x79736a)
  if(jones){
    block(s,rect(19.29,front,36.13,46.31),-.32,3.68,0xd8cbb4,0xb4ad9c,undefined,false)
    const g=side(f,27.71,46.33,south)
    curtain(y,g,-3.14,.041,.12,3.61,10.56,4,2,Pane.Curtain,0x75736c)
    for(const a of [1.18,2.32,3.51])y.detail.box(g,-1.39,a,.247,7.09,.13,.43,0xc2c1b7)
    for(const x of [3.49,4.47,5.45])y.pane(g,x,1.68,.082,.55,2.5,Pane.Dark,0)
    entry(y,g,-6.56,.219,2.25,2.43,0xa8a7a0)
    canopy(y,g,-5.3,.11,6.45,2.76,b.name,0x928c82,1.52)
    curtain(y,side(f,19.25,41.97,west),0,.092,.1,3.51,8.55,3,2,Pane.Curtain,0x828478)
    rack(y,g,12.94,-6.88,7)
  }else if(drackett){
    block(s,[1.64,37.49,45.73,37.49,45.73,46.87,20.59,46.87,20.59,42.81,1.64,42.81],-.37,4.04,
      0xb9ad9f,0xe1ded4,undefined,false)
    const g=side(f,33.17,46.93,south)
    curtain(y,g,0,.053,.17,3.93,24.89,10,3,Pane.Curtain,0x777873,0xd1e2cd)
    for(const x of [-8.59,8.77])y.finish.panel(g,x,1.68,.15,7.16,2.72,0x96a9a4)
    for(const h of [1.02,1.98,2.98,3.98])for(const a of [-1,1])y.detail.box(g,a*8.69,h,.28,7.46,.11,.47,0xbabbb0)
    for(const x of [-2.81,-.19])entry(y,g,x,.153,2.54,2.76,0x828077)
    canopy(y,g,-1.3,.22,8.04,3.15,b.name,0x9b958c,1.62)
    rack(y,g,17.9,-6.35,6)
  }else{
    // Taylor's stone entrance portico stands above a pair of terraces.
    const g=side(f,center,front+.041,south)
    block(s,rect(left,18.18,stem,back),-.36,base,0xbeaf97,0xa7a096,undefined,false)
    y.finish.box(g,0,.57,1.85,12.48,1.59,3.7,0xb0a18c)
    y.finish.box(g,0,.27,4.29,7.85,1.26,1.76,0xb5a692)
    shrubs(y,g,0,5.67,6.86,.81)
    for(const d of [-1,1]){
      for(let j=0;j<8;j++)y.detail.box(g,d*5.05,.082+j*.161,5.94-j*.296,2.39,.16,.57,0xb8ad9c)
      rail(y,side(g,d*6.26,2.02,east),0,0,1.28,3.27,10,0xcac6b9)
    }
    entry(y,g,0,.091,3.87,2.99,0x696b65,1.36)
    for(const x of [-5.72,-3.46,-1.49,1.49,3.46,5.72])y.finish.box(g,x,2.88,3.29,.47,3.1,.61,0xb2a68c)
    y.finish.box(g,0,4.41,2.21,14.35,.24,4.62,0xbdb8ad)
    y.finish.box(g,0,4.55,4.34,7,.21,1.58,0xaba9a2)
  }
}

// Three flagpoles in the forecourt, with the folds formed in meter space.
function flag(y:Yard,f:Bay,x:number,kind:number){
  const height=kind===1?12.09:11.29
  post(y.detail,f,x,0,-1.04,height,.083,0xb5b2ac)
  y.detail.box(f,x,height,0,.18,.17,.17,0xc9a656)
  const cloth=(u:number,v:number,d=0)=>f(
    x-u*2.92,height-.12-1.57*v-.31*u+.045*Math.sin(8*u),
    d+u*.37+Math.sin(11*u+v*.44+kind)*.21*u)
  const white=0xece6dc,red=0xb92637,blue=0x293d5b
  for(let j=0;j<12;j++){
    const u=j/12,t=(j+1)/12
    if(kind===1){
      for(let k=0;k<13;k++){
        const color=k<7&&j<5?blue:k%2===0?red:white
        y.detail.quad(cloth(u,k/13),cloth(t,k/13),cloth(t,(k+1)/13),cloth(u,(k+1)/13),color)
      }
    }else{
      y.detail.quad(cloth(u,0),cloth(t,0),cloth(t,1),cloth(u,1),kind?0x292935:0xb32439)
    }
  }
  if(kind===1){
    for(let r=0;r<9;r++)for(let j=0;j<6-r%2;j++){
      const u=(j+.51+r%2*.5)*.067,v=(r+.57)*.059
      y.detail.quad(cloth(u-.006,v-.01,.014),cloth(u+.006,v-.01,.014),cloth(u+.006,v+.01,.014),cloth(u-.006,v+.01,.014),white)
    }
  }else{
    const border=(k:number,r:number)=>cloth(.5+Math.cos((k+.5)*Math.PI/4)*.235*r,
      .5+.376*Math.sin((k+.5)*Math.PI/4)*r,.026)
    for(let k=0;k<8;k++)y.detail.quad(border(k,1),border(k+1,1),border(k+1,.61),border(k,.61),kind?red:white)
  }
}

export function lawrence(s:Site){
  const {yard:y,f,b}=s
  const top=34.17,hotel=0xb7aa99,red=0x773d33
  block(s,[0,0,63.08,.1,63.09,52.78,45.41,52.78,45.4,57.66,31.48,57.66,31.48,52.78,
    6.13,52.78,6.13,15.06,.12,15.06],-.63,5.53,hotel,0x9d9384,({f:g,w})=>{
    if(w<3)return
    for(let k=0;k<Math.round(w/3.48);k++)y.pane(g,-w/2+(k+.5)*3.46,2.48,.051,2.84,2.79,Pane.Dark,k)
  },false)
  block(s,rect(6.21,34.75,63.08,52.75),5.5,top,hotel,0xafa591,({f:g,w,side:d})=>{
    const base=5.54,h=2.79
    const panel=w/6
    for(let k=0;k<=10;k++)y.detail.box(g,0,base+h*k,.071,w,.059,.139,0xcec5b9)
    if(d===east||d===west)return
    for(let j=0;j<6;j++){
      const x=panel*(j-2.5)
      y.finish.box(g,x-panel/2,19.76,.058,.19,28.54,.32,0xd1b399)
      for(let k=0;k<10;k++){
        const a=base+h*k
        y.finish.panel(g,x,a+.521,.047,panel-.11,.962,red)
        y.finish.panel(g,x,a+.511,.075,panel*.489,.774,0xcaab80)
        for(const i of [-1,1])y.pane(g,x+panel*i*.244,a+1.875,.083,panel*.484,1.53,Pane.Hotel,j*13+k*3+i)
      }
    }
    y.finish.box(g,0,top-.02,.02,w,.82,.28,0xb8aa98)
  },false)
  for(let j=0;j<5;j++)rooftop(y,f,12+j*10.9,46.64,top,4.74,2.86,2)
  rooftop(y,f,31.43,40.49,top,17.15,4.54,5)
  const g=side(f,56.94,67.32,south)
  y.finish.box(g,0,3.72,-7.2,12.66,1.29,14.71,0xbcb1a1)
  for(const i of [-1,1]){
    y.finish.box(g,i*5.37,2,-.78,1.85,4.36,1.58,0xa99e91)
    y.finish.box(g,i*5.37,4.32,-.78,2.09,.51,1.98,0x5a4843)
    for(const d of [-1,1])y.detail.panel(g,i*5.37+d*.34,1.76,.024,.19,2.73,iron)
  }
  y.sign(g,0,3.72,.233,6.21,.59,'328 West Lane Avenue',0x443734)
  const arc=(i:number,h:number,z:number)=>g((i-10)*.507,4.6+2.61*(1-((i-10)/10)**2)+h,z)
  for(let j=0;j<20;j++){
    for(const z of [0,-2.8,-5.6])y.detail.quad(arc(j,0,z),arc(j+1,0,z),arc(j+1,.14,z),arc(j,.14,z),red)
    y.detail.quad(arc(j,0,0),arc(j+1,0,0),arc(j+1,0,-5.6),arc(j,0,-5.6),0xa96b60)
    y.detail.quad(arc(j,0,.02),arc(j+.3,0,.02),arc(j+1,-.68,.02),arc(j+.7,-.68,.02),red)
  }
  entry(y,g,0,-14.29,3.39,2.91)
  const postFrame=side(f,43.37,62.67,south)
  for(const [i,x] of [-6.7,-1.35,4.15].entries())flag(y,postFrame,x,i)
  y.detail.box(postFrame,0,1.03,2.64,4.38,2.67,.43,0x322e31)
  y.detail.box(postFrame,0,2.26,2.64,4.39,.44,.46,0xac1931)
  y.sign(postFrame,0,1.46,2.91,3.94,.68,b.name)
  shrubs(y,postFrame,0,3.71,5.71,.73)
}
