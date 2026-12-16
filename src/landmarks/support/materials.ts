import { CanvasTexture, DoubleSide, MeshLambertMaterial, SRGBColorSpace } from 'three'
import { random } from '../../data'
import { blank, type Finishes, type UV } from '../westCampus/atlas'

// A single pair of atlases for all five districts. The panel dimensions
// match the typical brick bays and standing seams of these buildings.
const size=1024
const rect=(x:number,y:number,w:number,h:number):UV=>[
  (x+1.5)/size,1-(y+h-1.5)/size,(x+w-1.5)/size,1-(y+1.5)/size,
]
const tile=(i:number)=>rect(256*(i%4),160*Math.floor(i/4),256,160)
export const brick=tile(0),steel=tile(1),roof=tile(2),shingle=tile(3)
export const glass=tile(4),ribbon=tile(5),window=tile(6),entry=tile(7)
export const garage=tile(8),aged=tile(9),vents=tile(10),fan=tile(11)
export const solar=tile(12),block=tile(13),cladding=tile(14),bush=rect(860,480,164,160)
export const concrete=rect(686,684,330,330)
const light:UV=[.97,.354,.97,.354]

function sheet(bg:string){
  const canvas=document.createElement('canvas')
  canvas.height=canvas.width=size
  const pen=canvas.getContext('2d')!
  pen.fillStyle=bg
  pen.fillRect(0,0,size,size)
  const texture=new CanvasTexture(canvas)
  texture.colorSpace=SRGBColorSpace
  texture.anisotropy=4
  return {pen,texture}
}

