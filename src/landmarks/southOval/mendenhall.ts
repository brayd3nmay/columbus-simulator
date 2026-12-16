import { Masonry, lamp, ledge, stone, trim } from '../oval/masonry'
import { buff, building, cream, dim, entry, fans, handrail, sash, sign, stairs, tar, tile } from './details'

const ash=0xd4c5aa
const sashFrame=0xdad6c9
const eave=18.57
const deck=23.26

function triplet(m:Masonry,x:number,n:number,door=false){
  const width=n*1.48+.19
  m.panel(ledge,x,8.18,.017,width,9.29)
  m.panel(cream,x,8.23,.037,width-.16,9.19)
  m.box(ash,x,8.23,.098,width+.25,.25,.37)
  m.box(cream,x,17.24,.083,width+.35,.24,.24)
  for(let j=0;j<n;j++){
    const u=x+(j+.5-n/2)*1.48
    if(!door){
      sash(m,u,.03,0,1.04,1.38,1,.69,sashFrame)
      sash(m,u,2.94,0,1.19,3.59,1,.68,sashFrame)
    }
    sash(m,u,8.73,.045,1.19,3.37,1,.68,sashFrame,m.windowLight(),false)
    sash(m,u,14.03,.045,1.19,2.98,1,.66,sashFrame,m.windowLight(),false)
    m.panel(ledge,u,12.33,.14,1.17,1.38)
    m.panel(0xdfd1ba,u,12.43,.165,1.02,1.18)
    m.face(ledge,[u,12.66,.18],[u+.37,13.02,.18],[u,13.38,.18],[u-.37,13.02,.18])
    m.panel(trim,u,12.93,.197,.18,.18)
  }
  if(!door)m.box(cream,x,6.65,.066,width+.19,.26,.198)
  for(let j=0;j<=n;j++){
    const u=x+(j-n/2)*1.48
    m.box(ash,u,8.4,.128,.176,8.76,.201)
    m.panel(trim,u,17,.24,.32,.25)
    m.panel(trim,u,8.46,.253,.35,.21)
  }
  for(const y of [12.19,13.84])m.box(0xe3d8c4,x,y,.126,width,.105,.19)
}

function course(m:Masonry,w:number){
  m.box(ledge,0,1.99,.083,w+.27,.11,.21)
  m.box(cream,0,2.1,.134,w+.32,.23,.25)
  m.box(cream,0,6.94,.097,w+.29,1.11,.21)
  for(const y of [6.97,7.92,17.38])m.box(trim,0,y,.16,w+.52,.19,.26)
  m.box(ledge,0,17.62,.193,w+.51,.29,.38)
  m.box(cream,0,17.91,.275,w+.81,.46,.48)
  m.box(trim,0,18.37,.33,w+1.11,.19,.6)
  m.box(0x918778,0,18.56,.33,w+1.15,.12,.63)
  for(const s of [-1,1]){
    m.box(buff,s*(w/2-.6),8.11,.071,.78,9.29,.17)
    m.box(cream,s*(w/2-.6),17.05,.082,.91,.34,.21)
  }
}

