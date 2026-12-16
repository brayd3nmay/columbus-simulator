import * as T from 'three'
import { random } from '../../data'

export type UV = [number,number,number,number]
type Pen = CanvasRenderingContext2D
const size = 2048
function region(x:number,y:number,w:number,h:number):UV {
  return [(x+1)/size,1-(y+h-1)/size,(x+w-1)/size,1-(y+1)/size]
}
export const blank:UV = [.008,.992,.008,.992]
export const roof:UV = [.055,.992,.055,.992]
export const stone=region(0,64,512,448), brick=region(512,64,512,448)
export const glass=region(1024,0,512,512), doors=region(1536,0,512,512)
export const rib=region(0,512,512,512), vault=region(512,512,512,512)
export const block=region(1024,512,256,256), medal=region(1280,512,256,256)
export const lamp=region(1024,768,256,256), bleacher=region(1280,768,256,256)
export const marquee=region(1536,512,512,256), grille=region(1536,768,512,256)

export function letter(p:Pen,x:number,y:number,w:number,h:number,fill='#be1737',rim='#f8f3e6') {
  p.save()
  p.translate(x,y)
  p.scale(w/100,h/100)
  p.beginPath()
  for(const [r,t] of [[46,16],[25,8]]) {
    p.moveTo(-r+t,-r); p.lineTo(r-t,-r); p.lineTo(r,-r+t); p.lineTo(r,r-t)
    p.lineTo(r-t,r); p.lineTo(-r+t,r); p.lineTo(-r,r-t); p.lineTo(-r,-r+t); p.closePath()
  }
  p.fillStyle=fill;p.fill('evenodd')
  p.lineWidth=2.6;p.strokeStyle=rim;p.stroke()
  p.restore()
}

function sheet(resolution=size) {
  const c=document.createElement('canvas')
  c.width=c.height=resolution
  const p=c.getContext('2d')!
  p.scale(resolution/size,resolution/size)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return {p,map}
}

/** One pair of maps for masonry, stamped metal, entry doors, glass and lettering.
 * Only the storefronts, spotlights and a selection of windows light up at dusk. */