export function surfaces():Finishes {
  const {pen:p,texture:map}=sheet('#fff')
  const {pen:e,texture:emissiveMap}=sheet('#000')
  const rnd=random(2835)
  type Pen=CanvasRenderingContext2D
  function paint(c:Pen,col:string|CanvasGradient,x:number,y:number,w:number,h:number){
    c.fillStyle=col
    c.fillRect(x,y,w,h)
  }
  const fill=(col:string|CanvasGradient,x:number,y:number,w:number,h:number)=>paint(p,col,x,y,w,h)
  const glow=(col:string,x:number,y:number,w:number,h:number)=>paint(e,col,x,y,w,h)
  function panel(k:number,draw:()=>void){
    for(const c of [p,e]){
      c.save()
      c.translate(k%4*256,Math.floor(k/4)*160)
      c.beginPath()
      c.rect(0,0,256,160)
      c.clip()
    }
    draw()
    p.restore()
    e.restore()
  }
  for(const k of [0,3,13])panel(k,()=>{
    const w=k===0?11:32,h=k===0?4:k===3?9:16
    fill(k===0?'#b39582':'#b1b1ac',0,0,256,160)
    for(let row=0;row<160/h;row++)for(let i=-1;i<256/w;i++){
      const x=(i+(row%2)*.5)*w
      const color=k===0?'hsl('+(11+rnd()*6)+' 37% '+(37+rnd()*13)+'%)':
        'hsl(40 7% '+((k===3?58:78)+rnd()*13)+'%)'
      fill(color,x,row*h,w-.45,h-.48)
      fill('#31190c32',x,row*h,w-.3,.9)
    }
  })
  for(const k of [1,9,14])panel(k,()=>{
    fill(k===9?'#c2c3bc':'#edece7',0,0,256,160)
    for(let x=0;x<256;x+=k===14?42.7:8){
      fill('#343a414f',x,0,1.35,160)
      fill('#ffffffa8',x+1.5,0,1.6,160)
      fill('#65574b14',x+3,0,1.2+rnd()*4,160)
    }
    if(k===9){
      for(let i=0;i<420;i++){
        const x=rnd()*256,y=rnd()*160
        fill(rnd()<.6?'#61453055':'#70503d39',x,y,1+rnd()*3,1+rnd()*16)
      }
    }
  })
  panel(2,()=>{
    fill('#faf9f5',0,0,256,160)
    for(let i=0;i<256;i+=32){
      fill('#685e562c',i,0,1,160)
      fill('#ccc4ba2e',i+1,0,1,160)
    }
    for(let i=0;i<800;i++)fill('#50463511',rnd()*256,rnd()*160,rnd()*4,1)
  })
  for(const k of [4,5,6,7])panel(k,()=>{
    const count=k===4?4:k===5?6:k===6?1:2
    const w=256/count
    fill('#232e36',0,0,256,160)
    for(let i=0;i<count;i++){
      const x=i*w
      const pane=p.createLinearGradient(x,0,x+w*.19,157)
      pane.addColorStop(0,k===4?'#7199bd':'#536878')
      pane.addColorStop(.52,k===4?'#4f789e':'#334756')
      pane.addColorStop(.55,k===4?'#3d6682':'#2c3a43')
      pane.addColorStop(1,k===4?'#274257':'#202b31')
      fill(pane,x+1.8,3,w-3.4,154)
      fill('#a0bdce61',x+1,3,1,154)
      fill('#ffffff18',x+3,3,w*.43,154)
      glow((i===0||i===3||k===6)?'#544432':'#ffd398',x+2,4,w-4,151)
      if(k===4||k===7){
        const h=k===4?101:36
        for(const c of [p,e])paint(c,'#242d36',x,h,w,3)
        if(k===7){
          fill('#a0a099',x+1,0,4,160)
          fill('#dad1b7',x+16,93,w-30,2)
          fill('#a5a39d',x+(i===0?w-18:16),79,3,34)
          fill('#24262a',x,154,w,6)
        }
      }
    }
  })
  panel(8,()=>{
    fill('#c9c7be',0,0,256,160)
    for(let j=0;j<10;j++){
      fill('#685d53',0,j*16,256,1.3)
      fill('#f2ede3',0,j*16+1.5,256,1.9)
    }
    for(let i=0;i<4;i++){
      fill('#31373b',14+61*i,66,46,11)
      fill('#708690',16+61*i,68,42,4)
    }
    fill('#3b3937',0,155,256,5)
  })
  panel(10,()=>{
    fill('#2d3439',0,0,256,160)
    for(let y=2;y<160;y+=8)fill('#939994',0,y,256,3)
    for(const x of [3,126,249])fill('#b0b2af',x,0,4,160)
  })
  panel(11,()=>{
    fill('#868685',0,0,256,160)
    p.scale(1.6,1)
    p.translate(80,80)
    p.fillStyle='#262a2d'
    p.beginPath();p.arc(0,0,73,0,2*Math.PI);p.fill()
    for(let i=0;i<8;i++){
      p.rotate(Math.PI/4)
      p.beginPath();p.moveTo(0,0);p.lineTo(10,57);p.lineTo(39,42);p.closePath()
      p.fillStyle='#656766';p.fill()
    }
    p.strokeStyle='#aaa9a3'
    for(let i=8;i<74;i+=12){p.beginPath();p.arc(0,0,i,0,2*Math.PI);p.stroke()}
  })
  panel(12,()=>{
    fill('#233745',0,0,256,160)
    for(let i=0;i<256;i+=16)fill('#758190',i,0,1,160)
    for(let y=0;y<160;y+=16)fill('#63758a',0,y,256,1)
    p.strokeStyle='#b9bdbe'
    p.lineWidth=5
    p.strokeRect(2,2,252,156)
  })
  panel(15,()=>{
    fill('#436035',0,0,256,160)
    for(let i=0;i<1800;i++)fill(rnd()>.43?'#758c43':'#273e20',rnd()*256,rnd()*160,rnd()*7+1,rnd()*4+1)
  })
  // Shared geometry samples the west campus blank UV for solid details.
  fill('#fff',blank[0]*size-27,(1-blank[1])*size-27,54,54)
  glow('#fff2bb',975,645,42,31)
  // Jointed concrete at the service yards and accessible entrances.
  fill('#b4b0a7',686,684,330,330)
  for(let i=0;i<7200;i++){
    const w=rnd()*4.3
    fill(rnd()<.56?'#57555a20':'#fcf8ef20',688+rnd()*323,686+rnd()*322,w,w*.61)
  }
  for(let i=0;i<22;i++){
    const x=713+rnd()*269,y=710+rnd()*260
    const stain=p.createRadialGradient(x,y,0,x,y,12+rnd()*32)
    stain.addColorStop(0,'#3e35311f')
    stain.addColorStop(1,'#3e353100')
    fill(stain,x-45,y-45,90,90)
  }
  fill('#8e8b85',685,683,331,4)
  fill('#8e8b85',685,683,4,331)
  const material=new MeshLambertMaterial({map,vertexColors:true,side:DoubleSide,emissiveMap,emissive:0xfff1df,emissiveIntensity:.6})
  material.userData.night=true
  const labels=new Map<string,UV>()
  function sign(text:string,red=false){
    const k=text+Number(red)
    const existing=labels.get(k)
    if(existing)return existing
    const x=labels.size%2*340,y=680+Math.floor(labels.size/2)*37
    if(y+37>size)throw new Error('Support district plaque atlas is full')
    fill(red?'#9d162a':'#343739',x,y,340,37)
    for(const c of [p,e]){
      c.textAlign='center'
      c.textBaseline='middle'
      c.font='bold 24px Arial'
      c.fillStyle=c===p?'#fffdf5':'#dfcbb0'
      c.fillText(text,x+170,y+19,329)
    }
    const uv=rect(x,y,340,37)
    labels.set(k,uv)
    return uv
  }
  return {material,light,sign}
}
