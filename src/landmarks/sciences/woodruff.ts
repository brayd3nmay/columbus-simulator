import { base, bar, east, iron, pale, steel, west } from '../northCampus/structure'
import { bay, type Bay, type Point } from '../stadium/geometry'
import { aluminum, edges, granite, membrane, rect, shadow, zinc, type Parcel, type XY } from './site'

// https://maps.osu.edu/components/building_photos/building-image-070.jpg
// https://physics.osu.edu/news/celebrating-20-years-physics-research-building
// https://www.thelantern.com/2023/10/ohio-state-professor-emeritus-wins-nobel-prize-in-physics/
function physicsRoof(m:Parcel,high:number) {
  // Three curved glazing rails above the atrium. They separate the bow of
  // the office wing from the deeper rectangular laboratory block.
  const rail=(i:number,k:number):Point=>{
    const t=i/14
    return [1.41+22.07*t-11.26*t*t+k*2.87,[high-.18,17.22,14.68][k],-31.41+60.83*t]
  }
  for(let i=0;i<14;i++)for(let k=0;k<2;k++){
    m.solid.quad(rail(i,k),rail(i+1,k),rail(i+1,k+1),rail(i,k+1),0x789398)
    bar(m.solid,rail(i,k),rail(i+1,k),.154,membrane)
    bar(m.solid,rail(i,k),rail(i,k+1),.069,aluminum)
    if(k===1)bar(m.solid,rail(i,2),rail(i+1,2),.134,membrane)
  }
  for(const i of [0,14])m.solid.quad(rail(i,0),rail(i,1),rail(i,2),rail(i,2),zinc)
  const plant=rect(-7.33,27.41,38.1,30.55)
  for(const {f,w} of edges(plant)){
    m.curtain(f,0,high+.083,.053,w,2.62,'frosted')
    m.solid.box(f,0,high+2.65,.053,w+.12,.116,.171,aluminum)
    for(let t=-w/2;t<w/2;t+=2.55)m.solid.box(f,t,high+1.36,.074,.085,2.71,.131,iron)
  }
  for(const [x,z] of [[-16.8,26.3],[-6.58,23.05],[1.69,25.76]]){
    m.air(x,z,high,5.94,12.23,2.89)
    for(const dz of [-3.1,3.1]){
      m.drum(x,z+dz,high+2.98,1.04,1.71,.68,steel)
      m.drum(x,z+dz,high+4.68,.72,.98,.571,aluminum,12,iron)
    }
    m.solid.box(base,x+1.01,high+.89,z+10.26,2.13,1.78,8.53,steel)
  }
  m.air(-19.52,39.28,high,8.4,4.03,1.44)
  m.air(-14.77,-34.57,high,4.18,4.31,1.87)
}

