import * as T from 'three'
import { falloff } from './light'
import type { Batch, Bay } from '../stadium/geometry'
import { SiteBatch, type Foundation } from './foundation'
import { elevation } from '../../elevation'
import type { Building } from '../../data'
import { chapters, type Chapter } from './chapters'

function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d')!)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

// Keep patterns in the original coordinates of the batched meshes. Terrain
// displacement can then move a house without sliding its courses of masonry.
const finishPattern = {
  brick: `
      vec2 st = vec2(dot(house.xz,across)*4.45, house.y*11.9);
      float fade = 1.-smoothstep(.2,1.05,length(fwidth(st)));
      st.x += .5*mod(floor(st.y),2.);
      vec2 seam = smoothstep(vec2(.435,.397),vec2(.49,.5),abs(fract(st)-.5));
      float shade = grainAt(floor(st));
      float tooth = grainAt(floor(st*vec2(19.,7.)));
      outgoingLight *= 1.+fade*((shade-.50)*.41 + (tooth-.5)*.14 + max(seam.x,seam.y)*.54);
      outgoingLight *= mix(.51,1.,smoothstep(0.,1.64,house.y));`,
  hedge: `
      // Leaves and small branch clusters are locked to the plant, not the eye.
      vec3 p=house*vec3(17.,25.,17.);
      float fade=1.-smoothstep(.58,2.4,length(fwidth(p)));
      vec3 a=floor(p),b=floor(p*.37),c=floor(p*.12);
      float fleck=grainAt(a.xy+vec2(a.z*1.38,a.z*.73));
      float clump=grainAt(b.xy+vec2(b.z*1.56,b.z*.943));
      float crown=grainAt(c.xy+vec2(c.z*.718,c.z*1.28));
      float light=.59+.71*clump+.47*crown;
      light+=fade*(fleck-.45)*1.27;
      light*=mix(.51,1.04,smoothstep(.02,.55,house.y));
      outgoingLight *= max(vec3(.12),light*vec3(1.+.21*(fleck-.4),1.04,.94));`,
  rock: `
      vec2 st = vec2(dot(house.xz,across)*1.55,house.y*3.5);
      float fade=1.-smoothstep(.22,1.,length(fwidth(st)));
      st += .038*sin(st.yx*14.)+.025*sin(st.yx*26.);
      float row = floor(st.y);
      st.x = st.x*(.76+grainAt(vec2(row,38.))*.67)+grainAt(vec2(row,79.))*1.37;
      float shade = grainAt(floor(st));
      float grit = grainAt(floor(st*vec2(37.,19.)));
      vec2 edge = abs(fract(st)-.5);
      float bevel = smoothstep(.394,.488,max(edge.x,edge.y));
      float seam = smoothstep(.443,.496,max(edge.x,edge.y));
      outgoingLight *= 1.+fade*((shade-.52)*.51 + (grit-.5)*.29 - bevel*.39 + seam*.21);
      outgoingLight *= mix(.42,1.,smoothstep(0.,1.36,house.y));`,
  slate: `
      vec3 u=vec3(across.x,0.,across.y);
      vec3 v=cross(n,u);
      vec2 st = vec2(dot(house,u)*3.25,dot(house,v)*6.9);
      float fade=1.-smoothstep(.2,1.25,length(fwidth(st)));
      st.x += .5*mod(floor(st.y),2.);
      float shade=grainAt(floor(st));
      vec2 uv = fract(st);
      float seam=1.-smoothstep(0.,.05,abs(uv.x-.5));
      float edge=1.-smoothstep(0.,.17,uv.y);
      outgoingLight *= 1.+fade*((shade-.42)*.34-seam*.33-edge*.31+uv.y*.083);`
}

function surface(kind:keyof typeof finishPattern) {
  const mat = new T.MeshLambertMaterial({vertexColors:true, side:T.DoubleSide})
  mat.userData.pattern=true
  mat.userData.garden=kind==='hedge'
  mat.customProgramCacheKey = ()=>'chapter-'+kind
  mat.onBeforeCompile = shader => {
    shader.vertexShader = 'attribute float houseY;varying vec3 house;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nhouse = vec3(position.x,houseY,position.z);')
    shader.fragmentShader = `
      varying vec3 house;
      float grainAt(vec2 p) { return fract(52.982*fract(dot(p,vec2(.06711,.00584)))); }
    ` + shader.fragmentShader.replace('#include <opaque_fragment>', `
      vec3 n=(vec4(normal,0.)*viewMatrix).xyz;
      vec2 across=dot(n.xz,n.xz)>.001 ? normalize(vec2(n.z,-n.x)) : vec2(1.,0.);
      ${finishPattern[kind]}
      #include <opaque_fragment>`)
  }
  return mat
}

