import { base, iron, pale, steel } from '../northCampus/structure'
import { bay, type Bay } from '../stadium/geometry'
import { aluminum, brass, bronze, calcite, granite, shadow, zinc, type Parcel } from './site'

// 17th Avenue. References include the Buckeye Stroll archives, the Statistics
// Department's Cockins anniversary photographs and the 2015 Dulles photograph.
// https://library.osu.edu/osu-buckeye-stroll/d-e-buildings
// https://stat.osu.edu/stat-50
// https://artsandsciences.osu.edu/news/arts-and-sciences-leadership-major-debuts-ohio-state
// https://aschonors.osu.edu/about-us
// https://khyathikomalan.github.io/portfolio/
export function denney(m:Parcel) {
  const roof=19.23
  m.fitRoof(roof,18.9)
  for(const {f,w,i} of m.shell(m.plan,roof,0xfff3e9,-1.15,0xafaea7)){
    const long=w>28
    const glWidth=long?w-4.75:w
    for(let level=0;level<5;level++){
      const y=.21+level*3.79
      if(!long&&level<4){
        if(level){
          const mid=i===0?.1:2.88
          m.solid.panel(f,mid,y+1.92,.048,2.73,.63,iron)
          m.cell(f,'lab',mid,y+1.71,.067,2.66,.47)
          m.solid.box(f,mid,y+1.61,.071,2.81,.109,.21,pale)
        }
        continue
      }
      const width=level===4?w:glWidth
      // Pressed silver spandrels alternate with window headers and transoms.
      m.solid.panel(f,0,y+1.89,.041,width,3.79,0xa5a7a8)
      m.curtain(f,0,y+.88,.064,width,2.29,'band',0xe8ecfb)
      for(const k of [0,1]){
        const h=y+(k?2.58:.85)
        m.solid.box(f,0,h,.097,width,.079,.127,aluminum)
      }
      for(let q=0;q<6;q++)m.solid.panel(f,0,y+.12+q*.118,.069,width,.025,0x7c8085)
    }
    const n=long?68:18
    for(let k=0;k<=n;k++){
      const x=(k/n-.5)*w, start=!long||Math.abs(x)>glWidth/2?15.38:.19
      m.solid.box(f,x,(roof+start)/2,.116,k%4===0?.132:.075,roof-start,k%4===0?.27:.176,aluminum)
    }
    m.solid.box(f,0,roof-.11,.14,w+.35,.27,.52,calcite)
    m.solid.box(f,0,roof-.317,.065,w,.108,.29,iron)
    if(!long) {
      const x=i===2?4.76:.09
      m.entry(f,x,3.7,'DENNEY HALL',{shade:2.82})
      for(const s of [-1,1])m.solid.box(f,x+s*1.99,1.48,2.55,.117,3.63,.12,iron)
    }
    if(i===1)for(const x of [-29.54,11.64]){
      m.solid.box(f,x,1.87,.18,5.02,3.4,.18,shadow)
      m.entry(f,x,4.21,'DENNEY HALL',{depth:.37,shade:2.03})
    }
  }
  m.air(.39,1.19,roof,38.4,8.4,3.64)
  m.air(-33,-.3,roof,4.36,5.33,1.76)
  m.air(29,0,roof,7.9,6.7,1.84)
  m.condenser(27.6,0,roof+1.92,1.48)
  m.condenser(30.84,0,roof+1.92,1.26)
}

// A splayed brick reveal surrounds each of the tall, narrow openings.
function slot(m:Parcel,f:Bay,x:number,y:number,w:number,h:number,d=.245) {
  const outer=w/2+.135
  m.solid.panel(f,x,y+h/2,.027,w+.115,h+.07,0x241e23)
  m.cell(f,'dark',x,y+.06,.049,w-.084,h-.12,0x9e9b9f)
  for(const s of [-1,1]){
    const a=x+s*w/2,b=x+s*outer
    m.solid.quad(f(a,y,.045),f(b,y-.1,d),f(b,y+h+.1,d),f(a,y+h,.045),0x77412d)
    m.pier(f,b+s*.061,y-.2,.122,h+.4,d,.25,0xd9c3be)
  }
  m.solid.box(f,x,y-.043,d/2,w+.24,.12,d+.11,granite)
  m.solid.box(f,x,y+h+.084,d/2,w+.35,.171,d+.1,0x914a35)
}

