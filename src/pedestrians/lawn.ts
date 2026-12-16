import * as T from 'three'
import type { City } from '../data'
import { elevation } from '../elevation'
import { LawnGeometry, Motion, V, frame, type Matrix } from './lawnGeometry'
import { student, drink, pack } from './lawnStudents'
import { frisbee, retriever } from './lawnGames'

// Local anchor points on the lawns between Thompson Library and Orton Hall.
// The optional final value is the darkness at which an early group heads home.
const scenes = [
  [-96,-1600.4, .53, 'friends'],
  [-81,-1603.4, 2.8, 'dog'],
  [-112,-1611.4, 1.1, 'read',.73],
  [-67.1,-1618.6, -.22,'study'],
  [-146,-1593.6, .06, 'study'],
  [-150,-1604.9, 2.2, 'single',.67],
  [-154,-1586.7, 2.7, 'coffee'],
  [-102,-1581.4, .71, 'coffee'],
  [-89,-1636.3, -1.72, 'friends',.79],
  [-42.2,-1624.6, 1.46, 'read'],
  [-47,-1604.8, -1.18, 'friends'],
  [-37,-1639.1, 1.18, 'dog',.69],
  [-127.4,-1633.5, .61, 'read'],
  [-19,-1589, .9, 'study'],
  [1,-1630.5, -1.19, 'coffee',.64],
  [10,-1613, .19, 'study'],
  [24,-1642, .5, 'single'],
  [-93,-1614, .63, 'read'],
] as const

function clearing(city:City,occupied?:(x:number,z:number)=>boolean){
  const lines:number[][]=[]
  for(const {p,w} of city.paths){
    for(let j=2;j<p.length;j+=2){
      if(Math.max(p[j-2],p[j])<-190||Math.min(p[j-2],p[j])>60||
        Math.max(p[j-1],p[j+1])<-1680||Math.min(p[j-1],p[j+1])>-1550)continue
      const dx=p[j]-p[j-2],dz=p[j+1]-p[j-1]
      lines.push([p[j-2],p[j-1],dx,dz,dx*dx+dz*dz||1,w*.5])
    }
  }
  const obstacles:number[][]=[]
  for(const tree of [city.trees,city.lamps])for(let i=0;i<tree.length;i+=3){
    if(tree[i]>-190&&tree[i]<60&&tree[i+1]>-1680&&tree[i+1]<-1550)
      obstacles.push([tree[i],tree[i+1],.94])
  }
  for(const [x,r] of [[-165.72,6.4],[-134.46,6.09],[-17.24,5.65]])obstacles.push([x,-1622.2-.1557*x,r])
  const free=(x:number,z:number,r:number)=>{
    if(Math.abs(z+1622.2+.1557*x)<r+4.1)return false
    for(const [a,b,d] of obstacles)if((x-a)**2+(z-b)**2<(d+r)**2)return false
    for(const [a,b,u,v,den,w] of lines){
      const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/den))
      if((x-a-u*t)**2+(z-b-v*t)**2<(w+r+.46)**2)return false
    }
    if(occupied)for(let i=-r;i<=r;i+=.45)for(let j=-r;j<=r;j+=.45)
      if(i*i+j*j<=r*r&&occupied(x+i,z+j))return false
    return true
  }
  return (x:number,z:number,r:number,range=6)=>{
    for(let d=0;d<=range;d+=.6){
      const steps=Math.ceil(d*10)||1
      for(let j=0;j<steps;j++){
        const a=x+d*Math.cos(j*Math.PI*2/steps),b=z+d*Math.sin(j*Math.PI*2/steps)
        if(!free(a,b,r))continue
        obstacles.push([a,b,r+1.26])
        return [a,b]
      }
    }
  }
}

// Align the footprint of each small group to the ground while preserving its
// vertical axis. Animated joints and the disc use these same world transforms.
function lawnFrame(x:number,z:number,yaw:number){
  const dx=elevation(x+.5,z)-elevation(x-.5,z)
  const dz=elevation(x,z+.5)-elevation(x,z-.5)
  const m=frame(x,elevation(x,z)+.008,z,yaw)
  const e=m.elements
  e[1]=dx*e[0]+dz*e[2]
  e[9]=dx*e[8]+dz*e[10]
  return m
}