// Draw sash windows in pairs. Each has a separate evening light mask, so muntins
// still cast a shadow, unoccupied rooms remain dark and the shades read from afar.
function windows(glow: boolean) {
  return paint(512,512,c => {
    for (let i=0;i<8;i++) {
      c.save()
      c.translate((i%4)*128,Math.floor(i/4)*256)
      const dark = i===0 || i===2 || i===5
      const level = [0,42,191,59,122,77,8,46][i]
      const fill = (x:number,y:number,w:number,h:number,color:string) => {
        c.fillStyle = color
        c.fillRect(x,y,w,h)
      }
      const gradient = c.createLinearGradient(0,0,0,256)
      if (glow) {
        gradient.addColorStop(0,dark?'#000':'#934224')
        gradient.addColorStop(.4,dark?'#000':'#ffdb92')
        gradient.addColorStop(1,dark?'#000':'#c17942')
      } else {
        gradient.addColorStop(0,'#7f9cbf')
        gradient.addColorStop(.35,'#506883')
        gradient.addColorStop(.7,'#253749')
        gradient.addColorStop(1,'#141c26')
      }
      c.fillStyle = gradient
      c.fillRect(0,0,128,256)
      fill(18,0,10,256,'#0a080817')
      fill(38,0,7,256,'#1b13141c')
      fill(98,0,14,256,'#20191a14')
      if (i%3===0) {
        fill(9,196,110,48,'#0805055a')
        fill(65,159,20,37,'#160d0855')
      }
      fill(0,0,128,level,glow?(dark?'#000':'#916037'):'#b2b5ae')
      for(let j=1;j<level;j+=5) fill(0,j,128,1,'#0000003a')
      const frame = glow?'#030100':'#ece3d6'
      fill(0,0,128,9,frame)
      fill(0,0,8,256,frame)
      fill(120,0,8,256,frame)
      fill(0,247,128,9,frame)
      fill(0,124,128,9,frame)
      for(const x of [44,82]) fill(x,0,3,256,frame)
      for(const y of [65,188]) fill(0,y,128,3,frame)
      c.restore()
    }
  })
}

// One transparent atlas for cut lettering in stone, lintels and fascia.
type Script='engraved'|'script'|'formal'
const glyphRows=Math.ceil((chapters.length*2+1)/4)
function inscriptions() {
  return paint(2048,glyphRows*56,c=>{
    c.fillStyle='#ffffff'
    c.textAlign='center'
    c.textBaseline='middle'
    chapters.forEach(({name},i)=>{
      for(let j=0;j<2;j++){
        const n=2*i+j, x=n%4*512+256,y=Math.floor(n/4)*56+29
        c.font=j?'italic 47px "Snell Roundhand", "Brush Script MT", cursive':'bold 50px Georgia, serif'
        c.fillText(j?name:name.toUpperCase(),x,y,493)
      }
    })
    const n=2*chapters.length, x=n%4*512+256,y=Math.floor(n/4)*56
    c.font='bold 35px Georgia, serif'
    c.fillText('FARMHOUSE',x,y+18,480)
    c.font='bold 20px Georgia, serif'
    c.fillText('INTERNATIONAL FRATERNITY',x,y+44,480)
  })
}

function lit(color: number, intensity: number, map?: T.Texture, emissiveMap = map) {
  const m = new T.MeshLambertMaterial({
    map:map??null, emissiveMap:emissiveMap??null, color:map?0xffffff:color,
    emissive:map?0xffffff:color, emissiveIntensity:intensity,
    side:T.DoubleSide,vertexColors:true
  })
  m.userData.night = true
  return m
}

export function materials() {
  return {
    contact:new T.MeshBasicMaterial({map:falloff(),vertexColors:true,transparent:true,opacity:.64,
      side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),
    hedge:surface('hedge'),wall:surface('brick'), rock:surface('rock'), slate:surface('slate'),
    masonry:new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),
    sash:lit(0xffffff,1.08,windows(false),windows(true)),
    scripts:new T.MeshLambertMaterial({map:inscriptions(),vertexColors:true,side:T.DoubleSide,alphaTest:.33}),
    glow:lit(0xffc671,2.3),
    gold:lit(0xfce8c2,.44)
  }
}

