import { CanvasTexture, DoubleSide, MeshLambertMaterial, SRGBColorSpace } from 'three'
import { random } from '../../data'

type Pen = CanvasRenderingContext2D
type Rect = [number,number,number,number]

// A shared diffuse and light sheet for the district. Only the first 2 rows
// receive view-dependent reflections. Window borders have unlit metal frames.
const regions = {
  lobby:[0,0,256,256], studio:[256,0,256,256], shade:[512,0,256,256],
  pale:[768,0,256,256], dark:[1024,0,256,256], doors:[1280,0,256,256],
  clear:[0,256,256,256], tall:[256,256,256,256], triple:[512,256,256,256],
  blind:[768,256,256,256], high:[1024,256,256,256], frost:[1280,256,256,256],
  brick:[0,512,512,256], copper:[512,512,256,256], screen:[768,512,256,256],
  fan:[1024,512,256,256], vent:[1280,512,128,128], lamp:[1408,512,128,128],
  flat:[1280,640,32,32], cool:[1312,640,32,32], rush:[1280,672,64,96], pavers:[1344,640,192,128],
  timashev:[0,768,512,128], theatre:[0,896,512,128], arps:[512,768,256,96],
  ramseyer:[768,768,256,96], stillman:[512,864,256,96], weigel:[768,864,256,96],
  garage:[512,960,512,64], poster:[1024,768,160,256], poster2:[1184,768,160,256],
  park:[1344,768,192,256],
} satisfies Record<string,Rect>

export type Tile = keyof typeof regions
const width=1536, height=1024

export function sample(cell:Tile,u=1,v=1):Rect {
  const [x,y,w,h]=regions[cell]
  return [(x+4)/width,1-(y+h-4)/height,(x+4+(w-8)*u)/width,1-(y+h-4-(h-8)*v)/height]
}

function glazing(c:Pen,key:Tile,lit:boolean){
  const rand=random(437+key.charCodeAt(1))
  const modern=['lobby','studio','shade','doors','clear','frost'].includes(key)
  const bright=['lobby','studio','pale','doors','tall','triple','frost'].includes(key)
  const low=key==='frost'
  const band=key==='shade'||key==='blind'
  const gradient=c.createLinearGradient(0,0,0,256)
  if(lit){
    gradient.addColorStop(0,bright?'#f4c580':'#1c1e21')
    gradient.addColorStop(.35,bright?'#ca9156':'#16171a')
    gradient.addColorStop(1,bright?'#6e4832':'#06070a')
  }else{
    gradient.addColorStop(0,modern?'#7da0b6':'#72919e')
    gradient.addColorStop(.52,modern?'#59778d':'#4a646f')
    gradient.addColorStop(.88,low?'#819499':'#35474f')
    gradient.addColorStop(1,'#253137')
  }
  c.fillStyle=gradient
  c.fillRect(0,0,256,256)
  for(let i=0;i<(modern?5:3);i++) {
    c.fillStyle=lit&&bright?'#ffeab1':'#d8ecea2d'
    const x=24+i*53+rand()*8,y=29+rand()*22
    c.fillRect(x,y,24+rand()*26,2.4)
    if(modern){
      c.fillStyle=lit?'#251d1d40':'#16202d3f'
      c.fillRect(x+18,y+15,2+rand()*5,240)
    }
  }
  // Distant canopy silhouettes, reflected light and furniture inside.
  for(let i=0;i<48;i++){
    const x=rand()*256,h=36+rand()*56
    if(!lit&&!low){
      c.fillStyle=i%2?'#1c353a26':'#2d4c4025'
      c.beginPath()
      c.arc(x,245-h-Math.sin(x*.024)*15,12+rand()*27,0,Math.PI*2)
      c.fill()
    }
    c.fillStyle=lit?'#15111a47':'#1826363e'
    c.fillRect(x,256-h*.56,rand()*26+8,h*.61)
  }
  if(band){
    const h=key==='shade'?153:88
    c.fillStyle=lit?'#272320':'#8c9b9e'
    c.fillRect(0,0,256,h)
    c.fillStyle='#1f242e40'
    for(let i=7;i<h;i+=4)c.fillRect(0,i,256,1)
  }
  if(low) {
    c.fillStyle=lit?'#9372567a':'#a6c7ca70'
    c.fillRect(0,0,256,256)
    c.strokeStyle=lit?'#392d26':'#748687'
    c.lineWidth=3
    for(const d of [0,256]){
      c.beginPath();c.moveTo(d,0);c.lineTo(256-d,256);c.stroke()
    }
  }
  c.fillStyle=lit?'#090c12':modern?'#364552':key==='triple'||key==='dark'?'#493a33':'#d2d2c7'
  const nx=modern?(key==='doors'?2:1):key==='triple'||key==='high'?3:2
  for(let i=1;i<nx;i++)c.fillRect(256*i/nx-3,0,6,256)
  if(!modern||key==='doors'||low)c.fillRect(0,key==='doors'?53:124,256,5)
  if(key==='tall'||key==='high')for(const y of [61,186])c.fillRect(0,y,256,3)
  c.fillRect(0,0,256,9);c.fillRect(0,247,256,9)
  c.fillRect(0,0,9,256);c.fillRect(247,0,9,256)
  c.fillStyle='#0e182857';c.fillRect(8,8,240,9)
}

