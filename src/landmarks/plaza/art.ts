import { BufferGeometry, CanvasTexture, Float32BufferAttribute, Mesh, MeshLambertMaterial, SRGBColorSpace, type Group } from 'three'
import { random } from '../../data'
import { Masonry, iron } from '../oval/masonry'

const map = {x:6.69,z:13.26,yaw:-.48}
const directions = {x:-4.1,z:48.67,yaw:.29}

export function markers(m: Masonry) {
  m.frame(map.x,map.z,map.yaw,()=>{
    m.contact(0,0,3.01,1.13)
    m.box(iron,0,.15,0,1.498,1.925,.143)
    for(const s of [-1,1]) {
      m.box(0x4b4c4e,s*.756,.041,0,.063,2.047,.181)
      m.box(0x252526,s*.756,.038,0,.198,.077,.313)
      m.box(0xafafaa,s*.711,.124,.079,.016,1.938,.013)
    }
    m.box(0x8a8d8f,0,2.067,0,1.58,.052,.196)
  })
  m.frame(directions.x,directions.z,directions.yaw,()=>{
    m.contact(0,0,2.12,.96)
    m.box(iron,0,.049,0,.976,1.72,.153)
    m.box(0xaa1234,0,1.769,0,.976,.055,.158)
    m.box(0x525861,0,.043,0,1.013,.191,.179)
  })
  m.box(0x8b0f25,2.5,1.587,.034,.562,.386,.055)
  m.drum(0x584f42,0,.031,5.78,.796,.011,.796,48)
  m.drum(0xbda476,0,.042,5.78,.779,.004,.779,48)
  m.box(iron,-6.36,.037,.573,.112,.898,.138)
  m.drum(0x4294bd,-6.36,.85,.576,.067,.022,.067,8)
}

type Brush = CanvasRenderingContext2D

