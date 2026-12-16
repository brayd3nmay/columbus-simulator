import { type District, type Frame } from '../westCampus/geometry'
import { Lot, both, chalk, glassFrame, metal, shadow, trim } from './lot'
import { block, brick, cladding, garage, glass, ribbon, shingle, steel, vents, window } from './materials'

function oldWindows(l:Lot,f:Frame,x:number,w:number,n:number,floors:number,rise=3.55) {
  for(let i=0;i<floors;i++){
    const y=.99+i*rise
    l.panes(f,x,y,w,1.42,n,window,.56)
    for(const h of [y-.082,y+1.48])l.main.panel(f,x,h,.088,w,.102,metal)
  }
}

function offices(l:Lot){
  const {w,d,h}=l
  l.mass(0,-.74,w,d-1.48,h,brick,0xf9e7dc)
  const front=l.face(0,-d/2,180)
  oldWindows(l,front,-16.8,24.5,7,3)
  oldWindows(l,front,15,27.6,8,3)
  l.apron(front,-3.28,10.42,8.91,true)
  l.doors(front,-2.6,4.47,0,2,2.67)
  l.label(front,'650  ACKERMAN ROAD',-7.5,3.25,.16,4.1,.64,true)
  l.main.box(front,-3.28,3.45,3.62,11.2,.393,7.81,glassFrame)
  for(const s of both){
    l.near.box(front,-3.28+s*4.98,1.45,6.84,.196,3.86,.196,shadow)
    l.near.strip(front,-3.28+s*2,3.19,7.3,2.6,.075,l.district.atlas.light)
    oldWindows(l,l.face(s*w/2,-.74,s*90),0,15.7,4,3)
  }
  const rear=l.face(0,d/2-1.48)
  oldWindows(l,rear,-12,33,9,3)
  oldWindows(l,rear,20.5,15.5,4,3)
  l.mass(9,10.53,6.1,1.55,h+.12,brick)
  l.unit(-18.2,2.7,h,3.25,4.6)
  l.unit(2.8,1.1,h,2.72,3.2)
  l.near.box(l.f,-4.8,h+.265,6.61,21,.47,1.5,metal)
  // Enclosed second-floor walk to the low south wing of 600 Ackerman.
  l.main.box(l.f,.95,5.42,-21.75,2.87,2.95,21.6,metal)
  for(const s of both){
    const f=l.face(.95+s*1.446,-21.75,s*90)
    l.wall(f,21.3,4.06,6.86,steel)
    for(const u of [-6,1.8,5.75])l.main.strip(f,u,4.99,.039,1.56,1.12,window)
  }
  l.main.box(l.f,.95,4.01,-21.75,3.03,.19,21.62,shadow)
  l.main.box(l.f,.95,6.93,-21.75,3.18,.14,21.64,trim)
  l.hedge(rear,-15,1.41,12)
}

function tower(l:Lot){
  const {w,d,h}=l
  l.mass(0,0,w,d,h,brick,0xfff5ec)
  l.faces(0,0,w,d,(f,size,i)=>{
    const n=i%2===1?7:9
    const step=(size-9.8)/n
    for(let j=0;j<n;j++){
      const u=(j-(n-1)/2)*step
      l.main.strip(f,u,3.98,.053,step*.68,19.94,block)
      for(let k=0;k<5;k++)l.main.strip(f,u,k*3.94+5.26,.086,step*.68,2.31,window)
      for(let k=0;k<5;k++)l.near.box(f,u,k*3.94+5.18,.099,step*.68,.13,.208,metal)
    }
    l.main.box(f,0,23.57,.02,size+.29,.85,.27,chalk)
    if(i%2===0)l.row(f,0,.84,size-8.72,2.32,6,ribbon)
    else for(const s of both)l.row(f,s*11.3,.84,10.7,2.3,2,ribbon)
  })
  const east=l.face(w/2,0,90)
  l.main.box(east,4.9,3.62,.42,9.55,.87,1.26,chalk)
  for(const x of [.52,9.21])l.near.box(east,x,1.53,.48,.7,4.1,1.06,chalk)
  l.apron(east,4.9,8.97,11.1,true)
  l.doors(east,4.9,4.56,0,2)
  l.label(east,'660  ACKERMAN ROAD',5.01,3.36,1.123,4.44,.59,true)
  l.hedge(east,-11,1.42,8.1)
  l.service(l.face(-w/2,0,-90),.68)
  l.unit(-18.15,-14.27,h,7.94,6.38,1.68)
  l.main.box(l.f,18.3,h+.585,-18.45,9.75,1.25,5.23,metal)
  l.near.box(l.f,.45,h+.19,-14.74,27.24,.33,.96,trim)
}

