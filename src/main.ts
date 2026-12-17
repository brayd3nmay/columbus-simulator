import { searchIndex } from './search'
import { places, stadium } from './places'
import * as T from 'three'
import { Controller } from './controller'
import { createWorld } from './world'
import { controls } from './interface'
import { campusView } from './windowView'

async function start() {
  const canvas=document.querySelector('canvas')!
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
  const loading=document.querySelector<HTMLElement>('#loading')!
  const progress=loading.querySelector('progress')!
  const report=(value:number)=>progress.value=value
  report(14)
  const compact=matchMedia('(pointer:coarse)').matches||renderer.capabilities.maxTextureSize<8192
  const params=new URLSearchParams(location.search)
  const selection=params.get('place')
  const arrival=selection?places.find(p=>p.name===selection):stadium
  const world=await createWorld(report,compact,arrival?.target)
  const controls3d=new Controller(world.city,world.occupied,world.vehicle,world.match)
  if(selection){
    const [place]=searchIndex(controls3d.directory)('all',selection,0,-1550)
    if(place){
      controls3d.go(place,true)
      const mode=params.get('mode')
      if(mode==='walk'||mode==='fly')controls3d.change(mode==='walk'?'Walk':'Fly',true)
      if(mode==='inside'&&(place.room||place.parent))await controls3d.enter(place)
    }
  }
  controls3d.onTravel=world.preload
  if(!controls3d.room)world.preload(controls3d.anchor.x,controls3d.anchor.z)
  const ui=controls(controls3d,world.city)
  let windows:ReturnType<typeof campusView>|undefined
  const lighting=params.get('time')
  if(lighting==='day'||lighting==='night'){
    const button=document.querySelector<HTMLButtonElement>(lighting==='day'?'[data-time="Day"]':'[data-time="Night"]')
    button?.click()
  }
  let ratio=1,limit=1,resizing=true
  window.addEventListener('resize',()=>{resizing=true})
  let last=0,frames=0,sample=0
  const render=(now:number)=>{
    const dt=last?Math.min(.06,(now-last)/1000):0
    last=now
    // Resizing clears the WebGL drawing buffer. Do this before drawing so
    // neither an orientation change nor an adaptive step blanks a frame.
    if(resizing){
      const pixels=compact?1520000:3400000
      limit=Math.max(.5,Math.min(1.75,devicePixelRatio,Math.sqrt(pixels/(innerWidth*innerHeight))))
      ratio=limit
      renderer.setDrawingBufferSize(innerWidth,innerHeight,ratio)
      controls3d.resize()
      resizing=false
      sample=now
      frames=0
    }else if(now-sample>2500){
      const fps=frames*1000/(now-sample)
      if(sample&&frames>10&&!document.hidden){
        const next=fps<45?Math.max(Math.min(.65,limit),ratio-.16):fps>57?Math.min(limit,ratio+.07):ratio
        if(ratio!==next){
          ratio=next
          renderer.setPixelRatio(ratio)
        }
      }
      sample=now
      frames=0
    }
    frames++
    if(!controls3d.suspended)world.match.clock.tick(dt)
    const time=ui(now)
    controls3d.update(dt)
    if(controls3d.room){
      controls3d.room.update?.(dt,controls3d.camera.position.x,controls3d.camera.position.z,time)
      if(controls3d.place?.room==='overlook'){
        windows??=campusView(world)
        windows(renderer,controls3d.room.scene,controls3d.camera,time,dt)
      }else renderer.render(controls3d.room.scene,controls3d.camera)
    }
    else world.render(renderer,controls3d.camera,time,dt,controls3d.mode==='Walk'&&!controls3d.inside&&!controls3d.moving,controls3d.moving)
    requestAnimationFrame(render)
  }
  document.addEventListener('visibilitychange',()=>{sample=last=frames=0;controls3d.clear()})
  report(94)
  requestAnimationFrame(now=>{
    render(now)
    report(100)
    document.querySelector<HTMLElement>('#hud')!.hidden=false
    requestAnimationFrame(()=>loading.hidden=true)
  })
}

start().catch(error=>{
  console.error(error)
  const loading=document.querySelector<HTMLElement>('#loading')!
  loading.querySelector('progress')!.remove()
  loading.querySelector('p')!.textContent='Unable to load Columbus. Check your connection and WebGL 2 support, then reload.'
})
