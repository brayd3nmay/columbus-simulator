import { bay } from '../stadium/geometry'
import { uv } from './materials'
import { base, bar, bikeStand, east, iron, north, pale, Site, south, steel, west, type Wall } from './structure'

const wallTop=20.53
const porch=13.76
const ridge=26.25
const centerZ=-.39
const portal=bay(23.54,centerZ,east)
const entry=bay(16.98,centerZ,east)

function colonnade(m:Site){
  m.pave(base,20.25,centerZ,6.56,35.51,.076)
  // Gaps in the geometry are actual clearances. Leave the centreline of
  // the north/south walk and all seven entrances free of collision faces.
  const openings=[-14.66,-10.42,-6.18,0,6.18,10.42,14.66]
  const thick=.69
  let cursor=-17.79
  for(const x of openings){
    const r=x===0?2.08:1.37
    const l=x-r
    m.pier(portal,(cursor+l)/2,-.48,l-cursor,porch+.48,0,thick)
    m.wall(portal,(cursor+l)/2,-.48,-thick,l-cursor,porch+.48,0xb59990)
    m.solid.box(portal,(cursor+l)/2,.11,-thick/2,l-cursor+.014,1.04,thick+.12,pale)
    m.opening(portal,x,x===0?7.52:8.08,r,0,thick,porch)
    cursor=x+r
  }
  m.pier(portal,(17.79+cursor)/2,-.48,17.79-cursor,porch+.48,0,thick)
  m.wall(portal,(17.79+cursor)/2,-.48,-thick,17.79-cursor,porch+.48)
  m.solid.box(portal,(17.79+cursor)/2,.11,-thick/2,17.79-cursor,1.04,thick+.12,pale)

  // Split the terracotta overlay so the collision slices miss the opening.
  const [u,v,U,V]=uv('portal')
  function tile(l:number,r:number,b:number){
    const map=(x:number)=>u+(U-u)*(x+3.4)/6.8
    m.glass.quad(portal(l,b,.058),portal(r,b,.058),portal(r,13.55,.058),portal(l,13.55,.058),
      0xffffff,[map(l),v+(V-v)*b/13.55,map(r),V])
  }
  tile(-3.4,-2.08,0)
  tile(2.08,3.4,0)
  tile(-2.08,2.08,7.52)
  m.arch(portal,0,10.15,3.42,.21,.115,3.4,20)
  for(const s of [-1,1])m.solid.box(portal,s*3.49,5.07,.06,.15,10.14,.096,0xb56951)
  // A continuous white ceiling behind the arches and a line of downlights.
  m.solid.box(base,20.02,10.65,centerZ,6.12,.18,35.39,0xb9ac99)
  for(let i=-4;i<=4;i++){
    const lamp:Wall=(u,y,d=0)=>[20.16+u,10.54-d,centerZ+i*3.87+y]
    m.cell(lamp,'bulb',0,-.15,0,.34,.3)
  }
  m.wall(entry,0,-.68,0,35.8,11.62,0xb89a8b)
  m.cell(entry,'fan',0,2.35,.062,4.94,6.3)
  m.arch(entry,0,6.19,2.47,.18,.135,2.45,18)
  m.doorway(entry,0,0,.17,4.72)
  m.solid.box(entry,0,3.18,.29,5.03,.72,.24,0x572525)
  m.cell(entry,'library',0,2.84,.424,4.95,.66)
  for(const s of [-1,1]){
    for(const u of [6.18,10.42,14.66]){
      m.window(entry,s*u,6.1,'arch',1.81,2.15)
      m.window(entry,s*u,.76,'regular',1.84,2.12)
    }
    m.solid.box(entry,s*3.72,1.72,.13,1.17,1.68,.16,iron)
    m.cell(entry,'plate',s*3.72,1.96,.22,1.1,.57)
    m.solid.panel(entry,s*3.72,1.42,.22,1.1,1.01,pale)
    for(let i=0;i<6;i++)m.solid.panel(entry,s*3.72,1.63-i*.101,.23,.74-.2*(i%3),.025,iron)
    // Dark slatted benches flanking the central door under cover.
    for(const x of [8.2,13.25]){
      for(let i=0;i<6;i++){
        m.solid.box(entry,s*x,.48,.58+i*.106,2.7,.075,.081,iron)
        m.solid.box(entry,s*x,.54+i*.1,.57,2.7,.076,.071,iron)
      }
      for(const end of [-1,1])m.solid.box(entry,s*x+end*1.11,.216,.84,.071,.54,.49,iron)
    }
  }
}

