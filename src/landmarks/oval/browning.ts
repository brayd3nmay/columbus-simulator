import { Masonry, ledge, stone, trim, type Paint } from './masonry'
import type { Point } from '../wexner/structure'

const floor: Paint = {color:0xb45946,finish:'pavers'}

// Ten concentric curved seat walls, OSM w1445899227 through w1445899237.
// The two stair aisles converge toward the stage and remain walkable.
function seats(m: Masonry) {
  const point = (a: number, r: number, h: number): Point =>
    [-135.3+r*Math.sin(a),h,-1445.3+r*Math.cos(a)]
  const wall = (a: number, b: number, r: number, deep: number, h: number, rise: number) => {
    const n=Math.ceil((b-a)*r/1.913)
    for(let i=0; i<n; i++) {
      const l=a+(b-a)*i/n, t=l+(b-a)/n-.00037
      const u=point(l,r,h), v=point(t,r,h), w=point(t,r+deep,h-rise), q=point(l,r+deep,h-rise)
      m.face(i%3 ? 0xc0b69f : 0xbcb19b,point(t,r,-.233),point(l,r,-.233),u,v,.62)
      m.face(i%4 ? 0xddd1ba : 0xd2c7b0,q,w,v,u)
      m.face(ledge,point(l,r+deep,-.227),point(t,r+deep,-.227),w,q)
      if (i===0) m.face(ledge,point(l,r,-.233),point(l,r+deep,-.227),q,u)
      if (i===n-1) m.face(ledge,point(t,r+deep,-.227),point(t,r,-.233),v,w)
    }
  }
  for(const r of [29.81,31.13,32.6,33.93,35.27,36.64,38.01,39.46,41.05,43.08]) {
    const gap=.909/r, east=.245+(r-28)*.0019
    wall(r<32 ? -.423 : r>40 ? -.31 : -.395,-.172-gap,r,.739,.295,.17)
    wall(-.172+gap,east-gap,r,.739,.295,.17)
    wall(east+gap,.468,r,.739,.295,.17)
  }
  for(let i=0;i<32;i++) {
    const r=28.138+i*.479
    for (const a of [-.172,.245+(r-28)*.0019]) wall(a-.91/r,a+.91/r,r,.479,.163,.097)
  }
}

// Limestone urns frame the brick stage in front of the semicircular grass steps.
function urn(m:Masonry,x:number,z:number) {
  m.box(stone,x,-.32,z,1.183,1.708,1.173)
  m.box(0x6e5d43,x,.446,z+.591,.629,.603,.038)
  m.box(trim,x,1.335,z,1.392,.194,1.387)
  for (const [y,h,r,t] of [[1.526,.132,.447,.416],[1.652,.266,.319,.157],[1.917,.233,.151,.457],
    [2.149,.404,.455,.409],[2.549,.18,.406,.277],[2.715,.151,.473,.473],[2.864,.158,.454,.143],
    [3.017,.174,.134,.031]]) m.drum(stone,x,y,z,r,h,t,10)
}

function stage(m:Masonry) {
  m.frame(-134.811,-1431.213,.059,()=>{
    urn(m,-9.91,2.281)
    urn(m,9.91,2.281)
    const front=(x:number)=>3.52-.0179*x*x
    for(let i=-9;i<9;i++) {
      const l=i*1.02,r=l+1.02, a=front(l), b=front(r)
      m.face(floor,[l,.225,a],[r,.225,b],[r,.225,-1.762],[l,.225,-1.762])
      for(let j=0;j<3;j++) {
        const y=.226-j*.077, d=.398*j
        const u:Point=[l,y,a+d+.398],v:Point=[r,y,b+d+.398]
        m.face(trim,u,v,[r,y,b+d],[l,y,a+d])
        m.face(ledge,[l,-.175,u[2]],[r,-.175,v[2]],v,u)
      }
    }
    for (const side of [-1,1]) m.box(ledge,side*9.214,-.261,.339,.284,.535,4.262)
    for (const radius of [4.11,6.737,9.657]) {
      const arc = (j:number,r:number,h:number):Point => {
        const a=j*Math.PI/20
        return [-r*Math.cos(a),h,-1.714-r*Math.sin(a)]
      }
      for(let i=0;i<20;i++) {
        m.face(stone,arc(i,radius,-.186),arc(i+1,radius,-.186),arc(i+1,radius,.453),arc(i,radius,.453),.688)
        m.face(trim,arc(i,radius,.453),arc(i+1,radius,.453),arc(i+1,radius+.477,.453),arc(i,radius+.477,.453))
        m.face(ledge,arc(i+1,radius+.477,-.12),arc(i,radius+.477,-.12),arc(i,radius+.477,.453),arc(i+1,radius+.477,.453))
      }
    }
    for(const s of [-1,1]) {
      m.box(ledge,s*7.651,-.165,-1.763,3.038,.819,.549)
      for(let i=0; i<4; i++) m.box(ledge,s*5.371,-.177,-1.847-i*.39,1.981,.36+i*.082,.396)
      m.drum(ledge,s*6.92,.609,-1.805,.141,.281,.287,8)
      m.drum(trim,s*6.92,.891,-1.805,.287,.271,.545,12)
    }
  })
}

export function browning(m:Masonry) {
  seats(m)
  stage(m)
}
