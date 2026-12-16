import { at, bronze, charcoal, concrete, linen, rect, sides, silver, steel, type Frame, type Plan, type Site } from './shell'
import { dark, fence, gravel, grille, light, masonry, mesh, mural, rib, roof, solid, stone, stripes, wood } from './atlas'

/** Course of a temporary perimeter in the same local frame as the building. */
function hoarding(s:Site,f:Frame,w:number,sign='',orange=false) {
  const n=Math.max(1,Math.round(w/2.9)),dx=w/n
  for(let j=0;j<n;j++){
    const x=(j+.5-n/2)*dx
    const y=s.grade(f,x)
    s.main.strip(f,x,y-.18,0,dx,2.29,orange?mesh:fence)
    s.near.box(f,x-dx/2,y+.99,0,.076,2.3,.079,silver)
    s.near.box(f,x,y+2.08,0,dx,.05,.08,silver)
    s.near.box(f,x,y+.087,0,dx,.22,.25,concrete)
    if(j%5===0)s.near.strip(f,x,y+.21,.045,.8,.13,stripes)
  }
  if(sign){
    const y=s.grade(f)
    s.main.box(f,0,y+1.29,.065,5.48,1.28,.093,steel)
    s.main.strip(f,0,y+.96,.124,5.37,.65,s.atlas.sign(sign))
  }
}

// The hotel, garage and apartment plans at Pearl are proposed buildings.
// Retain the views over the cleared parcel north of the pedestrian square.
export function pearl(s:Site) {
  const {f,main:m,near:b}=s
  const lot:Plan=[[-40,37],[39,49],[42,44],[42,-43],[-40,-36]]
  const vertex=(x:number,z:number)=>f(x,s.grade(f,x,z)+.058,z)
  for(let j=0;j<lot.length;j++){
    const [x,z]=lot[j],[a,c]=lot[(j+1)%lot.length]
    const face=at(f,(a+x)/2,(z+c)/2,Math.atan2(z-c,a-x)*180/Math.PI)
    hoarding(s,face,Math.hypot(x-a,z-c),j===4?'UNIVERSITY SQUARE':'')
  }
  // Follow the real slope with a fine ground grid, without a solid collision roof.
  for(let i=0;i<32;i++)for(let j=0;j<30;j++){
    const ground=(u:number,t:number)=>{
      const x=-39.9+u*81.8/32
      const north=-36-.085*(x+40),south=36.5+.146*(x+40)
      return vertex(x,south+t*(north-south)/30)
    }
    m.quad(ground(i,j),ground(i+1,j),ground(i+1,j+1),ground(i,j+1),0xdbcfc2,gravel)
  }
  for(const [x,z,w,d] of [[31,-18,5,11],[31,-5,5,10],[-27,-28,12,3]]){
    const y=s.grade(f,x,z)
    m.box(f,x,y+1.32,z,w,2.64,d,steel)
    for(const a of sides){
      const side=at(f,x+a*w/2,z,90*a)
      b.strip(side,0,y+.12,.02,d,2.4,rib,0x8a8e91)
    }
  }
  for(let j=0;j<7;j++){
    const y=s.grade(f,31,8+3*j)
    m.box(f,31,y+.55,8+j*3,5.3,1.23,2.51,concrete)
    b.strip(f,31,y+.74,9.27+j*3,5.11,.14,stripes)
  }
}

/** 158-foot mass timber frame. The uppermost bays are still being closed in.
 * https://www.dlrgroup.com/work/intro-columbus/
 * https://www.introcolumbus.com/construction-update
 */
