import { CanvasTexture, DoubleSide, MeshLambertMaterial, SRGBColorSpace } from 'three'
import { addresses } from './index'

// One unwrapped face per bay. The blinds, shadowed reveals and transoms are
// aligned in the diffuse and evening atlases, including lights behind blinds.
export type Glazing = 'sash' | 'pair' | 'green' | 'gothic' | 'studio' | 'curtain' | 'dining' | 'door'
const kinds: Glazing[] = ['sash', 'pair', 'green', 'gothic', 'studio', 'curtain', 'dining', 'door']
export const glassIndex = (type: Glazing) => kinds.indexOf(type)

function paint(w:number,h:number,draw:(ctx:CanvasRenderingContext2D)=>void) {
  const canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  draw(canvas.getContext('2d')!)
  const texture=new CanvasTexture(canvas)
  texture.colorSpace=SRGBColorSpace
  texture.anisotropy=4
  return texture
}

function panes(night:boolean) {
  return paint(1024,1024,c=>{
    kinds.forEach((type,j)=>{
      for(let i=0;i<8;i++){
        c.save()
        c.translate(128*i,128*j)
        const rect=(x:number,y:number,w:number,h:number,color:string)=>{
          c.fillStyle=color
          c.fillRect(x,y,w,h)
        }
        const curtain=type==='curtain'||type==='dining', door=type==='door'
        const sash=type==='sash'||type==='pair'||type==='green'
        const frame=night?'#0e0905':type==='green'?'#37483b':curtain?'#666b6e':door?'#403e3d':'#e5e1da'
        const bright=(i+j*3)%7<3 || door || type==='dining'
        const grad=c.createLinearGradient(0,0,0,128)
        for(const [y,color] of (night
          ? [[0,'#814a28'],[.19,'#ffe5af'],[.46,'#ffdc8a'],[1,'#ad6636']]
          : [[0,curtain?'#a4b8cc':'#8d9fb2'],[.46,curtain?'#65869c':'#637589'],[1,curtain?'#2c4957':'#293643']]) as [number,string][]){
          grad.addColorStop(y,color)
        }
        c.fillStyle=grad
        c.fillRect(0,0,128,128)
        rect(21,0,16,128,'#18242818')
        rect(77,0,21,128,'#1913041a')
        rect(112,0,6,128,'#13090722')
        if(curtain||door){
          rect(0,18,18,110,'#071a2322')
          rect(2,80,40,48,'#15121424')
          rect(78,72,30,56,'#1512142e')
          if(night)rect(17,13,60,3,'#fff8e4')
        }else{
          const v=[6,16,42,98,55,79,24,8][i]
          rect(0,0,128,v,night?'#a77342':'#bec0b9')
          for(let n=6;n<v;n+=3)rect(0,n,128,1,'#08070726')
        }
        rect(0,0,128,10,'#21180e55')
        rect(0,0,11,128,'#221a1349')
        const border=curtain?3:6
        rect(2,2,124,border,frame)
        rect(2,126-border,124,border,frame)
        for(const x of [2,126-border])rect(x,2,border,124,frame)
        if(sash||type==='gothic')rect(4,61,120,5,frame)
        if(type==='gothic'){
          for(const x of [44,84])rect(x-1,3,2,122,frame)
          for(const y of [23,43,84,104])rect(4,y,120,2,frame)
        }
        if(type==='pair'||type==='green'||type==='dining'||door)rect(60,2,8,124,frame)
        if(type==='studio'){
          for(const x of [22,106])rect(x-2,3,4,122,frame)
          for(const y of [37,82])for(const x of [5,107])rect(x,y,16,3,frame)
          rect(22,82,84,4,frame)
        }
        if(type==='dining'||door)rect(4,25,120,4,frame)
        if(door){
          for(const x of [51,74])rect(x,66,3,27,night?'#110a08':'#dfcead')
          rect(0,118,128,9,frame)
        }
        rect(0,0,128,3,'#100b0a99')
        for(const x of [0,125])rect(x,0,3,128,'#1a1d2299')
        rect(1,125,126,3,night?'#000':curtain?'#616566':'#b9b2a7')
        if(night&&!bright)rect(0,0,128,128,'#000')
        c.restore()
      }
    })
  })
}

const signage=['BAKER HALL EAST','BAKER HALL WEST','12th Avenue Bread Company','Traditions at Kennedy',
  'John Deaver Drinko Hall','YOUNKIN SUCCESS CENTER','Marketplace on Neil','Marketplace C-Store',
  'The Campus Grind','221','191','196','1698','129','93','80','120','1640','1712','251','113',
  '175','184','11th Avenue Garage','EXIT','ENTRANCE','JESSE OWENS SOUTH','MORRISON TOWER']