function blanket(g:LawnGeometry,space:Matrix,index:number){
  const [base,band,tint]=[
    [0xb3223c,0xf7ead7,0xd16b71],[0x355e72,0xf5e3b9,0x668da4],
    [0xb56139,0xffe4bd,0xb8422a],[0x193f48,0xe8ddac,0x307b7e],
  ][index%4]
  g.box(space,base,0,.009,0,2.28,.015,1.96)
  g.shadow(space,0,0,3.81,3.28,.43)
  if(index%3===0&&g.near){
    for(let i=0;i<12;i++)for(let j=0;j<10;j++){
      if(i%2===0&&j%2===0)continue
      // One small top face per woven check.
      const a=g.position.length/3
      const c=new T.Color(i%2&&j%2?band:tint)
      for(const [x,z] of [[0,0],[0,1],[1,1],[1,0]]){
        g.position.push(...new V((i+x-6)*.184,.018,(j+z-5)*.187).applyMatrix4(space).toArray())
        g.color.push(c.r,c.g,c.b)
        g.bone.push(0)
      }
      g.indices.push(a,a+1,a+2,a,a+2,a+3)
    }
  }else{
    for(const s of [-1,1]){
      g.box(space,band,0,.018,s*.844,2.28,.002,.061)
      g.box(space,tint,0,.018,s*.734,2.28,.003,.099)
      if(g.near)g.box(space,band,0,.018,s*.641,2.28,.004,.019)
    }
  }
  if(g.near)for(const s of [-1,1])for(let i=-8;i<=8;i++)
    g.box(space,band,s*1.167,.012,i*.111,.094+.027*Math.sin(i),.008,.034)
}

function gather(g:LawnGeometry,m:Motion,space:Matrix,kind:typeof scenes[number][3],i:number){
  const local=(x:number,z:number,yaw=0)=>frame(x,.017,z,yaw).premultiply(space)
  const start=i*3
  const laptop=kind==='friends'||kind==='study'
  if(laptop||kind==='read')blanket(g,space,i)
  if(laptop){
    student(g,m,local(-.761,-.275,1.128),start,'laptop')
    student(g,m,local(.704,.487,-2.01),start+1,'sit')
    if(kind==='friends')student(g,m,local(.516,-.624,-.662),start+2,'relax')
    pack(g,local(-.943,.59,.991),i%2?0x643144:0x29435d)
    drink(g,space,-.432,.019,.304)
    drink(g,space,-.023,.019,.342)
    const books=local(-.138,.647,.168)
    g.box(books,0x953832,0,.029,0,.267,.061,.198)
    g.box(books,0xf4e6bd,0,.028,-.004,.249,.045,.205)
    g.box(books,0x3b6a84,.047,.081,.02,.274,.038,.176)
    g.box(books,0xf7eacf,.036,.101,.052,.176,.003,.057)
  }else if(kind==='coffee'){
    student(g,m,local(-.699,-.274,.817),start,'coffee')
    student(g,m,local(.623,-.273,-1.006),start+1,'coffee')
    student(g,m,local(-.076,.733,3.237),start+2,'coffee')
    pack(g,local(.622,.323,1.673),0x2e4c4d)
  }else if(kind==='dog'){
    student(g,m,local(.53,-.325,-.714),start,'sit')
    retriever(g,m,local(-.42,.092,.443),i>6)
    pack(g,local(.831,.478,-.548),0x872f32)
  }else{
    student(g,m,local(-.509,-.19,.089),start,'book')
    if(kind==='read')student(g,m,local(.524,.394,3.256),start+2,'relax')
    pack(g,local(-.134,.713,-.835),0x473c2f)
    drink(g,space,-.954,.019,.161)
  }
}

