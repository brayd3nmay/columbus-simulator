import * as T from 'three'

export type P = [number, number, number]
export type XZ = [number, number]
export type UV = [number, number, number, number]
type Graphics = CanvasRenderingContext2D
const white = 0xffffff

// Reproducible surface grain. All three venues share the same small tile maps.
export function dice(seed = 21) {
  return () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296)
}

export function canvas(w: number, h: number, paint: (ctx: Graphics) => void) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  paint(c.getContext('2d')!)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  return map
}

export function grain(c: Graphics, amount: number) {
  const r = dice()
  const px = c.getImageData(0, 0, c.canvas.width, c.canvas.height)
  for (let i = 0; i < px.data.length; i += 4) {
    const v = (r() - .5) * amount
    for (let ch = 0; ch < 3; ch++) px.data[i + ch] += v
  }
  c.putImageData(px, 0, 0)
}

export function surface(map: T.Texture | null = null, glow = 0, hue = white) {
  const mat = new T.MeshLambertMaterial({
    vertexColors: true, map, side: T.DoubleSide, emissiveMap: glow ? map : null,
    emissive: glow ? hue : 0, emissiveIntensity: glow
  })
  mat.userData.night = !!glow
  return mat
}

export function finishes() {
  const rand = dice(130)
  const metal = canvas(512, 512, c => {
    c.fillStyle = '#f1f4f4'
    c.fillRect(0, 0, 512, 512)
    for (let x = 0; x < 512; x += 32) {
      c.fillStyle = 'rgba(34,41,55,' + rand() * .08 + ')'
      c.fillRect(x, 0, 32, 512)
      c.fillStyle = '#a3a9b1'
      c.fillRect(x, 0, 2, 512)
      c.fillStyle = '#ffffff'
      c.fillRect(x+2, 0, 2, 512)
    }
    c.fillStyle = '#a7aeb6'
    c.fillRect(0, 0, 512, 2)
    grain(c, 12)
  })
  const brick = canvas(256, 256, c => {
    c.fillStyle = '#c7937b'
    c.fillRect(0,0,256,256)
    for (let y = 0; y < 256; y += 8) {
      for (let x = y % 16 ? -8 : 0; x < 256; x += 16) {
        const v = Math.floor(rand() * 40)
        c.fillStyle = 'rgb(' + (146+v) + ',' + (66+v) + ',' + (48+v) + ')'
        c.fillRect(x, y, 15, 7)
      }
    }
    grain(c, 14)
  })
  const glazing = canvas(256, 256, c => {
    for (let i=0; i<8; ++i) for (let j=0; j<4; ++j) {
      const x = 32*i, y = j*64
      const g = c.createLinearGradient(x+4,y,x,y+64)
      g.addColorStop(0, '#90baca')
      g.addColorStop(.75, '#37637d')
      g.addColorStop(1, '#274460')
      c.fillStyle = g
      c.fillRect(x,y,32,64)
      c.fillStyle = 'rgba(3,12,29,' + (rand()*.4) + ')'
      c.fillRect(x,y,32,64)
      c.fillStyle = '#1b3445'
      c.fillRect(x,y,2,64)
      c.fillRect(x,y,32,3)
      c.fillStyle = '#b9d3de'
      c.fillRect(x+2,y+3,1,61)
    }
  })
  // Seat risers, backs and aisle treads remain legible as the camera pulls out.
  const seating = canvas(512, 512, c => {
    c.fillStyle = '#393c44'
    c.fillRect(0,0,512,512)
    for(let y=0;y<512;y+=32) {
      c.fillStyle = '#bcbdc1'
      c.fillRect(0,y+24,512,8)
      for(let x=0;x<480;x+=20) {
        const v = Math.round(rand()*67+170)
        c.fillStyle = 'rgb('+v+','+v+','+v+')'
        c.fillRect(x+1,y+3,18,15)
        c.fillStyle = '#fff'
        c.fillRect(x+1,y+3,18,4)
      }
      c.fillStyle = '#999da9'
      c.fillRect(480,y,32,24)
      c.fillStyle = '#d5d9d7'
      c.fillRect(480,y+12,32,4)
    }
  })
  const wash = canvas(128,128,c=>{
    const grad = c.createRadialGradient(64,64,0,64,64,64)
    grad.addColorStop(0,'#fff')
    grad.addColorStop(.45,'#ffffff72')
    grad.addColorStop(1,'#ffffff00')
    c.fillStyle=grad
    c.fillRect(0,0,128,128)
  })
  const pool = new T.MeshBasicMaterial({vertexColors:true,map:wash,opacity:.44,
    blending:T.AdditiveBlending,transparent:true,depthWrite:false,side:T.DoubleSide})
  pool.forceSinglePass=true
  const roof = canvas(512,512,c=>{
    c.fillStyle='#eeebe3'
    c.fillRect(0,0,512,512)
    for (let i=0;i<512;i+=64) {
      c.fillStyle='#c8c6c2'
      c.fillRect(i,0,1.6,512)
      c.fillRect(0,i,512,1.6)
    }
    grain(c,26)
  })
  return {
    roof: surface(roof), pool,
    solid: surface(), metal: surface(metal), brick: surface(brick),
    glass: surface(glazing,.75,0xffe4b0), seating: surface(seating),
    lights: surface(null, 2.8, 0xfff2df), gold: surface(null, 1.3, 0xffb735),
    blue: surface(null, 1.4, 0x539fff),
  }
}

