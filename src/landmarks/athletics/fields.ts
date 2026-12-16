import * as T from 'three'
import { random } from '../../data'
import { bay, type Bay } from '../stadium/geometry'
import { letter, type UV } from './atlas'
import { rad, rotate, sides } from './site'

type Pen=CanvasRenderingContext2D
const white='#f3f1df'
function line(p:Pen,x:number,z:number,u:number,v:number){
  p.beginPath();p.moveTo(x,z);p.lineTo(u,v);p.stroke()
}
function circle(p:Pen,x:number,z:number,r:number){
  p.beginPath();p.arc(x,z,r,0,Math.PI*2);p.stroke()
}
function lawn(p:Pen,w:number,d:number,color='#428547',alternate='#4a8d4b'){
  for(let i=-8;i<8;i++){
    p.fillStyle=i%2===0?color:alternate
    p.fillRect(-w/2,i*d/16,w,d/16+.18)
  }
  p.strokeStyle=white;p.lineWidth=.22;p.fillStyle=white
}

function football(p:Pen){
  lawn(p,54.5,119)
  p.fillStyle='#b11b31'
  for(const s of sides){
    p.save()
    if(s<0)p.rotate(Math.PI)
    p.fillStyle='#b32435'
    p.fillRect(-24.4,-54.87,48.8,9.15)
    p.fillStyle=white;p.textAlign='center';p.font='900 6.2px Arial, sans-serif'
    p.fillText(s===1?'OHIO STATE':'BUCKEYES',0,-47.9,44)
    p.restore()
  }
  p.strokeRect(-24.4,-54.86,48.8,109.72)
  p.font='bold 2.44px Arial';p.textAlign='center';p.fillStyle=white
  for(let j=-50;j<=50;j++){
    const z=j*.9144
    if(j%5===0)line(p,-24.4,z,24.4,z)
    else for(const x of [-24.4,-6.64,5.95,23.65])line(p,x,z,x+.68,z)
    if(j%10===0&&Math.abs(j)<50)for(const s of sides){
      p.save();p.translate(17*s,z);p.rotate(-s*Math.PI/2)
      p.fillText(String(50-Math.abs(j)),0,.88)
      p.restore()
    }
  }
  letter(p,0,0,8,10)
}

function lacrosse(p:Pen){
  p.fillStyle='#4f5749';p.fillRect(-37,-61,74,122)
  p.beginPath();p.roundRect(-35,-59,70,118,5)
  p.fillStyle='#a42436';p.fill()
  lawn(p,58,109)
  p.strokeRect(-27.43,-50.3,54.86,100.6)
  line(p,-27.43,0,27.43,0)
  for(const s of sides){
    circle(p,0,s*36.57,2.75)
    line(p,-18.3,s*18.3,18.3,s*18.3)
    for(const side of sides)line(p,side*18.3,s*18.3,side*18.3,s*50.3)
    line(p,s*9.14,-9.14,s*9.14,9.14)
  }
  p.save();p.translate(31.14,0);p.rotate(Math.PI/2)
  p.fillStyle=white;p.textAlign='center';p.font='bold 2.8px Arial'
  p.fillText('BUCKEYE LACROSSE',0,.98,32)
  p.restore()
  letter(p,0,0,8.4,10.5)
}

function hockey(p:Pen){
  p.fillStyle='#1b3f48';p.fillRect(-37,-55.4,74,110.8)
  p.fillStyle='#2a7473';p.fillRect(-27.47,-45.7,54.94,91.4)
  p.strokeStyle=white;p.lineWidth=.26
  p.strokeRect(-27.47,-45.7,54.94,91.4)
  line(p,-27.47,0,27.47,0)
  for(const s of sides){
    p.save()
    if(s<0)p.rotate(Math.PI)
    line(p,-27.47,22.9,27.47,22.9)
    p.beginPath()
    p.arc(-1.83,45.7,14.63,Math.PI,Math.PI*1.5)
    p.lineTo(1.83,31.07)
    p.arc(1.83,45.7,14.63,Math.PI*1.5,Math.PI*2);p.stroke()
    p.translate(31.5,0);p.rotate(Math.PI/2)
    p.textAlign='center';p.fillStyle=white;p.font='900 3.3px Arial'
    p.fillText(s>0?'OHIO STATE':'BUCKEYES',0,1.2)
    p.restore()
  }
}

