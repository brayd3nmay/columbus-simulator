import { Masonry, dark, iron, ledge, stone, trim, type Paint } from '../oval/masonry'
import { arch, doors, finish, green, halfPi, lantern, limestone, pediment, plant, roofMetal, sash, steps, type Point } from './details'

const red:Paint = {color:0xa96851,finish:'brick'}
const pink:Paint = {color:0xbd8069,finish:'brick'}
const plaster:Paint = {color:0xd2c7aa,finish:'ashlar'}
const eaves=18.412

function octagon(m:Masonry,x:number) {
  const p=(i:number,r:number,z:number):Point=>[
    x+r*Math.cos((i+.5)*Math.PI/4),15.856+r*Math.sin((i+.5)*Math.PI/4),z,
  ]
  for(let i=0;i<8;i++) {
    m.face(i%2?ledge:limestone,p(i,.971,.221),p(i+1,.971,.221),p(i+1,.641,.221),p(i,.641,.221))
    m.face(green,p(i,.676,.228),p(i+1,.676,.228),p(i+1,.534,.228),p(i,.534,.228))
    m.face(dark,p(i,.535,.211),p(i+1,.535,.211),[x,15.856,.211])
  }
}

function arcade(m:Masonry) {
  // The recessed entrance climbs through the arch to the main floor.
  steps(m,0,.981,12.847,.799,5,.74)
  m.box(stone,0,.709,.572,7.685,6.972,1.139)
  m.panel(0x312d2b,0,.782,1.155,3.774,3.707)
  m.arc(0x312d2b,0,4.474,1.162,1.891,1.9)
  for(let i=0;i<7;i++) {
    m.box(0x72695e,0,.814+i*.184,1.234+(6-i)*.089,3.658,.183,.238)
    m.panel(0xb5a999,0,.958+i*.184,1.361+(6-i)*.089,3.659,.025)
  }
  doors(m,0,2.092,1.183,2.291,2.481)
  m.arc(0x322f2c,0,4.612,1.195,1.383,1.317)
  m.arc(0x474644,0,4.619,1.202,.982,.982,.116)
  m.bar(0xe5dabd,0,5.761,0,5.471,1.211,.045)
  m.drum({color:0xffe9bd,finish:'lamp'},0,5.225,1.225,.138,.236,.104,8)
  arch(m,0,4.477,1.243,1.927,.915)
  m.box(ledge,0,7.474,.826,7.973,.201,.919)
  m.box(trim,0,7.666,.764,8.127,.134,1.145)
  m.box(limestone,0,7.8,.527,7.586,.838,.829)
  m.box(ledge,0,8.621,.601,7.718,.107,.959)
  for(let i=-4;i<=4;i++) m.panel(0xad9c88,i*.406,8.012,.948,.164,.406)
  for(const s of [-1,1]) {
    for(let j=0;j<13;j++){
      const y=.848+j*.501
      const w=j<8?1.886:j===8?1.722:j===9?1.379:j===10?1.176:j===11?.942:1.484
      m.box(0xd7cbb7,s*(3.86-w*.5),y,1.127,w,.459,.184)
    }
    m.box(ledge,s*6.689,.016,1.657,.507,.911,1.463)
    m.box(trim,s*6.689,.914,1.657,.568,.111,1.534)
    lantern(m,s*2.889,4.073,1.233)
    m.uplight(s*3.421,1.148,1.246,1.919,6.57)
  }
  m.box(0xaf122f,2.967,2.467,1.233,.657,.387,.051)
}

function fret(m:Masonry,width:number) {
  m.box(limestone,0,17.577,.11,width,.685,.431)
  m.box(0xd2c4ae,0,18.216,.168,width+.41,.235,.582)
  const count=Math.floor(width/1.554)
  for(let i=0;i<count;i++) {
    const x=width*((i+.5)/count-.5)
    m.box(0xc4b7a3,x,17.926,.327,.271,.197,.149)
    m.box(limestone,x,18.449,.078,.31,.446,.285)
    m.roof(ledge,x,18.895,.078,.323,.173,.293,.075,.166)
    m.panel(0xb8a68f,x,17.666,.353,.103,.151)
    m.panel(0xb8a68f,x+.275,17.666,.353,.103,.151)
  }
}

