import { Masonry, iron, ledge, stone, trim, type Paint } from '../oval/masonry'
import {
  arch, bronze, condenser, doors, finish, green, halfPi, lantern, limestone,
  plant, sash, steps,
} from './details'

const red:Paint={color:0xb86a50,finish:'brick'}
const belt=0xb7a891

function entrance(m:Masonry) {
  steps(m,0,.047,15.72,.861,5,.839)
  for(const x of [-3.36,0,3.36]) {
    m.panel(0x312925,x,.869,.099,2.197,2.871)
    m.arc(iron,x,3.72,.109,1.102,1.101)
    m.arc({color:0x334a54,finish:x?'dim':'lit'},x,3.72,.127,1.007,1.007)
    arch(m,x,3.72,.139,1.12,.469)
    doors(m,x,.861,.138,1.982,2.719,x?0x3b3738:0x83694a)
    // Latticework on the two outer doors. The middle one is clear glass.
    if(x) for(const s of [-1,1]) for(let j=0;j<7;j++) {
      const y=1.23+j*.29
      m.bar(bronze,x+s*.486-.275,y,x+s*.486+.275,y+.467,.231,.02)
      m.bar(bronze,x+s*.486+.275,y,x+s*.486-.275,y+.467,.232,.02)
    }
  }
  for(const s of [-1,1]) {
    lantern(m,s*5.306,3.742,.076)
    m.drum(0x38383a,s*5.49,.861,.573,.336,.618,.493,10)
    plant(m,s*5.49,.573,.47,.584,1.467)
    m.box(0xb9142b,s*1.625,2.231,.112,.493,.377,.069)
  }
}

function sideDoor(m:Masonry,x:number) {
  m.frame(x,0,0,()=>{
    steps(m,0,.051,3.021,.512,3,.443)
    doors(m,0,.515,.172,2.028,2.894,bronze)
    m.arc({color:0x385660,finish:'dim'},0,3.491,.178,1.053,.981)
    m.arc(iron,0,3.491,.201,1.073,1.034,.076)
    arch(m,0,3.491,.221,1.083,.356)
    for(const s of [-1,1]) {
      m.box(limestone,1.262*s,.478,.125,.332,3.029,.252)
      lantern(m,s*1.752,3.318,.115)
    }
  })
}

function facade(m:Masonry,front:boolean) {
  const centerWidth=front?30.57:28.52
  const spacing=front?3.36:3.127
  m.box(red,0,5.292,-.097,centerWidth,8.93,.174)
  m.box(ledge,0,5.197,.043,centerWidth,.129,.308)
  m.box(trim,0,5.327,.064,centerWidth,.149,.456)
  for(let i=-4;i<=4;i++) {
    const x=i*spacing
    if(front?Math.abs(i)>1:Math.abs(i)<4)sash(m,x,1.444,1.211,2.826,2,3,green,.088)
    sash(m,x,5.629,1.895,3.474,3,3,green,.023)
    sash(m,x,10.577,1.895,2.921,3,2,green,.023)
  }
  // A shallow classical screen of ten stone pilasters.
  for(let i=-5;i<5;i++) {
    const x=(i+.5)*spacing
    m.box(limestone,x,5.497,.095,.871,8.325,.349)
    m.box(belt,x,5.531,.107,1.061,.218,.428)
    m.box(trim,x,5.759,.106,.949,.077,.417)
    m.box(ledge,x,13.506,.111,1.017,.191,.475)
    m.box(trim,x,13.673,.139,1.223,.17,.526)
    for(let j=1;j<8;j++)m.panel(0xc0b3a0,x,5.78+j*.961,.275,.864,.018)
    if(i%2===0)m.uplight(x,5.85,.273,2.26,8.496)
  }
  if(front)entrance(m)
}

function cornice(m:Masonry,w:number) {
  const n=Math.round(w/.997)
  for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    m.box(0xd3c4ae,x,15.208,.267,.357,.209,.535)
    if(j%2===0) {
      m.box(limestone,x,14.217,.197,.341,.831,.112)
      for(const dx of [-.093,0,.093])m.panel(ledge,x+dx,14.284,.26,.033,.71)
    }
  }
}

