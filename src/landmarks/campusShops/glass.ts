import { random } from '../../data'
import { Atlas, type Front, type Patch } from './mesh'

export function print(c:CanvasRenderingContext2D,text:string,x:number,y:number,w:number,h:number,
  color:string,font='bold 100px Arial',stroke?:string){
  c.save()
  c.font=font
  c.textAlign='center'
  c.textBaseline='alphabetic'
  const m=c.measureText(text),height=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent
  c.translate(x,y)
  c.scale(w/m.width,h/height)
  const base=height*.5-m.actualBoundingBoxDescent
  if(stroke){
    c.lineJoin='round'
    c.strokeStyle=stroke
    c.lineWidth=6
    c.strokeText(text,0,base)
  }
  c.fillStyle=color
  c.fillText(text,0,base)
  c.restore()
}

function masonry(atlas:Atlas,color:string,mortar:string,across=14,high=32){
  const rng=random(426)
  return atlas.art(256,256,(c,w,h)=>{
    c.fillStyle=mortar
    c.fillRect(0,0,w,h)
    const dx=w/across,dy=h/high
    for(let i=0;i<high;i++)for(let j=-1;j<across;j++){
      const x=dx*(j+i%2*.5),y=dy*i
      c.fillStyle=color
      c.fillRect(x,y,dx-1,dy-1)
      c.fillStyle='rgba(31,14,7,'+(.023+rng()*(high<12?.058:.22))+')'
      c.fillRect(x,y,dx-1,dy-1)
      c.fillStyle='#fff7e826'
      c.fillRect(x,y,dx-1,.7)
    }
  })
}

