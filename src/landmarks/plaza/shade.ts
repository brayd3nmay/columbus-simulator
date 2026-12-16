import { CanvasTexture, Group, Mesh, MeshLambertMaterial, PlaneGeometry } from 'three'
import { random } from '../../data'

// Bake the local silhouettes once. A single transparent pass adds soft penumbrae
// to the paving, whose new stone panels cover the city's terrain light map.
export function terraceShade(group: Group) {
  if (typeof document==='undefined') return
  const canvas=document.createElement('canvas')
  const size=canvas.width=canvas.height=1024
  const c=canvas.getContext('2d')
  if(!c) return
  const span=50
  c.scale(size/span,size/span)
  c.translate(25,0)
  c.fillStyle='#fff'
  // Project only upward-facing triangles. Reversing the projected winding would
  // allow the back faces to cancel out closed volumes in the same 2D path.
  for(const mesh of group.children) {
    if(!(mesh instanceof Mesh)||mesh.material.transparent)continue
    const geometry=mesh.geometry, pos=geometry.getAttribute('position')
    const index=geometry.index
    if(!index)continue
    let count=0
    c.beginPath()
    for(let i=0;i<index.count;i+=3) {
      const a=index.getX(i),b=index.getX(i+1),d=index.getX(i+2)
      const ya=pos.getY(a),yb=pos.getY(b),yd=pos.getY(d)
      if(Math.max(ya,yb,yd)<.17)continue
      const x=pos.getX(a)+ya*.758,z=pos.getZ(a)+ya*.683
      const u=pos.getX(b)+yb*.758,v=pos.getZ(b)+yb*.683
      const r=pos.getX(d)+yd*.758,s=pos.getZ(d)+yd*.683
      if((u-x)*(s-z)-(v-z)*(r-x)>=0)continue
      c.moveTo(x,z)
      c.lineTo(u,v)
      c.lineTo(r,s)
      c.closePath()
      if(++count%384===0) {
        c.fill()
        c.beginPath()
      }
    }
    c.fill()
  }
  // Lanterns are part of the Long Walk model, outside this geometry batch.
  c.strokeStyle='#fff'
  for (const side of [-1,1]) {
    for(const [x,z] of [[7.535,8.772],[15.781,14.532],[3.46,27.19]]) {
      c.beginPath()
      c.moveTo(x*side,z)
      c.lineTo(x*side+3.821,z+3.421)
      c.lineWidth=.161
      c.stroke()
      c.beginPath()
      c.arc(x*side+3.821,z+3.421,.262,0,2*Math.PI)
      c.fill()
    }
  }
  // Dappled, feathered shade under the two large trees at the west edge.
  const rng=random(726)
  for (const side of [-1,1]) {
    for(let j=0;j<42;j++){
      const angle=rng()*Math.PI*2,radius=(.37+rng()*.63)*9.793
      const x=side*8.27+2.1+radius*Math.sin(angle),z=23.7+radius*Math.cos(angle)
      const gradient=c.createRadialGradient(x,z,.17,x,z,3.637)
      gradient.addColorStop(0,'#ffffff94')
      gradient.addColorStop(1,'#ffffff00')
      c.fillStyle=gradient
      c.fillRect(x-3.67,z-3.67,7.34,7.34)
      c.fillStyle='#ffffff7b'
      c.beginPath()
      for(let k=0;k<32;k++) {
        const a=rng()*Math.PI*2,r=rng()*2.65
        const u=x+r*Math.cos(a),v=z+r*Math.sin(a)
        c.moveTo(u,v)
        c.arc(u,v,.061+rng()*.218,0,2*Math.PI)
      }
      c.fill()
    }
  }
  const entry=c.createLinearGradient(0,0,0,8)
  entry.addColorStop(0,'#ffffffd9')
  entry.addColorStop(.45,'#ffffff67')
  entry.addColorStop(1,'#ffffff00')
  c.fillStyle=entry
  c.fillRect(-23.16,0,46.31,8)

  const material=new MeshLambertMaterial({
    map:new CanvasTexture(canvas),color:0x1b2532,transparent:true,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-1.6,polygonOffsetUnits:-2,
  })
  material.map!.anisotropy=4
  material.userData.night=true
  const shadow=new Mesh(new PlaneGeometry(span,span,48,48).rotateX(-Math.PI/2),material)
  shadow.position.set(0,.064,span/2)
  shadow.onBeforeRender=()=>{material.opacity=.501-.33*material.emissiveIntensity}
  group.add(shadow)
}
