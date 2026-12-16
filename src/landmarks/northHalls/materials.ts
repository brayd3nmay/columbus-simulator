import * as T from 'three'
import { detailPaint, glazing, pavers, roofFinish } from './finishes'
import { random } from '../../data'
import { SiteBatch } from '../greek/foundation'
import type { Bay } from '../stadium/geometry'

function paint(w:number,h:number,draw:(c:CanvasRenderingContext2D)=>void) {
  const canvas=document.createElement('canvas')
  canvas.width=w; canvas.height=h
  draw(canvas.getContext('2d')!)
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  return texture
}

// A 2.16 m repeat in both directions. Variation is baked once, so mortar
// can fade into the face brick through normal mip filtering at distance.
function brick() {
  const map=paint(512,512,c=>{
    const rnd=random(7832)
    c.fillStyle='#fff8ee'; c.fillRect(0,0,512,512)
    const dx=512/10,dy=512/27
    for(let j=0;j<27;j++)for(let i=0;i<10;i++){
      const x=(i+j%2*.5)*dx,y=j*dy
      const v=161+Math.round(rnd()*56)
      for(const a of x+dx>512?[x,x-512]:[x]){
        c.fillStyle='#817874'; c.fillRect(a,y,dx-2,dy-1.5)
        c.fillStyle='rgb('+v+','+(v-2)+','+(v-4)+')'
        c.fillRect(a+1,y+1.8,dx-3,dy-3.1)
      }
    }
    const pixels=c.getImageData(0,0,512,512)
    for(let i=0;i<pixels.data.length;i+=4){
      const g=rnd()*44-22
      for(let k=0;k<3;k++)pixels.data[i+k]+=g
    }
    c.putImageData(pixels,0,0)
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  return map
}

export const enum Pane { Modern, Copper, Aluminum, Tudor, Ground, Hotel, Curtain, Dark }
const variants=8,types=8
// Glazing styles are drawn into a single atlas with a second, independently
// lit mask. Keep the rails and dark transoms silhouetted after sunset.
function windows(lit:boolean) {
  const w=192,h=160
  return paint(w*variants,h*types,c=>{
    const rnd=random(9853)
    for(let style=0;style<types;style++)for(let i=0;i<variants;i++){
      const old=style===Pane.Aluminum || style===Pane.Tudor
      const lobby=style===Pane.Ground, glass=style===Pane.Curtain
      const hotel=style===Pane.Hotel
      const blank=hotel||style===Pane.Dark
      const n=hotel||style===Pane.Tudor||lobby?3:2
      const steel=lit?'#030202':['#282f32','#572f2c','#b0a694','#f1e5cb','#4a4641','#b4b4af','#3b4b51','#9a958b'][style]
      const bright=!blank&&(lobby||glass||[1,3,4,7].includes(i))
      const warm=glass?'#ffe6bd':i===3?'#ffd8a5':'#ffbe78'
      const base=c.createLinearGradient(0,0,0,h)
      base.addColorStop(0,lit?(bright?warm:'#000'):(old?'#73818a':glass?'#547481':'#657b92'))
      base.addColorStop(.64,lit?(bright?(glass?'#7e6446':'#bf7b41'):'#000'):(glass?'#355063':'#3f4952'))
      base.addColorStop(1,lit?(bright?'#4a2a17':'#000'):(glass?'#283436':'#293337'))
      c.save(); c.translate(w*i,h*style)
      c.beginPath(); c.rect(0,0,w,h); c.clip()
      const rect=(x:number,y:number,a:number,b:number,ink:string)=>{
        c.fillStyle=ink; c.fillRect(x,y,a,b)
      }
      c.fillStyle=base; c.fillRect(0,0,w,h)
      for(let j=0;j<n;j++){
        const l=j*w/n,d=w/n
        const blind=[0,76,130,19,49,0,34,0][(i+(j===0?0:Math.floor(rnd()*3)))%8]
        if(!glass&&!lobby) {
          const y=hotel?(i===4||i===2?0:h):old||blank?Math.min(160,blind+17):blind
          rect(l,0,d,y,lit?(bright?'#643718':'#000'):hotel?'#c1c3bf99':old||blank?'#b3b1a59c':'#bdc2c470')
          for(let t=3;t<y;t+=4)rect(l,t,d,1,'#00000020')
        }
        for(let k=0;k<3;k++) {
          const x=l+rnd()*(d-16), top=rnd()*46+94
          rect(x,top,13+rnd()*18,h-top,'#10100f47')
        }
        if(!lit){
          rect(l,0,4,h,'#11152380')
          rect(l+5,0,1,h,'#e7ffff69')
          rect(l+6,0,d*.28,h,'#bbd4e80f')
        }
        if(j>0)rect(l-2,0,4,h,steel)
      }
      if(style===Pane.Tudor)for(let j=0;j<3;j++)rect(32+j*64,0,2,h,steel)
      if(old||style===Pane.Dark)rect(0,h*.51,w,4,steel)
      if(style===Pane.Tudor)for(const y of [39,117])rect(0,y,w,2,steel)
      if(lobby)rect(0,39,w,4,steel)
      if(style===Pane.Modern||style===Pane.Copper){
        rect(0,119,w,4,steel)
        for(const y of [131,143])rect(5,y,91,2,lit?'#0a0401':'#a4a6a1')
      }
      if(lobby||glass){
        for(const x of [18,90,151])rect(x,14,21,2,lit?'#ffe5ba':'#ffecd26b')
      }
      const frame=style===Pane.Tudor?6:glass?1.8:4
      rect(0,0,w,frame,steel); rect(0,h-frame,w,frame,steel)
      rect(0,0,frame,h,steel); rect(w-frame,0,frame,h,steel)
      if(!lit) {
        const shade=c.createLinearGradient(0,0,0,20)
        shade.addColorStop(0,'#02050d80'); shade.addColorStop(1,'#02050d00')
        c.fillStyle=shade; c.fillRect(0,0,w,20)
      }
      c.restore()
    }
  })
}

const labels=[
  'Archer House','Barrett House','Blackburn House','Bowen House','Busch House','Halloran House',
  'Haverfield House','Houck House','Houston House','Mendoza House','Norton House','Nosker House',
  'Raney House','Scott House','Torres House','Lawrence Tower','Drackett Tower','Jones Tower',
  'Taylor Tower','North Recreation Center','Curl Hall','Curl Market','Traditions',
  'Connecting Grounds','328 West Lane Avenue','Tom W. Davis Tower','Taylor','Tower','Jones','Drackett',
  'North Campus','Town Square'
]
const labelRows=Math.ceil(labels.length/2)
function signMap(){
  return paint(1280,labelRows*78,c=>{
    c.textAlign='center'; c.textBaseline='middle'
    labels.forEach((label,i)=>{
      c.font=label==='Connecting Grounds'||label==='Curl Market'?'italic 54px Georgia':'500 58px Helvetica, Arial, sans-serif'
      const text=c.font.includes('italic')?label:label.toUpperCase()
      const x=(i%2)*640+320,y=Math.floor(i/2)*78+41
      c.save(); c.translate(x,y)
      c.scale(612/c.measureText(text).width,1)
      c.fillStyle='#fff'
      c.fillText(text,0,0)
      c.restore()
    })
  })
}

// Read Columbus local time, including daylight saving changes. Refresh the
// four faces once per minute while visible without a background timer.
function clock(){
  const timezone=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',
    hour:'numeric',minute:'numeric',hour12:true})
  const map=paint(512,512,()=>{})
  const c=(map.image as HTMLCanvasElement).getContext('2d')!
  let previous=-1
  function update(){
    const epochMinute=Math.floor(Date.now()/60000)
    if(epochMinute===previous)return
    previous=epochMinute
    const parts=timezone.formatToParts(new Date(epochMinute*60000))
    const hours=Number(parts.find(p=>p.type==='hour')?.value)
    const minutes=Number(parts.find(p=>p.type==='minute')?.value)
    c.save()
    c.fillStyle='#f4eee2'; c.fillRect(0,0,512,512)
    c.translate(256,256); c.strokeStyle='#454942'; c.fillStyle='#282f32'
    c.lineWidth=7
    c.beginPath(); c.arc(0,0,219,0,2*Math.PI); c.stroke()
    c.font='bold 47px Georgia'; c.textAlign='center'; c.textBaseline='middle'
    for(let i=1;i<=12;i++){
      const theta=i*Math.PI/6
      c.fillText(String(i),174*Math.sin(theta),-174*Math.cos(theta))
    }
    for(let i=0;i<60;i++){
      c.fillRect(-2,-213,4,i%5===0?15:7)
      c.rotate(Math.PI/30)
    }
    for(const [a,l,w] of [[hours*30+minutes*.5,118,13],[minutes*6,157,9]]){
      c.save(); c.rotate(a*Math.PI/180)
      c.fillRect(-w/2,-l,w,l+26)
      c.restore()
    }
    c.beginPath(); c.arc(0,0,15,0,2*Math.PI); c.fill()
    c.restore()
    map.needsUpdate=true
  }
  update()
  return {map,update}
}

