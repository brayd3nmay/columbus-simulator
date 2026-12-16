import { finish as f } from '../shop/light'
import { pi } from '../shop/room'
import { sides, steel } from '../shop/theme'
import { neon, sign } from './art'
import { brick, ceiling, iron, loft, milk, oak, ramp, sage, stair, stone, walnut, type Taproom } from './plan'

function facade(r:Taproom){
  // E 13th Avenue. The entrance and two tiers of windows align to the exterior bays.
  r.frame(0,5.76,pi,()=>{
    function wall(x0:number,x1:number,low:number,high:number){
      r.box((x0+x1)/2,(low+high)/2,-.14,x1-x0,high-low,.28,brick,f.brick)
    }
    wall(-10.3,10.3,3.11,4.83)
    wall(-10.3,10.3,7.68,ceiling)
    for(const upper of [true,false]){
      const base=upper?4.83:.56, top=upper?7.68:3.11
      const centers=upper?Array.from({length:8},(_,i)=>-9.08+i*2.59):[-7.21,-3.25,.64,4.5,8.19]
      let edge=-10.3
      for(const x of centers){
        const door=x===-3.25
        const half=upper?.66:door?1.04:1.56
        wall(edge,x-half,upper?base:0,top)
        if(!upper&&!door)wall(x-half,x+half,0,base)
        edge=x+half
        const b=door?0:base
        const tint=upper?milk:0x443732
        for(const side of sides){
          r.box(x+(half-.045)*side,(b+top)/2,-.11,.09,top-b,.245,tint,f.polish)
        }
        for(const v of [b,top-.04,upper?6.315:door?2.21:2.52]){
          r.box(x,v,-.11,half*2,.083,.24,tint,f.polish)
        }
        if(!upper){
          r.box(x,(b+top)/2,-.09,.074,top-b,.19,tint)
          if(door){
            for(const side of sides){
              r.box(x+side*.51,1,-.014,.92,.076,.092,steel,f.brass)
              r.cyl(x+side*.127,1.1,.088,.017,.47,steel,f.brass)
              r.box(x+side*.51,.164,-.071,.92,.26,.071,iron)
            }
            r.box(x,3.22,.081,.5,.23,.108,iron)
            sign(r,x,3.22,.139,.48,.205,'EXIT','#c42019')
          } else {
            r.box(x,b,.063,half*2+.14,.095,.35,stone)
            for(const side of sides)r.box(x+side*.77,1.54,-.10,.043,1.94,.081,tint)
          }
        }
      }
      wall(edge,10.3,upper?base:0,top)
    }
    for(const y of [3.65,4.06])r.box(0,y,.098,20.57,.167,.212,walnut,f.timber)
    r.box(0,3.85,.058,20.57,.302,.124,0x553528,f.timber)
    r.box(.95,6.04,.139,3.37,1.02,.22,iron)
    sign(r,.95,6.04,.254,3.25,.9,'COLD BEER  &  WINE','#f8e8c3','#a83c28')
    r.halo(.95,6.04,.269,5.3,2.3,0xffc872)
  })
}

function stairs(r:Taproom){
  const {x,half,high,low,count}=stair
  const d=(low-high)/count,h=loft/count
  const mid=(low+high)/2
  r.solid(x,mid-.15,half*2,low-high-.30,0,.206)
  for(const side of sides){
    const post=x+side*(half-.046)
    r.solid(post,high,.086,.086,loft,.172)
    r.solid(post,low,.086,.086,0,.172)
  }
  for(let i=0;i<count;i++){
    const z=low-d*(i+.5)
    r.box(x,h*i+h*.53,z,half*2,h*1.06,d+.002,0x513328,f.timber)
    r.box(x,h*(i+1),z+.009,half*2,.046,d+.021,oak,f.timber)
    r.box(x,h*(i+1)+.016,z+d*.5,.001+half*2,.019,.032,steel,f.brass)
  }
  const angle=Math.atan2(loft,low-high), len=Math.hypot(loft,low-high)
  for(const s of sides){
    const edge=x+s*(half-.046)
    for(const top of [.26,.91,1.05])r.rod(edge,top,low,edge,top+loft,high,top>1?.042:.019,iron,f.brass)
    for(let j=0;j<=count*2;j++){
      const z=low-d*j/2, y=ramp(z)
      r.cyl(edge,y+.55,z,j%11?.011:.039,1.08,iron)
    }
    r.box(edge,loft/2-.071,mid,.094,.29,len,iron).rotateX(angle)
  }
  // Sealed, diagonally planked volume beneath the flight.
  for(let i=0;i<count;i++){
    const y=h*(i+.4)
    r.box(x,y/2,low-d*(i+.5),1.39,y,d+.006,i%2?0x734331:0x794936,f.timber)
  }
  for(let j=0;j<10;j++){
    const z=low-(j+.5)*d*2
    const run=Math.min((z-high-.03)*.686,(low-z)*.382)
    r.box(x+.7,ramp(z)*.5,z,.027,.023,run*2,0x362923).rotateX(-.89)
  }
}

