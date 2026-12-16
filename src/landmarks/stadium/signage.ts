import type { Batch, Bay } from './geometry'
import { canvas } from './canvas'

type Pen = CanvasRenderingContext2D
const white='#fffdfa'
const black='#171923'
const red='#c40d2d'
const width=1536, height=1024

// Large stadium signs, small gate plates and repeating LED strips share a single atlas.
const areas={
  pylon:[0,0,240,704], entrance:[244,0,500,550], crest:[748,0,560,486],
  ribbon:[246,552,1280,100], sponsor:[246,660,1280,76], padding:[246,744,1280,76],
  score:[246,828,1280,94], college:[246,930,1280,90],
  scarlet:[1316,0,216,144], gray:[1316,152,216,144],
  alumni:[1316,304,216,144], section:[750,492,544,55]
} as const

export type Sign=keyof typeof areas

export function signUV(key: Sign, start=0, end=1): [number,number,number,number] {
  const [x,y,w,h]=areas[key]
  return [(x+1+start*(w-2))/width,1-(y+h-1)/height,(x+1+end*(w-2))/width,1-(y+1)/height]
}

export function signPanel(batch: Batch,key: Sign,p: Bay,x: number,y: number,z: number,w: number,h: number){
  batch.quad(p(x-w/2,y-h/2,z),p(x+w/2,y-h/2,z),p(x+w/2,y+h/2,z),p(x-w/2,y+h/2,z),
    0xffffff,signUV(key))
}

export function gateNumber(batch: Batch,number: number,p: Bay,x: number,y: number,z: number,w: number) {
  const [u,v]=gateCell(number)
  const h=w*.5
  batch.quad(p(x-w/2,y-h/2,z),p(x+w/2,y-h/2,z),p(x+w/2,y+h/2,z),p(x-w/2,y+h/2,z),
     0xffffff,[(u+1)/width,1-(v+29)/height,(u+59)/width,1-(v+1)/height])
}

function gateCell(n: number) {
  return [((n-1)%4)*60,716+Math.floor((n-1)/4)*30]
}

function fit(p: Pen,text: string,x: number,y: number,w: number,h: number,color=white,serif=false){
  p.save()
  p.font=serif?'bold 100px Georgia, serif':'bold 100px Arial, sans-serif'
  p.textAlign='center'
  p.translate(x,y)
  p.scale(w/p.measureText(text).width,h/71)
  p.fillStyle=color
  p.fillText(text,0,35)
  p.restore()
}

function emblem(p: Pen,x: number,y: number,size: number) {
  // A single continuous folded stroke, painted locally at the size of the panel.
  p.save()
  p.translate(x,y)
  p.scale(size/100,size/100)
  p.strokeStyle=white
  p.lineWidth=5.3
  p.beginPath()
  p.moveTo(-11,-39)
  p.lineTo(11,-39)
  p.quadraticCurveTo(14,-8,47,11)
  p.quadraticCurveTo(7,62,-47,11)
  p.quadraticCurveTo(-16,-9,-11,-39)
  p.closePath()
  p.moveTo(-11,-38)
  p.quadraticCurveTo(-7,1,31,25)
  p.moveTo(-1,-10)
  p.quadraticCurveTo(-11,5,-28,23)
  p.moveTo(-18,13)
  p.quadraticCurveTo(-3,20,16,13)
  p.stroke()
  p.restore()
}

export function sponsorLine(p: Pen,x: number,y: number,w: number,h: number,background=black){
  p.fillStyle=background
  p.fillRect(x,y,w,h)
  fit(p,"DEFEND THE ’SHOE",x+w*.277,y+h*.5,w*.482,h*.65)
  emblem(p,x+w*.614,y+h*.5,h*.81)
  fit(p,'ANDURIL',x+w*.818,y+h*.5,w*.296,h*.64)
}

function blockLetter(p: Pen,x: number,y: number,size: number,tone: string,edge: string) {
  p.save()
  p.translate(x,y)
  p.scale(size/100,size/100)
  for (const [r,color] of [[50,edge],[47,tone],[31,edge],[28,black]] as const){
    p.fillStyle=color
    p.beginPath()
    for(let i=0;i<8;i++){
      const a=Math.PI*(.125+i*.25)
      p.lineTo(Math.sin(a)*r*.93,Math.cos(a)*r*1.09)
    }
    p.closePath()
    p.fill()
  }
  p.restore()
}

