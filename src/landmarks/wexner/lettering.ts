import {
  BufferGeometry, CanvasTexture, Float32BufferAttribute, Mesh, MeshLambertMaterial, SRGBColorSpace,
} from 'three'
import { radius } from './mershon'
import { hall, spine, type Point } from './structure'

const width = 2048, height = 1024

// A single original atlas for the entrance banners, wall lettering and gate dates.
function print() {
  const canvas = document.createElement('canvas')
  canvas.width=width
  canvas.height=height
  const ctx=canvas.getContext('2d')!
  for (let i=0;i<2;i++) {
    ctx.fillStyle = i ? '#2744aa' : '#fdfef9'
    ctx.fillRect(i*512,0,512,512)
    ctx.font='bold 86px Arial, sans-serif'
    const ink=['#3b7b93','#426480','#334165','#1b2a45']
    const words=['wexner','center','for the','arts']
    words.forEach((s,k)=>{
      ctx.fillStyle=i ? '#f3f6fe' : ink[k]
      ctx.fillText(s,31+i*512,94+k*92)
    })
  }
  ctx.save()
  ctx.translate(1024,0)
  ctx.beginPath()
  ctx.rect(0,0,512,512)
  ctx.clip()
  ctx.fillStyle='#eb563c'
  ctx.fillRect(0,0,512,512)
  for(let i=0;i<9;i++) {
    ctx.beginPath()
    ctx.strokeStyle=i%2 ? '#ffd277' : '#302657'
    ctx.lineWidth=43
    ctx.arc(0,503,i*59+42,-1.7,.15)
    ctx.stroke()
  }
  ctx.fillStyle='#fbdd83'
  ctx.beginPath()
  ctx.arc(391,112,95,0,2*Math.PI)
  ctx.fill()
  ctx.restore()

  function line(text:string,y:number,w:number,h:number,spacing:number,color:string,font:string) {
    ctx.fillStyle=color
    ctx.font=font
    const measure = [...text].map(c=>ctx.measureText(c).width)
    const full = measure.reduce((a,b)=>a+b)+spacing*(text.length-1)
    let x=4
    for(let i=0;i<text.length;i++) {
      ctx.fillText(text[i],x,y+h*.8)
      x+=(spacing+measure[i])*(w-8)/full
    }
  }
  line('MERSHON AUDITORIUM',528,2034,113,26,'#655747','92px Georgia, serif')
  line('THE OHIO STATE UNIVERSITY',656,2040,105,22,'#695946','88px Georgia, serif')
  line('1939',782,406,128,13,'#6a614e','104px Georgia, serif')
  ctx.translate(440,0)
  line('1941',782,406,128,13,'#6a614e','104px Georgia, serif')
  ctx.translate(427,0)
  line('wexner center',783,1053,105,5,'#fffef8','bold 88px Arial, sans-serif')
  line('for the arts',899,907,105,5,'#fffef8','bold 88px Arial, sans-serif')
  const map = new CanvasTexture(canvas)
  map.colorSpace=SRGBColorSpace
  map.anisotropy=4
  return map
}

export function lettering() {
  const positions:number[]=[], uv:number[]=[], indices:number[]=[]
  function sign(origin:Point,x:number,y:number,z:number,w:number,h:number,yaw:number,
    u:number,v:number,du:number,dv:number,r=0) {
    const [ox,oz,angle]=origin, c=Math.cos(angle),s=Math.sin(angle)
    const cx=ox+x*c+z*s,cz=oz-x*s+z*c
    const ca=Math.cos(angle+yaw),sa=Math.sin(angle+yaw)
    const n = r ? 36 : 1
    for(let i=0;i<=n;i++) {
      const t = (i/n-.5)*w
      const dx = r ? r*Math.sin(t/r) : t
      const dz = r ? r*(Math.cos(t/r)-1) : 0
      const j=positions.length/3
      for(let k=0;k<=1;k++) {
        positions.push(cx+dx*ca+dz*sa,y+k*h,cz-dx*sa+dz*ca)
        uv.push((u+du*i/n)/width,1-(v+dv*(1-k))/height)
      }
      if(i<n) indices.push(j,j+2,j+3,j,j+3,j+1)
    }
  }
  sign(spine,-4.35,5.04,.09,3.29,3.2,0,2,2,508,508)
  sign(spine,1.51,5.01,-13.12,3.35,3.29,Math.PI/2,514,2,508,508)
  sign(spine,1.51,5.01,-16.86,3.35,3.29,Math.PI/2,1026,2,508,508)
  sign(spine,-34,3.19,-21.61,5.25,1.15,-Math.PI/2,867,782,1057,232)
  sign(hall,0,14.21,.096,24.08,1.47,0,0,527,2038,120,radius)
  sign(hall,30.71,14.31,-30.33,26.58,1.31,Math.PI/2,0,656,2041,108)
  sign([317.78,-1659.53,.146],.021,3.76,.696,.91,.266,0,0,783,411,126)
  sign([314.24,-1683.19,.146],0,3.76,.696,.91,.266,0,437,783,411,126)

  const geo = new BufferGeometry()
  geo.setAttribute('position',new Float32BufferAttribute(positions,3))
  geo.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const map = print()
  const mat=new MeshLambertMaterial({ map,alphaTest:.32, emissiveMap:map, emissive:0xffffff,emissiveIntensity:.46 })
  mat.userData.night=true
  return new Mesh(geo,mat)
}
