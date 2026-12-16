import { Masonry, iron, lamp, ledge, trim } from '../oval/masonry'
import { prism, type Site } from '../wexner/structure'
import { building, cream, dim, entry, facade, fans, handrail, lit, pale, sash, sign, stairs, tar, zinc } from './details'

const bronze=0x514d4a
const metal=0x53696f
const roof=0x657d80
const north:Site[]=[
  [-28.47,.08],[-14.81,.08],[-14.81,-3.59],[15.11,-3.59],[15.11,.04],[28.46,.04],
  [28.46,-12.45],[27.49,-35.21],[16.79,-40.6],[13.01,-20.31],[-14.62,-20.31],
  [-27.83,-23.14],[-27.83,-12.45],[-28.47,-12.45],
]
const court:Site[]=[north[10],north[9],north[8],[-3,-49.9]]
const east:Site[]=[north[11],court[0],court[3],[-13.21,-56.88]]
const south:Site[]=[east[3],court[3],court[2],north[7],[35.52,-54.07],[5.45,-67.08],[-6.46,-72.45]]

function cornice(m:Masonry,w:number){
  // The cut-stone ground storey, dentils and projecting belt all return
  // around the corners of the two pavilions.
  for(let i=1;i<=8;i++)m.panel(0x998d7c,0,i*.478,.019,w,.025)
  m.box(0x877d71,0,3.97,.069,w+.28,.31,.191)
  m.box(cream,0,4.28,.155,w+.49,.27,.245)
  m.box(cream,0,13.18,.084,w+.24,.84,.26)
  m.box(trim,0,13.14,.121,w+.35,.17,.27)
  m.box(ledge,0,14.02,.147,w+.43,.37,.22)
  const count=Math.round(w/.249)
  for(let i=0;i<count;i++)m.panel(trim,((i+.5)/count-.5)*w,14.07,.272,.133,.21)
  m.box(bronze,0,14.36,.195,w+.64,.25,.35)
  m.box(0x535553,0,17.01,.112,w+.34,.24,.21)
  m.box(0x6f7e7c,0,17.24,.184,w+.5,.14,.22)
}

function portico(m:Masonry){
  stairs(m,0,0,12.52,3.58,1.43,.59,-.07,4)
  for(const s of [-1,1]){
    for(const offset of [1.44,5.97])handrail(m,s*offset,3.35,1.64,.62,.045,5,0x979a99)
    m.box(0x7d776f,s*7.34,-.53,1.22,2.31,1.14,2.38)
    m.box(ledge,s*7.34,.61,1.23,2.33,.17,2.43)
    m.box(0x817b73,s*6.51,.15,3.03,.53,.5,1.24)
    m.box(ledge,s*6.51,.65,3.03,.55,.14,1.29)
  }
  for(const x of [-3.27,0,3.27]){
    entry(m,x,.59,.06,1.59,2.91,0x33383a)
    m.box(cream,x,3.58,.124,2.46,.28,.34)
    for(const s of [-1,1]){
      const u=x+s*1.029
      m.box(0xd5c5af,u,.59,.128,.214,3.03,.251)
      m.box(cream,u,3.34,.222,.31,.57,.29)
      m.box(trim,u,3.59,.263,.359,.12,.28)
      m.uplight(u,.65,.32,1.51,3.27)
    }
  }
  m.box(cream,0,3.96,.32,9.22,.21,.68)
  m.box(0x746e68,0,4.17,.344,9.31,.115,.73)
}