interface Layer {
  positions: number[]
  indices: number[]
  colors: number[]
  uv: number[]
}

// Geometry is authored in each building's local frame. Bake primitives directly
// into one static vertex buffer per finish, with independent venue culling.
export class Model {
  private layers = new Map<T.Material, Layer>()
  private color = new T.Color()
  readonly m: ReturnType<typeof finishes>
  constructor(materials: ReturnType<typeof finishes>) { this.m=materials }

  private layer(material:T.Material) {
    let layer = this.layers.get(material)
    if (!layer) {
      layer = {positions:[],indices:[],colors:[],uv:[]}
      this.layers.set(material, layer)
    }
    return layer
  }

  roofFace(a:P,b:P,c:P,tint:number) {
    const {positions,indices,colors,uv}=this.layer(this.m.roof)
    const start=positions.length/3
    indices.push(start,start+1,start+2)
    const col=this.color.setHex(tint)
    for(const p of [a,b,c]) {
      positions.push(...p)
      colors.push(col.r,col.g,col.b)
      uv.push(p[0]/24,p[2]/24)
    }
  }

  quad(a:P,b:P,c:P,d:P, tint = white, material:T.Material = this.m.solid, uv:UV = [0,1,1,0]) {
    const layer = this.layer(material)
    const start = layer.positions.length/3
    layer.indices.push(start,start+1,start+2,start,start+2,start+3)
    layer.positions.push(...a,...b,...c,...d)
    const {r,g,b:blue} = this.color.setHex(tint)
    for(let i=0;i<4;i++) layer.colors.push(r,g,blue)
    const [u,v,s,t] = uv
    layer.uv.push(u,v,s,v,s,t,u,t)
  }

  wall(a:XZ,b:XZ,bot:number,top:number,tint = white,mat = this.m.solid,uv?:UV) {
    const [x,z]=a,[X,Z]=b
    const scale = mat === this.m.brick ? 5 : 12
    this.quad([x,top,z],[X,top,Z],[X,bot,Z],[x,bot,z],tint,mat,
      uv || [0, (top-bot)/scale, Math.hypot(X-x,Z-z)/scale, 0])
  }

  box(x:number,y:number,z:number,w:number,h:number,d:number,tint:number,mat = this.m.solid, angle=0) {
    const co=Math.cos(angle),si=Math.sin(angle)
    const at = (u:number,v:number):XZ => [x+co*u+si*v,z+co*v-si*u]
    const edges = [at(-w/2,-d/2),at(w/2,-d/2),at(w/2,d/2),at(-w/2,d/2)]
    for(let i=0;i<4;i++) this.wall(edges[i],edges[(i+1)%4],y-h/2,y+h/2,tint,mat)
    for(const j of [1,-1]) {
      const Y = y+j*h/2
      const p = edges.map(([X,Z]):P=>[X,Y,Z])
      this.quad(p[0],p[1],p[2],p[3],tint,
        mat===this.m.metal?mat:this.m.solid,[0,d/12,w/12,0])
    }
  }

