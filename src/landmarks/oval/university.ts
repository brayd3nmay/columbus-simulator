import {
  DataTexture, DoubleSide, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshLambertMaterial,
  PlaneGeometry, SRGBColorSpace,
} from 'three'
import { Masonry, brick, doorway, iron, lamp, ledge, slate } from './masonry'

const coping = 0xebe6d8
const clay = 0x94513c
const sill = 0xe3d1b2

function lancet(m: Masonry, x: number, y: number, pointed = false, height = 2.65, width = 1.09) {
  const r = width/2
  const pane = m.windowLight()
  m.panel(iron, x, y-.05, .055, width+.18, height+.05)
  m.panel(pane, x, y, .08, width, height)
  m.panel(coping, x, y, .12, .055, height+.39)
  for (let i = 1; i <= 3; i++) m.panel(coping, x,y+height*i/3,.14,width,.06)
  m.box(sill, x, y-.15, .09, width+.45, .15, .32)
  if (pointed) {
    m.face(pane, [x-r,y+height,.08], [x+r,y+height,.08], [x,y+height+.4,.08])
  } else {
    m.arc(pane, x,y+height,.08,r,.44)
    m.arc(sill, x,y+height,.13,r+.36,.81,.33)
  }
  for (const side of [-1,1]) {
    m.panel(coping,x+side*(r+.04),y,.125,.09,height)
    if (pointed) m.bar(sill,x,y+height+.54,x+side*(r+.83*.33),y+height+.06,.17,.33)
    m.box(sill,x+side*(r+.19),y+height-.47,.09,.33,.57,.22)
  }
  m.box(ledge,x,y+height+(pointed ? .4 : .46),.15,.22,.39,.18)
}

// Curved slate mansard is approximated by the steep lower pitch and flat deck.
function wing(m: Masonry, x: number, front: number, width: number, depth: number, height: number) {
  const z = front - depth/2
  m.box(brick,x,0,z,width,height,depth)
  m.box(0x897967,x,0,z,width+.12,.4,depth+.12)
  m.box(sill,x,5.53,z,width+.17,.12,depth+.17)
  m.box(ledge,x,height-.41,z,width+.46,.31,depth+.46)
  m.box(coping,x,height-.1,z,width+.94,.21,depth+.94)
  m.roof(slate,x,height+.11,z,width+.61,4.72,depth+.61,width-3.11,depth-3.11)
  m.box(0x484850,x,height+4.79,z,width-3,.13,depth-3)
  for (let dx = 3; dx < width-2; dx += 1.8)
    m.box(0x41434b,x+dx-width/2,height+4.92,z,.072,.036,depth-3)
  if (width > 12) {
    const ventZ = z - depth*.19
    m.box(0x575d64,x,height+4.95,ventZ,2.6,.54,1.62)
    m.box(0xa2a5a6,x,height+5.47,ventZ,2.8,.09,1.77)
    for (const s of [-1,1]) m.drum(0x3c4549,x+s*.66,height+5.55,ventZ,.48,.1,.48,12)
  }
  for (const d of [-1,1]) {
    m.box(coping,x,height+4.83,z+d*(depth-3)/2,width-2.88,.19,.16)
    m.box(coping,x+d*(width-3)/2,height+4.83,z,.16,.19,depth-2.88)
  }
}

function dormer(m: Masonry, x: number, h: number) {
  m.frame(x,0,0,() => {
    m.box(brick,0,h-.83,-1.11,3.71,2.88,2.75)
    m.roof(slate,0,h+2.05,-1.22,4.27,2.75,3.26,0,3.26)
    m.face(brick,[-2.02,h+2.05,.43],[2.02,h+2.05,.43],[0,h+4.74,.43])
    for (const side of [-1,1]) {
      m.bar(coping,0,h+4.95,2.19*side,h+2.04,.49,.25)
      m.frame(0,.45,0,()=>lancet(m,.81*side,h-.66,false,1.97,.86))
    }
    m.arc(sill,0,h+2.84,.49,.45,.45,.13,true)
  })
}

function bays(m: Masonry, x: number, z: number, yaw: number, count: number, w: number, eave: number, hasDormer = false) {
  m.frame(x,z,yaw,()=>{
    for (let i = 0; i < count; i++) {
      const mid = (i+.5-count*.5)*w/count
      lancet(m,mid,.82)
      lancet(m,mid,6.05)
      lancet(m,mid,10.57,true,2.22)
    }
    for (let i = 1; i < w; i++) m.box(coping,i-w/2,eave-.73,.16,.23,.42,.3)
    if (hasDormer) dormer(m,0,eave)
  })
}