function campusCenter(l:Lot){
  // Offices rise one storey over the loading and dispatch wing. The open
  // horseshoe in the southeast is a through vehicle yard, clear of columns.
  l.mass(-61.1,11.04,119.1,94.07,4.91,brick,0xfaebdf,-1.8,0xb4b2ac)
  l.mass(-64.4,-46.97,14.04,22.18,4.91,brick,0xfaebdf,-1.8,0xb4b2ac)
  l.mass(13.31,-30.68,141.26,54.74,8.49,brick,0xfff6f4,-1.67,0xf4f1ec)
  l.mass(102.27,-26.92,36.66,47.07,8.49,brick)
  l.mass(95.96,25.98,49.12,58.82,8.52,brick)
  const west=l.face(-120.65,0,-90),east=l.face(120.63,0,90)
  const north=l.face(0,-58.05,180),south=l.face(-61.1,58.1)
  l.apron(north,48.37,4.01,4.83,true)
  l.apron(west,10,77.48,8.15)
  l.apron(south,-11.63,67.55,6.16)
  l.doors(north,48.37,3.51,1.8)
  l.label(north,'600  ACKERMAN ROAD',53.11,2.41,.127,4.1,.7,true)
  oldWindows(l,north,-33.5,92,24,2,3.6)
  oldWindows(l,north,28.01,23.11,6,2,3.6)
  oldWindows(l,east,-6.44,68.1,19,2,3.6)
  oldWindows(l,l.face(71.4,0,-90),27.8,51,14,2)
  const court=l.face(0,-3.3)
  oldWindows(l,court,37.9,54.8,16,2)
  for(const u of [4.8,67.5])l.doors(court,u,2.57,.98)
  for(const u of [30.1,-42])l.doors(east,u,3.1,1.66)
  for(const x of [-23.8,-11.17,8.81,44.05])l.loading(west,x,3.97,3.44,.35)
  for(const x of [-41,-35,-28.8,27.6])l.loading(south,x,4.19,3.61,.38)
  oldWindows(l,south,42.3,21,5,1)
  l.doors(south,1.76,3.65,1.61)
  l.label(south,'600  ACKERMAN ROAD',6.28,2.6,.13,4.18,.66,true)
  l.service(south,-9.1)
  for(const u of [-81,-66,-52,-19,35,52])l.near.strip(north,u,3.15,.11,2.1,.59,vents)
  l.mass(7.1,-20.34,19.8,11.85,12.27,cladding,0x979da0,8.45,0x757877)
  l.mass(-31.14,-33.32,11.86,4.45,11.7,steel,0xb0ac9e,8.41,0xbdbcb2)
  for(const [x,z] of [[-97,41],[-101,24],[-63,41],[-39,18],[-76,-14],[-60.7,-51.67]])l.unit(x,z,4.91,3.12,4.4)
  for(const [x,z] of [[-7,-31],[-44,-51],[99,-41],[53,-45],[17,-19]])l.unit(x,z,8.5,3.86,2.54)
  for(const z of [7,46])l.near.box(l.f,-87.2,5.04,z,51.14,.56,1.25,trim)
}

