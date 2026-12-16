import * as T from 'three'
import { random } from '../../data'

type Pen = CanvasRenderingContext2D
export type UV = [number,number,number,number]
const W=1536,H=1152
function region(x:number,y:number,w=256,h=192):UV{
  return [(x+2)/W,1-(y+h-2)/H,(x+w-2)/W,1-(y+2)/H]
}

export const brick=region(0,0,512,256), stone=region(512,0,256,256), tile=region(768,0,256,256)
export const roof=region(1024,0,256,256), steel=region(1280,0,256,256)
export const single=region(0,256), shade=region(256,256), tall=region(512,256)
export const window=region(768,256), band=region(1024,256), vent=region(1280,256)
export const curtain=region(0,448), door=region(256,448), glassBlock=region(512,448)
export const greenhouse=region(768,448), clear=region(1024,448), fins=region(1280,448)
export const fan=region(1248,672,216,216), ivy=region(1220,904,300,112)
export const blank:UV=[1224/W,1-663/H,1224/W,1-663/H]
export const solar=region(1220,1027,298,121)
export const ruby:UV=[1462/W,1-661/H,1462/W,1-661/H]
const light:UV=[1507/W,1-661/H,1507/W,1-661/H]

function canvas(bg:string) {
  const surface=document.createElement('canvas')
  surface.width=W
  surface.height=H
  const p=surface.getContext('2d')!
  p.fillStyle=bg
  p.fillRect(0,0,W,H)
  const map=new T.CanvasTexture(surface)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return {map,p}
}

function fill(p:Pen, color:string|CanvasGradient, x:number,y:number,w:number,h:number) {
  p.fillStyle=color
  p.fillRect(x,y,w,h)
}

/** One shared sheet of masonry, curtain walls, greenhouse panes and plaques.
 * The second texture lights only selected rooms and sign lettering after dark. */