/** Reopened in 2026. The brick attic sits above the limestone frieze.
 * https://artsandsciences.osu.edu/events/bricker-hall-open-house-dedication
 */
export function bricker() {
  const m=new Masonry()
  const w=52.451,d=29.926
  m.box(red,0,5.16,-d/2,w,11.347,d)
  m.box(stone,0,-.531,-d/2,w+.128,5.829,d+.121)
  m.box(belt,0,-.33,-d/2,w+.3,.838,d+.258)
  m.box(limestone,0,5.152,-d/2,w+.332,.242,d+.38)
  m.box(ledge,0,13.828,-d/2,w+.25,.197,d+.31)
  m.box(stone,0,14.022,-d/2,w+.326,1.162,d+.373)
  m.box(ledge,0,15.128,-d/2,w+.571,.297,d+.58)
  m.box(trim,0,15.411,-d/2,w+1.27,.211,d+1.23)
  m.box(ledge,0,16.427,-d/2,w+.18,.122,d+.133)
  m.frame(-.321,0,0,()=>facade(m,true))
  m.frame(-.294,-31.466,Math.PI,()=>{
    m.box(stone,0,-.57,-.777,28.661,5.877,1.548)
    m.box(red,0,5.184,-.778,28.641,10.187,1.547)
    m.box(ledge,0,13.886,-.77,28.856,1.391,1.783)
    m.box(trim,0,15.285,-.871,29.283,.304,2.008)
    facade(m,false)
    sideDoor(m,-11.669)
    sideDoor(m,12.219)
    cornice(m,28.97)
  })
  for(const side of [-1,1]) {
    m.frame(0,side===1?0:-d,side===1?0:Math.PI,()=>{
      cornice(m,w)
      for(const s of [-1,1]) {
        for(const x of [17.687,21.746]) {
          sash(m,s*x,1.43,1.32,2.858,2,3,green,.085)
          sash(m,s*x,5.968,1.698,3.099,2,3)
          sash(m,s*x,10.643,1.698,2.877,2,2)
        }
        for (const x of [15.47,25.71]) for(let i=0;i<17;i++) {
          m.box(i%2?0xcbbda9:0xe0d2bd,s*x,5.393+i*.495,.064,i%2?.764:1.078,.487,.196)
        }
        m.uplight(s*19.704,.629,.163,6.25,10.3)
      }
    })
    m.frame(side*w/2,-d/2,side*halfPi,()=>{
      cornice(m,d)
      for(let i=-3;i<=3;i++) {
        const x=i*3.696
        if(i)sash(m,x,1.42,1.39,2.82,2,3,green,.071)
        else sideDoor(m,side===1?.341:-1.241)
        sash(m,x,5.975,1.68,3.058)
        sash(m,x,10.541,1.68,2.903)
      }
    })
    for(let i=0;i<7;i++)plant(m,side*(9.119+2.387*i),1.197,1.254,.827+.168*(i%3))
  }
  m.roof(0x6c7473,0,16.526,-d/2,w-.191,2.781,d-.197,40.928,17.316)
  m.box(0xa09e93,0,19.287,-d/2,40.727,.152,17.124)
  for(let j=-19;j<=19;j++){
    for(const s of [-1,1])m.frame(0,-d/2,s===1?0:Math.PI,()=>{
      m.face(0x525957,[j,16.583,14.893],[j+.038,16.583,14.893],[j+.038,19.359,8.659],[j,19.359,8.659])
    })
  }
  for(const s of [-1,1])for(const z of [-11,-18.799])condenser(m,s*15.677,19.426,z,3.61,2.28)
  condenser(m,0,19.437,-21.431,7.77,2.76)
  return finish(m,'Bricker Hall','190 North Oval Mall',-115.9,-1721.8,.157,8.784,3.691,-.217,[
    [-1.946,2.42,.153,.481,.354],[1.304,2.42,.153,.481,.354],
  ])
}
