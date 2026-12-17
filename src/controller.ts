import { approachOrbit, clearOrbit, storefrontView, route, travelAlong, type Route } from './camera-path.ts'
import { directory, streetDoors, shopEntrance, isBuckeyeDonuts } from './directory.ts'
import { elevation } from './elevation.ts'
import { fieldSpawn, type Match } from './field.ts'
import { Tour } from './tour.ts'
import * as T from 'three'
import type { City } from './data.ts'
import { halfLength, halfWidth } from './data.ts'
import { navigation, onField, type Obstacles } from './navigation.ts'
import { approaches } from './approaches.ts'
import { interiors, near, places, stadium, type Place, type Room } from './places.ts'
import type { Interior } from './interiors/types'

export type Mode='Orbit'|'Fly'|'Walk'
const clamp=T.MathUtils.clamp
const tau=2*Math.PI
function shortest(angle:number) {
  return T.MathUtils.euclideanModulo(angle+Math.PI,tau)-Math.PI
}
const rooms:Record<Room,()=>Promise<{createInterior():Interior}>>={
  overlook:()=>import('./interiors/overlook'),
  convention:()=>import('./interiors/convention'),
  sel:()=>import('./interiors/sel'),
  cosi:()=>import('./interiors/cosi'),
  theatre:()=>import('./interiors/theatre'),
  market:()=>import('./interiors/market'),
  orton:()=>import('./interiors/orton'),
  union:()=>import('./interiors/union'),
  rotunda:()=>import('./interiors/rotunda'),
  thompson:()=>import('./interiors/thompson')
}
const shopRooms={
  donuts:()=>import('./interiors/buckeyeDonuts'),
  outrinn:()=>import('./interiors/outrinn'),
  newport:()=>import('./interiors/newport'),
  ethyl:()=>import('./interiors/ethyl')
}
const cache=new Map<Room,Interior>()
const zero=()=>({x:0,y:0})
type Flight=Route&{elapsed:number;duration:number;yaw:number;pitch:number;fov:number}

