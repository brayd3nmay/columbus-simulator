import { bay, between, type Point } from './geometry'
import type { Finishes } from './finishes'
import { gateNumber, signUV, type Sign } from './signage'
import { ribbonHeight, scoreUV } from './scoreboards'
import { turfLength, turfWidth } from './artwork'
import { southSuites } from './southSuites'

// Each cross section joins the OSM inside edge of the bowl to the outermost gallery.
// The upper decks stop short of the last four bays at the north rotunda.
const sections = [
  [0,-73.25, 0,-145],       [7,-72, 22,-143],
  [14,-68, 42.8,-136],      [22,-65, 59,-126],
  [27,-61, 73.4,-112],      [30,-55, 84.4,-96],
  [32,-48, 92.5,-78],       [34,-38, 98.6,-60],
  [36,-26, 102,-41],        [36.7,-15, 104,-21],
  [37,0, 104.5,-1],         [36.9,16, 104.3,19],
  [36,32, 103,39],          [33.9,49, 100.4,59],
  [30.5,66.5, 96.9,78.9]
]

type Ray = (distance: number, y: number) => Point
export const last = (sections.length-1)*2

export function horseshoe(index: number): Ray {
  const n = Math.abs(index)/2
  const lo = sections[Math.floor(n)], hi = sections[Math.ceil(n)]
  const [x,z,X,Z] = lo.map((v,i) => v+(hi[i]-v)*(n % 1))
  const sign = index < 0 ? -1 : 1
  return (t,y) => [sign*(x+(X-x)*t), y, z+(Z-z)*t]
}

export function south(index: number): Ray {
  const x = index / 8
  return (t,y) => [
    x*(30.5 + t*40.5 + Math.sin(t*Math.PI)*8),
    y,
    66.5 + (71.2 - Math.max(0,Math.abs(x)-.5)*18)*t
  ]
}

function span(a: Point,b: Point) {
  return Math.hypot(a[0]-b[0],a[2]-b[2])
}

/** Handrails follow the rake of the steps, with a gap at the cross aisle. */
function aisle(f: Finishes,base: Point,tip: Point) {
  const w=span(base,tip)
  const x=(base[2]-tip[2])/w, z=(tip[0]-base[0])/w
  const post=(t: number,h: number,r=0): Point=>{
    const p=between(base,tip,t)
    return [p[0]+x*r,p[1]+h,p[2]+z*r]
  }
  const silver=0xc2bdaf
  const segments=Math.ceil(w/8.1)
  for(let j=0;j<segments;j++){
    const a=(j+.055)/segments, b=(j+.945)/segments
    f.stone.quad(post(a,.89),post(b,.89),post(b,.964),post(a,.964),silver)
    f.stone.quad(post(a,.96,-.038),post(b,.96,-.038),post(b,.96,.038),post(a,.96,.038),silver)
    for(const t of [a,(a+b)/2,b]){
      f.stone.quad(post(t,0,-.034),post(t,0,.034),post(t,.95,.034),post(t,.95,-.034),silver)
      f.structure.quad(post(t-.002,0),post(t+.002,0),post(t+.002,.9),post(t-.002,.9),silver)
    }
  }
}

