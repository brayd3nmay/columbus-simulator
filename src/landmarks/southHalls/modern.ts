import type { Bay, Point } from '../stadium/geometry'
import { bay } from '../stadium/geometry'
import { type Campus, type Face, turn, spread, cap, cream, ivory, iron } from './architecture'

function screen(s:Campus,f:Bay,x:number,y:number,z:number,w:number,h:number,n:number,rows=1) {
  s.trim.panel(f,x,y,z,w,h,0x4a5660)
  for(let i=0;i<rows;i++){
    spread(n,w,w/n/2,(u,j)=>{
      const v=y+h*((i+.5)/rows-.5)
      s.pane(f,x+u,v,z+.027,w/n-.037,h/rows-.069,'curtain',false,(i*3+j)%7===0?0xe1effb:0xffffff)
    })
  }
}

function joining(a:Point,b:Point):Face{
  const dx=b[0]-a[0],dz=b[2]-a[2]
  return Object.assign(bay((a[0]+b[0])/2,(a[2]+b[2])/2,Math.atan2(-dz,dx)),{w:Math.hypot(dx,dz)})
}

// Gunnar Birkerts' law addition turns through the NW corner in three planes.
// The bridge is elevated so pedestrians can follow the open colonnade.
// https://homepages.bluffton.edu/~sullivanm/ohio/columbus/birkerts/
// https://library.osu.edu/sites/default/files/2025-07/Law%20Library%20Drinko%20Hall.jpg
export function drinko(s:Campus){
  const h=18.76,concrete=0xcfc8b9,metal=0x414447
  s.shell(h,concrete,0,[2,3,14],s.stone,0xc4c4ba)
  const west=s.face(2), east=s.face(3), rear=s.face(14)
  const passage=5.21
  for(const f of [west,east,rear]){
    s.stone.panel(f,0,(h+passage)/2,0,f.w,h-passage,concrete)
    s.trim.box(f,0,h+.11,.018,f.w+.14,.41,.21,metal)
    for(const y of [12.47,14.56,15.82,17.24])s.trim.panel(f,0,y,.029,f.w,.061,cap)
    const count=f===rear?13:8
    spread(count,f.w-1.3,2.46,(x,j)=>{
      for(let i=0;i<2;i++){
        if(i===0&&(j%4===3||j===0))continue
        s.trim.box(f,x,14.01+1.57*i,.062,1.87,1.39,.11,0x928c81)
        s.pane(f,x,14.02+1.57*i,.139,1.54,1.13,'curtain',false,0xc4c8ca)
      }
      if(j%4!==3)s.detail.panel(f,x+1.25,15.11,.049,.063,4.18,cap)
    })
  }
  s.deck(passage,0x787b79)
  function solid(f:Bay,a:number,b:number,arcs=true){
    s.stone.panel(f,(a+b)/2,(passage-.36)/2,0,b-a,passage+.36,concrete)
    if(arcs){
      s.stone.panel(f,(a+b)/2,(passage+11.23)/2,.031,b-a,11.23-passage,concrete)
      for(let y=1.56;y<11;y+=1.57)s.trim.panel(f,(a+b)/2,y,.065,b-a,.059,0x9f9c94)
    }
  }
  const left=1.83,right=1.25,ra=-13.91,rb=10.63
  solid(west,left,west.w/2)
  solid(east,-east.w/2,right)
  solid(rear,-rear.w/2,ra)
  solid(rear,rb,rear.w/2)
  const wallW=joining(rear(ra,0),west(left,0)), wallE=joining(east(right,0),rear(rb,0))
  for(const wall of [wallW,wallE]){
    solid(wall,-wall.w/2,wall.w/2,false)
    s.trim.panel(wall,0,2.58,.064,wall.w,5.24,metal)
    screen(s,wall,0,2.28,.083,wall.w-.19,3.91,Math.round(wall.w/1.6))
  }
  const door=turn(wallE,wallE.w*.12,.1)
  s.entry(door,0,.55,.05,2.64,'',metal,2.81)
  s.stairs(door,0,.18,5.91,.52,3,1.27,true)
  s.mark(door,0,4.14,.098,3.92,.48,'The Campus Grind')
  for(const [f,x0,x1] of [[west,-west.w/2,left],[east,right,east.w/2],[rear,ra,rb]] as const){
    const w=x1-x0,x=(x1+x0)/2
    s.trim.panel(f,x,8.19,.039,w,5.95,metal)
    screen(s,f,x,8.63,.061,w-.08,3.34,Math.round(w/2.5),2)
    for(const y of [5.36,6.92,11.22])s.trim.box(f,x,y,.101,w+.05,.154,.28,0x292f33)
    if(f===west)s.mark(f,x,6.24,.13,7.21,.65,'John Deaver Drinko Hall')
    if(f===rear)continue
    for(const u of [x-w*.31,x+w*.31]){
      for(const d of [-1,1])s.column(f,u+d*.597,.69,.04,11.08,.486,0xdedbd2)
      s.trim.box(f,u,11.16,.71,2.67,.32,1.69,metal)
    }
    for(const y of [2.24,3.87,7.06,8.72]){
      const u=f===west?4.96:-2.26
      s.pane(f,u,y,.084,1.08,1.13,'curtain',false,0xa8a8aa)
      s.trim.box(f,u,y-.64,.086,1.35,.13,.23,cap)
    }
  }
  for(const idx of [0,1,15,16,17]){
    const f=s.face(idx)
    s.trim.panel(f,0,h*.5,.072,f.w+.06,h,metal)
    if(f.w>1.16)screen(s,f,0,9.3,.113,f.w-.19,17.75,2,5)
  }
  // The stepped limestone joints and the narrow staggered library windows
  // carry around the bend toward the original High Street range.
  for(const idx of [4,5,7,8,9,10,11,12,13]){
    const f=s.face(idx)
    const long=idx===7||idx===8, grid=long?3.42:2.83
    const count=Math.max(1,Math.floor((f.w-.64)/grid))
    const tone=long?0xbcb8aa:0xd3cabb
    s.band(f,h,.12,.29,metal)
    for(let j=0;j<5;j++){
      const y=2.1+j*3.35
      s.trim.panel(f,0,y-1.39,.055,f.w,.083,cap)
      s.trim.panel(f,0,y+1.38,.062,f.w,.32,tone)
      spread(count,f.w,1.71,(x,i)=>{
        const double=long?i%3!==1:(i+j)%5<2
        const width=double?1.93:.99
        if(!long&&i%5===3&&j%2===1)return
        s.trim.box(f,x,y,.039,width+.23,2.18,.08,0xa39e95)
        s.pane(f,x,y,.086,width,1.96,long?'dining':'curtain',j===0,0xbcc7ce)
        s.detail.box(f,x+width*.5+.27,y,.103,.24,2.71,.19,tone)
      })
    }
  }
  const high=s.face(7)
  for(const x of [-35,-8,19,35]){
    s.stone.box(high,x,9.61,.19,1.23,19.29,.64,0xd4cebf)
  }
  s.trim.box(high,8.19,2.54,.23,11.22,5.13,.52,metal)
  s.entry(high,8.21,.38,.53,3.18,'',cream)
  s.stairs(high,8.21,.63,6.73,.39,3,1.36,true)
  s.trim.box(high,8.19,3.81,1.13,10.33,.27,2.26,cream)
  s.sign(west,6.63,6.34)
  s.paving(rear,-1,-15.18,23.39,18.73,0xc6c1b6,.069)
  s.paving(west,-5.16,-1.85,10.33,9.58)
  s.paving(east,8.63,-3.28,10.53,12.2,0xc2bcb1,.06)
  for(let j=-1;j<=1;j++)for(const v of [4.1,9.2,13.43]){
    s.trim.box(rear,j*6.6,passage-.11,-v,.34,.16,.34,metal)
    s.lamp.box(rear,j*6.6,passage-.2,-v,.24,.04,.24)
  }
  // Patinated vertical sculpture in the entrance lawn.
  const art=turn(west,6.18,11.23,.46)
  s.stone.box(art,0,.29,0,2.32,.68,1.89,cap)
  for(const d of [-1,1]){
    s.beam(art,.14,.47,d*.89,6.15,d*.22,.28,.39,0x473125,s.trim)
    s.beam(art,.1,3.88,d*1.56,5.74,d*.34,.38,.17,0x6b3c2a,s.trim)
    s.trim.quad(art(.04,2.64,.1),art(d*.76,3.56,.35),art(d*.67,5.96,-.39),art(.06,4.31,-.13),0x653d2f)
  }
  // Raised roof fields around the older square library, as seen in plan.
  s.trim.box(high,2,h+.34,-17.33,86.82,.73,33.19,0xe3e1d7)
  s.trim.box(high,-7,h+.48,-41.18,14.41,1.02,20.76,0xd1cec5)
  s.vents(high,-11,-16.34,h+.73,4)
  s.vents(high,17.84,-9.24,h+.73,3)
}