export function intro(s:Site) {
  const {f,main:m,near:b}=s
  const timber=0xc89460
  const plan:Plan=[[-22.7,24.1],[27.8,24.1],[17.74,-25.6],[-22.8,-25.6]]
  s.body(plan,-2,48.16,0x858483,rib,(face,w,side)=>{
    const east=side===1,north=side===2
    const n=east?13:north?11:12,dx=w/n,dy=3.52
    s.storefront(face,w,5.28,dx,bronze)
    m.strip(face,0,5.15,.13,w,3.9,solid,steel)
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*dx
      const v=i===0||i===n-1?0:(i+2*side)%6
      m.glass(face,u,5.54,.176,dx-.11,3.12,2)
      const pier=at(face,u+dx*.5,.1)
      b.box(pier,0,4.54,.055,.23,8.92,.25,timber)
      b.box(pier,0,2.34,.18,.31,5.16,.55,timber)
      if(v>=1&&v<5){
        const height=(i%2===0&&east)?38.93:37.84
        const offset=v===2||v===3?.37:.156
        const clad=at(face,u,offset)
        m.box(face,u,9+height/2,offset/2,dx-.028,height,offset,steel)
        m.span(clad,dx-.04,9,9+height,v===1?0x989896:v===4?0xbdb9af:0xe4dcd0,rib,.018)
      }
      for(let j=0;j<11;j++){
        const y=9.18+dy*j
        const open=j===10&&(!east||i<3)||j===9&&north&&i>7
        const x=u+(v===1?.61:v===4?-.43:0)
        const d=v===2||v===3?.41:.219
        const width=v===0?dx-.18:v===1||v===4?1.26:2.02
        if(open){
          m.strip(face,u,y,d+.012,dx-.08,dy-.24,dark)
          m.strip(face,u,y+.11,d+.026,dx-.11,1.07,mesh)
          m.box(face,u+dx*.5-.17,y+1.59,d+.038,.26,3.36,.19,timber)
          m.strip(face,u,y+3,d+.073,dx,.26,solid,timber)
        }else{
          m.strip(face,x,y+.24,d+.01,width+.14,2.58,solid,charcoal)
          m.glass(face,x,y+.31,d+.042,width,2.43,width>2.03?2:1)
          b.strip(face,x,y+1.19,d+.064,width,.075,solid,steel)
        }
      }
    }
    for(const y of [9,25.86,46.88])b.box(face,0,y,.107,w,.1,.32,steel)
    if(east||north){
      const x=east?w/2-9.5:-w/2+9.5
      m.box(face,x,5.18,1.21,19.15,.43,2.64,charcoal)
      b.cap(face,x,4.954,1.31,18.96,2.42,timber,wood)
      for(let j=-3;j<=3;j++)b.strip(face,x+j*2.6,4.91,2.46,1.31,.042,light)
      if(north){
        for(const i of [-1,1]){
          m.box(face,i*9.75,2.27,.34,6.8,5.47,.61,linen)
          m.strip(face,i*9.75,.53,.655,2.73,3.46,mural)
        }
        s.entry(face,'1479',0,5.33,1.26)
      }else s.entry(face,'I N T R O',-3.1,6.85,1.22)
      hoarding(s,at(face,0,2.27),w,east?'INTRO  /  9TH + HIGH':'')
    }
  },[],0xaca99e,0x7f7b78)
  for(const x of [-1,8])for(const z of [-11,12])s.equipment(x,z,48.16,6.1,4.68,1.12)
  m.box(f,-8.5,49.06,1.34,6.5,1.8,16.1,silver)
}

/** The historic Summit church site is a stepped apartment block with
 * domestic-scale gables on 16th. https://designwithma.com/project/blume-on-16th/ */
