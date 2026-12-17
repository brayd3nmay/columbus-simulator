import { east, iron, north, origin, slate, steel, white, zinc } from '../arts/site'
import { bay, type Bay } from '../stadium/geometry'
import type { Parcel } from './shell'

// The offices are clad like a patchwork of bonded and stacked brick.
// The window-and-spandrel pattern is independent of the concrete frame.
function officeBand(m:Parcel,f:Bay,left:number,right:number,y:number,j:number){
  const a=m.skin,t=m.trim,w=right-left,u=(right+left)/2
  a.box(f,u,y+1.16,.073,w+.18,2.54,.19,0x342d2e)
  const n=Math.round(w/1.31)
  for(let i=0;i<n;i++){
    const x=left+(i+.5)*w/n
    const key=(i+j)%7===1?'shade':(j*3+i)%4<2?'studio':'clear'
    a.face(f,key,x,y,.182,w/n,2.32)
    t.panel(f,x-w/(2*n),y+1.16,.223,.065,2.37,steel)
  }
  t.box(f,u,y+2.36,.093,w+.24,.14,.55,0x463d37)
  t.box(f,u,y,.155,w+.19,.104,.26,zinc)
}

export function academic(m:Parcel){
  const a=m.skin,t=m.trim
  const northFace=bay(0,-15.08,north),southFace=bay(0,6.35,0)
  // The ground storey is recessed under the north and east overhangs.
  a.box(origin,0,1.14,-4.14,89.43,6.59,18.95,slate)
  m.mass(-46.09,-15.08,46.12,6.35,26.28,0xffe7ce,origin,4.37)
  m.cap(-46.09,-15.08,46.12,6.35,26.28,zinc)
  m.bank(northFace,-44.91,44.91,-.11,4.51,-1.27,54,true)
  m.bank(southFace,-44.91,44.91,-.09,4.48,-.92,55)
  for(const s of [-1,1]){
    const side=bay(s*46.1,-4.36,s*east)
    m.bank(side,-9.95,9.94,-.14,4.5,-1.22,12)
    for(const x of [-8.14,.61,8.8])a.box(side,x,2.18,-1.09,.232,4.61,.265,steel)
    a.box(side,0,4.46,.043,21.35,.22,.221,iron)
    const ends=[
      [[-10.56,-7.59],[-5.18,-1.44],[3.01,4.06],[5.13,7.99]],
      [[-10.6,-8.84],[-6.8,-4.18],[-3.17,-.59],[2.31,5.29],[6.74,10.64]],
      [[-9.1,-5.31],[-4.15,-1.89],[-.81,2.79],[5.89,7.16]],
      [[-10.59,-8.18],[-6.7,-4.21],[-3.13,-1.96],[-.86,1.86],[6.21,10.61]],
      [[-8.21,-5.84],[-3.88,-.61],[4.09,7.12]],
    ]
    ends.forEach((row,j)=>{
      const y=5.99+4.31*j
      for(const [l,r] of row){
        officeBand(m,side,l,r,y,j)
        t.panel(side,l-.39,y+.31,.039,.078,4.31,0x6b4539)
        if(r-l>2.68)t.panel(side,r-.042,y-.71,.054,r-l,.052,0x8b5039)
      }
    })
  }
  for(const f of [northFace,southFace]){
    a.box(f,0,4.447,.018,92.18,.164,.16,iron)
    for(let j=0;j<5;j++){
      const pitch=3.78
      // Ribbon-like openings on Lane, interrupted at varying intervals
      // by wide vertical masonry piers, particularly at the corners.
      const row=[-46.04,-42.19,-38.49,-34.19,-26.65,-19.11,-11.57,-4.03,
                  3.51,11.05,18.59,26.13,33.67,37.36,41.89,46.04]
      for(let i=1;i<row.length;i++){
        const left=row[i-1],right=row[i]
        if(f===southFace&&left>-16.6&&right<30.5)continue
        const offset=(i+j*3)%11===0?pitch*.46:0
        officeBand(m,f,left+.225+offset,right-.24,5.99+4.31*j,j+i)
        t.panel(f,right,6.74+4.31*j,.046,.056,4.21,0x804437)
      }
    }
  }
  for(let i=-5;i<=5;i++){
    const x=8.14*i
    a.box(northFace,x,2.13,-1.08,.26,4.55,.27,steel)
    t.face(northFace,'lamp',x,3.89,-.923,.109,.19)
  }
  m.entrance(northFace,36.58,-.038,-1.21,2.72,true)
  m.sign(northFace,'sas',36.58,3.65,-1.047,6.21,.558)
  m.sign(northFace,'link',31.89,2.91,-1.02,2.39,.396)
  m.entrance(southFace,36.82,-.097,-.88,2.34,true)
  m.sign(southFace,'sas',36.82,3.63,-.66,6.14,.531)
  m.mass(-34.04,6.32,-28.08,15.04,26.34,0xf6decc)
  m.mass(-16.28,6.2,30.82,15.035,26.34,0xfaeace)
  const back=bay(0,15.035,0)
  for(let j=0;j<5;j++){
    const y=5.99+4.31*j
    officeBand(m,back,-33.36,-30.57,y,j)
    for(let i=0;i<6;i++)officeBand(m,back,-15.61+7.641*i,-9.25+7.641*i,y,j+i)
  }
  // A recessed light box tops the building, with the east service room
  // backing onto the garage ramps.
  a.box(origin,7.23,27.95,8.26,47,3.42,13.53,steel)
  m.bank(back,-16.25,30.79,26.47,3.05,.026,28,true)
  m.bank(bay(7.24,1.495,north),-23.49,23.49,26.44,3.12,.044,30,true)
  for(const s of [-1,1])m.bank(bay(7.23+s*23.5,8.26,s*east),-6.68,6.68,26.48,3.04,.045,8)
  a.box(origin,7.23,29.69,8.26,47.4,.246,13.83,white)
  m.cap(-16.27,1.56,30.77,15.01,29.74,zinc)
  m.plant(-5.35,-5.16,26.286,5.9,2.21,.73)
}