// Warm interiors viewed through smoked and slightly reflective display glass.
function display(atlas:Atlas,bakery=false,sports=false){
  const rng=random(52)
  return atlas.art(640,256,(c,w,h)=>{
    const bg=c.createLinearGradient(0,0,0,h)
    bg.addColorStop(0,'#171723')
    bg.addColorStop(.26,bakery?'#b7222a':'#51382c')
    bg.addColorStop(.61,bakery?'#e4be86':'#a96739')
    bg.addColorStop(1,'#1c1819')
    c.fillStyle=bg
    c.fillRect(0,0,w,h)
    for(let i=0;i<3;i++){
      const y=92+i*39
      c.fillStyle=bakery?'#e3dac7':'#291718'
      c.fillRect(0,y,w,4)
      for(let j=0;j<49;j++){
        const x=13*j,size=rng()*12+10
        if(bakery){
          c.fillStyle=['#814224','#e08b32','#ffafa9','#dabe98'][j%4]
          c.beginPath()
          c.ellipse(x,y-6,6,5,0,0,Math.PI*2)
          c.fill()
          c.fillStyle='#261b25'
          c.fillRect(x-1,y-7,3,2)
        }else{
          if(rng()<.12)continue
          c.fillStyle=['#82492d','#9d622e','#2b1d20','#384a39'][Math.floor(4*rng())]
          c.fillRect(x,y-size,9,size)
          c.fillRect(x+3,y-size-6,3,9)
          c.fillStyle='#e6c58a'
          c.fillRect(x+1,y-11,7,8)
          c.fillStyle='#fff3cba2'
          c.fillRect(x+1,y-size,1,4)
        }
      }
    }
    if(bakery){
      c.fillStyle='#f9ddbb'
      c.fillRect(0,0,w,44)
      for(let x=8;x<w;x+=92){
        c.fillStyle='#a51b26'
        c.fillRect(x,10,75,26)
        c.fillStyle='#ffdeb5'
        for(let i=1;i<=3;i++)c.fillRect(x+7,6+i*7,61,2)
      }
    }
    for(let x=0;x<w;x+=128){
      c.fillStyle='#231818'
      c.fillRect(x,0,8,168)
      c.fillRect(x+67,0,3,45)
      const g=c.createRadialGradient(x+68,45,1,x+68,45,71)
      g.addColorStop(0,'#fff8b7')
      g.addColorStop(.23,'#ffba53b8')
      g.addColorStop(1,'#ffab2600')
      c.fillStyle=g
      c.fillRect(x-10,0,150,130)
      c.fillStyle='#ffefb5'
      c.beginPath()
      c.arc(x+68,46,8,0,Math.PI)
      c.fill()
      c.fillStyle=bakery?'#fff0cd':'#211c1e'
      c.beginPath()
      c.arc(x+68,46,15,Math.PI,Math.PI*2)
      c.fill()
      c.fillRect(x+46,44,45,4)
    }
    if(sports){
      for(const x of [88,341]){
        c.fillStyle='#140f16'
        c.fillRect(x,56,99,60)
        c.fillStyle='#2e6243'
        c.fillRect(x+4,60,91,52)
        c.fillStyle='#cdceb8a8'
        for(let i=0;i<7;i++)c.fillRect(x+10+13*i,60,1,44)
        c.fillStyle='#d51e27'
        c.fillRect(x+4,104,91,8)
        for(let i=0;i<18;i++){
          c.fillStyle=i%2?'#fff7db':'#a00d16'
          c.fillRect(x+22+rng()*43,65+rng()*27,4,6)
        }
      }
    }
    c.fillStyle=bakery?'#c81d28':'#181721'
    c.fillRect(0,177,w,10)
    c.fillStyle='#f3bb5e'
    c.fillRect(0,178,w,2)
    for(let x=14;x<w;x+=74){
      if(bakery){
        c.fillStyle='#b9b7b2'
        c.fillRect(x+18,214,7,42)
        c.fillRect(x,206,47,10)
        c.fillStyle='#ec1729'
        c.beginPath()
        c.roundRect(x,192,47,19,8)
        c.fill()
        c.fillStyle='#ff8997'
        c.fillRect(x+9,194,26,3)
        continue
      }
      c.fillStyle='#14111b'
      c.fillRect(x,166,47,55)
      c.fillRect(x+6,211,5,50)
      c.fillRect(x+36,211,5,50)
      c.fillStyle='#39262b'
      c.fillRect(x+2,168,43,35)
    }
    const g=c.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#182029bb')
    g.addColorStop(.59,'#12213045')
    g.addColorStop(1,'#0f1423aa')
    c.fillStyle=g
    c.fillRect(0,0,w,h)
    for(let x=90;x<w;x+=207){
      c.fillStyle='#b0def713'
      c.beginPath()
      c.moveTo(x,0)
      c.lineTo(x+31,0)
      c.lineTo(x-111,h)
      c.lineTo(x-150,h)
      c.fill()
    }
  })
}

export class Palette extends Atlas {
  brick=masonry(this,'#9c4734','#c3987a')
  red=masonry(this,'#b54443','#943736')
  tan=masonry(this,'#c5957c','#ead3af')
  ashlar=masonry(this,'#ffefd6','#b29f8c',6,9)
  fieldstone=masonry(this,'#a6967f','#594e40',8,16)
  mosaic=this.art(176,72,(c,w,h)=>{
    c.fillStyle='#ffedd7'
    c.fillRect(0,0,w,h)
    for(let i=0;i<8;i++)for(const y of [0,36]){
      c.fillStyle='#cb3a3d'
      c.fillRect(22*i,y,16,24)
      c.fillStyle='#fff4df'
      c.fillRect(22*i+5,y+5,6,12)
      c.fillStyle='#d37b75'
      c.fillRect(22*i+16,y+24,6,12)
    }
  })
  bar=display(this)
  bakery=display(this,true)
  sports=display(this,false,true)
  pane=this.art(128,192,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w*.35,h)
    g.addColorStop(0,'#101823')
    g.addColorStop(.62,'#53738c')
    g.addColorStop(.66,'#2b3947')
    g.addColorStop(1,'#1c2128')
    c.fillStyle=g
    c.fillRect(0,0,w,h)
    c.fillStyle='#ffffff18'
    c.fillRect(24,0,7,h)
    c.fillRect(33,0,3,h)
  })
  open=this.art(160,72,(c,w,h)=>{
    c.fillStyle='#171421'
    c.fillRect(0,0,w,h)
    c.shadowBlur=7
    c.strokeStyle=c.shadowColor='#0178ff'
    c.lineWidth=3
    c.beginPath()
    c.ellipse(w/2,h/2,76,32,0,0,2*Math.PI)
    c.stroke()
    c.shadowColor='#ff2424'
    print(c,'OPEN',80,36,102,25,'#ff9491','100px Arial','#fe1610')
  })
}

