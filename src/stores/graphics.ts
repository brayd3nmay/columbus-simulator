import * as T from 'three'
import type { Venue } from '../data'
import { random } from '../data'

export type Shop = Venue & {front: NonNullable<Venue['front']>}

// Draw a single-channel lettering mask. Keeping ink separate from paint means
// the same material can light letters independently at sunset.
export function lettering(shops:Shop[],offset=0){
  const w=256,h=48,columns=Math.min(16,Math.max(1,shops.length)),rows=Math.ceil(shops.length/columns)
  const canvas=document.createElement('canvas')
  canvas.width=w*columns
  canvas.height=h*rows
  const g=canvas.getContext('2d',{willReadFrequently:true})!
  g.fillStyle='white'
  g.textAlign='center'
  g.textBaseline='middle'
  shops.forEach(({name,kind},slot)=>{
    const x=w*(slot%columns),y=h*Math.floor(slot/columns)
    // The original citywide layout determines lettering style. Atlas slots
    // are now local to a tile and can be freed independently of its neighbours.
    const i=slot+offset
    const serif=i%5===0||name.includes('Inn')
    const script=i%7===0||/buckeye donuts|waffle|Ethyl|Donatos/i.test(name)
    const text=script||i%3===0?name:name.toUpperCase()
    g.font=script?'italic 900 35px Georgia,serif':serif?'bold 33px Georgia,serif':'900 33px Arial,sans-serif'
    const logo=x+128
    if(/target/i.test(name)){
      g.beginPath();g.arc(x+34,y+24,16,0,Math.PI*2);g.arc(x+34,y+24,10,0,Math.PI*2);g.fill('evenodd')
      g.beginPath();g.arc(x+34,y+24,5,0,Math.PI*2);g.fill()
      g.fillText(text,logo+18,y+26,180)
    }else if(kind==='Bar'&&text.length<11){
      g.fillRect(x+10,y+21,16,1.5);g.fillRect(x+w-26,y+21,16,1.5)
      g.fillRect(x+10,y+26,16,1.5);g.fillRect(x+w-26,y+26,16,1.5)
      g.fillText(text,logo,y+26,197)
    }else g.fillText(text,logo,y+26,232)
  })
  const alpha=g.getImageData(0,0,canvas.width,canvas.height).data
  const pixels=new Uint8Array(canvas.width*canvas.height)
  for(let k=0;k<pixels.length;k++)pixels[k]=alpha[4*k+3]
  const atlas=new T.DataTexture(pixels,canvas.width,canvas.height,T.RedFormat)
  atlas.generateMipmaps=true
  atlas.minFilter=T.LinearMipmapLinearFilter
  atlas.magFilter=T.LinearFilter
  atlas.anisotropy=4
  atlas.needsUpdate=true
  canvas.width=canvas.height=1
  return {atlas,columns,rows}
}