function colonnade(m:Masonry,w:number,n:number,front=false,doorBay=-1){
  cornice(m,w)
  const pitch=front?3.27:Math.min(3.34,(w-1.96)/n)
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*pitch
    if(i===doorBay){
      entry(m,x,.062,.14,1.83,3.25,0x353c43)
      for(const s of [-1,1])m.box(cream,x+s*1.15,.06,.106,.24,3.56,.34)
      m.box(trim,x,3.53,.212,2.68,.29,.56)
      m.uplight(x,.26,.273,1.96,3.23)
    }else if(!front||Math.abs(x)>4.84)sash(m,x,.94,.024,1.39,2.41,2,.75,iron)
    for(const y of [5.21,9.79])sash(m,x,y,0,2.02,2.98,2,.79,iron)
    sash(m,x,14.74,.021,1.34,1.78,2,0,iron,m.windowLight(),false)
    if(i===n-1)continue
    const u=x+pitch/2
    m.box(pale,u,4.74,.088,.84,8.09,.26)
    m.box(0xc9bda8,u,4.54,.158,1.09,.17,.36)
    m.box(trim,u,4.71,.125,.95,.108,.29)
    m.box(cream,u,12.77,.15,1,.38,.31)
    m.panel(ledge,u,12.88,.318,.68,.094)
    m.box(trim,u,13.07,.138,1.1,.13,.38)
    for(const s of [-1,1]){
      m.arc(ledge,u+s*.4,12.94,.323,.141,.137,0,true)
      m.arc(trim,u+s*.4,12.94,.336,.141,.137,.046,true)
    }
  }
  if(front)portico(m)
}

function upperRoof(m:Masonry){
  // The two fronts follow different street grids. Stand the seams off the
  // folded copper by a few centimetres to read against both sun and shade.
  const high=19.56
  const inset:Site[]=[
    [-23,-5.37],[-20.22,-5.37],[-20.22,-9.04],[20.52,-9.04],[20.52,-5.45],
    [22.94,-5.45],[22.94,-12.45],[22.03,-31.67],[16.79,-34.55],
    [13.01,-20.31],[-14.62,-20.31],[-22.42,-22.01],[-22.42,-12.45],[-23,-12.45],
  ]
  prism(m,inset,metal,tar,17.25,high-17.25)
  for(const i of [0,1,2,3,4,5,6,11,12,13]){
    const j=(i+1)%north.length
    const a=north[i],b=north[j],u=inset[i],v=inset[j]
    const p=(q:Site,h:number):[number,number,number]=>[q[0],h,q[1]]
    const y=17.37
    m.face(roof,p(a,y),p(b,y),p(v,high),p(u,high))
    facade(m,u,v,width=>m.box(0x3c484a,0,high-.03,0,width+.1,.17,.16))
    const dx=b[0]-a[0],dz=b[1]-a[1]
    const w=Math.hypot(dx,dz)
    const project=(q:Site)=>((q[0]-a[0])*dx+(q[1]-a[1])*dz)/w
    const l=project(u),r=project(v)
    if(r-l<.5)continue
    const sample=(a:Site,b:Site,t:number,y:number):[number,number,number]=>[
      a[0]+t*(b[0]-a[0]),y+.032,a[1]+t*(b[1]-a[1]),
    ]
    for(let x=Math.max(.25,l+.22);x<Math.min(r,w)-.2;x+=.51){
      m.face(0x879c9d,sample(a,b,x/w,y),sample(a,b,(x+.052)/w,y),
        sample(u,v,(x+.052-l)/(r-l),high),sample(u,v,(x-l)/(r-l),high))
    }
  }
  m.box(0x919592,0,high,-15.6,36,.087,1.19)
  m.box(0x87928e,15,high,-24.32,1.24,.11,9.48)
  m.box(0xc9c9c5,13.6,high,-12.6,1.09,.31,1.07)
  fans(m,17.35,high,-28.9,2)
}

function plainWindows(m:Masonry,w:number,n:number,floors=4,skip=-1){
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*(w-1.2)/n
    for(let j=0;j<floors;j++){
      if(j===0&&skip===i){
        entry(m,x,.16,0,1.81,2.99,zinc)
        m.box(0xb8b4a7,x,3.35,.44,2.5,.13,.94)
      }else sash(m,x,.96+4.12*j,0,1.58,2.22,2,0,iron)
    }
  }
}

