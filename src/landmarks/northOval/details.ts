import {
  BufferGeometry, CanvasTexture, Float32BufferAttribute, Group, Mesh,
  MeshLambertMaterial, MirroredRepeatWrapping, SRGBColorSpace,
} from 'three'
import { random } from '../../data'
import { Masonry, iron, lamp, ledge, trim, type Paint } from '../oval/masonry'

export const limestone = 0xdbcbb5
export const bronze = 0x514638
export const green = 0x45635f
export const roofMetal = 0x788b91
export const frame = 0x9ea7a5
export const halfPi = Math.PI/2
export type Point = [number,number,number]

export function sash(
  m:Masonry,x:number,y:number,w:number,h:number,cols=2,rows=3,
  paint=green,z=0,sill=true,glazing:Paint=m.windowLight(),
) {
  m.panel(0x262527,x,y-.08,z+.028,w+.18,h+.167)
  m.panel(paint,x,y-.045,z+.038,w+.104,h+.106)
  m.panel(glazing,x,y,z+.054,w,h,.49)
  for(let i=1;i<cols;i++)m.panel(paint,x+w*(i/cols-.5),y,z+.08,.047,h)
  for(let i=1;i<rows;i++)m.panel(paint,x,y+h*i/rows,z+.083,w,.047)
  if(sill)m.box(ledge,x,y-.16,z+.062,w+.322,.118,.26)
}

export function doors(m:Masonry,x:number,y:number,z:number,w:number,h:number,paint=bronze) {
  m.panel(iron,x,y,z+.022,w+.139,h+.12)
  m.panel(paint,x,y,z+.047,w,h)
  for(const s of [-1,1]) {
    const panel=x+s*w*.25
    m.panel({color:0x405961,finish:'dim'},panel,y+.193,z+.069,w*.5-.174,h-.325,.36)
    m.panel(paint,panel,y+1.035,z+.086,w*.5-.14,.155)
    m.box(0xc3a26a,x+s*.15,y+.936,z+.137,.037,.43,.05)
    m.panel(0xa79075,panel,y+.072,z+.075,w*.5-.064,.066)
  }
  m.box(iron,x,y+h,z+.086,w+.145,.142,.132)
  m.box(ledge,x,y-.029,z+.124,w+.222,.068,.28)
}

export function steps(m:Masonry,x:number,z:number,width:number,top:number,n:number,landing=.56) {
  for(let i=0;i<n;i++) {
    const d=landing+(n-i-1)*.363,y=top/n*(i+1),w=width+(n-i-1)*.165
    // Separate risers keep the nosings legible from far out on the lawn.
    m.box(i%2?0xcabdaa:0xd0c6b6,x,-.28,z+d-.185,w,y+.28,.374)
    m.box(0xe3d9c6,x,y-.052,z+d,w,.048,.047)
  }
  if(landing>.367)m.box(0xd0c6b6,x,-.28,z+(landing-.367)/2,width,top+.28,landing-.367)
}

export function lantern(m:Masonry,x:number,y:number,z:number) {
  m.box(iron,x,y-.25,z+.108,.115,.39,.227)
  m.drum(iron,x,y-.36,z+.226,.075,.157,.196,6)
  m.drum(lamp,x,y-.204,z+.226,.134,.4,.184,6)
  m.drum(iron,x,y+.19,z+.226,.207,.168,.036,6)
  for(const s of [-1,1])m.bar(iron,x+s*.075,y-.208,x+s*.105,y+.201,z+.38,.022)
  m.uplight(x,y-.74,z+.005,2.345,2.94)
}

export function pediment(m:Masonry,x:number,y:number,z:number,w:number,h:number) {
  const l=x-w/2,r=x+w/2
  m.face(limestone,[l,y,z],[r,y,z],[x,y+h,z])
  m.box(ledge,x,y-.152,z-.215,w+.14,.166,.542)
  for(const s of [-1,1]) {
    m.bar(trim,x+s*w*.5,y,x,y+h,z+.074,.134)
    m.bar(ledge,x+s*w*.355,y+.12,x,y+h-.187,z+.052,.062)
  }
}