// Shallow shop window displays, viewed behind glass with parallax. Each tile
// covers a whole storefront and has its own shelves, lighting and ceiling.
export function windowDisplays(){
  const canvas=document.createElement('canvas')
  canvas.width=2048
  canvas.height=1024
  const g=canvas.getContext('2d')!
  const rng=random(1854)
  function rect(x:number,y:number,w:number,h:number,c:string){
    g.fillStyle=c;g.fillRect(x,y,w,h)
  }
  function disc(x:number,y:number,r:number,c:string){
    g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=c;g.fill()
  }
  function glow(x:number,y:number,r:number){
    const spot=g.createRadialGradient(x,y,1,x,y,r)
    spot.addColorStop(0,'#fff6cecd');spot.addColorStop(.24,'#ffbf634d');spot.addColorStop(1,'#ee763300')
    g.fillStyle=spot;g.fillRect(x-r,y-r,2*r,2*r)
  }
  for(let row=0;row<4;row++)for(let col=0;col<4;col++){
    g.save()
    g.translate(col*512,row*256)
    g.beginPath();g.rect(0,0,512,256);g.clip()
    const retail=row===3
    const wall=retail?'#ccb69d':row===0?'#55312a':['#996449','#a59176','#95513c','#a5896d'][col]
    rect(0,0,512,256,'#211d20')
    rect(0,48,512,153,wall)
    rect(0,197,512,60,retail?'#898186':'#563729')
    for(let j=0;j<13;j++){
      rect(0,50+j*11,512,1,'#0d060916')
      for(let k=0;k<18;k++)rect(k*32+j%2*16,50+j*11,1,11,'#0d060916')
    }
    for(let k=0;k<5;k++){
      const x=k*120+7
      rect(x,60,99,105,'#332420')
      if(row===1||row===2&&k%2===1){
        rect(x+3,63,93,99,'#282726')
        const paper=col%2===0?'#e0b77a':'#fff4c8'
        rect(x+23,74,51,3,paper)
        for(let j=0;j<9;j++){
          rect(x+12,86+j*7,28+rng()*29,1.4,paper)
          rect(x+77,86+j*7,9,1.4,paper)
        }
      }else if(row===0&&k===2){
        // Wall-mounted screen.
        rect(x-6,61,115,66,'#070c12');rect(x,65,104,56,'#447250')
        for(let l=0;l<8;l++)rect(x+l*14,66,1,55,'#eeeeee94')
        rect(x,113,71,8,'#c12529')
      }else{
        for(let j=0;j<4;j++){
          const y=82+j*24
          for(let m=0;m<10;m++){
            const a=x+3+m*9.5
            const paint=['#a86a31','#b75034','#367059','#b38645','#f1d4a4','#535e85'][Math.floor(rng()*6)]
            const size=9+rng()*7
            rect(a,y-size,7,size,paint);rect(a+1,y-size*.7,5,4,'#fae9a8')
            if(!retail)rect(a+2,y-size-4,3,5,paint)
          }
          rect(x,y,99,4,'#95603e')
          rect(x,y,99,1,'#ffedb3')
        }
      }
    }
    rect(0,153,512,39,retail?'#958575':'#512f22');rect(0,150,512,6,'#1d1818')
    rect(0,156,512,2,'#ffc481')
    for(let x=0;x<512;x+=18)rect(x,159,2,32,'#190f144a')
    const count=retail?4:6
    for(let i=0;i<count;i++){
      const x=(i+.42+rng()*.22)*512/count,y=44+rng()*23
      rect(x,0,1,y,'#302222')
      disc(x,y,13,'#171820');rect(x-13,y,26,4,'#3b2c29')
      glow(x,y+6,63);rect(x-12,y+4,24,3,'#fff9dc')
      if(retail){
        const color=['#9f2231','#eee4dc','#414952','#152435'][i]
        disc(x,146,9,'#c49f7f');rect(x-12,156,24,45,color);rect(x-18,159,36,18,color)
        rect(x-10,201,7,33,'#292532');rect(x+3,201,7,33,'#292532')
      }else{
        rect(x-21,182,42,6,'#281a17');rect(x-2,187,4,37,'#1c1919')
        rect(x-9,176,6,6,'#ebd8b7');rect(x+7,172,4,10,'#cb6f48')
        for(const s of [-1,1]){
          const u=x+s*25
          rect(u-8,201,16,5,'#181617');rect(u-9,183,18,13,'#39251f')
          for(const a of [-7,6])rect(u+a,185,2,39,'#1c171d')
        }
      }
    }
    const shade=g.createLinearGradient(0,0,0,256)
    shade.addColorStop(0,'#05070996');shade.addColorStop(.5,'#150e170d');shade.addColorStop(1,'#0e151780')
    g.fillStyle=shade;g.fillRect(0,0,512,256)
    g.restore()
  }
  const t=new T.CanvasTexture(canvas)
  t.colorSpace=T.SRGBColorSpace
  t.anisotropy=4
  return t
}