function auditorium(m:Masonry){
  const outline:Site[]=[[28.46,-12.45],[44.1,-12.45],[49.09,-33.82],[44.09,-35.33],[38.31,-35.8],[30.59,-34.87],[30.7,-33.36],[27.57,-32.99]]
  prism(m,outline,pale,tar,-1.26,9.83)
  for(let i=0;i<7;i++)facade(m,outline[i],outline[i+1],w=>{
    m.box(cream,0,8.51,.023,w+.17,.17,.26)
    m.box(ledge,0,8.21,.019,w+.08,.32,.11)
    m.box(cream,0,-1,.018,w+.06,1.7,.09)
    if(i===0){
      entry(m,0,.16,.06,2.47,2.91,zinc)
      m.box(zinc,0,3.34,.44,4.54,.19,1.14)
      for(const s of [-1,1])sash(m,4.35*s,1.06,.04,2.76,5.61,3,.51,iron)
    }else if(i===1){
      for(let j=-2;j<=2;j++)m.box(pale,j*4.27,.72,.14,.68,7.48,.37)
      for(let j=0;j<6;j++)sash(m,(j-2.5)*3.53,5.03,.03,1.73,1.46)
    }else if(i>1&&i<5)plainWindows(m,w,2,2)
  })
  m.box(0x949b98,34.27,8.57,-20.51,1.23,.21,11.97)
}

function rearFacade(m:Masonry,w:number,edge:number){
  const college=edge===6
  const n=college?4:edge===4?5:edge===5?2:3
  const span=(w-.56)/n
  m.box(cream,0,-1.25,.075,w,6.89,.255)
  m.box(ledge,0,5.64,.12,w+.13,.16,.27)
  for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*span
    const bay=college?2.32:span*.74
    for(const y of [6.04,10.03,14.02]){
      m.panel(0xc2c5c0,x,y,.026,bay,2.82)
      const wing=college?bay*.43:bay*.4
      for(const s of [-1,1]){
        const u=x+s*(bay-wing-.13)/2
        sash(m,u,y+.135,.045,wing-.086,2.54,college?1:2,.82,0xd3d6d0,m.windowLight(),false)
      }
      m.box(0xbcbeb8,x,y-.106,.116,bay+.18,.109,.225)
    }
    if(college){
      m.box(cream,x-span/2,.06,.252,.64,4.73,.37)
      m.box(ledge,x-span/2,.06,.272,.79,.39,.44)
      m.box(cream,x-span/2,4.54,.28,.74,.23,.45)
      if(i===2){
        entry(m,x,.11,.26,2.64,3.32,zinc)
        m.panel(dim,x,3.54,.346,2.81,.65)
      }else sash(m,x,.62,.234,span-.99,3.67,2,.8,zinc)
    }else if((edge===3&&i===1)||(edge===4&&i===0)){
      entry(m,x,.08,.27,2.45,3.45,zinc)
      m.box(zinc,x,3.77,.62,3.08,.151,1.27)
      m.box(lamp,x,3.659,.91,1.81,.06,.14)
    }else{
      sash(m,x,-.15,.245,bay,1.35,4,0,zinc)
      sash(m,x,2.02,.245,bay,2.94,4,.8,zinc)
    }
  }
  if(college){
    m.box(cream,0,4.74,.3,w,.87,.49)
    m.box(trim,0,5.47,.31,w+.12,.21,.52)
  }
}

