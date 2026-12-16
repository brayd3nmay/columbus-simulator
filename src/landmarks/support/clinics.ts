import { type District } from '../westCampus/geometry'
import { Lot, both, glassFrame, metal, shadow } from './lot'
import { brick, cladding, glass, ribbon, solar, steel, vents, window } from './materials'

// Dark brick offices along Chatham Lane. The two sawtooth-edged panel banks
// on the east building follow the 2025 aerial, 46 modules per side.
function chatham(l:Lot,pv:boolean){
  const {w,d,h}=l
  l.mass(0,0,w,d,h,brick,pv?0xddc8b0:0xebcebc)
  l.faces(0,0,w,d,(f,len,i)=>{
    const n=Math.round((len-2)/3.36)
    const width=len-3.5
    for(let j=0;j<n;j++){
      const x=(j+.5-n/2)*width/n
      l.main.panel(f,x,5.38,.048,1.63,9.14,shadow)
      for(let k=0;k<3;k++){
        l.main.strip(f,x,.85+k*3.43,.078,1.53,2.49,window,1,(j+2*k)%5===0?0xa8bdc8:0xf0f5ff)
        l.near.box(f,x,.79+k*3.43,.066,1.72,.116,.223,metal)
      }
      if(j%3===0)l.near.box(f,x+.98,5.3,.046,.103,10.41,.258,0x794738)
    }
    l.main.box(f,0,10.44,.055,len+.15,.396,.256,0xb7b3ad)
    if(i===2||i===(pv?3:1)){
      l.apron(f,0,5.11,6.16,true)
      l.doors(f,0,3.38,2.11)
      l.label(f,pv?'921  CHATHAM LANE':'941  CHATHAM LANE',0,3.03,2.28,4.34,.52)
    }
    if(i===0)for(const s of both)l.hedge(f,s*width*.279,1.155,5.6)
  })
  if(pv){
    for(const s of both){
      for(let j=0;j<3;j++)for(let i=0;i<16;i++){
        if(j===2&&(i===4||i===12))continue
        const x=1.985*(i-7.5),z=s*(14.95-1.69*j)
        const panel=(u:number,v:number)=>l.f(x+u,h+.37-v*.15,z+v)
        l.main.quad(panel(-.973,.811),panel(.973,.811),panel(.973,-.811),panel(-.973,-.811),0xffffff,solar)
      }
      l.unit(-6.29,8.47*s,h,6.44,2.95)
      l.unit(1.24,2.28*s,h,10.42,2.59)
    }
    l.near.box(l.f,-1.4,h+.564,0,1.94,1.12,12.82,metal)
  }else for(const x of [-22.3,3.4,29.7])l.unit(x,x>20?-2.3:-.85,h,9.51,2.58,1.63)
}

function sterile(l:Lot) {
  const gray=0x514e49
  l.mass(-6.96,0,49.47,87.74,6.21,steel,gray)
  l.mass(-7.01,-1.24,49.42,19.12,11.21,steel,gray,6.15)
  l.mass(24.62,-3.9,14.05,22.04,6.27,steel,gray)
  const west=l.face(-31.712,0,-90)
  l.label(west,'WEXNER MEDICAL CENTER',-1.08,8.57,.144,15.42,1.45)
  const porch=l.face(-31.712,23.84,-90)
  l.main.box(porch,0,3.79,1.59,26.91,.361,3.36,0x896845)
  for(const x of [-9.61,-6.06,-2.51,2.48,6.03,9.58])l.main.strip(porch,x,.098,.083,1.45,3.43,window)
  l.doors(porch,0,2.51)
  l.apron(porch,1.76,4.12,10.15,true)
  l.doors(west,41.06,2.5,1.45)
  for(const x of [-11.33,11.33])l.near.box(porch,x,1.653,2.92,.105,4.18,.105,shadow)
  // Recessed dock and central plant enclosure.
  const east=l.face(17.79,0,90)
  l.apron(east,-30,26.58,16.63)
  l.apron(east,29.65,26.78,17.68)
  for(const x of [-30,-24,-18,-12,18,24,30,36])l.loading(east,x,3.07,3.73,.82,0x7f8486)
  l.main.box(east,0,1.95,13.6,.98,5.76,.98,shadow)
  l.near.strip(l.face(31.7,-3.9,90),0,1.55,.074,16,3.8,vents,3)
  l.unit(24.4,-4.1,6.29,7.61,10.21,1.45)
  for(const z of [-26,21])l.unit(-16,z,6.21,3.74,2.41)
  for(const x of [-21.3,-8.31,3.1])l.unit(x,2.1,11.21,2.2,3.5,.65)
  for(const z of [-26,21])l.near.box(l.f,-7.2,6.3,z,1,.169,23.72,metal)
}