const names=Object.values(addresses)
const signIndex=Object.keys(addresses)
export function textIndex(name:string) {
  if(name.startsWith('a'))return signIndex.indexOf(name)
  const index=signage.indexOf(name)
  return index<0?-1:names.length+index
}
function textSheet() {
  return paint(2048,2048,c=>{
    names.forEach(([name,street],i)=>{
      const u=i%4*512,v=Math.floor(i/4)*144
      c.fillStyle='#343334'
      c.fillRect(u,v,512,144)
      c.fillStyle='#ad101b'
      c.fillRect(u,v,512,27)
      c.fillStyle='#fff'
      c.font='bold 16px Georgia,serif'
      c.fillText('THE OHIO STATE UNIVERSITY',u+16,v+19,480)
      c.font='22px Arial,sans-serif'
      c.fillText(street,u+17,v+64)
      c.font='bold 41px Arial,sans-serif'
      c.fillText(name,u+16,v+118,478)
    })
    c.textAlign='center'
    c.textBaseline='middle'
    signage.forEach((text,j)=>{
      const i=j+names.length,u=i%4*512,v=Math.floor(i/4)*144
      c.fillStyle='#fff'
      c.font=/^\d+$/.test(text)?'bold 135px Arial,sans-serif':'bold 91px Arial,sans-serif'
      c.fillText(text,u+256,v+78,492)
    })
  })
}

// Shallow bevels and mortar in real units. houseY stays local after the
// foundations move to grade, so joints remain level through sloping sites.
function texture(kind:'brick'|'slate'|'ashlar'|'hedge') {
  const m=new MeshLambertMaterial({side:DoubleSide,vertexColors:true})
  m.userData.pattern=true
  m.userData.garden=kind==='hedge'
  m.customProgramCacheKey=()=> 'south-campus-'+kind
  m.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float houseY; varying vec3 course;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\ncourse=vec3(position.x,houseY,position.z);')
    const pattern=kind==='hedge'?`
      vec2 tile=vec2(dot(course.xz,u),dot(course,cross(n,vec3(u.x,0.,u.y))))*vec2(8.8,12.6);
      tile.x+=.5*mod(floor(tile.y),2.);
      float value=(noiseAt(floor(tile))-.4)*1.29+(noiseAt(floor(tile*.32))-.48)*.55;
      outgoingLight*=mix(1.06,1.76,smoothstep(.06,.74,course.y));
      outgoingLight*=1.+.42*(noiseAt(floor(tile*.37))-.51)*(1.-smoothstep(.3,2.3,length(fwidth(tile))));
    `:kind==='brick'?`
      vec2 tile=vec2(dot(course.xz,u),course.y)*vec2(4.54,12.5);
      tile.x+=.5*mod(floor(tile.y),2.);
      vec2 edge=smoothstep(vec2(.422,.359),vec2(.49),abs(fract(tile)-.5));
      float value=(noiseAt(floor(tile))-.5)*.52+(noiseAt(floor(tile*vec2(13.,5.)))-.5)*.26
        + max(edge.x,edge.y)*.53;
    `:kind==='slate'?`
      vec2 tile=vec2(dot(course.xz,u),dot(course,cross(n,vec3(u.x,0.,u.y))))*vec2(3.2,5.2);
      tile.x+=.5*mod(floor(tile.y),2.);
      vec2 p=fract(tile);
      float value=(noiseAt(floor(tile))-.5)*.33+.06*p.y-.33*step(.96,p.x)-.34*(1.-smoothstep(.0,.12,p.y));
    `:`
      vec2 tile=vec2(dot(course.xz,u),course.y)*vec2(.89,1.82);
      tile.x+=.5*mod(floor(tile.y),2.);
      vec2 edge=smoothstep(vec2(.478,.465),vec2(.5),abs(fract(tile)-.5));
      float value=(noiseAt(floor(tile))-.5)*.13+(noiseAt(floor(tile*vec2(56.,28.)))-.5)*.09
        - max(edge.x,edge.y)*.39;
    `
    shader.fragmentShader=`
      varying vec3 course;
      float noiseAt(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00584))));}
      `+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 n=(vec4(normal,0.)*viewMatrix).xyz;
        vec2 u=dot(n.xz,n.xz)>.001?normalize(vec2(n.z,-n.x)):vec2(1.,0.);
        ${pattern}
        outgoingLight*=(1.+value*(1.-smoothstep(.16,1.,length(fwidth(tile)))))*mix(.58,1.,smoothstep(0.,1.65,course.y));
        #include <opaque_fragment>`)
  }
  return m
}

export function finishes() {
  const glass=new MeshLambertMaterial({map:panes(false),emissiveMap:panes(true),
    emissive:0xfff4e5,emissiveIntensity:.89,side:DoubleSide,vertexColors:true})
  const lamp=new MeshLambertMaterial({color:0xfce8b4,emissive:0xffdc89,emissiveIntensity:2.25,side:DoubleSide})
  glass.userData.night=lamp.userData.night=true
  return {
    brick:texture('brick'),slate:texture('slate'),stone:texture('ashlar'),hedge:texture('hedge'),glass,lamp,
    trim:new MeshLambertMaterial({side:DoubleSide,vertexColors:true}),
    text:new MeshLambertMaterial({map:textSheet(),side:DoubleSide,vertexColors:true,alphaTest:.39})
  }
}