function rows(f: Finishes, index: number, a: Ray, b: Ray, count: number, start: number, end: number,
              low: number, high: number) {
  const depth = (end-start)/count, step = (high-low)/count
  const left = index % 2 === 0
  // An aisle straddles each pair of seating sections, including their stepped risers.
  const extent = .49 / span(a(start,0),b(start,0))
  const l = left ? extent : 0, r = left ? 0 : extent
  const width = span(a(end,0),b(end,0)) / 20
  const u = Math.abs(index) * .911
  for (let i=0; i<count; i++) {
    const t = start + depth*i, y = low+step*i
    const A = a(t,y), B = b(t,y), C = b(t+depth,y), D = a(t+depth,y)
    const frontL = between(A,B,l), frontR = between(B,A,r)
    const backL = between(D,C,l), backR = between(C,D,r)
    const inShadow = (i>count-8 && count===31) || (start>.4 && i>count-10 && index<-13)
    const seats = inShadow ? f.shadedSeats : f.crowd
    seats.quad(frontL,frontR,backR,backL,inShadow ? 0x9a8599 : 0xffffff,[u,i/32,u+width,(i+1)/32])
    seats.quad(backL,backR,[backR[0],y+step,backR[2]],[backL[0],y+step,backL[2]],
      inShadow ? 0x855359 : 0xbb9f9b,[u,i/32,u+width,(i+1)/32])
    if (!inShadow) {
      const L = between(frontL,backL,.33), R = between(frontR,backR,.33)
      const v = ((i*7+index*3)%16)/16
      const offset = u + i*.4633
      f.fans.quad(L,R,[R[0],y+1.37,R[2]],[L[0],y+1.37,L[2]],0xffffff,
        [offset,v,offset+span(L,R)/16,v+1/16])
    }
    if ((i*17+index*41)%9===0) {
      const [x,,z] = between(frontL,frontR,(Math.sin(183*index+7*i)+1)*.48)
      const phone = bay(x,z,Math.atan2(-x,-z))
      const seed=(Math.imul(1009*i+index,73856093)>>>0)&0xffffff
      f.flashes.panel(phone,0,y+.89,.09,2.13,2.13,seed)
      f.flashes.panel(phone,0,y+.89,.095,.63,.63,seed)
    }
  }
  const from = left ? a : b, to = left ? b : a
  const y = low + .06, Y = high + .06
  if(left)aisle(f,from(start,y),from(end,Y))
  f.stone.quad(from(start,y),between(from(start,y),to(start,y),extent),
    between(from(end,Y),to(end,Y),extent),from(end,Y),0xd7c9ba)
}

function portal(f: Finishes,a: Ray,b: Ray,t: number,y: number,section: number,reverse: boolean) {
  const [x,,z] = a(t,y)
  const [X,,Z] = b(t,y)
  const face = bay((x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x)+(reverse?Math.PI:0))
  f.structure.box(face,0,y-.3,0,3.3,2.6,2.8,0x999392)
  f.steel.box(face,0,y-.08,0,2.6,2.1,3.12,0x292734)
  f.stone.box(face,0,y+1.15,0,3.6,.19,3.38,0xe0d2b8)
  f.suites.box(face,0,y+.82,0,1.55,.12,3.18,0xffedd8)
  f.structure.panel(face,0,y+1.26,1.73,1.55,.65,0x252433)
  gateNumber(f.lettering,section,face,0,y+1.26,1.76,1.08)
  for(const s of [-1,1]){
    f.stone.panel(face,s*1.37,y-.18,1.52,.13,2.52,0xe2d7be)
    f.structure.panel(face,s*.95,y+.38,1.59,.19,.84,0xab1528)
    f.stone.panel(face,s*1.59,y+1.63,1.64,.08,.87,0xbdb7aa)
  }
  f.stone.panel(face,0,y+2.07,1.64,3.27,.08,0xdbd8c9)
  f.halo.panel(face,0,y+.78,1.67,3.34,1.18,0x995828)
}