// All inscriptions, glass reflections and campus signs share one texture.
// Coordinates are relative to the east facade, as in the masonry model.
export function attachGraphics(group: Group) {
  if (typeof document==='undefined') return
  const canvas=document.createElement('canvas')
  const width=canvas.width=2048, height=canvas.height=1024
  const ctx=canvas.getContext('2d')
  if (!ctx) return
  const pos:number[]=[],uv:number[]=[],index:number[]=[]
  function graphic(u:number,v:number,w:number,h:number,draw:(c:Brush)=>void) {
    const c=ctx!
    c.save()
    c.translate(u,v)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    c.textBaseline='middle'
    c.textAlign='center'
    draw(c)
    c.restore()
    return (x:number,y:number,z:number,sx:number,sy:number,yaw=0)=>{
      const offset=pos.length/3
      const dx=Math.cos(yaw)*sx, dz=-Math.sin(yaw)*sx
      for (const [i,j] of [[0,1],[1,1],[1,0],[0,0]]) {
        pos.push(x+(i-.5)*dx,y+(.5-j)*sy,z+(i-.5)*dz)
        uv.push((u+w*i)/width,1-(v+h*j)/height)
      }
      index.push(offset,offset+1,offset+2,offset,offset+2,offset+3)
    }
  }
  function engraved(c:Brush, label:string, font:number, x:number,y:number) {
    c.font='bold '+font+'px Georgia,serif'
    c.fillStyle='#fff8e9'
    c.fillText(label,x+1.4,y+1.8)
    c.fillStyle='#61574c'
    c.fillText(label,x,y)
  }
  const frieze=graphic(0,0,2000,80,c=>{
    c.letterSpacing='17px'
    engraved(c,'OHIO STATE UNIVERSITY LIBRARY',77,1002,45)
  })
  frieze(0,15.602,.625,16.97,.723)
  const library=graphic(0,84,256,166,c=>{
    c.fillStyle='#fff7df'
    c.font='bold 32px Georgia,serif'
    c.fillText('THOMPSON',128,48)
    c.fillText('LIBRARY',128,84)
    c.font='19px Arial,sans-serif'
    c.fillText('1858 Neil Avenue',128,131)
  })
  library(2.5,1.783,.069,.538,.356)
  graphic(260,84,424,133,c=>{
    c.letterSpacing='3px'
    engraved(c,'WILLIAM  OXLEY',38,208,42)
    engraved(c,'THOMPSON',40,202,98)
  })(.31-1.54,.604,38.936,.926,.291)
  graphic(688,84,424,133,c=>{
    engraved(c,'PRESIDENT OF THIS',37,212,42)
    engraved(c,'UNIVERSITY',39,210,99)
  })(.31+1.54,.604,38.936,.92,.29)
  graphic(1116,84,272,66,c=>engraved(c,'1899 – 1925',38,136,36))(.31+1.762,.38,38.937,.44,.103)
  graphic(1392,84,377,87,c=>engraved(c,'A GIFT OF THE STUDENTS',23,188,46))(.31+1.477,.64,38.486,.99,.179,Math.PI)
  graphic(1392,175,377,87,c=>engraved(c,'1923  1925  1926  1928',26,188,46))(.31-1.477,.64,38.486,.99,.179,Math.PI)

  const directory=graphic(0,267,537,725,guide)
  const sign=graphic(542,267,376,544,c=>wayfinding(c,false))
  const reverse=graphic(922,267,376,544,c=>wayfinding(c,true))
  for (const s of [-1,1]) {
    const angle=s===1?0:Math.PI
    directory(map.x+Math.sin(map.yaw)*s*.078,1.113,map.z+Math.cos(map.yaw)*s*.078,1.429,1.895,map.yaw+angle)
    const face = s===1?sign:reverse
    face(directions.x+Math.sin(directions.yaw)*s*.08,1.06,directions.z+Math.cos(directions.yaw)*s*.08,.942,1.364,directions.yaw+angle)
  }

  // Bronze pavement medallion in front of the portals, readable from the walk.
  const offset=pos.length/3
  graphic(1781,85,256,256,medallion)
  for(const [a,b] of [[0,1],[1,1],[1,0],[0,0]]) {
    pos.push((a-.5)*1.54,.052,5.78+(b-.5)*1.54)
    uv.push((1781+256*a)/width,1-(85+256*b)/height)
  }
  index.push(offset,offset+1,offset+2,offset,offset+2,offset+3)
  const tile=new CanvasTexture(canvas)
  tile.colorSpace=SRGBColorSpace
  tile.anisotropy=4
  function print(glass:boolean) {
    const geo=new BufferGeometry()
    geo.setAttribute('position',new Float32BufferAttribute(pos,3))
    geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
    geo.setIndex(index.slice())
    geo.computeVertexNormals()
    const material=new MeshLambertMaterial({map:tile,transparent:true,depthWrite:false})
    const mesh=new Mesh(geo,material)
    if(glass) {
      // As the library lights come on, the interior becomes more visible.
      material.userData.night=true
      mesh.onBeforeRender=()=>{ material.opacity=.867-.78*material.emissiveIntensity }
    }
    group.add(mesh)
    index.length=pos.length=uv.length=0
  }
  print(false)
  for(let i=-3;i<=3;i++) {
    const pane=graphic(1305+(i+3)*105,346,102,164,c=>{ c.scale(1,.692); reflections(c,i) })
    pane(i*5,10.20,.079,3.696,8.471)
  }
  for(const s of [-1,1]) {
    const pane=graphic(1305+(s+1)*109,512,211,464,c=>{
      c.scale(2.08,1.96)
      reflections(c,s*1.54)
    })
    for(const x of [10,15,21.9,26.6])pane(x*s,2.775,.079,1.056,3.031)
    for(const x of [21.9,26.6])for(const y of [6.23,10.84])pane(x*s,y+1.625,.079,1.59,3.22)
    for (let i=-1;i<=1;i++) for(let j=0;j<5;j++) pane(5*i+s*.798,.563+j*.53,.147,.236,.406)
  }
  const door=graphic(1744,512,184,482,c=>{
    c.scale(1.81,2.04)
    reflections(c,0)
    c.fillStyle='#243a3b78'
    c.fillRect(0,0,102,237)
  })
  for(let i=-1;i<=1;i++) door(5*i,1.566,.174,.891,2.41)
  print(true)
}

