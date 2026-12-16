import {
  AdditiveBlending, BufferGeometry, Float32BufferAttribute, Mesh, Points, ShaderMaterial,
} from 'three'
import { Masonry, iron, lamp, ledge, stone, trim, type Paint } from './masonry'

const red: Paint = { color: 0xb77157, finish: 'pavers' }
const charcoal = 0x4c4842
const bronze = 0xb88a54
const angle = Math.atan2(57.27,367.68)
const along = (x: number) => (x + 185.8) / Math.cos(angle)
type Point = [number,number,number]

function paving(m: Masonry) {
  // Straight alignment and four circular intersections from OSM a2661572602.
  const from = -185.8, to = 181.88
  const bays = [[-165.72,6.4],[-134.46,6.09],[-17.24,5.65],[79.79,7.64]]
  const y = .036
  function strip(a: number, b: number, left: number, right: number, p: Paint) {
    // Keep each paving panel small enough to follow the two-metre terrain grid.
    const n=Math.ceil((b-a)/1.6), steps=Math.ceil((right-left)/1.6)
    for(let i=0;i<n;i++) for(let j=0;j<steps;j++) {
      const l=a+(b-a)*i/n, r=a+(b-a)*(i+1)/n
      const f=left+(right-left)*(j+1)/steps, k=left+(right-left)*j/steps
      m.face(p,[l,y,f],[r,y,f],[r,y,k],[l,y,k])
    }
  }
  m.frame(from,-1593.29,angle,()=>{
    let start = 0
    for (let i = 0; i <= bays.length; i++) {
      const [x,r] = bays[i] ?? [to,0]
      const half = i === 0 ? 2.31 : 1.83
      const end = along(x) - (r ? Math.sqrt(r*r-half*half) : 0)
      strip(start,end,-half+.13,half-.13,red)
      strip(start,end,-half,-half+.13,0x945947)
      strip(start,end,half-.13,half,0x945947)
      if (r === 0) break
      const cx = along(x)
      function point(j: number, radius: number): Point {
        const a = j*Math.PI/48
        return [cx + Math.sin(a)*radius,y+.009,Math.cos(a)*radius]
      }
      const bands=Math.ceil((r-.42)/1.6), step=(r-.42)/bands
      for (let j = 0; j < 96; j++) {
        m.face(red,point(j,step),point(j+1,step),[cx,y+.009,0])
        for(let band=1;band<bands;band++) {
          const outer=step*(band+1), inner=step*band
          m.face(red,point(j,outer),point(j+1,outer),point(j+1,inner),point(j,inner))
        }
        m.face(j%3 ? 0xa56b55 : 0xb97b59,point(j,r-.15),point(j+1,r-.15),point(j+1,r-.42),point(j,r-.42))
        m.face(ledge,point(j,r),point(j+1,r),point(j+1,r-.15),point(j,r-.15))
      }
      start = cx + Math.sqrt(r*r-1.83*1.83)
    }

    // A bronze book medallion in a dark stone surround at the east end.
    m.frame(along(170.2),0,Math.PI/2,()=>{
      m.drum(charcoal,0,.035,0,1.54,.018,1.54,64)
      m.drum(bronze,0,.052,0,1.19,.012,1.19,64)
      m.drum(0x725443,0,.063,0,1.14,.007,1.14,64)
      m.drum(bronze,0,.069,0,.93,.006,.93,64)
      m.drum(0x856344,0,.074,0,.88,.006,.88,64)
      for (let i = 0; i < 48; i++) m.frame(0,0,i*Math.PI/24,()=>{
        m.box(bronze,0,.07,1.03,.034,.01,i%4 === 0 ? .17 : .087)
      })
      function page(x: number, z: number, y: number): Point {
        return [x,y,z+.075-.142*Math.sin(Math.abs(x)*4.4)]
      }
      for (let i = -8; i < 8; i++) {
        const l = i*.077, r = l+.077
        m.face(bronze,page(l,.474,.087),page(r,.474,.087),page(r,.437,.087),page(l,.437,.087))
        m.face(bronze,page(l,.395,.087),page(r,.395,.087),page(r,-.366,.087),page(l,-.366,.087))
        if (Math.abs(i+.5) > 7 || Math.abs(i+.5) < 1) continue
        for (let j = -2; j <= 2; j++) {
          const z = j*.113
          m.face(0x805738,page(l,z+.016,.093),page(r,z+.016,.093),page(r,z-.016,.093),page(l,z-.016,.093))
        }
      }
      m.box(0x805738,0,.087,.088,.024,.009,.77)
    })
  })
}

