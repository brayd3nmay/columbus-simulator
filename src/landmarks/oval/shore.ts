import { random } from '../../data'
import type { Point, Site } from '../wexner/structure'
import { Masonry } from './masonry'
import { Rushes } from './rushes'

// Match the simplified ring drawn by terrain for OSM a60344098. Outward
// normals are interpolated at bends to keep the underwater skirt continuous.
export const pond:Site[]=[
  [-251,-1419.1],[-249.4,-1433.3],[-248.4,-1438],[-246.7,-1442.9],[-243.3,-1446.6],[-239.7,-1448.5],
  [-233.8,-1449.6],[-228,-1451.5],[-210.2,-1452.4],[-205.8,-1453.5],[-201,-1455.5],[-189.2,-1462.7],
  [-183.4,-1466.8],[-177.3,-1472.2],[-174.6,-1471.4],[-171.2,-1471.3],[-168.1,-1471.8],[-166.1,-1472.8],
  [-163.4,-1472.3],[-156,-1468.4],[-154,-1466.1],[-153.7,-1464.7],[-152.2,-1464.7],[-152,-1462.4],
  [-153.9,-1462.2],[-153.8,-1457.6],[-154.2,-1455.5],[-152.9,-1455.1],[-153.6,-1452],[-156.9,-1443.1],
  [-161,-1436.6],[-163.4,-1434.5],[-166.6,-1432.8],[-179.2,-1431.1],[-186.4,-1430.7],[-207.3,-1430.5],
  [-212.4,-1429.7],[-219.9,-1427.1],[-230.3,-1424.5],[-240.4,-1421],[-245.9,-1418.1],[-249.6,-1414.4],
  [-250.6,-1414.2],[-251.5,-1415],[-251.6,-1417.3],
]

const tau = 2*Math.PI

// The two willow trunks remain physical barriers. Branches fork before the
// crown and support curved, wind-animated sprays of leaves.
function willow(m: Masonry, plants: Rushes, x: number, z: number, height: number, rng:()=>number) {
  const size=height/10
  const center:Point=[x,0,z]
  const point=(a:number,d:number,y:number):Point=>[x+Math.sin(a)*d*size,y*size,z+Math.cos(a)*d*size]
  function limb(from:Point,to:Point,r:number,t:number) {
    const n=r>.29 ? 17:6
    const ring=(p:Point,i:number,w:number):Point=>{
      const a=i*tau/n
      const radius=w*size*(1+.066*Math.sin(a*7)+.052*Math.cos(a*3))
      return [p[0]+Math.sin(a)*radius,p[1],p[2]+Math.cos(a)*radius]
    }
    for(let i=0;i<n;i++) {
      const col=[0x574536,0x705941,0x493c30,0x624b36,0x785f47][i%5]
      m.face(col,ring(from,i,r),ring(from,i+1,r),ring(to,i+1,t),ring(to,i,t),.68)
    }
  }
  const fork=point(.8,.241,3.1)
  limb(center,point(0,0,.62),.681,.486)
  limb(point(0,0,.62),fork,.486,.32)
  for(let i=0;i<7;i++) {
    const a=i*tau/7
    const tip=point(a,1.297+.177*Math.sin(5*a),-.041)
    const l=point(a-.488,.452,.01), r=point(a+.481,.452,.01)
    const top=point(a,.439,.832)
    m.face(0x5d4634,l,tip,top,undefined,.47)
    m.face(0x69523c,tip,r,top,undefined,.52)
  }
  m.contact(x,z,3.78,3.78)
  for(let i=0; i<12; i++) {
    const a=i*2.4, d=1.27+rng()*1.31, h=5.583+rng()*1.822
    const elbow=point(a,d*.59,(h+3)*.5)
    const crown=point(a-.326,d,h)
    limb(fork,elbow,.241,.173)
    limb(elbow,crown,.177,.111)
    for(let j=-1; j<=1; j++) {
      const b=a+.47*j+rng()*.176
      const top=h+.87+rng()*1.247
      const twig=point(b,d+.79,top)
      limb(crown,twig,.094,.019)
      if(j===0) {
        const tuft=point(b,.694,8.841+.25*Math.sin(i*2.31))
        plants.frond(...tuft,b,2.63*size,2.96*size,3.78*size)
        plants.frond(...tuft,b+.63,1.948*size,2.452*size,3.136*size)
      }
      for(let k=0;k<3;k++) {
        const base=k===0 ? crown : twig
        const drop=Math.max(1,(k===0 ? h-1.69 : top-1.944)-rng()*2.59)
        plants.frond(...base,b+(rng()-.5)*1.484,size*(1.25+rng()*1.44),size*(2.145+rng()),drop*size)
      }
    }
  }
}


