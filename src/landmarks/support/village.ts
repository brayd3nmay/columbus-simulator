import { ShapeUtils, Vector2 } from 'three'
import type { Point } from '../stadium/geometry'
import type { District } from '../westCampus/geometry'
import { sportsMedicine } from './clinics'
import { Lot, both, chalk, glassFrame, metal } from './lot'
import { block, brick, glass, ribbon, shingle, steel, window } from './materials'

function community(l:Lot) {
  // The two wings diverge at 45°. Use the footprint corners all the way
  // through the upper level to keep the two-storey arcade on the drive side.
  l.shell(3.22,brick)
  const p=l.b.p
  const ring=[0,1,2,3,7,8,9,10,11,12].map(i=>new Vector2(p[i*2]-l.district.x,p[i*2+1]-l.district.z))
  const roof=(i:number):Point=>[ring[i].x,8,ring[i].y]
  for(const [a,b,c] of ShapeUtils.triangulateShape(ring,[]))l.main.quad(roof(a),roof(b),roof(c),roof(c),0xa9a9ad)
  for(const i of [0,1,2,7,8,9,10,11,12]){
    const {f,w}=l.edge(i)
    l.wall(f,w,3.2,8,brick)
    l.rim(f,w,8)
    if(i===11||i===2)l.row(f,0,4.07,w-1.4,2.84,Math.round(w/4),glass)
    if(i===9)l.panes(f,0,4.37,w-1,2.05,4)
  }
  const inner=l.edge(3,7)
  l.wall(inner.f,inner.w,3.19,8,brick)
  l.rim(inner.f,inner.w,8)
  const {f,w}=l.edge(12)
  l.main.strip(f,0,-.41,.066,w-1.1,7.27,steel,4,0xbfc4c6)
  l.row(f,1.64,4.2,w-5.42,2.04,6,window,.105)
  l.row(f,5.65,.78,10.21,1.79,3,ribbon,.104)
  l.apron(f,0,w,4.93,true)
  l.doors(f,-1.68,3.92,0,2,2.68)
  for(let i=0;i<=8;i++) {
    const x=(i-4)*(w-.87)/8
    l.main.box(f,x,3.28,1.65,.359,7.54,.383,0xc1b5a6)
    if(i===0||i===8)l.main.box(f,x,3.47,.71,.57,8.02,1.91,0x8d4b3b)
  }
  for(const h of [3.55,6.91])l.main.box(f,0,h,1.65,w,.22,.429,0xb9ae9f)
  l.main.strip(f,0,7.008,1.854,w,.981,brick,4)
  l.main.box(f,0,7.77,.897,w,.434,1.885,0xbdb6af)
  for(const x of [-8.1,-2,4,9.6])l.near.box(f,x,7.49,.81,.56,.13,.56,metal)
  // Four raised monitor lights across the gymnasium.
  const gym=l.face(17.48,-5.91,16.33)
  for(const x of [-13.37,-4.57,4.23,13.03]){
    l.main.box(gym,x,4.41,0,6.92,2.43,22.6,0xb2aca6)
    for(const s of both){
      l.main.strip(gym,x,4.15,11.307*s,6.21,1.28,glass)
      l.main.quad(gym(x,6.7,-11.58),gym(x,6.7,11.58),gym(x+s*3.57,5.58,11.58),gym(x+s*3.57,5.58,-11.58),0xb5b1a7,steel)
      l.main.quad(gym(x-3.48,5.61,s*11.31),gym(x+3.48,5.61,s*11.31),gym(x,6.69,s*11.31),gym(x,6.69,s*11.31),metal)
    }
  }
  for(const i of [3,4,5,11]){
    const {f:side,w:len}=l.edge(i)
    if(i===4)l.doors(side,0,2.45)
    else{
      l.row(side,0,.66,len*.57,1.97,Math.round(len/8),ribbon)
      if(i!==11)for(const s of both)l.service(side,s*len*.389)
      else l.doors(side,-len*.4,2.5)
    }
  }
  l.unit(-22.03,-14.4,8,4.11,2.14)
  l.hedge(f,5.36,2.85,8.65)
}

