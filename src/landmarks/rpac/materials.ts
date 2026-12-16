import * as T from 'three'
import { random } from '../../data'
import { Batch } from '../stadium/geometry'

function canvas(w:number,h:number,paint:(ctx:CanvasRenderingContext2D)=>void) {
  const sheet=document.createElement('canvas')
  sheet.width=w
  sheet.height=h
  paint(sheet.getContext('2d')!)
  const texture=new T.CanvasTexture(sheet)
  texture.colorSpace=T.SRGBColorSpace
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.anisotropy=4
  return texture
}

// Several adjacent bays share a repeating elevation. Bleachers, mechanical
// services, fitness equipment and light strips are behind both mullion layers.
function glazing(night:boolean) {
  const rand=random(337)
  return canvas(1024,512,c=>{
    const gradient=c.createLinearGradient(0,0,0,512)
    gradient.addColorStop(0,night?'#7e8ba6':'#a0bacb')
    gradient.addColorStop(.47,night?'#b0b09f':'#648099')
    gradient.addColorStop(.86,night?'#c5af95':'#4c6979')
    gradient.addColorStop(1,night?'#8b7d62':'#364755')
    c.fillStyle=gradient
    c.fillRect(0,0,1024,512)
    for(let story=0;story<4;story++) {
      const y=story*128
      const gap=story===1?154:128
      c.fillStyle=night?'#0f172c79':'#1c224321'
      c.fillRect(0,y,1024,9)
      c.fillRect(0,y+10,1024,4)
      c.fillRect(0,y+90,1024,5)
      c.fillRect(0,y+115,1024,13)
      for(let i=0;i<8;i++) {
        const x=i*gap
        c.fillStyle=night?'#1a233a66':'#141e322f'
        c.fillRect(x+25,y,9,125)
        c.fillRect(x+26,y+25,100,3)
        if (rand()>.15) {
          c.fillStyle=night?'#fffcee':'#fff8e545'
          c.fillRect(x+32,y+16,84,5)
          c.fillRect(x+63,y+29,27,2)
        }
        if(rand()<.18) {
          c.fillStyle=night?'#11223fad':'#17272f42'
          c.fillRect(x+30,y+104,88,7)
          for(let j=0;j<4;j++){
            c.save()
            c.translate(x+48+j*18,y+104)
            c.rotate(.27)
            c.fillRect(-1,-25,3,26)
            c.fillRect(-12,-1,19,4)
            c.fillRect(-5,-27,12,4)
            c.restore()
          }
        }
      }
      // Corrections to the glass tint intentionally vary between sheets.
      for(let i=0;i<16;i++) {
        c.fillStyle='rgba(28,43,68,'+(.04+rand()*.36)+')'
        c.fillRect(i*64,y,64,128)
      }
    }
    for (let i=0; i<42; i++) {
      const x=rand()*1024, y=rand()*512
      const shade=c.createRadialGradient(x,y,0,x,y,rand()*160+28)
      shade.addColorStop(0,night?'#0a18377a':'#141a3715')
      shade.addColorStop(1,'#17213700')
      c.fillStyle=shade
      c.fillRect(x-195,y-195,390,390)
    }
    for(let i=0;i<16;i++){
      c.fillStyle=night?'#10131d':'#2e4557'
      c.fillRect(i*64,0,4,512)
      c.fillStyle=night?'#454b53':'#a3b4c7'
      c.fillRect(i*64+4,0,1,512)
    }
    for(let i=0;i<8;i++){
      c.fillStyle=night?'#151f2e':'#304657'
      c.fillRect(0,i*64,1024,3)
      c.fillStyle=night?'#484b56':'#a5b5c5'
      c.fillRect(0,i*64+3,1024,1)
    }
  })
}

function panels() {
  const rand=random(245)
  return canvas(512,512,c=>{
    c.fillStyle='#8b8a84'
    c.fillRect(0,0,512,512)
    for(let row=0;row<8;row++)for(let col=0;col<4;col++){
      const level=Math.floor(218+36*rand())
      c.fillStyle='rgb('+level+','+level+','+(level-2)+')'
      c.fillRect(col*128,row*64,126.7,62.7)
      c.fillStyle='#ffffff66'
      c.fillRect(col*128,row*64,126.7,1)
    }
    c.fillStyle='#39383812'
    for(let i=0;i<8800;i++) c.fillRect(512*rand(),512*rand(),1.3,1.3)
  })
}