type Range={a:number;b:number;c:number;d:number}
type Cluster={bounds:T.Sphere;limit:number;near:Range;far:Range;begin:number;end:number;distance:number;level:number}

export function ovalLawn(city:City,occupied?:(x:number,z:number)=>boolean){
  const lawn=new LawnGeometry(),motion=new Motion(),coarse=new Motion()
  const find=clearing(city,occupied)
  const groups:Cluster[]=[]
  function batch(near:boolean,draw:(m:Motion)=>void){
    const a=lawn.indices.length,c=lawn.shadows.length
    lawn.near=near
    draw(near?motion:coarse)
    return {a,b:lawn.indices.length,c,d:lawn.shadows.length}
  }
  function add(x:number,z:number,r:number,limit:number,draw:(m:Motion)=>void){
    const begin=motion.transforms.length
    const near=batch(true,draw),far=batch(false,draw)
    const bounds=new T.Sphere(new V(x,elevation(x,z)+.95,z),r)
    groups.push({bounds,limit,near,far,begin,end:motion.transforms.length,distance:0,level:0})
  }
  const a=find(-100,-1617,1.46),b=find(-79,-1624,1.46)
  if(a&&b){
    const yaw=Math.atan2(b[0]-a[0],b[1]-a[1])
    const left=lawnFrame(a[0],a[1],yaw),right=lawnFrame(b[0],b[1],yaw+Math.PI)
    add((a[0]+b[0])/2,(a[1]+b[1])/2,14,.894,m=>frisbee(lawn,m,left,right))
  }
  scenes.forEach(([x,z,yaw,kind,depart],i)=>{
    const anchor=find(x,z,kind==='single'?1.19:1.87)
    if(!anchor)return
    const space=lawnFrame(anchor[0],anchor[1],yaw)
    add(anchor[0],anchor[1],2.64,depart??.875+(i%4)*.026,m=>gather(lawn,m,space,kind,i))
  })
  const {group,surface,shadows}=lawn.build(motion)
  const original=surface.index!.array.slice(),contacts=shadows.index!.array.slice()
  surface.index!.setUsage(T.DynamicDrawUsage)
  shadows.index!.setUsage(T.DynamicDrawUsage)
  const ordered=groups.slice()
  const center=new V(-83,elevation(-83,-1613),-1613)
  const update=(eye:T.Vector3,frustum:T.Frustum,time:number,darkness:number,budget:number)=>{
    group.visible=darkness<.968&&eye.distanceToSquared(center)<313**2
    if(!group.visible)return
    for(const c of groups)c.distance=eye.distanceToSquared(c.bounds.center)
    ordered.sort((a,b)=>a.distance-b.distance)
    let changed=false
    for(const c of ordered){
      const active=darkness<c.limit&&c.distance<191**2&&frustum.intersectsSphere(c.bounds)
      const {a,b}=c.near
      const level=!active?0:c.distance<38**2&&budget>(b-a)/3?2:budget>(c.far.b-c.far.a)/3?1:0
      if(level!==c.level){c.level=level;changed=true}
      if(!level)continue
      const range=level===2?c.near:c.far
      budget-=(range.b-range.a+range.d-range.c)/3
      for(let i=c.begin;i<c.end;i++)motion.step(i,time)
    }
    // Reuse GPU buffers until a group leaves the frustum or changes detail level.
    if(!changed)return
    let i=0,j=0
    for(const group of groups){
      if(!group.level)continue
      const {a,b,c,d}=group.level===2?group.near:group.far
      surface.index!.array.set(original.subarray(a,b),i)
      shadows.index!.array.set(contacts.subarray(c,d),j)
      i+=b-a
      j+=d-c
    }
    if(i){
      surface.index!.clearUpdateRanges()
      surface.index!.addUpdateRange(0,i)
      surface.index!.needsUpdate=true
      shadows.index!.needsUpdate=true
    }
    surface.setDrawRange(0,i)
    shadows.setDrawRange(0,j)
  }
  surface.setDrawRange(0,0)
  shadows.setDrawRange(0,0)
  return {group,update}
}
