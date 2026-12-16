import { random } from '../../data'
import { Masonry, brick, iron, ledge, stone, type Paint } from '../oval/masonry'
import { rod, type Point } from './forms'

const sandstone = 0xc3b6a6
const biscuit: Paint = { color: 0xceb8a6, finish: 'pavers' }
const red: Paint = { color: 0xad624f, finish: 'pavers' }
const curb = 0x8e7e71
const walnut = 0x95552c
export const planters = [[3.387,3.11],[6.632,5.244],[3.597,13.397]]

function paving(m: Masonry) {
  const rng = random(371)
  const colors = [0xbeb4a5,0xc5bbae,0xcac0b1,0xb9aea0,0xbcb3a7,0xc7bdae]
  m.box(curb,0,.008,9.171,15.93,.022,18.342)
  // Staggered flagstones, thin mortar lines and three entrance axes.
  for (let i=0;i<22;i++) {
    const w=15.93/10,z=18.342*(i+.5)/22
    for (let j=0;j<(i%2?11:10);j++) {
      const x=(j-5+(i%2?0:.5))*w
      const left=Math.max(-7.965,x-w/2)+.007
      const right=Math.min(7.965,x+w/2)-.007
      const p=colors[Math.floor(rng()*colors.length)]
      const a=z-.412,b=z+.412
      m.face(p,[left,.032,b],[right,.032,b],[right,.032,a],[left,.032,a],.95+.05*rng())
    }
  }
  m.contact(0,.15,31.23,3.6)
  for (const s of [-1,1]) {
    // Brick surrounds and light granite bands at the transition from the lawn.
    m.box(biscuit,11.67*s,.009,10.99,7.41,.024,14.69)
    m.box(biscuit,19.08*s,.009,16.28,7.4,.024,4.12)
    m.box(red,19.08*s,.008,12.92,7.41,.025,2.596)
    m.box(curb,s*7.92,.032,9.179,.085,.007,18.33)
    m.box(red,s*7.586,.032,9.179,.512,.006,18.33)
    m.box(curb,s*7.3,.032,9.179,.073,.007,18.33)
    for (const x of [2.354,5.81]) {
      m.box(0x918579,x*s,.032,9.165,.083,.004,18.326)
      m.box(0xd9d1c2,(x+.12)*s,.032,9.165,.148,.004,18.326)
    }
    m.box(red,s*12.54,.033,18.103,20.46,.008,.45)
    m.box(curb,s*13.02,.034,17.846,19.51,.006,.064)
    m.box(red,11.707*s,.033,14.51,7.324,.006,.365)
    m.box(red,4.703*s,.033,14.51,4.616,.006,.365)
    m.contact(14.6*s,8.56,3.26,14.58)
    // Rubbed bronze studs in the granite curbing.
    for(let i=0;i<11;i++) m.box(0x7e6649,s*2.475,.036,1.669*(i+.5),.064,.004,.064)
  }
}

// Straight lengths and curved returns are built as individual coping stones,
// with a continuous brick face between the courses.
function wall(m: Masonry, points: number[][]) {
  for (let j=0;j<points.length-1;j++) {
    const [x,z]=points[j],[endX,endZ]=points[j+1]
    const dx=endX-x,dz=endZ-z,w=Math.hypot(dx,dz)
    m.frame((x+endX)*.5,(z+endZ)*.5,Math.atan2(-dz,dx),()=>{
      m.contact(0,0,w*2.6,1.36)
      m.box(0x79685b,0,.02,0,w+.023,.097,.521)
      m.box(brick,0,.108,0,w+.033,.303,.46)
      m.box(0x8b7968,0,.404,0,w+.06,.046,.519)
      m.box(0xc9b9a4,0,.447,0,w-.005,.115,.633)
      m.box(0xd8cdbd,0,.562,0,w-.014,.012,.61)
    })
  }
}

