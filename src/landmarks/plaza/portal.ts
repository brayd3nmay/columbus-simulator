import { Masonry, dark, iron, lamp, ledge, stone, trim, type Paint } from '../oval/masonry'
import { rod, type Point } from './forms'

const metal = 0x41362f, bright = 0x9f8766, relief = 0xd4c9b5
const glass: Paint = { color:0x325363, finish:'dim' }

// Thompson's three tall bronze portals. The fanlight spokes, raised door panels
// and narrow sidelights are particularly visible in the walk-up view.
export function portal(m: Masonry, x: number) {
  m.frame(x,0,0,()=>{
    const arch = 3.19, radius = 1.067
    const point = (a: number, r: number,z: number): Point => [r*Math.cos(a),arch+r*Math.sin(a),z]
    m.panel(0x272323,0,.031,.032,2.29,3.208)
    m.arc(dark,0,arch,.041,radius,radius)
    for (let i=0;i<9;i++) {
      const a=i*Math.PI/9+.004,b=(i+1)*Math.PI/9-.004
      const z=i===4?.302:.153
      m.face(i===4?trim:i%2?0xd3c9ba:0xe0d9cc,point(a,1.75,z),point(b,1.75,z),point(b,1.26,z),point(a,1.26,z),.83)
    }
    m.arc(ledge,0,arch,.19,1.364,1.364,.17)
    m.arc(trim,0,arch,.2,1.352,1.352,.035)
    m.arc(relief,0,arch,.205,1.28,1.28,.046)
    m.arc(0x8b8071,0,arch,.169,1.222,1.222,.142)
    m.arc(iron,0,arch,.135,1.126,1.126,.093)
    m.arc(bright,0,arch,.148,.989,.989,.014)
    m.arc(metal,0,arch,.136,.42,.42,.038)
    for (let i=1;i<24;i++) {
      const a = i*Math.PI/24
      m.bar(i%3?0x857153:0x9e8864,.4*Math.cos(a),arch+.4*Math.sin(a),1.04*Math.cos(a),arch+1.04*Math.sin(a),.133,.014)
      if(i%2===0) m.bar(metal,0,arch,.412*Math.cos(a),arch+.412*Math.sin(a),.13,.019)
    }
    m.drum(lamp,0,3.567,.081,.07,.189,.122,10)
    m.box(0xb3a590,0,4.492,.214,.391,.282,.227)
    m.box(trim,0,4.746,.246,.524,.104,.255)
    for(let i=-2;i<=2;i++) m.box(relief,i*.071,4.494,.333,.042,.244,.08)

    m.box(metal,0,3.095,.115,2.184,.103,.107)
    m.box(bright,0,3.132,.173,2.104,.014,.01)
    m.box(metal,0,.043,.09,1.218,3.058,.147)
    m.panel(glass,0,.354,.169,.901,2.419)
    m.box(0x594837,0,.972,.173,.966,.129,.043)
    for (const side of [-1,1]) {
      const l=side*1.177
      m.box(ledge,l,.032,.104,.238,3.161,.171)
      m.box(relief,side*1.292,.03,.133,.188,3.167,.142)
      m.box(trim,side*1.334,.04,.219,.041,3.14,.033)
      for (let i=0;i<5;i++) {
        const y=.309+i*.53
        m.panel(0x806f59,side*.798,y,.114,.31,.502)
        m.panel(metal,side*.798,y+.015,.125,.279,.472)
        m.panel(glass,side*.798,y+.041,.141,.244,.419)
      }
      m.box(metal,side*.995,.039,.109,.097,3.058,.083)
      m.box(0x85725b,side*.504,.204,.175,.026,2.68,.02)
      m.box(0x292523,side*.559,.206,.175,.039,2.68,.026)
      for (const y of [.327,1.119,2.804]) {
        m.box(bright,side*.23,y,.184,.483,.018,.017)
      }
      for(const y of [.904,1.187])m.box(bright,side*.514,y,.201,.05,.04,.075)
      m.drum(0xb39161,side*.514,.9,.244,.019,.33,.019,8)
    }
    m.box(0x302b28,0,.031,1.001,2.418,.015,1.576)
    for(let j=0;j<15;j++)m.box(0x645e55,0,.045,.309+j*.099,2.373,.009,.031)
    m.contact(0,.36,4.5,2.2)
  })
}

