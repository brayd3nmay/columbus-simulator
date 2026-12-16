import { frame, type District } from '../westCampus/geometry'
import { Lot, both, metal, shadow, trim } from './lot'
import { aged, block, garage, ribbon, shingle, steel, vents } from './materials'

function printing(l:Lot){
  const {w,d}=l
  l.faces(0,0,w,d,(f,len)=>{
    l.wall(f,len,-1.6,3.24,block)
    l.wall(f,len,3.24,7.16,steel)
    l.rim(f,len,7.16)
  })
  l.slope(l.face(0,0,90),d+.09,w+.14,7.16,.98,0xffffff)
  const east=l.face(w/2,0,90),west=l.face(-w/2,0,-90)
  for(const x of [-18.73,19.52])l.service(west,x)
  l.service(l.face(0,-d/2,180),-4.8)
  // Twin raised loading platforms and suspended metal hoods.
  l.apron(east,0,67.84,10.32)
  for(const c of [-26.49,20.91]){
    l.main.box(east,c,.33,1.55,14.41,1.44,3.36,0xa99d8e)
    l.main.box(east,c,5.38,1.79,15.27,.31,3.91,trim)
    for(const x of [c-4.47,c-.22])l.loading(east,x,3.34,3.63,1.06,0xaaaaa9)
    l.main.strip(east,c+3.04,1.03,.071,1.78,2.59,steel)
    for(const x of [c-6.77,c-2.25,c+2.25,c+6.77]){
      l.near.slat(east(x,6.94,.09),east(x,5.39,3.62),.067,trim)
      l.near.box(east,x,5.211,1.51,.122,.165,3.1,shadow)
    }
    for(const x of [c-6.97,c+6.97]){
      for(const h of [1.51,1.96])l.near.box(east,x,h,1.58,.056,.051,3.12,metal)
      for(const z of [.21,1.58,3.12])l.near.box(east,x,1.51,z,.058,.92,.058,trim)
    }
  }
  l.label(east,'PRINTING FACILITY',-29.1,6.17,.173,5.88,.78)
  for(const [x,z] of [[-13,5.52],[-13,-7.32],[-.68,5.52],[11.05,-7.32]])
    l.unit(x,z,7.76,2.49,1.68,.78)
}

function shop(l:Lot){
  l.shell(6.27,steel,0xfef8db)
  for(const i of [0,4,6]){
    const {f,w}=l.edge(i)
    l.apron(f,0,w,i===6?13.41:12.03)
    for(const s of both)l.loading(f,s*w*.239,4.12,4.92,0,0xf3eeee)
  }
  const {f}=l.edge(2)
  l.apron(f,0,13.05,8.75)
  l.row(f,0,.944,11.39,1.87,3,ribbon)
  l.service(l.edge(3).f,0)
  for(const i of [5,7]){
    const {f:side,w}=l.edge(i)
    l.service(side,-w*.341)
    l.main.strip(side,4.42,3.3,.072,2.31,1.27,vents)
  }
  l.slope(l.face(-1.56,0),26.37,37.29,6.28,.57,0xffffff)
  l.unit(-7.2,-3.81,6.71,1.75,1.44,.635)
  for(const x of [3.57,6.3])l.near.box(l.f,x,6.91,-1.69,.271,1.37,.271,trim)
}

function equipment(l:Lot){
  l.mass(0,0,l.w,l.d,4.51,steel)
  l.slope(l.face(0,0,90),l.d+.3,l.w+.34,4.51,1.09,0xa3a9ae,steel,steel)
  const front=l.face(0,l.d/2)
  l.apron(front,0,l.w,6.51)
  l.loading(front,10.61,5.28,3.93)
  l.loading(front,-10.39,5.28,3.93)
  l.service(front,.23)
}

function refuse(l:Lot){
  l.mass(0,0,l.w,l.d,5.15,steel)
  l.slope(l.f,l.w+.29,l.d+.19,5.15,.37,0xdde4ed,steel,steel)
  const f=l.face(l.w/2,0,90)
  l.apron(f,0,25.22,8.42)
  for(let i=0;i<6;i++){
    const x=(i-2.5)*4.104
    l.main.panel(f,x,1.98,.061,3.73,4.66,shadow)
    l.main.strip(f,x,-.141,.086,3.57,4.36,garage,1,i%4===0?0xc1b8a5:0xffffff)
    l.near.box(f,x,4.58,.218,.68,.154,.43,trim)
    l.near.strip(f,x,4.474,.443,.623,.11,l.district.atlas.light)
  }
  l.service(l.face(0,l.d/2),2.26,0xb9abb1)
}

