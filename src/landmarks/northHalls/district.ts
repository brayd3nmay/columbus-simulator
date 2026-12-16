import type { Bay } from '../stadium/geometry'
import { elevation } from '../../elevation'
import { shrubs, post, boundary, block, canopy, curtain, east, entry, iron, rack, rect, rooftop, side, south, stone,
  type Site, type Wall, west } from './details'
import { Pane, type Yard } from './materials'

// Per-elevation bays for the North Residential District buildings. Edges are
// numbered from each OSM way's first vertex. The door offsets line up with
// the campus paths, including the opposed entrances on the courtyard halls.
type Plan={
  height:number, floors:number, brick:number, metal:number, glass:number,
  lobbies:[edge:number,x:number,depth:number,span:number][],
  lifts:[x:number,z:number][], stairs:number[], curtain:number[],
  core?:[edge:number,end:-1|1][], accent?:number
}
const plans:Record<string,Plan>={
  Nosker:{
    height:20.9,floors:6,brick:0xbc7052,metal:0x304543,glass:0xd9eaf7,
    lobbies:[[14,-1.55,2.36,16],[4,.4,1.95,8]],lifts:[[18,9],[70.5,10]],
    stairs:[12],curtain:[4,12],core:[[18,1],[10,-1],[0,-1],[8,1]],accent:0x2e4143
  },
  Houston:{
    height:27.4,floors:8,brick:0xc7795a,metal:0x414346,glass:0xe0e7ed,
    lobbies:[[16,7.7,2.35,12],[6,.3,1.48,9]],lifts:[[18,11],[70,11]],
    stairs:[2],curtain:[6,17],core:[[10,1],[16,-1],[12,1]]
  },
  Blackburn:{
    height:27.5,floors:8,brick:0xb56a54,metal:0x3b373b,glass:0xd0e6fb,
    lobbies:[[15,12.7,1.9,7.6],[8,2.7,1.8,5.4]],lifts:[[9,18],[35,59]],
    stairs:[1,14],curtain:[8],core:[[1,1],[10,1],[14,-1]]
  },
  Busch:{
    height:24.05,floors:7,brick:0xc47756,metal:0x434342,glass:0xe1edf7,
    lobbies:[[14,2.3,2.2,7],[4,-4.6,2.35,9]],lifts:[[22,8.1],[70,22.2]],
    stairs:[7],curtain:[9],core:[[4,-1],[11,-1],[2,1]]
  },
  Bowen:{
    height:20.8,floors:6,brick:0xc77955,metal:0x294340,glass:0xd5edf4,
    lobbies:[[22,1.9,2.6,10.5],[6,-3,1.9,6.1]],lifts:[[9,18.4],[10.9,47.1],[10,74]],
    stairs:[20,4],curtain:[6,22,0],core:[[16,-1],[14,1],[2,-1],[26,1]]
  },
  Raney:{
    height:24.35,floors:7,brick:0xc77a56,metal:0x723934,glass:0xf6decf,
    lobbies:[[1,1.35,2.5,11],[13,.35,2.35,10]],lifts:[[10,17],[14,72]],
    stairs:[5,21],curtain:[7,19],core:[[9,-1],[17,1],[25,1]],accent:0x80423a
  },
  Torres:{
    height:27.15,floors:8,brick:0xbd7855,metal:0x57332d,glass:0xe3d4ca,
    lobbies:[[12,3.85,2.18,9],[14,5.9,1.07,7.6],[2,-3.6,1.74,6.7]],
    lifts:[[17.7,13.4],[48,13.8],[80,10]],stairs:[16,10],curtain:[2],core:[[0,-1],[6,1]],accent:0x703f34
  }
}

function ribbon(y:Yard,f:Bay,x:number,width:number,top:number,base:number,p:Plan,
                i:number,slot:boolean,tall:boolean){
  const levels=p.floors-1,dy=(top-base)/levels
  const pane=slot?.71:width*(tall?.96:.65)
  const paneStyle=p.metal===0x723934||p.metal===0x57332d?Pane.Copper:Pane.Modern
  if(!slot)y.finish.panel(f,x,(base+top)*.5,.031,pane+.05,top-base,p.metal)
  for(let j=0;j<levels;j++){
    const h=slot?1.54:dy*(tall?.92:.74)
    const mid=base+dy*(j+.5)+.04
    y.pane(f,x,mid,.072,pane,h,paneStyle,i*7+j*13,p.glass)
    if(slot)y.detail.panel(f,x,mid-h*.5-.05,.089,pane+.11,.065,stone)
  }
  if(!slot){
    y.detail.box(f,x-pane*.5-.048,(top+base)/2,.084,.092,top-base,.175,p.metal)
    y.detail.box(f,x+pane*.5+.048,(top+base)/2,.084,.092,top-base,.175,p.metal)
  }
}

