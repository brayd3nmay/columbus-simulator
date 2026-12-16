import { shore } from './shore'
import { browning } from './browning'
import { overlookPanel } from './overlook'
import { readers } from './readers'
import { Masonry, brick, iron, ledge, rubble, stone, trim, type Paint } from './masonry'
import { prism, type Point, type Site } from '../wexner/structure'

const fence: Paint = {color: 0x26272b,finish:'ironwork'}
const cobbles: Paint = {color: 0xd7c4ad,finish:'pavers'}
const weathered: Paint = {color: 0x867565,finish:'rubble'}

function segments(m: Masonry, points: Site[], fn: (length: number, i: number) => void) {
  for (let i=1; i<points.length; i++) {
    const [x,z] = points[i-1], [u,v] = points[i]
    m.frame((x+u)/2,(z+v)/2,Math.atan2(z-v,u-x),()=>fn(Math.hypot(u-x,v-z),i))
  }
}

function rail(m: Masonry, w: number, y: number, z = 0) {
  for (const dy of [0,.78,1]) m.box(iron,0,y+dy,z,w+.032,dy===1 ? .056 : .029,.061)
  const count = Math.ceil(w/2.55)
  for (let j=0;j<=count;j++) m.box(iron,(j/count-.5)*w,y,z,.066,1.108,.08)
  m.face(fence,[-w/2,y,z],[w/2,y,z],[w/2,y+1,z],[-w/2,y+1,z])
}

// Lake Edge Terrace. The lip, rock-faced grotto, and deck all have to remain level.
function grotto() {
  const m = new Masonry()
  const rim: Site[] = [[-166.2,-1475.92],[-166.14,-1472.81],[-168.06,-1471.84],
    [-171.2,-1471.3],[-174.6,-1471.38],[-177.32,-1472.25],[-177.48,-1475.99]]
  prism(m,[...rim,[-177.69,-1481],[-166.21,-1481]],stone,cobbles,-2.23,2.303)
  segments(m,rim,w=>{
    m.box(stone,0,-2.1,0,w+.093,2.14,.378)
    m.box(ledge,0,-.193,0,w+.127,.089,.523)
    m.box(trim,0,.027,0,w+.149,.138,.492)
    rail(m,w,.165)
  })
  m.frame(-171.81,-1480.66,-.026,()=>{
    const top = (x: number) => 1.02+2.18*Math.cos(Math.min(1,Math.abs(x)/8.33)*Math.PI/2)**2
    for (let i=-13; i<14; i++) {
      const x = i*.67, n = x+.67, y = top(x), t = top(n)
      const edge = (u:number, h:number, z:number):Point=>[u,h,z+.012*u*u]
      m.face(stone,edge(x,-.49,0),edge(n,-.49,0),edge(n,t,0),edge(x,y,0),.73,x,-.49)
      m.face(stone,edge(n,-.49,-.62),edge(x,-.49,-.62),edge(x,y,-.62),edge(n,t,-.62))
      m.face(trim,edge(x,y,.036),edge(n,t,.036),edge(n,t+.154,.036),edge(x,y+.154,.036))
      m.face(ledge,edge(x,y+.154,.036),edge(n,t+.154,.036),edge(n,t+.154,-.64),edge(x,y+.154,-.64))
    }
    m.panel(weathered,0,.079,.103,4.27,.554)
    m.arc(weathered,0,.632,.107,2.135,2.274)
    m.arc(0x64534b,0,.632,.134,2.158,2.306,.103)
    m.arc(trim,0,.632,.159,2.414,2.54,.263)
    for (let i=1;i<16;i++) {
      const a = i*Math.PI/16, c = Math.cos(a), s = Math.sin(a)
      m.bar(ledge,c*2.16,.63+s*2.31,c*2.417,.63+s*2.538,.178,.024)
    }
    m.box(0xe3c699,0,2.853,.147,.34,.459,.298)
    m.box(ledge,0,.067,.594,4.95,.28,1.26)
    m.box(0x628293,0,.346,.605,4.464,.03,.879)
    m.box(0x77523b,0,1.616,.213,.232,.189,.466)
    for(let i=0; i<10; i++) {
      const t=i*.1, u=t+.1
      const stream=(f:number,side:number):Point=>[side*(.07-.048*f),1.687-1.31*f*f,.427+.367*f]
      m.face(i%3 ? 0xa2cdc9 : 0xc5e1de,stream(u,-1),stream(u,1),stream(t,1),stream(t,-1))
    }
    m.drum(0x94b6bf,0,.372,.803,.236,.006,.23,12)
    m.drum(0xc3dfdb,0,.377,.803,.135,.005,.129,12)
    for (const s of [-1,1]) {
      m.box(trim,s*2.258,.17,.182,.245,.465,.164)
      m.uplight(s*1.05,.258,.191,2.356,2.82)
    }
  })
  // Black slatted lounge chairs face the fountain from the north shore.
  for(const [x,z,a] of [[-176.11,-1473.65,-.151],[-174.96,-1473.26,-.15],
    [-171.94,-1472.92,-.47],[-170.91,-1472.964,-.221],[-167.94,-1474.23,-.817]]) {
    m.frame(x,z,a,()=>{
      m.contact(0,-.12,1.769,1.858,.084)
      for (const s of [-1,1]) for(const a of [-1,1]) {
        m.frame(.29*s,0,a*Math.PI/2,()=>{
          m.bar(iron,-.313*a,.072,.341*a,.466,0,.035)
          m.bar(iron,.324*a,.072,-.263*a,.341,0,.035)
          m.bar(iron,.34*a,.466,.791*a,1.041,0,.041)
        })
      }
      for(const v of [-.324,.313]) m.box(iron,0,.074,v,.597,.027,.034)
      for (let i=0; i<8; i++) {
        m.box(iron,0,.346+i*.017,.263-i*.084,.642,.027,.051)
        m.box(iron,0,.529+i*.072,-.394-i*.056,.644,.039,.043)
      }
    })
  }
  const group=m.build('Lake Edge Terrace',0,0,0,744)
  group.userData.elevationAnchor=[-172,-1475]
  return group
}