function mallFront(m:Masonry) {
  m.box(limestone,0,.161,.051,66.832,.376,.268)
  m.box(ledge,0,2.729,.068,66.902,.452,.362)
  m.box(trim,0,3.134,.088,66.973,.157,.42)
  m.box(ledge,0,13.382,.067,66.902,.291,.366)
  m.box(trim,0,13.664,.107,67.017,.163,.398)
  m.box(0xd5c3ac,0,14.215,.061,7.833,3.239,.237)
  for(const x of [-2.762,0,2.762])octagon(m,x)
  for(let i=-6;i<=6;i++){
    const x=i*4.963
    if(i) {
      sash(m,x,.747,2.113,1.72,6,2,green)
      sash(m,x,4.013,1.995,2.988,3,4)
      sash(m,x,14.414,1.631,2.396,2,3)
      m.box(limestone,x,7.095,.077,2.387,.247,.301)
      if(Math.abs(i)%2===0)m.uplight(x+1.84,.31,.268,4.052,8.27)
    }
    sash(m,x,9.094,1.997,2.981,3,4)
    m.box(limestone,x,12.169,.077,2.419,.262,.301)
  }
  for(const s of [-1,1]) {
    m.box(0xddcdb2,s*1.231,8.836,.091,.274,3.571,.272)
    m.box(0xd1bda9,s*2.277,9.886,.067,.709,2.334,.268)
    m.panel(0xa39482,s*2.277,10.271,.205,.147,1.768)
    for (let j=0;j<7;j++)plant(m,s*(8.084+j*1.853),1.189,1.071,.863+.242*Math.sin(j))
  }
  fret(m,66.588)
  arcade(m)
}

function sides(m:Masonry,s:number) {
  // Each projecting side stair is capped by a shallow triangular pediment.
  m.frame(s*33.244,s===1?-22.964:-23.391,s*halfPi,()=>{
    m.box(red,0,-.58,.112,6.744,19.851,.324)
    m.box(limestone,0,17.759,.214,6.943,.462,.461)
    pediment(m,0,18.316,.628,6.773,1.582)
    sash(m,0,5.033,2.665,11.441,3,9,green,.303)
    doors(m,0,.223,.389,2.188,3.047,green)
    m.box(limestone,0,3.497,.451,3.731,.342,.829)
    m.box(ledge,0,3.819,.447,3.916,.168,.938)
    m.box(limestone,0,4.006,.421,3.421,.591,.644)
    m.box(trim,0,4.539,.446,3.714,.163,.863)
    for(const side of [-1,1]) {
      m.box(limestone,side*1.439,.008,.452,.51,3.438,.717)
      m.box(ledge,side*1.439,3.17,.483,.65,.173,.786)
      for(let i=0;i<18;i++) m.box(0x8d5541,side*2.83,.091+i*.828,.294,1.073,.128,.197)
      lantern(m,side*2.331,3.61,.351)
    }
    for(let j=-5;j<=5;j++)m.box(trim,j*.279,3.379,.873,.142,.12,.112)
  })
  m.frame(s*33.233,-9.571,s*halfPi,()=>{
    for(let i=-2;i<=2;i++) {
      const x=i*3.791
      sash(m,x,.635,1.743,1.68,4,2)
      for(const y of [4.017,9.117,14.371])sash(m,x,y,1.786,y<14?2.976:2.376)
    }
    for(const y of [2.967,13.528,17.716])m.box(limestone,0,y,.053,19.461,.261,.426)
  })
  if(s===-1) m.frame(-30.016,-28.494,-halfPi,()=>{
    doors(m,0,.198,.285,1.887,2.533,green)
    m.box(limestone,0,2.938,.279,2.437,.222,.669)
    lantern(m,-1.503,2.682,.117)
  })
  m.frame(s*30.016,-35.254,s*halfPi,()=>{
    for(let i=-2;i<=2;i++) {
      for (const y of [3.451,8.427,14.363])sash(m,i*3.56,y,1.742,y<13?3.178:2.533)
    }
    for(const y of [2.891,13.531,17.723])m.box(limestone,0,y,.084,18.688,.363,.497)
  })
}