// The joints fan out from the spring line of each arched entrance.
export function arch(m:Masonry,x:number,y:number,z:number,r:number,d:number) {
  const point=(a:number,radius:number):Point=>[x+radius*Math.cos(a),y+radius*Math.sin(a),z]
  m.arc(0x8b7f6c,x,y,z-.006,r+d,r+d,d+.02)
  for(let i=0;i<11;i++) {
    const a=i*Math.PI/11+.007,b=(i+1)*Math.PI/11-.007
    m.face(i===5?trim:i%2?0xd2c2ad:limestone,point(a,r+d),point(b,r+d),point(b,r),point(a,r),.85)
  }
  m.arc(0xe6d9c1,x,y,z+.019,r+.081,r+.081,.082)
}

export function plant(m:Masonry,x:number,z:number,w:number,h:number,y=.09) {
  const rng=random(Math.abs(Math.round(x*7247+z*1864)))
  const colors=[0x597331,0x658932,0x748f3c,0x557338,0x849f47]
  m.drum(0x41572d,x,y,z,w*.877,h*.512,w*.862,8)
  for(let i=0;i<24;i++){
    const a=i*2.39996,r=Math.sqrt((i+.5)/24)
    const u=w*Math.sin(a),v=w*Math.cos(a)
    const py=y+h*(1.147-.487*r*r+.234*(rng()-.5))
    const tip:Point=[x+u*r,py,z+v*r]
    const l:Point=[x+u*r*.88-v*.311,y+.26*h,z+v*r*.88+u*.311]
    const b:Point=[x+u*r*.88+v*.311,y+.26*h,z+v*r*.88-u*.311]
    m.face(colors[i%5],l,b,tip,undefined,.45)
    m.face(colors[(i+2)%5],b,l,[x+u*r*.63,py-.122*h,z+v*r*.63],undefined,.56)
  }
}

export function condenser(m:Masonry,x:number,y:number,z:number,w:number,d:number) {
  m.box(0x626265,x,y,z,w,.82,d)
  m.box(0xa5a5a3,x,y+.758,z,w+.09,.145,d+.09)
  for(let i=0;i<2;i++) {
    const u=x+(i-.5)*w*.5,r=Math.min(w*.211,d*.374)
    m.drum(iron,u,y+.904,z,r,.047,r,10)
    for(let j=-2;j<=2;j++) m.box(0x7f8587,u,y+.951,z+j*r*.31,r*1.583,.012,.044)
  }
}

// A statically drawn tree line reflects across each bank of glass. Reuse the
// actual pane vertices so that the reflection meets the mullions and corners.
let skyMap:CanvasTexture|undefined
function glassReflections(group:Group) {
  const xyz:number[]=[],uv:number[]=[],indices:number[]=[]
  for(const obj of group.children) {
    if(!(obj instanceof Mesh)||!obj.material.emissiveMap||obj.material.transparent)continue
    const geometry=obj.geometry,index=geometry.index
    const positions=geometry.getAttribute('position'),normals=geometry.getAttribute('normal')
    const offset=xyz.length/3
    for(let i=0;i<positions.count;i++){
      const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i)
      xyz.push(x,y,z)
      uv.push((x*normals.getZ(i)-z*normals.getX(i))*.036+.398,y*.048)
    }
    for(let i=0;i<index.count;i++)indices.push(offset+index.getX(i))
  }
  if(!skyMap) {
    const canvas=document.createElement('canvas')
    canvas.width=1024
    canvas.height=448
    const ctx=canvas.getContext('2d')!
    const sky=ctx.createLinearGradient(0,0,0,448)
    sky.addColorStop(0,'#74acd6')
    sky.addColorStop(.737,'#dae4e7')
    sky.addColorStop(.907,'#839589')
    sky.addColorStop(1,'#59726b')
    ctx.fillStyle=sky
    ctx.fillRect(0,0,1024,448)
    const rng=random(932)
    // Each crown grows around a forked branch. A shared image means a large
    // tree reads across several adjacent windows, as it does in the photos.
    for(let i=0;i<8;i++) {
      const x=i*155+rng()*56,y=143+rng()*146
      ctx.strokeStyle='#20383c9a'
      ctx.lineWidth=8
      ctx.beginPath()
      ctx.moveTo(x,448)
      ctx.lineTo(x+7,y)
      ctx.stroke()
      for(let j=0;j<18;j++) {
        const a=rng()*2*Math.PI,r=Math.sqrt(rng())*116
        const u=x+Math.cos(a)*r,v=y+Math.sin(a)*r
        ctx.strokeStyle='#22373789'
        ctx.lineWidth=1.584
        ctx.beginPath()
        ctx.moveTo(x,y+92)
        ctx.quadraticCurveTo(x+34*Math.cos(a),y+53,u,v)
        ctx.stroke()
        ctx.fillStyle=j%2?'#33504a5b':'#203e4c7b'
        ctx.beginPath()
        for(let k=0;k<112;k++) {
          const t=rng()*Math.PI*2,d=rng()**.68*54
          const l=u+d*Math.sin(t),b=v+d*Math.cos(t)
          ctx.moveTo(l,b)
          ctx.lineTo(l-3,b-3)
          ctx.lineTo(l+3,b-8)
          ctx.lineTo(l+9,b+1)
          ctx.closePath()
        }
        ctx.fill()
      }
    }
    skyMap=new CanvasTexture(canvas)
    skyMap.colorSpace=SRGBColorSpace
    skyMap.wrapS=MirroredRepeatWrapping
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(xyz,3))
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const material=new MeshLambertMaterial({
    map:skyMap,transparent:true,depthWrite:false,polygonOffset:true,
    polygonOffsetFactor:-.44,polygonOffsetUnits:-.6,
  })
  material.userData.night=true
  const mesh=new Mesh(geometry,material)
  mesh.onBeforeRender=()=>{material.opacity=.481-.432*material.emissiveIntensity}
  group.add(mesh)
}