function childCare(l:Lot){
  // Preserve the intersecting hip and gable planes measured by 3DEP.
  const cap=l.b.profile
  const eave=cap?.e??2.9
  l.shell(eave,brick,0xffe3d9,cap?.f!=='mesh')
  if(cap?.f==='mesh'){
    const pt=(i:number):Point=>[cap.p[i*3]-l.district.x,cap.p[i*3+1],cap.p[i*3+2]-l.district.z]
    for(const idx of [cap.i,cap.w])for(let j=0;j<idx.length;j+=3){
      const a=pt(idx[j]),b=pt(idx[j+1]),c=pt(idx[j+2])
      l.main.quad(a,b,c,c,idx===cap.i?0xd8cec0:0xefe8e2,idx===cap.i?shingle:brick)
    }
  }
  const doors=l.b.campus?.entrances??[]
  for(let i=0;i<l.b.p.length/2;i++){
    const {f,w}=l.edge(i)
    l.near.box(f,0,eave-.081,.069,w+.045,.226,.256,chalk)
    if(i===1)l.apron(f,0,5.66,9.02,true)
    if(w<4)continue
    const [x,,z]=f(0,0), [a,,b]=f(1,0)
    const spans:number[]=[]
    for(let j=0;j<doors.length;j+=2){
      const u=doors[j]-l.district.x-x,v=doors[j+1]-l.district.z-z
      const along=u*(a-x)+v*(b-z)
      if(Math.abs(along)<w*.5-.72&&Math.abs(u*(b-z)-v*(a-x))<.94)spans.push(along)
    }
    let end=.67-w/2
    function windows(right:number){
      const len=right-end
      if(len<2.1)return
      const u=(right+end)/2
      l.main.box(f,u,1.59,.063,len,2.21,.112,0xf1ede3)
      l.panes(f,u,.644,len-.171,1.83,Math.max(1,Math.round(len/1.41)),window,.886,.137)
    }
    for(const u of spans.sort((a,b)=>a-b)){
      const half=i===1?1.447:.877
      if(u-half<end-.325)continue
      windows(u-half-.11)
      l.doors(f,u,2*half-.35,0,1,2.391)
      end=u+half+.105
    }
    windows(w/2-.67)
    if(i===0||i===3||i===6||i===35)l.hedge(f,0,1.33,w*.669)
  }
}

function athletics(l:Lot){
  l.shell(3.17,brick,0xffefda,false)
  l.slope(l.face(0,-11.41),17.64,16.92,3.17,2.41,0xb4b1a4,shingle,block)
  l.slope(l.face(3.14,8.22),11.29,23.86,3.17,1.55,0xb4b1a4,shingle,block)
  for(const i of [0,1,2,3,4,5]){
    const {f,w}=l.edge(i)
    l.main.box(f,0,3.113,.089,w+.123,.18,.339,glassFrame)
    if(i===0){
      l.apron(f,-1.8,3.69,4.72,true)
      l.doors(f,-1.8,2.69,0,1,2.56)
      l.row(f,3.56,1.48,6.31,1.41,3,window)
    }
    if(i===1)l.panes(f,0,1.98,w-3,.814,7,window,.753)
    if(i===2)l.service(f,3.29)
    if(i===3)for(const x of [3.08,-2.52])l.service(f,x,0x4e6469)
    if(i===4)for(const x of [-1.59,.79])l.service(f,x,0x475659)
    if(i===5)l.panes(f,-.65,1.5,w-4,1.12,4,window,.78)
  }
  l.hedge(l.edge(1).f,8,1.13,14.25)
}

export function village(d:District){
  sportsMedicine(new Lot(d,'crane'))
  community(new Lot(d,'village'))
  childCare(new Lot(d,'childCare'))
  athletics(new Lot(d,'outdoor'))
}
