import { type District, type Frame } from '../westCampus/geometry'
import { Lot, both, metal, shadow, trim } from './lot'
import { block, ribbon, roof, steel, vents, window } from './materials'

function depository(l:Lot){
  // The newer, light-roofed shelving wing postdates the original LiDAR.
  l.shell(5.23,block,0xd1b794)
  l.mass(-1.15,0,29.91,74.32,11.06,steel,0xbeb8b2,5.18)
  l.slope(l.face(-1.15,0,90),74.49,30.04,11.06,1.17,0xa0a4ac)
  l.mass(32.03,-4.32,36.44,65.71,11.16,steel,0xeeece5,5.19)
  l.slope(l.face(32.04,-4.32,90),65.79,36.61,11.16,1.26,0xfffef8)
  l.mass(20.02,32.76,12.45,8.68,10.92,steel,0xebeae4,5.18)
  l.mass(28.74,31.98,5.1,7.23,10.92,steel,0xebeae4,5.18)
  for(const i of [0,10,11,12,13,14,15]){
    const {f,w}=l.edge(i)
    for(const h of [1.07,3.13,4.41])l.main.panel(f,0,h,.034,w,.136,0xd6ccc0)
    if(i===0||i===14||i===15)l.panes(f,0,.83,w-2.4,1.65,Math.round(w/3.7),window,.812)
  }
  const entry=l.edge(12).f, south=l.face(0,37.23)
  l.apron(entry,-3.02,4.45,9.65,true)
  l.apron(south,7.1,36.48,10.92)
  l.doors(entry,-3.04,2.87,1.89)
  l.main.box(entry,-3.04,3.92,1.94,4.4,.83,.236,0xb29d86)
  l.label(entry,'BOOK DEPOSITORY',-3.04,3.58,2.076,4.1,.55)
  for(const x of [-5,-1.08])l.main.box(entry,x,1.88,1.82,.44,4.78,.42,0xb1987c)
  l.row(south,-30.55,1.06,17.34,1.68,4,ribbon)
  l.doors(south,-18.26,2.65,1.33)
  for(const x of [-11.95,-2.27,12.32,17.37])l.service(south,x)
  for(const z of [6.56,13.5,19.92,26.51])l.unit(-19.83,z,5.23,1.2,1.16,.535)
  l.hedge(l.edge(14).f,-.88,1.27,9.13)
}

function roofLight(l:Lot,x:number,z:number,y:number,width=1.53,d=2.89) {
  l.main.box(l.f,x,y+.061,z,width+.19,.319,d+.21,0x53575e)
  l.main.cap(l.f,x,y+.234,z,width,d,roof,0xf5f4ef)
  l.near.box(l.f,x,y+.24,z,width,.061,.066,metal)
}

function receiving(l:Lot){
  l.shell(4.84,steel)
  l.mass(-62.54,0,46.45,59.02,5.02,steel,0xdddcd8,4.81)
  l.slope(l.face(-62.54,0,90),59.2,46.51,5.02,2.2,0xb9b9bb)
  l.mass(6.39,-9.92,91.66,62.45,7.91,steel,0xefeee8,4.79)
  l.slope(l.face(6.39,-9.92,90),62.57,91.84,7.91,2.37,0xb9bbbd)
  l.mass(69.01,-10.43,33.69,54.13,8.09,steel,0xffffff,4.81)
  l.slope(l.face(69.01,-10.43,90),54.28,33.82,8.09,.79,0xffffff)
  const apron=l.edge(7).f
  l.apron(apron,0,77.98,7.42)
  for(let j=0;j<12;j++)l.loading(apron,(j-5.5)*6.21,3.45,3.57,.688)
  for(const i of [9,10]){
    const {f,w}=l.edge(i)
    l.main.panel(f,0,.85,.058,w,3.01,0xb5b0a4)
    const offsets=i===9?[-21,4,20]:[-23,-.27,23.02]
    for(const x of offsets)l.row(f,x,1.06,12.33,1.44,3,ribbon,.103)
    if(i===9)l.doors(f,-8.63,3.32)
    else{
      l.label(f,'2650',-28.68,3.694,.119,3.98,.744)
      for(const x of [-15.64,-6.81,9.8,18.67])l.service(f,x,0xb8b2a5)
    }
  }
  l.service(l.edge(6).f,-7.71)
  for(const x of [-77.89,-58.44])for(const z of [-21.9,-10.52,.02,5.39,15.4,25.52])
    roofLight(l,x,z,7.22-Math.abs(z)*2.2/29.6)
  for(const x of [-34.87,-11.8,11.33,33.58]) {
    for(const z of [-34.64,-22.37,-12.48,-7.14,2.86,15.28])
      roofLight(l,x,z,10.28-Math.abs(z+9.92)*2.37/31.29,1.55,z>-15&&z<0?1.72:3.01)
    roofLight(l,x,27.92,4.84)
  }
}