export function makeAtlas() {
  const {p,map}=sheet(),{p:e,map:emissiveMap}=sheet(size/2)
  const rng=random(1998)
  const fill=(p:Pen,color:string,x:number,y:number,w:number,h:number)=>{
    p.fillStyle=color;p.fillRect(x,y,w,h)
  }
  fill(p,'#fff',0,0,size,size)
  fill(e,'#000',0,0,size,size)
  fill(p,'#949193',68,0,224,64)

  // Staggered Flemish-red brick and pale ashlar for the 1950s arenas.
  for(const i of [0,1]){
    const x=i*512
    const w=i?14:64,h=i?5.6:28
    p.save();p.beginPath();p.rect(x,64,512,448);p.clip()
    fill(p,i?'#946958':'#998f81',x,64,512,448)
    for(let j=0;j<448/h;j++)for(let a=-1;a<512/w;a++){
      const hue=i?12+7*rng():32
      const tone=i?33+rng()*13:69+rng()*8
      fill(p,'hsl('+hue+','+(i?41:16)+'%,'+tone+'%)',x+w*(a+(j%2)*.5),64+j*h,w-.75,h-.64)
    }
    p.restore()
  }
  for(const [x,isDoor] of [[1024,false],[1536,true]] as const){
    const n=isDoor?4:6,h=isDoor?2:5
    fill(p,'#222c33',x,0,512,512)
    for(let i=0;i<n;i++)for(let j=0;j<h;j++){
      const w=512/n,b=isDoor?(j?378:134):512/h
      const X=x+i*w,Y=isDoor&&j?134:j*b
      const tile=p.createLinearGradient(0,Y,0,Y+b)
      tile.addColorStop(0,rng()<.46?'#7193aa':'#617e91')
      tile.addColorStop(.55,'#445c6c');tile.addColorStop(1,'#273943')
      p.fillStyle=tile;p.fillRect(X+3,Y+3,w-6,b-6)
      fill(p,'#ced7d655',X+4,Y+4,2,b-8)
      if(!isDoor&&rng()<.45)fill(p,'#324451',X+3,Y+4,w-6,b*(.1+.32*rng()))
      const light=e.createLinearGradient(0,Y,0,Y+b)
      const lit=isDoor||rng()<.73
      light.addColorStop(0,lit?(rng()<.72?'#ffc37a':'#c2d6ed'):'#453d34')
      light.addColorStop(1,lit?'#865c42':'#21212a')
      e.fillStyle=light;e.fillRect(X+4,Y+4,w-8,b-8)
      if(isDoor&&j){
        for(const pen of [p,e]){
          fill(pen,'#191819',X+3,458,w-6,51)
          fill(pen,'#282424',X+3,195,w-6,8)
          fill(pen,'#bc1430',X+3,236,w-6,18)
          fill(pen,'#aaa59a',X+(i%2?11:w-15),273,5,102)
        }
      }
    }
  }
  for(let j=0;j<32;j++){
    fill(p,j%2?'#baafa3':'#b4aa9f',j*16,512,16,512)
    fill(p,'#ddcfc2',j*16,512,4,512)
    fill(p,'#807872',j*16+13,512,3,512)
    fill(p,j%4===0?'#d9dad9':'#dcdddb',512+j*16,512,16,512)
    fill(p,'#bcbec0',512+j*16,512,1,512)
  }
  for(let j=0;j<32;j++){
    fill(p,j%2?'#a19490':'#41393c',1536,768+8*j,512,8)
  }
  for(const pen of [p,e]){
    fill(pen,'#262d36',1024,512,256,256)
    letter(pen,1152,640,201,235)
    fill(pen,'#e6e0d0',1280,512,256,256)
    pen.beginPath();pen.arc(1408,640,106,0,Math.PI*2)
    pen.lineWidth=11;pen.strokeStyle='#af1733';pen.stroke()
    letter(pen,1408,640,139,162)
    fill(pen,'#27313b',1024,768,256,256)
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      pen.beginPath();pen.arc(1056+i*64,800+j*64,25,0,Math.PI*2)
      pen.fillStyle='#fff1d8';pen.fill()
    }
    const banner=pen.createLinearGradient(1536,512,2048,768)
    banner.addColorStop(0,'#780d24');banner.addColorStop(.64,'#d62140');banner.addColorStop(1,'#76051c')
    pen.fillStyle=banner;pen.fillRect(1536,512,512,256)
    for(let i=0;i<6;i++)fill(pen,'#ffffff12',1536,660+i*9,512,4)
    pen.fillStyle='#ffffff';pen.textAlign='center'
    pen.font='900 italic 73px Arial, sans-serif';pen.fillText('#GoBucks',1792,642,371)
    pen.font='600 24px Arial, sans-serif';pen.fillText('SCHOTTENSTEIN CENTER',1792,702,338)
  }
  for(let i=0;i<16;i++)for(let j=0;j<8;j++){
    const x=1280+i*16,y=768+j*32
    fill(p,'#685057',x,y,16,32)
    fill(p,rng()<.4?'#92182a':'#b62031',x+1,y+4,14,22)
    fill(p,'#dd4657',x+1,y+2,14,4)
  }

  const captions=new Map<string,UV>()
  function sign(text:string,red=false):UV{
    const id=(red?'red:':'')+text
    const previous=captions.get(id)
    if(previous)return previous
    const n=captions.size,x=512*(n%4),y=1024+Math.floor(n/4)*64
    for(const pen of [p,e]){
      fill(pen,red?'#a7182f':'#24282d',x,y,512,64)
      pen.fillStyle='#fff5e1'
      pen.textAlign='center'
      pen.font='bold 39px Arial, sans-serif'
      pen.fillText(text,x+256,y+46,480)
    }
    const uv=region(x,y,512,64)
    captions.set(id,uv)
    return uv
  }
  const material=new T.MeshLambertMaterial({
    vertexColors:true,side:T.DoubleSide,map,emissive:0xffefd9,emissiveMap,emissiveIntensity:.83
  })
  material.userData.night=true
  return {material,sign}
}
export type Atlas=ReturnType<typeof makeAtlas>
