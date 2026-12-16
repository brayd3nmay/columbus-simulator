import { base, iron, pale, steel } from '../northCampus/structure'
import { type Bay } from '../stadium/geometry'
import { aluminum, calcite, edges, membrane, rect, zinc, type Parcel, type XY } from './site'

// The CBEC description specifies the six-storey office tower, four-storey
// laboratory wing, bridges, and 140-foot curved curtain wall.
// https://engineering.osu.edu/news/2015/03/cbec-building-celebration-set-april
// https://maps.osu.edu/components/building_photos/building-image-248.jpg
// https://u.osu.edu/belardo6hseportfolio/2015/08/21/artifacts/
const blue=0xcddbea, teal=0xc3d2d0

function ribs(m:Parcel,f:Bay,w:number,y:number,height:number,pitch:number,depth:number) {
  const n=Math.max(1,Math.round(w/pitch))
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*w
    m.solid.box(f,x,y+height/2,.049+depth/2,.096,height,depth,aluminum)
    if(depth>.32)m.solid.panel(f,x,y+height/2,depth+.057,.112,height,calcite)
  }
}

function labs(m:Parcel) {
  const p=m.plan
  const top=23.62
  const lab:XY[]=[p[0],p[1],p[17],p[18],p[19],p[20],p[21],p[22]]
  for(const {f,w,i} of m.shell(lab,top,0)){
    // The southern stair is a frosted, full-height lantern at the end
    // of a series of horizontal vision strips and deep solar shades.
    if(i>=2&&i<=4){
      for(let j=0;j<5;j++){
        m.curtain(f,0,.15+4.69*j,.052,w,4.69,'frosted',0xe9f4fb)
        m.solid.box(f,0,.16+4.69*j,.098,w,.11,.111,aluminum)
      }
      ribs(m,f,w,.22,23.25,1.49,.122)
      if(i===2)m.entry(f,.69,2.51,'CBEC',{depth:.24})
      continue
    }
    for(let level=0;level<4;level++){
      const y=.16+level*4.91
      m.curtain(f,0,y,.052,w,3.64,'band',level===0?teal:blue)
      m.curtain(f,0,y+3.64,.052,w,1.27,'frosted')
      m.solid.box(f,0,y+.12,.24,w+.44,.174,.84,calcite)
      m.solid.box(f,0,y+3.61,.083,w+.19,.105,.16,aluminum)
      if(level>0){
        m.solid.box(f,0,y-.38,.33,w+.52,.093,.742,steel)
        m.solid.box(f,0,y-1.16,.174,w+.22,.107,.431,steel)
      }
    }
    m.solid.box(f,0,21.66,.019,w,3.83,.134,membrane)
    for(let j=0;j<13;j++)m.solid.panel(f,0,19.88+j*.252,.116,w,.066,0x99a4a9)
    ribs(m,f,w,.14,22.92,1.57,.196)
    if(i===6)m.entry(f,36.58,3.71,'CBEC',{depth:.32})
  }
  m.solid.box(base,-13.96,top+1.46,-2.1,30.41,2.89,75.5,membrane)
  for(const {f,w} of edges(rect(-13.96,-2.1,30.41,75.5))){
    m.solid.box(f,0,top+2.96,.082,w+.19,.19,.38,aluminum)
    for(let u=-w/2+.37;u<w/2;u+=.43)
      m.solid.panel(f,u,top+1.43,.042,.039,2.81,steel)
  }
  m.air(-18.56,-4.43,top+2.91,7.7,10.65,2.39)
  for(const row of [-1,1])for(const z of [4.56,7.42,10.67,14.21,17.98,20.82]){
    const x=-5.25,t=z*row-2
    m.solid.box(base,x,top+3.24,t,2.4,.73,2.22,zinc)
    m.drum(x,t,top+3.57,.687,1.72,.723,aluminum)
    m.drum(x,t,top+5.26,.934,.286,.805,membrane)
    m.drum(x,t,top+5.54,.763,.511,.6,aluminum,12,iron)
  }
}

function office(m:Parcel) {
  const low=5.76, step=4.327, top=low+6*step
  // A glazed ground-floor core leaves the rest of the tower on columns.
  for(const {f,w,i} of m.shell(rect(19.41,-5.42,10.14,15.91),low-.08,0)){
    m.curtain(f,0,.08,.051,w,5.59,'curtain',0xd3b8a9)
    if(i===0||i===3)m.entry(f,0,4.89,'KOFFOLT LABORATORIES')
  }
  for(const x of [15.47,22.81,30.08])for(const z of [-16.73,-5.94,5.22]){
    if(x<26&&z<0&&z>-12)continue
    m.drum(x,z,-.767,.404,low+.81,.403,pale)
    m.drum(x,z,low-.37,.405,.38,.61,pale)
  }
  // Three overhead crossings at laboratory floor levels.
  for(let j=0;j<3;j++){
    const y=low+.39+j*4.67
    for(const {i,f,w} of m.shell(rect(9.21,-5.522,9.89,6.71),y+3.74,0,y,steel)){
      if(i%2===1){
        m.curtain(f,0,y+.18,.093,w,3.47,'band')
        m.solid.box(f,0,y+.145,.112,w,.29,.355,aluminum)
      }
    }
  }
  const box:XY[]=m.plan.slice(2,6).concat([[13.96,6.51]])
  for(const {i,f,w} of m.shell(box,top+2.02,0,low)){
    if(w<3)continue
    m.solid.box(f,0,low+.399,.043,w+.27,.8,.351,membrane)
    if(i===2||i===3)m.words(f,'KOFFOLT LABORATORIES',0,low+.397,.236,8.66,.38,0x737f88)
    m.solid.box(f,0,low+.88,.27,w+.75,.14,.703,calcite)
    for(let j=0;j<6;j++){
      const y=low+.944+step*j
      m.curtain(f,0,y,.039,w,3.149,'band',j%2===0?0xe8f4fe:blue)
      m.curtain(f,0,y+3.149,.039,w,step-3.149,'frosted')
      m.solid.box(f,0,y+3.16,.098,w+.24,.106,.212,aluminum)
      if(j%2===0||j===5)m.solid.box(f,0,y+step-.13,.362,w+.83,.182,.843,membrane)
    }
    m.curtain(f,0,top+.96,.047,w,1.02,'frosted')
    ribs(m,f,w,low+.891,top-low+1.13,1.23,.347)
    m.solid.box(f,0,top+2,.283,w+.65,.14,.72,membrane)
  }
  m.air(22.25,-6.64,top+2.043,5.56,6.16,.81)
}

function wave(m:Parcel) {
  const p=m.plan, high=5.91
  const wall:XY[]=[p[1],[14.47,-8.78],[14.32,3.4],...p.slice(6,18)]
  for(const {f,w,i} of m.shell(wall,high,0,-.78,0x8c999d)){
    if(i===wall.length-1)continue
    m.curtain(f,0,.14,.059,w,4.07,'lab',i>8?0xdeccc1:0xeed3ac)
    m.curtain(f,0,4.21,.059,w,1.68,'frosted')
    m.solid.box(f,0,4.243,.072,w+.06,.101,.182,iron)
    m.solid.box(f,0,high-.11,.164,w+.148,.19,.337,membrane)
    ribs(m,f,w,.12,5.67,1.41,.108)
    if(i===7)m.entry(f,0,3.22,'CBEC',{depth:.21})
  }
}

export function cbec(m:Parcel) {
  labs(m)
  office(m)
  wave(m)
}
