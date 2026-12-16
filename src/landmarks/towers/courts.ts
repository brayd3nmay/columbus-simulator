import * as T from 'three'
import { random } from '../../data'
import { Batch, type Bay, type Point } from '../stadium/geometry'

type Pen = CanvasRenderingContext2D
type Paint = (pen: Pen)=>void

function circle(p: Pen,x: number,y: number,r: number,from=0,to=2*Math.PI) {
  p.beginPath()
  p.arc(x,y,r,from,to)
  p.stroke()
}

function stripe(p: Pen,x1: number,y1: number,x2: number,y2: number){
  p.beginPath()
  p.moveTo(x1,y1)
  p.lineTo(x2,y2)
  p.stroke()
}

function halves(p: Pen,draw: (brush: Pen)=>void){
  for (let i=0;i<2;i++) {
    p.save()
    if(i===1)p.rotate(Math.PI)
    draw(p)
    p.restore()
  }
}

function soccer(p: Pen,synthetic: boolean) {
  const rng=random(379)
  for(let j=-6;j<6;j++){
    p.fillStyle=synthetic ? (j%2?'#448342':'#4d8942') : (j%2?'#567e40':'#5d8545')
    p.fillRect(-35,j*9.5,70,9.6)
  }
  for(let i=0;i<4500;i++){
    p.fillStyle=i%2?'#67462e12':'#f9e58e12'
    p.fillRect(70*rng()-35,114*rng()-57,.4,.6)
  }
  p.lineWidth=.24
  p.strokeStyle=synthetic ? '#ffe589ad' : '#eef2dae0'
  p.strokeRect(-31,-51,62,102)
  stripe(p,-31,0,31,0)
  circle(p,0,0,9.15)
  halves(p,pen=>{
    pen.strokeRect(-20.2,34.5,40.4,16.5)
    pen.strokeRect(-9.16,45.5,18.32,5.5)
    circle(pen,0,40,9.15,Math.PI*1.21,Math.PI*1.79)
    circle(pen,0,40,.24)
    circle(pen,31,51,1.12,Math.PI,Math.PI*1.5)
    circle(pen,-31,51,1.12,-Math.PI/2,0)
  })

  if(synthetic){
    p.strokeStyle='#eef1dfd9'
    p.lineWidth=.22
    p.strokeRect(-24.4,-54.86,48.8,109.72)
    for(let i=-10;i<=10;i++){
      const z=i*4.572
      p.lineWidth=i%2===0 ? .24 : .15
      stripe(p,-24.4,z,24.4,z)
    }
    for(let i=-49;i<=49;i++){
      if(i%5!==0)for(const x of [-24.4,-6,5.2,23.6])stripe(p,x,i*.9144,x+.8,i*.9144)
    }
    p.font='900 2.35px Arial'
    p.textAlign='center'
    p.fillStyle='#f2f5e9'
    halves(p,pen=>{
      pen.rotate(-Math.PI*.5)
      for(let i=-4;i<=4;i++)pen.fillText(String(50-10*Math.abs(i)),i*9.144,17.5)
    })
    // Intramural field's scarlet center marker.
    p.fillStyle='#b31330'
    p.strokeStyle='#f3e7de'
    p.lineWidth=.25
    p.beginPath()
    for(const r of [4.9,2.45]){
      p.moveTo(-r*.6,-r)
      p.lineTo(r*.6,-r); p.lineTo(r,-r*.6); p.lineTo(r,r*.6); p.lineTo(r*.6,r)
      p.lineTo(-r*.6,r); p.lineTo(-r,r*.6); p.lineTo(-r,-r*.6)
      p.closePath()
    }
    p.fill('evenodd')
    p.stroke()
  }
  // Even the synthetic turf falls off toward the edges beyond the floodlights.
  const shade=p.createRadialGradient(0,0,18,0,0,67)
  shade.addColorStop(0,'#fff6ac05')
  shade.addColorStop(.8,'#0a27181b')
  shade.addColorStop(1,'#08171955')
  p.fillStyle=shade
  p.fillRect(-35,-57,70,114)
}

function tennis(p: Pen){
  p.fillStyle='#3b796b'
  p.fillRect(-6.4,-12.9,12.8,25.8)
  p.fillStyle='#35677d'
  p.fillRect(-5.49,-11.89,10.98,23.78)
  p.strokeStyle='#ebf0dd'
  p.lineWidth=.122
  p.strokeRect(-5.49,-11.89,10.98,23.78)
  p.strokeRect(-4.11,-11.89,8.22,23.78)
  p.strokeRect(-4.11,-6.4,8.22,12.8)
  stripe(p,0,-6.4,0,6.4)
  halves(p,pen=>stripe(pen,0,11.89,0,11.55))
}