function crest(p: Pen) {
  // Cut-out silhouette of the scarlet block letter above the south video board.
  p.fillStyle=black
  p.beginPath()
  p.moveTo(8,486)
  p.lineTo(8,302)
  p.lineTo(77,211)
  p.lineTo(77,96)
  p.lineTo(174,0)
  p.lineTo(386,0)
  p.lineTo(483,96)
  p.lineTo(483,211)
  p.lineTo(552,302)
  p.lineTo(552,486)
  p.closePath()
  p.fill()
  blockLetter(p,280,238,440,red,white)
  // A shallow arch of hand-spaced letters is readable in a flyover.
  for(const backing of [true,false])for(let i=0;i<9;i++){
    const t=i-4
    const x=280+t*50
    const y=213+5*t*t
    const h=i===4?139:98
    p.fillStyle=black
    if(backing)p.fillRect(x-27,y-h/2-21,54,h+42)
    else fit(p,'OHIOSTATE'[i],x,y,i===4?44:37,h)
  }
}

// Slight wrinkles, hems and eyelets distinguish the printed vinyl from LED video.
function fabric(p: Pen,w: number,h: number) {
  for(let i=0;i<w;i+=9){
    const strip=p.createLinearGradient(i,0,i+7,0)
    strip.addColorStop(0,'rgba(255,255,240,.09)')
    strip.addColorStop(1,'rgba(3,1,7,.16)')
    p.fillStyle=strip
    const y=(Math.sin(i*14.88)+1)*h*.26
    p.fillRect(i,y,7,h-y)
  }
  p.strokeStyle='#827c7f'
  p.lineWidth=2
  p.strokeRect(1,1,w-2,h-2)
  p.fillStyle='#ddd5c9'
  for(let x=4;x<w;x+=w/14)for(const y of [4,h-4])p.fillRect(x,y,2,2)
}

export function bannerArt(){
  return canvas(width,height,p=>{
    function cell(key: Sign,paint: (w: number,h: number)=>void,background: string|null=black){
      const [x,y,w,h]=areas[key]
      p.save()
      p.translate(x,y)
      p.beginPath()
      p.rect(0,0,w,h)
      p.clip()
      if(background) {
        p.fillStyle=background
        p.fillRect(0,0,w,h)
      }
      paint(w,h)
      p.restore()
    }

    cell('pylon',(w,h)=>{
      for(let i=1;i<7;i++){
        p.fillStyle='#31303d'
        p.fillRect(0,i*98,w,2)
      }
      fit(p,'DEFEND',120,51,205,39)
      fit(p,'THE',120,100,109,39)
      fit(p,'’SHOE',120,149,165,39)
      emblem(p,120,366,130)
      fit(p,'ANDURIL',120,452,180,28)
      fabric(p,w,h)
    })
    cell('entrance',(w,h)=>{
      fit(p,'DEFEND',250,96,426,83)
      fit(p,'THE',250,201,211,83)
      fit(p,'’SHOE',250,306,313,83)
      emblem(p,126,452,76)
      fit(p,'ANDURIL',288,452,221,41)
      fabric(p,w,h)
    })
    cell('crest',()=>crest(p),null)
    cell('sponsor',(w,h)=>{
      sponsorLine(p,0,0,w,h)
      fabric(p,w,h)
    })
    cell('padding',(w,h)=>sponsorLine(p,0,0,w,h,red))
    cell('ribbon',(w,h)=>{
      for(let x=40;x<w;x+=80){
        p.fillStyle='#8c1220'
        p.beginPath()
        p.moveTo(x,0)
        p.lineTo(x+54,0)
        p.lineTo(x+8,h)
        p.lineTo(x-46,h)
        p.closePath()
        p.fill()
      }
      for(const x of [335,945])fit(p,'B U C K E Y E S',x,51,491,61,white,true)
      for(const x of [44,640,1236])blockLetter(p,x,50,80,red,white)
    },red)
    cell('score',()=>{
      fit(p,'HOME   28',197,48,323,59)
      fit(p,'Q4   •   02:16',642,48,359,53)
      fit(p,'AWAY   17',1080,48,313,59)
      p.fillStyle='#fc213d'
      p.fillRect(398,9,5,75)
      p.fillRect(878,9,5,75)
    })
    cell('college',()=>fit(p,'THE OHIO STATE UNIVERSITY',640,46,1185,56,white,true),red)
    cell('section',()=>fit(p,'G O   B U C K S',272,27,462,36,white,true),red)
    for(const name of ['scarlet','gray','alumni'] as const){
      const gray=name==='gray'
      cell(name,(w,h)=>{
        p.fillStyle=gray?red:white
        p.fillRect(0,8,w,6)
        p.fillRect(0,h-14,w,6)
        if(name==='alumni')fit(p,'OHIO',w/2,h/2,184,69,white,true)
        else blockLetter(p,w/2,h/2,101,red,white)
      },gray?'#bdc7d3':red)
    }
    for(let n=1;n<=40;n++){
      const [x,y]=gateCell(n)
      p.fillStyle='#eeebe1'
      p.fillRect(x,y,60,30)
      fit(p,String(n),x+30,y+15,n<10?16:31,23,black)
    }
  })
}