function gallery(r:Taproom){
  const slab=(l:number,u:number,b:number,t:number)=>{
    r.box((l+u)/2,loft-.175,(b+t)/2,u-l,.35,t-b,walnut,f.timber)
    r.box((l+u)/2,loft-.033,(b+t)/2,u-l,.066,t-b,oak,f.floor)
  }
  slab(-10.28,-7.25,-5.53,5.76)
  slab(4.35,10.28,-3.86,5.76)
  slab(5.32,10.28,-5.53,-3.86)
  slab(-7.25,-5.75,-3.86,-2.08)
  slab(-7.25,-5.32,-5.53,-3.86)
  slab(-5.75,4.35,-3.86,-1)
  r.box(-.7,3.32,-1.032,10.1,.38,.31,0x553b30,f.timber)
  r.box(-.7,4.01,-1.022,10.1,1.3,.21,sage)
  r.box(-.7,4.664,-1.017,10.1,.067,.274,0x425444)
  for(let i=0;i<=10;i++)r.box(-5.744+i*1.009,4.015,-.914,.037,1.16,.022,0x66795c)
  for(let i=0;i<=4;i++)r.cyl(-5.69+i*2.49,4.755,-1,.029,.211,iron)
  r.rod(-5.77,4.87,-1,4.35,4.87,-1,.042,iron,f.brass)

  // Small return beside the open stair.
  r.box(-5.74,4.187,-1.53,.145,.88,1.15,sage)
  r.solid(-5.74,-1.53,.145,1.15,loft)
  r.rod(-5.74,4.87,-1,-5.74,4.87,-2.08,.042,iron)
  for(const [x,z] of [[-7.25,-2.08],[4.35,1.75]]){
    r.box(x,3.57,(z+5.76)/2,.23,.52,5.76-z,walnut,f.timber)
    for(const y of [3.89,4.79])r.rod(x,y,z,x,y,5.76,.039,iron,f.brass)
    const n=Math.floor((5.76-z)/.124)
    for(let i=0;i<=n;i++)r.cyl(x,4.29,z+i*(5.76-z)/n,i%10?.013:.038,1,iron)
  }
  // Salvaged metal letters suspended over the booths.
  r.frame(-7.164,2.86,pi/2,()=>{
    for(const s of sides)r.cyl(s*1.74,6.9,0,.017,2.66,iron)
    r.box(0,5.77,0,4.6,.82,.15,0x583c37,f.brass)
    neon(r,'SYCAMORE LODGE',0,5.77,.14,4.29,.51)
  })
  r.box(4.4,ceiling/2,.396,.342,ceiling,2.99,brick,f.brick)
  r.solid(4.4,.396,.4,2.99)
  r.solid(4.4,.396,.4,2.99,loft)
  r.shadow(4.4,.396,1.2,4.12)
  r.frame(4.199,.54,-pi/2,()=>{
    for(const y of [.65,1.32,1.88,5.67,6.55]) {
      r.box(0,y,0,2.51,.099,.052,0x644032)
      for(let j=-2;j<=2;j++)r.rod(j*.538,y,0,j*.538,y,.06,.026,steel,f.brass)
    }
    r.box(0,4.39,.132,.443,2.02,.21,0x613731)
    for(const s of sides){
      r.box(s*.113,3.392,.13,.16,.733,.21,0x603530).rotateZ(s*.67)
      r.rod(s*.116,5.32,.25,s*.116,3.52,.25,.032,0xff6323,f.glow)
      r.rod(s*.334,3.61,.25,0,3.13,.25,.032,0xff6422,f.glow)
    }
    r.halo(0,4.31,.28,1.78,3.61,0xff3a04)
    r.halo(0,3.41,.28,1.18,1.46,0xff3a04)
  })
}