export function physics(m:Parcel) {
  // LiDAR separates the low bow (14.5 m) from the deep laboratory
  // block (21.6 m). One continuous stepped skylight joins their roofs.
  const top=20.73,p=m.plan
  const spine:XY[]=[p[5],[-1.9,-34.1],[4.68,-19.17],[10.68,5.88],p[17]]
  m.fitRoof(top,21.6)
  m.shell([...p.slice(0,5),...spine,...p.slice(18)],top)
  m.fitRoof(top,14.5)
  m.shell([...p.slice(5,17),...spine.slice(1).reverse()],top)
  for(const {i,f,w} of edges(p)){
    m.fitRoof(top,i>=5&&i<17?14.5:21.6)
    if(i===3||i===16){
      for(let k=0;k<4;k++)m.curtain(f,0,.197+k*5.14,.04,w,5.14,'lab',0xa7d3cd)
      if(i===16)m.fitRoof(top,17.12)
      m.entry(f,0,4.04,'PHYSICS RESEARCH',{depth:.156,rise:i===16?.91:.25})
      if(i===16){
        // The elevated study bay cantilevers over the south doors.
        m.solid.box(f,.08,17.63,1.94,7.56,8.9,4.28,aluminum)
        m.cell(f,'lab',.08,16.11,4.09,7.56,3.25)
        for(const s of [-1,1]){
          const [x,,z]=f(.08+s*3.78,16.11,1.95)
          m.cell(bay(x,z,s===1?east:west),'lab',0,16.11,.056,4.18,3.25)
          for(let j=0;j<3;j++)m.solid.panel(f,.08,13.42+j*1.12,4.087,7.56,.045,zinc)
        }
        m.solid.box(f,0,13.18,1.95,7.61,.19,4.33,iron)
      }
    }else if(i===5||i===4){
      const n=i===5?4:1
      for(let j=0;j<n;j++){
        const x=(j-(n-1)/2)*1.91
        m.solid.panel(f,x,10.96,.079,.89,13.95,shadow)
        for(let row=0;row<3;row++)m.cell(f,'dark',x,4.37+row*4.52,.087,.77,4.11,0x7e8387)
      }
    }else if(i>=8&&i<=13&&w>4) {
      const n=Math.max(1,Math.round(w/6.74))
      for(let j=0;j<n;j++){
        const x=((j+.5)/n-.5)*w,u=w/n-1.46
        m.solid.box(f,x,7.79,.061,u,14.7,.123,0x617578)
        for(let k=0;k<4;k++){
          const y=.65+k*4.86
          m.cell(f,'lab',x,y+(k===3?.73:1.23),.132,u-.14,2.31,0xb1c2b7)
          if(k<3){
            m.cell(f,'frosted',x,y,.139,u-.14,1.21,0xaabab6)
            m.solid.box(f,x,y+3.68,.19,u,.183,.416,steel)
          }
        }
        m.pier(f,x-w/n/2+.13,.047,1.03,15.09,.54,.62,0xfff7e8)
        m.solid.box(f,x,15.24,.18,u+.39,.34,.64,0xb38a67)
      }
    }else if(w>4.2){
      const n=Math.max(1,Math.round(w/(i===18?3.78:5.07)))
      for(let k=0;k<n;k++)for(let j=0;j<4;j++){
        if(i===17&&k===0&&j<3||i===23&&j===0&&k<3)continue
        m.sash(f,((k+.5)/n-.5)*w,1.06+j*4.87,w/n*.65,2.24,k+2*j,.061,0xad917a,'lab')
      }
      if(i===17||i===14) {
        const x=-w/2+.67
        m.solid.panel(f,x,10.77,.142,.97,16.21,iron)
        for(let j=0;j<4;j++)m.cell(f,'dark',x,2.91+j*4.03,.173,.941,3.94)
      }
      if(i===23){
        m.cell(f,'vent',-w/2+6.8,.39,.1,9.01,3.72)
        m.solid.box(f,-w/2+6.8,4.26,.43,11.21,.231,1.13,granite)
      }
    }
  }
  m.fitRoof(1,1)
  physicsRoof(m,21.6)
}

// https://fdc.osu.edu/news/2020/11/10/slideshow-mars-g-fontana-laboratories-biomedical-and-materials-engineering-complex
// https://maps.osu.edu/components/building_photos/building-image-1018.jpg
// Narrow operable panels project in front of the larger panes at Fontana.
function fontanaGlass(m:Parcel,f:Bay,x:number,w:number,y:number,h:number) {
  const n=Math.round(w/3.78)
  for(let k=0;k<n;k++){
    const u=x+((k+.5)/n-.5)*w
    m.cell(f,'lab',u,y,.15,w/n+.01,h,0xb2c2c9)
    m.solid.panel(f,u,y+.36,.184,w/n,.71,0x475765)
    if(k===n-1)continue
    const mid=u+w/n*.5
    m.solid.panel(f,mid,y+h*.482,.216,1.17,h*.715,0x314049)
    for(const s of [-1,1]){
      m.solid.box(f,mid+s*.59,y+h*.49,.299,.092,h*.741,.223,aluminum)
      m.solid.box(f,mid,y+h*(.49+s*.362),.299,1.258,.089,.223,aluminum)
    }
  }
}

