import { Model, PI, quad, tube, finish as f } from './model'
import { level, landing, lobby } from './lobby'
import { bookcase, studyNook, readingDesk } from './furniture'

const concrete = 0xdcd9d3, steel = 0x655f5c, glass = 0x86bbcb
const width = 16

function rail(m: Model, x: number, y: number, z: number, w: number, yaw: number) {
  m.place(x,y,z,yaw, () => {
    m.cuboid(steel,0,1.09,0,w,.064,.07,f.brass)
    const n = Math.ceil(w/1.93)
    for(let k=0; k<=n; k++) m.cuboid(steel,w*(k/n-.5),.54,0,.044,1.09,.044,f.brass)
    for(let k=1; k<=8; k++) m.cuboid(0x898584,0,.114*k,0,w,.014,.014,f.brass)
    m.draw(quad,glass,0,.54,0,w,.984,1,f.glass)
  })
}

// The book tower is visible through the glass from both atria. Only the
// central level has visitor aisles, so the others use simplified shelves.
function tower(m: Model) {
  m.place(-31.75,0,0,0, () => {
    for (let j=-2; j<=3; j++){
      const y = j*level
      m.cuboid(0xc5beb1,0,y-.157,0,15,.314,width*2,f.tile)
      if(j===3) break
      for(let row=-7; row<=7; row++){
        if(row===0 || (j===-1 && row>=3)) continue
        const z = row*2
        if(!j) {
          for(const s of [-1,1]) bookcase(m,s*3.828,z,5.39,0)
        } else {
          for (let k=0; k<6; k++) {
            m.cuboid(0xc7c9b7,0,y+.36+k*.406,z,12.92,.376,.468,f.books)
          }
          m.cuboid(0x654839,0,y+1.296,z,12.932,2.604,.456)
        }

        for (const d of [-1,1]) {
          m.cuboid(0x897456,d*6.499,y+1.27,z,.097,2.538,.495,f.oak)
          for(const a of [-1,1]) m.cuboid(steel,d*6.561,y+1.277,z+a*.226,.052,2.554,.05)
        }
        m.cuboid(0xfff1bc,0,y+3.074,z-Math.sign(z)*.86,12.6,.061,.104,f.luminous)
      }
    }
    for(const s of [-1,1]) {
      if (s > 0) {
        m.draw(quad,glass,7.484,1.5*level,0,32,3*level,1,f.glass,PI/2)
        m.draw(quad,glass,7.484,-level/2,-5,22,level,1,f.glass,PI/2)
      } else m.draw(quad,glass,-7.484,1.826,0,32,18.25,1,f.glass,-PI/2)
      for(let n=-2; n<=3; n++) {
        m.cuboid(0x809094,s*7.51,level*n-.157,0,.221,.325,32,f.brass)
        m.cuboid(0xbdced0,s*7.57,level*n+.056,0,.18,.068,32,f.brass)
      }
      for(let z=-16; z<=16; z+=2) {
        const column = z%8===0
        if(column){
          m.cuboid(concrete,s*7.208,1.825,z,.528,18.25,.618)
          m.solid(s*7.208,z,.528,.618)
        }
        m.cuboid(0x8fafa9,s*7.559,1.826,z,.046,18.26,.046,f.brass)
        for(let j=-1; j<=2; j++) m.cuboid(steel,s*7.603,level*j+.288,z,.094,.09,.102)
      }
      m.solid(7.51*s,0,.18,32)
      for(const t of [-1,1]) {
        m.cuboid(0x916046,4.33*t,1.673,16*s,6.34,3.346,.19,f.oak)
        for(let i=1; i<=6; i++) m.cuboid(0x624130,t*(i+.723),1.686,16.11*s,.021,3.351,.023)
        m.solid(4.33*t,16*s,6.34,.19)
        m.shadow(4.33*t,16*s,6.34,.304,.39)
      }
      m.cuboid(0x653f2c,0,3.061,16*s,2.391,.579,.253)
      m.draw(quad,0xffffff,0,3.044,s*16.133,2.148,.537,1,f.stacks,s>0 ? 0 : PI)
      m.cuboid(concrete,0,-.17,s*17.217,15,.34,2.437,f.tile)
      m.cuboid(concrete,0,3.541,s*17.217,15,.402,2.437)
      m.cuboid(0xe9ddce,0,1.83,s*18.358,15,3.66,.21)
      m.cuboid(0xffedbd,0,3.291,s*17.178,14.84,.121,.138,f.luminous)
      m.shadow(0,s*18.244,15,.29,.47)
      if (s>0) m.draw(quad,0xffffff,0,1.675,s*18.238,2.24,.56,1,f.route,PI)
      else {
        m.draw(quad,0xffffff,-1.24,1.675,s*18.238,2.175,.543,1,f.buckeye)
        m.draw(quad,0xffffff,1.24,1.675,s*18.238,2.175,.543,1,f.title)
      }
    }
  })
}