export function northernOffices(d:District) {
  chatham(new Lot(d,'chatham941'),false)
  chatham(new Lot(d,'chatham921'),true)
  sterile(new Lot(d,'sterile'))
}

// A three-storey south curtain wall, upper mechanical floor and the
// cantilevered steel canopy are the most visible features from Ackerman.
export function sportsMedicine(l:Lot){
  const w=l.w,d=l.d
  l.mass(0,0,w,d,14.14,brick,0xe2cdc1)
  l.mass(1.94,2.34,41.18,23.84,18.84,cladding,0x565c66,14.08)
  l.near.strip(l.face(1.94,14.261),0,15.68,.049,33,2.27,vents,6)
  for(const s of both)l.unit(s*26.54,5.08,14.14,2.6,2,.86)
  const front=l.face(0,d/2),side=l.face(w/2,0,90)
  l.row(front,-10.1,9.28,51.86,4.7,9,glass)
  l.row(front,-21.93,.13,28.22,4.39,5,glass)
  l.row(front,12.34,.129,6.98,9.15,2,glass,.117)
  l.panes(front,-13.74,5.13,43.63,3.13,15,window,.38)
  for(let i=0;i<3;i++){
    l.row(front,32.69,.145+4.59*i,6.73,3.64,1,glass,.108)
    l.row(side,-19.21,.145+i*4.59,5.48,3.64,1,glass,.108)
    if(i>0)l.panes(front,24.78,.151+i*4.59,8.53,3.26,3,window,.475)
  }
  l.row(front,24.31,.14,10,4.07,2,glass)
  l.label(front,'JAMESON CRANE',18.16,7.07,.194,4.28,.566)
  l.label(front,'SPORTS MEDICINE',18.16,6.49,.194,4.28,.58)
  l.apron(front,13.13,9.39,11.67,true)
  l.apron(side,1.63,5.81,10.43,true)
  l.label(front,'2  8  3  5',33.6,13.28,.157,3.43,.612)
  l.doors(front,12.88,4.67,0,2,3.52)
  l.main.box(front,13.26,4.67,5.341,8.81,.482,11.48,glassFrame)
  l.near.cap(front,13.26,4.93,5.41,4.75,8.59,glass)
  for(const s of both){
    const u=13.26+s*3.72
    l.main.slat(front(u,0,1.07),front(u,4.56,6.2),.31,glassFrame)
    l.near.slat(front(u,.07,1.076),front(u,4.63,1.076),.211,shadow)
    l.near.strip(front,13.2+s*2.93,4.366,11.1,1.34,.065,l.district.atlas.light)
  }
  for(const s of both){
    const f=l.face(s*w/2,0,s*90)
    for(const y of [5.21,9.63])l.panes(f,2.46,y,34.6,3.014,12,window,.429)
    l.row(f,12.06,.252,14.45,3.88,3,glass)
    l.doors(f,0,3.52,2.56)
  }
  const rear=l.face(0,-d/2,180)
  l.row(rear,-7.18,9.42,42.5,4.1,8,glass)
  for(const y of [.92,5.35])l.panes(rear,0,y,w-7,2.7,23)
  for(const x of [-25.61,-8.74,26.61])l.hedge(front,x,1.138,9.48)
  for(const x of [-30,-23,-16,-9,-2,5,21.4,28.4,35.4]){
    const y=l.grade(front,x,6.12)
    l.near.box(front,x,y+.39,6.12,.155,1.01,.155,shadow)
    l.near.strip(front,x,y+.791,6.204,.16,.103,l.district.atlas.light)
  }
}
