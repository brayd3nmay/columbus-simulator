import * as T from 'three'
import { random } from '../../data'
import { sites, type Key } from './sites'

type Paint=CanvasRenderingContext2D
type UV=[u0:number,v0:number,u1:number,v1:number]
const frames=['sash','stone','office','arch','gothic','picture','ribbon','curtain','door',
  'garage','louver','blue'] as const
export type Pane=typeof frames[number]
const shops={
  flower:'University Flower Shop',
  neighbour:"Mother Earth’s",
  food:'Diner  ·  Food',
  drink:'Beer  ·  Coffee',
  soda:'Liquor  ·  Sodas',
  ribbon:'Baked Fresh',
  banner:'Go Bucks',
}
export type Caption=Key|keyof typeof shops
const defaults={...Object.fromEntries(Object.entries(sites).map(([key,row])=>[key,row[2]])),...shops}
const titleHeight=1024
const columns=6

function tile(w:number,h:number,brush:(p:Paint)=>void){
  const canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  brush(canvas.getContext('2d')!)
  const image=new T.CanvasTexture(canvas)
  image.colorSpace=T.SRGBColorSpace
  image.wrapS=image.wrapT=T.RepeatWrapping
  image.anisotropy=4
  return image
}

function bricks() {
  return tile(512,512,p=>{
    const rand=random(1939)
    p.fillStyle='#f7f3f2'
    p.fillRect(0,0,512,512)
    for(let i=0;i<64;i++)for(let j=-1;j<24;j++){
      const x=(j+i%2*.5)*512/24
      const v=Math.floor(181+rand()*68)
      p.fillStyle='rgb('+v+','+(v-2)+','+(v-3)+')'
      p.fillRect(x,i*8,20.51,7.16)
      p.fillStyle='#341a1850'
      p.fillRect(x,i*8,20.51,.76)
      p.fillStyle='#fff4e630'
      p.fillRect(x,i*8+6.4,20.51,.72)
    }
    for(let i=0;i<17000;i++){
      p.fillStyle=i%2?'#20140e29':'#f9ffed3e'
      p.fillRect(rand()*512,rand()*512,1+rand(),1)
    }
  })
}

function lights(night:boolean) {
  const rand=random(2320)
  return tile(columns*128,frames.length*128,p=>{
    frames.forEach((kind,row)=>{
      for(let i=0;i<columns;i++) {
        p.save()
        p.translate(128*i,128*row)
        p.beginPath()
        if(kind==='arch'){
          p.moveTo(0,128)
          p.arc(64,64,64,Math.PI,2*Math.PI)
          p.lineTo(128,128)
        }else p.rect(0,0,128,128)
        p.closePath()
        p.clip()
        const warm=['gothic','stone','arch','sash','door'].includes(kind)
        const bright=['louver','garage'].includes(kind)?false:
          ['door','curtain','blue'].includes(kind)||i<4
        const colors=night?(warm?['#ffefbf','#e0b87e','#b08150']:['#f8f1ca','#d4bf94','#756158']):
          kind==='blue'?['#b7cfda','#6997af','#3e576c']:
          ['#8ea8c0','#536f7f','#29394b']
        const g=p.createLinearGradient(0,0,10,128)
        colors.forEach((v,j)=>g.addColorStop(j/2,v))
        p.fillStyle=g
        p.fillRect(0,0,128,128)
        const rect=(x:number,y:number,w:number,h:number,c:string)=>{
          p.fillStyle=c
          p.fillRect(x,y,w,h)
        }
        const classic=kind==='gothic'||kind==='stone'||kind==='arch'
        const ribbon=kind==='ribbon'||kind==='picture'
        if(kind==='garage'){
          rect(0,0,128,128,'#151822')
          rect(0,32,128,5,'#3b4044')
          rect(0,99,128,29,'#27292c')
          rect(16,0,6,123,'#4f5052')
          rect(101,0,6,121,'#35393d')
          rect(42,38,35,3,night?'#ffdb83':'#908f80')
        }else if(kind==='louver'){
          rect(0,0,128,128,night?'#000':'#34383b')
          for(let k=0;k<14;k++)rect(0,2+k*9,128,3,night?'#000':'#868b8b')
        }else{
          const mullion=night?'#0e151c':classic?'#d6cbbb':kind==='door'?'#c4c8c8':'#444d55'
          for(let j=0;j<3;j++){
            rect(4+rand()*116,0,9+rand()*19,128,'#1520361d')
            rect(7+rand()*84,10+rand()*41,32,2.7,night?'#fffce8':'#fffaeb66')
          }
          rect(rand()*91,68+rand()*21,54,55,'#17202e5a')
          if(kind==='door'){
            rect(0,83,128,44,'#32272567')
            rect(0,118,128,10,mullion)
            rect(0,26,128,4,mullion)
            for(const u of [51,75]){
              rect(u,63,2.8,28,night?'#442b18':'#fffeed')
              rect(u<64?u-21:u+8,44,14,16,'#f3f6e58d')
              rect(u<64?u-21:u+8,44,14,5,'#95272ab2')
            }
          }
          if(i%3===2&&kind!=='door'&&kind!=='curtain'){
            const y=(i===2?39:68)
            rect(0,0,128,y,night?'#9a7855':'#a4afb6')
            for(let k=0;k<y;k+=3)rect(0,k,128,1,'#28313240')
          }
          const cols=kind==='sash'?1:kind==='gothic'||kind==='stone'?3:
            ribbon?5:kind==='curtain'||kind==='blue'?4:2
          for(let j=1;j<cols;j++){
            const x=j*128/cols
            rect(x-2,0,6,128,'#15161745')
            rect(x-1,0,classic?4:2.6,128,mullion)
          }
          if(kind!=='door'&&kind!=='ribbon')rect(0,classic?35:kind==='sash'?60:76,128,3,mullion)
          if(kind==='gothic'){
            for(let j=0;j<3;j++){
              rect(j*42+21,0,1.4,126,mullion)
              rect(j*42,90,42,1.4,mullion)
            }
          }
          if(kind==='curtain'||kind==='blue'){
            rect(0,20,128,5,'#505c677d')
            rect(0,107,128,8,night?'#17192398':'#5867748c')
          }
          rect(0,0,128,8,'#12111e64')
          rect(0,0,7,128,'#12111e3d')
          p.lineWidth=9
          p.strokeStyle=mullion
          p.stroke()
          p.lineWidth=4
          p.strokeStyle=night?'#0d0a09':'#343738'
          p.stroke()
          if(night&&!bright)rect(0,0,128,128,'#050810ec')
        }
        p.restore()
      }
    })
  })
}