function gallery(m: Model, x: number, side: number) {
  // long side of the central light well
  m.place(x,0,0,0, () => {
    for (const s of [-1,1]){
      m.cuboid(0xb9ac9d,0,1.712,s*18.363,16.16,18.48,.23)
      for(let i=-2; i<=2; i++){
        const y = level*i
        m.cuboid(concrete,-side*1.25,y-.18,s*12.18,13.5,.36,12.36,f.tile)
        m.cuboid(0xf6f3e9,-side*1.25,y-.196,s*6.033,13.5,.316,.097)
        if(side<0 || i!==-1) rail(m,-side*1.25,y,s*6.106,13.48,0)
        for(const a of [-1,1]){
          m.draw(tube,concrete,a*5.56,y+1.825,s*6.556,.419,level,.419)
          m.cuboid(0x62574f,a*4.87,y+3.257,s*12.142,.132,.124,11.55)
          for(let k=0; k<5; k++) {
            m.draw(tube,steel,a*4.87,y+3.167,s*(7.6+2.228*k),.172,.165,.172)
            m.draw(tube,0xffeed3,a*4.87,y+3.074,s*(7.6+2.228*k),.165,.033,.165,f.luminous)
          }
          if(!i) m.solid(a*5.56,s*6.556,.429,.429)
          if(side>0 && i===-1) m.place(0,y,0,0, () => m.solid(a*5.56,s*6.556,.429,.429))
        }
        if(side>0 && i===-1) continue
        m.place(0,y,0,0, () => studyNook(m,-2.381,7.066*s,s>0?0:PI,i===0))
        if (i!==0) {
          for(const a of [-1,1]) m.cuboid(0x975e36,3*a,y+.399,11.26*s,3.833,.798,1.249,f.oak)
          continue
        }
        studyNook(m,2.381,7.066*s,s>0 ? 0 : PI,true)
        for (const a of [-1,1]) {
          readingDesk(m,a*3.485,10.21*s,5+s+2*a,true)
          readingDesk(m,a*3.485,14.36*s,2+s+2*a,true)
        }
        m.shadow(0,s*18.01,16,.665,.43)
      }
      for(let i=0; i<5; i++){
        const y = (i-2)*level
        m.cuboid(0xa95e3b,0,y+1.669,s*18.119,15.98,3.32,.193,f.oak)
        for(let k=-4; k<=4; k++) m.cuboid(0x653927,k*1.667,y+1.669,s*17.995,.029,3.326,.037)
      }
    }
  })
  // Short side facing the illuminated book tower.
  const end = x+8*side
  for(let i=-2; i<=2; i++){
    const y = level*i
    m.cuboid(0xd8d2c8,end-1.25*side,y-.171,0,2.5,.342,36.55,f.tile)
    if(i===0 && side<0){
      m.cuboid(0x9e6948,end,1.658,-10.65,.16,3.316,15.29,f.oak)
      m.cuboid(0x9e6948,end,1.658,10.65,.16,3.316,15.29,f.oak)
      m.cuboid(0x673c28,end,3.026,0,.178,.574,6.052)
      m.draw(quad,0xffffff,end+.106,3.023,0,2.27,.567,1,f.buckeye,PI/2)
    } else if(i===0) {
      for(const s of [-1,1]) m.cuboid(0xc3b8a8,end,y+1.66,s*17.013,.182,3.32,2.53)
    } else m.cuboid(0xc3b8a8,end,y+1.66,0,.182,3.32,36.56)
    if(side>0 && i===0){
      for (const [z,w] of landing) rail(m,end-2.441,y,z,w,PI/2)
    } else if(side<0 || i!==-1) rail(m,end-2.441*side,y,0,12.107,PI/2)
  }
  for (const s of [-1,1]) {
    if(side<0) m.solid(end,s*10.652,.254,15.3)
    else m.solid(end,s*17.013,.182,2.53)
    m.shadow(end,s*10.652,.52,15.3,.45)
  }
  m.cuboid(concrete,x,-7.506,0,16,.4,36.55)
  m.cuboid(0xfff4dd,x,11.021,0,16,.15,36.55,f.luminous)
  for(let i=-9; i<=9; i++) m.cuboid(0xd6d1c9,x,10.759,i*2,16.01,.449,.157)
  for(const s of [-1,1]) m.cuboid(0xe0d9d1,x+4.176*s,10.596,0,.206,.538,36.55)
}

export function atrium(m: Model){
  tower(m)
  gallery(m,-16.25,1)
  gallery(m,-47.25,-1)
  lobby(m)
}