export function dulles(m:Parcel) {
  const roof=13.72
  m.fitRoof(roof,11.1)
  for(const {f,w,i} of m.shell(m.plan,roof,0xffebd8,-1.06,0x514f52)){
    const long=i%2===1
    const centered=long?[-15.96,-12.98,-10.72,-6.93,-4.59,-.87,1.48,5.27,7.63,11.51,13.87,17.45]:
      [-6.94,-3.46,-1.1,2.82,5.15,7.91]
    const entry=i===1?-11.87:i===0?-6:undefined
    for(let j=0;j<3;j++)for(const x of centered){
      if(!j&&entry!==undefined&&Math.abs(entry-x)<2.55)continue
      slot(m,f,x,.64+j*3.83,.878,2.37)
    }
    m.solid.box(f,0,roof-.7,.036,w+.15,1.46,.18,iron)
    for(let t=-w/2+.19;t<w/2;t+=.54)
      m.solid.panel(f,t,roof-.68,.147,.474,1.24,0x6b696b)
    for(const t of [0,-1.39])m.solid.box(f,0,roof+t,.137,w+.18,.118,.25,0x27292c)
    if(entry!==undefined){
      const x=entry
      m.solid.box(f,x,1.98,.031,4.23,3.66,.083,0x341e19)
      for(const side of [-1,1])for(let k=0;k<5;k++){
        m.pier(f,x+side*(1.69+k*.144),.39,.159,2.9+k*.107,.128+k*.092,.531,0xcca79d)
        m.solid.box(f,x,3.26+k*.109,.108+k*.052,3.38+k*.29,.122,.185+k*.096,0x88442f)
      }
      m.doorway(f,x,.46,.095,2.88,1)
      m.solid.box(f,x,3.98,.086,.93,.349,.17,shadow)
      m.words(f,'230',x,3.98,.182,.693,.321)
      for(let k=0;k<3;k++)m.solid.box(f,x,-.05-k*.14,.81+k*.33,4.65,1.04,1.58,0xd6c8b5)
      for(const side of [-1,1])for(const d of [.81,1.9])
        m.solid.box(f,x+side*1.53,.57,d,.055,1.32-.14*d,.061,steel)
      for(const s of [-1,1])m.solid.quad(f(x+s*1.53,1.18,.81),f(x+s*1.53,1.118,1.91),
        f(x+s*1.53,1.174,1.91),f(x+s*1.53,1.235,.81),steel)
    }
  }
  m.air(9.48,1.14,roof,11.8,9.89,3.04)
  m.solid.box(base,-12.7,roof+1.23,1.44,4.33,2.5,3.31,0xaa6246)
  m.solid.box(base,-12.7,roof+2.54,1.44,4.49,.11,3.47,granite)
  m.condenser(-15.42,-.33,roof)
}

export function mathematics(m:Parcel) {
  const top=16.92
  m.fitRoof(top,14.8)
  for(const {i,f,w} of m.shell(m.plan,top,0xffefe2,-1.05,0xafa9a3)){
    if(i===1||i===5||i===7||i===9){
      const n=i===7?9:i===9?6:i===1?3:1
      const entrance=i===1?2:i===5?0:i===7?0:-1
      for(let k=0;k<n;k++){
        const x=((k+.5)/n-.5)*w
        if(i===1&&k===0)continue
        if(k===entrance){
          for(let l=0;l<3;l++)m.cell(f,'lab',x,3.53+l*4.31,.052,w/n-.23,4.29,0xe7e6e9)
          m.solid.box(f,x,9.66,.063,.083,13.83,.154,aluminum)
          m.entry(f,x,2.14,'',{shade:1.14})
          if(i===1){
            m.words(f,'M A T H E M A T I C S',-3.39,3.38,.058,3.42,.42,brass)
            m.solid.box(f,-3.39,2.99,.037,.76,.376,.087,shadow)
            m.words(f,'231',-3.39,2.99,.092,.61,.348)
          }
        }else for(let l=0;l<4;l++){
          const y=2.19+l*3.77
          m.sash(f,x,y,2.09,2.03,k+3*l,.045,granite)
          for(const off of [-.52,.52])m.solid.panel(f,x+off,y+1.01,.081,.036,1.96,aluminum)
          if((l+k)%2===1)m.cell(f,'vent',x,y-.68,.054,.81,.22)
        }
      }
    }
    if(i===4||i===8)continue // party walls at Cockins and Math Tower
    m.solid.box(f,0,top,.037,w+.18,.26,.25,granite)
    m.solid.box(f,0,top-.26,.031,w+.08,.15,.175,bronze)
  }
  m.air(-2.59,1.49,top,22.74,5.81,3.56)
  m.condenser(-15.65,-2.26,top,.76)
  m.air(-10.34,-4.19,top,4.47,1.43,.82)
}