export class Controller {
  camera=new T.PerspectiveCamera(49,1,.4,12500)
  mode:Mode='Orbit'
  place:Place|null=stadium
  room:Interior|null=null
  field=false
  busy=false
  onDoor?:(p:Place)=>void
  onTravel?:(x:number,z:number)=>void
  auto=false
  tour?:Tour
  suspended=false
  keys=new Set<string>()
  move=zero()
  yaw=0
  pitch=0
  distance=0
  focus=new T.Vector3()
  zoom=1
  readonly directory
  private street
  private nav
  private floor=0
  private targetYaw=0
  private targetPitch=0
  private targetDistance=0
  private boom=Infinity
  private flySpeed=1
  private velocity=new T.Vector3()
  private flight?:Flight
  private walkAngle=0
  private walkBob=0
  private returnPoint?:{x:number;z:number;yaw:number}
  private vehicle?:(x:number,z:number)=>boolean
  readonly match?:Match
  constructor(data:City,occupied?:Obstacles,vehicle?:(x:number,z:number)=>boolean,match?:Match) {
    this.match=match
    this.vehicle=vehicle
    this.nav=navigation(data,occupied)
    const sites=approaches(data,this.nav)
    this.directory=directory(data,sites)
    this.street=streetDoors(this.directory.venues,this.nav.walkable,sites.inRoad)
    this.camera.rotation.order='YXZ'
    this.resize()
    this.go(stadium,true)
  }
  get inside(){return !!this.room||this.field}
  get libraryFloor(){
    if(!this.room)return
    if(this.place?.room==='overlook')return interiors.find(p=>p.room==='thompson')
    if(this.place?.room==='thompson')return interiors.find(p=>p.room==='overlook')
  }
  get anchor(){return this.mode==='Orbit'?this.focus:this.camera.position}
  get moving(){return !!this.flight}
  get location(){
    return this.tour?.name??this.place?.name??near(this.anchor.x,this.anchor.z)
  }
  get zone(){
    const {x,z}=this.camera.position
    if(this.place?.room==='shop'&&this.room&&!this.place.venueRoom)return 'Illustrative interior'
    return this.room?.zone(x,z,this.floor)??(this.field?'The Game · November 28, 2026':this.place?.category?this.place.district:'')
  }
  get entrance(){
    if(this.tour||this.inside||this.flight||this.busy||this.mode==='Fly')return null
    if(this.mode==='Orbit'&&this.place?.parent)return this.place.parent
    if(this.mode==='Orbit'&&this.place?.room)return this.place
    const {x,y,z}=this.anchor
    if(y-elevation(x,z)>40)return null
    if(this.mode==='Walk'){
      let closest:Place|null=null,best=8.3
      for(const p of this.street(x,z)){
        const [a,b,nx,nz]=shopEntrance(p.business!)!
        const dx=x-a,dz=z-b
        const distance=Math.hypot(dx,dz)
        const facing=dx*Math.sin(this.yaw)+dz*Math.cos(this.yaw)
        if(distance<best&&dx*nx+dz*nz>.1&&(facing>.48*distance||distance<1.9)){
          closest=p;best=distance
        }
      }
      if(closest)return closest
      if(this.place?.room&&this.place.room!=='shop'&&this.entranceNear(this.place,x,z))return this.place
    }
    for(const p of interiors){
      if(p.doors!.some(([a,b])=>Math.hypot(x-a,z-b)<(this.mode==='Walk'?26:38)))return p
    }
    return null
  }
  private get fov(){
    const ratio=this.camera.aspect
    return (this.mode==='Orbit'?clamp(49+Math.max(0,1.45-ratio)*33,49,84):this.mode==='Walk'?68:62)/this.zoom
  }
  resize(){
    this.camera.aspect=innerWidth/innerHeight
    this.camera.fov=this.fov
    this.camera.updateProjectionMatrix()
  }
  clear(){
    this.move=zero()
    this.keys.clear()
    this.velocity.setScalar(0)
  }
  private pose(){
    const d=this.distance*Math.cos(this.pitch)
    return new T.Vector3(this.focus.x+Math.sin(this.yaw)*d,this.focus.y-Math.sin(this.pitch)*this.distance,this.focus.z+Math.cos(this.yaw)*d)
  }
  private travel(destination:T.Vector3,instant=false){
    this.auto=false
    this.tour=undefined
    this.clear()
    this.zoom=1
    this.walkBob=0
    this.flySpeed=1
    this.boom=Infinity
    if(this.mode==='Orbit')clearOrbit(this.focus,destination,this.nav.airspace)
    if(this.mode==='Fly')destination.y=Math.max(destination.y,this.nav.airspace(destination.x,destination.z))
    if(!this.room){
      const target=this.mode==='Orbit'?this.focus:destination
      this.onTravel?.(target.x,target.z)
    }
    const previous=this.camera.position.clone()
    const d=previous.distanceTo(destination)
    const underRoof=previous.y+.1<this.nav.airspace(previous.x,previous.z,.4)
      ||destination.y+.1<this.nav.airspace(destination.x,destination.z,.4)
    const immediate=instant||underRoof||matchMedia('(prefers-reduced-motion: reduce)').matches
    this.flight=immediate?undefined:{
      ...route(previous,destination,this.nav.airspace),elapsed:0,duration:clamp(.65+Math.sqrt(d)/48,.65,2.24),
      yaw:this.camera.rotation.y,pitch:this.camera.rotation.x,fov:this.camera.fov
    }
    if(immediate)this.camera.position.copy(destination)
    this.targetYaw=this.yaw
    this.targetPitch=this.pitch
    this.targetDistance=this.distance
    this.update(0)
  }
  toggleTour(){
    if(this.busy||this.inside)return
    if(this.tour){
      const name=this.tour.name
      if(this.flight){this.go(stadium,true);return}
      this.tour=undefined
      this.place=places.find(p=>p.name===name)??null
    }else{
      const start=new T.Vector3(...stadium.eye)
      start.y+=elevation(stadium.target[0],stadium.target[2])
      this.go(stadium,this.camera.position.distanceTo(start)<1)
      this.tour=new Tour()
    }
  }
  private closeRoom(){
    this.room?.setAudio?.(false)
    this.room?.dispose?.()
    // Generated shops contain a unique sign and can number in the thousands.
    // Only the small set of hand-built landmarks is cached between visits.
    if(this.place?.room==='shop'&&this.room){
      const disposable=new Set<{dispose():void}>()
      this.room.scene.traverse(obj=>{
        if(!(obj instanceof T.Mesh))return
        if(obj instanceof T.InstancedMesh)disposable.add(obj)
        disposable.add(obj.geometry)
        for(const mat of [obj.material].flat()){
          disposable.add(mat)
          for(const value of Object.values(mat))if(value instanceof T.Texture)disposable.add(value)
          if(mat instanceof T.ShaderMaterial){
            for(const param of Object.values(mat.uniforms))if(param.value instanceof T.Texture)disposable.add(param.value)
          }
        }
      })
      for(const item of disposable)item.dispose()
    }
    this.room=null
    if(this.field&&this.match?.clock.paused)this.match.clock.toggle()
    this.field=false
  }
  go(place:Place,instant=false){
    if(this.busy&&!this.inside)return
    const reset=this.inside
    this.closeRoom()
    this.mode='Orbit'
    this.place=place
    this.focus.set(...place.target)
    const grade=elevation(this.focus.x,this.focus.z)
    this.focus.y+=grade
    const vantage=place.business?.front&&!isBuckeyeDonuts(place.business)
      ?storefrontView(place.business.front,this.nav.airspace):null
    const eye=vantage??new T.Vector3(...place.eye)
    if(!vantage)eye.y+=grade
    const offset=eye.clone().sub(this.focus)
    this.yaw=Math.atan2(offset.x,offset.z)
    this.pitch=-Math.atan2(offset.y,Math.hypot(offset.x,offset.z))
    this.distance=offset.length()
    this.travel(eye,instant||reset)
  }
  locate(x:number,z:number){
    const reset=this.inside
    this.closeRoom()
    this.mode='Orbit'
    this.place=null
    this.focus.set(x,elevation(x,z)+7,z)
    this.pitch=-.77
    this.distance=260
    this.travel(this.pose(),reset)
  }
  private sidewalk(x:number,z:number,outside=false){
    const front=this.place?.business&&shopEntrance(this.place.business)
    if(front&&!outside){
      const [a,b,nx,nz]=front
      const end=(x-a)*nx+(z-b)*nz
      // Land on the door side of a passing vehicle. A radial search from
      // the lane can displace the player in front of a neighbouring shop.
      if(end>1.6&&end<7&&Math.abs((x-a)*nz-(z-b)*nx)<.12){
        let limit=end
        if(this.vehicle)for(let d=1.68;d<end+.08;d+=.08){
          if(!this.vehicle(a+nx*d,b+nz*d))continue
          limit=Math.max(1.65,d-.2)
          break
        }
        // A tree or a railing can narrow the last part of the sidewalk.
        // Preserve the line to this door when moving closer to find room.
        for(let d=limit;d>=1.6;d-=.16){
          const u=a+nx*d,v=b+nz*d
          if(this.nav.canArrive(u,v,false,this.vehicle))return {x:u,z:v}
        }
      }
    }
    return this.nav.landing(x,z,this.vehicle,outside)
  }
  recover(){
    if(this.busy||this.mode!=='Walk'||this.inside)return
    const eye=this.camera.position
    const {x,z}=this.nav.landing(eye.x,eye.z,this.vehicle,true,true)
    this.yaw=Math.atan2(x-eye.x,z-eye.z)
    this.pitch=.04
    this.floor=0
    this.place=null
    this.travel(new T.Vector3(x,1.68+elevation(x,z),z),true)
  }
  change(mode:Mode,instant=false){
    if(this.inside||this.busy)return
    if(mode===this.mode){
      if(mode==='Orbit')this.auto=!this.auto
      return
    }
    const eye=this.camera.position.clone()
    this.yaw=this.camera.rotation.y
    this.pitch=this.camera.rotation.x
    if(mode==='Walk'){
      let x=this.anchor.x,z=this.anchor.z
      if(this.place&&this.mode==='Orbit'){
        const [a,b,c,d]=this.place.walk
        x=a;z=b
        this.yaw=Math.atan2(a-c,b-d)
      }
      const land=this.sidewalk(x,z,!this.place||this.mode!=='Orbit')
      eye.set(land.x,1.68+elevation(land.x,land.z),land.z)
      this.pitch=this.place?.name==='Mirror Lake'?-.12:this.place?.room ? .18 : .045
      if(this.place?.category==='Greek'){
        const [,,a,b]=this.place.walk
        const rise=elevation(a,b)-elevation(land.x,land.z)+2.5
        this.pitch=clamp(Math.atan2(rise,Math.hypot(a-land.x,b-land.z)),.05,.34)
      }
      this.floor=0
    }else if(mode==='Orbit'){
      if(this.mode==='Walk'&&this.place){
        this.go(this.place)
        return
      }
      this.distance=clamp((eye.y-elevation(eye.x,eye.z))/Math.max(.23,-Math.sin(this.pitch)),80,1300)
      this.pitch=clamp(this.pitch,-1.42,-.36)
      this.focus.set(eye.x-Math.sin(this.yaw)*this.distance*Math.cos(this.pitch),Math.max(0,eye.y+this.distance*Math.sin(this.pitch)),eye.z-Math.cos(this.yaw)*this.distance*Math.cos(this.pitch))
      this.constrain(this.focus)
      eye.copy(this.pose())
    }else if(this.mode==='Walk'){
      eye.y+=14
      this.pitch=-.15
    }
    this.mode=mode
    this.travel(eye,instant)
  }
  async enter(p:Place){
    if(p.parent)p=p.parent
    if(!p.room||this.busy||(this.inside&&p!==this.libraryFloor))return
    this.busy=true
    this.clear()
    const room=p.room
    try {
      let interior:Interior|null=null
      if(room==='shop'){
        if(p.venueRoom){
          interior=(await shopRooms[p.venueRoom]()).createInterior()
        }else{
          const factory=await import('./interiors/shop')
          interior=factory.createInterior(p.business!)
        }
      }else if(room!=='field'){
        if(!cache.has(room))cache.set(room,(await rooms[room]()).createInterior())
        interior=cache.get(room)!
      }
      const eye=this.camera.position
      // Changing floors must not replace the outdoor doorway with room coordinates.
      if(!this.inside)this.returnPoint=this.mode==='Walk'&&this.entranceNear(p,eye.x,eye.z)?{x:eye.x,z:eye.z,yaw:this.yaw+Math.PI}:undefined
      this.room=interior
      this.field=room==='field'
      this.mode='Walk'
      this.place=p
      if(this.field)this.match?.clock.reset()
      const spawn=interior?.spawn??fieldSpawn
      this.pitch=spawn.pitch??0
      this.yaw=spawn.yaw
      this.floor=interior?.floor?.(spawn.x,spawn.z,spawn.floor??0)??spawn.floor??0
      this.travel(new T.Vector3(spawn.x,1.68+this.floor+(this.field?elevation(spawn.x,spawn.z):0),spawn.z),true)
    }finally{
      this.busy=false
    }
  }
  private entranceNear(p:Place,x:number,z:number) {
    if(p.room==='shop')return p.doors?.some(([a,b])=>Math.hypot(x-a,z-b)<9)
    const [sx,sz]=p.walk
    const start=Math.min(...p.doors!.map(([a,b])=>Math.hypot(sx-a,sz-b)))
    return p.doors?.some(([a,b])=>Math.hypot(x-a,z-b)<26||
      (Math.hypot(x-sx,z-sz)<start&&Math.hypot(x-a,z-b)<start+1.5))
  }
  leave() {
    if(!this.inside||!this.place)return
    const place=this.place
    this.closeRoom()
    this.floor=0
    if(this.returnPoint) {
      const {yaw}=this.returnPoint
      const {x,z}=this.nav.landing(this.returnPoint.x,this.returnPoint.z,this.vehicle)
      this.mode='Walk'
      this.yaw=yaw
      this.pitch=.03
      this.travel(new T.Vector3(x,1.68+elevation(x,z),z),true)
    } else this.go(place,true)
    this.returnPoint=undefined
  }
  turn(dx:number,dy:number) {
    if(this.flight||this.suspended||this.tour)return
    this.auto=false
    const factor=(this.mode==='Orbit'?.005:.0038)/this.zoom
    this.targetYaw-=dx*factor
    this.targetPitch=clamp(this.targetPitch-dy*factor,-1.5,this.mode==='Orbit'?.21:1.5)
  }
  pan(dx:number,dy:number) {
    if(this.mode!=='Orbit'||this.flight||this.tour)return
    this.auto=false
    const scale=this.distance/innerHeight
    this.translate(this.focus,-dx*scale,dy*scale)
    this.place=null
  }
  wheel(delta:number){
    if(this.flight||this.suspended||this.tour)return
    const factor=Math.exp(clamp(delta*.0014,-.56,.56))
    if(this.mode==='Orbit')this.targetDistance=clamp(this.targetDistance*factor,9,2450)
    else if(this.mode==='Fly')this.flySpeed=clamp(this.flySpeed/factor,.2,4)
    else this.zoom=clamp(this.zoom/factor,.88,2.75)
  }
  north(){
    this.auto=false
    this.targetYaw=this.yaw+shortest(-this.yaw)
  }
  pick(ndcX:number,ndcY:number){
    if(this.mode!=='Orbit'||this.flight||this.tour)return null
    const ray=new T.Vector3(ndcX,ndcY,.4).unproject(this.camera).sub(this.camera.position).normalize()
    const eye=this.camera.position
    // A low orbit can see the upper floors above the horizon. Start at
    // the top of the city and march more finely across nearby facades.
    const start=eye.y>300&&ray.y<0?(300-eye.y)/ray.y:0
    for(let d=start;d<5000;){
      const x=eye.x+ray.x*d,z=eye.z+ray.z*d,y=eye.y+ray.y*d
      if(y>300.01||Math.abs(x)>halfWidth||Math.abs(z)>halfLength)break
      const ground=elevation(x,z)
      if(y<ground-.1)break
      const b=this.nav.building(x,z,y,ground)
      if(b){
        const hit=places.find(p=>p.building===b.id)
        if(hit)return hit
        const candidates=[...this.directory.greek,...this.directory.venues,...this.directory.other].filter(p=>p.building===b.id)
        const distance=(p:Place)=>Math.hypot(x-p.target[0],z-p.target[2])
        return candidates.sort((a,b)=>distance(a)-distance(b))[0]??null
      }
      d+=d<640||y-ground<3?.6:1.8
    }
    return null
  }
  private constrain(p:T.Vector3) {
    p.x=clamp(p.x,24-halfWidth,halfWidth-24)
    p.z=clamp(p.z,24-halfLength,halfLength-24)
    p.y=clamp(p.y,p===this.focus?elevation(p.x,p.z):0,2200)
  }
  private translate(p:T.Vector3,right:number,forward:number){
    const relative=p.y-elevation(p.x,p.z)
    p.x+=right*Math.cos(this.yaw)-forward*Math.sin(this.yaw)
    p.z-=right*Math.sin(this.yaw)+forward*Math.cos(this.yaw)
    this.constrain(p)
    if(p===this.focus)p.y=elevation(p.x,p.z)+Math.max(0,relative)
  }
  private doorway(dx:number,dz:number) {
    if(this.inside||this.busy||!this.onDoor)return false
    const {x,z}=this.camera.position
    for(const place of this.street(x,z)){
      const [a,b,nx,nz]=shopEntrance(place.business!)!
      const forward=(x-a)*nx+(z-b)*nz
      const lateral=(x-a)*nz-(z-b)*nx
      if(forward>0&&forward<1.64&&Math.abs(lateral)<1.03&&
        dx*nx+dz*nz<-.55*Math.hypot(dx,dz)){
        this.clear()
        this.onDoor(place)
        return true
      }
    }
    for(const place of interiors){
      const radius=place.room==='orton'?7:place.room==='field'?5.2:place.room==='rotunda'?3.3:2.1
      for(const [a,b] of place.doors!){
        const dot=(a-x)*dx+(b-z)*dz
        const range=Math.hypot(a-x,b-z)
        if(range<=radius&&dot>.45*range*Math.hypot(dx,dz)){
          this.clear()
          // The library's west doors also serve the 11th floor. Respect a
          // specific map selection, otherwise arrive on the main floor.
          const chosen=this.place
          this.onDoor(chosen?.room&&chosen.doors?.some(([u,v])=>u===a&&v===b)?chosen:place)
          return true
        }
      }
    }
    return false
  }
  private step(x:number,z:number){
    const p=this.camera.position
    const valid=this.field?onField(x,z,this.match?.occupied):this.room?this.room.canWalk(x,z,this.floor):this.nav.walkable(x,z)&&!this.vehicle?.(x,z)
    if(valid){
      p.x=x;p.z=z
      if(this.room?.floor)this.floor=this.room.floor(x,z,this.floor)
    }
  }
  private drive(dt:number){
    const held=(...codes:string[])=>codes.some(c=>this.keys.has(c))?1:0
    const x=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+this.move.x
    const z=held('KeyW','ArrowUp')-held('KeyS','ArrowDown')-this.move.y
    const up=held('KeyE','Space')-held('KeyQ','KeyC')
    const boost=held('ShiftLeft','ShiftRight')
    const speed=(this.mode==='Walk'?(this.inside?3.5:5.4):this.mode==='Fly'?this.flySpeed*62:Math.max(12,this.distance*.57))*(boost?this.mode==='Walk'?2.4:3.3:1)
    const amount=speed/Math.max(1,Math.hypot(x,z))
    this.velocity.lerp(new T.Vector3(x*amount,up*speed,z*amount),1-Math.exp(-dt*14))
    const v=this.velocity.clone().multiplyScalar(dt)
    const eye=this.camera.position
    if(this.mode==='Walk'){
      const dx=v.x*Math.cos(this.yaw)-v.z*Math.sin(this.yaw),dz=-v.x*Math.sin(this.yaw)-v.z*Math.cos(this.yaw)
      const steps=Math.ceil(Math.hypot(dx,dz)/.12)
      for(let j=0;j<steps;j++){
        if(this.doorway(dx,dz))return
        this.step(eye.x+dx/steps,eye.z)
        this.step(eye.x,eye.z+dz/steps)
      }
      this.walkAngle+=Math.hypot(dx,dz)*2.65
      this.walkBob+=(Math.min(1,this.velocity.length()/3)-this.walkBob)*Math.min(1,dt*10)
      eye.y=1.68+this.floor+(this.room?0:elevation(eye.x,eye.z))+Math.sin(this.walkAngle)*.022*this.walkBob
    } else if(this.mode==='Fly'){
      const dest=eye.clone()
      this.translate(dest,v.x,v.z*Math.cos(this.pitch))
      const steps=Math.max(1,Math.ceil(eye.distanceTo(dest)/.65))
      const dx=(dest.x-eye.x)/steps,dz=(dest.z-eye.z)/steps,dy=(v.y+v.z*Math.sin(this.pitch))/steps
      for(let i=0;i<steps;i++){
        eye.y=clamp(eye.y+dy,this.nav.airspace(eye.x,eye.z),2100)
        if(eye.y>=this.nav.airspace(eye.x+dx,eye.z))eye.x+=dx
        if(eye.y>=this.nav.airspace(eye.x,eye.z+dz))eye.z+=dz
      }
    } else {
      if(x||z||this.velocity.lengthSq()>.000001)this.translate(this.focus,v.x,v.z)
      if(up)this.targetYaw+=dt*up
      if(this.auto)this.targetYaw+=dt*.095
      if(x||z)this.place=null
    }
    if(!this.inside&&this.place){
      const range=this.place.category?42:320
      if(Math.hypot(this.anchor.x-this.place.target[0],this.anchor.z-this.place.target[2])>range)this.place=null
    }
  }
  update(dt:number){
    const eye=this.camera.position, ease=1-Math.exp(-dt*15)
    let yaw=this.yaw,pitch=this.pitch,fov=this.fov
    if(this.flight){
      const f=this.flight
      f.elapsed+=dt
      const progress=Math.min(1,f.elapsed/f.duration)
      const t=T.MathUtils.smoothstep(progress,0,1)
      const arc=Math.sin(Math.PI*t)
      travelAlong(f,progress,eye)
      yaw=f.yaw+shortest(this.yaw-f.yaw)*t
      pitch=T.MathUtils.lerp(f.pitch,this.pitch,t)-arc*.28
      fov=T.MathUtils.lerp(f.fov,fov,t)
      if(t>=1){
        this.flight=undefined
        // A vehicle may have reached the landing site during the flyover.
        if(this.mode==='Walk'&&this.vehicle){
          const land=this.sidewalk(eye.x,eye.z)
          eye.set(land.x,1.68+elevation(land.x,land.z),land.z)
        }
      }
    }else if(this.tour){
      this.tour.sample(this.suspended?0:dt,eye,this.focus)
      const offset=eye.clone().sub(this.focus)
      this.targetYaw=this.yaw=yaw=Math.atan2(offset.x,offset.z)
      this.targetPitch=this.pitch=pitch=-Math.atan2(offset.y,Math.hypot(offset.x,offset.z))
      this.targetDistance=this.distance=offset.length()
      if(this.tour.progress>=1)this.toggleTour()
    }else if(!this.suspended&&!this.busy){
      this.drive(dt)
      this.yaw=yaw=this.yaw+shortest(this.targetYaw-this.yaw)*ease
      this.pitch=pitch=T.MathUtils.lerp(this.pitch,this.targetPitch,ease)
      this.distance=T.MathUtils.lerp(this.distance,this.targetDistance,ease)
      if(this.mode==='Orbit'){
        const preferred=Math.min(this.distance,this.boom+Math.max(12,this.distance*2.2)*dt)
        const goal=clearOrbit(this.focus,this.pose(),this.nav.airspace,preferred)
        approachOrbit(eye,goal,dt,this.distance,this.nav.airspace)
        this.boom=eye.distanceTo(this.focus)
        yaw=Math.atan2(eye.x-this.focus.x,eye.z-this.focus.z)
        pitch=-Math.atan2(eye.y-this.focus.y,Math.hypot(eye.x-this.focus.x,eye.z-this.focus.z))
      }
    }
    this.camera.rotation.set(pitch,yaw,0,'YXZ')
    const near=this.room?.05:clamp((eye.y-elevation(eye.x,eye.z))*.004,.09,2)
    const far=this.room?250:12500
    if(this.camera.fov!==fov||near!==this.camera.near||far!==this.camera.far){
      this.camera.near=near
      this.camera.far=far
      this.camera.fov=fov
      this.camera.updateProjectionMatrix()
    }
    this.camera.updateMatrixWorld()
  }
}
