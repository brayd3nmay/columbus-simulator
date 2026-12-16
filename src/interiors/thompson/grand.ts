import { BufferGeometry, Float32BufferAttribute } from 'three'
import { Model, PI, box, disc, orb, quad, tube, finish as f } from './model'
import { bookcase, readingDesk } from './furniture'
import { victory } from './sculpture'

const plaster = 0xe6ded0, ivory = 0xfffaef, limestone = 0xd4cab8
const walnut = 0x855233, bronze = 0x584435
const bays = [-13.5,-9,-4.5,0,4.5,9,13.5]
const openings = [-8.25,0,8.25]

function vault(m: Model) {
  // Sides of a shallow circular barrel vault, with stepped transverse ribs.
  const curve = new BufferGeometry(), vertices: number[] = [], uvs: number[] = [], index: number[] = []
  const steps = 52
  for (let k=0; k<=steps; k++){
    const x = 16*(k/steps-.5)
    for (const z of [-.5,.5]){
      vertices.push(x,Math.sqrt(16*16-x*x)-16,z)
      uvs.push(k/steps,z+.5)
    }
    const i = k*2
    if(k) index.push(i-2,i,i+1, i-2,i+1,i-1)
  }
  curve.setIndex(index)
  curve.setAttribute('position',new Float32BufferAttribute(vertices,3))
  curve.setAttribute('uv',new Float32BufferAttribute(uvs,2))
  curve.computeVertexNormals()
  m.draw(curve,0xe8dfd3,0,11.3,0,1,1,31.52)
  for (let j=0; j<=7; j++) {
    const z = j*4.5-15.75
    m.draw(curve,0xc6bcab,0,11.235,z,1,1,.66)
    m.draw(curve,ivory,0,11.18,z,1,1,.59)
    m.draw(curve,0xd4c9ba,0,11.146,z,1,1,.41)
    for (let k=-27; k<=27; k++){
      const a = k*.018
      m.draw(orb,0xf0e7d8,15.995*Math.sin(a),15.995*Math.cos(a)-4.85,z,
          .255,.089,.192,f.paint,.46,0,-a)
    }
  }
  for(const z of bays){
    for (const s of [-1,1]) {
      m.cuboid(ivory,0,11.186,z+s*1.53,.25,.12,1.56)
      m.cuboid(0xc6bda9,0,11.145,z+s*1.53,.133,.147,1.56)
    }
    m.draw(tube,0xd0c5b1,0,11.16,z,2.04,.135,2.04)
    m.draw(tube,ivory,0,11.087,z,1.91,.057,1.91)
    m.draw(tube,0xb4a38b,0,11.037,z,1.54,.136,1.54)
    m.draw(tube,0xfffadc,0,10.965,z,1.36,.042,1.36,f.luminous)
    for(let k=0; k<4; k++) m.draw(box,bronze,0,10.936,z,1.34,.037,.014,f.brass,k*PI/4)
    m.draw(orb,0xfff7dc,0,10.916,z,.56,.27,.56,f.luminous)
    m.draw(quad,0xffebac,0,10.798,z,3.9,3.9,1,f.halo)
  }
}

function cornice(m: Model, width: number) {
  m.cuboid(limestone,0,8.523,0,width,.649,.2)
  for (const [y,h,d] of [[8.12,.107,.34],[8.21,.067,.28],[8.76,.085,.23],[8.89,.13,.46],[9.02,.106,.61]]) {
    m.cuboid(ivory,0,y,.05,width,h,d)
  }
  for (let x = .21-width/2; x<width/2; x+=.369) m.cuboid(ivory,x,8.798,.192,.186,.133,.12)
  m.cuboid(0xffefba,0,9.079,.23,width,.032,.089,f.luminous)
}

function pilaster(m: Model, x: number) {
  m.cuboid(plaster,x,5.453,.072,.65,5.41,.187)
  m.cuboid(ivory,x,5.383,.168,.511,4.84,.106)
  for (const d of [-1,1]) {
    m.cuboid(0xc9bca9,x+d*.215,5.39,.224,.022,4.51,.014)
    m.cuboid(ivory,x+d*.248,5.39,.234,.037,4.63,.023)
    m.draw(tube,ivory,x+d*.236,7.825,.183,.163,.233,.163)
  }
  for (const y of [2.94,7.839,8.063]) m.cuboid(ivory,x,y,.133,.767,.087,.285)
  m.cuboid(plaster,x,7.952,.175,.704,.143,.209)
  m.cuboid(0xd7ccba,x,8.49,.166,.47,.458,.063)
  for (let k=-1; k<2; k++) m.cuboid(ivory,x+k*.121,8.49,.201,.061,.297,.014)
}

function panel(m: Model, x: number, w: number) {
  m.cuboid(0xd7cdbf,x,5.412,.018,w,4.677,.038)
  m.cuboid(plaster,x,5.412,.049,w-.105,4.572,.05)
  for (const d of [-1,1]) {
    m.cuboid(ivory,x+(w/2-.063)*d,5.412,.076,.034,4.596,.03)
    m.cuboid(ivory,x,5.412+d*2.272,.076,w-.11,.034,.03)
  }
}

