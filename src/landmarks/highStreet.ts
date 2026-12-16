import { Group } from 'three'
import type { City } from '../data'
import { contains } from '../navigation'
import { materials, stops } from './highStreet/art'
import { Block, corridor, distance, north, pool, south, type Anchor } from './highStreet/street'
import { pave } from './highStreet/pavement'
import { banner, bench, bin, board, hydrant, patio, planter, pot, rack, shelter, stop, terraces } from './highStreet/furniture'

// Stations distilled from the OSM nodes along High Street. East is positive,
// west negative. Snap to the simulated curb to account for OSM lane widths.
const bins=[2364.5,2281,-2278,2195,2167,2139.7,2109,2088.5,1987,-1975,1971,1964,1955,
  -1926,1910,1903,1892,1849,1804,1794,1775,1740,1719,1683,1668,1638,1530,1492,-1454,1449,
  1436,1433,-1424,1418,-1400,1337,1299,1271,1248,1231,1167,1135,1107,1067,-1061,1036,
  1028,987,-967,926]
const cycles=[
  [2377,1],[-2361,1],[2299,7.85],[2284,1],[2106,1],[2014,8.25],[1982,1],[1974,1],[1968,1],
  [1948,5.15],[1811,1],[1786,1],[-1789,2.45],[1728,1],[1629,1],[1531,7.45],[1500,4.65],
  [1475,7.6],[1442,8.2],[1429,8],[1289,5.25],[1150,4.6],[-1121,5.55],[-1088,3.05],
  [-1080,4.4],[1065,4],[-1035,5.5],[966,1]
]

