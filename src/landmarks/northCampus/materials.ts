import * as T from 'three'
import { random } from '../../data'

type Pen=CanvasRenderingContext2D
type Slot=[x:number,y:number,w:number,h:number]

// Both glass maps share the same sheet. Crossbars, shades and books stay
// unlit when the room behind them lights up. The padding prevents mip bleed.
const slots={
  regular:[0,0,176,176], shade:[176,0,176,176], dark:[352,0,176,176],
  arch:[528,0,176,176], archDark:[704,0,176,176], archShade:[880,0,176,176],
  round:[1056,0,176,176], louver:[1232,0,176,176], bulb:[1408,0,64,64],
  study:[0,176,448,232], lecture:[448,176,448,232], fan:[896,176,320,232],
  doors:[1216,176,320,232], curtain:[0,408,512,264], frosted:[512,408,512,264],
  band:[1024,408,512,148], lab:[1024,556,352,264], course:[0,672,416,224],
  coping:[416,672,208,208], tile:[624,672,240,240], vent:[864,672,160,160],
  portal:[1376,556,160,272], streetSign:[1024,820,512,96], scott:[1024,916,512,88],
  library:[0,896,416,96], caldwell:[416,912,512,96], plate:[864,832,144,80]
} satisfies Record<string,Slot>
export type Cell = keyof typeof slots
const width=1536, height=1024
export function uv(cell:Cell):[number,number,number,number] {
  const [x,y,w,h]=slots[cell]
  return [(x+4)/width,1-(y+h-4)/height,(x+w-4)/width,1-(y+4)/height]
}

function painted(w:number,h:number,draw:(c:Pen)=>void){
  const canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  draw(canvas.getContext('2d')!)
  const t=new T.CanvasTexture(canvas)
  t.colorSpace=T.SRGBColorSpace
  t.anisotropy=4
  t.wrapS=t.wrapT=T.RepeatWrapping
  return t
}

function brickwork(){
  const rand=random(1843)
  return painted(768,512,c=>{
    c.fillStyle='#b8917c'
    c.fillRect(0,0,768,512)
    for(let i=0;i<44;i++)for(let j=-1;j<24;j++){
      const x=j*32+(i%2)*16, y=i*512/44
      const r=rand(), g=rand()
      c.fillStyle='rgb('+(140+r*53)+' '+(60+r*33+g*8)+' '+(39+r*31+g*8)+')'
      c.fillRect(x,y,30.5,10.26)
      c.fillStyle='#4716184c'
      c.fillRect(x,y+.2,30.5,1)
      c.fillStyle='#ffebc62a'
      c.fillRect(x,y+9.3,30.5,.86)
    }
    for(let i=0;i<16200;i++){
      c.fillStyle=i%2?'#fff1e822':'#25090e27'
      c.fillRect(rand()*768,rand()*512,1+rand()*2,1)
    }
  })
}

