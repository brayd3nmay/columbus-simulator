import { Masonry, dark, iron, lamp, type Paint } from '../oval/masonry'
import { condenser, doors, finish, frame, halfPi, plant, sash, steps } from './details'

const brick:Paint={color:0xa46247,finish:'brick'}
const concrete=0xb9b4a9
const aluminum=0xc3cccb
const blue=0x6b969e
const height=18.684

// The renovated curtain walls use a fine silver grid with alternating narrow
// operable lights, blue spandrel bands, and larger clear studio windows.
function curtain(m:Masonry,width:number,y:number,h:number,columns:number,levels:number) {
  const dx=width/columns,dy=h/levels
  m.panel(0x222f3a,0,y,.024,width,h)
  for(let i=0;i<columns;i++) {
    const x=(i+.5)*dx-width/2
    for(let j=0;j<levels;j++) {
      const b=y+j*dy
      const p:Paint=m.windowLight()
      const pane:Paint=typeof p==='number'?{color:0x34566b,finish:'dim'}:{color:0x47778a,finish:p.finish}
      m.panel(pane,x,b+.053,.062,dx-.036,dy-.086,.44)
      m.panel(i%4===3?0x476976:blue,x,b+.058,.085,dx-.045,.346)
      if(i%3===0||i%3===2) {
        const a=x+(i%3===2?.206:-.206)*dx
        m.panel(frame,a,b+.12,.104,.041,dy-.12)
        m.panel(aluminum,x+(i%3===2?.346:-.346)*dx,b+dy*.712,.109,dx*.284,.053)
      }
      if((i+j*2)%7===0) {
        m.panel(0x345261,x,b+.479,.101,dx-.093,.561)
        for(let k=0;k<5;k++)m.panel(frame,x,b+.513+k*.111,.112,dx-.131,.024)
      }
    }
  }
  for(let j=0;j<=levels;j++) {
    const t=j*dy+y
    m.box(aluminum,0,t,.111,width,.085,.096)
    if(j<levels) {
      m.panel(frame,0,t+.419,.126,width,.064)
      m.panel(frame,0,t+dy*.817,.126,width,.051)
    }
  }
  for(let i=0;i<=columns;i++)m.box(aluminum,i*dx-width/2,y,.095,.052,h,.081)
}

function galleryEntrance(m:Masonry) {
  m.box(brick,0,4.184,-15.253,19.319,height-4.184,30.506)
  m.box(brick,0,-.452,-17.003,19.297,4.699,27.012)
  // The open gallery porch connects both paths that enter beneath the studios.
  m.box(concrete,0,3.936,-1.82,19.377,.39,4.073)
  m.box(0xaea290,0,-.357,-1.168,19.463,.462,4.773)
  for (const x of [-8.183,-4.143,.498,4.143,8.183]) {
    m.box(concrete,x,-.344,.111,.607,height+.484,.773)
    m.box(0x908d83,x,-.253,.132,.682,.622,.813)
    m.uplight(x,.36,.546,1.449,7.43)
  }
  m.box(concrete,0,18.322,.079,19.731,.47,.838)
  m.box(concrete,0,4.002,.051,19.484,.492,.657)
  curtain(m,11.094,4.517,13.843,6,3)
  m.frame(0,-3.482,0,()=>{
    curtain(m,15.722,.126,3.774,11,1)
    for(const side of [-1,1]) {
      const x=side*1.746
      doors(m,x,.087,.148,2.982,2.783,frame)
      for(const s of [-1,1])m.box(iron,x+s*1.613,.122,.241,.103,2.943,.107)
      // Framed prints behind glass at the gallery entrance.
      const u=side*5.651
      m.panel(0x20282d,u,.607,.165,1.693,2.357)
      m.panel(0xe2d9c5,u,.663,.186,1.571,2.253)
      m.arc(side>0?0xa83a34:0x22697a,u,2.174,.211,.621,.621,0,true)
      m.face(side>0?0xffc053:0xd45531,[u-.682,1.202,.233],[u+.691,1.202,.233],[u+.45*side,2.51,.233])
      for(let i=0;i<3;i++)m.panel(0x24232b,u-.262,.877+i*.073,.218,.782,.032)
    }
  })
  for(let i=-3;i<=3;i++)m.drum(lamp,i*2.112,3.882,-1.733,.117,.058,.117,6)
  m.box(0xb81829,.498,1.476,.55,.523,.386,.043)
  for(const s of [-1,1]) {
    m.box(brick,s*6.678,-.34,2.131,6.116,.81,1.813)
    m.box(0x9f9b8c,s*6.678,.461,2.131,6.202,.088,1.9)
    for(let j=0;j<6;j++)plant(m,s*(4.364+j*.946),2.124,.682,.557+.223*(j%2),.538)
  }
}