function track(p:Pen){
  p.fillStyle='#bd6554';p.fillRect(-55,-91,110,182)
  p.strokeStyle='#f4d7c3';p.lineWidth=.17
  for(const direction of sides)for(let j=0;j<=8;j++){
    const radius=36.5+j*1.22
    p.beginPath();p.moveTo(direction*radius,42.2*direction)
    p.arc(0,42.2*direction,radius,direction===1?0:Math.PI,direction===1?Math.PI:Math.PI*2)
    p.lineTo(-radius*direction,-42.2*direction);p.stroke()
    line(p,direction*radius,42.2,direction*radius,72.4)
  }
  for(const s of sides){
    line(p,-46.26,s*42.2,-36.5,s*42.2)
    line(p,46.26,s*42.2,36.5,s*42.2)
    for(let j=0;j<6;j++)line(p,s*(48+j),-80,s*(48+j),80)
    letter(p,-23,57*s,5.5,6.4,white,'#91404c')
  }
  p.fillStyle='#758a7e'
  for(const s of sides){
    p.beginPath();p.arc(0,42.2*s,35.9,0,2*Math.PI);p.fill()
  }
  p.save();p.beginPath();p.rect(-35.62,-54.8,71.24,109.6);p.clip()
  lawn(p,72,110,'#508240','#588a47')
  p.strokeRect(-32,-51,64,102)
  line(p,-32,0,32,0);circle(p,0,0,9.15)
  for(const s of sides){
    p.strokeRect(-20.16,51*s,40.32,-16.51*s)
    p.strokeRect(-9.14,51*s,18.28,-5.5*s)
    circle(p,0,40*s,.2)
  }
  p.restore()
}

function diamond(p:Pen){
  // Metric coordinates relative to home plate, scaled for the softball park.
  p.translate(-43,45)
  p.beginPath();p.moveTo(-16,0)
  p.lineTo(-14,-94)
  p.bezierCurveTo(22,-113,77,-108,94,-61)
  p.quadraticCurveTo(103,-35,99,2)
  p.lineTo(3,16);p.quadraticCurveTo(-16,15,-16,0);p.closePath();p.clip()
  p.fillStyle='#b97956';p.fillRect(-24,-112,133,134)
  p.beginPath();p.moveTo(-11,0)
  p.lineTo(-9,-90)
  p.bezierCurveTo(24,-108,72,-102,89,-59)
  p.quadraticCurveTo(98,-35,94,-2)
  p.lineTo(2,11);p.quadraticCurveTo(-11,10,-11,0)
  p.closePath();p.clip()
  p.translate(43,-45);lawn(p,134,134,'#3e7748','#427f4e');p.translate(-43,45)
  p.fillStyle='#a5593f'
  p.beginPath();p.moveTo(-4,3);p.lineTo(-4,-34)
  p.bezierCurveTo(20,-49,44,-34,37,2)
  p.lineTo(0,3);p.fill()
  p.fillStyle='#457a4b';p.fillRect(2,-25.3,23.3,23.3)
  for(const [x,z,r] of [[0,0,4.55],[13,-13,3.33]]){
    p.beginPath();p.arc(x,z,r,0,Math.PI*2);p.fillStyle='#a75d40';p.fill()
  }
  p.strokeStyle=white;p.lineWidth=.23
  line(p,0,0,0,-102);line(p,0,0,102,0)
  p.fillStyle=white
  for(const [x,z] of [[0,0],[27.4,0],[27.4,-27.4],[0,-27.4]])p.fillRect(x-.55,z-.55,1.1,1.1)
}

function tennis(p:Pen){
  p.fillStyle='#758189';p.fillRect(-8.16,-18.52,16.32,37.04)
  p.fillStyle='#a9564b';p.fillRect(-5.49,-11.89,10.98,23.78)
  p.strokeStyle=white;p.lineWidth=.128
  p.strokeRect(-5.49,-11.89,10.98,23.78)
  p.strokeRect(-4.11,-11.89,8.22,23.78)
  p.strokeRect(-4.11,-6.4,8.22,12.8)
  line(p,0,-6.4,0,6.4)
}

/** All playing surfaces share one mesh. Terrain sampling here is at most
 * four metres apart, so the deck follows the site's gentle drainage grade. */