function portico(m:Masonry){
  const center=-.31
  m.frame(center,19.38,0,()=>{
    stairs(m,0,0,8.14,3.75,3.25,1.89,.12,10)
    m.box(cream,0,6.98,1.86,8.58,1,4.05)
    m.box(0x857864,0,7.9,1.86,8.76,.22,4.26)
    m.box(0x544f49,0,8.1,1.86,8.79,.096,4.36)
    for(const s of [-1,1]){
      const x=s*3.75
      m.box(cream,x,1.81,3.26,.77,5.23,.81)
      m.box(ash,x,1.8,3.24,.94,.79,1.08)
      m.box(trim,x,6.66,3.24,.99,.37,1.1)
      const l=x-.36,r=x+.36,b=3.68,f=6.93
      m.face(cream,[l,.05,b],[l,.05,f],[l,1.02,f],[l,2.51,b])
      m.face(cream,[r,.05,f],[r,.05,b],[r,2.51,b],[r,1.02,f])
      m.face(ledge,[l-.027,1.02,f],[r+.027,1.02,f],[r+.027,2.51,b],[l-.027,2.51,b])
      m.box(cream,x,0,6.94,.74,1.02,.44)
      m.box(ledge,x,1.02,6.94,.83,.16,.48)
      handrail(m,s*2.26,3.62,3.34,1.93,.17,4)
      const a=s*1.38
      m.drum(ledge,a,1.87,3.2,.364,.29,.364,12)
      m.drum(trim,a,2.16,3.2,.341,.18,.271,12)
      m.drum(0xead9bb,a,2.34,3.2,.266,4.21,.226,14)
      m.drum(trim,a,6.55,3.2,.234,.27,.366,12)
      m.box(cream,a,6.82,3.2,.72,.18,.72)
      m.uplight(a,2,3.57,1.87,4.96)
      sash(m,s*2.16,3.49,.14,.93,1.45,1,0,sashFrame)
    }
    m.box(cream,0,2,.11,2.72,3.81,.3)
    entry(m,0,1.92,.27,2.03,3,0xc9c3b5)
    m.panel(dim,0,5,.305,2.12,.51)
    m.box(trim,0,5.79,.25,3.08,.21,.45)
    m.drum(lamp,0,6.44,1.46,.217,.27,.23,10)
    m.box(cream,0,6.71,1.46,.47,.27,.47)
  })
}

function dormer(m:Masonry,x:number){
  const z=-1.13
  m.box(0xd3cbbf,x,18.93,z-1.62,1.82,1.58,3.25)
  m.panel(dim,x,19.07,z+.026,1.28,1.44)
  m.arc(dim,x,20.51,z+.026,.64,.73)
  m.arc(trim,x,20.49,z+.06,.93,1.06,.27)
  m.arc(ledge,x,20.47,z+.073,1,1.16,.09)
  m.box(trim,x,20.42,z+.049,1.46,.067,.071)
  m.box(trim,x,19.1,z+.051,.064,2.14,.079)
  m.box(trim,x,18.89,z+.08,1.92,.18,.24)
  m.box(trim,x,21.39,z,.38,.32,.33)
  for(let i=0;i<10;i++){
    const a=i*.1*Math.PI,b=a+.1*Math.PI
    const p=(theta:number,v:number):[number,number,number]=>[x+.91*Math.cos(theta),20.49+1.03*Math.sin(theta),v]
    m.face(0xc7c0b4,p(b,z),p(a,z),p(a,z-3.03),p(b,z-3.03))
  }
}

function roof(m:Masonry){
  // Hipped perimeter around the flat service court. The facing three bays
  // have a shallow balustrade and the side wings project towards the Oval.
  m.roof(tile,0,eave,-2.31,55.64,deck-eave,44.2,44.61,33.2)
  m.box(tar,0,deck-.058,-2.31,44.75,.09,33.34)
  for(const [x,w,z] of [[-21.08,13,24.08],[21.29,12.57,23.16]]){
    m.roof(tile,x,eave,z-15.26,w+.53,deck-eave,31.12,w-10.47,20.6)
    m.frame(x,z,0,()=>course(m,w))
  }
  m.frame(.15,19.38,0,()=>{
    m.box(cream,0,18.57,.05,23.65,.23,.39)
    m.box(trim,0,19.59,.06,23.71,.18,.46)
    for(let i=-3;i<=3;i++)m.box(cream,i*3.91,18.75,.04,1.16,.84,.42)
    for(let i=-3;i<3;i++)for(let j=0;j<9;j++){
      const x=i*3.91+.79+j*.295
      m.box(0xdad5c9,x,18.77,.061,.139,.83,.179)
      m.panel(trim,x,18.98,.168,.204,.26)
    }
  })
  for(const x of [-7,0,7])m.frame(x,19.52,0,()=>dormer(m,0))
  for(const s of [-1,1])m.frame(s*27.55,0,s*Math.PI/2,()=>{
    for(const z of [.25,7.5,14.75])dormer(m,-s*z)
  })
  m.frame(.32,-24.06,Math.PI,()=>{
    for(const x of [-13.34,-4.45,4.45,13.34])dormer(m,x)
    for(const x of [-17.79,0,17.79]){
      m.box(buff,x,18.39,-2.34,1.92,4.95,2.99)
      m.box(cream,x,23.28,-2.34,2.06,.25,3.09)
      m.box(0x494640,x,23.53,-2.34,1.59,.044,2.45)
    }
  })
  for(const s of [-1,1]){
    m.box(0x575857,s*6.89,deck,-3,.26,1.05,15.44)
    m.box(0x52545a,0,deck,-3+s*7.58,13.72,1.05,.26)
    fans(m,s*4.07,deck,-2.34,3)
    fans(m,s*4.07,deck,1.36,3)
    fans(m,s*4.07,deck,-6.19,3)
    m.box(0xb5b6b1,s*1.42,deck,-3.24,2.06,.77,10.19)
  }
}