function balcony(m: Model) {
  m.cuboid(0xcfc4b7,0,6.54,.068,2.26,2.75,.183)
  m.cuboid(ivory,0,6.57,.189,2.143,2.56,.105)
  m.cuboid(walnut,0,6.58,.25,1.746,2.291,.073,f.oak)
  m.cuboid(0x687480,0,6.54,.294,1.556,2.117,.023)
  for (let i=-2; i<=2; i++) m.cuboid(bronze,.381*i,6.542,.324,.043,2.14,.042)
  for (let i=-2; i<=2; i++) m.cuboid(bronze,0,6.542+.398*i,.324,1.55,.042,.042)
  m.cuboid(limestone,0,5.19,.471,2.914,.292,.884)
  for(const y of [5.366,5.504,6.316]) m.cuboid(ivory,0,y,.515,3.055,.085,.942)
  m.cuboid(0x888077,0,5.921,.444,2.704,.787,.305)
  for(let i=-7; i<=7; i++){
    m.draw(tube,ivory,i*.185,5.92,.879,.08,.83,.08)
    m.draw(orb,ivory,i*.185,5.878,.879,.16,.37,.16)
  }
  for(const s of [-1,1]){
    m.cuboid(0xece6dd,s*1.353,5.927,.57,.182,.789,.731)
    m.cuboid(plaster,s*.972,4.879,.341,.295,.352,.633)
    m.draw(orb,plaster,s*.972,4.742,.29,.304,.531,.454)
  }
}

function doorway(m: Model, z: number) {
  m.place(-8,0,z,PI/2, () => {
    m.cuboid(plaster,0,6.455,-.164,2.32,5.93,.33)
    m.cuboid(0x623b24,0,3.546,.044,2.803,.396,.453,f.oak)
    m.cuboid(walnut,0,3.772,.026,3.042,.177,.533,f.oak)
    m.cuboid(0x52301f,0,3.891,.032,3.115,.084,.615)
    m.cuboid(0x725036,0,4.179,.021,2.635,.506,.345,f.oak)
    for (let i=-16; i<=16; i++) {
      const t = .037*i
      m.draw(box,walnut,2.62*Math.sin(t),2.62*Math.cos(t)+1.838,.135,.114,.134,.189,f.oak,0,0,-t)
    }
    for (const s of [-1,1]) {
      m.cuboid(walnut,s*1.201,1.69,.022,.321,3.414,.475,f.oak)
      m.cuboid(0xa57348,s*1.201,1.69,.289,.169,3.414,.058,f.oak)
      m.cuboid(0x643d27,s*1.201,.201,.167,.389,.402,.372,f.oak)
    }
    m.draw(quad,0xffffff,0,3.641,.302,1.46,.365,1,f.east)
    // The entrance name faces the gallery. Direction of travel is reversed
    // when leaving from the central cross aisle.
    m.draw(quad,0xffffff,1.908,1.718,-.348,1.114,.279,1,f.title,PI)
    balcony(m)
    m.solid(-1.177,0,.326,.49)
    m.solid(1.177,0,.326,.49)
  })
}

function east(m: Model) {
  m.place(8,0,0,-PI/2, () => {
    cornice(m,31.5)
    m.cuboid(0x8d6139,0,.296,0,31.5,.598,.4,f.oak)
    m.cuboid(0x6a452d,0,.612,.108,31.5,.128,.53)
    for (let i=-3; i<=4; i++) {
      const x = i*4.5-2.25
      m.cuboid(plaster,x,4.03,-.084,1.039,8.06,.199)
      pilaster(m,x)
      if(i!==-3 && i!==4) bookcase(m,x,.364,.984,0)
    }
    for(const x of bays){
      for(let j=-3; j<=3; j++){
        m.cuboid(0x3c4952,x+j*.58,4.337,-.112,j%3 ? .034 : .081,7.514,.098)
      }
      for(let j=0; j<=8; j++){
        m.cuboid(0x39424a,x, .6+j*.94,-.121,3.49,.044,.107)
      }
      m.draw(quad,0xbadef9,x,4.358,-.205,3.5,7.534,1,f.glass)
      m.shadow(x,0,4.5,.591,.49,.46)
    }
  })
}

function ends(m: Model) {
  for (const s of [-1,1]) {
    m.place(0,0,s*15.75,s>0?PI:0, () => {
      m.cuboid(plaster,0,5.729,-.158,16,11.47,.321)
      cornice(m,16)
      for (let j=-1; j<=1; j++){
        panel(m,4.9*j,3.451)
        bookcase(m,5.024*j,.264,4.996,0)
      }
      for(const x of [-7.07,-2.49,2.49,7.07]) pilaster(m,x)
      if(s<0) {
        balcony(m)
        m.draw(tube,bronze,0,4.061,.144,.759,.21,.759,f.brass,0,PI/2)
        m.draw(disc,0xffffff,0,4.061,.254,.687,.687,1,f.clock)
      }
    })
  }
}

export function grand(m: Model) {
  m.cuboid(0xb8855b,-.095,-.122,0,16.31,.244,31.52,f.floor)
  east(m)
  ends(m)
  vault(m)
  m.place(-8,0,0,PI/2, () => {
    cornice(m,31.5)
    for (const s of [-1,1]) {
      for(const [x,w] of [[4.125,5.98],[12.5625,6.391]]){
        m.cuboid(plaster,s*x,4.689,-.166,w,9.389,.34)
        panel(m,x*s,w-1.471)
        bookcase(m,x*s,.27,w-.37,0)
        for(const d of [-1,1]) pilaster(m,s*x+d*(w/2-.37))
      }
    }
  })
  for(const z of openings) doorway(m,z)
  for(let row=0; row<bays.length; row++) {
    if (bays[row] === 0) continue
    for (const s of [-1,1]) readingDesk(m,s*3.5,bays[row],row*2+(s>0?1:0))
  }
  for(const s of [-1,1]) for(const z of [-11.25,-2.25,2.25,11.25]) bookcase(m,3.5*s,z,4.58,0,true)
  victory(m)
}
