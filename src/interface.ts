import { duration } from './tour'
import { finalScore } from './landmarks/stadium/drive'
import { SkipForward, RotateCcw } from 'lucide'
import { LifeBuoy, Volume2, VolumeX, Play, Pause, createElement, ArrowDown, ArrowUp, ChevronDown, CircleHelp, DoorOpen, Expand, Footprints, LocateFixed,
  LogOut, MapPin, Maximize, Minus, Moon, Navigation, Orbit, Plus, Rotate3d, Search, Sun, Sunset, X, createIcons } from 'lucide'
import type { City } from './data'
import type { Controller, Mode } from './controller'
import type { Time } from './sky'
import { stadium, type Place } from './places'
import { createAtlas } from './atlas'
import { mouseLook } from './mouse-look'
import { buildingName } from './building-name'

const $=<E extends HTMLElement=HTMLElement>(selector:string)=>document.querySelector<E>(selector)!
const view=$<HTMLCanvasElement>('#view')
const guide=$<HTMLDialogElement>('#guide')
const modal=()=>document.querySelector<HTMLDialogElement>('dialog[open]')
const turn=$('#compass svg')
const label=$('#picker span')
const timeButtons=Array.from(document.querySelectorAll<HTMLButtonElement>('[data-time]'))
const modeButtons=Array.from(document.querySelectorAll<HTMLButtonElement>('[data-mode]'))
let timer=0
function notice(text:string) {
  const msg=$('#notice')
  msg.hidden=false
  msg.textContent=text
  clearTimeout(timer)
  timer=window.setTimeout(()=>msg.hidden=true,2100)
}