function quonset(l:Lot){
  // The three surviving huts sit at right angles to one another. The
  // corrugations wrap the full arch in bays of 6.3 m between steel straps.
  const f=l.face(0,0,l.w>l.d?90:0)
  const r=Math.min(l.w,l.d)/2,d=Math.max(l.w,l.d),n=18
  const arc=(i:number,z:number,delta=0)=>f((r+delta)*Math.cos(Math.PI*i/n),-.27+(l.h+.27+delta)*Math.sin(Math.PI*i/n),z)
  for(let i=0;i<n;i++){
    for(let j=0;j<5;j++){
      const a=d*(j/5-.5),b=d*((j+1)/5-.5)
      l.main.quad(arc(i,a),arc(i,b),arc(i+1,b),arc(i+1,a),j===1?0xe8ded5:0xffffff,aged)
    }
    for(let j=0;j<=5;j++){
      const z=d*(j/5-.5)
      l.near.quad(arc(i,z-.049,.052),arc(i,z+.049,.052),arc(i+1,z+.049,.052),arc(i+1,z-.049,.052),trim)
    }
  }
  for(const s of both){
    const end=frame(f,0,d*s/2,s===1?0:180)
    if(s===1)l.apron(end,0,8.31,7.13)
    for(let i=0;i<n;i++){
      const x=(j:number)=>r*Math.cos(j*Math.PI/n)
      l.main.quad(f(x(i),-.71,d*s/2),arc(i,d*s/2),arc(i+1,d*s/2),f(x(i+1),-.71,d*s/2),0xd0cbc4,aged)
    }
    l.main.box(end,0,1.94,.019,4.29,4.81,.141,shadow)
    for(const j of both){
      l.main.strip(end,j*1.037,-.18,.117,1.99,4.32,steel,1,0xd7d1c8)
      l.near.box(end,j*1.054,.228,.142,1.99,.486,.049,0x8d847c)
      l.near.box(end,j*.143,1.119,.177,.077,.243,.069,shadow)
      const x=j*3.567
      l.main.panel(end,x,2.091,.078,2.39,1.52,0x74808c)
      for(const u of both)l.near.strip(end,x+u*.567,1.416,.114,1.045,1.315,aged,1,j===u?0x8a6955:0xc9c4ba)
      for(const y of [1.34,2.805])l.near.box(end,x,y,.104,2.4,.069,.112,metal)
    }
    l.near.box(end,0,4.268,.181,4.52,.158,.481,trim)
    l.near.strip(end,0,4.41,.126,.84,.71,vents)
  }
  for(const x of [-10.82,-3.6,3.6,10.82]) {
    l.near.box(f,0,l.h+.19,x,.81,.65,.67,metal)
    l.near.box(f,0,l.h+.505,x,.92,.113,.78,trim)
  }
}

function salt(l:Lot){
  const count=24,r=9.41
  const pt=(i:number,h:number,rad:number)=>l.f(Math.sin(i*2*Math.PI/count)*rad,h,Math.cos(i*2*Math.PI/count)*rad)
  for(let i=0;i<count;i++){
    l.main.quad(pt(i,-.98,r),pt(i+1,-.98,r),pt(i+1,2.32,r),pt(i,2.32,r),i%3===1?0x937b60:0x7d6852,aged)
    l.near.quad(pt(i,-.61,r+.082),pt(i+.107,-.61,r+.082),pt(i+.107,2.32,r+.082),pt(i,2.32,r+.082),0xa99a7d)
    const top=l.f(0,9.2,0)
    l.main.quad(pt(i,2.29,r+.29),pt(i+1,2.29,r+.29),top,top,i%4===0?0x8f8077:0x94867c,shingle)
    l.near.quad(pt(i+.216,7.09,3.12),pt(i+.784,7.09,3.12),pt(i+.822,7.29,2.79),pt(i+.178,7.29,2.79),metal)
  }
}

export function maintenance(d:District) {
  printing(new Lot(d,'printing'))
  shop(new Lot(d,'shop'))
  equipment(new Lot(d,'equipment'))
  for(const id of ['hut8','hut9','hut11'] as const)quonset(new Lot(d,id))
  salt(new Lot(d,'salt'))
  refuse(new Lot(d,'refuse'))
}