export function fontana(m:Parcel){
  const top=18.97
  m.fitRoof(top,15.6)
  for(const {f,w,i} of m.shell(m.plan,top,0xffdfcd)){
    if(i===11){
      const glazed=38.21,x=w/2-glazed/2
      m.curtain(f,x,.11,.084,glazed,3.97,'band',0x99b1b7)
      for(let k=0;k<3;k++)fontanaGlass(m,f,x,glazed,4.02+k*4.93,4.93)
      m.solid.box(f,x,4.17,.262,glazed,.251,.615,aluminum)
      m.solid.box(f,x,19.07,.164,glazed,.166,.363,steel)
      m.entry(f,21.51,4.42,'FONTANA LABORATORIES',{depth:.217})
      m.solid.box(f,1.12,.641,.726,13.84,1.97,.841,pale)
      for(const u of [-26.63,-19.57,-12.54])
        for(let j=0;j<4;j++)m.cell(f,'lab',u,.18+4.68*j,.098,4.34,4.67,0xbbd0d2)
      m.solid.box(f,-19.42,.47,.085,24.84,1.07,.204,granite)
    }else if(i===12||i===6){
      const n=i===12?5:3
      for(let j=0;j<n;j++){
        const x=((j+.5)/n-.5)*w
        for(let k=0;k<4;k++)m.cell(f,'lab',x,1.01+k*4.41,.061,w/n*.649,4.39,0xb5c5c4)
        m.pier(f,x-w/n*.375,.56,.727,18.26,.31,.41)
      }
      m.solid.box(f,0,.26,.078,w,1.76,.308,granite)
      if(i===12)m.entry(f,5.47,3.39,'FONTANA LABORATORIES',{depth:.42})
    }else if(i===14||i===0){
      for(let j=0;j<4;j++)m.curtain(f,0,.101+j*4.69,.07,w,4.68,'curtain')
      m.entry(f,i===0?1.51:0,3.54,'FONTANA LABORATORIES')
    }else if(w>4){
      const n=Math.round(w/4.99)
      for(let j=0;j<n;j++)for(let k=0;k<4;k++)
        m.sash(f,((j+.5)/n-.5)*w,.93+k*4.49,w/n*.669,3.18,k+j,.051,iron,'course')
    }
    if(w>8){
      for(let u=-w*.47;u<w*.49;u+=3.23)m.solid.box(f,u,top+.61,.027,.06,1.24,.061,steel)
      m.solid.box(f,0,top+1.18,.022,w,.071,.062,steel)
    }
  }
  m.air(-5.62,11.74,top,42.21,13.01,5.08)
  // Clerestories over the central teaching spaces and the exposed duct yard.
  for(const x of [-14.66,-7.66,-.66]){
    m.solid.box(base,x,top+.69,-4.23,6.46,1.38,10.49,membrane)
    for(const z of [-9.47,1.01])m.solid.quad([x-3.24,top+1.38,z],[x+3.24,top+1.38,z],
      [x+3.24,top+1.38,z],[x-3.24,top+3.02,z],aluminum)
    m.solid.quad([x-3.24,top+3.02,-9.47],[x+3.24,top+1.38,-9.47],
      [x+3.24,top+1.38,1.01],[x-3.24,top+3.02,1.01],membrane)
    m.cell(bay(x-3.24,-4.23,west),'band',0,top+1.38,.012,10.48,1.64)
  }
  for(const z of [6.87,9.87,13.98,16.16]){
    m.solid.box(base,20.83,top+1.23,z,15.22,1.36,1.64,aluminum)
    m.solid.box(base,28.32,top+.85,z,1.54,1.91,1.63,steel)
    for(let j=0;j<5;j++)m.solid.box(base,16+j*2.56,top+1.23,z,.092,1.54,1.77,zinc)
  }
  m.air(34.14,8.64,top,5.24,12.88,2.05)
}

