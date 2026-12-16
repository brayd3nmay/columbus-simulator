import { CanvasTexture, Mesh, MeshLambertMaterial, PlaneGeometry, SRGBColorSpace } from 'three'
import { iron, type Masonry } from './masonry'
import { pond } from './shore'

// Original enamel site diagram on the Overlook Terrace rail. The map uses the
// same shoreline as the model and is legible up close in walking mode.
export function overlookPanel(m:Masonry) {
  const image=document.createElement('canvas')
  image.width=1024
  image.height=256
  const c=image.getContext('2d')!
  c.fillStyle='#212a30'
  c.fillRect(0,0,1024,256)
  c.strokeStyle='#a78c63'
  c.lineWidth=3
  c.strokeRect(11,11,1002,234)
  c.fillStyle='#f9ecd3'
  c.font='italic 66px Georgia, serif'
  c.fillText('Mirror Lake',56,113)
  c.font='bold 19px sans-serif'
  c.fillStyle='#c8ad80'
  c.fillText('O V E R L O O K    T E R R A C E',59,165)
  c.fillRect(441,47,2,162)
  c.beginPath()
  for(const [x,z] of pond) c.lineTo(546+(x+251)*3.51,67+(z+1475)*2.266)
  c.closePath()
  c.fillStyle='#527a84'
  c.fill()
  c.strokeStyle='#bbc8bf'
  c.lineWidth=2
  c.stroke()
  c.fillStyle='#ffce89'
  c.beginPath()
  c.arc(822,55,8,0,2*Math.PI)
  c.fill()
  c.fillStyle='#f7f1dc'
  c.font='18px sans-serif'
  c.fillText('Pomerene Hall',642,205)
  c.fillText('Browning',895,134)
  c.fillText('Neil Ave',494,130)
  c.fillText('You are here',846,61)
  const map=new CanvasTexture(image)
  map.colorSpace=SRGBColorSpace
  map.anisotropy=8
  const x=-174.865,z=-1492.45,a=-.168
  m.frame(x,z,a,()=>{
    for(const side of [-1,1]) m.box(iron,side*.624,1.164,-.093,.061,.184,.095)
    m.face(iron,[-.973,1.271,-.389],[.973,1.271,-.389],[.973,1.527,.037],[-.973,1.527,.037])
  })
  const geometry=new PlaneGeometry(1.911,.478)
  geometry.rotateX(-1.031).rotateY(Math.PI+a).translate(x-.176*Math.sin(a),1.421,z-.176*Math.cos(a))
  const plaque=new Mesh(geometry,new MeshLambertMaterial({map}))
  plaque.name='Overlook Terrace site map'
  return plaque
}
