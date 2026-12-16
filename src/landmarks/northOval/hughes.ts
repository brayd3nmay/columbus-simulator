import { Masonry, iron, ledge, stone, trim, type Paint } from '../oval/masonry'
import { bronze, doors, finish, green, halfPi, lantern, limestone, plant, sash, steps, type Point } from './details'

const red:Paint={color:0x9f5843,finish:'brick'}
const copper=0x7d9a97
const roofline=16.397

function tower(m:Masonry) {
  // Tall metal-framed landing window between two narrow strips of glazing.
  m.box(red,0,5.512,.147,8.246,11.946,.442)
  m.box(limestone,0,16.939,.097,8.593,.284,.658)
  m.box(ledge,0,17.214,.152,8.834,.274,.766)
  m.box(0x607773,0,17.461,.143,8.942,.158,.827)
  m.box(0x433e36,0,5.661,.389,3.047,10.929,.183)
  sash(m,0,5.973,2.772,10.461,3,9,0x83857c,.493)
  for(const s of [-1,1]) {
    m.box(limestone,s*1.647,5.801,.395,.347,10.872,.343)
    for(const y of [7.197,12.298])sash(m,s*2.543,y,.716,2.513,1,3,green,.422)
    for(let j=0;j<12;j++)m.box(0x764334,s*3.69,5.849+.912*j,.415,.881,.109,.098)
    m.box(stone,s*2.901,-.367,.225,2.672,5.887,.548)
    m.box(0xd6c7ae,s*1.548,.872,.556,.514,3.595,.718)
    m.box(trim,s*1.549,4.28,.593,.673,.194,.802)
    m.box(ledge,s*1.531,.796,.611,.568,.421,.788)
    m.box(ledge,s*4.527,.011,1.166,.56,.892,2.876)
    m.box(limestone,s*4.527,.887,1.166,.676,.21,2.928)
    lantern(m,s*2.958,3.68,.546)
    m.uplight(s*3.249,5.614,.512,3.611,10.333)
  }
  steps(m,0,.042,7.379,1.038,6,1.268)
  m.box(limestone,0,4.431,.512,3.856,.331,1.08)
  m.box(ledge,0,4.751,.497,4.433,.192,1.304)
  m.box(stone,0,4.934,.424,4.027,.754,1.113)
  m.box(trim,0,5.644,.492,4.49,.127,1.36)
  for(let i=-2;i<=2;i++) {
    m.arc(0xab9f8b,i*.361,5.283,.995,.168,.227,.054,true)
    m.arc(trim,i*.361,5.283,1.007,.119,.171,.027,true)
  }
  m.panel(0x30292a,0,1.028,.518,2.531,3.382)
  doors(m,0,1.047,.532,2.237,2.94,bronze)
  m.panel(0xa32131,2.557,2.134,.533,.585,.389)
}

function windows(m:Masonry,x:number) {
  sash(m,x,1.842,1.72,2.451,3,3,green,.027)
  m.panel(0x364342,x,5.737,.032,2.291,9.928)
  sash(m,x,5.927,2.064,3.899,3,4,green,.068,false)
  sash(m,x,11.409,2.064,3.973,3,4,green,.068,false)
  m.panel(0x55716b,x,9.95,.129,2.096,1.351)
  for(const dx of [-.829,-.409,0,.409,.829])m.panel(0x47605a,x+dx,10.033,.142,.295,1.161)
  for(const dx of [-1.213,1.213])m.box(0x764430,x+dx,5.612,.037,.124,10.096,.184)
}

// The low former music wing faces the north end of College Road. The small
// angled south end faces the Oval rather than the long entrance facade.
function collegeRoad(m:Masonry) {
  m.frame(8.937,-37.284,halfPi,()=>{
    for(let i=-5;i<=5;i++)windows(m,i*3.549)
    for(const x of [-22.584,22.585])m.frame(x,0,0,()=>tower(m))
    for(let i=0;i<10;i++){
      const x=(i-4.5)*3.549
      for(let j=0;j<6;j++)m.panel(0x754538,x,1.662+j*.573,.097,1.651,.066)
    }
    for(const x of [-28.287,-31.723,28.397]) {
      sash(m,x,2.033,1.311,2.246)
      sash(m,x,6.799,1.311,2.732)
      sash(m,x,12.009,1.311,2.645)
    }
    for (const x of [-17.727,-10.64,0,10.64,17.727])m.uplight(x,.892,.189,4.442,9.148)
  })
}