// The post-renovation EREL has retained lab bays and a projecting, three-
// storey glass corner above the College Road entry.
// https://fdc.osu.edu/node/566
// https://engineering.osu.edu/biomedical-and-materials-engineering-complex/progress-updates
// https://www.thelantern.com/2026/02/inside-the-new-engineering-research-and-education-labs-whats-next-as-construction-wraps-up/
export function erel(m:Parcel) {
  const top=19.77
  for(const {i,f,w} of m.shell(m.plan,top,0xffebd8)){
    if(i===6){
      const left=-w/2, glass=12.12
      for(let k=0;k<8;k++){
        const x=left+(k+.91)*(w-glass)/8.61
        for(let j=k>=5?1:0;j<4;j++){
          const y=.22+4.48*j
          m.solid.panel(f,x,y+2.25,.057,1.81,4.52,shadow)
          m.cell(f,'regular',x,y,.078,1.57,3.42,0xb5c8cd)
          m.solid.box(f,x,y+1.73,.139,.077,3.54,.122,iron)
          if(j<3)m.solid.panel(f,x,y+3.96,.084,1.52,.982,0xb4afa7)
        }
      }
      const x=w/2-glass/2
      m.solid.box(f,x,11.83,1.03,glass,15.69,2.51,shadow)
      for(const t of [-1,1]){
        const [u,,v]=f(x+t*glass/2,0,1.06)
        const side=bay(u,v,t===1?Math.PI:0)
        for(let j=0;j<3;j++)m.cell(side,'regular',0,4.33+5.11*j,.22,2.51,3.64,0x86a8b5)
      }
      for(let j=0;j<3;j++){
        m.curtain(f,x,4.38+5.13*j,2.307,glass,3.57,'band',0x93acb9)
        m.solid.box(f,x,4.142+5.13*j,2.299,glass,.341,.11,0x37343c)
      }
      for(let j=0;j<=8;j++)m.solid.box(f,x+(j/8-.5)*glass,11.91,2.322,.075,15.74,.121,steel)
      m.curtain(f,x-4.93,.19,.058,glass+9.43,3.89,'band',0x91a5b1)
      for(const u of [-9.43,-6.88,-3.24,0,3.24,5.82])m.pier(f,x+u,-.82,.64,4.91,.64,.82)
      m.entry(f,x-1.47,2.35,'EREL',{depth:.182})
    }else if(i===7||i===5||i===10){
      const n=Math.max(2,Math.round(w/5.42)),size=(w-.91)/n
      for(let j=0;j<n;j++){
        const x=(j-(n-1)/2)*size
        m.solid.box(f,x,9.7,.056,size-.63,18.53,.123,granite)
        for(let l=0;l<4;l++)m.cell(f,'course',x,.76+l*4.59,.139,size-1.14,3.69,0xd4dfea)
        m.solid.box(f,x-size/2,.5+9.36,.129,.457,18.72,.324,pale)
      }
      if(i===10)m.entry(f,-13.28,3.49,'EREL',{depth:.416})
    }else if(w>5.8){
      const n=Math.max(1,Math.round(w/4.71))
      for(let j=0;j<n;j++)for(let l=0;l<4;l++)
        m.sash(f,((j+.5)/n-.5)*w,.88+l*4.64,w/n*.583,3.24,l+j,.069,steel,'lab')
    }
  }
  m.air(21.77,-.77,top,16.52,34.68,3.82)
  m.air(-9.64,-11.23,top,45.84,17.01,4.54)
  m.air(22.35,8.86,top+3.89,6.22,7.46,1.94)
  m.drum(19.72,11.45,top+3.91,.42,4.16,.276,steel)
}
