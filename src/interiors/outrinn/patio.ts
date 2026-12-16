import { pi } from '../shop/room'
import { finish as f } from '../shop/light'
import { guard, type Pub, iron, oak, walnut, storey as H } from './plan'
import { lampSign, type Art, tv, plaque } from './art'
import { stock, mug } from './bar'
import { bench } from './games'

function picnic(r:Pub,x:number,z:number){
  r.frame(x,z,0,()=>{
    r.stop(0,0,1.52,2.45,0,true)
    for(let i=-2;i<=2;i++)r.box(i*.157,.785,0,.15,.064,2.423,0x98623e,f.timber)
    for(const s of [-1,1]){
      r.box(s*.635,.461,0,.296,.064,2.422,oak,f.timber)
      for(const u of [-.788,.788]){
        r.box(s*.328,.38,u,.101,.847,.122,walnut,f.timber).rotateZ(s*.55)
        r.box(0,.376,u,1.48,.087,.112,walnut,f.timber)
      }
      mug(r,.226*s,.819,.693*s,s>0?0xf8ede0:0x992322)
    }
  })
}

function garland(r:Pub,x:number,z:number,span:number){
  let y=3.62
  const n=14
  for(let i=1;i<=n;i++){
    const t=3.62-.72*Math.sin(pi*i/n)
    const u=x+span*i/n
    r.rod(u-span/n,y,z,u,t,z,.012,iron)
    r.cyl(u,t-.05,z,.027,.096,iron)
    r.ball(u,t-.128,z,.046,.067,.046,0xffde91,f.glow)
    r.halo(u,t-.134,z+.041,.52,.52,0xffb64a)
    r.halo(u,t-.134,z-.041,.52,.52,0xffb64a,pi)
    y=t
  }
}

export function patio(r:Pub,a:Art){
  r.plank(8.41,-25.184,12.0,7.585,0)
  r.plank(3.965,-25.184,3.095,7.585,H)
  // Western boundary, north fence, and the sheltered service counter.
  r.wallAt(2.42,-25.19,.158,7.67,0,0x714531,f.timber,2.39)
  r.wallAt(8.398,-28.963,12.12,.146,0,0x734b31,f.timber,2.35)
  r.wallAt(14.38,-25.156,.16,7.685,0,walnut,f.timber,3.42)
  r.wallAt(9.91,-21.364,8.98,.168,0,walnut,f.timber,2.46)
  for(const z of [-28.833,-21.493]){
    const start=z< -24?2.51:5.26
    for(const h of [.27,1.08,2.18])r.box((14.38+start)/2,h,z,14.38-start,.119,.121,0x583421,f.timber)
    for(let i=0;i<=6;i++)r.box(start+(14.38-start)*i/6,1.28,z,.108,2.53,.11,walnut,f.timber)
  }
  for(const z of [-22.44,-25.77]){
    for(const x of [5.51,11.87]){
      r.box(x,1.819,z,.119,3.63,.13,iron,f.polish)
      r.stop(x,z,.119,.13)
    }
    garland(r,5.51,z,6.36)
  }
  guard(r,3.97,-28.84,2.99)
  guard(r,2.514,-25.19,7.47,true)
  guard(r,5.461,-24.14,5.376,true)
  guard(r,5.461,-28.659,.406,true)
  for(const u of [3.09,4.54]){
    r.box(u,H+1.57,-25.2,.073,3.14,.061,iron)
    r.stop(u,-25.2,.073,.061,H)
  }
  r.box(3.905,H+3.167,-25.19,3.145,.099,7.615,0x683f30,f.timber)
  r.frame(2.55,-25.25,pi/2,()=>{
    bench(r,-.5,.339,4.30)
    r.panel(a.tags[1],-.15,1.32,.021,5.713,1.83)
    tv(r,a,-.686,1.79,.111,1.4)
  })
  r.frame(14.27,-24.397,-pi/2,()=>{
    r.stop(0,1.017,4.58,2.14)
    r.box(0,.483,1.70,4.427,.978,.539,oak,f.timber)
    r.box(0,1.04,1.73,4.515,.11,.701,0x9a5f37,15)
    r.box(0,3.277,1.289,5.68,.16,2.48,walnut,f.timber)
    r.box(0,2.287,.19,4.32,.78,.149,walnut,f.timber)
    for(const s of [-1,1]){
      tv(r,a,s*1.097,2.327,.376,1.32)
      stock(r,s*1.047,.31,1.277,13)
      r.box(s*2.15,1.63,1.62,.13,3.27,.13,walnut,f.timber)
    }
    lampSign(r,a,1,0,2.921,.218,.843)
    plaque(r,a.house,0,.527,1.997,1.473,.66)
    r.person(.206,.973,.24,0,0,true)
  })
  picnic(r,6.95,-24.257)
  picnic(r,9.846,-24.257)
  r.person(6.324,-24.917,pi/2,0,.49)
  r.person(7.60,-24.482,-pi/2,0,.49)
  r.person(10.49,-23.733,-pi/2,0,.49)
  r.stop(8.872,-21.578,2.115,.058)
  r.frame(8.872,-21.579,pi,()=>plaque(r,a.game,0,1.508,0,2.058,.897))
  // A handful of nearby facades behind the enclosed deck. The long
  // building paralleling its north edge is Wilson Place.
  r.box(2,6,-36.8,32,13,10,0xb16b51,17)
  r.box(-5.81,3.78,-25.97,10.7,8.2,8.51,0x906147,17)
  r.box(20.52,4,-25.66,9.46,9,14,0xbe8358,17)
  for(let i=0;i<10;i++){
    const x=-10+i*2.93
    for(const y of [3.16,6.06,8.96,11.86]){
      r.box(x,y,-31.665,1.743,1.92,.2,0xd5b49c,17)
      for(const j of [-1,1])r.box(x+j*.409,y,-31.54,.76,1.72,.066,i%4?0x45728b:0xd4c798,i%4?21:18)
      r.box(x,y+.15,-31.491,1.64,.042,.043,0xb39072,17)
    }
  }
  // Side windows, roof caps and the edge of Frambes Avenue.
  for(const x of [-.358,15.669]){
    const s=x<0?1:-1
    r.box(x,8.11,-25.95,.55,.37,8.68,0x655349,17)
    for(const z of [-28.53,-25.71,-22.89]){
      for(const y of [1.61,4.18,6.85]){
        r.box(x+s*.047,y,z,.113,1.72,1.68,0xddc5a2,17)
        for(const j of [-1,1]){
          r.box(x+s*.145,y,z+j*.409,.086,1.61,.74,0x457085,j*y>4?18:21)
          r.box(x+s*.192,y+.12,z+j*.409,.044,.043,.752,0xb6977a,17)
        }
      }
    }
  }
  r.box(10.61,3.676,-10.21,10.21,8.25,14.96,0x9c6347,17)
  for(const y of [1.77,4.43,6.79])for(const x of [6.67,9.25,11.86,14.51]){
    r.box(x,y,-17.732,1.51,1.71,.111,0xd1bb94,17)
    r.box(x,y,-17.81,1.347,1.57,.067,0x507283,x>12?18:21)
    r.box(x,y+.12,-17.853,1.38,.049,.05,0xb59781,17)
  }
  r.box(26.67,6.37,-22.4,10.19,13.406,11.624,0xad8059,17)
  r.box(6.37,12.51,-31.59,25,.54,.97,0xc3c1b1,17)
}