function studios(m:Masonry) {
  m.box(brick,-2.179,-.42,-48.284,15.338,height+.421,35.594)
  m.box(concrete,-2.179,18.374,-48.284,15.521,.431,35.826)
  m.frame(-9.849,-33.494,-halfPi,()=>{
    for(let j=0;j<14;j++) {
      const x=-30.463+j*4.68
      m.box(concrete,x,4.051,.131,.363,14.489,.545)
      if(j===13)break
      m.panel(0x686964,x+2.386,4.536,.101,3.926,13.643)
      for(let k=0;k<3;k++) {
        const y=4.606+k*4.546
        sash(m,x+2.332,y,3.663,4.11,3,3,frame,.127,false)
        m.panel(0x74a1a6,x+2.332,y+.088,.218,3.628,.505)
      }
      if(j>1&&j<11)sash(m,x+2.324,.898,3.561,2.501,3,2,frame)
    }
    m.box(concrete,0,4.022,.065,65.624,.442,.52)
    m.box(concrete,0,18.171,.062,65.528,.497,.607)
  })
  m.frame(9.662,-17.112,halfPi,()=>{
    curtain(m,12.449,4.46,13.431,6,3)
    for(const dx of [-11.826,11.826]){
      sash(m,dx,4.668,1.187,13.297,1,9,frame)
      m.box(concrete,dx+.773,4.197,.103,.193,14.246,.467)
    }
    m.box(concrete,0,4.08,.068,26.86,.356,.512)
    m.box(concrete,0,18.103,.088,26.86,.439,.631)
  })
  m.frame(5.491,-39.218,halfPi,()=>{
    curtain(m,15.14,.128,18.046,8,4)
    doors(m,4.137,.133,.172,2.077,2.598,frame)
  })
}

function northWing(m:Masonry) {
  m.box(brick,25.51,-.44,-57.478,40.12,height+.44,19.132)
  m.box(brick,47.171,-.441,-60.111,3.307,height+.441,13.883)
  m.box(brick,2.122,-.428,-66.536,6.221,height+.438,1.097)
  m.box(0xd0cfc4,24.016,18.501,-57.506,42.859,.282,19.419)
  m.box(0xc7c8bd,46.951,18.471,-60.122,3.991,.319,14.215)
  m.frame(25.242,-47.898,0,()=>{
    curtain(m,37.428,1.121,17.002,17,4)
    m.box(concrete,0,1.018,.068,37.864,.131,.318)
    for(let i=-7;i<8;i++)sash(m,i*2.459,.183,1.278,.511,2,1,frame,0,false,dark)
    for(const x of [-13.7,-5.8,6.5,13.6])m.uplight(x,1.29,.177,4.812,7.774)
  })
  m.frame(18.274,-67.074,Math.PI,()=>{
    curtain(m,34.813,.216,18.021,16,4)
    for(const s of [-1,1]) {
      m.box(concrete,17.636*s,0,.163,.338,18.461,.711)
      m.uplight(17.636*s,.174,.533,2.66,7.59)
    }
    doors(m,-7.883,.216,.184,2.413,2.677,frame)
  })
  m.frame(43.917,-67.076,Math.PI,()=>{
    curtain(m,4.78,3.991,13.948,2,3)
    doors(m,.191,.125,.104,2.256,2.87,frame)
    m.box(concrete,.175,3.432,1.079,5.711,.231,2.273)
    for(const x of [-1.998,1.998]) m.drum(iron,x,-.331,1.923,.066,3.773,.066,6)
  })
  m.frame(-5.101,-66.084,Math.PI,()=>{
    doors(m,3.142,.141,.063,1.917,2.927,frame)
    sash(m,-.436,4.613,3.307,13.329,2,11,frame)
  })
  // Lower projection along Annie and John Glenn Avenue.
  m.box(brick,58.618,-.376,-60.461,19.467,13.422,10.562)
  m.box(0xc1c1b6,58.619,12.98,-60.467,19.763,.282,10.787)
  for(const s of [-1,1])m.frame(58.617,-60.461+s*5.292,s===1?0:Math.PI,()=>{
    curtain(m,18.516,4.67,8.033,8,2)
    sash(m,-1.982,1.167,7.18,2.774,4,2,frame)
  })
  m.frame(50.416,-65.751,Math.PI,()=>{
    doors(m,0,.165,.084,1.91,2.71,frame)
    m.box(concrete,0,3.064,.537,2.532,.153,1.244)
    m.drum(lamp,0,2.989,.556,.101,.069,.102,8)
  })
  m.frame(68.364,-60.47,halfPi,()=>curtain(m,9.937,4.704,8.032,4,2))
}

