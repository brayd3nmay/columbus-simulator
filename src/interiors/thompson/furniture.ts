import { Model, box, quad, shade, tube, PI, finish as f } from './model'

const oak = 0xb98250, dark = 0x815334, brass = 0x645242

// The white oak study tables in Room 200 are fifteen feet long.
export function readingDesk(m: Model, x: number, z: number, index: number, modern = false) {
  const wood = modern ? 0x754d3c : oak
  m.place(x,0,z,0, () => {
    m.solid(0,0,4.58,2.15)
    m.shadow(0,0,4.7,1.7,.32,.65)
    m.cuboid(wood,0,.748,0,4.58,.078,1.28,f.oak)
    m.cuboid(modern ? 0x353035 : dark,0,.657,0,4.39,.12,1.13,f.oak)
    for (const s of [-1,1]) {
      m.cuboid(dark,s*.763,.788,0,.004,.002,1.28)
      for (const t of [-1,1]){
        m.cuboid(wood,2.14*s,.33,t*.48,.102,.66,.102,f.oak)
        m.shadow(2.14*s,.48*t,.14,.14,.53,.12)
      }
      for (let i=0; i<4; i++) {
        const px = (i-1.5)*1.077
        chair(m,px,s*.895,s,modern)
        const key = index*8 + i*3 + s
        if (key%6 === 0 || key%11 === 2) {
          m.place(px,.789,s*.34, (s>0 ? 0 : PI) + Math.sin(key)*.16, () => {
            if (key%3===0) laptop(m)
            else notebook(m,key)
            if (key%2===0) cup(m)
          })
        }
      }
    }
    for (let i=-1; i<=1; i++) lamp(m,i*1.55,.787,0,modern)
  })
}

function chair(m: Model, x: number, z: number, sign: number, modern: boolean) {
  const frame = modern ? 0x45404a : 0x95623b
  const seat = modern ? 0x69493d : 0xba8250
  m.place(x,0,z,sign>0 ? 0 : PI, () => {
    m.shadow(0,0,.5,.48,.3,.19)
    m.cuboid(seat,0,.446,0,.483,.068,.44,f.oak)
    for (const s of [-1,1]) {
      m.cuboid(frame,s*.201,.22,-.19,.042,.44,.043)
      m.cuboid(frame,s*.201,.437,.19,.047,.874,.045)
      m.cuboid(frame,s*.201,.2,0,.024,.039,.36)
      m.shadow(s*.201,.19,.085,.085,.45,.075)
      m.shadow(s*.201,-.19,.085,.085,.45,.075)
    }
    m.cuboid(seat,0,.848,.19,.454,.086,.052)
    if (modern) m.cuboid(seat,0,.713,.19,.43,.23,.04)
    else for(let i = -2; i<=2; i++) m.cuboid(frame,i*.07,.647,.19,.034,.345,.03)
  })
}

export function lamp(m: Model, x: number, y: number, z: number, modern: boolean) {
  m.place(x,y,z,0, () => {
    const stem = modern ? brass : oak
    m.cuboid(stem,0,.068,0,.245,.136,.2,f.oak)
    m.cuboid(stem,0,.297,0,.053,.369,.053,f.oak)
    for (const s of [-1,1]){
      m.cuboid(brass,0,.074,s*.101,.124,.063,.004)
      for (const a of [-1,1]) m.cuboid(0x35251f,a*.032,.074,s*.104,.037,.041,.005)
    }
    m.draw(shade,0xfff6d5,0,.53,0,.56,.121,.451,f.luminous)
    m.cuboid(0xffecc0,0,.463,0,.51,.019,.416,f.luminous)
    m.cuboid(brass,0,.451,0,.518,.012,.421,f.brass)
    m.cuboid(brass,0,.595,0,.116,.015,.094,f.brass)
    for(const a of [-1,1]) for(const b of [-1,1]) {
      m.draw(box,brass,.154*a,.531,.122*b,.267,.01,.009,f.brass,-.678*a*b,0,-a*.44)
    }
    m.draw(quad,0xffdd9b,0,.533,0,1.25,1.25,1,f.halo)
  })
}