// Dappled color at two scales. The edges of each grass bed darken where
// the planting meets the curb or the shaded underside of the bench.
function planting() {
  const rand=random(543)
  return canvas(256,256,c=>{
    c.fillStyle='#ddd'
    c.fillRect(0,0,256,256)
    for(let i=0;i<420;i++) {
      c.fillStyle=rand()>.55?'#46432514':'#ffffdf27'
      c.beginPath()
      c.arc(rand()*256,rand()*256,2+rand()*22,0,Math.PI*2)
      c.fill()
    }
    for(let i=0;i<18000;i++) {
      c.fillStyle=rand()>.5?'#22261643':'#ffffef56'
      c.fillRect(rand()*256,rand()*256,1+rand(),2+rand())
    }
    for(let i=0;i<12;i++) {
      c.strokeStyle='#232a1842'
      c.strokeRect(i,i,256-i*2,256-i*2)
    }
  })
}

function solar() {
  return canvas(64,124,c=>{
    c.fillStyle='#a4bbb8'
    c.fillRect(0,0,64,124)
    c.fillStyle='#2b4159'
    c.fillRect(1,1,62,122)
    c.fillStyle='#203754'
    for(let i=0;i<6;i++)for(let j=0;j<12;j++) c.fillRect(i*10+2,j*10+2,9.35,9.35)
  })
}

function label(text:string) {
  return canvas(1024,98,c=>{
    c.fillStyle='#fff'
    c.font='600 75px Arial, sans-serif'
    c.textAlign='center'
    c.fillText(text,512,75,1012)
  })
}

export function batches() {
  const opaque=(options:T.MeshLambertMaterialParameters={})=>new Batch(
    new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,...options}))
  const map=glazing(false), emissiveMap=glazing(true)
  const glowing=(options:T.MeshLambertMaterialParameters)=>{
    const batch=opaque(options)
    batch.material.userData.night=true
    // Reduce subpixel glints at city scale without popping the model out of view.
    batch.material.customProgramCacheKey=()=>options.map===map?'rpac-glazing':'rpac-light'
    batch.material.onBeforeCompile=shader=>{
      if(options.map===map) {
        // Grazing views pick up the cool sky and a darker treeline reflection
        // near the horizon, while the fitness areas are visible straight on.
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 incident = normalize(vViewPosition);
          vec3 reflection = inverseTransformDirection(reflect(-incident, normal), viewMatrix);
          float oblique = pow(max(0.,1.-abs(dot(incident,normal))),3.);
          float trees = .073+.026*sin(34.*reflection.x)+.013*cos(67.*reflection.z);
          float horizon = smoothstep(trees-.03,trees+.045,reflection.y);
          vec3 ambient = mix(vec3(.013,.025,.024),vec3(.24,.36,.51),horizon);
          float glare = .09+.36*oblique;
          outgoingLight=mix(outgoingLight,ambient,glare);
          #include <opaque_fragment>
        `)
      }
      shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        totalEmissiveRadiance *= 1.-.83*smoothstep(640., 2700., length(vViewPosition));
      `)
    }
    return batch
  }
  const limestone=panels()
  const red=canvas(128,128,c=>{
    const grad=c.createLinearGradient(0,0,0,128)
    for(const [i,color] of ['#36171a','#ac3330','#ffebe2','#cd4445','#691b1e','#401423'].entries()) {
      grad.addColorStop([0,.22,.32,.51,.77,1][i],color)
    }
    c.fillStyle=grad
    c.fillRect(0,0,128,128)
    c.fillStyle='#5a0b115c'
    for (let j=0; j<8; j++) c.fillRect(j*16,0,1.65,128)
  })
  return {
    metal:opaque(), cladding:opaque({map:limestone}), photovoltaic:opaque({map:solar()}),
    garden:opaque({map:planting()}),
    glass:glowing({map,emissiveMap,emissive:0xffedcc,emissiveIntensity:1.16}),
    water:glowing({map,emissiveMap,emissive:0x56eaff,emissiveIntensity:.81}),
    track:glowing({map:red,emissiveMap:red,emissive:0xff9985,emissiveIntensity:1.53}),
    light:glowing({emissive:0xffe8bf,emissiveIntensity:2}),
    lettering:glowing({map:label('Bill and Mae McCorkle Aquatic Pavilion'),alphaTest:.44,
      emissive:0xffdb9b,emissiveIntensity:.24}),
    sign:glowing({map:label('Recreation / Physical Activity Center'),alphaTest:.44,
      emissive:0xffefdf,emissiveIntensity:.56}),
  }
}

export type Batches=ReturnType<typeof batches>