const dark=0x231f21,silver=0xd3c7aa

// Crop the view to the actual pane proportions, retaining travel at the
// edges so that shelves shift behind the mullions when a walker passes.
function through(glass:Patch,x:number,width:number,height:number){
  if(glass.w<500)return glass
  const w=Math.min(glass.w-94,width*glass.h/height)
  const offset=Math.sin(x*3.74)*(glass.w-w-94)*.48
  return {...glass,x:glass.x+(glass.w-w)/2+offset,w,parallax:.021}
}

export function windowBay(f:Front,l:number,r:number,b:number,t:number,glass:Patch,
  divisions=2,frame=dark,glow=-.8){
  f.box(l,r,b,t,.10,frame)
  f.face(l+.07,r-.07,b+.075,t-.075,.113,through(glass,l,r-l,t-b),glow)
  for(let i=1;i<divisions;i++){
    const x=l+(r-l)*i/divisions
    f.box(x-.028,x+.028,b,t,.145,frame,.116)
  }
  f.box(l-.05,r+.05,b-.09,b,.21,frame)
}

export function door(f:Front,p:Palette,address:string,name:string,trim=dark,width=1.68,glass=p.bar){
  const a=width/2,double=width>1.42
  f.box(-a-.088,a+.088,.015,2.43,.14,trim)
  f.box(-a-.107,a+.107,.013,.052,.286,0x938a7f)
  for(const sign of double?[-1,1]:[1]){
    const l=double&&sign>0?.037:-a,r=double&&sign<0?-.037:a
    const x=double?sign*.134:r-.144
    f.face(l,r,.09,2.30,.151,dark)
    const wood=address==='20'||address==='278'
    const sill=wood?.84:.28
    f.face(l+.068,r-.068,sill,2.24,.164,through(glass,x,r-l,2.24-sill),-.53)
    if(wood){
      f.face(l+.034,r-.034,.13,sill-.03,.169,trim)
      f.box(l+.12,r-.12,.23,sill-.16,.19,0x4f301d,.17)
    }else{
      f.box(l+.04,r-.04,.94,1.015,.182,trim,.165)
      f.face(l+.04,r-.04,.085,.19,.169,0x867e74)
    }
    for(const y of [.974,1.35])f.box(x-.022,x+.022,y-.022,y+.022,.25,0x998b74,.165)
    f.box(x-.023,x+.023,.926,1.40,.27,silver,.232,.16)
    f.face(x-.017,x-.006,.931,1.39,.272,0xffecd7,.23)
  }
  const etching=p.art(200,96,(c,w,h)=>{
    print(c,name,w/2,h/2,173,34,'#f9eaca','bold 100px Georgia','#302123')
    c.fillStyle='#f9eaca'
    for(const y of [16,78])c.fillRect(39,y,122,2)
  })
  const center=double?-a*.5:0
  f.face(center-.285,center+.285,1.48,1.754,.177,etching,.67)
  const plate=p.art(128,40,(c,w,h)=>{
    c.fillStyle='#231f1c'
    c.fillRect(0,0,w,h)
    print(c,address,w/2,h/2,address.length*20,27,'#ffe8be')
  })
  f.face(-.25,.25,2.27,2.43,.173,plate,.62)
}