export function controls(c:Controller,city:City){
  createIcons({icons:{LifeBuoy,VolumeX,Play,Pause,SkipForward,ArrowDown,ArrowUp,ChevronDown,CircleHelp,DoorOpen,Expand,Footprints,LocateFixed,
    LogOut,MapPin,Maximize,Minus,Moon,Navigation,Orbit,Plus,Rotate3d,Search,Sun,Sunset,X}})
  if(city.date)$('#snapshot').textContent=new Date(city.date+'T12:00:00').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})
  let time:Time='Sunset'
  const enter=async(p:Place)=>{
    if(c.busy)return
    try {
      await c.enter(p)
    } catch(err) {
      console.error(err)
      notice('Could not load this room. Try entering again.')
    }
  }
  c.onDoor=p=>{queueMicrotask(()=>void enter(p))}
  const atlas=createAtlas(city,c,enter)
  const look=mouseLook(view,c)
  buildingName(view,c,$('#building-name'))
  const toggleLook=()=>{
    notice(look.toggle()?'Mouse look on · Esc or click for cursor':'Mouse look off · Drag to look')
  }
  function releaseCursor(hidden?:boolean){
    if(!look.release(hidden))return false
    notice('Cursor visible · Press V to resume mouse look')
    return true
  }
  $('#look-toggle').onclick=toggleLook
  function recover(){
    if(c.mode!=='Walk'||c.inside)return
    c.recover()
    view.focus()
    notice('Back on clear ground')
  }
  $('#recover').onclick=recover
  const timeline=$<HTMLInputElement>('#transport input')
  const clock=(t:number)=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
  const game=c.match?.clock
  const freeze=$('#freeze'), nextSnap=$('#next-snap')
  $('.home-score b').textContent=String(finalScore.ohioState)
  $('.away-score b').textContent=String(finalScore.michigan)
  freeze.onclick=()=>{game?.toggle();view.focus()}
  nextSnap.onclick=()=>{game?.next();view.focus()}
  let previousSecond=-1, paused:boolean|undefined, lastSnap:boolean|undefined
  function showScore(){
    if(!game)return
    const {time,remaining,down,toGo,play}=game.state
    if(time!==previousSecond){
      previousSecond=time
      $('.game-time strong').textContent=remaining?'Q4  '+clock(remaining):'FINAL'
      $('.game-time small').textContent=remaining?down+['','st','nd','rd','th'][down]+' & '+toGo:'0:00'
    }
    if(game.paused!==paused){
      paused=game.paused
      const label=paused?'Resume play':'Pause play'
      freeze.replaceChildren(createElement(paused?Play:Pause))
      freeze.setAttribute('aria-label',label)
      freeze.title=label+' (Space)'
    }
    if(lastSnap!==(play===2)){
      lastSnap=play===2
      const label=lastSnap?'Replay':'Next play'
      nextSnap.querySelector('svg')!.replaceWith(createElement(lastSnap?RotateCcw:SkipForward))
      $('#next-snap span').textContent=label
      nextSnap.title=label+' (J)'
    }
  }
  timeline.oninput=()=>{if(c.tour)c.tour.progress=Number(timeline.value)}
  $('#tour').onclick=$('#stop').onclick=()=>c.toggleTour()
  $('#play').onclick=()=>{if(c.tour)c.tour.paused=!c.tour.paused}
  const press=(b:HTMLElement,on:boolean)=>b.setAttribute('aria-pressed',String(on))
  const sound=$('#sound')
  function showSound(enabled:boolean){
    press(sound,enabled)
    sound.replaceChildren(createElement(enabled?Volume2:VolumeX))
    sound.title=enabled?'Mute concert audio':'Enable concert audio'
  }
  sound.onclick=()=>{
    const enabled=sound.getAttribute('aria-pressed')!=='true'
    c.room?.setAudio?.(enabled)
    showSound(enabled)
  }
  let activeRoom=c.room
  modeButtons.forEach(b=>b.onclick=()=>c.change(b.dataset.mode as Mode))
  timeButtons.forEach(b=>b.onclick=()=>{
    time=b.dataset.time as Time
    timeButtons.forEach(button=>press(button,b===button))
  })
  function spin(){if(c.mode==='Orbit')c.auto=!c.auto}
  function zoom(d:number){
    c.wheel(d)
    if(c.mode==='Fly')notice(d<0?'Flight speed increased':'Flight speed reduced')
  }
  async function full() {
    try{
      if(document.fullscreenElement)await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    }catch{notice('Fullscreen is unavailable here.')}
  }
  if(!document.fullscreenEnabled)$('#full').hidden=true
  $('#full').onclick=full
  $('#help').onclick=()=>guide.showModal()
  $('#home').onclick=()=>c.go(stadium)
  $('#spin').onclick=spin
  $('#compass').onclick=()=>c.north()
  $('#more').onclick=()=>zoom(-190)
  $('#less').onclick=()=>zoom(190)
  $('#exit').onclick=()=>c.leave()
  function changeFloor(){
    const floor=c.libraryFloor
    if(floor){void enter(floor);view.focus()}
  }
  $('#lift').onclick=changeFloor
  $('#enter').onclick=()=>{if(c.entrance){void enter(c.entrance);view.focus()}}
  document.querySelectorAll('dialog').forEach(dialog=>{
    dialog.querySelector<HTMLButtonElement>('.close')!.onclick=()=>dialog.close()
    dialog.onclose=()=>{c.clear();view.focus()}
    dialog.onkeydown=e=>{
      if(e.key!=='Escape'||e.isComposing||e.repeat)return
      // Search inputs can consume Escape instead of closing the map.
      // Never pass that same press on to a room exit or cursor toggle.
      e.preventDefault()
      e.stopPropagation()
      dialog.close()
    }
    dialog.onpointerdown=e=>{
      if(e.target!==dialog)return
      const box=dialog.getBoundingClientRect()
      if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close()
    }
  })

  const fingers=new Map<number,{x:number; y:number}>()
  let dragged=0,button=0,hiddenAtPress=false
  const span=()=>{
    const [p,q]=[...fingers.values()]
    return Math.hypot(p.x-q.x,p.y-q.y)
  }
  view.oncontextmenu=e=>e.preventDefault()
  view.onpointerdown=e=>{
    hiddenAtPress=look.press(e)
    view.focus()
    view.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
    button=e.button
    dragged=fingers.size>1?100:0
  }
  view.onpointermove=e=>{
    const p=fingers.get(e.pointerId)
    if(!p){look.move(e);return}
    const d=fingers.size>1?span():0
    const dx=e.clientX-p.x,dy=e.clientY-p.y
    dragged+=Math.hypot(dx,dy)
    p.x=e.clientX;p.y=e.clientY
    if(d>0){
      c.wheel(Math.log(d/Math.max(span(),1))*700)
      c.pan(dx*.5,dy*.5)
    }else if((button===2||e.shiftKey)&&c.mode==='Orbit')c.pan(dx,dy)
    else c.turn(dx,dy)
  }
  view.onpointerup=e=>{
    if(!fingers.delete(e.pointerId))return
    if(dragged<5&&button===0){
      if(releaseCursor(hiddenAtPress))return
      const p=c.pick(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)
      if(p&&p===c.place&&p.room)void enter(p)
      else if(p)c.go(p)
      else if(e.pointerType==='mouse')look.resume()
    }
  }
  view.onpointercancel=e=>{fingers.delete(e.pointerId)}
  view.onwheel=e=>{
    e.preventDefault()
    c.wheel(e.deltaY*(e.deltaMode===1?16:1))
  }
  const stick=$('#stick')
  function stickMove(e:PointerEvent){
    const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
    const length=Math.max(31,Math.hypot(x,y))
    c.move={x:x/length,y:y/length}
    $('#stick div').style.transform='translate('+c.move.x*31+'px,'+c.move.y*31+'px)'
  }
  stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stickMove(e)}
  stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))stickMove(e)}
  stick.onlostpointercapture=()=>{c.move={x:0,y:0};$('#stick div').style.transform=''}
  document.querySelectorAll<HTMLButtonElement>('#altitude button').forEach((b,i)=>{
    const code=i===0?'KeyE':'KeyQ'
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);c.keys.add(code)}
    b.onlostpointercapture=()=>c.keys.delete(code)
  })
  window.addEventListener('blur',()=>{c.clear();fingers.clear()})
  window.addEventListener('keyup',e=>c.keys.delete(e.code))
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||modal()||c.busy)return
    if((e.code==='Space'||e.code==='Enter')&&e.target instanceof HTMLButtonElement)return
    if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault()
    if(e.repeat)return
    if(e.code==='KeyT'){c.toggleTour();return}
    if(c.tour&&e.code==='Space'){c.tour.paused=!c.tour.paused;return}
    if(c.field&&e.code==='Space'){game?.toggle();return}
    if(c.field&&e.code==='KeyJ'){game?.next();return}
    if(c.tour&&!['Escape','KeyF','KeyM','KeyH','Slash'].includes(e.code))return
    switch(e.code) {
      case 'Escape':
        if(releaseCursor()){e.preventDefault();return}
        if(document.body.classList.contains('clean'))document.body.classList.remove('clean')
        else if(c.tour)c.toggleTour()
        else if(c.inside)c.leave()
        else c.auto=false
        return
      case 'Digit1':c.change('Orbit');return
      case 'Digit2':c.change('Fly');return
      case 'Digit3':c.change('Walk');return
      case 'KeyR':spin();return
      case 'KeyN':c.north();return
      case 'KeyU':recover();return
      case 'KeyL':changeFloor();return
      case 'KeyV':toggleLook();return
      case 'KeyF':void full();return
      case 'KeyM':atlas.open();return
      case 'KeyH':document.body.classList.toggle('clean');return
      case 'Slash':e.preventDefault();guide.showModal();return
      case 'Equal':zoom(-180);return
      case 'Minus':zoom(180);return
      case 'KeyE':
        if(c.mode!=='Fly'&&c.entrance){void enter(c.entrance);return}
    }
    c.keys.add(e.code)
  })
  let last='',radarAt=0
  const hint=$('#hint')
  function frame(now:number){
    c.suspended=!!modal()||c.busy
    const following=look.tick(now)
    const body=document.body
    if(c.field)showScore()
    if(c.room!==activeRoom){
      activeRoom=c.room
      showSound(false)
    }
    const entrance=c.entrance
    if(c.tour){
      timeline.value=String(c.tour.progress)
      $('#counter').textContent=clock(duration*c.tour.progress)+' / '+clock(duration)
    }
    const key=[!!c.tour,c.tour?.paused,c.mode,c.location,c.zone,c.auto,c.field,c.room!==null,entrance?.name,following,look.released].join('|')
    if(key!==last){
      last=key
      body.classList.toggle('touring',!!c.tour)
      $('#transport').hidden=!c.tour
      $('#play').replaceChildren(createElement(c.tour?.paused?Play:Pause))
      $('#play').setAttribute('aria-label',c.tour?.paused?'Resume tour':'Pause tour')
      label.textContent=c.location
      $('#zone').textContent=c.zone
      $('#inside-actions').hidden=$('#exit').hidden=!c.inside
      $('#score').hidden=$('#replay').hidden=!c.field
      const floor=c.libraryFloor
      $('#lift').hidden=!floor
      if(floor){
        const up=floor.room==='overlook'
        $('#lift svg').replaceWith(createElement(up?ArrowUp:ArrowDown))
        $('#lift span').textContent=up?'Level 11':'Level 2'
        $('#lift').title=up?'Campus Reading Room (L)':'Grand Reading Room (L)'
      }
      $('#exit span').textContent=c.field?'Leave field':'Exit building'
      $('#enter').hidden=!entrance
      if(entrance)$('#enter span').textContent=entrance.room==='field'?'Step onto the field':'Enter '+entrance.name
      body.classList.toggle('inside',c.inside)
      body.classList.toggle('field',c.field)
      sound.hidden=!c.room?.setAudio
      body.classList.toggle('indoor',!!c.room&&c.place?.venueRoom!=='donuts'&&c.place?.room!=='overlook')
      body.classList.toggle('orbit',c.mode==='Orbit')
      body.classList.toggle('fly',c.mode==='Fly')
      const orbit=c.mode==='Orbit'
      $('#spin').hidden=!orbit
      $('#recover').hidden=c.mode!=='Walk'||c.inside
      $('#more').title=c.mode==='Fly'?'Fly faster':'Zoom in'
      $('#less').title=c.mode==='Fly'?'Fly slower':'Zoom out'
      press($('#spin'),c.auto)
      modeButtons.forEach(b=>press(b,c.mode===b.dataset.mode))
      const cursor=c.auto?'R to stop orbit':following?'Move mouse to look <b></b> Esc or click for cursor':
        look.released?'V to resume mouse look':'Drag to '+(orbit?'rotate':'look')
      press($('#look-toggle'),following)
      $('#look-toggle span').textContent=c.mode+' mouse look '+(following?'on':'off')
      hint.innerHTML=orbit?cursor+' <b></b> Scroll to zoom <b></b> Right-drag to pan':
        c.mode==='Fly'?'WASD to fly <b></b> '+cursor+' <b></b> E / Q for height <b></b> Shift to boost':
        'WASD to walk <b></b> '+cursor+' <b></b> Shift to run'+(c.inside?'':' <b></b> U to get unstuck')
    }
    if(now-radarAt>50&&!c.inside&&!c.suspended){
      turn.style.transform='rotate('+(-c.camera.rotation.y)+'rad)'
      atlas.radar()
      radarAt=now
    }
    return time
  }
  return frame
}