function guide(c:Brush) {
  c.fillStyle='#3a4147'
  c.fillRect(0,0,537,725)
  c.fillStyle='#be1533'
  c.fillRect(0,0,537,97)
  c.textAlign='left'
  c.fillStyle='#fff'
  c.font='bold 49px Arial,sans-serif'
  c.fillText('The Oval',28,53)
  c.textAlign='right'
  c.font='bold 19px Arial,sans-serif'
  c.fillText('COLUMBUS',511,55)
  c.fillStyle='#f1ecde'
  c.fillRect(19,119,499,373)
  c.fillStyle='#98ae72'
  c.beginPath()
  c.ellipse(277,298,182,91,0,0,2*Math.PI)
  c.fill()
  c.lineWidth=5
  c.strokeStyle='#f5f4dd'
  for (let i=0;i<12;i++) {
    const a=i*Math.PI/6
    c.beginPath()
    c.moveTo(280,298)
    c.lineTo(280+211*Math.cos(a),298+112*Math.sin(a))
    c.stroke()
  }
  c.fillStyle='#bfbbb1'
  for (const [x,y,w,h] of [[44,264,46,69],[94,161,111,34],[233,137,41,52],[313,150,74,30],[401,166,59,32],[121,402,49,41],[205,419,62,35],[288,407,72,38],[386,398,62,41],[476,239,24,109]]) {
    c.fillRect(x,y,w,h)
    c.fillRect(x+7,y-4,w*.4,h+11)
  }
  c.fillStyle='#82b1c0'
  c.beginPath()
  c.ellipse(71,421,25,46,.48,0,2*Math.PI)
  c.fill()
  c.textAlign='center'
  c.font='bold 15px Arial,sans-serif'
  c.fillStyle='#333c40'
  c.fillText('University Hall',157,149)
  c.fillText('N',481,151)
  c.fillText('Mirror Lake',76,474)
  c.fillText('Orton Hall',324,466)
  c.fillText('Wexner Center',446,369)
  c.fillStyle='#b51936'
  c.beginPath()
  c.arc(107,296,12,0,Math.PI*2)
  c.fill()
  c.font='bold 16px Arial,sans-serif'
  c.fillText('YOU ARE HERE',118,327)
  c.textAlign='left'
  c.fillStyle='#fff'
  c.font='bold 34px Arial,sans-serif'
  c.fillText('Thompson Library',26,541)
  c.font='22px Arial,sans-serif'
  c.fillText('1858 Neil Avenue',26,580)
  c.fillStyle='#adb1b6'
  c.fillRect(27,610,478,2)
  c.fillStyle='#fff'
  c.font='24px Arial,sans-serif'
  c.fillText('Grand Reading Room',26,642)
  c.fillText('Buckeye Reading Room',26,683)
  c.textAlign='right'
  c.fillText('200',490,642)
  c.fillText('260',490,683)
}

function wayfinding(c:Brush,reverse:boolean) {
  c.fillStyle='#3d4247'
  c.fillRect(0,0,376,544)
  c.fillStyle='#bf1534'
  c.fillRect(0,0,376,91)
  c.fillStyle='#fff'
  c.font='bold 42px Arial,sans-serif'
  c.fillText('The Oval',188,48)
  const routes=reverse?['Ohio Union','Mirror Lake','Orton Hall','University Hall','Thompson Library']:['Thompson Library','University Hall','Orton Hall','Mirror Lake','Ohio Union']
  const arrows=reverse?['↗','→','→','←','↓']:['↑','→','←','←','↙']
  c.textAlign='left'
  for (let i=0;i<routes.length;i++) {
    const y=147+79*i
    c.font='bold 41px Arial,sans-serif'
    c.fillText(arrows[i],17,y)
    c.font='bold 29px Arial,sans-serif'
    c.fillText(routes[i],72,y)
    c.fillStyle='#7b8085'
    c.fillRect(19,y+38,338,2)
    c.fillStyle='#fff'
  }
}