function basketball(p: Pen){
  p.fillStyle='#804d4c'
  p.fillRect(-9.4,-13,18.8,26)
  p.fillStyle='#a95a53'
  p.fillRect(-8.7,-12.3,17.4,24.6)
  p.lineWidth=.127
  p.strokeStyle='#f8edda'
  p.strokeRect(-7.6,-11.25,15.2,22.5)
  stripe(p,-7.6,0,7.6,0)
  circle(p,0,0,1.68)
  halves(p,pen=>{
    pen.fillStyle='#6b3a3f'
    pen.fillRect(-2.4,5.45,4.8,5.8)
    pen.strokeRect(-2.4,5.45,4.8,5.8)
    circle(pen,0,5.45,1.8)
    circle(pen,0,9.75,6.65,Math.PI,Math.PI*2)
    for(const side of [-1,1])stripe(pen,side*6.65,9.75,side*6.65,11.25)
  })
}

function volleyball(p: Pen){
  const rng=random(83)
  p.fillStyle='#dbb881'
  p.fillRect(-5.9,-11.2,11.8,22.4)
  for(let i=0;i<1700;i++){
    p.fillStyle=i%2?'#63442718':'#ffefbb31'
    p.fillRect(11.8*rng()-5.9,22.4*rng()-11.2,.3,.18)
  }
  p.strokeStyle='#f9edde'
  p.lineWidth=.125
  p.strokeRect(-4.5,-9,9,18)
}

// Every line, surround and playing surface shares the same physical deck.
// The underlying 2 m terrain grid is graded by the Lincoln Tower Park pass.
const level=.115
type Corners=[Point,Point,Point,Point]
function rectangle(f: Bay,w: number,d: number): Corners {
  return [f(-w/2,level,d/2), f(w/2,level,d/2), f(w/2,level,-d/2), f(-w/2,level,-d/2)]
}

/** One atlas keeps all five playing surfaces in a single call. Each painter works
 * in meters from the center line. Adjacent fields share the same markings. */
export function courts() {
  const canvas=document.createElement('canvas')
  canvas.width=1536
  canvas.height=1024
  const p=canvas.getContext('2d')!
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=8
  const material=new T.MeshLambertMaterial({
    side:T.DoubleSide, map:texture, emissive:0xfffafe, emissiveMap:texture, emissiveIntensity:.45,
    polygonOffset:true, polygonOffsetUnits:-2
  })
  material.userData.night=true

  const surface=new Batch(material)
  // The unused corner of the atlas supplies the tennis aprons and curb edges.
  p.fillStyle='#254f48'
  p.fillRect(1280,512,256,256)
  p.fillStyle='#454139'
  p.fillRect(1280,768,256,256)
  function edge(corners: Corners){
    for(let i=0;i<4;i++){
      const a=corners[i],b=corners[(i+1)%4]
      surface.quad([a[0],-.025,a[2]],[b[0],-.025,b[2]],b,a,0xffffff,[.916,.125,.916,.125])
    }
  }

  // The apron has a true cutout for each tennis court. A second slab below
  // the paint would intersect it whenever its independent corners tilt.
  function apron(f: Bay,w: number,d: number,holes: Corners[]){
    const border=rectangle(f,w,d)
    const points=[...border,...holes.flat()]
    const ring=(corners: Corners)=>corners.map(([x,,z])=>new T.Vector2(x,-z))
    const faces=T.ShapeUtils.triangulateShape(ring(border),holes.map(ring))
    surface.patch(points,faces,.916,.375)
    edge(border)
  }
  function tile(px: number,py: number,w: number,h: number,width: number,length: number,draw: Paint){
    p.save()
    p.beginPath()
    p.rect(px,py,w,h)
    p.clip()
    p.translate(px+w/2,py+h/2)
    p.scale(w/width,h/length)
    draw(p)
    p.restore()
    return (f: Bay,sx=width,sz=length)=>{
      const corners=rectangle(f,sx,sz)
      surface.quad(...corners,0xffffff,
        [(px+1)/1536,1-(py+h-1)/1024,(px+w-1)/1536,1-(py+1)/1024])
      return corners
    }
  }
  return {
    surface,apron,edge,
    turf:tile(0,0,512,1024,70,114,pen=>soccer(pen,true)),
    grass:tile(512,0,512,1024,70,114,pen=>soccer(pen,false)),
    tennis:tile(1024,0,256,512,12.8,25.8,tennis),
    basketball:tile(1280,0,256,512,18.8,26,basketball),
    volleyball:tile(1024,512,256,512,11.8,22.4,volleyball)
  }
}
