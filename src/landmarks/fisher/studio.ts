import * as T from 'three'
import type { Building } from '../../data'
import { SiteBatch } from '../greek/foundation'
import { bay, type Bay, type Point } from '../stadium/geometry'

export type XY = [number, number]
export type Front = { f: Bay; width: number }
export const brick = 0xa86247, stone = 0xd3c4af, iron = 0x30363c
export const copper = 0x55737f, base = 0x837367, soffit = 0x443c39

// Each wall follows its OSM edge. The footprint goes clockwise in the
// east/south plane. Looking at it from outside, the first vertex is on the right.
export function segment(a: XY, b: XY): Front {
  const dx=b[0]-a[0], dz=b[1]-a[1]
  return { f: bay(a[0]+dx/2,a[1]+dz/2,Math.atan2(dz,-dx)), width: Math.hypot(dx,dz) }
}

export function outline(b:Building) {
  return Array.from({length:b.holes[0]??b.p.length/2},(_,i):XY=>[b.p[2*i],b.p[2*i+1]])
}

export function faces(p: XY[]) {
  return p.map((a,i)=>segment(a,p[(i+1)%p.length]))
}

export function local(f:Bay, x:number, z:number, yaw=0): Bay {
  const a=Math.cos(yaw), b=Math.sin(yaw)
  return (u,y,v=0)=>f(x+u*a+v*b,y,z+v*a-u*b)
}

export function xy([x,,z]: Point): XY {return [x,z]}

const finishes = {
  brick: `
    vec2 p=vec2(u*4.68,q.y*12.4);
    float fade=1.-smoothstep(.17,.93,length(fwidth(p)));
    p.x+=.5*mod(floor(p.y),2.);
    vec2 edge=smoothstep(vec2(.432,.4),vec2(.49,.50),abs(fract(p)-.5));
    float mortar=max(edge.x,edge.y);
    float weather=hash2(floor(p));
    float grit=hash2(floor(p*vec2(22.,8.)));
    outgoingLight*=1.+fade*((weather-.5)*.46+(grit-.5)*.20+mortar*.52);
    outgoingLight*=mix(.59,1.,smoothstep(-.35,1.48,q.y));`,
  marble: `
    bool slab=abs(n.x)>.955 && q.x>-361.;
    vec2 p=vec2(u,q.y)*(slab?vec2(.58,.79):vec2(.79,2.46));
    float fade=1.-smoothstep(.23,.8,length(fwidth(p)));
    float vein=sin(31.*p.x+11.*p.y+sin(9.*p.x-7.*p.y)*2.);
    if(!slab) p.x+=.5*mod(floor(p.y),2.);
    float block=hash2(floor(p));
    vec2 edge=smoothstep(vec2(.485,.454),vec2(.50),abs(fract(p)-.5));
    float shade=(block-.50)*.125+vein*.025+(fract(p.y)-.5)*.048;
    outgoingLight*=1.+fade*(shade-.25*edge.x-.46*edge.y);
    outgoingLight*=mix(.69,1.,smoothstep(.22,1.59,q.y));`,
  metal: `
    float p=u*2.36;
    float fade=1.-smoothstep(.11,.65,fwidth(p));
    float rib=smoothstep(.44,.5,abs(fract(p)-.5));
    outgoingLight*=1.+fade*((hash2(vec2(floor(p),.3))-.52)*.094-rib*.38);`,
  sedum: `
    vec2 p=q.xz;
    float patchiness=.54*softHash(p*.26)+.31*softHash(p*.71)+.15*softHash(p*2.06);
    float stem=hash2(floor(p*9.));
    float shade=.79+.42*patchiness+.26*(stem-.5);
    outgoingLight*=mix(vec3(.72,1.,.56),vec3(1.25,.99,.88),smoothstep(.38,.72,patchiness))*shade;`,
  paving: `
    vec2 p=vPanel*.616;
    float fade=1.-smoothstep(.052,.49,length(fwidth(p)));
    vec2 edge=smoothstep(vec2(.487),vec2(.499),abs(fract(p)-.5));
    float grit=hash2(floor(p*42.));
    outgoingLight*=.96+(hash2(floor(p))-.5)*.086
       +fade*((grit-.51)*.139-max(edge.x,edge.y)*.35);`,
  leaves: `
    vec3 p=q*vec3(21.,34.,21.);
    float fade=1.-smoothstep(.4,2.3,length(fwidth(p)));
    vec3 cell=floor(p),group=floor(p*.28);
    float fleck=hash2(cell.xy+cell.z*vec2(1.74,.65));
    float clump=hash2(group.xz+group.y*vec2(.31,1.54));
    outgoingLight*=mix(.37,1.07,smoothstep(.22,.67,q.y))*
      max(.11,.84+clump*.53+fade*(fleck-.5)*1.27);`,
  glass: `
    vec2 uv=fract(vPanel);
    float seed=floor(vPanel.x);
    vec3 r=reflect(normalize(vWorldEye),n);
    // Soft shifts in the reflected roofline follow the viewpoint. Shades,
    // transoms and office lights stay fixed within their own windows.
    float phase=atan(r.x,r.z)*9.4;
    float skyline=.06+.26*hash2(vec2(floor(phase),1.));
    float sky=smoothstep(skyline-.09,skyline+.04,r.y);
    float glow=step(.36,hash2(vec2(seed,.318)));
    float top=hash2(vec2(seed,.43));
    float shade=step(.19+.79*top,uv.y)*step(.47,hash2(vec2(seed,41.)));
    float opticalFade=1.-smoothstep(.048,.29,length(fwidth(vPanel)));
    float trees=softHash(r.xz*9.5+r.y*11.)*.54+softHash(r.xz*31.+r.y*44.)*.46;
    float leaves=smoothstep(.39,.66,trees)*(1.-smoothstep(.15,.38,r.y))*(1.-sky);
    float blind=.86+opticalFade*.14*step(.51,fract(uv.y*48.));
    float rim=smoothstep(.0,.055,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
    float frame=1.-max(smoothstep(.474,.495,abs(uv.x-.5)),smoothstep(.475,.498,abs(uv.y-.5)));
    vec3 tint=outgoingLight-totalEmissiveRadiance;
    float night=min(1.,totalEmissiveRadiance.r);
    vec3 day=tint*(.43+.29*top+sky*.67+shade*blind*.68);
    day+=vec3(.098,.152,.194)*sky*(1.-night)*(.67+.25*r.y);
    day=mix(day,vec3(.051,.072,.046)*(1.-night),leaves*.72);
    day=mix(day,tint*vec3(1.21,1.05,.94)*blind+sky*.03,shade*.81);
    float reflection=step(.46,fract(phase*3.2))*(1.-sky)*(.63-.43*leaves);
    day*=mix(.58,1.,rim)*(1.-.32*reflection*opticalFade);
    float lamp=step(.93,uv.y)*step(.31,uv.x)*step(uv.x,.73)*glow;
    day+=vec3(.27,.18,.07)*lamp*(1.-shade);
    vec3 evening=totalEmissiveRadiance*(.025+glow*(.47+.39*top)*(.78+.22*uv.y))*(1.-.55*shade);
    outgoingLight=frame*(day+evening)+(.012+.012*sky)*(1.-frame);`
}

