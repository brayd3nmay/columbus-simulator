import { type Pub, storey as H, walnut, oak, iron, brass } from './plan'
import { tv, lampSign, plaque, type Art, dial } from './art'
import { mug, stool, pendant } from './bar'
import { finish as f } from '../shop/light'
import { pi } from '../shop/room'

function table(r:Pub,x:number,z:number,y=0){
  r.stop(x,z,.66,.66,y,true)
  r.cyl(x,y+.05,z,.27,.09,iron,f.brass)
  r.cyl(x,y+.52,z,.051,.99,iron,f.brass)
  r.cyl(x,y+1.017,z,.375,.068,0xa06338,15)
  mug(r,x+.104,y+1.051,z+.061)
  stool(r,x-.64,z,y)
  stool(r,x+.65,z,y)
}

export function bench(r:Pub,x:number,z:number,w:number,y=0){
  r.stop(x,z,w,.53,y,true)
  r.box(x,y+.439,z,w,.089,.533,oak,f.timber)
  for(const i of [.663,.891])r.box(x,y+i,z-.207,w,.181,.078,walnut,f.timber)
  for(const u of [-w*.45,0,w*.45]){
    r.box(x+u,y+.49,z-.299,.085,.98,.07,oak,f.timber)
    r.box(x+u,y+.212,z+.136,.086,.426,.09,walnut,f.timber)
  }
}

function billiards(r:Pub,x:number,z:number,y=0){
  r.frame(x,z,0,()=>{
    r.stop(0,0,1.36,2.38,y,true)
    for(const a of [-.503,.503])for(const b of [-.915,.915]){
      r.box(a,y+.281,b,.178,.488,.192,walnut,f.timber)
      r.cyl(a,y+.045,b,.088,.09,iron,f.brass)
    }
    r.box(0,y+.582,0,1.314,.355,2.34,0xa76b45,f.timber)
    r.box(0,y+.77,0,1.26,.021,2.221,0x218258,f.knit)
    const colors=[0xecad29,0x3651c8,0xda3324,0x602288,0xe77728,0x236140,0x991425,0x18181b]
    for(const s of [-1,1]){
      r.box(.654*s,y+.78,0,.086,.084,2.365,walnut,15)
      r.box(0,y+.78,1.14*s,1.283,.084,.092,walnut,15)
      r.box(.603*s,y+.786,0,.036,.046,2.203,0x185b39,f.knit)
      for(const b of [-1.103,0,1.103])r.cyl(.607*s,y+.815,b,.064,.024,iron)
      for(let j=0;j<8;j++)r.cyl(.661*s,y+.823,-1.02+j*.2914,.007,.003,0xecd29a)
      r.box(.668*s,y+.615,0,.018,.155,.224,iron)
      r.box(.68*s,y+.617,-.026,.008,.017,.094,brass,f.brass)
    }
    const ball=(i:number,u:number,v:number)=>{
      // Use the spherical instance for a polished ball at this scale.
      r.ball(u,y+.811,v,1,1,1,i===0?0xf9ecde:colors[(i-1)%8],i>8?20:f.polish).scale.setScalar(.029)
      r.shadow(u+.006,v-.006,.108,.098,y+.783)
    }
    if((x>0)===(y===0)){
      // One table per floor is set for the break. Keep the black ball at
      // the centre and a solid and a stripe at the far corners.
      ball(0,.043,.62)
      const rack=[1,10,4,3,8,13,12,5,11,7,6,9,2,14,15]
      let next=0
      for(let row=0;row<5;row++)for(let j=0;j<=row;j++){
        ball(rack[next++],(j-row*.5)*.058,-.544-row*.0503)
      }
    }else{
      // A game in progress, with three balls already pocketed.
      const direction=y===0?1:-1
      const inPlay=[[0,.421,-.512],[1,-.273,.78],[3,.254,.375],[4,.231,-.305],
        [6,-.39,.109],[7,.163,-.181],[8,-.056,-.006],[9,.311,.206],
        [10,-.462,-.057],[11,-.205,.531],[12,-.319,.275],[14,.063,-.391],[15,.081,.013]]
      for(const [i,u,v] of inPlay)ball(i,u*direction,v*direction)
    }
    r.rod(.665,y+.835,-.746,.646,y+.835,.654,.012,0xe8be83,f.timber)
    r.box(0,y+2.631,0,.073,.053,1.56,iron,f.brass)
    for(const u of [-.6,0,.6])pendant(r,0,u,y,true)
  })
}