function twinWings(l:Lot){
  l.shell(23,brick,0xffecd7)
  for(let i=0;i<l.b.p.length/2;i++){
    const {f,w}=l.edge(i)
    if(i===2||i===8){
      for(let k=0;k<5;k++)l.row(f,0,.11+k*4.54,w,4.51,3,glass)
      l.apron(f,0,8.1,11.76,true)
      l.doors(f,0,6.4,.6,3,3.32)
      l.label(f,'700  ACKERMAN ROAD',0,3.26,.88,4.83,.49)
    }else if(w>6){
      for(let floor=0;floor<6;floor++){
        const y=1.2+floor*3.72
        l.main.strip(f,0,y,.069,w-1.2,1.41,ribbon,Math.round(w/6.31))
        for(const row of [y-.06,y+1.44])l.near.box(f,0,row,.055,w-1.01,.113,.202,trim)
      }
      if(i===5||i===10)l.doors(f,0,2.46,1.17)
    }
  }
  // Round copper-coloured drum over the central glazed connector.
  const pt=(t:number,h:number,r:number)=>l.f(-1.95+r*Math.cos(t),h,-.06+r*Math.sin(t))
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12,b=(i+1)*Math.PI/12
    l.main.quad(pt(a,22.9,6.34),pt(b,22.9,6.34),pt(b,27.16,6.34),pt(a,27.16,6.34),0xc8784a,cladding)
    l.main.quad(pt(a,27.16,6.42),pt(b,27.16,6.42),pt(0,27.16,0),pt(0,27.16,0),0xe6dfd7)
    l.near.quad(pt(a,27.03,6.45),pt(b,27.03,6.45),pt(b,27.28,6.45),pt(a,27.28,6.45),trim)
  }
  for(const s of both){
    l.unit(s*2.12,s*20.41,23,5.1,9.52,1.43)
    l.hedge(l.edge(s<0?6:0).f,1,1.1,11.3)
  }
}

function shelters(district:District){
  const a=new Lot(district,'middle')
  a.mass(0,0,a.w,a.d,2.99,brick,0xffcba3)
  a.slope(a.f,a.w+.54,a.d+.55,3,3.59,0x9eabb8,shingle,brick)
  const f=a.face(a.w/2,0,90)
  a.apron(f,0,9.83,5.15)
  a.loading(f,2.01,2.83,2.43,0,0x6c5e57)
  a.service(f,-.77)
  a.near.panel(f,-3.39,1.48,.1,1.15,1.77,0xa06953)
  a.near.box(a.f,-1.35,5.94,-2.49,.18,2.24,.18,trim)
  const b=new Lot(district,'shelter')
  b.mass(0,0,b.w,b.d,2.86,brick)
  b.faces(0,0,b.w,b.d,(face,width,i)=>{
    const n=i%2===0?3:5
    for(let j=0;j<n;j++){
      const u=(j+.5-n/2)*width/n
      b.main.strip(face,u,-.31,.052,width/n-.45,2.86,garage,1,0xd5caaa)
      b.near.box(face,u+(width/n-.45)/2,1.19,.07,.26,3.1,.24,0x984f37)
    }
  })
  b.apron(b.face(b.w/2,0,90),0,b.d,8.67,true)
  b.apron(b.face(-b.w/2,0,-90),0,b.d,4.17,true)
  const w=b.w/2+.48,d=b.d/2+.48
  for(const s of both){
    const tip=b.f(0,4.8,s*(d-w))
    b.main.quad(b.f(-w,2.9,s*d),b.f(w,2.9,s*d),tip,tip,0xa89a87,shingle)
    b.main.quad(b.f(s*w,2.9,d),b.f(s*w,2.9,-d),b.f(0,4.8,-d+w),b.f(0,4.8,d-w),0xa89a87,shingle)
  }
  b.near.box(b.f,-1.85,4.55,-4.25,.54,1.92,.55,0x805039)
}

export function ackerman(d:District){
  campusCenter(new Lot(d,'ackerman600'))
  offices(new Lot(d,'office650'))
  tower(new Lot(d,'office660'))
  twinWings(new Lot(d,'ackerman700'))
  shelters(d)
}
