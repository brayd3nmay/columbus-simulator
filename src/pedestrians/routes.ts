import { random, type City } from '../data.ts'
import { navigation } from '../navigation.ts'

type Point = {x:number; z:number; d:number}
type Walker = {
  coat:number; pants:number; skin:number; hair:number; long:number; pack:number
  height:number; build:number; phase:number; offset:number
  x:number; z:number; yaw:number; cycle:number; distance2:number; dodge:number
}
type Route = {
  points:Point[]; x:number; z:number; radius:number; lane:number
  speed:number; length:number; period:number; walkers:Walker[]
}

const shirts=[0xb01a36,0x8b1a27,0xd32036,0xc3b7a2,0xf3eee5,0x8095ab,0x53664b,0x183857,
  0x283247,0x31323b,0xa5a7ae,0xcd3626,0xd19c2c,0x2a5b66,0x67536f]
const trousers=[0x304866,0x1b293a,0x343942,0x252329,0x5c7693,0x887561,0x403e35]
const skinTones=[0x965932,0xcf885e,0xf6c9a1,0xe5ae83,0x75422c,0xffcdad,0xb47b52]
const hairTones=[0x32221d,0x47291f,0x241c19,0x17171a,0x704026,0x9b6544,0xcba56c]

export function routes(city:City,solids?:(x:number,z:number)=>boolean){
  const seed=random(29608)
  let rng=seed
  const pick=(set:number[])=>set[Math.floor(rng()*set.length)]
  const routes:Route[]=[]
  const {walkable}=navigation(city,solids)
  const occupied=new Set<number>()
  function key(x:number,z:number) {return Math.round(x)*10000+Math.round(z)}
  function post(x:number,z:number){
    for(let u=Math.round(x)-1;u<=Math.round(x)+1;u++)for(let v=Math.round(z)-1;v<=Math.round(z)+1;v++)
      if((u-x)**2+(v-z)**2<1.8**2)occupied.add(key(u,v))
  }
  // Give narrow posts a wider berth than the collision radius; a post can fall
  // between successive samples of a long, straight OSM segment.
  for(const a of solids?[city.lamps]:[city.trees,city.lamps]){
    for(let i=0;i<a.length;i+=3)post(a[i],a[i+1])
  }
  // OSM includes marked crosswalks as footways. Keep the walk loops on dry sidewalks.
  const streets=new Map<number,number[]>()
  const tile=(x:number,z:number)=>Math.floor(x/16)*1024+Math.floor(z/16)
  for(const {p,w,kind} of city.roads){
    if(kind==='service')continue
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z,den=dx*dx+dz*dz
      if(!den)continue
      for(let u=Math.min(x,p[i])-w/2;u<Math.max(x,p[i])+w/2+16;u+=16)
        for(let v=Math.min(z,p[i+1])-w/2;v<Math.max(z,p[i+1])+w/2+16;v+=16){
          const k=tile(u,v)
          if(!streets.has(k))streets.set(k,[])
          streets.get(k)!.push(x,z,dx,dz,den,(w*.5+.4)**2)
        }
    }
  }
  function blocked(x:number,z:number,dx:number,dz:number){
    if(occupied.has(key(x,z)))return true
    if(((x+661)/115)**2+((z+1851)/149)**2<1)return true
    const lines=streets.get(tile(x,z))
    if(lines)for(let j=0;j<lines.length;j+=6){
      const a=x-lines[j],b=z-lines[j+1],u=lines[j+2],v=lines[j+3]
      const t=Math.max(0,Math.min(1,(a*u+b*v)/lines[j+4]))
      if((a-u*t)**2+(b-v*t)**2<lines[j+5])return true
    }
    return !walkable(x+dx,z+dz)||((dx!==0||dz!==0)&&!walkable(x-dx,z-dz))
  }

  function add(points:Point[],lane:number,spacing:number) {
    if(points.length<5)return
    // Leave a turning circle before doors and bollards on either end of an open route.
    points.pop()
    const start=points[1].d
    points.shift()
    for(const p of points)p.d-=start
    const length=points[points.length-1].d
    if(length<16)return
    const period=length*2+2*Math.PI*lane
    const target=length/spacing
    const count=Math.floor(target+rng())
    if(!count)return
    const walkers:Walker[]=[]
    const phase=rng()*period
    for(let j=0;j<count;j++)walkers.push({
      coat:pick(shirts), pants:pick(trousers), skin:pick(skinTones), hair:pick(hairTones),
      long:rng()<.33? .12+rng()*.22:0, pack:rng()<.54?1:0, phase:rng(),
      height:.91+.18*rng(), build:.86+.25*rng(),
      offset:phase+(j+.43*rng())*period/count,
      x:0,z:0,yaw:0,cycle:0,distance2:0,dodge:0,
    })
    const middle=points[Math.floor(points.length/2)]
    let reach=0
    for(const p of points)reach=Math.max(reach,(p.x-middle.x)**2+(p.z-middle.z)**2)
    routes.push({points,x:middle.x,z:middle.z,radius:Math.sqrt(reach)+2,
      length,period,lane,speed:1.12+.49*rng(),walkers})
  }

  // Clip only nearby footways. Distance-based activation keeps startup and main-thread
  // work bounded even when the user jumps across the city via the places menu.
  type Candidate = {p:number[];x:number;z:number;radius:number;length:number;lane:number;spacing:number;seed:number}
  const waiting:Candidate[]=[]
  for(const {p,w,kind,name} of city.paths){
    if(kind!=='footway'&&kind!=='pedestrian'&&kind!=='path')continue
    const x=p[0],z=p[1]
    const shortNorth=z>50&&z<1510&&Math.abs(x-585-z*.157)<96
    const campus=x>-960&&x<465&&z>-2330&&z<-1040
    const core=x>350&&x<1540&&z>1510&&z<3290
    const campusShops=z>-2520&&z<-914&&Math.abs(x-592-z*.155)<69
    const spacing=name==='The Long Walk'?14:campusShops?9:shortNorth?14:campus?43:core?48:200
    if(spacing===200&&seed()>.34)continue
    let radius=0,length=0
    for(let j=2;j<p.length;j+=2){
      radius=Math.max(radius,(p[j]-x)**2+(p[j+1]-z)**2)
      length+=Math.hypot(p[j]-p[j-2],p[j+1]-p[j-1])
    }
    if(length<18)continue
    waiting.push({p,x,z,radius:Math.sqrt(radius),length,lane:Math.min(w*.23,.56),spacing,seed:seed()*4294967296})
  }
  function prepare({p,spacing,lane,seed}:Candidate){
    rng=random(seed)
    let points:Point[]=[],d=0
    for(let i=2;i<p.length;i+=2){
      const dx=p[i]-p[i-2],dz=p[i+1]-p[i-1]
      const length=Math.hypot(dx,dz)
      if(!length)continue
      const steps=Math.ceil(length/.94)
      const offset=(lane+.05)/length
      for(let j=i===2?0:1;j<=steps;j++){
        const a=p[i-2]+dx*j/steps,b=p[i-1]+dz*j/steps
        if(blocked(a,b,dz*offset,-dx*offset)){
          add(points,lane,spacing)
          points=[]
          d=0
          continue
        }
        const tail=points[points.length-1]
        if(tail){
          const dist=Math.hypot(a-tail.x,b-tail.z)
          if(dist<.3)continue
          d+=dist
        }
        points.push({x:a,z:b,d})
      }
    }
    add(points,lane,spacing)
  }
  const queue:Candidate[]=[]
  function nearby(x:number,z:number){
    for(let i=waiting.length-1;i>=0;i--){
      const path=waiting[i]
      if((path.x-x)**2+(path.z-z)**2>(420+path.radius)**2)continue
      waiting[i]=waiting[waiting.length-1]
      waiting.pop()
      queue.push(path)
    }
    if(queue.length){
      const distance=(p:Candidate)=>(p.x-x)**2+(p.z-z)**2
      queue.sort((a,b)=>distance(b)-distance(a))
      let budget=1800
      while(queue.length&&budget>0){
        const path=queue.pop()!
        prepare(path)
        budget-=path.length
      }
    }
    return routes
  }
  return {nearby,clear:(x:number,z:number)=>!blocked(x,z,0,0)}
}