export function createHighStreet(city:City):Group {
  const group=new Group()
  group.name='North High Street'
  const street=corridor(city)
  if(!street)return group
  const count=6,length=(south-north)/count
  const blocks=Array.from({length:count},()=>new Block())
  const block=(z:number)=>blocks[Math.max(0,Math.min(count-1,Math.floor((z-north)/length)))]
  const frame=(a:Anchor)=>block(a.z).frame(a)
  const {place,road,approach,obstacles}=street
  pave(street,block)

  // Shelters at Lane, the Wexner Center, the Union and Chittenden. Two have
  // full OSM outlines and two are points paired with a platform.
  const shelters=[road(-2277,-1)(3.22),{x:315.21,z:-1696.77,angle:1.475},
    {x:355.62,z:-1457.46,angle:1.437},road(-1209,-1)(3.58)]
  for(const a of shelters) {
    if(!approach.some(l=>distance(a.x,a.z,l)<2.1)) {
      shelter(frame(a))
      obstacles.push({x:a.x,z:a.z,dx:0,dz:0,length2:0,margin:2.04})
    }
  }
  stops.forEach(([station],i)=>{
    const a=place(station,.831,.44,.22,true)
    if(a)stop(frame(a),i)
  })

  const banners:Anchor[]=[]
  for(let i=0;i<city.lamps.length;i+=3){
    const x=city.lamps[i],z=city.lamps[i+1],h=city.lamps[i+2]
    if(z<north||z>south||x<140||x>510)continue
    for(const side of [-1,1]) {
      const {x:curb,angle}=road(z,side)(0)
      const d=(x-curb)*side
      if(d<.05||d>4||banners.some(b=>Math.hypot(x-b.x,z-b.z)<18))continue
      if(approach.some(l=>distance(x,z,l)<.61))continue
      banners.push({x,z,angle})
      banner(frame({x,z,angle}),h,false)
    }
  }
  // Where no tall lamp is present, a narrow unlit banner standard fills the
  // gap without duplicating the street lights or their night-time light pools.
  for(const s of [2327,-2242,2173,-2078,2030,-1964,1901,-1862,1827,-1770,1720,
    -1699,1641,-1604,1573,-1524,1497,-1464,1432,-1393,1360,-1336,1281,-1244,1219,
    -1160,1139,-1104,1074,-1037,1009,-974,933]) {
    const a=road(-Math.abs(s),Math.sign(s))(.89)
    if(banners.some(b=>Math.hypot(a.x-b.x,a.z-b.z)<26))continue
    const p=place(s,.91,.36,.18)
    if(!p)continue
    banners.push(p)
    banner(frame(p),5.55,true)
  }

  const midway=city.venues?.find(v=>v.building==='a793363630'&&v.name==='Midway on High')?.front
  if(midway){
    terraces(block(midway[1]),midway)
    const [x,z,nx,nz]=midway
    for(const side of [-1,1])obstacles.push({
      x:x+nx*2.77+nz*4.62*side,z:z+nz*2.77-nx*4.62*side,dx:0,dz:0,length2:0,margin:3.45
    })
  }
  for(const [s,gap] of [[1516,3.85],[1805,2.83],[1100,4.67],
    [1124,4.8],[1053,5.46],[1010,4.32],[979,5.15],[-1098,4.46],[-1032,4.66],[-1054,4.25]]) {
    const a=place(s,gap,2.8,1.31)
    if(a)patio(frame(a),s%2?0xb22339:0x20514a)
  }
  for(const [s,gap] of cycles) {
    const a=place(s,gap,1.871,.348)??(gap>1?place(s,1,1.871,.348):null)
    if(a)rack(frame(a),s%3===0?0:s%2?0xbe2632:0x3095ae)
  }
  for(const s of [-2147,-2076,2072,2066,-1689,-1423,-1416,-1412,-1407,-1400,1019,-968,920]) {
    const a=place(s,s<0?5.47:1.05,1.91,.405)
    if(a)bench(frame(a))
  }
  for(const s of [2267,2223,2127,-2062,-1954,1857,1747]){
    const a=place(s,.72,.56,.28)
    if(a)hydrant(frame(a))
  }
  for(const s of bins){
    const a=place(s,.77,.78,.39)
    if(a)bin(frame(a))
  }
  for(const s of [2316,-2307,2251,2203,-2175,2144,2118,-2020,1988,-1902,1831,1791,-1745,
    1711,1651,1628,1598,1571,1542,1511,1494,-1481,1460,1430,1418,1403,-1394,1374,1354,
    1328,1308,1288,-1272,1252,1222,-1201,1177,1148,-1128,1108,1073,-1057,1041,1021,-997,
    982,963,-943,929]){
    const a=place(s,.91,1.716,.388)
    if(a)planter(frame(a),s)
  }
  for(const s of [2302,1792,1573,1372,1104,-1093,956]) {
    const a=place(s,1.19,.86,.43)
    if(a)board(frame(a),[2302,1104,-1093,956].includes(s)?15:14)
  }

  // Add a soft cast from the backlit fascias. Between adjacent businesses,
  // fit a planter only where the actual facade and pedestrian clearances allow.
  for(const side of [-1,1]) {
    const fronts=(city.venues??[]).flatMap(v=>v.front?[v.front]:[])
      .filter(([x,z,nx])=>z>north&&z<south&&nx*side<-.92&&Math.abs(x-road(z,side)(0).x)<10)
      .sort((a,b)=>a[1]-b[1])
    for(const [i,[x,z,nx,nz,w]] of fronts.entries()){
      const angle=Math.atan2(nx,nz)
      frame({x,z,angle}).shadow(0,.79,Math.min(8,w*1.21),3.84,pool)
      if(!i)continue
      const [q,h,m,n,width]=fronts[i-1]
      const separation=Math.hypot(x-q,z-h)
      const free=separation-(w+width)/2
      if(free<.76||free>4.5||nx*m+nz*n<.993||Math.abs((q-x)*nx+(h-z)*nz)>.47)continue
      const dx=(q-x)/separation,dz=(h-z)/separation
      const u=x+dx*(w+free)*.5+nx*.615,v=z+dz*(w+free)*.5+nz*.615
      if(street.doors.some(p=>distance(u,v,p)<.45)||street.other.some(p=>distance(u,v,p)<.82))continue
      if(street.paths.some(p=>distance(u,v,p)+p.margin<1.29))continue
      if(street.high.some(p=>distance(u,v,p)<.9)||obstacles.some(p=>distance(u,v,p)<.72))continue
      if(street.blocks.some(b=>contains(b,u,v,.35)))continue
      pot(frame({x:u,z:v,angle}),i+80)
      obstacles.push({x:u,z:v,dx:0,dz:0,length2:0,margin:.4})
    }
  }

  const mat=materials()
  blocks.forEach((b,i)=>{
    const z=north+(i+.5)*length
    group.add(b.finish(mat,road(z,1)(-8).x,z))
  })
  return group
}