function bench(m: Masonry, x: number, z: number, yaw: number) {
  m.frame(x,z,yaw,()=>{
    m.contact(0,0,3.4,1.36)
    for (const side of [-1,1]) {
      m.box(iron,side*.68,.04,0,.099,.41,.48)
      m.box(iron,side*.68,.31,-.22,.073,.54,.071)
      m.box(iron,side*.68,.47,.195,.057,.14,.06)
      m.box(iron,side*.68,.61,0,.06,.041,.47)
    }
    for (let i = 0; i < 4; i++) {
      m.box(0x965634,0,.439,i*.126-.19,1.78,.065,.105)
      m.box(0x875133,0,.553+i*.088,-.18,1.78,.071,.044)
    }
  })
}

function plaza(m: Masonry) {
  for (const [x,z,yaw] of [
    [-211.4,-1705.73,.147],[-199.52,-1707.96,.147],[-87.86,-1658.67,1.16],
    [-128.01,-1710.24,.15],[-101.8,-1712.81,.15],[-57.4,-1711.67,.16],[-52.02,-1712.46,.16],
    [4.59,-1504.97,-1.36],[5.53,-1508.9,-1.36],[12.21,-1541.56,3.28],
    [-195.44,-1490.65,.14],[-193.37,-1492.73,.14],[-206.48,-1464.29,.1],
    [-211.39,-1463.33,.1],[-216.55,-1463.2,.06],[-222.33,-1463.69,.16],
    [-238.62,-1460.68,.35],[-243.91,-1458.41,.4],[-249.26,-1455.53,.4],
    [-146.2,-1444.08,-1.63],[-148.57,-1440,-1.68],[-141.83,-1447.46,-1.51],
  ]) bench(m,x,z,yaw)

  // Small seating pockets set back from the Long Walk. Allow the diagonal
  // paths and the library's approach to pass uninterrupted between them.
  m.frame(-203.955,-1590.49,Math.PI/2+.149,()=>{
    for (const [z,side] of [[23.7,-1],[23.7,1],[57.8,-1],[57.8,1],[82,1],[88,-1],
      [154,1],[162,-1],[211,-1],[221,1],[271,-1],[313,1],[332,-1]]) {
      const x=side*4.37+.11+.005*z
      m.box(0xa3977d,x,.009,z,1.54,.021,2.24)
      bench(m,x,z,-side*Math.PI/2)
    }
  })

  m.frame(-233.86,-1653.21,.15,()=>{
    m.contact(0,0,4.44,4.44)
    m.drum(ledge,0,0,0,1.45,.22,1.41,16)
    m.drum(stone,0,.22,0,.59,1.13,.35,12)
    m.drum(bronze,0,1.35,0,.61,.07,.61,24)
    m.face(charcoal,[-.02,1.42,-.44],[-.02,1.42,.43],[-.02,1.97,.43])
    m.face(charcoal,[.02,1.42,-.44],[.02,1.97,.43],[.02,1.42,.43])
  })
}

// Original scarlet pennants with a five-leaf buckeye motif.
function pennant(m: Masonry, s: number) {
  m.frame(0,0,s*Math.PI/2,()=>{
    m.box(iron,-.52,4.46,0,1.12,.047,.054)
    m.box(0xbb1734,-.53,2.82,0,.89,1.63,.056)
    m.box(0x951328,-.53,2.79,0,.89,.21,.066)
    m.box(0xe8ceb0,-.53,3.004,0,.89,.027,.069)
    m.box(0xe8ceb0,-.53,4.292,0,.89,.026,.069)
    m.box(iron,-.53,2.766,0,1.05,.036,.064)
    for(const x of [-.134,-.934])m.box(0x7c704e,x,4.388,0,.038,.116,.083)
    for (const side of [1,-1]) m.frame(-.53,0,side === 1 ? 0 : Math.PI,()=>{
      m.bar(trim,0,3.39,0,3.71,.047,.029)
      for (let i = -2; i <= 2; i++) {
        const a = .77*i, x = Math.sin(a), y = Math.cos(a)
        const len = .45-.064*Math.abs(i)
        m.face(trim,[0,3.65,.049],[x*len*.51+y*.073,3.65+y*len*.51-x*.073,.049],
          [x*len,3.65+y*len,.049],[x*len*.51-y*.073,3.65+y*len*.51+x*.073,.049])
      }
    })
  })
}