export function shore(m:Masonry) {
  const rng=random(98533)
  const plants=new Rushes()
  const pick=(a:number[])=>a[Math.floor(rng()*a.length)]
  const normals=pond.map((_,i):Site=>{
    const [x,z]=pond[(i+pond.length-1)%pond.length], [u,v]=pond[(i+1)%pond.length]
    const len=Math.hypot(u-x,v-z)
    return [(v-z)/len,(x-u)/len]
  })

  function rock(x:number,y:number,z:number,r:number) {
    const color=pick([0x83745d,0x958d7b,0x9e9277,0xa99579,0x645d4b])
    const h=r*(.37+rng()*.54), a=rng()*tau
    const edge=(i:number,t:number,dy:number):Point=>[x+r*t*Math.cos(a+i*tau/5),y+h*dy,z+r*t*.79*Math.sin(a+i*tau/5)]
    for (let i=0;i<5;i++) {
      const u=edge(i,.681,.692),v=edge(i+1,.681,.692)
      m.face(color,edge(i+1,1,-.6),edge(i,1,-.6),u,v,.51)
      m.face(color,v,u,[x+r*.14,y+h,z],undefined,.8)
    }
  }

  let along=0
  for(let i=0;i<pond.length;i++) {
    const j=(i+1)%pond.length
    const [x,z]=pond[i], [u,v]=pond[j]
    const length=Math.hypot(u-x,v-z), n=Math.ceil(length/.854)
    const [a,b]=normals[i],[c,d]=normals[j]
    const p=(t:number,r:number,h:number):Point=>[
      x+(u-x)*t+r*(a+(c-a)*t),h,z+(v-z)*t+r*(b+(d-b)*t),
    ]
    for(let k=0;k<n;k++) {
      const l=k/n,t=(k+1)/n
      const out=.96+Math.sin(along*.649)*.251
      if ((i>=13&&i<17)||(i===0&&k<2)||i>=41) continue
      const bank=pick([0x716047,0x746343,0x82714c,0x766448])
      const rows=[[-1.57,-1.224],[-.673,-.413],[.14,.058],[1.214,.044],[2.06,-.099]]
      for(let h=0;h<rows.length-1;h++) {
        const [r,y]=rows[h],[s,w]=rows[h+1]
        m.face(h<2 ? bank : 0x676331,p(l,r,y),p(t,r,y),p(t,s,w),p(l,s,w),h<2 ? .536 : .84)
      }
      if (rng()<.56) {
        const r=rng()*.81-.49
        const [rx,,rz]=p(l,r,0)
        rock(rx,Math.min(.044,r*.73),rz,.173+rng()*.221)
      }
      // Streaks of low iris foliage alternate with taller stands of rushes.
      const band=Math.sin(along*.334)+Math.sin(along*.742)
      const count=band<-.82 ? 2 : 5
      for(let f=0;f<count;f++) {
        const r=(f===0 ? -.811 : -.425)+rng()*out
        const tile=band>.761 && rng()<.57 ? 1 : rng()<.817 ? 0 : 2
        const height=(tile===1?1.15:.636)*(.67+rng()*.736)
        plants.plant(tile,...p(l+rng()/n,r,Math.min(.01,r*.752)-.114),.533+rng()*.492,height)
      }
      // Perennial beds on the dry side of the revetment.
      const bed=Math.sin(along*.481+1.3)+.47*Math.sin(along*.827)
      for(let f=0; f<3; f++) {
        const r=(.866+rng()*1.038)*out
        const type=bed<-.72 ? 4 : bed>.787 ? (i<29 ? 6 : 5) : pick([0,3,3,3])
        const size=.631+rng()*.48
        plants.plant(type,...p(l+rng()/n,r,-.066),size*1.148,size*(type===4?.976:.724))
      }
      along+=length/n
    }
  }

  // Layered beds flank the paths while leaving the open grass between them.
  const bed=(x:number,z:number,w:number,d:number,n:number,types:number[],scale=1)=>{
    for(let j=0;j<n;j++){
      const a=j*2.39996, r=Math.sqrt(rng()), h=scale*(.59+rng()*.553)
      plants.plant(pick(types),x+Math.sin(a)*w*r,-.123,z+Math.cos(a)*d*r,h*1.363,h)
    }
  }
  bed(-171,-1486,9.8,3.56,134,[3,3,3,4,5],.76)
  bed(-185,-1479,4.2,2.19,42,[0,3,4])
  bed(-158,-1482,2.64,2.49,42,[3,4,6])
  bed(-160,-1417,4.4,1.32,29,[3,3,6])
  bed(-165,-1414.1,2.93,1.58,24,[4,6,6])
  bed(-171,-1425,3.35,1.149,33,[3,6,5])
  bed(-186.4,-1427.21,6.05,1.165,54,[4,4,3,5],.85)
  bed(-202.1,-1427.81,6.7,1.183,51,[3,5],.686)
  bed(-198.99,-1411.91,3.134,.789,31,[3,3,5],.93)
  bed(-209.94,-1410.11,2.944,.644,24,[3,4,4],.91)
  bed(-193.79,-1408.11,.917,2.627,15,[0,4,3],.856)
  bed(-250.83,-1419.95,.44,1.31,13,[1,0,3],.731)
  bed(-224.23,-1407.62,5.722,.72,36,[3,3,6],.97)
  bed(-229.1,-1446.23,6.273,1.227,64,[3,3,4,6])
  bed(-218,-1455.73,9,1.873,72,[3,0,4])
  bed(-151,-1439.8,1.01,2.254,19,[3,4])
  for(const x of [-141,-129.5]) bed(x,-1443,3.981,2.575,87,[3,3,4],1.226)
  for(const x of [-145.3,-123.8]) bed(x,-1431.57,1.34,4.23,42,[3,4,3])
  willow(m,plants,-180,-1473.6,12.9,rng)
  willow(m,plants,-174.1,-1429.2,8.24,rng)
  return plants.mesh()
}