function table(m: Masonry, open: boolean) {
  m.contact(0,0,3.91,3.43)
  m.drum(iron,0,.033,0,.236,.098,.184,8)
  m.drum(iron,0,.123,0,.099,.565,.083,8)
  m.drum(iron,0,.688,0,.442,.041,.529,12)
  m.drum(0x473833,0,.729,0,.65,.059,.65,20)
  for(let i=-5;i<6;i++) {
    const z=i*.115
    const l=Math.sqrt(.64**2-z**2)
    m.box(i%2?walnut:0xa96a41,0,.788,z,l*2,.025,.108)
  }
  for(const a of [-Math.PI/2,0,Math.PI/2,Math.PI]) m.frame(0,0,a,()=>{
    m.drum(iron,0,.032,.975,.114,.063,.097,6)
    m.drum(iron,0,.086,.975,.055,.337,.055,6)
    m.drum(iron,0,.421,.975,.263,.042,.266,10)
    m.drum(walnut,0,.463,.975,.26,.03,.26,12)
    for(const s of [-1,1]) rod(m,iron,[s*.175,.395,1.104],[s*.175,.823,1.241],.019,.019,4)
    for(let j=0;j<3;j++)m.box(j===2?walnut:0x5d4637,0,.637+.072*j,1.186+.023*j,.446,.06,.023)
  })
  if (!open) return
  m.frame(.15,.083,.32,()=>{
    m.box(0x961c33,0,.815,0,.28,.052,.213)
    m.box(0xe2d8b8,0,.824,.002,.269,.036,.219)
    m.box(0xfbf2dc,-.065,.868,0,.232,.02,.169)
    m.drum(0xf0e1cc,-.397,.815,.141,.037,.138,.051,8)
    m.drum(0xa97856,-.397,.852,.141,.045,.064,.052,8)
    m.drum(iron,-.397,.953,.141,.055,.02,.054,8)
  })
}

function bin(m: Masonry,x: number,z: number) {
  m.frame(x,z,0,()=>{
    m.contact(0,0,1.83,1.69)
    m.drum(0x181c20,0,.053,0,.269,.76,.244,12)
    for(let j=0;j<13;j++) m.frame(0,0,j*2*Math.PI/13,()=>{
      m.box(0x40474a,0,.114,.262,.087,.637,.025)
    })
    for(const y of [.078,.701,.773]) m.drum(iron,0,y,0,.288,.045,.288,14)
    m.drum(0x494c49,0,.818,0,.29,.037,.23,14)
    m.drum(0x161c1c,0,.856,0,.162,.007,.162,14)
  })
}

function planter(m: Masonry, x:number,z:number) {
  m.contact(x,z,2.31,1.951)
  m.drum(0x78634e,x,.026,z,.312,.094,.351,12)
  m.drum(0xb7a58b,x,.119,z,.315,.419,.483,12)
  m.drum(0xd4c7af,x,.538,z,.503,.081,.507,12)
  m.drum(0x433126,x,.619,z,.449,.011,.449,12)
}

export function terrace(m: Masonry) {
  paving(m)
  for (const s of [-1,1]) {
    const sides=Array.from({length:10},(_,j)=>[s*14.41,3.82+j*.899])
    sides.push([s*14.276,12.616],[s*13.967,13.225],[s*13.488,13.675],
      [s*12.849,13.965],[s*12.126,14.067],[s*11.18,14.067],[s*10.23,14.067])
    wall(m,sides)
    const arc=Array.from({length:9},(_,j)=>[s*(3.57+j*.884),18.96+.029*(j-2.1)**2])
    wall(m,arc)
    // Upper foundation beds leave clear access to all three doors.
    m.box(0x563f31,s*15.644,.009,1.789,15.27,.056,2.49)
    m.box(ledge,s*15.66,.014,3.101,15.58,.177,.176)
    for(const x of [7.94,23.37])m.box(sandstone,s*x,.006,1.746,.17,.176,2.881)
    for(let i=0;i<3;i++) {
      m.frame(s*10.87,[5.475,8.581,11.729][i],.15*s*(i-1),()=>table(m,(i===0&&s===1)||(i===2&&s===-1)))
    }
    for(const [x,z] of planters) planter(m,s*x,z)
    bin(m,s*8.356,13.455)
    bin(m,s*4.545,54.533)
    bin(m,s*4.26+1.351,205.944)
    m.box(stone,s*14.414,.038,3.891,.673,.633,.674)
    m.box(sandstone,s*14.414,.665,3.891,.74,.091,.741)
  }
}

