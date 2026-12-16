import { base, bar, iron, pale, steel } from '../northCampus/structure'
import { type Bay } from '../stadium/geometry'
import { aluminum, bronze, calcite, edges, granite, shadow, type Parcel, type XY } from './site'
import { courses } from './classrooms'

// The south elevation of Newman and Wolfrom is articulated around the
// deep gabled opening, with a glazed bridge to Evans to the east.
// https://maps.osu.edu/components/building_photos/building-image-147.jpg
function doorway(m:Parcel,f:Bay,x:number) {
  const high=5.99
  m.solid.box(f,x,3.24,.27,5.11,6.35,.357,shadow)
  m.doorway(f,x,.265,.514,3.139)
  m.solid.box(f,x,-.156,.826,4.79,.851,1.84,pale)
  for(const s of [-1,1]){
    const u=x+s*2.59
    m.solid.box(f,u,3.19,.557,.64,6.52,1.34,pale)
    m.solid.box(f,u,.575,.522,.87,1.52,1.68,granite)
    m.solid.box(f,u,high,.687,.77,.85,1.27,aluminum)
    m.solid.panel(f,u,high,1.348,.406,.517,bronze)
    m.cell(f,'bulb',u,high-.157,1.369,.236,.32)
    const eave=f(x+s*2.94,high,1.64),point=f(x,high+1.92,1.64)
    m.solid.quad(eave,point,f(x,high+1.92,.137),f(x+s*2.94,high,.137),0x8e8072)
    bar(m.solid,eave,point,.192,calcite)
    bar(m.solid,f(x+s*2.71,high-.223,1.38),f(x,high+1.563,1.38),.081,pale)
    m.solid.quad(f(x+s*2.74,high,.314),f(x,high+1.76,.314),f(x,high,.314),f(x,high,.314),shadow)
  }
  m.words(f,'NEWMAN & WOLFROM',x,3.83,.475,3.71,.285)
}

export function newman(m:Parcel) {
  const p=m.plan,top=19.09
  m.fitRoof(top,20.68)
  const block=[p[0],p[1],p[2],p[3],[p[3][0],p[10][1]] as XY,...p.slice(10)]
  for(const {f,i,w} of m.shell(block,top,0xffe3d0,-1.24,0x90a7a4)){
    if(w<2.6)continue
    courses(m,f,w,top)
    m.solid.box(f,0,top+.033,.271,w+.58,.155,.686,0x799186)
    const front=i===11
    if(front){
      for(let j=0;j<9;j++){
        const x=-17.17+j*3.21
        m.pier(f,x-1.6,1.26,1.454,3.91,.178,.24,0xffe2cf)
        m.solid.box(f,x-1.6,.56,.279,1.61,1.91,.554,pale)
        m.solid.box(f,x,3.225,.049,1.88,3.8,.085,shadow)
        m.cell(f,'dark',x,1.68,.115,1.63,3.12,0x7c8498)
        m.solid.panel(f,x,10.026,.099,1.934,7.969,iron)
        for(let k=0;k<2;k++)m.cell(f,'dark',x,6.12+k*3.92,.128,1.811,3.91,0x77869f)
      }
      const door=13.62
      for(let j=0;j<3;j++)m.cell(f,'lab',door,6.01+j*2.61,.109,6.31,2.606,0x7892b2)
      doorway(m,f,door)
    }
    const n=Math.max(1,Math.round((w-5.83)/3.69))
    if(w<6.4)continue
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*(w-5.67)/n
      if(!front&&i!==9){
        for(const y of [1.67,6.48,10.68])m.sash(f,x,y,1.64,2.94,j,.112,bronze,'dark')
      }
      m.solid.box(f,x,16.29,.071,1.83,2.97,.154,pale)
      m.cell(f,'dark',x,14.97,.168,1.49,2.66,0x7f8a99)
    }
  }
  m.hip(.032,14.08,44.05,13.64,top,3.873,0xa1b4af)
  m.hip(-10.25,1.47,14.59,26.33,top+.083,3.54,0xa1b4af)
  m.hip(-6.51,9.72,13.65,10.34,top+.14,4.66,0x9db3ac)
  m.fitRoof(1,1)
  // Short low plant wing around the inner air court.
  const yard=[...p.slice(3,11)]
  m.shell(yard,5.29,0xf5d0bc)
  m.solid.box(base,-10.03,12.58,-16.17,9.09,24.72,8.65,0x945240)
  m.roof(-10.03,-16.17,9.19,8.75,24.97,granite)
  m.air(-10.01,-16.34,24.99,7.96,6.23,.65)
  for(const x of [-12.64,-10.13,-7.59])m.condenser(x,-17.48,25.67,.96)
}