function modernWall(s:Site,p:Plan,e:Wall){
  const {yard:y,b}=s
  const {f,w,i}=e
  const torres=b.name==='Torres House',raney=b.name==='Raney House'
  const bw=b.name==='Busch House'
  const stair=p.stairs.includes(i), glazed=p.curtain.includes(i)
  const base=torres?3.82:4.26
  const top=p.height-.35
  const attic=top-(top-base)/(p.floors-1)
  const roof=p.accent??p.metal
  const drop=torres||raney?.32:.23
  y.finish.box(f,0,p.height-.035,.12,w+.24,.19,.48,roof)
  y.detail.box(f,0,p.height+.12,.09,w+.29,.095,.64,0x3b3a38)
  y.finish.panel(f,0,.13,.024,w,.77,torres?stone:0xb99e82)
  if(!stair){
    y.finish.panel(f,0,(attic+top)*.5,.018,w,top-attic+.52,roof)
    y.finish.box(f,0,attic+.016,.06,w,.14,.21,torres?0xd3b481:0xd8c1a5)
  }
  if(w<4.8)return
  const ledge=torres?0xe2cdae:raney?0xab7e65:0xd1bca5
  const core=p.core?.find(k=>k[0]===i)?.[1]
  const service=core?Math.min(w*.43,9.2):0
  const x0=-w*.5+(core===-1?service:0)+drop
  const x1=w*.5-(core===1?service:0)-drop
  const span=x1-x0
  const bays=Math.max(1,Math.round(span/(torres?4.22:3.75)))
  const d=span/bays
  const opening=p.lobbies.find(a=>a[0]===i)
  const avoid=(x:number,width:number)=>opening && Math.abs(x-opening[1])<(2.87+width)/2
  // End stairwells face each lawn with tall glazed cuts and offset slit windows.
  if(core){
    const u=core*(w-service)*.5
    ribbon(y,f,u-core*service*.26,service*.43,top,base,p,i,true,false)
    const width=service*.43
    y.finish.box(f,u+core*service*.177,base+.017,.163,width+.42,.31,.5,roof)
    ribbon(y,f,u+core*service*.177,width,top,base,p,i+4,false,true)
    if(!avoid(u,width))y.pane(f,u,2.07,.062,width,3.35,Pane.Ground,1)
  }
  if(!torres)y.finish.box(f,0,base-.05,.045,w,.12,.23,ledge)
  else{
    y.finish.panel(f,0,(base-.24)*.5,.043,w,base+.24,ledge)
    y.finish.box(f,0,base-.14,.15,w,.45,.52,ledge)
  }
  for(let k=0;k<bays;k++){
    const x=x0+d*(k+.5),idx=i+3*k
    const narrow=stair&&k===0&&!glazed
    ribbon(y,f,x,d,top,base,p,idx,narrow,glazed)
    if(!avoid(x,d*.78)&&!narrow){
      const wide=torres||glazed||raney
      y.pane(f,x,base*.485,.09,d*(wide?.88:.73),base*.765,Pane.Ground,idx,p.glass)
      y.detail.box(f,x,.36,.145,d*(wide?.9:.75),.11,.29,ledge)
    }
    if(k>0&&!glazed){
      const u=x-d/2
      const cap=stair?top:attic
      // Continuous reveals and paired stone inserts distinguish Torres' pilasters.
      y.detail.box(f,u,(base+cap)/2,.085,d*.194,cap-base,.17,p.brick===0xbd7855?0x955134:0x985237)
      if(torres)for(let j=1;j<p.floors-1;j++){
        const a=base+(top-base)*j/(p.floors-1)
        for(const dir of [-1,1])y.detail.panel(f,u+dir*.236,a,.185,.075,.46,ledge)
      }
      else y.detail.box(f,u,cap,.133,d*.26,.167,.26,ledge)
    }
  }
  if(opening){
    const [,x,depth,width]=opening
    if(torres){
      for(const dir of [-1,1])y.finish.box(f,x+dir*(width/2-.37),3.45,.304,.69,7.25,.71,ledge)
      y.finish.box(f,x,6.99,.37,width+.24,.71,.85,ledge)
    }
    if(bw&&i===14){
      const a=-3.67
      y.wall(f,a,p.height/2,.29,4.25,p.height+1.82,p.brick)
      for(let j=1;j<p.floors;j++)y.detail.panel(f,a,base+j*(top-base)/(p.floors-1),.326,4.22,.064,bronzeTone)
      y.finish.box(f,a,p.height+.94,.15,4.48,.16,.59,roof)
    }
    y.finish.panel(f,x,1.7,.131,3.58,3.53,0x302f30)
    entry(y,f,x,.14,2.64,2.93,0x4a4541)
    canopy(y,f,x,.28,width,3.47,b.name,roof,depth,bw&&i===14?.49:0)
    if(w>17&&!torres)for(const a of [-1,1]){
      const u=x+5.17*a
      if(Math.abs(u)+2.4<w*.5)shrubs(y,f,u,.69,4.83,.47)
    }
    if(depth>2)for(const a of [-1,1]){
      const u=x+a*(width/2-.55)
      y.detail.box(f,u,3.21,depth*.51,.16,.22,depth,iron)
    }
    if(b.name==='Bowen House'&&i===22)rack(y,f,x-7.2,1.34,4)
    if(bw&&i===14)rack(y,f,x-10.2,1.6,5)
  }
}