function roof(r:Taproom){
  r.box(0,ceiling+.09,0,20.9,.18,12,0x412d27,f.timber)
  for(let j=-16;j<=16;j++)r.box(j*.637,8.112,.18,.095,.436,11.42,walnut,f.timber)
  for(const z of [-3.33,-1.012,2.41,5.32]){
    r.box(0,7.844,z,20.53,.38,.21,0x422e29,f.timber)
    for(const y of [7.658,8.03])r.box(0,y,z,20.53,.024,.364,iron)
  }
  for(const x of [-3.36,1.27]){
    r.cyl(x,3.843,2.41,.087,7.68,0x5b3529,f.brass)
    for(const y of [.069,1.13,3.858,7.513])r.cyl(x,y,2.41,.112,.12,iron,f.brass)
  }
  for(const x of [-5.68,2.82]){
    r.box(x,5.913,-1.092,.15,3.905,.159,walnut,f.timber)
    r.box(x,7.38,-1.09,.26,.136,.196,iron)
  }

  // Spiral duct, elbow drops and expansion rings.
  function duct(x:number,y:number,z:number,w:number,d:number){
    r.rod(x,y,z,x+w,y,z+d,.223,steel,f.brass)
    const n=Math.ceil(Math.abs(w+d)/.328)
    for(let i=1;i<n;i++){
      const u=x+w*i/n, v=z+d*i/n
      r.rod(u,y,v,u+Math.sign(w)*.018,y,v+Math.sign(d)*.018,.232,0xa5a09c,f.brass)
    }
  }
  duct(-10.28,7.213,-2.04,20.56,0)
  duct(-8.614,7.213,4.36,17.21,0)
  for(const x of [-8.61,-4.31,.363,4.97,8.61]){
    duct(x,7.213,-2.05,0,6.4)
    for(const z of [-2.04,4.36]){
      r.ball(x,7.213,z,.245,.245,.245,steel,f.brass)
      r.cyl(x,6.911,z,.202,.57,steel,f.brass)
      for(let i=0;i<3;i++)r.cyl(x,6.67-i*.057,z,.254-i*.027,.035,steel,f.brass)
    }
  }
  for(const z of [.04,3.98]){
    for(const x of [-5.03,-2.33,.37,3.07])pendant(r,x,4.45,z,7.983)
  }
  for(const x of [-8.52,6.29,9.17]){
    for(const z of [-3.52,-.72,2.08,4.88]){
      pendant(r,x,6.71,z,7.995)
      if(x!==9.17)pendant(r,x,2.986,z,3.54)
    }
  }
}

export function pendant(r:Taproom,x:number,y:number,z:number,top:number) {
  r.cyl(x,(y+top)/2,z,.012,top-y,iron)
  r.cyl(x,y+.154,z,.088,.16,iron,f.brass)
  r.cyl(x,y+.073,z,.138,.033,0x473928)
  r.ball(x,y,z,.249,.124,.249,0xffefb1,f.glow)
  r.ball(x,y-.08,z,.153,.138,.153,0xfff9cb,f.glow)
  r.point(x,y,z,1.294,1.017,0xffb264)
}

export function shell(r:Taproom) {
  for(const s of sides){
    r.box(s*10.4,ceiling/2,.06,.24,ceiling,11.5,brick,f.brick)
    r.box(s*7.89,ceiling/2,-5.64,5.2,ceiling,.22,brick,f.brick)
    r.box(s*5.22,ceiling/2,-4.693,.204,ceiling,1.72,brick,f.brick)
  }
  r.box(0,ceiling/2,-3.98,10.62,ceiling,.24,brick,f.brick)
  r.box(0,6.065,-3.816,10.58,4.52,.109,sage,f.tile)
  r.box(0,-.055,.115,20.59,.11,11.34,oak,f.floor)
  facade(r)
  stairs(r)
  gallery(r)
  roof(r)
}