// Rounded inverted-U stands with spaced commuters on alternating sides.
function bicycle(m: Masonry,color: number, basket: boolean) {
  const black=0x242422, chrome=0xa4a69d
  for (const x of [-.539,.539]) {
    for(const side of [-1,1]) m.frame(x,0,side===1?0:Math.PI,()=>{
      m.arc(black,0,.372,.019,.339,.339,.044,true)
      m.arc(chrome,0,.372,.021,.301,.301,.012,true)
      for (let j=0;j<8;j++) {
        const a=j*Math.PI/8
        const dx=.29*Math.sin(a),dy=.29*Math.cos(a)
        m.bar(0x8e8f85,-dx,.372-dy,dx,.372+dy,.01,.006)
      }
    })
    for (let j=0;j<20;j++) {
      const a=j*Math.PI/10,b=(j+1)*Math.PI/10
      const p=(v:number,z:number):Point=>[.34*Math.cos(v)+x,.372+.34*Math.sin(v),z]
      m.face(black,p(a,.019),p(b,.019),p(b,-.019),p(a,-.019))
    }
    m.contact(x,0,1.226,.334)
  }
  const lines=[
    [-.539,.372,-.186,.834],[-.539,.372,-.063,.341],[-.063,.341,-.186,.834],
    [-.186,.834,.334,.88],[.334,.88,.539,.372],[-.063,.341,.395,.743],
  ]
  for (const [x,y,u,v] of lines) rod(m,color,[x,y,0],[u,v,0],.022,.021,5)
  rod(m,chrome,[-.19,.819,0],[-.22,.976,0],.018)
  m.box(black,-.234,.943,0,.229,.057,.149)
  rod(m,chrome,[.339,.868,0],[.302,1.051,0],.017)
  m.box(chrome,.302,1.046,0,.024,.024,.548)
  for(const s of [-1,1]) {
    m.box(black,.302,1.039,s*.219,.036,.043,.135)
    m.box(black,-.063,.35+s*.129,s*.108,.117,.034,.074)
    rod(m,chrome,[-.063,.35,.047*s],[-.063,.35+s*.129,s*.108],.013)
    m.frame(-.063,s*.039,s>0?0:Math.PI,()=>m.arc(chrome,0,.35,0,.089,.089,.022,true))
  }
  if (!basket) return
  m.box(0x53463a,.576,.777,0,.275,.038,.293)
  for(let i=0;i<3;i++) {
    const y=.82+.057*i
    for(const s of [-1,1]) {
      m.box(0xa17c50,.576,y,s*.148,.302,.043,.019)
      m.box(0x8e6847,.576+s*.136,y,0,.028,.043,.297)
    }
  }
}

export function bicycles(m: Masonry) {
  const paint=[0xb91c2d,0x4e6e77,0xccc4aa,0x252628,0x327e83,0xd08536,0x5b393c]
  for(const side of [-1,1]) for(let i=0;i<7;i++) {
    m.frame(side*(16.026+i*.932),12.891,Math.PI/2,()=>{
      m.contact(0,0,2.25,.64)
      for(const s of [1,-1]) {
        m.drum(iron,s*.406,.034,0,.081,.022,.081,6)
        m.drum(iron,s*.406,.056,0,.026,.644,.026,6)
        for(let j=0;j<3;j++) {
          const p=(a:number):Point=>[(.246+.16*Math.cos(a))*s,.699+.16*Math.sin(a),0]
          rod(m,iron,p(j*Math.PI/6),p((j+1)*Math.PI/6),.028,.028,5)
        }
      }
      rod(m,iron,[-.246,.859,0],[.246,.859,0],.028)
      if(side===-1 ? [0,2,3,6].includes(i):[1,4,5].includes(i)) {
        const yaw=i%2?Math.PI-.095:.052
        m.frame((i%3-1)*.179,i%2?.146:-.173,yaw,()=>bicycle(m,paint[(i+side+1)%7],i%2===0))
      }
    })
  }
}