function material(key:keyof typeof finishes) {
  const glass=key==='glass'
  const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,
    emissive:glass?0xffca8c:0x000000,emissiveIntensity:glass?1:0})
  // Drape over the terrain but skip the static shadow caster pass. Its
  // coarse depth mesh would otherwise shade its own displaced fragments.
  if(key==='paving') {
    m.transparent=true
    m.blending=T.NoBlending
    m.forceSinglePass=true
  }
  m.userData.pattern=true
  m.userData.night=glass
  m.customProgramCacheKey=()=> 'fisher-'+key
  m.onBeforeCompile=s=>{
    const shared='varying vec3 q, vWorldEye; varying vec2 vPanel;\n'
    s.vertexShader=shared+'attribute float houseY;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      q=vec3(position.x,houseY,position.z);
      vPanel=uv;
      vWorldEye=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;`)
    s.fragmentShader=shared+`
      float hash2(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00584))));}
      float softHash(vec2 p) {
        vec2 q=floor(p),v=fract(p);
        v=v*v*(3.-2.*v);
        return mix(mix(hash2(q),hash2(q+vec2(1.,0.)),v.x),
                   mix(hash2(q+vec2(0.,1.)),hash2(q+vec2(1.,1.)),v.x),v.y);
      }
    `+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 n=(vec4(normal,0.)*viewMatrix).xyz;
      float u=dot(q.xz,length(n.xz)>.01?normalize(vec2(n.z,-n.x)):vec2(1.,0.));
      ${finishes[key]}
      #include <opaque_fragment>`)
  }
  return m
}