function overlook(m: Masonry) {
  const curve:Site[] = [[-180.36,-1501.39],[-180.36,-1498.48],[-182.24,-1496.69],[-180.9,-1495.23],
    [-178.9,-1493.78],[-176.1,-1492.66],[-173.63,-1492.24],[-171.56,-1492.2],[-170.05,-1492.35],
    [-168.8,-1492.68],[-166.59,-1493.64],[-164.61,-1495.24]]
  segments(m,curve,(w,i)=>{
    m.box(stone,0,-.762,0,w+.14,.893,.699)
    m.box(trim,0,.102,0,w+.137,.139,.748)
    rail(m,w,.239)
    if (i>2) m.box(cobbles,0,-.071,-1.284,w+.45,.136,2.31)
    if(i%3===0) {
      m.box(stone,-w/2,.232,0,.459,1.168,.477)
      m.box(trim,-w/2,1.38,0,.543,.102,.577)
    }
  })
  // The curved flight to the lower footpath, w50058189, runs up the east slope.
  const stair:Site[] = [[-152.41,-1480.39],[-152.57,-1482.23],[-153.07,-1484.54],[-153.92,-1486.75],
    [-155.25,-1488.7],[-156.43,-1490.14],[-158.19,-1491.88],[-161.34,-1494.38],[-164.71,-1496.94]]
  const sides=stair.map((_,i): Site=>{
    const [x,z]=stair[Math.max(0,i-1)], [u,v]=stair[Math.min(i+1,stair.length-1)]
    const d=1.81/Math.hypot(x-u,z-v)
    return [(z-v)*d,(u-x)*d]
  })
  const bank=(i:number,s:number):Site=>[stair[i][0]+s*sides[i][0],stair[i][1]+s*sides[i][1]]
  for (const sign of [-1,1]) {
    const points=stair.map((_,i)=>bank(i,sign))
    segments(m,points,w=>{
      m.box(stone,0,-.396,0,w+.107,.673,.259)
      m.box(iron,0,1.146,0,w+.058,.052,.063)
    })
    for(const [x,z] of points) m.box(iron,x,.271,z,.055,.913,.055)
  }
  // Share the same vertices between flights so no gaps open up on the bends.
  for(let i=1; i<stair.length; i++) {
    const [x,z]=stair[i-1], [u,v]=stair[i]
    const n=Math.round(Math.hypot(u-x,v-z)/.55)
    const p=(j:number,s:number,h:number):Point=>{
      const [a,b]=bank(i-1,s), [c,d]=bank(i,s)
      return [a+(c-a)*j/n,h,b+(d-b)*j/n]
    }
    for (let j=0; j<n; j++) {
      const a=p(j,1,.174), b=p(j,-1,.174)
      m.face(0xd7cdb9,a,p(j+1,1,.043),p(j+1,-1,.043),b)
      m.face(ledge,p(j,-1,-.104),p(j,1,-.104),a,b)
    }
  }

  for(const x of [-178.64,-167.03]) for(let j=0;j<3;j++) m.box(ledge,x,-.142,-1501.24+j*.491,3.16,.276,.488)
}

function neilPavilion() {
  const m=new Masonry()
  // The little stone culvert and open black pergola on Neil Avenue.
  m.frame(-251.33,-1417.63,Math.PI/2+.132,()=>{
    m.box(rubble,0,-3.1,-3.271,12.552,3.166,6.542)
    m.box(trim,0,-.16,-3.271,12.755,.252,6.682)
    m.panel(0x21303b,0,-2.836,.116,2.75,1.132)
    m.arc(0x21303b,0,-1.701,.119,1.375,.902)
    m.arc(stone,0,-1.701,.147,1.65,1.177,.273)
    for (let j=-5;j<=5;j++) {
      const h=.922+.912*Math.sqrt(1-(j*.182)**2)
      m.box(0x16191b,j*.245,-2.753,.154,.042,h+.129,.043)
    }
    rail(m,12.17,.108,-.101)
    for(const side of [-1,1]) m.frame(side*6.02,-2.493,Math.PI/2,()=>rail(m,4.784,.108))
    for(const x of [-6.02,-2.348,2.348,6.02]) {
      m.box(stone,x,-2.847,-.021,.736,4.084,.426)
      m.box(trim,x,1.224,-.021,.878,.146,.521)
      for (const z of [-.79,-4.534]) m.box(iron,x,.079,z,.189,2.976,.173)
      m.box(iron,x,3.056,-2.66,.181,.247,4.65)
    }
    for (const z of [-.79,-2.66,-4.534]) m.box(iron,0,2.956,z,12.4,.268,.227)
    for(let i=-18;i<=18;i++) m.box(iron,i*.343,3.319,-2.66,.139,.144,4.697)
  })
  const group=m.build('Neil Avenue Overlook',0,0,0,744)
  group.userData.elevationAnchor=[-257.8,-1418]
  return group
}

