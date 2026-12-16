import * as T from 'three'
import { Market } from '../interiors/market/model'

const iron=0x2c3639, sill=0xcfbba2, cream=0xf7e5cf, roof=0x67655d

function letters(text:string, width:number, height:number) {
  const canvas=document.createElement('canvas')
  canvas.width=1024
  canvas.height=220
  const c=canvas.getContext('2d')!
  c.textAlign='center'
  c.font='900 182px Arial, sans-serif'
  c.lineJoin='round'
  c.lineWidth=18
  c.strokeStyle='#370e13'
  c.strokeText(text,512,173,980)
  c.fillStyle='#d81424'
  c.fillText(text,512,173,980)
  c.lineWidth=4
  c.strokeStyle='#ffb796'
  c.strokeText(text,512,173,980)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const material=new T.MeshLambertMaterial({map,alphaTest:.33,emissiveMap:map,emissive:0xffc1a8,emissiveIntensity:2.3})
  material.userData.night=true
  return new T.Mesh(new T.PlaneGeometry(width,height),material)
}

function facade() {
  const brick=new T.MeshLambertMaterial()
  brick.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 p=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
      vec3 n=(vec4(normal,0.)*viewMatrix).xyz;
      vec2 uv=vec2(4.*(abs(n.x)>.5?p.z:p.x),10.*p.y);
      uv.x+=mod(floor(uv.y),2.)*.5;
      vec2 mortar=smoothstep(.4,.5,abs(fract(uv)-.5));
      float noise=fract(52.982*fract(dot(floor(uv),vec2(.06711,.00584))));
      float face=1.-smoothstep(.26,.95,length(fwidth(uv)));
      outgoingLight*=1.+face*(.35*(noise-.5)+max(mortar.x,mortar.y)*.56);
      outgoingLight*=.58+.42*smoothstep(0.,1.2,p.y);
      #include <opaque_fragment>
    `)
  }
  return brick
}

function storefront(doors:boolean) {
  const canvas=document.createElement('canvas')
  canvas.width=512
  canvas.height=512
  const c=canvas.getContext('2d')!
  const g=c.createLinearGradient(0,0,0,512)
  g.addColorStop(0,'#584d43')
  g.addColorStop(.28,'#e7c394')
  g.addColorStop(.61,'#deb48d')
  g.addColorStop(1,'#434343')
  c.fillStyle=g
  c.fillRect(0,0,512,512)
  // Blurred silhouettes of the market counters seen through the shop windows.
  c.filter='blur(5px)'
  for(let i=0;i<5;i++){
    const x=i*121+14
    c.fillStyle='#392e22'
    c.fillRect(x,0,5,115)
    c.fillRect(x-25,115,52,17)
    c.fillStyle='#fff9e3'
    c.fillRect(x-28,132,57,15)
    for(let j=0;j<6;j++){
      c.fillStyle=['#765423','#875421','#556237'][j%3]
      c.fillRect(x+j*20,342-Math.cos(j*i)*21,17,70)
    }
  }
  c.fillStyle='#482e1e'
  c.fillRect(0,387,512,115)
  c.filter='none'
  c.fillStyle='#a2c8ee4f'
  c.fillRect(0,0,512,512)
  c.fillStyle='#f6eee22f'
  c.transform(1,0,-.45,1,0,0)
  for(const x of [123,157,499,580])c.fillRect(x,0,x%3?59:11,512)
  c.resetTransform()
  if(doors){
    c.fillStyle='#a51325'
    c.fillRect(0,13,512,122)
    c.fillRect(0,289,512,9)
    c.fillStyle='#fffae5'
    c.fillRect(0,21,512,3)
    c.fillRect(0,125,512,3)
    c.font='900 58px Arial'
    c.textAlign='center'
    c.fillText('NORTH',125,94,207)
    c.fillText('MARKET',387,94,211)
    c.font='bold 17px Arial'
    for(const x of [124,385]){
      c.fillStyle='#193635'
      c.fillRect(x-73,216,146,51)
      c.fillStyle='#fff5cd'
      c.fillText('W E L C O M E',x,248,121)
    }
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const m=new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0xffc590,emissiveIntensity:1.07})
  m.userData.night=true
  return m
}

// Rebuilt public warehouse on the outline of OSM a122959330, Park Street at local -X.
export function createMarket(): T.Group {
  const b=new Market()
  const brick=facade()
  const shops=storefront(false), doors=storefront(true)
  const glass=new T.MeshLambertMaterial({emissive:0xffae52,emissiveIntensity:.65})
  const bulb=new T.MeshLambertMaterial({emissive:0xffb953,emissiveIntensity:1.9})
  glass.userData.night=bulb.userData.night=true
  b.box(0xa04d33,0,4.9,0,28.44,9.8,77.5,brick)
  b.box(0x95432e,15.2,4.9,29.25,2,9.8,19,brick)
  b.box(roof,0,9.84,0,28.65,.2,77.64)
  b.box(roof,15.2,9.84,29.25,2,.2,19)
  b.box(0x99816a,0,.17,0,28.76,.34,77.8)

  function window(x:number,y:number,w:number,h:number,lit:boolean,entrance=false) {
    b.box(iron,x,y,.02,w+.24,h+.2,.18)
    if(y<4&&lit)b.box(0xffffff,x,y,.124,w,h,.065,entrance?doors:shops)
    else b.box(0x5d7888,x,y,.124,w,h,.065,lit?glass:b.matte)
    b.box(iron,x,y,.18,.07,h,.06)
    b.box(iron,x,y+h*.13,.18,w,.085,.055)
    b.box(sill,x,y-h/2-.08,.12,w+.4,.16,.34)
  }
  function door(x:number) {
    window(x,1.6,3.25,3.04,true,true)
    b.box(iron,x,3.46,1.34,5.88,.19,2.94)
    b.box(0x972328,x,3.6,1.39,5.76,.1,2.77)
    b.box(0xffe7ad,x,3.34,1.9,3.3,.058,.15,bulb)
    for(const s of [-1,1]){
      b.beam(iron,[x+s*2.5,4.96,.08],[x+s*2.5,3.62,2.55],.052)
      b.box(cream,x+s*.16,1.24,.22,.067,.84,.079)
      const p=x+s*2.48
      b.box(iron,p,.36,.92,.87,.72,.89)
      b.box(0x575146,p,.69,.92,.93,.09,.94)
      for(let i=0;i<9;i++) {
        const a=i*2.39
        b.fruit(i%2?0x839532:0x465627,p+Math.sin(a)*.29,.87,.92+Math.cos(a)*.29,.24,.35,.21,-Math.sin(a)*.3)
        b.fruit(i%2?0xffb43e:0xf03a25,p+Math.sin(a)*.25,1.16,.92+Math.cos(a)*.26,.12,.13,.14)
      }
    }
  }
  for(const side of [-1,1]){
    b.place(side*14.22,0,0,side*Math.PI/2,()=>{
      b.box(0x894530,0,9.63,.14,77.5,.36,.31)
      b.box(cream,0,9.95,.19,77.66,.12,.41)
      for(let i=-8;i<=8;i++){
        const x=i*4.53
        const entrance=side===-1&&[-7,0,6].includes(i)
        b.box(0x9a482e,x-2.23,4.9,.11,.46,9.72,.24,brick)
        if(entrance)door(x)
        else window(x,2.2,2.63,2.6,(i+9)%3!==0)
        window(x,6.93,2.2,2.65,i%3!==0)
        if(!entrance){
          b.box(0x9f2226,x,3.95,.73,3.42,.14,1.6,b.matte,0,.35)
          b.box(0x881923,x,3.56,1.45,3.42,.31,.08)
        }
      }
    })
    b.place(0,0,side*38.75,side===1?0:Math.PI,()=>{
      b.box(cream,0,9.95,.18,28.7,.12,.42)
      for(let j=-3;j<=3;j++){
        const x=j*3.9
        window(x,6.94,1.75,2.56,j%3!==0)
        window(x,2.32,2.09,2.51,j%2===0)
      }
    })
  }

  // Skylights, metal equipment screens, and the familiar two-row neon roof sign.
  b.box(iron,0,10.1,0,5.1,.48,64.8)
  for(const s of [-1,1]){
    b.box(0x9ab1b4,s*1.24,10.66,0,2.66,.16,64.8,b.matte,0,0,-s*.31)
    for(let i=-12;i<=12;i++)b.box(0xc0c4ba,s*1.24,10.76,i*2.65,2.72,.096,.095,b.matte,0,0,-s*.31)
    for(let j=-2;j<=2;j++){
      b.box(0xa7a198,s*8,10.46,j*14,3,1.31,5.72)
      for(const z of [-1.43,1.43])b.cylinder(0x403d3b,s*8,11.15,j*14+z,1.19,.12)
    }
  }
  for(const z of [-8,-4,0,4,8]){
    b.box(iron,-13,12.89,z,.1,6,.108)
    b.beam(iron,[-9,9.93,z],[-13,15.46,z],.06)
  }
  for(const [text,y,w] of [['NORTH',14.45,13.6],['MARKET',11.88,16.28]] as const){
    b.box(iron,-13.07,y,0,.08,.11,w)
    const mesh=letters(text,w,3.08)
    mesh.position.set(-13.22,y,0)
    mesh.rotation.y=-Math.PI/2
    b.group.add(mesh)
  }
  const market=b.build()
  market.name='North Market'
  market.position.set(654.7,0,1455.6)
  market.userData.elevationAnchor=[654.7,1455.6]
  market.rotation.y=-.054
  return market
}
