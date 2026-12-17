import { CanvasTexture, SRGBColorSpace } from 'three'
import type { Rect } from '../transit/signs'
import { random } from '../../data'

// A single atlas for the whole river district. Sign faces occupy the upper
// half. The paving and canopy panels share a neutral, tintable lower half.
const rect=(x:number,y:number,w:number,h:number):Rect=>[(x+1)/1024,1-(y+h-1)/1536,(x+w-1)/1024,1-(y+1)/1536]
export const label=(i:number)=>rect((i%2)*512,Math.floor(i/2)*96,512,96)
export const screen=(i:number)=>rect((i%2)*384,384,384,216)
export const stone=rect(0,608,384,384), brick=rect(384,608,384,384)
export const diamonds=rect(768,384,256,256), turf=rect(768,640,256,352)

export const balusters=rect(0,1280,1024,256)
export const flowers=(i:number)=>rect(i*256,1024,256,256)

export function parkAtlas(){
  const canvas=document.createElement('canvas')
  canvas.width=1024
  canvas.height=1536
  const p=canvas.getContext('2d')!,rand=random(1774)
  function paint(x:number,y:number,w:number,h:number,c:string){
    p.fillStyle=c
    p.fillRect(x,y,w,h)
  }
  function name(text:string,x:number,y:number,h:number,w:number,ink='#fffbe7'){
    p.fillStyle=ink
    p.font='bold '+h+'px Arial, sans-serif'
    p.textAlign='center'
    p.fillText(text,x,y,w)
  }
  const signs=[
    ['LINCOLN TOWER PARK','#a8192b'],['RECREATIONAL SPORTS','#293037'],
    ['NORTH BANK PAVILION','#293b46'],['COLUMBUS COMMONS','#075f70'],
    ['THE SCIOTO MILE','#2b5560'],['GRANDVIEW HEIGHTS','#1a6086'],
    ['BICENTENNIAL PARK','#23636a'],['C  O  M  M  O  N  S','#195d2f'],
  ]
  signs.forEach(([title,bg],i)=>{
    const x=(i%2)*512,y=Math.floor(i/2)*96
    paint(x,y,512,96,bg)
    paint(x+13,y+10,486,3,i===0?'#fff7e5':'#f3d697')
    name(title,x+256,y+65,46,470)
    paint(x+13,y+84,486,2,'#e6d6bd')
  })
  for(let i=0;i<2;i++){
    const x=i*384
    paint(x,384,384,216,i?'#006268':'#0e456c')
    for(let j=0;j<24;j++){
      const h=12+rand()*52
      paint(x+j*16,599-h,14,h,i?'#107e7a':'#1a5d7c')
      if(j===5||j===17)paint(x+j*16+6,585-h,2,16,'#2f7f85')
    }
    name('JOHN F. WOLFE',x+192,434,19,300,'#e9e8aa')
    name('COLUMBUS',x+192,483,49,340)
    name('COMMONS',x+192,528,49,335)
    paint(x+104,543,176,3,'#d8dc7f')
  }
  paint(0,608,768,384,'#b9b8af')
  for(let i=0;i<2;i++){
    const w=i?32:96,h=i?16:96
    p.save()
    p.beginPath()
    p.rect(i*384,608,384,384)
    p.clip()
    for(let j=0;j<384/h;j++)for(let k=-1;k<384/w;k++){
      const c=i?209+Math.floor(rand()*43):226+Math.floor(rand()*12)
      paint(i*384+w*k+(i&&j%2?w/2:0),608+h*j,w-1,h-1,'rgb('+c+','+c+','+c+')')
    }
    p.restore()
  }
  paint(768,384,256,256,'#c6d6cf')
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    const x=768+i*85,y=384+j*85
    p.beginPath()
    p.moveTo(x+42.5,y);p.lineTo(x+85,y+42.5);p.lineTo(x+42.5,y+85);p.lineTo(x,y+42.5)
    p.fillStyle='#77928f'
    p.fill()
  }
  for(let j=0;j<16;j++)paint(768,640+22*j,256,22,j%2?'#b9b9b9':'#cdcdcd')
  for(let j=0;j<48000;j++)paint(rand()*1024,640+rand()*352,1+rand()*2,1,rand()>.5?'#fff3':'#130e061a')
  // Vary the tops of the flower drifts and paint two leaf scales so they
  // read as a bed from above, with distinct blooms at pedestrian height.
  for(let i=0;i<4;i++){
    const palette=['#feae28','#e75276','#dcd5fe','#ec5042']
    const leaf=['#1a4224','#295527','#437437','#719442','#a3bc50']
    const dab=(x:number,y:number,r:number,h:number,angle:number,col:string)=>{
      p.fillStyle=col
      p.beginPath();p.ellipse(x,1024+y,r,h,angle,0,Math.PI*2);p.fill()
    }
    for(let j=0;j<740;j++){
      const f=rand()*2-1,x=i*256+128+105*f
      const y=126+rand()*121-88*(1-f*f)*(1-j/1040)
      const col=leaf[Math.min(4,Math.floor(rand()*3+(243-y)/88))]
      dab(x,y,4+rand()*5,10+rand()*9,rand()*2-1,col)
    }
    for(let j=0;j<74;j++){
      const s=rand()*2-1,x=i*256+128+98*s,y=30+92*s*s+rand()*96
      const r=3+rand()*7
      dab(x,y+3,r,r,0,'#3e3523')
      for(let k=0;k<5;k++){
        const a=k*1.257
        dab(x+r*.6*Math.cos(a),y+r*.6*Math.sin(a),r*.53,r*.53,0,palette[i])
      }
      dab(x,y,r*.32,r*.32,0,'#ffdb79')
    }
  }
  // Repeating limestone spindles. A real solid sill, cap and end pier
  // carry their shadows, silhouette and walk collision at every bay.
  p.clearRect(0,1280,1024,256)
  for(let j=0;j<8;j++){
    const x=64+j*128
    for(let i=0;i<256;i++){
      const t=i/256
      const r=i<22||i>233?53:i<32||i>221?42:22+17*Math.sin(Math.PI*Math.pow(t,2.36))
      const shade=p.createLinearGradient(x-r,0,x+r,0)
      shade.addColorStop(0,'#9d9584')
      shade.addColorStop(.2,'#c9bead')
      shade.addColorStop(.59,'#e3dccb')
      shade.addColorStop(1,'#b6a88e')
      p.fillStyle=shade
      p.fillRect(x-r,1280+i,2*r,1)
    }
  }
  const texture=new CanvasTexture(canvas)
  texture.colorSpace=SRGBColorSpace
  texture.anisotropy=4
  return texture
}