function clock(m: Masonry) {
  const center = 26.42
  for (const s of [-1,1]) m.uplight(s*2.13,22.35,0,3.72,9.2)
  m.arc(sill,0,center,.076,1.56,1.56,0,true)
  m.arc(lamp,0,center,.088,1.25,1.25,0,true)
  m.arc(iron,0,center,.12,1.3,1.3,.09,true)
  m.arc(iron,0,center,.12,.87,.87,.04,true)
  for (let i = 0; i < 60; i++) {
    const a = i*Math.PI/30, x = Math.sin(a), y = Math.cos(a), major = i%5 === 0
    const start = major ? .94 : 1.15
    m.bar(iron,start*x,center+start*y,1.22*x,center+1.22*y,.14,major ? .105 : .025)
    if (i%15 === 0) {
      m.box(sill,1.57*x,center+1.57*y-.13,.09,.28,.26,.22)
    }
  }
  m.bar(iron,-.62,center+.45,.13,center-.09,.16,.138)
  m.bar(iron,-.11,center-.15,.68,center+.84,.17,.088)
  m.arc(iron,0,center,.18,.14,.14,0,true)
  for (let i = -4; i <= 4; i++) {
    m.box(clay,i*.65,29.01,.08,.24,.53,.31)
    m.box(clay,i*.65,20.53,.08,.24,.47,.31)
  }
}

function flag() {
  const w=494, h=260
  const colors = [0xc42a40ff,0xfffffaff,0x233665ff]
  const pixels = new DataView(new ArrayBuffer(w*h*4))
  for (let y=0; y<h; y++) {
    for (let x=0; x<w; x++) {
      const stripe = x < 198 && y < 140 ? 2 : Math.floor(y/20)%2
      pixels.setUint32(((h-y-1)*w+x)*4,colors[stripe])
    }
  }
  for (let row=1; row<=9; row++) {
    for (let col=row%2 ? 1 : 2; col<=11; col+=2) {
      const cx = Math.round(16.5*col), cy = row*14
      for (let y=-8; y<=8; y++) for (let x=-8; x<=8; x++) {
        const a = Math.atan2(x,-y)
        const edge = Math.abs(Math.atan2(Math.sin(5*a),Math.cos(5*a)))/5
        if (Math.hypot(x,y)*Math.cos(Math.PI*.4-edge) < 2.5)
          pixels.setUint32(((h-cy-y-1)*w+cx+x)*4,colors[1])
      }
    }
  }
  const map = new DataTexture(new Uint8Array(pixels.buffer),w,h)
  map.colorSpace=SRGBColorSpace
  map.magFilter=LinearFilter
  map.minFilter=LinearMipmapLinearFilter
  map.generateMipmaps=map.needsUpdate=true
  const fabric = new MeshLambertMaterial({ map, side: DoubleSide })
  const time = { value: 0 }
  fabric.onBeforeCompile = shader => {
    shader.uniforms.windTime = time
    shader.vertexShader = 'uniform float windTime;\n'+shader.vertexShader
      .replace('#include <beginnormal_vertex>', `
        #include <beginnormal_vertex>
        float wave = 8.2*uv.x-.8*uv.y-windTime*3.9;
        float fold = wave*1.75+.7*uv.y+windTime*.52;
        objectNormal.x = -uv.x*(.56*cos(wave)+.28*cos(fold));
      `)
      .replace('#include <begin_vertex>', `
        #include <begin_vertex>
        transformed.z += uv.x*(.24*sin(wave)+.064*sin(fold));
        transformed.y += uv.x*(.075*cos(wave)-.128+.038*cos(fold));
        transformed.x -= .165*uv.x*uv.x;
      `)
  }
  const mesh = new Mesh(new PlaneGeometry(3.34,1.76,24,6),fabric)
  mesh.position.set(1.67,44.63,-4.1)
  mesh.onBeforeRender = () => { time.value=performance.now()*.001 }
  return mesh
}