function roof(m:Masonry) {
  const y=height+.071
  m.box(0xb4b1a8,-2.091,height,-33.017,15.413,.072,65.969)
  // North-light sawtooth roof with clerestories over the long west studio bar.
  for(let i=0;i<8;i++){
    const b=-8.298-i*6.489, a=b-6.412
    const top=y+1.957
    m.face(0xd2d5d1,[-9.578,y,b],[.34,y,b],[.34,top,a],[-9.578,top,a])
    m.face(0x638591,[.34,y,a],[-9.578,y,a],[-9.578,top,a],[.34,top,a])
    m.face(0x939896,[-9.578,y,b],[-9.578,top,a],[-9.578,y,a])
    m.face(0x939896,[.34,y,b],[.34,y,a],[.34,top,a])
    m.box(0x838b8b,-4.617,top-.043,a,10.031,.117,.178)
    for(let j=0;j<7;j++)m.box(frame,-9.401+j*1.576,y,a,.055,1.914,.069)
  }
  m.box(0xc5c7c1,4.071,y,-20.077,5.972,2.33,10.071)
  m.box(0xdbded8,4.071,y+2.302,-20.077,6.14,.131,10.234)
  m.box(0x939792,24.143,18.781,-59.613,27.952,1.638,6.344)
  m.box(0xd3d2cb,24.143,20.414,-59.613,28.189,.18,6.565)
  for(let i=0;i<6;i++)condenser(m,2.832+i*2.36,18.787,-52.074,1.951,3.369)
  for(const x of [4.893,10.161,42.344]){
    m.drum(0x939b9b,x,18.768,-54.831,.38,4.542,.281,8)
    m.drum(aluminum,x,23.265,-54.831,.414,.097,.414,8)
  }
  for(const z of [-33.418,-41.191,-60.143])condenser(m,2.149,18.748,z,2.736,3.269)
}

export function hopkinsCourt(m:Masonry) {
  // Paving and seating are graded separately from the rigid building.
  m.box(0xc8beab,12.523,-.073,-36.148,13.938,.112,8.945)
  m.box(0xb7ad99,12.469,-.05,-40.891,13.926,.104,1.914)
  m.box(0xc4bca9,2.311,-.063,2.062,9.559,.092,5.601)
  m.frame(13.249,-35.277,0,()=>{
    m.contact(0,0,6.136,6.136)
    for(let i=0;i<32;i++)m.frame(0,0,i*Math.PI/16,()=>{
      m.box(iron,0,.439,1.579,.314,.076,.441)
      m.box(0x515553,0,.509,1.561,.088,.038,.416)
      if(i%4===0)m.box(iron,0,.039,1.562,.074,.414,.081)
    })
  })
  for(let j=0;j<7;j++)plant(m,18.96+2.89*j,-46.311,1.352,.938)
  steps(m,9.042,-46.589,4.327,.724,4,.89)
  // The return of the courtyard ramp follows the edge of the studios.
  for(let i=0;i<=18;i++) {
    const x=12.732+i*.303
    m.box(frame,x,.044,-45.076,.031,1.327,.034)
  }
  m.box(frame,15.458,1.335,-45.076,5.534,.056,.064)
  for(const s of [-1,1]) {
    m.box(brick,9.042+s*2.397,.024,-45.594,.224,1.129,2.624)
    m.box(concrete,9.042+s*2.397,1.146,-45.594,.277,.098,2.709)
  }
}

/** https://art.osu.edu/about/location and https://design.osu.edu/about/facilities */
export function hopkins() {
  const m=new Masonry()
  galleryEntrance(m)
  studios(m)
  northWing(m)
  roof(m)
  return finish(m,'Hopkins Hall','128 North Oval Mall',29.65,-1717.65,.149,-5.922,4.733,.226,[[.498,1.67,.578,.5,.362]])
}
