import { normalize, searchIndex } from './search'
import { Beer, Coffee, Utensils, Store, GraduationCap, createElement, ChevronRight, DoorOpen, Landmark, MapPin, Trees, Trophy, Building2, Library, Waves } from 'lucide'
import type { Controller } from './controller'
import { places, venueRooms, type Place } from './places'
import type { City } from './data'

const $=<E extends HTMLElement=HTMLElement>(q:string)=>document.querySelector<E>(q)!
const map=$<HTMLCanvasElement>('#map'), radar=$<HTMLCanvasElement>('#radar')
const dialog=$<HTMLDialogElement>('#atlas')
const query=$<HTMLInputElement>('#query')
const results=$('#results')
const filters=Array.from(document.querySelectorAll<HTMLButtonElement>('#filters button'))

function drawBase(city:City,compact:boolean) {
  const base=document.createElement('canvas')
  const scale=compact?.25:.5
  base.width=6144*scale
  base.height=8192*scale
  const g=base.getContext('2d')!
  g.fillStyle='#252c39'
  g.fillRect(0,0,base.width,base.height)
  g.translate(base.width/2,base.height/2)
  g.scale(scale,scale)
  function trace(p:number[],holes?:number[]) {
    let next=0
    g.moveTo(p[0],p[1])
    for(let i=2;i<p.length;i+=2){
      if(holes?.[next]===i/2){g.moveTo(p[i],p[i+1]);next++}
      else g.lineTo(p[i],p[i+1])
    }
  }
  for (const b of city.buildings) {
    g.beginPath()
    trace(b.p,b.holes)
    g.fillStyle=b.h>20?'#505669':'#383f50'
    g.fill('evenodd')
  }
  for (const w of city.water) {
    g.beginPath()
    trace(w.p,w.holes)
    g.fillStyle='#285f81'
    g.fill('evenodd')
  }
  g.lineJoin=g.lineCap='round'
  for(const paths of [city.paths,city.roads])for(const r of paths){
    g.beginPath()
    trace(r.p)
    g.strokeStyle=r.kind==='service'||paths===city.paths?'#475163':r.w>8?'#a4abb7':'#737d8f'
    g.lineWidth=paths===city.paths?1.6:r.w
    g.stroke()
  }
  return base
}