export function panel(batch:Batch,f:Bay,x:number,y:number,z:number,w:number,h:number,
                      index:number, columns:number, rowHeight:number, color=0xffffff) {
  const u=index%columns/columns
  const t=1-Math.floor(index/columns)*rowHeight
  batch.quad(f(x-w/2,y-h/2,z),f(x+w/2,y-h/2,z),f(x+w/2,y+h/2,z),f(x-w/2,y+h/2,z),
    color,[u+.002,t-rowHeight+.001,u+1/columns-.002,t-.001])
}

export class Street {
  readonly hedge:SiteBatch
  readonly shade:SiteBatch
  readonly rock:SiteBatch
  readonly slate:SiteBatch
  readonly wall:SiteBatch
  readonly shell:SiteBatch
  readonly sash:SiteBatch
  readonly stone:SiteBatch
  readonly glow:SiteBatch
  readonly gold:SiteBatch
  readonly scripts:SiteBatch
  constructor(finish:ReturnType<typeof materials>) {
    this.hedge=new SiteBatch(finish.hedge)
    this.shade=new SiteBatch(finish.contact)
    this.rock=new SiteBatch(finish.rock)
    this.slate=new SiteBatch(finish.slate)
    this.wall=new SiteBatch(finish.wall)
    this.shell=new SiteBatch(finish.masonry)
    this.sash=new SiteBatch(finish.sash)
    this.stone=new SiteBatch(finish.masonry)
    this.glow=new SiteBatch(finish.glow)
    this.gold=new SiteBatch(finish.gold)
    this.scripts=new SiteBatch(finish.scripts)
  }
  private site:Foundation={base:0}
  startHouse(base:number,building?:Building) {
    this.site={base,building}
    for(const batch of Object.values(this))if(batch instanceof SiteBatch)batch.start(this.site)
  }
  anchor(f:Bay,x:number,z:number,draw:()=>void) {
    const [u,,v]=f(x,0,z), site=this.site
    this.startHouse(elevation(u,v))
    draw()
    this.startHouse(site.base,site.building)
  }
  stairs(f:Bay,x:number,z:number,height:number,depth:number,draw:()=>void) {
    const [a,,b]=f(x,0,z),[c,,d]=f(x,0,z+depth)
    const grade=elevation(a,b)
    const base=Math.abs(this.site.base-grade)>.78?grade:this.site.base
    // Match the concrete at the toe. Bare ground sits below its paving.
    const bottom=Math.min(base+height*.7,elevation(c,d)+.05)
    this.stone.start({base,stair:{top:height,bottom}})
    draw()
    this.stone.start(this.site)
  }
  shadow(f:Bay,x:number,z:number,w:number,d:number,y=.057) {
    this.shade.quad(f(x-w/2,y,z-d/2),f(x-w/2,y,z+d/2),f(x+w/2,y,z+d/2),f(x+w/2,y,z-d/2),0x140e09)
  }
  inscription(f:Bay,h:Chapter,x:number,y:number,z:number,w:number,height:number,
              style:Script='engraved',color=0x312826) {
    const i=style==='formal'?2*chapters.length:2*chapters.findIndex(c=>c.letters===h.letters)+Number(style==='script')
    panel(this.scripts,f,x,y,z,w,height,i,4,1/glyphRows,color)
  }
  addTo(parent:T.Group) {
    this.rock.addTo(parent,'Stone courses')
    this.slate.addTo(parent,'Shingles')
    this.wall.addTo(parent,'Brickwork')
    this.shell.addTo(parent,'Chimneys and rooflines')
    this.sash.addTo(parent,'Sash windows')
    const lod = new T.LOD()
    const details = new T.Group()
    this.hedge.addTo(details,'Shrub foliage')
    this.shade.addTo(details,'Contact shadows')
    this.stone.addTo(details,'Porticoes and gardens')
    this.glow.addTo(details,'Porch lights')
    this.gold.addTo(details,'Raised letters')
    this.scripts.addTo(details,'Inscriptions')
    const center = new T.Box3().setFromObject(details).getCenter(new T.Vector3())
    lod.position.copy(center)
    details.position.copy(center).negate()
    lod.addLevel(details,0)
    lod.addLevel(new T.Group(),475,.10)
    parent.add(lod)
  }
}