function tower(m: Masonry) {
  m.box(brick,0,0,-4.14,7.84,31.04,7.84)
  m.box(brick,0,0,-3.91,9.03,5.6,7.82)
  m.box(sill,0,5.62,-3.94,9.21,.23,8.21)
  m.box(ledge,0,21.61,-4.14,8.46,.53,8.46)
  m.box(coping,0,22.11,-4.14,8.83,.23,8.83)
  m.box(clay,0,30.55,-4.14,8.14,.28,8.14)
  m.box(coping,0,30.91,-4.14,8.82,.28,8.82)
  m.roof(slate,0,31.19,-4.14,8.34,7.02,8.34,2.72,2.72)
  m.box(coping,0,38.19,-4.14,3.01,.23,3.01)
  for (let i = 0; i < 4; i++) m.frame(0,-4.14,i*Math.PI/2,()=>{
    m.frame(0,3.92,0,()=>clock(m))
    for (const s of [-1,1]) {
      m.box(brick,s*3.4,5.72,3.97,1.02,25.02,.27)
      m.face(coping,[s*4.02,31.2,4.21],[s*4.19,31.2,4.21],[s*1.46,38.2,1.42],[s*1.27,38.2,1.42])
    }
    m.box(iron,0,38.91,1.31,2.68,.075,.075)
    for (let j = -4; j <= 4; j++) m.box(iron,j*.33,38.42,1.31,.065,.62,.065)
  })

  m.frame(0,-.22,0,()=>{
    for (const s of [-1,1]) {
      lancet(m,s*1.12,6.13,false,2.65,1.06)
      lancet(m,s*1.12,10.77,true,2.4,1.01)
    }
    m.arc(sill,0,8.6,.2,2.56,1.37,.27)
    for (let i = -1; i <= 1; i++) lancet(m,i*1.38,16.08,false,2.82,.71)
    m.box(sill,0,15.84,.15,4.31,.18,.3)
    m.box(sill,0,10.23,.11,5.78,.15,.23)
  })
  m.box(0x8a7864,0,0,.5,8.16,.16,1.14)
  m.panel(0x49332b,0,.13,.04,4.13,2.8)
  m.arc(brick,0,2.87,.04,2.37,2.37)
  m.arc(0x9e8d77,0,2.87,.14,2.63,2.61,.72)
  doorway(m,0,.18,.11,3.07,2.53)
  for (let i = 0; i <= 12; i++) {
    const a = i*Math.PI/12
    m.bar(0x685547,1.94*Math.cos(a),2.87+1.94*Math.sin(a),2.61*Math.cos(a),2.87+2.61*Math.sin(a),.18,.05)
  }
  for (const side of [-1,1]) {
    for (let i = 0; i < 2; i++) {
      m.drum(0x9f8c78,side*(2.15+i*.42),.1,.35,.19,2.59,.15,10)
      m.drum(ledge,side*(2.15+i*.42),2.68,.35,.22,.23,.23,10)
    }
    m.uplight(side*3.35,.26,0,4.8,5.46)
    m.drum(iron,side*3.34,0,.97,.11,2.53,.091,8)
    m.drum(lamp,side*3.34,2.53,.97,.25,.44,.19,8)
    m.drum(iron,side*3.34,2.97,.97,.24,.19,0,8)
  }
  m.drum(ledge,0,38.15,-4.1,.082,7.72,.053,8)
  m.drum(0xcf9c50,0,45.81,-4.1,.12,.2,.08,8)
}

export function universityHall() {
  const m = new Masonry()
  wing(m, 0,-3,22.03,31.56,16.19)
  for (const side of [-1,1]) {
    const x = side > 0 ? 28.73 : -28.44
    const front = side > 0 ? -3.92 : -4.65
    const depth = side > 0 ? 20.32 : 17.81
    const width = side > 0 ? 14.94 : 12.87
    const recess = side > 0 ? -5.86 : -7.05
    wing(m,x,front,width,depth,14.43)
    bays(m,x,front,0,4,width,14.43,true)
    bays(m,x,front-depth,Math.PI,4,width,14.43,true)
    bays(m,x+side*width/2,front-depth/2,side*Math.PI/2,5,depth,14.43,true)
    wing(m,side*16.34,recess,11.64,14.34,14.37)
    bays(m,side*16.34,recess,0,3,10.21,14.37,true)
    bays(m,side*16.34,recess-14.34,Math.PI,3,10.21,14.37)
    m.frame(side*7.48,-3,0,()=>{
      for (const s of [-1,1]) {
        lancet(m,s*.91,.79)
        lancet(m,s*.91,6.11)
        lancet(m,s*.91,10.81,true,2.35)
      }
      m.box(sill, 0, 10.42, .09, 4.52, .13, .21)
      dormer(m,0,16.19)
    })
    bays(m,side*11.015,-28,side*Math.PI/2,3,11.46,16.19)
  }
  bays(m,0,-34.56,Math.PI,6,21.61,16.19,true)
  tower(m)
  const group = m.build('University Hall', -205.535, -1709.45, .1475)
  group.add(flag())
  return group
}