function banner() {
  return paint(384,896,c=>{
    const g=c.createLinearGradient(0,0,0,896)
    g.addColorStop(0,'#831726'); g.addColorStop(.65,'#c62139'); g.addColorStop(1,'#77172c')
    c.fillStyle=g; c.fillRect(0,0,384,896)
    c.strokeStyle='#ffffff32'; c.lineWidth=6
    for(let j=0;j<9;j++){
      c.beginPath(); c.moveTo(0,713+j*16); c.lineTo(130,520+j*16); c.lineTo(384,646+j*16); c.stroke()
    }
    c.textAlign='center'; c.fillStyle='white'; c.font='bold 65px Helvetica, sans-serif'
    c.fillText('NORTH',192,213); c.fillText('CAMPUS',192,285)
    c.font='italic 42px Georgia'; c.fillText('Town Square',192,366)
    c.fillRect(85,405,214,4)
  })
}

export function materials(){
  const lambert=(map:T.Texture|null=null)=>new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true})
  const luminous=(intensity:number,map:T.Texture,emission=map)=>{
    const m=lambert(map)
    m.emissive.setHex(0xffffff); m.emissiveMap=emission; m.emissiveIntensity=intensity
    m.userData.night=true
    return m
  }
  const face=clock(),dial=luminous(.75,face.map)
  dial.onBeforeRender=face.update
  const lettering=lambert(signMap())
  lettering.alphaTest=.39
  return {
    brick:lambert(brick()), finish:roofFinish(), panes:glazing(luminous(1.05,windows(false),windows(true))), paving:pavers(),
    detail:detailPaint(),lettering,dial, display:luminous(1.14,banner())
  }
}

