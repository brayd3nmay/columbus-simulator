import { CanvasTexture, DoubleSide, MeshLambertMaterial, SRGBColorSpace } from 'three'
import { random } from '../../data'
import type { Lighting } from '../../sky'

export type UV = [number, number, number, number]
const width = 1024, height = 768
const region = (x:number, y:number, w=128, h=128):UV =>
  [(x+1)/width,1-(y+h-1)/height,(x+w-1)/width,1-(y+1)/height]
export const tile = (n:number) => region((n%8)*128,Math.floor(n/8)*128)
export const solid = region(0,0,32,32), light = region(40,0,32,32)
export const masonry=tile(1), stone=tile(2), rib=tile(3), roof=tile(4), wood=tile(5)
export const louvre=tile(6), planting=tile(7), grille=tile(24), fence=tile(25), mural=region(256,384,256,256)
export const door=tile(28), fan=tile(29), mesh=tile(30), water=tile(31), gravel=tile(32)
export const stripes=tile(33), poolChair=tile(36), dark=tile(37)

type Pen=CanvasRenderingContext2D
function sheet(bg:string) {
  const canvas=document.createElement('canvas')
  canvas.width=width
  canvas.height=height
  const p=canvas.getContext('2d')!
  p.fillStyle=bg
  p.fillRect(0,0,width,height)
  const texture=new CanvasTexture(canvas)
  texture.colorSpace=SRGBColorSpace
  texture.anisotropy=4
  return {texture,p}
}
function rect(p:Pen,c:string|CanvasGradient,x:number,y:number,w:number,h:number) {
  p.fillStyle=c
  p.fillRect(x,y,w,h)
}