// Travel down the right side of a footway, then make a small semicircle onto its return lane.
// Equal speed and stable spacing on each route keep faster walkers from passing through others.
export function advance(r:Route,time:number,w:Walker){
  const {points,length,lane,period}=r
  const t=(time*r.speed+w.offset)%period
  const reverse=t>=period*.5
  const local=t-(reverse?period*.5:0)
  const d=reverse?Math.max(0,length-local):Math.min(length,local)
  let lo=0,hi=points.length-1
  while(hi-lo>1){
    const mid=(lo+hi)>>1
    if(points[mid].d<d)lo=mid
    else hi=mid
  }
  const a=points[lo],b=points[hi],p=points[lo-1]??a,q=points[hi+1]??b
  const f=(d-a.d)/(b.d-a.d)
  const dx=(1-f)*(b.x-p.x)+f*(q.x-a.x),dz=(1-f)*(b.z-p.z)+f*(q.z-a.z)
  const yaw=Math.atan2(dx,dz)+(reverse?Math.PI:0)+Math.max(local-length,0)/lane
  w.yaw=yaw
  w.x=a.x+(b.x-a.x)*f-lane*Math.cos(yaw)
  w.z=a.z+(b.z-a.z)*f+lane*Math.sin(yaw)
  w.cycle=(time*r.speed/(1.31*w.height)+w.phase)%1
}

export type { Walker }