export function createAtlas(city:City,c:Controller,enter:(p:Place)=>void) {
  const smallScreen=matchMedia('(pointer:coarse)').matches
  const base=drawBase(city,smallScreen)
  let x=0,z=0,scale=.1,category='all',hover:Place|null=null
  let pins:{x:number;z:number;p:Place;size:number}[]=[]
  let names:{x:number;z:number;width:number;p:Place}[]=[]
  const search=searchIndex(c.directory)
  let matches:Place[]=[]
  let loaded=0
  const colors={Bar:'#fe9f53',Cafe:'#73d6c2',Restaurant:'#efbc77',Greek:'#c89cff',Shop:'#77bbff'}
  const current=()=>c.inside&&c.place?{x:c.place.target[0],z:c.place.target[2]}:c.anchor
  const all=[...places,...c.directory.greek,...c.directory.venues,...c.directory.other]
  const footprints=new Map(city.buildings.filter(b=>b.name||b.campus).map(b=>[b.id,b]))
  function render(mini=false) {
    const canvas=mini?radar:map
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    const dpi=mini?2:Math.min(2,devicePixelRatio)
    if(canvas.width!==Math.round(w*dpi)||canvas.height!==Math.round(h*dpi)){
      canvas.width=Math.round(w*dpi);canvas.height=Math.round(h*dpi)
    }
    const ctx=canvas.getContext('2d')!
    ctx.setTransform(dpi,0,0,dpi,0,0)
    ctx.fillStyle='#1d232e'
    ctx.fillRect(0,0,w,h)
    const focus=c.inside&&c.place?{x:c.place.target[0],z:c.place.target[2]}:c.anchor
    const cx=mini?focus.x:x,cz=mini?focus.z:z
    const zoom=mini?w/(c.mode==='Walk'?265:c.mode==='Fly'?760:Math.max(520,c.distance*1.86)):scale
    const sx=(u:number)=>(u-cx)*zoom+w/2,sy=(v:number)=>(v-cz)*zoom+h/2
    ctx.drawImage(base,sx(-3072),sy(-4096),6144*zoom,8192*zoom)
    const selected=mini?c.place:hover
    const building=selected?.building&&footprints.get(selected.building)
    if(building){
      const {p,holes}=building
      ctx.beginPath()
      let ring=0
      ctx.moveTo(sx(p[0]),sy(p[1]))
      for(let j=2;j<p.length;j+=2){
        if(holes[ring]===j/2){ctx.closePath();ctx.moveTo(sx(p[j]),sy(p[j+1]));ring++}
        else ctx.lineTo(sx(p[j]),sy(p[j+1]))
      }
      ctx.closePath()
      ctx.fillStyle='#ff2b5052'
      ctx.fill('evenodd')
      ctx.lineWidth=mini?1:1.7
      ctx.strokeStyle='#ff637d'
      ctx.stroke()
    }
    if(!mini) {
      pins=[];names=[]
      ctx.font='600 12px Inter Variable, sans-serif'
      ctx.textBaseline='middle'
      const filtered=category!=='all'||!!query.value
      const source=filtered?matches:zoom>.28?all:places
      const visible=hover?[hover,...source.filter(p=>p!==hover)]:source
      const drawn=new Set<number>()
      for(const p of visible){
        const px=sx(p.target[0]),pz=sy(p.target[2])
        if(px<-2||pz<-2||px>w+2||pz>h+2)continue
        const size=p===hover?6:!p.category&&places.includes(p)?4.6:zoom>.75?3.7:2.8
        const k=Math.round(px/8)*2048+Math.round(pz/8)
        if(drawn.has(k)&&p!==hover)continue
        drawn.add(k)
        pins.push({x:px,z:pz,p,size})
      }
      for(let i=pins.length-1;i>=0;i--){
        const {p,x:px,z:pz,size}=pins[i]
        ctx.fillStyle=p===hover?'white':p.category?colors[p.category]:'#f53a55'
        ctx.beginPath();ctx.arc(px,pz,size,0,2*Math.PI);ctx.fill()
        ctx.strokeStyle=size>4?'#fff':'#15202a';ctx.lineWidth=size>4?1.4:1;ctx.stroke()
      }
      // Reserve the map controls and credit. Only draw a label where it can
      // be read and clicked without covering an adjacent label or pin.
      for(const {p,x:px,z:pz} of pins){
        const width=ctx.measureText(p.name).width
        if(pz<12||pz>h-28||names.length>=64)continue
        let left:number|undefined
        for(const side of [px+10,px-10-width]){
          if(side<5||side+width>w-6)continue
          if((pz<61||pz>h-163)&&side+width>w-61)continue
          if(names.some(pt=>Math.abs(pt.z-pz)<20&&side<pt.x+pt.width+8&&side+width+8>pt.x))continue
          if(p!==hover&&pins.some(pt=>Math.abs(pt.z-pz)<9&&pt.x>side-6&&pt.x<side+width+6))continue
          left=side;break
        }
        if(left===undefined)continue
        names.push({x:left,z:pz,width,p})
        ctx.strokeStyle='#101522';ctx.lineWidth=4
        ctx.lineJoin='round'
        ctx.strokeText(p.name,left,pz)
        ctx.fillStyle=p===hover?'#ff8599':'#fff'
        ctx.fillText(p.name,left,pz)
      }
    }
    ctx.save()
    ctx.translate(sx(focus.x),sy(focus.z))
    ctx.rotate(-c.camera.rotation.y)
    const r=mini?11:9
    const beam=ctx.createRadialGradient(0,0,0,0,0,r*4.6)
    beam.addColorStop(0,'#ff3759cc');beam.addColorStop(1,'#ff163800')
    ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,r*4.6,-2.26,-.89);ctx.closePath()
    ctx.fillStyle=beam;ctx.fill()
    ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(r*.74,r*.8);ctx.lineTo(0,r*.47);ctx.lineTo(-r*.74,r*.8);ctx.closePath()
    ctx.fillStyle='#ff304d';ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.lineJoin='round';ctx.fill();ctx.stroke()
    ctx.restore()
    if(mini){
      ctx.font='bold 11px Inter Variable, sans-serif'
      ctx.textAlign='center'
      ctx.fillStyle='white'
      ctx.fillText('N',w/2,16)
    }
  }
  function choose(p:Place){
    dialog.close()
    if(category==='inside'&&(p.room||p.parent)){
      if(c.inside)c.leave()
      enter(p)
    }else c.go(p)
  }
  function showMore() {
    const inside=category==='inside'
    for(const p of matches.slice(loaded,loaded+55)){
      const b=document.createElement('button')
      const text=document.createElement('span'),district=document.createElement('small')
      text.textContent=p.name
      const record=p.building&&!p.category?c.directory.campus.get(p.building):undefined
      district.textContent=inside&&p.room?({
        field:'Ohio State vs. Michigan',sel:'Terra Byte Café & Research Commons',union:'Great Hall',
        overlook:'Campus Reading Room · Level 11',
        thompson:'Grand Reading Room',orton:'Geological Museum',rotunda:'Rotunda',market:'Market Hall',
        convention:'South Café & Marketplace',theatre:'Auditorium',cosi:'Atrium & Ocean',
        shop:p.venueRoom?venueRooms[p.venueRoom]:'Illustrative interior',
      } as const)[p.room]:p.district
      if(record&&!inside)district.textContent=[record.code,'Bldg. '+record.number,record.district??p.district].filter(Boolean).join(' · ')
      text.appendChild(district)
      const icon=p.category?{Greek:GraduationCap,Bar:Beer,Restaurant:Utensils,Cafe:Coffee,Shop:Store}[p.category]:
        inside?DoorOpen:p.room==='field'?Trophy:p.room==='thompson'||p.room==='overlook'?Library:p.room?Landmark:/Oval|Park/.test(p.name)?Trees:/Lake|Mile/.test(p.name)?Waves:p.name==='Downtown'?Building2:MapPin
      b.append(createElement(icon),text,createElement(!inside&&(p.room||p.parent)?DoorOpen:ChevronRight))
      b.setAttribute('aria-current',String(c.place===p))
      if(p.category)b.style.setProperty('--poi',colors[p.category])
      b.onmouseenter=()=>{hover=p;render()}
      b.onmouseleave=()=>{hover=null;render()}
      b.onfocus=()=>{hover=p;render()}
      b.onblur=()=>{hover=null;render()}
      b.onclick=()=>choose(p)
      results.appendChild(b)
      loaded++
    }
  }
  results.onscroll=()=>{if(results.scrollHeight-results.scrollTop<results.clientHeight+120)showMore()}
  function refresh(){
    filters.forEach(b=>b.setAttribute('aria-pressed',String(category===b.dataset.group)))
    hover=null
    const anchor=current()
    matches=search(category,query.value,anchor.x,anchor.z)
    results.replaceChildren()
    loaded=0
    showMore()
    if(!matches.length){
      const empty=document.createElement('p')
      empty.textContent='No matching places.'
      results.appendChild(empty)
    }
    results.scrollTop=0
    if(query.value.trim()&&matches.length){
      const first=matches[0],top=first.target,q=normalize(query.value)
      const info=first.building&&!first.category?c.directory.campus.get(first.building):undefined
      if(matches.length<=4||[first.name,info?.code,info?.number,info?.name,...(info?.aliases?.split(';')??[])]
        .some(name=>name&&q===normalize(name))){
        x=top[0];z=top[2];scale=.82;hover=matches[0]
      }
    }
    render()
  }
  function fit(){
    if(category==='greek'){x=696;z=-1699;scale=Math.min(map.clientWidth/1150,(map.clientHeight-30)/1200);return}
    if(category==='campus'){x=-645;z=-1890;scale=Math.min(map.clientWidth/2600,(map.clientHeight-36)/2360);return}
    x=220;z=580
    scale=Math.min(map.clientWidth/2800,(map.clientHeight-40)/5740)
  }
  function open(){
    if(dialog.open||c.busy)return
    c.clear()
    dialog.showModal()
    query.value=''
    category='all'
    fit()
    refresh()
    if(!smallScreen)query.focus()
    else query.blur()
  }
  filters.forEach(f=>f.onclick=()=>{category=f.dataset.group!;query.value='';fit();refresh()})
  query.oninput=()=>{if(!query.value)fit();refresh()}
  query.onkeydown=e=>{
    if(e.key!=='Enter'||e.isComposing)return
    e.preventDefault()
    e.stopPropagation()
    results.querySelector('button')?.click()
  }
  $('#picker').onclick=$('#minimap').onclick=open
  $('#maptools button:first-child').onclick=()=>{
    const target=c.inside&&c.place?{x:c.place.target[0],z:c.place.target[2]}:c.anchor
    x=target.x;z=target.z;scale=.48;render()
  }
  const zoom=(factor:number,dx=0,dy=0)=>{
    const old=scale
    scale=Math.min(2,Math.max(.04,scale*factor))
    x+=dx*(1/old-1/scale);z+=dy*(1/old-1/scale)
    render()
  }
  $('#maptools button:nth-child(2)').onclick=()=>zoom(1.65)
  $('#maptools button:last-child').onclick=()=>zoom(1/1.65)
  map.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0025),e.offsetX-map.clientWidth/2,e.offsetY-map.clientHeight/2)}
  const contacts=new Map<number,{u:number;v:number}>()
  let drag:{u:number;v:number;x:number;z:number}|null=null
  function span(){
    const [a,b]=[...contacts.values()]
    return Math.hypot(a.u-b.u,a.v-b.v)
  }
  function selection(u:number,v:number){
    const label=names.find(n=>Math.abs(n.z-v)<9&&u>=n.x-1&&u<=n.x+n.width+1)
    if(label)return label.p
    let best=smallScreen?15:10,winner:Place|null=null
    for(const pin of pins){
      const d=Math.hypot(pin.x-u,pin.z-v)
      if(d<best){best=d;winner=pin.p}
    }
    return winner
  }
  map.onpointerdown=e=>{
    map.setPointerCapture(e.pointerId)
    contacts.set(e.pointerId,{u:e.offsetX,v:e.offsetY})
    drag=contacts.size===1?{u:e.offsetX,v:e.offsetY,x,z}:null
  }
  map.onpointermove=e=>{
    if(!contacts.has(e.pointerId)){
      const target=selection(e.offsetX,e.offsetY)
      if(hover!==target){hover=target;map.style.cursor=target?'pointer':'crosshair';render()}
      return
    }
    const d=contacts.size===2?span():0
    contacts.set(e.pointerId,{u:e.offsetX,v:e.offsetY})
    if(d>0){
      const [a,b]=[...contacts.values()]
      zoom(span()/d,(a.u+b.u-map.clientWidth)/2,(a.v+b.v-map.clientHeight)/2)
    }
    if(!drag)return
    x=Math.max(-3072,Math.min(3072,drag.x-(e.offsetX-drag.u)/scale))
    z=Math.max(-4096,Math.min(4096,drag.z-(e.offsetY-drag.v)/scale))
    render()
  }
  map.onpointercancel=e=>{contacts.delete(e.pointerId);drag=null}
  map.onpointerup=e=>{
    contacts.delete(e.pointerId)
    if(!drag)return
    const moved=Math.hypot(e.offsetX-drag.u,e.offsetY-drag.v)
    drag=null
    if(moved>5)return
    const target=selection(e.offsetX,e.offsetY)
    if(target){choose(target);return}
    const a=x+(e.offsetX-map.clientWidth/2)/scale,b=z+(e.offsetY-map.clientHeight/2)/scale
    if(Math.abs(a)>3048||Math.abs(b)>4072)return
    dialog.close()
    c.locate(a,b)
  }
  window.addEventListener('resize',()=>{if(dialog.open)render()})
  return {open,radar:()=>render(true)}
}