function windowCell(c:Pen,cell:Cell,w:number,h:number,night:boolean) {
  const rand=random(367+cell.charCodeAt(1))
  const cut=cell.startsWith('arch')||cell==='study'||cell==='lecture'||cell==='fan'
  const industrial=['band','curtain','frosted','lab','course'].includes(cell)
  const dark=cell==='archDark'||cell==='dark'
  const shade=cell==='shade'||cell==='archShade'
  const cool=cell==='curtain'||cell==='frosted'||cell==='band'
  const frame=night?'#07070a':industrial?'#535f66':'#e4e6dd'
  const circle=cell==='round'||cell==='louver'
  c.beginPath()
  if(cut) {
    const rise=Math.min(h*.994,w/2)
    c.moveTo(0,h)
    c.lineTo(0,rise)
    c.ellipse(w/2,rise,w/2,rise,0,Math.PI,Math.PI*2)
    c.lineTo(w,h)
    c.closePath()
  } else if(circle)c.arc(w/2,h/2,w/2,0,Math.PI*2)
  else c.rect(0,0,w,h)
  c.clip()
  const g=c.createLinearGradient(0,0,w*.04,h)
  const tones=night ? dark?['#152033','#14161e','#050707']:
    cool?['#fff5ce','#b5d0c7','#6d979c']:['#ffecbc','#edc788','#96715a']:
    cool?['#bad1db','#679298','#305461']:['#9dbccd','#5e7b90','#273e52']
  tones.forEach((v,i)=>g.addColorStop(i/2,v))
  c.fillStyle=g
  c.fillRect(0,0,w,h)
  // Lamp bars, books and the desks behind the mullions.
  for(let k=0;k<(w>300?5:2);k++){
    const x=w*(k+rand()*.45)/(w>300?5:2)
    const y=h*(.13+rand()*.28)
    c.fillStyle=night?(dark?'#172230':'#fffde7'):'#fffbde73'
    c.fillRect(x,y,Math.min(w*.26,54),3)
  }
  if(cell==='doors'){
    c.fillStyle=night?'#5f5243':'#283438'
    c.fillRect(0,h*.63,w,h*.37)
    c.fillStyle=night?'#987c50':'#465268'
    c.fillRect(0,h*.86,w,h*.14)
    for(let i=0;i<7;i++){
      c.fillStyle=night?'#fff1c4':'#f9efd24d'
      c.fillRect(i*w/7,45,25,3)
    }
    for(const k of [0,1]) {
      const x=(k+.28)*w/2
      c.fillStyle=night?'#aaa18b':'#f6eee1ba'
      c.fillRect(x,h*.33,21,29)
      c.fillStyle=night?'#591623':'#802e34'
      c.fillRect(x,h*.33,21,6)
      c.fillRect(x+3,h*.33+13,15,2)
      c.fillRect(x+3,h*.33+19,11,2)
    }
  }
  if(cell==='study'||cell==='lecture'){
    c.fillStyle=night?'#59402cb0':'#251b2b85'
    c.fillRect(0,h*.64,w,h*.36)
    for(let i=0;i<2;i++) {
      const y=h*(.57+i*.153)
      c.fillStyle=night?'#231e24c5':'#15152899'
      c.fillRect(0,y+26,w,5)
      for(let x=0;x<w;x+=6){
        if(rand()<.16)continue
        const r=rand()*13+10
        c.fillStyle=['#532e27a0','#68482990','#245068a0','#b494577a','#a3af9970'][Math.floor(rand()*5)]
        c.fillRect(x,y+26-r,5,r)
      }
    }
  }
  if(shade) {
    c.fillStyle=night?'#847664':'#98a4ac'
    c.fillRect(0,0,w,h*.48)
    c.fillStyle='#22232a35'
    for(let y=0;y<h*.48;y+=4)c.fillRect(0,y,w,1)
  }
  if(cell==='frosted'){
    c.fillStyle=night?'#ddf5d59e':'#73999da4'
    c.fillRect(0,0,w,h)
  }
  const n=cell==='study'||cell==='lecture'?6:cell==='fan'?5:
    cell==='curtain'||cell==='band'||cell==='frosted'?8:cell==='lab'?4:cell==='course'?5:2
  const rows=cell==='portal'?5:cell==='study'||cell==='lecture'||cell==='fan'||cell==='curtain'||
    cell==='frosted'?3:cell==='louver'?13:cell==='band'?1:2
  const bar=industrial?3.5:5
  for(let i=0;i<n;i++) {
    c.fillStyle='rgba(13,18,33,'+(.05+rand()*.18)+')'
    c.fillRect(w*i/n,0,w/n,h)
  }
  for(let j=1;j<rows;j++) {
    c.fillStyle='#15202b89'
    c.fillRect(0,h*j/rows,w,bar+3)
    c.fillStyle=frame
    c.fillRect(0,h*j/rows-bar/2,w,bar)
  }
  if(cell!=='louver') for(let i=1;i<n;i++){
    c.fillStyle='#16243385'
    c.fillRect(w*i/n,0,bar+3,h)
    c.fillStyle=frame
    c.fillRect(w*i/n-bar/2,0,bar,h)
  }
  c.strokeStyle=night?'#030509':'#2f2d32'
  c.lineWidth=22
  c.stroke()
  c.strokeStyle=frame
  c.lineWidth=11
  c.stroke()
  c.strokeStyle=night?'#161320':'#453d37'
  c.lineWidth=5
  c.stroke()
}