function adirondack(m: Masonry) {
  const red = 0xc02234
  m.contact(0,0,1.633,1.424)
  for (const s of [-1,1]) {
    m.box(0x9c1a26,s*.315,-.032,.198,.092,.636,.104)
    m.box(0x981c26,s*.315,-.032,-.372,.096,.346,.101)
    m.box(0xe43b46,s*.34,.58,.05,.148,.048,.736)
  }
  for (let i=-2;i<=2;i++) {
    const t=.991-.022*i*i, x=i*.115, l=x-.052, r=x+.052
    m.box(red,0,.339+i*.022,i*.099,.556,.047,.088)
    for(const side of [1,-1]) {
      const a=side>0 ? l : r, b=side>0 ? r : l
      m.face(red,[a,.293,-.185],[b,.293,-.185],[b,t,-.426],[a,t,-.426],.62)
    }
  }
  m.box(0x971c23,0,.764,-.371,.627,.092,.065)
}

function southBank(m: Masonry) {
  // The curved bench row below Pomerene, and scarlet Adirondacks east of the fork.
  segments(m,[[-215.35,-1418.74],[-213.32,-1419.61],[-210.28,-1420.48],[-206.7,-1421.24],
    [-202.74,-1421.57],[-198.4,-1421.57],[-195.15,-1421.32]],w=>{
    m.contact(0,0,w*1.73,1.487)
    for (const s of [-.38,0,.38]) m.box(iron,s*w,-.094,0,.06,.566,.398)
    for (let j=0; j<4; j++) {
      m.box(iron,0,.43,j*.126-.19,w-.065,.042,.104)
      m.box(iron,0,.507+j*.094,.193,w-.065,.065,.048)
    }
  })
  segments(m,[[-219.09,-1411.48],[-217.91,-1411.68],[-214.64,-1413.43],[-211.58,-1414.69],[-208.33,-1415.65],
    [-204.52,-1416.3],[-200.54,-1416.51],[-196.5,-1416.5],[-192.36,-1415.53],[-190.31,-1415.77]],w=>{
    m.box(brick,0,-.67,0,w+.133,.973,.409)
    m.box(ledge,0,.279,0,w+.139,.118,.481)
    m.box(iron,0,.927,0,w,.054,.062)
    const n = Math.ceil(w/.206)
    for(let j=0;j<n;j++) m.box(iron,w*(j/n-.5),.377,0,.026,.574,.033)
    m.box(brick,-w/2,-.202,0,.455,1.27,.456)
    m.box(trim,-w/2,1.061,0,.571,.143,.571)
  })
  // Brick planters and the short flight from the lawn to the Pomerene patio.
  const beds:Site[][]=[
    [[-213.02,-1408.24],[-206.05,-1409.34],[-206.51,-1412.47],[-210.39,-1411.3],[-213.65,-1409.98],[-213.02,-1408.24]],
    [[-203.04,-1412.97],[-202.57,-1409.96],[-195.83,-1410.84],[-196.09,-1412.66],[-199.96,-1413.07],[-203.04,-1412.97]],
  ]
  for(const ring of beds) segments(m,ring,w=>{
    m.box(brick,0,-.241,0,w+.075,.64,.217)
    m.box(trim,0,.377,0,w+.167,.071,.271)
  })
  m.frame(-204.83,-1411.472,.151,()=>{
    for(let j=-2;j<3;j++) m.box(ledge,0,-.086,j*.609,3.161,.213,.597)
  })
  const seating:Site[]=[[-169.95,-1414.9],[-167.12,-1417.12],[-164.04,-1418.91],[-160.45,-1420.29]]
  segments(m,seating,(w,i)=>{
    m.box(cobbles,0,-.122,0,w+.134,.163,1.509)
    const n=i===1?3:4
    for (let j=0; j<n; j++) m.frame(w*((j+.5)/n-.5),.114,Math.PI,()=>adirondack(m))
  })
}

export function hollow() {
  const m = new Masonry()
  browning(m)
  overlook(m)
  southBank(m)
  const plants=shore(m), panel=overlookPanel(m)
  const group = m.build('Mirror Lake Hollow',0,0,0,811)
  group.add(grotto(),neilPavilion(),plants,panel,readers())
  return group
}