// The College Road window wall has one limestone pier per two upstairs bays.
// https://maps.osu.edu/components/building_photos/building-image-995.jpg
export function evans(m:Parcel){
  const p=m.plan, top=17.36
  // The upper stories step back from the projecting gallery. A second
  // setback cuts the lower service court out of the west facade.
  m.fitRoof(top,15.83)
  const block:XY[]=[[-1.94,14.51],[-1.94,-1.39],...p.slice(2,10),
    [15.14,-14.72],[15.16,31.58],[15.16,32.49],p[19],[-1.97,32.53]]
  const plan=edges(p)
  for(const {i,f,w} of m.shell(block,top,0xffdfce,-1.13,0xa3a19b)){
    if(w<3.2)continue
    const n=i===10?14:Math.max(1,Math.round((w-.82)/3.47))
    const step=(w-.82)/n
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*step
      for(let k=0;k<3;k++)m.sash(f,x,6.78+3.83*k,Math.min(1.75,step*.57),1.98,j+k,.074,granite)
      if(i!==10&&i!==6){
        if(i===2&&Math.abs(x-6.14)<2)continue
        m.sash(f,x,2.19,Math.min(1.9,step*.58),2.08,j,.063,granite)
        m.cell(f,'vent',x,.39,.121,1.41,.72)
      }
    }
    if(i===10||i===6){
      const {f,w}=plan[i]
      m.solid.box(f,0,5.81,.126,w,.453,.435,pale)
      const width=w/Math.ceil(n/2)
      for(let j=0;j<Math.ceil(n/2);j++){
        const x=(j+.5)*width-w/2
        m.solid.box(f,x,2.77,.071,width,5.62,.158,iron)
        for(const s of [-1,1])m.cell(f,'lab',x,2.86+s*1.32-1.285,.162,width-.32,2.64,0x9aaca7)
        m.solid.box(f,x,3.67,.19,width,.117,.191,steel)
        m.solid.box(f,x-width/2,2.62,.209,.49,6.04,.514,pale)
        for(const u of [-.25,0,.25])m.solid.box(f,x+u*width,2.83,.214,.076,5.48,.119,aluminum)
      }
      if(i===10){
        const x=-w/2+width/2
        m.entry(f,x,3.81,'EVANS LABORATORY',{depth:.376,shade:1.8})
        for(const s of [-1,1])m.solid.box(f,x+s*2.21,2.73,.892,.185,5.68,1.73,steel)
      }
    }
    if(i===2)m.entry(f,6.26,2.83,'EVANS LABORATORY')
  }
  const projection:XY[]=[p[10],p[11],[15.09,31.61],[15.09,-14.75]]
  m.cap(projection,5.92,granite)
  for(const {i,f,w} of edges(projection)){
    if(i%2===1)m.cell(f,'lab',0,.066,.068,w,5.74)
  }
  m.fitRoof(1,1)
  const lobby=[...p.slice(11,20)]
  for(const {w,f,i} of m.shell(lobby,5.51,0)){
    m.curtain(f,0,.34,.086,w,4.79,'lab',0x98a8a4)
    m.solid.box(f,0,5.37,.121,w+.23,.475,.37,pale)
    if(i===4)m.entry(f,1.69,3.62,'EVANS LABORATORY')
  }
  const yard:XY[]=[p[0],p[1],p[2],p[19],p[20],p[21]]
  for(const {i,f,w} of m.shell(yard,9.21,0xf3d5c7)){
    if(i===0||i===4)m.curtain(f,0,5.37,.082,w,3.06,'lab')
  }
  m.shell(p.slice(3,8),20.68,0xffe2d1,15.86,0x96938d)
  m.air(7.28,2.84,15.85,5.14,56.04,2.44)
  m.air(2.29,-36.16,20.72,7.01,8.17,1.13)
  m.air(-9.19,21.67,9.21,10.71,8.61,2.81)
  for(const x of [-.041,2.38,4.91]){
    m.drum(x,-36.88,21.89,.51,1.67,.514,aluminum)
    bar(m.solid,[x,23.36,-36.88],[x,23.7,-36.39],.481,steel)
    bar(m.solid,[x,23.7,-36.39],[x,23.7,-35.68],.481,steel)
  }
  for(let k=0;k<3;k++){
    m.condenser(-7.67,21.34+k*2.74,12.14,1.082)
    m.condenser(8.74,3.13+k*2.74,18.36,1.056)
  }
  m.air(12.19,38.71,5.54,7.38,6.02,2.13)
}