function lanterns(m: Masonry) {
  const lights: number[] = []
  const pools: number[] = []
  const uv: number[] = []
  const indices: number[] = []
  let index = 0
  function pool(x: number, z: number, radius: number) {
    const n=Math.ceil(radius/1.18)
    for(let i=0;i<=n;i++) for(let j=0;j<=n;j++) {
      const a=2*j/n-1, b=1-2*i/n
      pools.push(x+a*radius,.062,z+b*radius)
      uv.push(a,b)
      if(i<n&&j<n) indices.push(index,index+1,index+n+2,index,index+n+2,index+n+1)
      index++
    }
  }
  function post(x:number,z:number,side:number,banner:boolean) {
    m.frame(x,z,angle,()=>{
      m.contact(0,0,1.66,1.66)
      m.drum(iron,0,0,0,.29,.221,.263,8)
      m.drum(0x505050,0,.22,0,.265,.092,.225,8)
      m.drum(iron,0,.307,0,.221,.809,.132,8)
      m.drum(0x464443,0,1.116,0,.169,.083,.169,8)
      m.drum(iron,0,1.192,0,.113,3.413,.068,8)
      m.drum(iron,0,4.528,0,.089,.267,.219,8)
      m.drum(0x484544,0,4.776,0,.234,.071,.204,8)
      m.drum(lamp,0,4.838,0,.184,.446,.227,8)
      for(let i=0;i<4;i++)m.frame(0,0,i*Math.PI/2,()=>m.box(iron,0,4.836,.212,.021,.458,.047))
      m.drum(iron,0,5.274,0,.267,.064,.264,8)
      m.drum(iron,0,5.335,0,.264,.133,.087,8)
      m.drum(iron,0,5.468,0,.079,.167,0,8)
      if (banner) pennant(m,side)
    })
    lights.push(x,5.08,z)
    pool(x,z,6.82)
  }
  for (const x of [-177,-152,-122,-94,-71,-43,-29,1,18,37,59,98,119,140,170]) {
    for (const side of [-1,1]) {
      if (x === 98 && side === 1) continue
      const z = -1622.2-.1557*x+side*3.46
      post(x,z,side,[-177,-152,-94,-29,37,98,170].includes(x))
    }
  }
  const a=Math.PI/2+.149
  for (const side of [-1,1]) {
    for(const [x,z] of [[7.535,8.772],[15.781,14.532]]) {
      post(-203.955+side*x*Math.cos(a)+z*Math.sin(a),-1590.49-side*x*Math.sin(a)+z*Math.cos(a),-side,x<10)
    }
  }
  pool(-193.81,-1592.08,11.2)
  pool(-164,-1596.78,6.4)
  pool(-201,-1590.95,9.86)
  const bulbs = new BufferGeometry()
  bulbs.setAttribute('position',new Float32BufferAttribute(lights,3))
  const quads = new BufferGeometry()
  quads.setAttribute('position',new Float32BufferAttribute(pools,3))
  quads.setAttribute('uv',new Float32BufferAttribute(uv,2))
  quads.setIndex(indices)

  function glow(pools: boolean) {
    return new ShaderMaterial({
      blending: AdditiveBlending, transparent: true, depthWrite: false,
      polygonOffset: pools, polygonOffsetFactor: -1.4, polygonOffsetUnits: -4,
      vertexShader: `
        varying vec2 local;
        varying float distanceToEye;
        void main() {
          vec4 p = modelViewMatrix*vec4(position,1.);
          gl_Position = projectionMatrix*p;
          gl_PointSize = clamp(8300./max(-p.z,1.),12.,170.);
          distanceToEye = -p.z;
          local = uv;
        }
      `,
      fragmentShader: `
        varying vec2 local;
        varying float distanceToEye;
        void main() {
          float r = ${pools ? 'length(local)' : 'length(gl_PointCoord-.5)*2.'};
          float energy = ${pools ? '.34 * (1.-smoothstep(0.,1.,r))' : '.86*exp(-r*6.)+2.*exp(-r*25.)'};
          gl_FragColor = vec4(1.,.59,.21,energy*(1.-smoothstep(460.,930.,distanceToEye)));
          #include <colorspace_fragment>
        }
      `,
    })
  }
  const halos = new Points(bulbs,glow(false)), patches = new Mesh(quads,glow(true))
  halos.userData.night = patches.userData.night = true
  return [halos,patches]
}

export function longWalk() {
  const m = new Masonry()
  paving(m)
  plaza(m)
  const glow = lanterns(m)
  const group = m.build('The Long Walk',0,0,0)
  group.add(...glow)
  return group
}