export function shield(m: Masonry, x: number) {
  m.frame(x,0,0,()=>{
    m.box(ledge,0,3.933,.174,1.19,1.359,.399)
    m.box(relief,0,5.118,.317,1.35,.173,.476)
    m.box(trim,0,5.266,.317,1.441,.084,.55)
    m.arc(0x988978,0,4.537,.388,.526,.569,0,true)
    m.arc(trim,0,4.537,.398,.512,.552,.046,true)
    m.arc(relief,0,4.543,.407,.433,.488,0,true)
    m.arc(ledge,0,4.543,.414,.362,.428,.023,true)
    for(const s of [-1,1]) {
      m.arc(0x988b79,s*.492,4.979,.389,.162,.159,0,true)
      m.arc(trim,s*.492,4.979,.402,.127,.124,.044,true)
      m.arc(relief,s*.492,4.979,.408,.055,.055,0,true)
      m.bar(relief,s*.512,4.931,s*.551,4.288,.408,.076)
      for(let j=0;j<5;j++) {
        const u=.22+j*.49
        const a=s*(.5*Math.cos(u)),b=4.531-.508*Math.sin(u)
        m.bar(trim,a,b,a+s*.111,b+.089,.43,.057)
      }
    }
    // Four distinct emblems, simplified reliefs of the seals on the corbels.
    if (x===-7.5) {
      m.face(trim,[-.15,4.586,.431],[.15,4.586,.431],[0,4.28,.431])
      for(const s of [-1,1])m.bar(trim,0,4.54,s*.32,4.725,.434,.076)
    } else if(x===-2.5) {
      m.bar(trim,-.266,4.414,.238,4.414,.433,.033)
      m.bar(trim,-.178,4.414,-.17,4.762,.435,.047)
      m.face(trim,[-.148,4.469,.434],[.181,4.469,.434],[-.148,4.744,.434])
    } else if(x===2.5) {
      m.arc(trim,0,4.5,.44,.117,.093)
      for (let i=0;i<7;i++) {
        const a=(i+1)*Math.PI/8
        m.bar(trim,.155*Math.cos(a),4.5+.13*Math.sin(a),.274*Math.cos(a),4.5+.275*Math.sin(a),.434,.019)
      }
      for(let i=0;i<3;i++)m.bar(trim,-.22+i*.044,4.459-i*.062,.22-i*.044,4.459-i*.062,.434,.023)
    } else {
      for (const s of [-1,1]) m.face(trim,[0,4.42,.434],[s*.235,4.49,.434],[s*.235,4.7,.434],[0,4.634,.434])
      rod(m,ledge,[0,4.364,.437],[0,4.66,.437],.013)
    }
  })
}

export function balconette(m: Masonry) {
  m.box(0x978b7c,0,5.189,.462,16.3,.109,.672)
  m.box(trim,0,5.322,.616,16.3,.103,.483)
  m.box(relief,0,5.711,.617,16.3,.082,.552)
  m.box(ledge,0,6.158,.648,16.3,.081,.546)
  m.box(trim,0,6.232,.648,16.3,.06,.569)
  for (let i=-2;i<=1;i++) {
    const x=2.5+5*i
    m.box(stone,x,5.398,.699,1.446,.793,.674)
    m.panel(ledge,x,5.543,1.043,.926,.492)
    m.panel(0xd9d1c0,x,5.602,1.061,.82,.382)
    m.box(trim,x,6.189,.671,1.547,.119,.793)
  }
  for(const x of [-5,0,5]) {
    for(let i=-5;i<=5;i++) {
      const a=x+i*.315
      m.drum(relief,a,5.758,.797,.096,.139,.071,6)
      m.drum(trim,a,5.897,.797,.089,.081,.05,6)
      m.drum(relief,a,5.978,.797,.05,.126,.082,6)
      m.drum(trim,a,6.104,.797,.091,.065,.091,6)
    }
    // Greek key trim along the stone apron.
    for(let i=-5;i<=5;i++) {
      const a=x+i*.317
      m.panel(0xa39685,a,5.472,.856,.317,.185)
      m.panel(trim,a-.126,5.472,.866,.038,.192)
      m.panel(trim,a,5.623,.866,.269,.042)
      m.panel(trim,a+.121,5.478,.866,.038,.163)
      m.panel(trim,a+.033,5.478,.866,.207,.038)
      m.panel(trim,a-.058,5.51,.866,.038,.058)
      m.panel(trim,a-.011,5.555,.866,.119,.033)
    }
  }
}