export function finishes(){
  const rng=random(1902)
  const {p,map}=canvas('#fff'),{p:e,map:emissiveMap}=canvas('#000')
  fill(e,'#ffecce',1492,648,31,34)
  fill(e,'#ff1007',1448,648,29,23)
  fill(p,'#bb160d',1448,648,29,23)
  fill(p,'#6e8292',1220,1027,298,121)
  for(let j=0;j<8;j++)for(let i=0;i<17;i++){
    fill(p,(j+i)%5?'#223854':'#304867',1220+i*17.53,1027+j*15.125,16.3,14)
  }
  for(let i=0;i<4;i++)fill(p,'#adc1c8',1220+i*74,1027,2,121)
  fill(p,'#ac8980',0,0,512,256)
  for(let i=0;i<48;i++){
    const y=i*256/48
    for(let j=-1;j<32;j++){
      const x=j*16+(i%2)*8
      fill(p,'hsl('+(11+rng()*7)+' 40% '+(39+rng()*14)+'%)',x,y,15.4,4.7)
      fill(p,'#42180839',x,y,15.4,.9)
    }
  }
  for(let i=0;i<10;i++)for(let j=0;j<8;j++){
    const x=512+j*32,y=i*25.6
    fill(p,'hsl(36 16% '+(79+7*rng())+'%)',x,y,32,25.6)
    fill(p,'#77685a66',x,y,31,1)
    fill(p,'#84786999',x,y,1,25)
  }
  fill(p,'#adaaa3',768,0,256,256)
  for(let j=0;j<24;j++)for(let i=0;i<12;i++){
    fill(p,'hsl(42 13% '+(65+18*rng())+'%)',768+i*21.33+(j%2)*10.66,j*10.66,20.6,10)
  }
  fill(p,'#c7c6c0',1024,0,256,256)
  for(let i=0;i<4;i++){
    fill(p,'#323e4b40',1024+i*64,0,1,256)
    fill(p,'#36373c29',1024,i*64,256,1)
  }
  fill(p,'#b6b9bb',1280,0,256,256)
  for(let i=0;i<16;i++){
    fill(p,'#efeee8',1280+i*16,0,2,256)
    fill(p,'#454b53',1282+i*16,0,1,256)
    fill(p,'#151e252b',1283+i*16,0,3,256)
  }
  for(let j=0;j<12800;j++){
    fill(p,j%2?'#2e21191e':'#f5e6bf27',rng()*1535,rng()*254,1+rng()*1.9,1)
  }
  function glazing(x:number,y:number,across:number,up:number,pale:boolean,open:boolean,lit=.47) {
    const w=256/across,h=192/up
    // The sky reflection and dark bottom edge span the whole curtain wall.
    // Using the same gradient per pane makes a flat window look quilted.
    const sky=p.createLinearGradient(x,y,x+31,y+192)
    sky.addColorStop(0,'#86a8bb')
    sky.addColorStop(.47,'#688a94')
    sky.addColorStop(.61,'#567280')
    sky.addColorStop(1,'#324855')
    const rim=across<3?7:3
    fill(p,pale?'#d8d6ce':'#283039',x,y,256,192)
    for(let i=0;i<across;i++)for(let j=0;j<up;j++){
      const a=x+i*w+rim,b=y+j*h+rim,dx=w-rim*1.7,dy=h-rim*1.53
      const grey=rng()
      fill(p,sky,a,b,dx,dy)
      fill(p,grey<.32?'#eae3c126':grey<.67?'#25304632':'#1225345b',a,b,dx,dy)
      fill(p,'#1422338a',a,b,dx,dy*.069)
      fill(p,'#f2ffc937',a+dx*.09,b+dy*.22,dx*.55,Math.max(1,dy*.023))
      fill(p,'#172d366f',a,b+dy*.89,dx,dy*.11)
      fill(p,'#dae6df67',a,b,1.5,dy)
      p.beginPath()
      p.moveTo(a+dx*.25,b)
      p.lineTo(a+dx*.52,b)
      p.lineTo(a+dx*.28,b+dy)
      p.lineTo(a+dx*.03,b+dy)
      p.closePath()
      p.fillStyle='#dae6df1a'
      p.fill()
      if(j===up-1){
        for(let k=0;k<dx-3;k+=4){
          const dh=dy*(.06+.11*(Math.cos((a+k)*.056)+1)+rng()*.08)
          fill(p,'#162d286d',a+k,b+dy-dh,4,dh)
        }
      }
      if(rng()<lit){
        fill(e,rng()<.7?'#e8c091':'#aac6c7',a,b,dx,dy*.89)
        fill(e,'#fffde3',a+dx*.12,b+dy*.21,dx*.64,dy*.074)
        fill(e,'#6c5538',a+dx*.42,b+dy*.711,dx*.43,dy*.178)
      }
      if(open&&rng()>.46){
        const dz=dy*(.13+.46*rng())
        fill(p,'#969999',a,b,dx,dz)
        fill(e,'#3b312b',a,b,dx,dz)
        for(let q=0;q<dz;q+=5)fill(p,'#3128173f',a,b+q,dx,1.4)
      }
      if(pale&&across<3){
        fill(p,'#d8d6ce',a,b+dy*.413,dx,4)
        fill(e,'#000',a,b+dy*.413,dx,4)
      }
    }
  }
  glazing(0,256,1,1,true,false,.83)
  glazing(256,256,1,1,true,true,0)
  glazing(512,256,2,1,true,false,.45)
  glazing(768,256,3,1,true,true,.45)
  glazing(1024,256,6,1,false,false,.24)
  glazing(0,448,4,3,false,false,.33)
  glazing(256,448,2,1,false,false,.91)
  for(let j=0;j<2;j++){
    const x=256+j*128
    for(const ctx of [p,e]){
      const c=ctx===p?'#bdc6c5':'#151718'
      fill(ctx,c,x,497,128,6)
      fill(ctx,c,x,575,128,6)
      fill(ctx,c,x,613,128,26)
      fill(ctx,c,x+(j?22:103),548,4,49)
    }
    fill(p,'#f5f0db',x+27,519,37,28)
    fill(p,'#a7142c',x+27,519,37,7)
  }
  fill(p,'#41434a',1280,256,256,192)
  for(let i=0;i<24;i++)fill(p,'#808687',1281,256+8*i,255,3)
  for(let i=0;i<16;i++)for(let j=0;j<12;j++){
    const x=512+16*i,y=448+16*j
    fill(p,'#909fa1',x,y,16,16)
    fill(p,rng()>.4?'#c2cacb':'#adbdbb',x+1,y+1,14,14)
    fill(p,'#eee8ce98',x+1,y+1,14,2)
    fill(e,'#70543a',x+1,y+1,14,14)
  }
  // Frosted and transparent greenhouse spans, mullions and hints of benches.
  for(const [x,roofing] of [[768,false],[1024,true]] as const){
    for(let j=0;j<8;j++){
      const a=x+j*32
      const g=p.createLinearGradient(a,448,a+25,640)
      g.addColorStop(0,roofing?'#d4e6e8':'#cedbde')
      g.addColorStop(.64,roofing?'#98adb7':'#adc2b8')
      g.addColorStop(1,roofing?'#b9c7c2':'#72837c')
      fill(p,g,a,448,32,192)
      fill(e,roofing?'#504439':'#977a53',a,448,32,192)
      if(!roofing){
        for(let k=0;k<10;k++)fill(p,rng()<.35?'#54754479':'#43564065',a+rng()*20,557+rng()*26,10,12+rng()*29)
        fill(p,'#494a4588',a,604,32,7)
      }
      fill(p,'#fff6e526',a,448,32*rng(),192)
      fill(p,'#516269',a,448,2,192)
      fill(p,'#f2f3e9',a+1,448,1,192)
      fill(e,'#0b0d11',a,448,2,192)
    }
    for(const y of [448,542,637]){
      fill(p,'#657782',x,y,256,2)
      fill(p,'#f2f3e9',x,y,256,1)
      fill(e,'#111218',x,y,256,2)
    }
  }
  fill(p,'#402d25',1280,448,256,192)
  for(let j=0;j<20;j++){
    const x=1280+12.8*j
    fill(p,'hsl(16 34% '+(30+rng()*19)+'%)',x,448,10.9,192)
    fill(p,'#f5b07c97',x,448,1,192)
    for(let i=0;i<4;i++)fill(p,'#211915b9',x,448+48*i,12,1)
  }
  fill(p,'#9c9c98',1248,672,216,216)
  p.save()
  p.translate(1356,780)
  p.fillStyle='#343942'
  p.beginPath();p.arc(0,0,98,0,Math.PI*2);p.fill()
  for(let i=0;i<8;i++){
    p.rotate(Math.PI/4)
    p.fillStyle='#738087'
    p.beginPath();p.ellipse(51,11,42,14,.4,0,Math.PI*2);p.fill()
    p.strokeStyle='#aea89b'
    p.beginPath();p.arc(0,0,11+10*i,0,Math.PI*2);p.stroke()
  }
  p.restore()
  fill(p,'#58743d',1220,904,300,112)
  for(let i=0;i<4486;i++){
    const c=rng()<.4?'#395c2e':rng()<.5?'#6b9437':'#9ead55'
    fill(p,c,1220+rng()*296,904+rng()*109,1+rng()*4,2)
  }
  const material=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,
    emissive:0xffffff,emissiveIntensity:.68,emissiveMap})
  material.userData.night=true
  let count=0
  const labels=new Map<string,UV>()
  function sign(value:string,red=false){
    const key=value+Number(red)
    const cached=labels.get(key)
    if(cached)return cached
    const x=(count%3)*400,y=640+Math.floor(count/3)*41
    if(y+41>H)throw Error('West campus plaque sheet is full')
    count++
    fill(p,red?'#af162c':'#443c37',x,y,400,41)
    fill(p,'#f4e9cc',x+4,y+3,392,1)
    for(const ctx of [p,e]){
      ctx.font='bold 25px Arial'
      ctx.fillStyle=ctx===p?'#fff9ed':'#a7936f'
      ctx.textAlign='center'
      ctx.textBaseline='middle'
      ctx.fillText(value,x+200,y+22,377)
    }
    const uv=region(x,y,400,41)
    labels.set(key,uv)
    return uv
  }
  return {material,sign,light}
}
export type Finishes=ReturnType<typeof finishes>