// Neil Avenue elevation: brick and dark metal bays and the curved sign.
// https://ccs.osu.edu/posts/02ed7df3-ef32-4ae1-8b49-f0f93432d8d7/images/younkinsuccesscenter-building-640x427.jpg
export function younkin(s:Campus) {
  const h=17.75,color=0xad6653,metal=0x4b4c4d
  s.shell(h,color,.52)
  for(let i=0;i<4;i++){
    const f=s.face(i),n=i%2===0?5:6,w=f.w/n
    s.band(f,h,.21,.29,metal)
    for(let j=0;j<=n;j++)s.trim.box(f,-f.w/2+j*w,h/2,.11,.17,h,.37,metal)
    for(let j=0;j<n;j++){
      const x=(j+.5)*w-f.w/2
      for(const d of [-1,1])s.pane(f,x+w*.232*d,15.19,.061,2.16,2.32,'dining')
      for(let k=0;k<2;k++){
        const y=6.86+3.94*k
        screen(s,f,x,y,.053,w-.06,2.82,4,2)
        s.trim.box(f,x,y+1.61,.098,w-.03,.38,.18,0x454a4d)
        for(let t=0;t<4;t++)s.detail.box(f,x,y+1.49+t*.081,.22,w-.12,.031,.14,0xc5c1b8)
      }
      if(i===2&&j===0)continue
      screen(s,f,x,2.01,.091,w-.22,3.73,3)
      s.trim.box(f,x,4.05,.37,w,.25,.81,metal)
      for(const d of [-1,1])s.detail.box(f,x+d*1.61,4.21,.57,.065,.31,.72,metal)
    }
  }
  // Old photos show CVS at 1634 Neil. That storefront closed in 2024.
  const f=s.face(2), g=turn(f,-14.37,0)
  s.brick.box(g,0,4.39,.23,7.21,8.99,.54,color)
  screen(s,g,0,3.91,.527,4.88,7.59,4,4)
  s.entry(g,0,.28,.57,1.98,'',0xb9baa9,2.46)
  s.stairs(g,0,.75,4.73,.31,2,1.15)
  for(const d of [-1,1]){
    s.detail.box(g,d*2.91,3.75,.79,.28,.14,.61,iron)
    s.lamp.box(g,d*2.91,3.67,1.03,.25,.12,.26)
  }
  s.mark(g,3,1.89,.53,.98,.37,'1640')
  s.trim.box(g,0,7.53,.76,5.38,.34,.98,metal)
  for(const a of [-.39,.39])for(let j=-5;j<5;j++){
    const x=j*.58
    s.beam(g,x,4.26+a-x*x*.034,x+.58,4.26+a-(x+.58)**2*.034,1.09,.082,.19,ivory)
  }
  s.mark(g,0,4.16,1.21,5.01,.49,'YOUNKIN SUCCESS CENTER')
  s.paving(g,0,1.68,4.21,2.76)
  s.sign(f,-10.64,1.36)
  s.hedge(f,-5.38,1.06,7.23,.48)
  s.trim.box(f,-.65,h+.58,-20.08,12.09,1.08,13.61,0xbebeb4)
  for(const u of [-1,0,1])s.roof(f,-.73+u*3.82,-14.32,3.69,11.82,h+1.16,.89,1.61,0xabaeaa)
  s.vents(f,-3,-30,h,3)
}

