import { MathUtils, Vector3 } from 'three'
import { elevation } from './elevation.ts'
type Surface=(x:number,z:number,margin?:number)=>number

// Move along the camera boom, preserving the angle and focus precisely. The
// ideal orbit can run through the tower across the street or end inside the
// landmark itself. In the first case shorten the boom, in the second move just beyond the nearest wall or rise over the roof.
export function clearOrbit(focus:Vector3,eye:Vector3,surface:Surface,preferred?:number) {
  const length=eye.distanceTo(focus)
  if(!length)return eye
  const dx=(eye.x-focus.x)/length,dy=(eye.y-focus.y)/length,dz=(eye.z-focus.z)/length
  const minimum=4
  const ideal=Math.max(minimum,length)
  const fits=(d:number,r:number)=>focus.y+dy*d>=surface(focus.x+dx*d,focus.z+dz*d,r)
  let d=MathUtils.clamp(preferred??ideal,minimum,ideal)
  const step=1.25
  // Leave room for the near plane, including wide fields of view.
  if(!fits(d,2.1)){
    const limit=Math.max(minimum,Math.min(ideal*.32,40))
    for(;d>limit;d-=step)if(fits(d,2.3))break
    if(d<=limit||!fits(d,1.9)){
      d=ideal
      // Never chase an upward sight line through a whole city block.
      const maxReach=ideal+Math.min(24,ideal*.55)
      while(d<maxReach&&!fits(d,2.1))d+=step
      if(d>=maxReach)d=ideal
    }
  }
  eye.set(focus.x+d*dx,focus.y+d*dy,focus.z+d*dz)
  eye.y=Math.max(eye.y,surface(eye.x,eye.z,1.5))
  return eye
}

// Sweep the camera body between consecutive safe poses too. A rapid
// horizontal drag must not cut across a corner, even on a slow frame.
export function approachOrbit(eye:Vector3,goal:Vector3,dt:number,radius:number,surface:Surface){
  const delta=eye.distanceTo(goal)
  if(dt<=0||delta<.0001)return eye.copy(goal)
  const speed=(Math.max(14,radius)*2.8+12)*dt
  const amount=Math.min(1,speed/delta)
  const dx=(goal.x-eye.x)*amount,dz=(goal.z-eye.z)*amount
  const dy=(goal.y-eye.y)*amount
  const length=Math.hypot(dx,dz)
  const steps=Math.max(1,Math.ceil(length/1.1))
  const y=eye.y
  for(let i=1;i<=steps;i++){
    const a=eye.x+dx/steps,b=eye.z+dz/steps
    const top=y+dy*i/steps
    if(top<300){
      const roof=surface(a,b,1.4)
      if(top<roof){
        // Hold clear of the facade while rounding the corner or climbing.
        eye.y=Math.max(eye.y,Math.min(roof+1.8,y+speed))
        return eye
      }
    }
    eye.set(a,top,b)
  }
  return eye
}

export type Route = {
  from: Vector3
  to: Vector3
  rise: number
  cruise: number
}

// Reserve a smooth climb and descent when a direct arc would hit a roof.
// Building checks are made when a destination changes, never by drawing
// the scene a second time or raycasting thousands of meshes every frame.
export function route(from:Vector3,to:Vector3,surface:Surface):Route {
  const length=from.distanceTo(to)
  const rise=Math.min(length*.22,450)
  const count=Math.ceil(Math.hypot(to.x-from.x,to.z-from.z)/1.2)
  let cruise=0
  for(let i=1;i<count;i++){
    const s=i/count
    const y=MathUtils.lerp(from.y,to.y,s)+Math.sin(Math.PI*s)*rise
    if(y>300)continue
    const required=surface(MathUtils.lerp(from.x,to.x,s),MathUtils.lerp(from.z,to.z,s),1.45)
    if(required>y+.02)cruise=Math.max(cruise,required+5)
  }
  if(cruise)cruise=Math.max(cruise,from.y,to.y)+Math.min(100,rise*.38)
  return {from,to,rise,cruise}
}

export function travelAlong(path:Route,t:number,eye:Vector3){
  const {from,to,rise,cruise}=path
  const s=MathUtils.smoothstep(t,0,1)
  if(cruise){
    eye.lerpVectors(from,to,MathUtils.smootherstep(t,.22,.78))
    const y=t<.5?from.y:to.y
    eye.y=MathUtils.lerp(y,cruise,MathUtils.smoothstep(Math.min(t,1-t),0,.22)) + Math.sin(s*Math.PI)*rise
  }else{
    eye.lerpVectors(from,to,s)
    eye.y+=Math.sin(Math.PI*s)*rise
  }
}

// A camera placed a fixed distance from a shop door can wind up behind
// another building in a narrow alley. Check the centre and both ends of the
// fascia, preferring a slight angle when the whole sign is visible.
export function storefrontView(front:number[],surface:Surface){
  const [x,z,nx,nz,width]=front
  const pos=(forward:number,right:number)=>[x+nx*forward+nz*right,z+nz*forward-nx*right]
  const edge=Math.max(.65,width*.39)
  const signHeight=elevation(x,z)+2.92
  for(const d of [Math.max(12,width*1.44),10,8,6,4.1,3.25]){
    for(const side of [.23,0,-.23,.46,-.46]){
      const [a,b]=pos(d,side*d)
      const y=Math.max(signHeight,elevation(a,b)+2.92)+d*.085
      if(surface(a,b,2.15)>y)continue
      let clear=true
      for(const sign of [0,-edge,edge]){
        for(let depth=1.14;depth<d;depth+=1.14){
          const [u,v]=pos(depth,MathUtils.lerp(sign,d*side,depth/d))
          if(surface(u,v,.25)>MathUtils.lerp(signHeight,y,depth/d)){clear=false;break}
        }
        if(!clear)break
      }
      if(clear)return new Vector3(a,y,b)
    }
  }
  return null
}
