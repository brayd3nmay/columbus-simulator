import { CanvasTexture, Mesh, MeshLambertMaterial, PlaneGeometry, SRGBColorSpace, type Group } from 'three'
import { Masonry, dark, iron, ledge, trim, type Paint } from '../oval/masonry'
import type { Site } from '../wexner/structure'

export const buff: Paint = {color: 0xe2c498, finish:'brick'}
export const pale: Paint = {color: 0xd6c5ac, finish:'brick'}
export const cream: Paint = {color: 0xede2ce, finish:'ashlar'}
export const tile: Paint = {color: 0xb56049, finish:'slate'}
export const concrete = 0xbcb9b1
export const zinc = 0x909899
export const tar = 0x77797a
export const lit: Paint = {color:0x6e94a8, finish:'lit'}
export const dim: Paint = {color:0x53768a, finish:'dim'}

export function building(m:Masonry,name:string,x:number,z:number,angle:number){
  const g=m.build(name,x,z,Math.PI+angle)
  g.userData.elevationAnchor=[x,z]
  return g
}

// Keep the small signs in the building's local frame. Lettering and borders
// are generated at load time, so the scene needs no remote image files.
export function sign(g:Group,x:number,y:number,z:number,width:number,height:number,lines:string[],style:'red'|'banner'|'engraved'='red'){
  const banner=style==='banner',engraved=style==='engraved'
  const c=document.createElement('canvas')
  c.width=engraved?1024:256
  c.height=Math.round(c.width*height/width)
  const ctx=c.getContext('2d')!
  ctx.fillStyle=banner?'#992330':'#b51e2f'
  if(!engraved)ctx.fillRect(0,0,c.width,c.height)
  ctx.strokeStyle=ctx.fillStyle=engraved?'#645749':'#fff5e8'
  ctx.textBaseline='middle'
  ctx.textAlign='center'
  ctx.lineWidth=3
  if(style==='red')ctx.strokeRect(6,6,c.width-12,c.height-12)
  const gap=c.height*.76/lines.length
  ctx.font=(banner?'':'bold ')+Math.floor(gap*.73)+'px '+(banner?'sans-serif':'serif')
  lines.forEach((line,i)=>ctx.fillText(line,c.width/2,c.height/2+gap*(i+.5-lines.length/2),c.width*.82))
  const map=new CanvasTexture(c)
  map.colorSpace=SRGBColorSpace
  map.anisotropy=4
  const paint=new MeshLambertMaterial({map,alphaTest:engraved ? .32 : 0})
  if(banner){
    paint.emissive.setHex(0xffd491)
    paint.emissiveMap=map
    paint.emissiveIntensity=.65
    paint.userData.night=true
  }
  const label=new Mesh(new PlaneGeometry(width,height),paint)
  label.position.set(x,y+height/2,z)
  g.add(label)
  return label
}

// A complete sash with a shadowed reveal and a short stone sill. A single
// pane carries its night gradient even when divided by multiple glazing bars.
export function sash(m:Masonry,x:number,y:number,z:number,w:number,h:number,
  cols=2,split=.74,frame:Paint=iron,glass=m.windowLight(),sill=true){
  m.panel(0x413a36,x,y-.085,z+.031,w+.17,h+.17,.42)
  const reflection=typeof glass==='number'?0x466677:
    {color:glass.finish==='lit'?0x83aac2:0x698da5,finish:glass.finish}
  m.panel(reflection,x,y,z+.056,w,h,.31)
  for(let i=1;i<cols;i++)m.panel(frame,x+w*(i/cols-.5),y,z+.079,.045,h)
  if(split)m.panel(frame,x,y+h*split-.026,z+.094,w,.052)
  if(sill){
    const l=x-w/2-.18,r=x+w/2+.18,t=y-.045
    m.panel(ledge,x,t-.135,z+.21,r-l,.135)
    m.face(trim,[l,t,z+.21],[r,t,z+.21],[r,t,z],[l,t,z])
    m.face(ledge,[l,t-.135,z],[l,t-.135,z+.21],[l,t,z+.21],[l,t,z])
    m.face(ledge,[r,t-.135,z+.21],[r,t-.135,z],[r,t,z],[r,t,z+.21])
  }
}

export function entry(m:Masonry,x:number,y:number,z:number,w=2.1,h=2.85,frame:Paint=iron){
  m.panel(0x1c2428,x,y,z+.075,w+.24,h+.13)
  for(const s of [-1,1]){
    const u=x+s*w/4
    m.panel(frame,u,y,z+.11,w/2-.025,h)
    m.panel(dim,u,y+.21,z+.136,w/2-.17,h-.81,.25)
    m.panel(dark,u,y+h-.52,z+.14,w/2-.17,.43)
    m.box(0xd3b071,x+s*.11,y+.86,z+.205,.04,.59,.084)
  }
}

// Each stair has a lit nosing, a continuous landing and sunken foundations
// under its lowest tread. The surrounding paths use the terrain directly.
export function stairs(m:Masonry,x:number,z:number,w:number,landing:number,run:number,
  top:number,bottom:number,count:number,cap:Paint=0xcac7bd){
  m.box(concrete,x,-1.1,z+landing/2,w,top+1.1,landing)
  for(let i=0;i<count;i++){
    const y=top-(top-bottom)*i/count,f=z+landing+(i+1)*run/count
    m.box(cap,x,-1.1,f-run/count/2,w,y+1.1,run/count)
    m.panel(0xe8ddca,x,y-.045,f+.013,w,.045)
  }
}

export function handrail(m:Masonry,x:number,z:number,run:number,top:number,bottom:number,n=5,metal:Paint=iron){
  for(let i=0;i<=n;i++)m.box(metal,x,top+(bottom-top)*i/n-.16,z+run*i/n,.048,1.09,.048)
  for(const s of [1,-1])m.frame(x-.024*s,z,-s*Math.PI/2,()=>{
    m.bar(metal,0,top+.92,s*run,bottom+.92,0,.058)
  })
  m.face(metal,[x-.024,bottom+.95,z+run],[x+.024,bottom+.95,z+run],[x+.024,top+.95,z],[x-.024,top+.95,z])
}

// Exterior elevations run from the left jamb to the right, as seen from outside.
export function facade(m:Masonry,a:Site,b:Site,fn:(width:number)=>void){
  const dx=b[0]-a[0],dz=b[1]-a[1]
  m.frame((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(-dz,dx),()=>fn(Math.hypot(dx,dz)))
}

export function fans(m:Masonry,x:number,y:number,z:number,n:number,step=1.45){
  m.box(zinc,x,y,z,n*step+.2,1.15,1.6)
  m.box(0xbebfba,x,y+1.12,z,n*step+.26,.12,1.67)
  for(let i=0;i<n;i++){
    const u=x+(i+.5-n/2)*step
    m.drum(dark,u,y+1.24,z,.51,.09,.55,10)
    for(let j=0;j<3;j++)m.frame(u,z,j*Math.PI/3,()=>{
      m.face(zinc,[-.035,y+1.34,.5],[.035,y+1.34,.5],[.035,y+1.34,-.5],[-.035,y+1.34,-.5])
    })
    m.panel(0x51565b,u,y+.21,z+.812,step-.18,.72)
  }
}