// Each bank is a separate low pyramid of translucent rooflights.
function bank(l:Lot,x:number,z:number,w:number,d:number,y:number){
  const f=l.f
  l.main.box(f,x,y+.17,z,w+.21,.345,d+.21,shadow)
  l.main.cap(f,x,y+.36,z,w,d,roof,0xf5f9fb)
  const cols=Math.round(w/1.26),rows=Math.round(d/1.26)
  for(let i=0;i<cols;i++)l.near.box(f,x+w*(i/cols-.5),y+.37,z,.08,.059,d,metal)
  for(let j=0;j<rows;j++)l.near.box(f,x,y+.37,z+d*(j/rows-.5),w,.059,.086,metal)
}

function warehouse(l:Lot){
  l.shell(4.82,steel,0xffffff)
  l.mass(-16,11.69,11.72,22.23,6.29,steel,0xffffff,4.77)
  l.mass(-8.19,3.87,16.05,6.96,6.31,steel,0xffffff,4.8)
  l.mass(6.34,8.98,13.72,17.25,6.32,steel,0xffffff,4.79)
  l.mass(-10.21,-4.59,7.48,10.07,6.29,steel,0xffffff,4.77)
  l.mass(5.78,-5.78,3.6,11.97,5.03,steel,0xffffff,4.75,0xf7f8f9)
  l.mass(10.87,-2.06,7.2,3.92,5.03,steel,0xffffff,4.75,0xf7f8f9)
  for(const [x,z,d,h] of [[-19.46,11.71,18.4,6.29],[-13.46,5.34,7.82,6.29],[-13.46,18.34,7.51,6.29],
    [-7.45,12.31,6.55,4.82],[-3.43,12.31,6.55,4.82],[2.41,9.05,11.61,6.32],[6.54,9.05,9.48,6.32],[10.17,9.05,11.61,6.32]])
    bank(l,x,z,2.42,d,h)
  bank(l,6.34,19.94,6.35,2.47,4.82)
  const front=l.edge(7).f
  l.apron(front,-11.35,20.73,12.08)
  l.service(front,-1)
  l.service(front,20.68)
  for(const x of [-17.61,-12.46])l.loading(front,x,3.31,3.01)
  l.row(front,-6.31,3.38,6.55,1.14,4,window)
  l.label(front,'2600',3.42,3.51,.1,3.66,.69)
  l.service(l.edge(11).f,0)
  l.unit(-2.15,-6.63,4.82,3.39,4.46)
  for(const x of [-17.34,-14.78]){
    l.near.box(l.f,x,6.14,-15.61,.46,3.69,.46,metal)
    l.near.box(l.f,x,8,-15.61,.73,.19,.73,trim)
  }
}

function annex(l:Lot){
  const {w,d}=l
  const wall=(f:Frame,width:number)=>{
    l.wall(f,width,-1.21,2.39,block)
    l.wall(f,width,2.39,6.46,steel)
    l.main.box(f,0,2.46,.081,width+.282,.225,.264,metal)
    l.rim(f,width,6.46)
  }
  l.faces(0,0,w,d,(f,width)=>wall(f,width))
  for(const j of [-1,0,1])l.slope(l.face(0,j*d/3,90),d/3+.01,w+.11,6.46,j===0?1.15:.89,0x626a76,roof,steel)
  const west=l.face(-w/2,0,-90),east=l.face(w/2,0,90)
  l.label(east,'2578',36.09,4.97,.141,4.01,.731)
  for(const f of [west,east]){
    for(const x of [-32.34,-12.31,12.31,32.34])l.row(f,x,.829,13.74,1.46,6,window,.148)
    for(const x of f===west?[21.9,-8.84]:[-1.99,1.68,22.29])l.service(f,x)
    l.main.strip(f,4.79,3.06,.096,1.86,1.76,vents)
  }
  for(const s of both){
    const f=l.face(0,d/2*s,s>0?0:180)
    l.service(f,s>0?4.22:.58)
    l.row(f,-15.22,.778,25.71,1.49,9,window,.143)
    l.row(f,15.36,.778,12.16,1.49,4,window,.143)
    l.apron(f,25.27,14.16,6.11)
    l.loading(f,27.41,3.94,4.16)
  }
  for(const [x,z] of [[-20.5,-30.55],[-20.5,-19.83],[2.53,-24.99],[22.91,-24.99],[-20.5,-8.29],[2.51,-9.18],[-9.76,15.42]]){
    const center=Math.round(z/(d/3))*d/3
    roofLight(l,x,z,6.46+(center? .89:1.15)*(1-Math.abs(z-center)*6/d),1.65,1.61)
  }
  l.hedge(east,-32.24,1.41,14.72)
}

export function logistics(d:District){
  depository(new Lot(d,'library'))
  receiving(new Lot(d,'receiving'))
  warehouse(new Lot(d,'warehouse'))
  annex(new Lot(d,'annex'))
}