function seating(f: Finishes, index: number, a: Ray, b: Ray, short: boolean, reverse=false) {
  const { structure, stone, red, steel } = f
  const section=reverse
    ? (index<0 ? 31+2*Math.floor((index+8)/2) : 38-2*Math.floor(index/2))
    : (index<0 ? 1+2*Math.floor((-index-1)/2) : 2+2*Math.floor(index/2))
  const band=(key: Sign|'score',t: number,y: number,h: number,span: number)=>{
    const u=(index%span+span)%span/span
    const left=reverse?b:a, right=reverse?a:b
    const start=reverse?1-u-1/span:u
    const uv=key==='score'?scoreUV(start,start+1/span):signUV(key,start,start+1/span)
    const batch=key==='score'?f.screen:f.lettering
    batch.quad(left(t,y),right(t,y),right(t,y+h),left(t,y+h),0xffffff,uv)
  }
  const strip = (batch: typeof stone, t: number, y: number, u: number, Y: number, color: number) => {
    batch.quad(a(t,y),b(t,y),b(u,Y),a(u,Y),color)
  }
  strip(structure,0,.05,0,2.35,0x7f2733)
  strip(red,-.001,1.78,-.001,2.04,0xba1732)
  // The south wall's lettering is on the suite fronts, ahead of this rail.
  if(!reverse && index>=-4&&index<4)band('college',-.002,.48,1.11,4)
  else if(!reverse && index>=-24&&index<24)band(Math.abs(Math.floor(index/4))%2?'section':'padding',-.002,.46,1.17,4)
  strip(stone,0,2.35,.014,2.4,0xddd1c5)
  rows(f,index,a,b,17,.014,.188,2.4,7.5)
  strip(stone,.188,7.5,.216,7.5,0xb8aea5)
  strip(structure,.216,7.5,.216,8.05,0x8d7e81)
  rows(f,index,a,b,31,.216,.529,8.05,18.7)
  if (index%2===0) portal(f,a,b,.236,9.5,section,reverse)

  // The projecting concrete lip and ribbon board shade the last rows below.
  strip(steel,.529,18.7,.534,20.05,0x403940)
  strip(structure,.534,20.05,.462,19.6,0x777476)
  const ledBase=20.72-ribbonHeight/2
  strip(stone,.462,19.6,.462,ledBase,0xb2a4a2)
  strip(red,.462,ledBase,.462,ledBase+ribbonHeight,0xcf1836)
  const score=Math.floor(Math.abs(index+.5)/4)%3===1
  band(score?'score':'ribbon',.461,ledBase,ribbonHeight,score?2:4)
  strip(f.glass,.528,18.63,.528,19.97,0x384452)
  strip(f.suites,.527,19.11,.527,19.71,0xffde9c)
  const lip=between(a(.485,19),b(.485,19),.5)
  const down=bay(lip[0],lip[2],Math.atan2(-lip[0],-lip[2]))
  f.suites.box(down,0,19.52,0,1.77,.19,.44,0xffefce)
  f.halo.panel(down,0,19.4,.22,6.9,2.42,0xdf935a)
  strip(stone,.462,ledBase+ribbonHeight,.462,21.6,0xf7eee5)
  const [x,,z] = between(a(.46,21),b(.46,21),.5)
  const panel = bay(x,z,Math.atan2(-x,-z*.61))
  if(!score)f.halo.panel(panel,0,20.76,.18,21,8,0xfd2f17)
  if(!score&&index%3===0) {
    f.halo.panel(panel,0,20.9,.55,41,24,0xa9261c)
  }
  const outer = short ? .715 : .989
  const top = short ? 31.1 : 42.1
  const rowsCount = short ? 20 : 43
  rows(f,index,a,b,rowsCount,.462,outer,21.6,top)
  strip(stone,outer,top,outer,top+.99,0xdbd5cc)
  strip(stone,outer,top+.99,outer+.011,top+.99,0xf1eee8)
  if (index%2!==0) portal(f,a,b,.596,27.7,section,reverse)
  if (!short && index%2===0) portal(f,a,b,.814,35.85,section,reverse)
  if (!short) {
    strip(structure,.779,27.9,1,top-1.1,0x7a6e67)
    strip(stone,1,top-1.1,1,top+.99,0xded9ce)
  }
}

export function buildBowl(f: Finishes) {
  for (let j=-last; j<last; j++) {
    const a = horseshoe(j), b = horseshoe(j+1)
    seating(f,j,a,b,j>=-4 && j<4)
    // Seal the ends of the freestanding second tiers.
    if (j===4 || j===-5 || j===last-1 || j===-last) {
      const r = j===4 || j===-last ? a : b
      f.stone.quad(r(.462,19.6),r(.462,21.6),r(1,43.1),r(1,40.9),0xd5caba)
      f.structure.quad(r(.462,19.6),r(1,40.9),r(.82,27.9),r(.53,17.5),0x92867a)
      if (Math.abs(j)>10) {
        f.structure.quad(r(0,.1),r(0,2.4),r(.53,18.7),r(.53,.1),0x978c7e)
      }
    }
    // End at the painted turf, since extending the apron across the pitch
    // makes it compete with the field in the depth buffer at flight altitude.
    const A=a(0,.26), B=b(0,.26), edge=-turfLength/2
    if (A[2]<edge||B[2]<edge) {
      // Reflect the gray run-off beyond the north end line into this curved gap.
      f.field.quad(A,B,[B[0],.26,edge],[A[0],.26,edge],0xffffff,
        [.5+A[0]/turfWidth,.952,.5+B[0]/turfWidth,1])
    }
  }
  for (let j=-8; j<8; j++) seating(f,j,south(j),south(j+1),false,true)
  southSuites(f)
  for (const side of [-1,1]) {
    const r = south(side*8)
    f.structure.quad(r(0,.1),r(0,2.4),r(.53,18.7),r(.53,.1),0x978c7e)
    f.structure.quad(r(.462,19.6),r(.462,21.6),r(1,43.1),r(1,40.9),0xd5caba)
    f.structure.quad(r(.462,19.6),r(1,40.9),r(.82,27.9),r(.53,17.5),0x92867a)
  }
}