function north(m:Masonry) {
  m.frame(0,-44.399,Math.PI,()=>{
    m.box(stone,0,-.429,.013,60.09,3.414,.275)
    m.box(limestone,0,13.096,.09,60.356,.674,.442)
    m.box(ledge,0,13.681,.117,60.513,.272,.483)
    for(let i=-5;i<=5;i++) {
      const x=i*3.258
      sash(m,x,.506,1.712,1.64,2,2,green,.162)
      sash(m,x,3.251,2.012,4.274,3,5)
      sash(m,x,8.592,2.012,4.27,3,5)
      m.box(0x506155,x,7.546,.056,2.119,1.016,.14)
      for(const dx of [-.635,0,.635])m.panel(0x415051,x+dx,7.644,.137,.49,.851)
    }
    for(let i=-8;i<=8;i++) {
      const x=i*2.198
      m.panel(limestone,x,14.135,.037,1.982,3.245)
      sash(m,x,14.386,1.463,2.767,2,3,green,.051)
    }
    for (const s of [-1,1]) {
      for(const x of [24.484,27.573]) {
        sash(m,s*x,.749,1.318,1.391,2,2,green,.177)
        sash(m,s*x,3.918,1.687,3.311)
        sash(m,s*x,8.912,1.687,3.311)
        sash(m,s*x,14.483,1.639,2.559)
      }
      m.frame(s===1?20.575:-20.032,0,0,()=>{
        sash(m,0,8.716,1.857,3.657)
        sash(m,0,14.398,1.65,2.762)
        doors(m,0,.172,.277,2.016,2.613,green)
        m.box(limestone,0,3.013,.185,2.982,.35,.675)
        for(const d of [-1,1])m.box(limestone,d*1.206,.044,.174,.38,3.114,.427)
        m.box(limestone,0,4.939,.167,3.233,1.582,.369)
        sash(m,0,5.269,2.164,.864,3,1,green,.38)
        lantern(m,-1.946,2.806,.173)
      })
    }
    fret(m,59.948)
  })
}

// Hipped copper roof around the open rectangular court. The change in width
// at the junction of the 1906 block and its northern addition remains visible.
function roof(m:Masonry) {
  const outer=[[-33.281,0],[33.281,0],[33.281,-25.976],[30.01,-25.976],[30.01,-44.394],[-30.01,-44.394],[-30.01,-25.976],[-33.281,-25.976]]
  const ridge=[[-23.77,-10.297],[23.77,-10.297],[23.77,-26.322],[21.182,-26.322],[21.182,-36.093],[-21.182,-36.093],[-21.182,-26.322],[-23.77,-26.322]]
  const inner=[[-17.102,-20.713],[16.158,-20.713],[16.158,-26.331],[16.158,-26.331],[16.158,-31.832],[-17.102,-31.832],[-17.102,-26.331],[-17.102,-26.331]]
  const top=23.514
  const p=(a:number[],y:number):Point=>[a[0],y,a[1]]
  for(let i=0;i<8;i++){
    const j=(i+1)%8
    m.face(roofMetal,p(outer[i],eaves),p(outer[j],eaves),p(ridge[j],top),p(ridge[i],top))
    m.face(0x798383,p(ridge[i],top),p(ridge[j],top),p(inner[j],eaves),i===2||i===6?undefined:p(inner[i],eaves))
  }
  for(let i=-23;i<=23;i++) {
    m.face(0x65787d,[i,eaves+.083,0],[i+.049,eaves+.083,0],[i+.049,top+.073,-10.267],[i,top+.073,-10.267])
    if(Math.abs(i)<=21)m.face(0x687c80,[i,top+.081,-36.151],[i+.041,top+.081,-36.151],[i+.041,eaves+.103,-44.401],[i,eaves+.103,-44.401])
  }
  for(const s of [-1,1])for(let j=0;j<16;j++) {
    m.frame(0,-10.5-j,halfPi*s,()=>{
      m.face(0x65787d,[-.031,eaves+.092,33.24],[.031,eaves+.092,33.24],[.031,top+.065,23.77],[-.031,top+.065,23.77])
    })
  }
  m.box(0xa6b1aa,0,top-.017,-10.297,47.631,.172,.271)
  m.box(0xa6b1aa,0,top-.017,-36.094,42.524,.169,.271)
}

/** https://www.herr2ck.com/2024/12/chemistry-building-3.html */
export function derby() {
  const m=new Masonry()
  m.box(pink,0,-.531,-10.356,66.462,eaves+.535,20.712)
  m.box(red,0,-.531,-38.111,60.024,eaves+.535,12.562)
  for (const s of [-1,1]) {
    const w=s===1?16.158:17.102
    m.box(red,s*(33.23+w)/2,-.531,-23.332,33.23-w,eaves+.535,5.254)
    m.box(red,s*(30.009+w)/2,-.531,-28.895,30.009-w,eaves+.535,5.879)
    sides(m,s)
    m.frame(-.469,s===1?-31.832:-20.713,s===1?0:Math.PI,()=>{
      m.box(plaster,0,0,.009,33.251,eaves,.064)
      for(let i=-4;i<=4;i++)for(const y of [3.344,8.764,13.972])sash(m,3.535*i,y,1.468,3.106,2,3,green,.063)
    })
  }
  mallFront(m)
  north(m)
  roof(m)
  return finish(m,'Derby Hall','154 North Oval Mall',-33.4,-1729.7,.15,-8.96,3.137,.231,[[2.967,2.662,1.268,.634,.361]])
}