const bronzeTone=0x663b2e

export function district(s:Site){
  const {b,f,yard:y}=s
  const p=plans[b.name.split(' ')[0]]
  boundary(s,p.height,p.brick,0xdeddd4,e=>modernWall(s,p,e))
  // White membrane roofs, residential elevator overruns and condenser banks.
  for(const [x,z] of p.lifts){
    block(s,rect(x-3.75,z-2.95,x+3.75,z+2.95),p.height,p.height+2.5,0xb6b3aa,0xe1dfd4,undefined,false)
    y.detail.box(f,x,p.height+2.59,z,7.78,.22,6.12,0xf0eee5)
    rooftop(y,f,x,z-3.9,p.height,5.48,1.67,3)
    for(const i of [-1,1])rooftop(y,f,x+4.4*i,z,p.height,1.21,2.6,1)
  }
  if(b.name==='Raney House'){
    // Circular island in the brick plaza outside the west lobby.
    const g=side(f,3.8,47.1,west)
    const [u,,v]=g(7.4,0,8.16)
    y.level(elevation(u,v))
    post(y.detail,g,7.4,8.16,-.25,.46,2.36,0xb5ada0,20)
    const a=(i:number,r:number,h:number)=>g(7.4+r*Math.cos(i*Math.PI/10),h,8.16+r*Math.sin(i*Math.PI/10))
    for(let k=0;k<20;k++){
      y.detail.quad(a(k,2.36,.46),a(k+1,2.36,.46),a(k+1,2.1,.46),a(k,2.1,.46),0xc2bbb0)
      y.detail.quad(a(k,2.1,.43),a(k+1,2.1,.43),a(k+1,0,.43),a(k,0,.43),0x594832)
      for(let j=0;j<4;j++){
        const n=k*4+j
        const t=n*.25,r=(n%7)*.25+.25
        y.detail.quad(a(t,r,.41),a(t+.61,r,.41),a(t+.46,r+.29,.68+.21*Math.cos(n)),a(t+.14,r+.18,.83),n%2?0x496027:0x6f793a)
      }
    }
  }
}

function scottUpper(s:Site,wall:Wall){
  const {yard:y}=s,{f,w,i}=wall
  const top=25.7
  const bays=Math.round(w/4.07)
  y.finish.box(f,0,top+.06,.12,w+.2,.22,.4,0xc59966)
  for(const h of [8.8,13.9,18.1,21.6,25.21])y.detail.box(f,0,h,.088,w,.087,.21,0xb47551)
  if(w<3||!bays)return
  const dx=(w-.62)/bays
  for(let j=0;j<bays;j++){
    const x=(j+.5-bays/2)*dx
    if(w<5.5||w>19&&j===bays-1&&i!==3)continue
    y.finish.panel(f,x,15.2,.027,dx*.61,12.63,0x723831)
    for(let l=0;l<4;l++)y.pane(f,x,10.34+3.25*l,.084,dx*.601,2.29,Pane.Copper,i+j*5+l*7,0xead7d3)
    for(const dir of [-1,1])y.pane(f,x+dir*.15*dx,23.11,.083,dx*.225,2.16,Pane.Copper,i+j*3+dir)
    y.detail.box(f,x,21.83,.1,dx*.73,.14,.3,0xac7856)
    for(const dir of [-1,1])y.detail.box(f,x+dir*dx*.35,16.85,.089,.18,15.82,.19,0x9e553a)
  }
  for(let j=0;j<=bays;j+=2){
    const x=(j-bays/2)*dx
    y.detail.box(f,x,17.52,.14,.33,17.4,.31,0x9d543b)
    y.finish.box(f,x,25.84,.16,.69,.56,.48,0xa96340)
    y.detail.box(f,x,26.17,.19,.76,.101,.52,stone)
  }
}