export function blume(s:Site) {
  const {main:m,near:b}=s
  const ridge=0x434853
  const upper:Plan=[[-30,8.9],[35.9,8.9],[35.9,-17],[-23,-39],[-34,-7]]
  s.body(upper,-2,18.6,linen,stone,(face,w,k)=>{
    const n=Math.round(w/3.19),dx=w/n
    m.span(face,w,-1.9,14.52,k===3?0x8f513f:0x84533e,masonry,.058)
    m.box(face,0,14.43,.14,w+.29,.38,.44,steel)
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*dx
      for(let j=0;j<5;j++){
        const y=1.08+j*3.47
        if(k===0&&j<3)continue
        m.glass(face,u,y,.139,dx*.592,2.24,2)
        b.box(face,u,y-.09,.117,dx*.68,.113,.31,concrete)
        if(j>0&&(k===3||k===4)&&i%5===2)s.balcony(face,u,y-.54,dx*.94)
      }
    }
    if(k===3){
      s.entry(face,'BLUME  /  16TH',-w*.19,5.44,2.39)
      s.planter(face,1.02,.05,1.27,3.81)
    }
  })
  for(let j=-1;j<=1;j++)for(let i=0;i<2;i++)s.equipment(j*15,-17+10*i,18.6,5.2,3.43)
  function gable(face:Frame,w:number,eaves:number,peak:number,d:number,color:number){
    const l=-w/2,r=w/2
    for(const a of sides){
      m.quad(face(a*(r+.27),eaves-.14,.3),face(0,peak+.13,.3),
        face(0,peak+.13,-d),face(a*(r+.27),eaves-.14,-d),ridge,roof)
      b.quad(face(a*(r+.23),eaves-.18,.39),face(0,peak+.04,.39),
        face(0,peak+.28,.39),face(a*(r+.23),eaves+.09,.39),steel)
    }
    m.quad(face(l,eaves,0),face(r,eaves,0),face(0,peak,0),face(0,peak,0),color)
    for(let j=-1;j<=1;j++)m.glass(face,j*.91,eaves-.06,.066,.81,(peak-eaves)*.43,1)
  }
  for(const [i,x,w,z,h,color] of [
    [0,-24.1,6.09,19,14.5,0x674337],[1,-15,11.9,25,10.5,0x855844],
    [2,-2.52,12.98,26,10.41,0x99533b],[3,10.48,12.93,24,10.46,0x795240],
    [4,24.5,14.97,26,7.32,0x814536],
  ]){
    const north=8.65
    s.body(rect(x,(z+north)/2,w,z-north),-1.9,h,color,masonry,(face,span,k)=>{
      const street=k===0
      if(k===2||(!street&&((k===1&&i!==4)||(k===3&&i!==0))))return
      const n=street?i===0?3:5:4
      for(let j=0;j<n;j++){
        const u=(j+.5-n/2)*span/n
        const wide=street&&(i===1||i===3)&&j>0&&j<n-1
        const width=wide?span/n-.19:1.15
        if(wide)m.strip(face,u,.1,.05,span/n,10.37,solid,i===1?linen:steel)
        for(let row=0;row<(i===0?4:i===4?2:3);row++){
          if(street&&row===0&&j===2)continue
          const y=1.01+row*3.38
          m.glass(face,u,y,.12,width,2.14,1)
          b.strip(face,u,y+1.47,.134,width,.057,solid,steel)
          b.box(face,u,y-.063,.139,width+.28,.087,.22,i===4?linen:concrete)
        }
      }
      if(street){
        if(i===1||i===3)gable(face,w,h,h+3.6,z-north,linen)
        if(i===2||i===4){
          m.quad(face(-w/2,h,.29),face(w/2,h,.29),face(w/2,h+3,-4.4),face(-w/2,h+3,-4.4),ridge,rib)
          for(const a of sides){
            const side=at(face,a*w*.5,0,90*a)
            m.quad(side(0,h),side((z-north)*a,h),side((z-north)*a,h+3),side(4.4*a,h+3),color,masonry)
          }
          m.cap(face,0,h+3,-(z-north+4.4)*.5,w,z-north-4.4,ridge)
          m.strip(at(face,0,-4.41,180),0,h,0,w,3,solid,ridge)
          for(const a of i===2?[0]:[-1,0,1]){
            const d=at(face,a*4.69,-.38)
            m.box(d,0,h+.98,-1.49,3.09,2.1,3.01,i===4?linen:color)
            m.glass(d,0,h+.23,.098,2.02,1.62)
            gable(d,3.28,h+2.05,h+3.24,2.91,linen)
          }
        }
        const y=s.grade(face,0,2)+.4
        const u=i===0?span/3:0
        m.box(face,u,y+1.34,.161,1.72,2.7,.26,i===4?linen:steel)
        m.strip(face,u,y,.315,1.37,2.58,wood,0x714532)
        m.glass(face,u,y+1.02,.346,.94,1.31,1)
        for(let step=0;step<4;step++)b.box(face,u,y-.11-step*.135,1.95+step*.38,2.8,.24,.46,concrete)
        const trim=i===4?linen:charcoal
        m.box(face,0,y+2.93,1.01,span+.21,.22,2.43,trim)
        m.box(face,0,y-.17,1.01,span+.14,.38,2.04,concrete)
        for(const a of [-.45,-.188,.188,.45]){
          b.box(face,span*a,y+1.42,1.89,.156,2.9,.18,trim)
          b.strip(face,span*a,y+2.21,2,.104,.32,light)
        }
        for(const a of sides){
          s.planter(face,span*a*.33,y-.42,2.74,span*.22)
          b.strip(face,span*a*.316,y,1.94,span*.26,.94,grille)
        }
        if(i===0)b.strip(face,0,3.76,.164,5.39,.67,s.atlas.sign('B L U M E'))
      }
    })
  }
}