function lettering() {
  const canvas=document.createElement('canvas')
  canvas.width=2048
  canvas.height=1024
  const ctx=canvas.getContext('2d')!
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  const layer=new SiteBatch(new T.MeshLambertMaterial({map,alphaTest:.3,side:T.DoubleSide,vertexColors:true}))
  const slots=new Map<string,number>()
  function write(f:Bay, text:string, x:number,y:number,z:number,width:number,height:number,
                 color=0xfff6d9, family='Georgia, serif') {
    const key=family+text
    const slot=slots.get(key)??slots.size
    slots.set(key,slot)
    const col=slot%2, row=Math.floor(slot/2)
    const u=1024*col,v=64*row
    ctx.save()
    ctx.translate(u+512,v+32)
    ctx.fillStyle='white'
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    ctx.font='bold 58px '+family
    const w=Math.min(1000,Math.ceil(ctx.measureText(text).width+14))
    ctx.fillText(text,0,2,986)
    ctx.restore()
    const left=x-width/2, right=x+width/2, low=y-height/2,high=y+height/2
    layer.quad(f(left,low,z),f(right,low,z),f(right,high,z),f(left,high,z),color,
      [(u+512-w/2)/2048,1-(v+63)/1024,(u+512+w/2)/2048,1-(v+1)/1024])
  }
  return {layer,write}
}

export class Studio {
  readonly wall=new SiteBatch(material('brick'))
  readonly marble=new SiteBatch(material('marble'))
  readonly roof=new SiteBatch(material('metal'))
  readonly glass=new SiteBatch(material('glass'))
  readonly core=new SiteBatch(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  readonly paving=new SiteBatch(material('paving'))
  readonly clear=new SiteBatch(new T.MeshLambertMaterial({color:0xc0e2ed,transparent:true,opacity:.25,depthWrite:false,side:T.DoubleSide}))
  readonly leaves=new SiteBatch(material('leaves'))
  readonly sedum=new SiteBatch(material('sedum'))
  readonly fine=new SiteBatch(this.core.material)
  readonly signs=lettering()
  readonly lamps=new SiteBatch(new T.MeshLambertMaterial({color:0xffedd3,emissive:0xffc170,emissiveIntensity:2.3}))
  private readonly finishes=[this.wall,this.marble,this.roof,this.glass,this.core,this.sedum,this.fine,this.signs.layer,this.lamps,this.paving,this.leaves,this.clear]
  private seed=0

  start(base:number) {
    for(const layer of this.finishes)layer.start({base})
  }

  addTo(parent:T.Group) {
    this.lamps.material.userData.night=true
    this.clear.material.forceSinglePass=true
    const detail=new T.Group()
    const lod=new T.LOD()
    lod.position.set(-352,0,-2140)
    detail.position.set(352,0,2140)
    lod.addLevel(detail,0)
    lod.addLevel(new T.Group(),460,.09)
    parent.add(lod)
    const names=['Brick','Marble','Standing seam','Windows','Structure','Sedum roof','Metalwork','Inscriptions','Lanterns','Plaza paving','Planting','Shelter glass']
    this.finishes.forEach((layer,i)=>layer.addTo(i<6?parent:detail,'Fisher · '+names[i]))
  }

  // Facade panels share one glass shader and one draw call across all buildings.
  pane(f: Bay,x:number,y:number,z:number,w:number,h:number,color=0x62778a) {
    this.seed=(this.seed+17)%511
    this.glass.quad(f(x-w/2,y-h/2,z),f(x+w/2,y-h/2,z),f(x+w/2,y+h/2,z),f(x-w/2,y+h/2,z),
      color,[this.seed+.001,.001,this.seed+.999,.999])
  }

  curtain(f: Bay,x:number,y:number,z:number,w:number,h:number,cols:number,rows:number,color=0x657887) {
    const dx=w/cols,dy=h/rows
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      this.pane(f,x+(i-(cols-1)/2)*dx,y+(j-(rows-1)/2)*dy,z,dx,dy,color)
    }
    for(let i=0;i<=cols;i++)this.fine.box(f,x-w/2+dx*i,y,z+.036,.076,h,.085,iron)
    for(let j=0;j<=rows;j++)this.fine.panel(f,x,y-h/2+j*dy,z+.063,w,.076,iron)
  }
}