function texture(lit:boolean) {
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=height
  const c=canvas.getContext('2d')!
  const rng=random(6730)
  c.fillStyle=lit?'black':'white'
  c.fillRect(0,0,width,height)
  for(const key of Object.keys(regions) as Tile[]) {
    const [x,y,w,h]=regions[key]
    c.save()
    c.translate(x,y)
    c.beginPath();c.rect(0,0,w,h);c.clip()
    function fill(color:string){c.fillStyle=color;c.fillRect(0,0,w,h)}
    function label(text:string,size:number,mid:number,color:string){
      c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
      c.font='600 '+size+'px Arial';c.fillText(text,w/2,mid,w-18)
    }
    if(y<512)glazing(c,key,lit)
    else if(key==='lamp'||key==='cool')fill(lit?(key==='cool'?'#e7f1ff':'#ffdaa0'):'#fef6d4')
    else if(!lit&&key==='brick'){
      fill('#dfc7b1')
      for(let j=0;j<32;j++)for(let i=-1;i<24;i++) {
        const a=4+i*21+j%2*10.5,b=4+j*7.75,r=160+rng()*45
        c.fillStyle='rgb('+r+' '+(r*.54+rng()*12)+' '+(r*.4+rng()*12)+')'
        c.fillRect(a,b,20.08,6.89)
        c.fillStyle='#350a0938';c.fillRect(a,b,20.08,.9)
      }
      for(let i=0;i<5400;i++){
        c.fillStyle=i%2?'#f5d3a732':'#3b1b2531';c.fillRect(rng()*512,rng()*256,1.8,1)
      }
    }else if(!lit&&key==='copper'){
      fill('#c6c7be')
      for(let i=0;i<8;i++){
        const a=4+i*31
        c.fillStyle=i%3?'#768789':'#849392';c.fillRect(a,0,31,256)
        c.fillStyle='#526467';c.fillRect(a,0,2,256)
        c.fillStyle='#b1c1ba';c.fillRect(a+2,0,1.2,256)
      }
    }else if(!lit&&key==='pavers'){
      fill('#827365')
      for(let j=0;j<13;j++)for(let i=-1;i<9;i++){
        const a=4+i*23+(j%2)*11.5,b=4+j*10,r=151+rng()*24
        c.fillStyle='rgb('+r+' '+r*.67+' '+r*.53+')'
        c.fillRect(a,b,22.36,9.49)
        c.fillStyle='#f0dfcc35';c.fillRect(a,b,22.3,1)
      }
    }else if(!lit&&key==='rush'){
      c.clearRect(0,0,w,h)
      for(let i=0;i<126;i++){
        const x=4+rng()*(w-8),y=5+rng()*42+Math.abs(x-w/2)*1.04
        c.strokeStyle=['#646532','#879445','#b4a563','#d0bd75','#838348'][i%5]
        c.lineWidth=1.8
        c.beginPath();c.moveTo(26+rng()*13,h);c.quadraticCurveTo(x*.86+6,y-16,x,y);c.stroke()
      }
      for(let i=0;i<19;i++){
        const x=11+rng()*42,y=6+rng()*35
        c.strokeStyle='#ecd699';c.lineWidth=1
        c.beginPath();c.moveTo(32,79);c.lineTo(x,y);c.stroke()
        c.fillStyle='#f6d7a2';c.fillRect(x-1,y,2.5,7)
      }
    }else if(key==='screen'){
      fill(lit?'#26181b':'#6c4136')
      for(let i=0;i<6;i++){
        const a=4+i*41.33
        c.fillStyle=lit?'#371f1c':i%2?'#a76855':'#a46151'
        c.fillRect(a,0,40,256)
        c.fillStyle=lit?'#f5a157':'#e1a886';c.fillRect(a,0,.85,256)
      }
      c.fillStyle=lit?'#d08447':'#411a1ac2'
      for(let j=0;j<58;j++)for(let i=0;i<56;i++)c.fillRect(3+4.5*i+2*(j%2),j*4.5,1.68,1.66)
      c.fillStyle=lit?'#090909':'#492826'
      c.fillRect(0,2,256,3);c.fillRect(0,251,256,3)
    }else if(!lit&&key==='fan'){
      fill('#aaa8a1')
      c.translate(128,128);c.fillStyle='#393838';c.beginPath();c.arc(0,0,115,0,7);c.fill()
      for(let i=0;i<7;i++) {
        c.rotate(Math.PI*2/7);c.fillStyle='#d1cdc3'
        c.beginPath();c.moveTo(0,0);c.lineTo(16,-19);c.lineTo(108,4);c.lineTo(92,37);c.fill()
      }
      c.strokeStyle='#242832';c.lineWidth=1.4
      for(let i=28;i<117;i+=13){c.beginPath();c.arc(0,0,i,0,7);c.stroke()}
      c.fillStyle='#676866';c.beginPath();c.arc(0,0,22,0,7);c.fill()
    }else if(!lit&&key==='vent'){
      fill('#414449')
      for(let y=6;y<126;y+=8){c.fillStyle='#8a8888';c.fillRect(0,y,128,3)}
    }else if(key==='poster'||key==='poster2'){
      const warm=key==='poster'
      fill(lit?'#120b0b':warm?'#bf2b25':'#192935')
      for(let i=0;i<7;i++){
        c.strokeStyle=lit?'#79402b':warm?'#ffcca1':'#a4d4c8'
        c.lineWidth=2.3
        c.beginPath();c.ellipse(80,116,68-i*8,67,i*.14,0,Math.PI*2);c.stroke()
      }
      const ink=lit?'#ffecc6':'#fff7e6'
      label(warm?'ON STAGE':'IN CONCERT',22,24,ink)
      label(warm?'THEATRE':'MUSIC',22,214,ink)
      label('C O L U M B U S',11,237,ink)
    }else if(key==='park'){
      fill(lit?'#090f17':'#242d35')
      c.fillStyle=lit?'#5c1512':'#982325';c.fillRect(0,0,w,32)
      label('ARPS GARAGE',20,16,'white')
      label('P',110,99,'white')
      label('Visitor parking',19,182,'white')
      label('ENTRANCE   →',18,226,'white')
    }else if(y>=768){
      const title={timashev:'TIMASHEV FAMILY',theatre:'THEATRE, FILM, AND',
        arps:'ARPS HALL',ramseyer:'RAMSEYER HALL',stillman:'STILLMAN HALL',
        weigel:'WEIGEL HALL',garage:'ARPS GARAGE'}[key as string]
      if(title){
        const multi=key==='timashev'||key==='theatre'
        if(multi&&!lit)c.clearRect(0,0,w,h)
        else if(!lit)fill(key==='garage'?'#263037':'#493833')
        const ink=lit?'#bc905d':multi?'#eadbc5':'#f9e4d5'
        if(multi){
          label(title,45,36,ink)
          label(key==='theatre'?'MEDIA ARTS BUILDING':'MUSIC BUILDING',44,92,ink)
        }else label(title,key==='garage'?39:30,h/2,ink)
      }
    }
    c.restore()
  }
  const map=new CanvasTexture(canvas)
  map.colorSpace=SRGBColorSpace
  map.anisotropy=4
  return map
}