function gable(m:Site,f:Wall,front:boolean){
  const w=front?35.58:36.91
  const start=front?porch:-.7
  m.wall(f,0,start,0,w,wallTop-start)
  for(const s of [-1,1]){
    const end=s*w/2
    m.brick.quad(f(0,wallTop),f(end,wallTop),f(0,ridge),f(0,wallTop),
      0xffffff,[0,0,end/5,(ridge-wallTop)/3.4])
    bar(m.solid,f(0,ridge+.02),f(end,wallTop+.024),.09,pale)
    for(const u of [6.18,10.42,14.66]){
      m.window(f,s*u,15.9,u===10.42?'archShade':'arch')
      m.window(f,s*u,11.12,u===6.18?'dark':'regular')
      if(!front)m.window(f,s*u,6.17,u===6.18?'shade':'regular')
    }
    if(front){
      m.pier(f,s*4.15,-.5,.81,26.33,.27,.33)
      m.pier(f,s*1.73,14.75,.46,11.86,.23,.32)
      for(let i=0;i<3;i++)m.solid.box(f,s*1.73,14.7-i*.14,.16,.51,.11,.4,0xab634b)
      for(const u of [8.29,12.56])m.pier(f,s*u,0,.26,wallTop,.129,.17)
    }else{
      m.pier(f,s*4.81,-.3,.72,25.89,.43,.55)
      m.pier(f,s*8.29,0,.25,wallTop,.134,.19)
      m.cell(f,'lecture',s*12.49,.75,.06,5.3,2.76)
      m.arch(f,s*12.49,.77,2.68,.17,.127,2.76)
      m.solid.box(f,s*6.15,1.51,.05,1.21,3,.12,0xcdd1cc)
      m.arch(f,s*1.72,15.61,1.4,.18,.116)
    }
  }
  if(front){
    m.arch(f,0,6.36,16.61,.22,.095,16.53,36)
    for(const x of [-3.22,0,3.22]) m.window(f,x,15.88,'arch',1.84,2.01)
  }else{
    m.arch(f,0,17.98,3.71,.24,.107)
    m.cell(f,'louver',0,17.34,.125,2.55,2.55)
    m.solid.box(f,0,.11,.02,w,1.05,.16,pale)
  }
}

function longWall(m:Site,s:number) {
  const f=bay(0,s===1?18.31:-18.63,s===1?south:north)
  m.wall(f,s*-3.23,-.67,0,40.54,wallTop+.67)
  m.solid.box(f,s*-3.23,.075,.02,40.59,1.2,.22,pale)
  m.solid.box(f,s*-3.23,wallTop,.04,40.54,.18,.23,pale)
  for(let i=0;i<6;i++){
    const x=s*(-20.11+i*6.75)
    if(s<0&&i===3){
      m.doorway(f,x,.02,.18,3.67)
    }else{
      m.cell(f,'study',x,.68,.048,4.58,2.41)
      m.arch(f,x,.71,2.31,.165,.143,2.39)
    }
    for(let level=0;level<3;level++)for(const side of [-1,1]){
      const u=x+side*1.39
      const variation=(i*3+side+level*2+7)%5
      m.window(f,u,6.01+level*4.92,
        level===2?(variation===2?'archDark':'arch'):variation===0?'dark':variation===3?'shade':'regular')
    }
    for(const side of [-1,1])m.pier(f,x+side*2.67,.65,.115,19.84,.122,.145)
    if(i===0||i===3||i===5)m.pier(f,x,.71,.21,15.15,.13,.15)
  }
  // Recessed return at each end of the through arcade.
  const end=bay(20.29,s===1?17.4:-18.18,s===1?south:north)
  m.wall(end,0,9.94,0,6.55,wallTop-9.94)
  m.opening(end,0,7.66,2.098,0,.74,9.94)
  for(const sign of [-1,1]){
    m.pier(end,sign*2.683,-.5,1.17,10.45,0,.74)
    m.wall(end,sign*2.683,-.5,-.74,1.17,10.45,0xd2c1bb)
    m.solid.box(end,sign*2.683,.102,-.34,1.17,1.01,.89,pale)
    m.window(end,sign*1.23,15.89,'arch')
  }
  m.window(end,0,11.07,'regular',1.94,2)
  m.solid.box(end,0,wallTop,.08,6.61,.19,.24,pale)
  m.pier(f,s*16.9,0,.31,wallTop,.06,1.29)
}

function pitchedRoof(m:Site) {
  // Long standing-seam planes flank the raised central clerestory.
  for(const s of [-1,1]){
    const end=s===1?18.29:-18.65
    const point=(x:number,t:number):[number,number,number]=>[
      x,wallTop-.03+t*4.02,end*(1-t)+s*4.05*t]
    m.solid.quad(point(-23.5,0),point(23.54,0),point(23.54,1),point(-23.5,1),0xc1c7ca)
    for(let i=0;i<45;i++){
      const x=-23.27+i*1.06
      bar(m.solid,point(x,0),point(x,1),.038,0x959da4)
    }
    const f=bay(0,s*4.03,s===1?south:north)
    for(let i=0;i<8;i++)m.cell(f,'band',-20.59+i*5.883,24.42,0,5.91,.85)
    m.solid.quad([-23.48,25.21,s*4.18],[23.44,25.21,s*4.18],
      [23.44,ridge,0],[-23.48,ridge,0],steel)
    m.solid.box(base,0,25.2,s*4.1,47.03,.18,.24,pale)
  }
}

export function library(m:Site) {
  colonnade(m)
  gable(m,portal,true)
  gable(m,bay(-23.5,-.16,west),false)
  longWall(m,-1)
  longWall(m,1)
  pitchedRoof(m)
  bikeStand(m,bay(3.41,20.29,south))
  bikeStand(m,bay(-18.14,20.29,south))
}