function addition(m:Masonry){
  prism(m,east,pale,0xc5c7c2,-1.21,18.42)
  facade(m,east[3],east[0],w=>{
    plainWindows(m,w,9)
    m.box(cream,0,16.98,.028,w+.13,.41,.19)
    m.box(cream,0,-1.25,.024,w,1.91,.078)
  })
  facade(m,court[0],court[3],w=>plainWindows(m,w,8))
  prism(m,south,pale,tar,-1.19,18.97)
  for(let i=1;i<south.length;i++){
    const a=south[i],b=south[(i+1)%south.length]
    facade(m,a,b,w=>{
      m.box(0xcfd1cc,0,17.66,0,w+.18,.28,.24)
      if(i>=3){
        rearFacade(m,w,i)
        return
      }
      m.panel(0x96a8ad,0,-1,.01,w,18.66)
      m.box(0x71838a,0,16.92,.026,w,.75,.101)
      for(let j=0;j<4;j++)m.box(0xa3afad,0,4.08*(j+1)-.31,.068,w,.31,.111)
      const n=Math.round(w/3.4)
      for(let j=0;j<n;j++){
        const x=(j+.5-n/2)*w/n
        m.panel(0x6b7982,x-w/(2*n),0,.016,.024,16.91)
        for(let f=0;f<4;f++){
          if(f===0&&i===1){
            m.panel(j%2===0?dim:lit,x,.02,.077,w/n-.086,3.67,.25)
            m.box(0x596168,x,.03,.119,.068,3.66,.085)
            m.box(0x596168,x+w/(2*n),.03,.119,.083,3.66,.085)
          }else sash(m,x,.99+4.08*f,.025,w/n*.63,2.3,2,.8,iron,m.windowLight(),false)
        }
      }
    })
  }
  facade(m,south[4],south[6],w=>{
    m.box(0x879899,0,17.78,-10.41,w-3,2.23,12.57)
    m.box(0x5c6163,0,20.01,-10.41,w-2.8,.12,12.72)
    m.box(0xa8b1b5,-w*.296,20.13,-10.22,8.2,2.06,10.17)
    m.box(0x464a50,-w*.296,22.19,-10.22,8.1,.08,10.11)
    fans(m,-w*.296,22.27,-9,3)
    fans(m,-w*.296,22.27,-11.66,3)
    for(const x of [3.21,6.49])m.box(0xbbc5c9,x,20.13,-10.36,2.81,.39,5.65)
  })
}

// The interior court is open to the sky. Small groups of modular seats are
// arranged around the planted edge and the glazed side of the café.
function courtyard(m:Masonry){
  prism(m,court,ledge,0xc6c2b4,-.6,.702)
  facade(m,court[1],court[0],w=>plainWindows(m,w,7,4,3))
  facade(m,court[2],court[1],w=>plainWindows(m,w,5,4,2))
  for(const [x,z,c] of [[-4,-26,0x353637],[-5,-32,0xc9493c],[.32,-36.5,0xe1ce7f],[2,-28,0xd23836],[6,-32,0xeeeeeb],[9,-38,0xd94a42]]){
    for(let j=0;j<4;j++)m.frame(x,z,j*Math.PI/2,()=>{
      m.box(c,0,.1,1.19,1.64,.42,.73)
      m.box(c,0,.52,1.48,1.55,.32,.15)
    })
  }
  for(const [x,z] of [[-9.8,-24.91],[9.12,-24.37],[10.57,-34.86],[-6.97,-34.8],[-1.71,-43.32]]){
    m.box(0x73695a,x,.102,z,1.53,.42,1.53)
    m.drum(0x766148,x,.51,z,.108,2.65,.068,6)
    for(let j=0;j<3;j++){
      const a=x+.61*Math.sin(2.09*j),b=z+.61*Math.cos(2.09*j)
      m.drum(0x628443,a,2.17,b,.25,1.23,1.03,6)
      m.drum(0x819d55,a,3.4,b,1.03,1.52,.12,6)
    }
  }
}

export function hagerty(){
  const m=new Masonry()
  prism(m,north,cream,null,-1.35,5.63)
  prism(m,north,pale,tar,4.28,13.09)
  for(const i of [0,1,2,3,4,5,6,11,12,13])facade(m,north[i],north[(i+1)%north.length],w=>{
    if(i===0||i===4)colonnade(m,w,3)
    else if(i===2)colonnade(m,w,9,true)
    else if(i===5||i===13)colonnade(m,w,3,false,i===5?2:1)
    else if(i===11)colonnade(m,w,3)
    else if(i===6)colonnade(m,w,6)
    else cornice(m,w)
  })
  upperRoof(m)
  auditorium(m)
  addition(m)
  courtyard(m)
  const g=building(m,'Hagerty Hall',135.312,-1542.915,.557)
  sign(g,-4.84,1.68,-3.509,.76,.43,['HAGERTY','HALL'])
  const [x,z]=south[6], [u,v]=south[0]
  const yaw=Math.atan2(z-v,u-x)
  const name=sign(g,(u+x)/2+.57*Math.sin(yaw),4.87,(v+z)/2+.57*Math.cos(yaw),7.46,.55,['H A G E R T Y   H A L L'],'engraved')
  name.rotation.y=yaw
  return g
}