  beam(a:P,b:P,width:number,tint:number,mat = this.m.solid) {
    const v = new T.Vector3(b[0]-a[0], b[1]-a[1], b[2]-a[2]).normalize()
    const u = new T.Vector3(0,1,0)
    if(Math.abs(v.y)>.96) u.set(1,0,0)
    u.cross(v).normalize().multiplyScalar(width/2)
    const w = new T.Vector3().crossVectors(u,v)
    const ring = [u.clone().add(w), w.clone().sub(u), u.clone().add(w).negate(),u.clone().sub(w)]
    const end = (p:P,i:number):P=>[p[0]+ring[i].x,p[1]+ring[i].y,p[2]+ring[i].z]
    for(let i=0;i<4;i++) {
      const j=(i+1)%4
      this.quad(end(a,i),end(a,j),end(b,j),end(b,i),tint,mat)
    }
  }

  wash(x:number,y:number,z:number,w:number,d:number,color:number) {
    this.quad([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],color,this.m.pool)
  }

  finish(name:string,x=0,z=0,yaw=0) {
    const group = new T.Group()
    group.name=name
    group.position.set(x,0,z)
    group.rotation.y=yaw
    for(const [material,layer] of this.layers) {
      const geom=new T.BufferGeometry()
      geom.setAttribute('position',new T.Float32BufferAttribute(layer.positions,3))
      geom.setAttribute('color',new T.Float32BufferAttribute(layer.colors,3))
      geom.setAttribute('uv',new T.Float32BufferAttribute(layer.uv,2))
      geom.setIndex(layer.indices)
      geom.computeVertexNormals()
      const mesh=new T.Mesh(geom,material)
      if(material===this.m.pool)mesh.userData.night=true
      group.add(mesh)
    }
    return group
  }
}

// Shared billboard sheet. A single draw per venue covers wall signs, video
// boards, entrance banners and lettering on the stadium canopy.
const copy = [
  ['NATIONWIDE  ARENA','#f4f9ff','#103865'],
  ['COLUMBUS   ★   BLUE JACKETS','#ffffff','#152540'],
  ['★','#ffffff','#b61c35'],
  ['ScottsMiracle-Gro','#ffffff','#292f34'],
  ['F I E L D','#ffffff','#292f34'],
  ['C O L U M B U S   C R E W','#111419','#ffcb08'],
  ['CREW','#ffcf13','#121319'],
  ['HUNTINGTON  PARK','#ffffff','#0b5a44'],
  ['COLUMBUS   CLIPPERS','#ffffff','#152b42'],
  ['HOME   4     –     AWAY   2','#e2faff','#214768'],
  ['325','#ffdf8f','#19394b'],
  ['405','#ffdf8f','#19394b'],
  ['355','#ffdf8f','#19394b'],
  ['CREW  2  :  0   •   76:12','#ffd540','#101215'],
  ['1996','#18181b','#ffcf14'],
  ['ICE HAUS','#ffffff','#28436c'],
]

export const boards = () => surface(canvas(1024,1024,c=>{
  c.textAlign='center'
  c.textBaseline='middle'
  copy.forEach(([text,ink,bg],i)=>{
    const x=(i%2)*512,y=Math.floor(i/2)*128
    c.fillStyle=bg
    c.fillRect(x,y,512,128)
    c.fillStyle=ink
    c.font='900 98px Arial, sans-serif'
    if(i===2) {
      c.save()
      c.translate(x+256,y+70)
      c.scale(4.2,1)
      c.fillText(text,0,0)
      c.restore()
    } else if(i===9) {
      c.textAlign='left'
      c.font='bold 29px monospace'
      c.fillStyle='#acf4ff'
      c.fillText('           1 2 3 4 5 6 7 8 9',x+18,y+24,470)
      c.fillStyle='#f6df7a'
      c.fillText('VISITORS   0 1 0 0 0 1 0 - -',x+18,y+64,470)
      c.fillStyle='#fff'
      c.fillText('CLIPPERS   0 1 0 2 1 0 - - -',x+18,y+104,470)
      c.textAlign='center'
    } else c.fillText(text,x+256,y+70,477)
  })
}),1)

export function sign(i:number):UV {
  const u=(i%2)*.5,v=1-Math.floor(i/2)*.125
  return [u+.004,v-.005,u+.496,v-.12]
}