export function scott(s:Site){
  const {f,yard:y}=s
  const cream=0xcbab75,brick=0xb36142
  // Connecting Grounds projects as a single-story glass wedge beyond the
  // taller, square north end. Retain the footprint's numbered entrance bays.
  const ground=s.b.p.slice()
  for(const [i,x,z] of [[10,37.5,6.77],[11,42.3,6.77],[12,45.52,6.77],[13,45.58,10.4]]){
    const [u,,v]=f(x,0,z)
    ground[i*2]=u; ground[i*2+1]=v
  }
  const cafe=[34.87,3.33,45.2,.03,46.63,.53,49.81,12.9,45.31,12.9,45.31,6.64,34.87,6.64]
  block(s,cafe,-.28,4.96,0x313e3c,0xbab8ae,({f:g,w,i})=>{
    if(i===4||i===5)return
    curtain(y,g,0,.062,-.07,4.82,w,Math.ceil(w/3),4,Pane.Curtain,0x6b7675)
    for(let k=0;k<=5;k++)y.detail.box(g,0,1.08+k*.74,.32,w+.14,.114,.57,0xa2aaa1)
    if(i===2)y.sign(g,0,2.74,.66,5,.7,'Connecting Grounds',0xffffff)
    y.finish.box(g,0,4.93,.019,w+.12,.14,.22,0xd3d4ca)
  },false)
  boundary({...s,b:{...s.b,p:ground}},8.83,brick,0xd1cdc0,({f:g,w,i,side:dir})=>{
    if(w<3.5)return
    const dining=dir===south||i===20||i===22||i===1
    const n=Math.max(1,Math.round(w/4.48)),dx=w/n
    const doorX=i===20?12.23:i===16?-5.03:i===7?15.97:i===22?10.25:undefined
    for(const a of [4.3,7.77,8.82])y.finish.box(g,0,a,.112,w+.17,a===4.3?.74:.23,.53,cream)
    for(let j=0;j<n;j++){
      const x=(j+.5-n/2)*dx
      if(doorX===undefined||Math.abs(x-doorX)>2.7){
        y.pane(g,x,2.17,.07,dx*.79,3.48,Pane.Ground,2+j,0xf0d5bb)
        if(dir===south)y.wall(g,x,.44,.122,dx,.98,brick)
      }
      y.pane(g,x,6.01,.051,dx*.79,2.91,Pane.Ground,j,0xf1d7c1)
    }
    for(let j=0;j<=n;j++){
      const x=(j-n/2)*dx
      if(doorX!==undefined&&Math.abs(x-doorX)<1.38)continue
      y.finish.box(g,x,3.77,.152,.73,8.02,.51,dining?cream:0xa56446)
      y.detail.box(g,x,3.78,.431,.087,7.96,.081,0x9e5c3b)
      if(dining)for(const h of [.95,2.36,3.78,5.22,6.64])y.detail.panel(g,x,h,.461,.68,.039,0x946e50)
    }
    if(doorX!==undefined){
      y.finish.panel(g,doorX,1.98,.23,3.61,4.03,0x31231d)
      entry(y,g,doorX,.234,2.9,3.1,0x6a3b2b)
      canopy(y,g,doorX,.37,6.5,3.53,i===20?'Traditions':i===16?'Scott House':'',bronzeTone,2.07)
    }
    if(i===14)shrubs(y,g,0,.74,16.43,.67)
    if(i===20){
      const h=side(g,20.58,1.21,east)
      y.detail.box(h,0,5.62,0,1.78,3.34,.29,0x453f3d)
      const vertical:Bay=(x,y,z=0)=>h(y,5.62-x,z)
      for(const z of [-.184,.184])y.sign(vertical,0,0,z,2.83,.69,'Traditions')
      rack(y,g,4,1.88,6)
      shrubs(y,g,-10.13,.79,12.39,.53)
    }
  })
  // The dining hall runs along Woodruff. Only the eastern arm carries
  // the upper residential floors, including the three raised stair cores.
  const upper=[27.35,6.78,44.9,6.78,44.9,21.05,46,21.05,46,29.55,44.68,29.55,44.68,42.7,
    46.4,42.7,46.4,55.5,44.95,55.5,44.95,79.2,46,79.2,46,89.2,44.82,89.2,44.82,101.88,
    29.4,101.88,29.4,78.7,27.3,78.7,27.3,54.7,25.1,54.7,25.1,42.81,27.35,42.81]
  block(s,upper,8.78,25.7,brick,0xe6e4dc,e=>scottUpper(s,e))
  for(const z of [23,48.75,81]){
    y.finish.box(f,36.1,26.61,z,7.2,1.86,7.6,0xcecbbe)
    rooftop(y,f,36.1,z+5.42,25.7,6.35,2.55,3)
  }
  for(const x of [5.91,12.3,18.69])for(const z of [86.7,94.25])rooftop(y,f,x,z,8.84,5.8,5.18,2)
}