function atlas(night:boolean){
  return painted(width,height,c=>{
    for(const key of Object.keys(slots) as Cell[]){
      const [x,y,ww,hh]=slots[key],w=ww-8,h=hh-8
      c.save()
      c.translate(x+4,y+4)
      c.beginPath()
      c.rect(0,0,w,h)
      c.clip()
      if(key==='bulb'){
        c.fillStyle=night?'#fff6d4':'#ede0ce'
        c.fillRect(0,0,w,h)
      }else if(key==='portal'){
        // Glazed terracotta above and around the east arcade's through arch.
        c.scale(w/6.8,h/13.55)
        c.beginPath()
        c.moveTo(0,13.55)
        c.arc(3.4,3.4,3.4,Math.PI,2*Math.PI)
        c.lineTo(6.8,13.55)
        c.lineTo(5.48,13.55)
        c.arc(3.4,6.03,2.08,0,Math.PI,true)
        c.lineTo(1.32,13.55)
        c.closePath()
        c.clip()
        c.fillStyle=night?'#060302':'#b2736e'
        c.fillRect(0,0,6.8,13.55)
        c.strokeStyle=night?'#080405':'#d29789'
        c.lineWidth=.025
        for(let i=-12;i<34;i++){
          c.beginPath()
          c.moveTo(0,i*.65)
          c.lineTo(6.8,i*.65+6.8)
          c.moveTo(0,i*.65)
          c.lineTo(6.8,i*.65-6.8)
          c.stroke()
        }
      }else if(key==='tile'||key==='coping'){
        const rand=random(537)
        c.fillStyle=night?'#000':'#877c6d'
        c.fillRect(0,0,w,h)
        const n=key==='tile'?7:3
        for(let i=0;i<n;i++)for(let j=0;j<n;j++){
          const v=Math.floor(178+25*rand())
          c.fillStyle=night?'#000':'rgb('+v+' '+(v-7)+' '+(v-15)+')'
          c.fillRect(i*w/n+.6,j*h/n+.6,w/n-1.2,h/n-1.2)
        }
        if(night){
          const spill=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.63)
          spill.addColorStop(0,'#483119')
          spill.addColorStop(.52,'#302114')
          spill.addColorStop(1,'#060402')
          c.fillStyle=spill
          c.fillRect(0,0,w,h)
        }
      }else if(key==='vent'){
        c.fillStyle=night?'#000':'#424047'
        c.fillRect(0,0,w,h)
        c.fillStyle=night?'#000':'#909596'
        for(let i=0;i<=9;i++)c.fillRect(0,i*h/9,w,4)
      }else if(['streetSign','scott','library','caldwell','plate'].includes(key)) {
        const label=key==='streetSign'?'Caldwell Laboratory':key==='scott'?'SCOTT LABORATORY':
          key==='caldwell'?'CALDWELL LABORATORY':'18th Avenue Library'
        c.fillStyle=night?'#421411':'#992428'
        if(key==='library'||key==='plate')c.fillRect(0,0,w,h)
        c.fillStyle=night?'#b6a883':'#f4ece4'
        c.font='bold '+(key==='plate'?15:key==='library'?43:50)+'px Arial, sans-serif'
        c.textAlign='center'
        c.textBaseline='middle'
        c.fillText(label,w/2,h/2,w-10)
      }else windowCell(c,key,w,h,night)
      c.restore()
    }
  })
}

export function materials(){
  const base={vertexColors:true,side:T.DoubleSide}
  const glass=new T.MeshLambertMaterial({...base,map:atlas(false),alphaTest:.37,
    emissive:0xfffaf0,emissiveIntensity:.94,emissiveMap:atlas(true)})
  glass.userData.night=true
  glass.customProgramCacheKey=()=> 'north-campus-glass'
  glass.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      totalEmissiveRadiance *= 1. - .78*smoothstep(390.,2000.,length(vViewPosition));
    `)
    // The top rows contain only glazing. Leave the lettering, brickwork
    // and paving below them matte while the glass reflects the canopy.
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 px = vec2(vMapUv.x, 1.-vMapUv.y)*vec2(1536.,1024.);
      if ((px.y<672. && px.x<1376.) || (px.y>176. && px.y<556.) ||
          (px.x<416. && px.y<896.)) {
        vec3 gaze = normalize(vViewPosition);
        vec3 ray = inverseTransformDirection(reflect(-gaze,normal),viewMatrix);
        float edge = 1.-clamp(abs(dot(gaze,normal)),0.,1.);
        float trees = .09+.028*cos(ray.z*52.)+.024*sin(ray.x*31.);
        float sky = smoothstep(trees-.025,trees+.044,ray.y);
        float day = 1.-clamp(emissive.r,0.,1.);
        vec3 above = mix(vec3(.031,.057,.12),vec3(.24,.4,.58),day);
        vec3 reflected = mix(vec3(.013,.026,.021),above,sky);
        outgoingLight=mix(outgoingLight,reflected,.044+.28*edge*edge*edge);
      }
      #include <opaque_fragment>
    `)
  }
  return {
    brick:new T.MeshLambertMaterial({...base,map:brickwork()}),
    solid:new T.MeshLambertMaterial(base),
    glass
  }
}
export type Finishes=ReturnType<typeof materials>