export function mendenhall(){
  const m=new Masonry()
  for(const [l,r,b,f] of [[-14.59,15.03,-24.06,19.38],[-27.55,-14.59,-5.14,24.08],[-26.73,-14.59,-24.06,-5.14],[15.03,27.55,-24.06,23.16]]){
    m.box(stone,(l+r)/2,-1.6,(b+f)/2,r-l,3.81,f-b)
    m.box(buff,(l+r)/2,2.21,(b+f)/2,r-l,16.37,f-b)
  }
  m.frame(.22,19.38,0,()=>{
    course(m,29.62)
    for(const x of [-10.93,-5.59,5.59,10.93])triplet(m,x,3)
    triplet(m,-.53,3,true)
  })
  for(const [x,z,w,s] of [[-21.07,24.08,12.96,-1],[21.29,23.16,12.52,1]]){
    m.frame(x,z,0,()=>triplet(m,0,4))
    m.frame(x-s*w/2,(19.38+z)/2,-s*Math.PI/2,()=>{
      course(m,z-19.38)
      entry(m,0,.03,.12,1.4,2.77,0xbebeb3)
      m.box(cream,0,2.93,.22,2.08,.28,.58)
      for(const y of [8.7,14])sash(m,0,y,.03,1.43,3.06,1,.69,sashFrame)
    })
    const edge=s<0?-26.73:27.55
    const depth=s<0?18.92:47.22
    if(s<0)m.frame(-27.55,9.47,-Math.PI/2,()=>{
      course(m,29.22)
      for(const k of [-9,0,9])triplet(m,k,3)
    })
    m.frame(edge,-24.06+depth/2,s*Math.PI/2,()=>{
      course(m,depth)
      if(s>0){
        for(const k of [-18.71,-9.31,0,9.31,18.71])triplet(m,k,3,k>9&&k<10)
        entry(m,9.41,-.08,.04,1.86,3)
        m.box(cream,9.41,2.98,.33,2.53,.31,.77)
      }else{
        triplet(m,4.42,3)
        triplet(m,-4.38,3,true)
        entry(m,-1.91,-.43,.11,2,3.16)
        m.panel(0x878c8a,-5.02,-.45,.045,3.64,4.5)
        for(let j=0;j<13;j++)m.panel(0xacb0aa,-5.02,-.24+j*.32,.074,3.55,.048)
      }
    })
  }
  m.frame(.41,-24.06,Math.PI,()=>{
    // The slope down to Hagerty Drive exposes this low foundation.
    m.box(stone,0,-2.36,.656,53.99,2.04,1.34)
    m.box(ledge,0,-.32,1.19,54.05,.118,.27)
    m.box(0x5e4f3e,0,-.286,.622,53.89,.062,.862)
    for(let i=-22;i<=22;i++){
      const h=.3+.1*Math.cos(i*3.7),x=i*1.18
      m.drum(i%3?0x618048:0x738d49,x,-.266,.648,.537,h,.397,6)
      m.drum(i%3?0x89a653:0x758e48,x,h-.266,.648,.397,.125,.21,6)
    }
    course(m,54.28)
    for(let i=-2;i<=2;i++)triplet(m,i*10.53,i===0?4:3)
  })
  portico(m)
  roof(m)
  const g=building(m,'Mendenhall Laboratory',75.329,-1490.634,.29006)
  sign(g,3.44,.51,26.567,.53,.39,['MENDENHALL','LABORATORY'])
  return g
}