type Finishes=ReturnType<typeof materials>
export class Yard {
  readonly brick:SiteBatch
  readonly finish:SiteBatch
  readonly panes:SiteBatch
  readonly paving:SiteBatch
  detail!:SiteBatch
  private zones=new Map<string,{x:number,z:number,batch:SiteBatch}>()
  readonly lettering:SiteBatch
  readonly dial:SiteBatch
  readonly display:SiteBatch
  private readonly batches:SiteBatch[]
  constructor(private m:Finishes){
    this.brick=new SiteBatch(m.brick)
    this.finish=new SiteBatch(m.finish)
    this.panes=new SiteBatch(m.panes)
    this.paving=new SiteBatch(m.paving)
    this.lettering=new SiteBatch(m.lettering)
    this.dial=new SiteBatch(m.dial)
    this.display=new SiteBatch(m.display)
    this.batches=[this.paving,this.brick,this.finish,this.panes,this.lettering,this.dial,this.display]
  }
  // Keep the major elevations in fixed batches. Porch hardware and trim
  // switch independently by block so High Street does not submit Lane's
  // courts and west-campus furniture every frame.
  zone(u:number,v:number){
    const grid=117
    const x=Math.round(u/grid)*grid,z=Math.round(v/grid)*grid
    const key=x+','+z
    if(!this.zones.has(key))this.zones.set(key,{x,z,batch:new SiteBatch(this.m.detail)})
    this.detail=this.zones.get(key)!.batch
  }
  level(base:number){
    this.detail.start({base})
    for(const s of this.batches)s.start({base})
  }
  addTo(root:T.Group,x:number,z:number){
    const mass=new T.Group()
    this.brick.addTo(mass,'Brick elevations')
    this.finish.addTo(mass,'Masonry, metal and roofing')
    this.panes.addTo(mass,'Sashes and curtains')
    this.paving.addTo(mass,'Town Square lawns and pavers')
    root.add(mass)
    function near(details:T.Group,x:number,z:number,range:number){
      const lod=new T.LOD()
      lod.position.set(x,0,z)
      details.position.set(-x,0,-z)
      lod.addLevel(details,0)
      lod.addLevel(new T.Group(),range,.12)
      root.add(lod)
    }
    for(const {x,z,batch} of this.zones.values()){
      const details=new T.Group()
      batch.addTo(details,'Porches, mullions and furniture')
      near(details,x,z,221)
    }
    const art=new T.Group()
    this.lettering.addTo(art,'Campus lettering')
    this.dial.addTo(art,'Davis clock faces')
    this.display.addTo(art,'Davis display')
    near(art,x,z,446)
  }
  pane(f:Bay,x:number,y:number,z:number,w:number,h:number,type:Pane,index=0,color=0xffffff){
    const i=Math.abs(Math.floor(Math.sin(index*151.17+Math.round(y*9))*255.3))%variants
    this.panes.quad(f(x-w/2,y-h/2,z),f(x+w/2,y-h/2,z),f(x+w/2,y+h/2,z),f(x-w/2,y+h/2,z),color,
      [(i+.009)/variants,1-(type+.99)/types,(i+.991)/variants,1-(type+.01)/types])
  }
  sign(f:Bay,x:number,y:number,z:number,w:number,h:number,name:string,color=0xe7e3d7){
    const i=labels.indexOf(name)
    if(i<0)return
    const u=i%2*.5,v=1-Math.floor(i/2)/labelRows
    for(const [d,tone] of [[.016,0x30282a],[0,color]]){
      this.lettering.quad(
        f(x-w/2+d,y-h/2-d,z-d),f(x+w/2+d,y-h/2-d,z-d),
        f(x+w/2+d,y+h/2-d,z-d),f(x-w/2+d,y+h/2-d,z-d),
        tone,[u+.003,v-.98/labelRows,u+.497,v-.02/labelRows])
    }
  }
  wall(f:Bay,x:number,y:number,z:number,w:number,h:number,tone:number){
    this.brick.quad(f(x-w/2,y-h/2,z),f(x+w/2,y-h/2,z),f(x+w/2,y+h/2,z),f(x-w/2,y+h/2,z),tone,
      [0,(y-h/2)/2.16,w/2.16,(y+h/2)/2.16])
  }
}