export function panes(kind:Pane,i:number):UV{
  const j=frames.indexOf(kind),u=Math.abs(i)%columns,n=frames.length
  return [(u+.009)/columns,1-(j+.99)/n,(u+.991)/columns,1-(j+.01)/n]
}

function lettering(captions:Record<string,string>){
  return tile(1024,titleHeight,p=>{
    for(const [i,[key,value]] of Object.entries(captions).entries()){
      const text=key==='pizza'?value.toLowerCase():value.toUpperCase()
      p.fillStyle='#fff'
      p.textAlign='center'
      p.textBaseline='middle'
      p.font=key==='bagels'?'bold 48px Georgia, serif':'bold 48px Arial, sans-serif'
      p.fillText(text,256+512*(i%2),40+Math.floor(i/2)*80,499)
    }
  })
}

function label(i:number):UV {
  const left=(i%2)*.5,y=1-Math.floor(i/2)*80/titleHeight
  return [left+.004,y-.075,left+.496,y-.003]
}

// Both districts use the same masonry and light atlases. Their lettering
// occupies separate sheets so each can use the full sign resolution.
let maps:{day:T.Texture;night:T.Texture;masonry:T.Texture}|undefined
export function finishes(captions:Record<string,string>=defaults){
  maps??={day:lights(false),night:lights(true),masonry:bricks()}
  const keys=Object.keys(captions)
  const options={vertexColors:true,side:T.DoubleSide}
  const glass=new T.MeshLambertMaterial({...options,map:maps.day,emissiveMap:maps.night,
    alphaTest:.48,emissiveIntensity:.87,emissive:0xfff5e3})
  glass.userData.night=true
  glass.customProgramCacheKey=()=> 'health-campus-glass'
  glass.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      totalEmissiveRadiance *= 1.-.74*smoothstep(450.,1950.,length(vViewPosition));
    `).replace('#include <opaque_fragment>',`
      vec3 eyeDir=normalize(vViewPosition);
      vec3 r=inverseTransformDirection(reflect(-eyeDir,normal),viewMatrix);
      float edge=1.-clamp(abs(dot(eyeDir,normal)),0.,1.);
      float horizon=smoothstep(.035,.119,r.y-.023*cos(55.*r.x)-.021*sin(41.*r.z));
      vec3 environment=mix(vec3(.012,.018,.022),vec3(.23,.41,.59),horizon);
      outgoingLight=mix(outgoingLight,environment*(1.-.85*emissive.r),.037+.3*edge*edge*edge);
      #include <opaque_fragment>
    `)
  }
  const sign=new T.MeshLambertMaterial({...options,map:lettering(captions),alphaTest:.4,
    emissive:0xffefd9,emissiveIntensity:.53})
  sign.userData.night=true
  sign.customProgramCacheKey=()=> 'health-campus-sign'
  sign.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
      'totalEmissiveRadiance *= diffuseColor.rgb;')
  }
  return {
    glass, masonry:new T.MeshLambertMaterial({...options,map:maps.masonry}),
    solid:new T.MeshLambertMaterial(options),
    sign,label:(key:string)=>label(keys.indexOf(key)),
  }
}