export function finishes(){
  const mat=new MeshLambertMaterial({side:DoubleSide,vertexColors:true})
  if(typeof document==='undefined')return mat
  mat.map=texture(false)
  mat.alphaTest=.35
  mat.emissive.setHex(0xfff9ed)
  mat.emissiveMap=texture(true)
  mat.emissiveIntensity=.86
  mat.userData.night=true
  mat.customProgramCacheKey=()=> 'arts-reflections'
  mat.onBeforeCompile=s=>{
    // At glancing angles a coarse mip can mix in the neighboring light
    // swatch. Suppress it on the brick paving and ornamental grasses.
    s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      vec2 page = vec2(vMapUv.x,1.-vMapUv.y)*vec2(1536.,1024.);
      if(page.y<768. && ((page.x>1344. && page.y>640.) ||
                         (page.x>1280. && page.y>672.)))totalEmissiveRadiance=vec3(0.);
    `)
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      if(vMapUv.y > .5) {
        vec3 view=normalize(vViewPosition);
        vec3 ray=inverseTransformDirection(reflect(-view,normal),viewMatrix);
        float sky=smoothstep(.01,.22,ray.y+.04*sin(ray.x*28.)+.04*cos(ray.z*47.));
        float grazing=1.-clamp(abs(dot(view,normal)),0.,1.);
        vec3 air=mix(vec3(.26,.45,.67),vec3(.029,.043,.09),emissive.r);
        vec3 reflection=mix(vec3(.017,.031,.026),air,sky);
        outgoingLight=mix(outgoingLight,reflection,.12+.37*grazing*grazing);
      }
      #include <opaque_fragment>
    `)
  }
  return mat
}

