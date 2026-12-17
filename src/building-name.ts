import type { Controller } from './controller'

// Reuse the exact pick performed by a click. Only cast a ray once the
// pointer settles, never for every movement while rotating the city.
export function buildingName(view: HTMLCanvasElement, c: Controller, tag: HTMLElement) {
  const label=tag.querySelector('span')!
  let timer=0, x=0, y=0
  function hide(){
    clearTimeout(timer)
    tag.hidden=true
  }
  function available(){
    return c.mode==='Orbit'&&!c.auto&&!c.suspended&&!c.tour&&!c.moving&&!c.busy
      &&!c.keys.size&&!view.classList.contains('looking')&&!document.body.classList.contains('clean')
  }
  function display(){
    if(!available())return
    const place=c.pick(x/innerWidth*2-1,1-y/innerHeight*2)
    if(!place||place===c.place)return
    label.textContent=place.name
    tag.hidden=false
    const left=x+16+tag.offsetWidth<innerWidth-8?x+16:x-tag.offsetWidth-16
    tag.style.left=Math.max(8,left)+'px'
    tag.style.top=Math.max(8,Math.min(y-tag.offsetHeight/2,innerHeight-tag.offsetHeight-8))+'px'
    timer=window.setTimeout(hide,3800)
  }
  view.addEventListener('pointermove',e=>{
    if(!tag.hidden&&Math.hypot(e.clientX-x,e.clientY-y)<4)return
    hide()
    if(e.pointerType!=='mouse'||e.buttons||!available())return
    x=e.clientX
    y=e.clientY
    if(x<24||x>innerWidth-24)return
    timer=window.setTimeout(display,320)
  })
  view.addEventListener('pointerdown',hide)
  view.addEventListener('pointerleave',hide)
  view.addEventListener('wheel',hide)
  window.addEventListener('blur',hide)
  window.addEventListener('resize',hide)
  window.addEventListener('keydown',hide)
}
