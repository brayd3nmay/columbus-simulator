import { Room, pi } from '../shop/room'
import { theme } from '../shop/theme'
import { finish as f } from '../shop/light'

export const storey=3.12
export const iron=0x282127, oak=0xa56439, walnut=0x633420, brick=0x9d4933, brass=0xd4a05d

// Coordinates in metres from the Frambes Ave entrance of OSM building
// a961480500. The patio occupies the eastern return of the L-shaped lot.
const main=[[-4.15,5.50,-16.3,0],[-5.95,-4,-16.3,-8.60],[-3.10,5.50,-21.35,-16.25]]
const yard=[2.42,14.4,-28.98,-21.30]
const landing=[2.42,5.5,-28.98,-21.30]
const contains=([l,r,b,t]:number[],x:number,z:number)=>x>=l&&x<=r&&z>=b&&z<=t

type Stair={x:number,z:number,dx:number,dz:number,length:number}
export const stairs: Stair[]=[
  {x:4.52,z:-1.47,dx:0,dz:-1,length:5.26},
  {x:-4.91,z:-15.36,dx:0,dz:1,length:5.39},
  {x:10.90,z:-27.65,dx:-1,dz:0,length:5.4},
]
const blockers=()=>[] as {x:number,z:number,w:number,d:number}[]

export class Pub extends Room {
  private obstruction=[blockers(),blockers()]
  constructor(){
    super(theme({name:'Out-R-Inn',kind:'Bar',accent:'#9b2030'}))
  }
  stop(x:number,z:number,w:number,d:number,y=0,shadow=false){
    const center=this.position(x,z)
    const u=this.position(x+1,z)
    const a=Math.abs(u.x-center.x),b=Math.abs(u.z-center.z)
    this.obstruction[y>1?1:0].push({...center,w:(w*a+d*b)*.5+.215,d:(d*a+w*b)*.5+.215})
    if(shadow)this.shadow(x,z,w*1.28+.49,d*1.28+.49,y+.009)
  }
  wallAt(x:number,z:number,w:number,d:number,y=0,color=walnut,s=f.timber,h=storey-.14){
    this.box(x,y+h*.5,z,w,h,d,color,s)
    this.stop(x,z,w,d,y)
  }
  plank(x:number,z:number,width:number,depth:number,y:number){
    this.box(x,y-.055,z,width,.11,depth,0xb17b50,f.floor)
    if(y>0)this.box(x,y-.13,z,width,.04,depth,0x785441,f.plaster)
  }
  person(x:number,z:number,yaw:number,y=0,seat=0,staff=false){
    this.guest(x,z,yaw,seat?seat+y:undefined,staff,y)
    if(!staff)this.stop(x,z,.51,.55,y)
  }
  floorAt(x:number,z:number,y=0){
    for(const v of stairs){
      const across=(x-v.x)*v.dz-(z-v.z)*v.dx
      const along=(x-v.x)*v.dx+(z-v.z)*v.dz
      if(Math.abs(across)<.83&&along>=0&&along<=v.length)return storey*along/v.length
    }
    return y>storey*.5?storey:0
  }
  walk(x:number,z:number,y=0){
    const h=this.floorAt(x,z,y)
    if(Math.abs(h-y)>.33)return false
    for(const v of stairs){
      const side=Math.abs((x-v.x)*v.dz-(z-v.z)*v.dx)
      const d=(x-v.x)*v.dx+(z-v.z)*v.dz
      if(d<-.16||d>v.length+.16||side>1.04)continue
      if(side>.54)return false
      if(d<.01&&y>1||d>v.length-.01&&y<1)return false
      if(d>=0&&d<=v.length)return true
    }
    const upper=h>1
    if(!main.some(rect=>contains(rect,x,z))&&!contains(upper?landing:yard,x,z))return false
    return !this.obstruction[upper?1:0].some(b=>Math.abs(x-b.x)<b.w&&Math.abs(z-b.z)<b.d)
  }
  area(x:number,z:number,y=0){
    if(y>.02&&y<storey-.02)return z< -21?'Patio stairs':'Stairs'
    if(y>1){
      if(z< -21.3)return 'Patio balcony'
      if(z< -16.31)return 'Upstairs landing'
      if(z< -9.0)return 'Upstairs billiards'
      return x<.8?'Darts':'Upstairs'
    }
    if(z< -21.3)return x>11?'Outdoor bar':'Back patio'
    if(z< -16.3)return 'Back room'
    if(z< -9.0)return 'Pool room'
    return x>1.17?'Front room':'Main bar'
  }
}

// Two indoor flights and the open metal stair at the patio. Walking uses
// the continuous pitch of each run to avoid bouncing at every tread.
export function flights(r:Pub){
  for(const [i,v] of stairs.entries()){
    const exterior=i===2
    r.frame(v.x,v.z,Math.atan2(v.dx,v.dz),()=>{
      const n=18,run=v.length/n,rise=storey/n
      const post=exterior?iron:walnut
      for(let j=0;j<n;j++){
        const y=rise*(j+1),z=run*(j+.5)
        r.box(0,y-.024,z,1.57,.048,run+.012,exterior?0x53606a:oak,exterior?f.brass:f.timber)
        if(!exterior)r.box(0,y-rise*.5,z-.11,1.54,rise,.052,walnut,f.timber)
        r.box(0,y+.002,z-.131,1.54,.009,.025,exterior?0xa4a2a1:0xd69d64)
      }
      for(const sign of [-1,1]){
        const x=sign*.784
        const step=(a:number,b:number)=>r.rod(x,a,.02,x,a+storey,v.length,b,post,f.timber)
        step(-.10,.085)
        step(.99,.044)
        if(exterior)step(.47,.025)
        else r.box(x,storey*.49,v.length*.5,.09,storey-.06,v.length,0x793f27,f.timber)
        for(let j=0;j<=n;j+=exterior?3:1){
          const y=j*rise
          r.box(x,y+.43,j*run,.048,1.11,.048,post,f.timber)
        }
        if(exterior)continue
        r.rod(x,storey+.96,0,x,storey+.96,v.length,.048,post,f.timber)
        for(let j=0;j<6;j++)r.box(x,storey+.47,j*v.length/6,.065,1.04,.065,post,f.timber)
      }
      if(exterior)return
      r.box(0,storey+.985,0,1.58,.097,.097,post,f.timber)
      for(let j=0;j<=6;j++)r.box(-.75+j*.25,storey+.49,0,.07,1,.06,post,f.timber)
      r.stop(0,0,1.6,.1,storey)
    })
  }
}

export function guard(r:Pub,x:number,z:number,len:number,alongZ=false){
  r.frame(x,z,alongZ?pi/2:0,()=>{
    r.stop(0,0,len,.09,storey)
    for(const h of [.12,.97])r.box(0,storey+h,0,len,.08,.12,walnut,f.timber)
    const n=Math.ceil(len/.16)
    for(let j=0;j<=n;j++){
      const w=j%6?.028:.092
      r.box(len*(j/n-.5),storey+.536,0,w,1.06,w,j%6?iron:oak,f.timber)
    }
  })
}