// A translucent, low-contrast impression of the trees reflected in the glass.
// The interior luminance still shows through at dusk.
function reflections(c:Brush,pane:number) {
  const rng=random(Math.round(3853+pane*417))
  const sky=c.createLinearGradient(0,0,0,237)
  sky.addColorStop(0,'#a8daffcd')
  sky.addColorStop(.53,'#d5edffc2')
  sky.addColorStop(.88,'#6a8876ae')
  sky.addColorStop(1,'#414741b7')
  c.fillStyle=sky
  c.fillRect(0,0,102,237)
  const distance=Math.abs(pane)
  for(let j=0;j<12;j++) {
    const angle=rng()*Math.PI*2
    const x=51+Math.cos(angle)*63, y=235-53*distance+Math.sin(angle)*67
    c.strokeStyle='#1a2d2948'
    c.lineWidth=1+rng()*4
    c.beginPath()
    c.moveTo(50+pane*39,238)
    c.lineTo(x,y)
    c.stroke()
    const radius=19+distance*9+rng()*31
    for(let k=0;k<160;k++) {
      const a=rng()*Math.PI*2,r=rng()*radius
      c.fillStyle=rng()>.58?'#40584c79':'#142d35a2'
      c.beginPath()
      c.arc(x+r*Math.cos(a),y+r*Math.sin(a),.6+rng()*4,0,Math.PI*2)
      c.fill()
    }
  }
}


// Original raised-type interpretation of the circular, weathered bronze seal.
function medallion(c:Brush) {
  c.translate(128,128)
  const patina=c.createLinearGradient(-100,-112,80,96)
  patina.addColorStop(0,'#968461')
  patina.addColorStop(.38,'#628379')
  patina.addColorStop(1,'#8e7d57')
  c.fillStyle=patina
  c.beginPath()
  c.arc(0,0,127,0,2*Math.PI)
  c.fill()
  for (const r of [124,119,88,84,68]) {
    c.strokeStyle='#d0b487'
    c.lineWidth=r===124?3:1.77
    c.beginPath()
    c.arc(0,0,r,0,Math.PI*2)
    c.stroke()
  }
  function ring(text:string,step:number,baseline:number) {
    c.save()
    c.font='bold 17px Georgia,serif'
    c.fillStyle='#ecd8a7'
    c.shadowColor='#332720'
    c.shadowBlur=2
    c.shadowOffsetY=1.5
    c.rotate(-step*(text.length-1)/2)
    for(const letter of text) {
      c.fillText(letter,0,baseline)
      c.rotate(step)
    }
    c.restore()
  }
  ring('THE OHIO STATE UNIVERSITY',.155,-103)
  ring('COLUMBUS',-.178,103)
  c.fillStyle='#dfc89b'
  c.font='bold 18px Georgia,serif'
  c.fillText('1870',0,-44)
  for (const s of [-1,1]) {
    c.save()
    c.scale(s,1)
    c.strokeStyle='#ecd4a3'
    c.lineWidth=3
    c.beginPath()
    c.moveTo(0,-16)
    c.quadraticCurveTo(16,-26,39,-20)
    c.lineTo(39,13)
    c.quadraticCurveTo(16,7,0,18)
    c.closePath()
    c.stroke()
    c.restore()
  }
  for(let i=-2;i<=2;i++) {
    c.save()
    c.translate(0,53)
    c.rotate(i*.686)
    c.beginPath()
    c.ellipse(0,-16,4.4,14,0,0,Math.PI*2)
    c.fill()
    c.restore()
  }
}
