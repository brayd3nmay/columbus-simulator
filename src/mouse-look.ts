import type { Controller, Mode } from './controller'

// Hide the pointer only over the scene. This works before the first click
// and leaves real controls, dialogs and the browser's UI accessible.
export function mouseLook(view: HTMLCanvasElement, c: Controller) {
  const enabled: Record<Mode,boolean> = { Walk: true, Fly: true, Orbit: true }
  let x = 0, y = 0, edge = 0, last = 0, tracking = false, alt = false
  let released = false
  let mode = c.mode
  function pause() {
    tracking = false
    edge = 0
    view.classList.remove('looking')
  }
  function toggle() {
    pause()
    enabled[c.mode] = released || !enabled[c.mode]
    released = false
    return enabled[c.mode]
  }
  function available() {
    return !released && enabled[c.mode] && !alt && !c.auto && !c.busy && !c.moving && !c.suspended && !c.tour
  }
  // Remember the cursor state at press time, before pointer capture or a
  // small mouse movement can turn the same gesture into a building pick.
  function press(e:PointerEvent) {
    const hidden=tracking && e.pointerType==='mouse' && e.button===0 && !e.altKey && available()
    pause()
    return hidden
  }
  function release(hidden=tracking) {
    if(!hidden||!available())return false
    released=true
    pause()
    return true
  }
  function resume() {
    if(!released)return
    released=false
    pause()
  }
  function move(e: PointerEvent) {
    if (e.pointerType !== 'mouse' || e.buttons || e.altKey || e.ctrlKey || e.metaKey || !available()) {
      pause()
      return
    }
    const dx=e.clientX-x, dy=e.clientY-y
    x=e.clientX
    y=e.clientY
    const wasTracking=tracking
    tracking=true
    view.classList.add('looking')
    // Entering from a menu starts a new movement. Ignore OS cursor warps.
    // A discontinuity also cancels an earlier edge turn, e.g. if the OS
    // recenters the pointer after switching desktops or monitors.
    edge=0
    if (!wasTracking || Math.abs(dx)>innerWidth*.44 || Math.abs(dy)>innerHeight*.44) return
    // In the aerial view the pointer also picks buildings. A gentler orbit
    // keeps a facade under the mouse during fine positioning. Dragging the
    // view directly still uses the full rate, as does steering at the edges.
    const gain=c.mode==='Orbit'?.16:1
    if (dx || dy) c.turn(dx*gain,dy*gain)
    // At the edge of a fullscreen window there are no further mouse events.
    // Allow a full turn without obliging the player to capture the pointer.
    const width=Math.min(24,innerWidth*.025)
    edge=y>innerHeight*.19 && y<innerHeight*.78
      ? Math.max(0,1-(innerWidth-1-x)/width) - Math.max(0,1-x/width) : 0
  }
  function tick(now:number) {
    if(c.mode!==mode){
      // Picking a doorway with the released pointer should start the new
      // view with that mode's own preference, including drag-only mode.
      released=false
      pause()
    }
    else if (!available()) pause()
    else if (edge) c.turn(edge*Math.min(50,now-last)*.39,0)
    mode=c.mode
    last=now
    return !released && enabled[mode]
  }
  view.addEventListener('pointerleave',pause)
  view.addEventListener('pointercancel',pause)
  window.addEventListener('blur',()=>{alt=false;pause()})
  window.addEventListener('keydown',e=>{if(e.key==='Alt'){alt=true;pause()}})
  window.addEventListener('keyup',e=>{if(e.key==='Alt')alt=false})
  return { move, tick, toggle, press, release, resume, get released(){return released} }
}