function cup(m: Model) {
  m.draw(tube,0xf2e0be,.315,.069,-.051,.088,.138,.088)
  m.draw(tube,0x482e26,.315,.139,-.051,.095,.014,.095)
  m.draw(tube,0x926745,.315,.066,-.051,.09,.062,.09)
}

function notebook(m: Model, key: number) {
  m.cuboid(0x652836,0,.012,0,.345,.022,.228)
  for (const s of [-1,1]){
    m.cuboid(0xffeccd,s*.083,.027,0,.16,.014,.223)
    for (let k=0; k<10; k++) m.cuboid(0x847465,s*.083,.035,k*.014-.064,.118,.001,.002)
  }
  m.draw(box,0x312d32,.231,.008,.048,.01,.013,.138,f.paint,.14*key)
}

function laptop(m: Model) {
  m.cuboid(0xc0bcbb,0,.009,0,.34,.018,.224,f.brass)
  m.cuboid(0x2b2929,0,.019,-.022,.314,.003,.115)
  m.cuboid(0x777372,0,.019,.071,.113,.002,.055)
  m.draw(box,0x484340,0,.125,-.13,.34,.228,.012,f.brass,0,-.202)
  m.draw(quad,0x8299ac,0,.126,-.121,.321,.21,1,f.luminous,0,-.202)
  m.draw(quad,0xe8ddd5,0,.126,-.12,.224,.197,1,f.luminous,0,-.202)
  for (let i = 0; i < 7; i++) m.draw(quad,0x726e6b,0,.184-i*.014,-.13+i*.00286,.178,.003,1,f.paint,0,-.202)
}

// Faces local +Z. Each tier has a recessed textured row of bindings, projecting
// shelves, side stiles, a base and a lamp valance on full-height cases.
export function bookcase(m: Model, x: number, z: number, w: number, yaw: number, low = false) {
  m.place(x,0,z,yaw, () => {
    const n = low ? 3 : 6, row = low ? .339 : .39, d = low ? .59 : .4
    const h = n*row+.145
    const bays = Math.max(1,Math.round(w/1.04))
    const span = w/bays
    m.solid(0,0,w,d)
    m.shadow(0,0,w+.13,d+.18,.5,.31)
    m.cuboid(dark,0,.085,0,w,.17,d)
    m.cuboid(oak,0,h+.05,0,w+.044,.09,d+.074,f.oak)
    for(let j=0; j<=bays; j++) m.cuboid(oak,j*span-w/2,h/2,0,.064,h,d,f.oak)
    for(let j=0; j<n; j++){
      const y = .15 + j*row
      m.cuboid(0x634433,0,y,0,w,.029,d-.018,f.oak)
      m.cuboid(0xead6bc,0,y+row/2,0,w,row-.021,d-.082,f.books)
    }
    if(!low){
      m.cuboid(0x654426,0,h-.016,d/2+.024,w,.064,.08,f.brass)
      m.cuboid(0xffe7a6,0,h-.047,d/2+.034,w-.07,.027,.072,f.luminous)
      m.cuboid(0xb27748,0,h+.109,0,w+.071,.037,d+.12,f.oak)
    }
  })
}

export function studyNook(m: Model, x: number, z: number, yaw: number, navigable: boolean) {
  m.place(x,0,z,yaw, () => {
    if (navigable) {
      m.solid(0,0,2.37,.88)
      m.shadow(0,0,2.51,1.02,.5,.41)
    }
    m.cuboid(0x79523d,0,.325,0,.54,.65,.86,f.oak)
    lamp(m,0,.652,0,true)
    for (const s of [-1,1]) {
      m.cuboid(0x3a2b24,s*.733,.139,0,.782,.24,.722)
      m.cuboid(0x613d35,s*.733,.322,0,.881,.301,.813)
      m.cuboid(0x68463d,s*.733,.693,-.309,.87,.566,.204)
      m.cuboid(0x362526,s*1.136,.478,0,.116,.46,.799)
    }
  })
}