type Plaque = [x:number,y:number,z:number,width:number,height:number,yaw?:number]

export function finish(
  m:Masonry,name:string,address:string,x:number,z:number,yaw:number,
  signX:number,signZ:number,signYaw=0,plaques:Plaque[]=[],
) {
  m.frame(signX,signZ,signYaw,()=>{
    m.box(iron,0,-.327,0,2.234,1.677,.109)
    m.box(0xbc1031,1.1,.112,0,.069,1.23,.131)
    m.box(0x747474,0,1.342,0,2.26,.034,.134)
  })
  const group=m.build(name,x,z,yaw)
  if(typeof document==='undefined')return group
  glassReflections(group)
  const canvas=document.createElement('canvas')
  canvas.width=512
  canvas.height=512
  const ctx=canvas.getContext('2d')!
  ctx.fillStyle='#42444a'
  ctx.fillRect(0,0,512,276)
  ctx.fillStyle='#be1230'
  ctx.fillRect(0,0,512,53)
  ctx.fillStyle='#fcfcfa'
  ctx.font='bold 23px Arial,sans-serif'
  ctx.fillText('THE OHIO STATE UNIVERSITY',34,36)
  ctx.font='27px Arial,sans-serif'
  ctx.fillText(address,34,107)
  ctx.font='bold 51px Arial,sans-serif'
  ctx.fillText(name,34,208)
  // Visitor sign and matching small doorway plaques use a single draw.
  ctx.fillStyle='#b7132d'
  ctx.fillRect(0,280,512,232)
  ctx.textAlign='center'
  ctx.fillStyle='#fff2d8'
  ctx.font='bold 59px Georgia,serif'
  ctx.fillText(name.split(' ')[0].toUpperCase(),256,362,464)
  ctx.fillText('HALL',256,422)
  ctx.font='bold 21px Arial,sans-serif'
  ctx.fillText(address.toUpperCase(),256,479)
  const map=new CanvasTexture(canvas)
  map.colorSpace=SRGBColorSpace
  map.anisotropy=4
  const xyz:number[]=[],uv:number[]=[],indices:number[]=[]
  const sign:Plaque=[signX+.061*Math.sin(signYaw),.751,signZ+.061*Math.cos(signYaw),2.16,1.166,signYaw]
  for(const card of [sign,...plaques]) {
    const [u,v,w,dx,dy,a=0]=card
    const offset=xyz.length/3
    for(const [s,t] of [[0,1],[1,1],[1,0],[0,0]]) {
      xyz.push(u+(s-.5)*dx*Math.cos(a),v+(.5-t)*dy,w-(s-.5)*dx*Math.sin(a))
      uv.push(s,1-(card===sign?t*276:280+t*232)/512)
    }
    indices.push(offset,offset+1,offset+2,offset,offset+2,offset+3)
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(xyz,3))
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  group.add(new Mesh(geometry,new MeshLambertMaterial({map})))
  return group
}