/** Share daylight and after-dark maps across all the projects. */
export function makeAtlas(sky?:Lighting) {
  const {p,texture:map}=sheet('#fff')
  const {p:e,texture:emissiveMap}=sheet('#000')
  const rng=random(2919035)
  rect(e,'#ffdaa4',36,0,44,40)
  rect(p,'#ffffff',0,0,128,128)
  const gray=(n:number)=>'hsl(30 3% '+n+'%)'
  for(let k=1;k<=2;k++){
    const n=k===1?16:5,m=k===1?32:7
    const w=128/n,h=128/m
    rect(p,k===1?'#b6a694':'#88857d',128*k,0,128,128)
    for(let j=0;j<m;j++)for(let i=-1;i<n;i++){
      const x=w*(i+(k===1?j%2*.5:0)),y=j*h
      const a=Math.max(0,x),b=Math.min(128,x+w-.56)
      if(a>=b)continue
      rect(p,gray(k===1?72+26*rng():88+10*rng()),128*k+a,y,b-a,h-.54)
      rect(p,'#37130827',128*k+a,y,b-a,.64)
    }
  }
  for(let i=0;i<16;i++){
    const x=384+i*8
    rect(p,'#e4e3e0',x,0,8,128)
    rect(p,'#777d84',x,0,1.25,128)
    rect(p,'#fff',x+1.3,0,.9,128)
    rect(p,'#30271f42',x+6,0,2,128)
    rect(p,gray(77+rng()*20),x+256,0,8,128)
    rect(p,'#23150345',x+256,0,.9,128)
    rect(p,i%4?'#7c8188':'#a3a3a3',768,8*i,128,5)
    rect(p,'#171d22',768,8*i+3,128,5)
  }
  rect(p,'#d7d5ce',512,0,128,128)
  for(let i=0;i<128;i+=32){
    rect(p,'#8d8b8a',512+i,0,.8,128)
    rect(p,'#9d9c9a',512,i,128,.8)
  }
  rect(p,'#334925',896,0,128,128)
  for(let i=0;i<5100;i++){
    rect(p,'hsl('+(72+52*rng())+' 42% '+(20+33*rng())+'%)',896+125*rng(),125*rng(),3.8,2.7)
    rect(p,i%2?'#20160d22':'#d0c4bb36',128+rng()*638,rng()*126,1.35,.8)
  }

  // Sixteen room variants. Blinds, reflected skylines and lit rooms have
  // independent seeds so a long facade never shares one lighting pattern.
  function glass(k:number,columns:number,office:boolean,doors=false) {
    const x=k%8*128,y=Math.floor(k/8)*128
    const g=p.createLinearGradient(x,y,x+16,y+128)
    g.addColorStop(0,office?'#a3c3d9':'#92aab9')
    g.addColorStop(.51,office?'#8fb4d0':'#637b88')
    g.addColorStop(1,office?'#7396ad':'#263441')
    rect(p,'#21282f',x,y,128,128)
    const step=128/columns
    for(let i=0;i<columns;i++){
      const inset=office?.75:1.6,a=x+i*step+inset,b=y+2,w=step-2*inset
      rect(p,g,a,b,w,123)
      rect(p,((i+k)%3===0?'#2e2d3d3d':'#b3cfda15'),a,b,w,123)
      rect(p,'#d2ecd47d',a+1,b+1,.9,121)
      rect(p,'#1c273a70',a,b,w,6)
      rect(p,'#d0e4dd63',a+w*.19,b+19,w*.58,2)
      for(let t=0;t<w;t+=3){
        const h=13+rng()*9+(office?5:13)*Math.abs(Math.sin(t*.09))
        rect(p,'#1d2a384a',a+t,b+123-h,Math.min(w-t,3),h)
      }
      if((doors||(i*3+7*k)%11<5)){
        const c=e.createLinearGradient(0,b,0,b+120)
        c.addColorStop(0,(k+i)%3?'#ffda9f':'#b7c8cc')
        c.addColorStop(1,(k+i)%3?'#886242':'#544f48')
        rect(e,c,a,b,w,121)
        rect(e,'#fff4da',a+w*.19,b+14,w*.56,3.2)
        rect(e,'#573d298c',a+w*.04,b+92,w*.6,29)
        rect(e,'#271f19',a,b+120,w,3)
      }
      if(!doors&&k<16&&(k+3*i)%4===0){
        const drop=12+58*rng()
        for(const ctx of [p,e]){
          rect(ctx,ctx===p?'#bfb6a6':'#634c37',a,b,w,drop)
          for(let t=1;t<drop;t+=4)rect(ctx,'#24221d39',a,b+t,w,.65)
        }
      }
      if(doors)for(const ctx of [p,e]){
        const c=ctx===p?'#ada695':'#3f362f'
        rect(ctx,c,a,b+98,w,25)
        rect(ctx,c,a,b+21,w,3)
        rect(ctx,c,a+(i?.13:.80)*w,b+57,3,27)
        rect(ctx,ctx===p?'#f2e8d4':'#896c44',a+w*.25,b+41,w*.5,9)
      }
    }
  }
  for(let k=8;k<24;k++)glass(k,k<12?1:k<16?2:4,k>=16)
  glass(28,2,false,true)
  glass(37,3,false)
  rect(p,'#05141f86',640,512,128,128)
  rect(e,'#000',640,512,128,128)

  p.clearRect(0,384,256,128)
  p.clearRect(768,384,128,128)
  for(let i=0;i<128;i+=8)rect(p,'#273039',i,384,1.75,128)
  for(const y of [384,390,501,508])rect(p,'#273039',0,y,128,5)
  for(const [x,y] of [[128,384],[768,384]]){
    if(x===768)rect(p,'#bb4e1597',x,y,128,128)
    p.save()
    p.beginPath(); p.rect(x,y,128,128); p.clip()
    p.strokeStyle=x===128?'#8e9496':'#f3ab74'
    p.lineWidth=1.2
    for(let i=-128;i<=256;i+=12)for(const s of [-1,1]){
      p.beginPath(); p.moveTo(x+i,y); p.lineTo(x+i+128*s,y+128); p.stroke()
    }
    p.restore()
  }
  // Original patchwork for the market wall and the timber lobby panels.
  const colors=['#c53632','#d8723d','#f1b83f','#f4e6bd','#3d8893','#174563','#6da27f','#382337']
  p.save(); p.beginPath(); p.rect(256,384,256,256); p.clip()
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const x=256+i*32,y=384+j*32
    rect(p,colors[(i+j*3)%8],x,y,32,32)
    p.beginPath()
    const dx=rng()>.5?32:0,dy=rng()>.5?32:0
    p.moveTo(x+dx,y+dy)
    p.arc(x+dx,y+dy,32,dx?Math.PI*.5:-Math.PI*.5,dx?Math.PI*1.5:Math.PI*.5)
    p.fillStyle=colors[(i+j*3+5)%8]
    p.fill()
  }
  p.restore()
  rect(p,'#858989',640,384,128,128)
  p.save();p.translate(704,448)
  p.fillStyle='#25272c';p.beginPath();p.arc(0,0,60,0,7);p.fill()
  for(let i=0;i<8;i++){
    p.rotate(.7854)
    p.beginPath();p.ellipse(30,0,25,9,.34,0,7);p.fillStyle='#747879';p.fill()
    p.strokeStyle='#adb0af';p.beginPath();p.arc(0,0,7+i*7,0,7);p.stroke()
  }
  p.restore()
  rect(p,'#46b0b5',896,384,128,128)
  rect(p,'#a7957f',0,512,128,128)
  for(let i=0;i<2400;i++){
    rect(p,i%2?'#e2dfbc4d':'#6248374a',126*rng(),512+126*rng(),2,2)
    rect(p,'#e2fff662',896+122*rng(),384+125*rng(),5,.94)
  }
  for(let i=0;i<128;i+=32){
    rect(p,'#f47925',128+i,512,16,128)
    rect(p,'#c9c6bc',512,512+i,128,3)
  }

  const material=new MeshLambertMaterial({
    map,emissiveMap,emissive:0xfff5e8,emissiveIntensity:1.08,
    vertexColors:true,side:DoubleSide,alphaTest:.42,
  })
  material.userData.night=true
  // The middle two rows are glazing only. Reflect the actual sky gradient
  // in the changing viewing direction, with a muted skyline below eye level.
  if(sky)material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{
      horizon:sky.horizon, highSky:sky.highSky, sunDir:sky.sunDir, dusk:sky.dusk, darkness:sky.darkness,
    })
    shader.fragmentShader=`
      uniform vec3 horizon, highSky, sunDir;
      uniform float dusk, darkness;
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      if (vMapUv.y>.5 && vMapUv.y<.833333) {
        vec3 eye=normalize(vViewPosition);
        vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
        float alt=max(ray.y,0.);
        float height=cameraPosition.y-(vec4(vViewPosition,0.)*viewMatrix).y;
        float skyLevel=smoothstep(-.22,.21,ray.y+(height-24.)*.0032);
        float incidence=clamp(1.-dot(normal,eye),.0,1.);
        float sun=pow(max(0.,dot(ray,sunDir)),9.);
        vec3 sky=mix(horizon,highSky,1.-exp(-alt*(4.+dusk)));
        sky+=mix(vec3(.32,.29,.24),vec3(.83,.4,.08),dusk)*sun;
        vec3 outside=mix(horizon*vec3(.12,.16,.23),sky*vec3(.66,.87,1.),skyLevel);
        float reflectance=(vMapUv.y<.667?.32:.16)+.34*incidence*incidence*incidence;
        outgoingLight+=outside*reflectance*smoothstep(.02,.16,diffuseColor.b)*(1.-.8*darkness);
      }
      #include <opaque_fragment>
    `)
  }
  const labels=new Map<string,UV>()
  function sign(value:string,bg='#282c31',ink='#f2e9d7') {
    const cached=labels.get(value)
    if(cached)return cached
    const i=labels.size
    if(i>=16)throw Error('Construction sign sheet exhausted')
    const x=(i%4)*256,y=640+Math.floor(i/4)*32
    rect(p,bg,x,y,256,32)
    for(const ctx of [p,e]){
      ctx.textAlign='center';ctx.textBaseline='middle'
      ctx.fillStyle=ctx===p?ink:'#a78151'
      ctx.font='bold 21px Arial, sans-serif'
      ctx.fillText(value,x+128,y+16.8,243)
    }
    const uv=region(x,y,256,32)
    labels.set(value,uv)
    return uv
  }
  return {material,sign}
}
export type Atlas = ReturnType<typeof makeAtlas>