function ovalEnd(m:Masonry) {
  const end=[[-8.937,-4.256],[-4.981,.052],[4.978,.052],[8.937,-4.256]]
  const ridge:Point=[0,19.791,-8.861]
  for(let i=0;i<3;i++){
    const [x,z]=end[i],[u,v]=end[i+1],dx=u-x,dz=v-z
    const w=Math.hypot(dx,dz),yaw=Math.atan2(-dz,dx)
    m.frame((x+u)/2,(z+v)/2,yaw,()=>{
      m.panel(red,0,-.435,0,w+.007,roofline+.435)
      m.box(ledge,0,-.327,-.084,w+.12,1.913,.439)
      m.box(limestone,0,5.137,-.096,w+.093,.357,.419)
      m.box(0xd7ceb9,0,15.827,-.106,w+.214,.339,.527)
      m.box(0x4e6767,0,16.165,-.095,w+.19,.234,.529)
      if(i===1)for(const x of [-2.386,2.386])windows(m,x)
      else windows(m,0)
    })
    m.face(copper,[x,roofline,z],[u,roofline,v],ridge)
  }
  for(const s of [-1,1]) {
    for(const x of [2.711,4.376,6.053])plant(m,s*x,.592-x*.079,.849,.819)
  }
}

function auditorium(m:Masonry) {
  // Fan-shaped recital auditorium attached to the west side.
  m.box(red,-13.569,-.445,-42.259,9.354,roofline+.462,30.061)
  m.box(0x88796d,-13.583,roofline,-42.221,9.426,.214,30.209)
  m.box(0x817b72,-16.068,16.591,-41.83,2.899,2.016,14.971)
  m.box(0xafaba3,-16.056,18.552,-41.838,3.057,.217,15.237)
  m.frame(-13.545,-27.218,0,()=>{
    sash(m,0,6.246,2.161,3.423)
    sash(m,0,11.823,2.161,3.339)
    for(let j=0;j<11;j++)m.panel(0x794032,0,5.797+j*.817,.019,9.292,.052)
  })
  const outline=[
    [-18.146,-31.509],[-25.949,-31.509],[-27.802,-33.708],[-29.351,-39.325],
    [-29.497,-46.119],[-28.668,-49.168],[-25.951,-54.116],[-18.143,-54.116],
  ]
  const top=11.479
  for(let i=0;i<outline.length-1;i++){
    const [x,z]=outline[i],[u,v]=outline[i+1]
    const dx=u-x,dz=v-z,w=Math.hypot(dx,dz)
    m.frame((x+u)*.5,(z+v)*.5,Math.atan2(-dz,dx)+Math.PI,()=>{
      m.panel(red,0,-.46,0,w+.016,top+.469)
      m.box(ledge,0,-.496,-.079,w+.136,1.772,.398)
      m.box(limestone,0,10.847,-.124,w+.237,.326,.551)
      m.box(0x726965,0,11.153,-.131,w+.291,.321,.558)
      if(i===0||i===6) {
        for(const x of [-2.278,0,2.278])sash(m,x,2.03,1.114,3.849)
      }
    })
    m.face(0xb1a58f,[u,top,v],[x,top,z],[-18.139,top,-42.089])
  }
  for(const z of [-28.929,-55.861]) {
    m.frame(-18.241,z,-halfPi,()=>{
      doors(m,0,.182,.054,2.157,2.839)
      m.box(limestone,0,3.196,.29,2.823,.218,.986)
    })
  }
}

/** https://music.osu.edu/about/history/hughes-hall-legacy */
export function hughes() {
  const m=new Masonry()
  const depth=64.978,z=-36.745
  m.box(red,0,-.419,z,17.874,roofline+.418,depth)
  m.box(ledge,0,-.394,z,18.031,1.976,depth+.076)
  m.box(limestone,0,5.104,z,18.158,.384,depth+.171)
  m.box(0xd9cfbe,0,15.826,z,18.193,.356,depth+.177)
  m.box(0x526d6c,0,16.172,z,18.238,.222,depth+.317)
  collegeRoad(m)
  ovalEnd(m)
  auditorium(m)
  m.frame(0,-69.236,Math.PI,()=>{
    for(let i=-2;i<=2;i++) windows(m,i*3.257)
  })
  m.frame(-8.944,-36.719,-halfPi,()=>{
    for(const x of [-29.465,-26.373,-23.296,12.538,16.213,19.888,23.563,27.238,30.811])windows(m,x)
  })
  m.roof(copper,0,roofline,z,17.884,4.714,depth,.112,47.487)
  m.box(0x607573,0,21.071,z,.311,.166,47.812)
  for(const cross of [-14.69,-59.842]) {
    m.roof(0x89a4a1,0,17.56,cross,18.003,3.408,8.314,12.817,.097)
    m.box(0x58736e,0,20.963,cross,12.961,.163,.247)
  }
  for (let j=0;j<44;j++) {
    const at=-13.4-j*1.079
    for(const s of [-1,1])m.frame(0,at,s*halfPi,()=>{
      m.face(0x688783,[-.023,16.43,8.944],[.023,16.43,8.944],[.023,21.144,.061],[-.023,21.144,.061])
    })
  }
  return finish(m,'Hughes Hall','1899 College Road',113.8,-1727.85,.139,12.582,-19.25,halfPi-.209,[
    [9.504,2.331,-17.257,.568,.366,halfPi],[9.504,2.331,-62.426,.568,.366,halfPi],
  ])
}