function darts(r:Pub,a:Art){
  r.frame(-4.05,-4.53,pi/2,()=>{
    for(const [i,u] of [-1.99,1.85].entries()){
      r.panel(a.tags[i],u,H+1.41,.019,3.79,2.57)
      r.box(u,H+1.68,.08,1.04,1.09,.103,walnut,f.timber)
      dial(r,a.dart,u,H+1.727,.167,.611)
      r.stop(u,.126,1.87,.159,H)
      r.box(u,H+2.313,.26,.92,.059,.411,iron)
      r.box(u,H+2.274,.386,.725,.018,.10,0xfad08b,f.glow)
      r.box(u,H+.009,2.60,1.48,.013,.049,brass,f.brass)
      r.box(u,H+.005,1.39,1.48,.008,2.405,0x382b29,f.knit)
      for(const s of [-1,1]){
        r.box(u+s*.74,H+1.64,.049,.341,.682,.078,0x2a3030)
        for(let j=0;j<8;j++)r.box(u+s*.74,H+1.39+.069*j,.091,.291,.007,.005,0xe4dec1)
      }
    }
    lampSign(r,a,0,-.071,H+2.28,.113,1.31)
  })
  r.frame(.78,-4.61,-pi/2,()=>r.panel(a.tags[0],0,H+1.08,.021,1.99,1.99))
  r.frame(-.04,-8.986,0,()=>lampSign(r,a,2,0,H+2.56,.036,.94))
}

export function games(r:Pub,a:Art){
  // An arched side room with simple wooden rails, small tables and TVs.
  r.frame(2.425,-.45,pi,()=>bench(r,0,0,2.073))
  table(r,2.49,-3.5)
  table(r,2.44,-6.14)
  for(const y of [0,H]){
    r.frame(3.677,-3.99,-pi/2,()=>{
      if(!y){
        r.panel(a.tags[1],0,y+1.31,.012,4.53,2.45)
        tv(r,a,-.247,2.10,.103,1.01)
        plaque(r,a.special,1.308,1.66,.046,1.05,.46)
      }
    })
    for(const x of [-1.32,2.22])billiards(r,x,-12.81,y)
    r.frame(5.38,-12.9,-pi/2,()=>{
      r.box(0,y+1.055,0,5.65,.075,.274,oak,f.timber)
      r.stop(0,0,5.65,.31,y)
      for(const x of [-1.76,0,1.76])stool(r,x,.535,y)
      tv(r,a,.19,y+2.07,.12,1.49)
      lampSign(r,a,1,1.80,y+2.136,.067,.968)
      r.panel(a.tags[0],-.44,y+1.44,.023,4.96,2.40)
      // A wooden cue rack beside the screens.
      for(const h of [.31,1.45])r.box(-1.573,y+h,.086,.873,.058,.147,walnut,f.timber)
      for(let j=0;j<7;j++){
        const u=-1.892+j*.1
        r.cyl(u,y+1.03,.14,.014,1.39,0xe3b47b,f.timber)
        r.cyl(u,y+.588,.14,.018,.519,j%2?iron:0x822321,f.polish)
      }
    })
    r.frame(.03,-9.289,pi,()=>{
      lampSign(r,a,0,-1.76,y+2.11,.038,1.23)
      r.box(2.629,y+1.978,.011,.387,.236,.167,iron)
      tv(r,a,2.629,y+1.978,.125,1.36)
    })
    r.frame(-2.99,-18.92,pi/2,()=>{
      bench(r,0,.33,3.91,y)
      r.panel(a.tags[y?1:0],0,y+1.5,.029,4.53,2.24)
      lampSign(r,a,2,.04,y+2.09,.089,1.33)
    })
    r.frame(5.383,-18.81,-pi/2,()=>{
      bench(r,0,.31,2.50,y)
      tv(r,a,.23,y+2.145,.14,1.34)
      r.panel(a.tags[1],0,y+1.411,.016,3.63,2.41)
    })
    for(const z of [-17.97,-19.90])r.box(-1.774,y+.443,z,.10,.887,.081,walnut,f.timber)
    r.stop(-1.789,-18.95,.584,2.46,y,true)
    r.box(-1.774,y+.897,-18.95,.58,.071,2.457,oak,15)
  }
  r.person(4.842,-12.9,-pi/2,0,.765)
  r.person(-2.607,-18.88,pi/2,0,.482)
  r.person(4.872,-18.61,-pi/2,0,.482)
  r.person(2.06,-.46,pi,0,.485)
  r.frame(3.019,-.439,pi,()=>bench(r,0,0,3.095,H))
  r.frame(2.567,-3.76,0,()=>table(r,0,0,H))
  r.frame(-.095,-21.21,0,()=>{
    for(const u of [-1.47,1.40]){
      r.box(u,H+1.078,0,1.068,2.16,.071,0x5b281d,f.timber)
      r.box(u,H+1.069,.043,.934,2.048,.029,oak,f.timber)
      r.box(u+.324,H+1.03,.115,.103,.076,.115,brass,f.brass)
      plaque(r,a.rest,u,H+1.625,.085,.58,.256)
      r.stop(u,.06,1.068,.14,H)
    }
  })
  lampSign(r,a,2,.63,2.162,-21.191,1.71)
  r.panel(a.tags[1],.08,1.38,-21.244,5.251,2.574)
  plaque(r,a.special,-1.754,1.72,-21.187,1.17,.55)
  r.frame(-4.056,-12.773,pi/2,()=>{
    tv(r,a,-.973,1.992,0,1.254)
    lampSign(r,a,1,.994,1.95,.04,1.203)
    r.panel(a.tags[0],0,1.412,.01,4.421,2.474)
  })

  darts(r,a)
}