// Residence on Tenth, including the deep-set north courtyard and west stair.
// https://slprojects.osu.edu/posts/images/9593-02-2250x1500.jpg
// https://slprojects.osu.edu/posts/images/9593-14-2250x1500.jpg
export function tenth(s:Campus) {
  const h=20.74,red=0x975344
  s.shell(h,red,.48)
  for(let i=0;i<s.edges;i++){
    const f=s.face(i)
    if(f.w<4.2)continue
    const glazed=[2,3,6,12,13,17].includes(i)
    const n=Math.max(1,Math.round(f.w/9.99)),w=f.w/n
    s.band(f,h,.21,.33,iron)
    s.band(f,4.26,.145,.13,0x723d31)
    for(let k=0;k<n;k++){
      const x=(k+.5)*w-f.w/2
      for(const sign of [-1,1]){
        s.pane(f,x+sign*w*.211,2.06,.044,1.8,2.69,'curtain',true)
      }
      if(glazed){
        const block=turn(f,x,0)
        s.trim.box(block,0,12.56,.37,w-1.24,16.33,.81,0x3f5159)
        for(let j=0;j<5;j++){
          const y=6.17+j*3.19
          screen(s,block,0,y,.796,w-1.43,2.69,4)
          s.trim.box(block,0,y+1.46,.8,w-1.24,.36,.27,0x526977)
          s.trim.panel(block,0,y+.56,.846,w-1.32,.069,0x999b97)
          s.pane(block,w/2-.63,y,.067,1.14,2.79,'curtain')
          for(const d of [-1,1]){
            const side=turn(block,d*(w/2-.62),.37,d*Math.PI/2)
            s.pane(side,0,y,.026,.71,2.57,'curtain')
          }
        }
        s.trim.box(block,0,h+.18,.38,w-.97,.16,1.48,0x4a555b)
      }else{
        spread(Math.max(1,Math.round(w/3.43)),w,1.86,u=>{
          for(let j=0;j<5;j++)s.pane(f,x+u,6.04+j*3.21,.066,1.07,1.97,'curtain')
        })
      }
    }
  }
  const court=s.face(3)
  s.trim.box(court,-12.31,2.07,.48,10.74,4.36,1.14,0x536069)
  screen(s,court,-12.31,2.07,1.073,10.52,3.87,6)
  s.entry(court,-12.31,.12,1.1,2.38,'',0x85827e,2.91)
  s.paving(court,-12.31,1.27,4.76,19.19)
  s.hedge(court,2.88,1.27,17.28,.56)
  const corner=s.face(1)
  s.brick.box(corner,-4.7,11.49,.15,5.81,23.06,.41,red)
  screen(s,corner,-4.7,13.11,.41,3.11,18.69,2,6)
  s.trim.box(corner,-4.7,22.64,-1.56,5.92,1.59,3.99,0xafafad)
  s.entry(corner,-4.7,.13,.51,2.36,'',iron)
  s.sign(corner,3.9,2.09)
  s.vents(s.face(13),-.4,-7.91,h,3)
}