// The central frieze on Cockins shows small eight-pointed carved rosettes.
function rosette(m:Parcel,f:Bay,x:number,y:number) {
  m.solid.panel(f,x,y,.281,.477,.477,0xc7b9a9)
  const p=(j:number,r:number)=>f(x+Math.cos(j*Math.PI/8)*r,y+Math.sin(j*Math.PI/8)*r,.291)
  for(let i=0;i<16;i+=2)
    m.solid.quad(f(x,y,.308),p(i-1,.047),p(i,.207),p(i+1,.047),i%4===0?0x948879:0xada293)
}

export function cockins(m:Parcel) {
  const roof=17.61
  m.fitRoof(roof,16.8)
  for(const {f,w,i} of m.shell(m.plan,roof,0xffe5d6,-1.21,0x5a5d62)){
    const n=i%2===0?14:5
    const step=i%2===0?3.51:2.98
    for(const [y,h,depth] of [[.46,.52,.15],[4.05,.48,.31],[4.44,.133,.23],[12.68,.331,.35],
      [13.12,.433,.452],[13.52,.21,.33],[16.9,.34,.51],[17.46,.3,.57]]){
      m.solid.box(f,0,y,.047,w+depth*.81,h,depth,pale)
    }
    for(let k=1;k<7;k++)m.solid.panel(f,0,.39+k*.475,.044,w,.077,0xcca98d)
    const entry=i===2?-4.14:i===0?14.17:undefined
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*step
      if(i===0&&x>14.85)continue
      const width=step*.608
      if(entry===undefined||Math.abs(x-entry)>2.55)m.sash(f,x,1.27,width,2.16,j,.058,pale,'course')
      m.solid.panel(f,x,8.61,.038,width+.26,7.96,0x6e6251)
      m.solid.panel(f,x,8.47,.077,width,1.86,0x7a7861)
      for(let k=0;k<5;k++)m.solid.panel(f,x+(k-2)*width/5,8.42,.096,.052,1.55,0x98947c)
      for(const y of [4.79,9.21,13.99]){
        m.sash(f,x,y,width,y>13?2.34:2.81,j,.079,0xb2aa97,'lab')
        m.solid.box(f,x,y+1.21,.141,.085,y>13?2.37:2.81,.11,0x686453)
      }
      if(j>0)m.pier(f,x-step/2,4.58,Math.min(1.15,step-width-.19),7.91,.22,.226,0xfff0de)
      if(i===2)rosette(m,f,x,13.101)
    }
    if(entry!==undefined){
      m.solid.box(f,entry,2.16,.173,5.85,3.8,.321,pale)
      for(const side of [-1,1])m.cell(f,'dark',entry+side*2.26,1.45,.371,.905,1.75)
      m.entry(f,entry,2.37,'COCKINS HALL',{classic:true,depth:.357,rise:.331})
    }
  }
  m.hip(.051,0,18.18,61.11,roof,4.32,0x555b65)
  for(const z of [-20.8,-10.8,7.84,16.62]){
    m.solid.box(base,3.86,roof+1.67,z,5.92,2.21,4.05,0x59616c)
    m.solid.box(base,3.86,roof+2.84,z,6.12,.138,4.22,zinc)
    m.cell(bay(6.84,z,Math.PI/2),'vent',0,roof+1.64,.06,3.34,.789)
  }
}