export function sportsGrounds(group:T.Group) {
  const sheet=document.createElement('canvas')
  const size=1536
  sheet.width=sheet.height=size
  const p=sheet.getContext('2d')!
  const rng=random(2025)
  function paint(x:number,y:number,w:number,h:number,width:number,depth:number,draw:(p:Pen)=>void):UV {
    p.save();p.beginPath();p.rect(x,y,w,h);p.clip()
    p.translate(x+w/2,y+h/2);p.scale(w/width,h/depth)
    draw(p);p.restore()
    return [(x+1)/size,1-(y+h-1)/size,(x+w-1)/size,1-(y+1)/size]
  }
  const practice=paint(0,0,384,768,54.5,119,football)
  const lac=paint(384,0,384,768,73,120,lacrosse)
  const stick=paint(768,0,384,768,74,110.8,hockey)
  const oval=paint(1152,0,384,768,110,182,track)
  const clay=paint(0,768,768,768,134,134,diamond)
  const court=paint(768,768,320,768,16.32,37.04,tennis)
  const paving=paint(1088,768,448,384,45,120,p=>{
    p.fillStyle='#9d9386';p.fillRect(-22.5,-60,45,120)
    for(let i=-6;i<6;i++)for(let j=-15;j<15;j++){
      p.fillStyle=rng()<.5?'#bbb5a9':'#b5aea2';p.fillRect(i*4,j*4,3.9,3.9)
    }
  })
  const meadow=paint(1088,1152,448,384,122,134,p=>{
    lawn(p,122,134,'#568440','#5d8b45')
    for(let i=0;i<3900;i++){
      p.fillStyle=i%2?'#4a380b16':'#f7f0a816'
      p.fillRect(122*rng()-61,134*rng()-67,.9,.91)
    }
    p.strokeStyle='#fff4ca65'
    for(const x of [-29.3,29.3]){
      p.strokeRect(x-24.38,-54.8,48.76,109.6)
      for(let i=-5;i<=5;i++)line(p,x-24.38,i*9.144,x+24.38,i*9.144)
    }
  })
  const positions:number[]=[],uvs:number[]=[],indices:number[]=[]
  function pad(f:Bay,w:number,d:number,[u,v,U,V]:UV,h=.152,step=4){
    const nx=Math.ceil(w/step),nz=Math.ceil(d/step)
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
      const ix=positions.length/3
      positions.push(...f(w*(i/nx-.5),h,d*(j/nz-.5)))
      uvs.push(u+(U-u)*i/nx,V+(v-V)*j/nz)
      if(i<nx&&j<nz)indices.push(ix,ix+nx+1,ix+nx+2,ix,ix+nx+2,ix+1)
    }
  }
  pad(bay(-1157.55,-2895.4,-.8*rad),54.5,119,practice)
  pad(bay(-1096.1,-2902.7,Math.PI-.8*rad),54.5,119,practice)
  pad(bay(-1005.2,-2901.4,-.6*rad),121,134,meadow)
  pad(bay(-1190,-3234,-.5*rad),73,120,lac)
  pad(bay(-1002.75,-3330,-.65*rad),74,110.8,stick)
  pad(bay(-1328,-3036,-1.15*rad),110,182,oval,.165)
  for(const [x,z,angle,k] of [[-1222.2,-2716.55,9.45,1],[-1220,-2963,-4.42,.64]]){
    pad(rotate(bay(x,z,angle*rad),43*k,-45*k,0),134*k,134*k,clay)
  }
  for(const [x,z,n] of [[-1019,-3238.4,6],[-1035.7,-3193.4,4]]){
    const f=bay(x,z,-.8*rad)
    for(let j=0;j<n;j++)pad(rotate(f,(j+.5-n/2)*16.32,0,0),16.32,37.04,court)
  }
  // East ticket plaza and the north concourse of the Schottenstein Center.
  const schott=bay(-1102,-2513.5,-1.25*rad)
  pad(rotate(schott,88.2,2.14,0),37.25,109,paving,.15,3)
  pad(rotate(schott,-1,-66.7,90),19.3,125,paving,.15)
  for(const s of sides)pad(rotate(schott,59.96,44.7*s,0),19.2,24.8,paving,.15)
  pad(bay(-551.1,-2219,-3.07*rad),15.1,9.3,paving,.126)
  pad(bay(-221.39,-2321.54,-3.42*rad),12.66,15.32,paving,.13)
  pad(bay(-1106,-3160.1,-1.67*rad),27.32,11.1,paving,.14)
  pad(bay(-1346,-3163.54,-.71*rad),80.29,11.1,paving,.15,2)
  pad(bay(-955,-3065,-.47*rad),18,35.2,paving,.15)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const map=new T.CanvasTexture(sheet)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=8
  const material=new T.MeshLambertMaterial({
    map,emissiveMap:map,emissive:0xfff5ee,emissiveIntensity:.42,
    alphaTest:.52,polygonOffset:true,polygonOffsetUnits:-2
  })
  material.userData.night=true
  const mesh=new T.Mesh(geometry,material)
  mesh.name='Athletics • graded playing surfaces'
  group.add(mesh)
}
