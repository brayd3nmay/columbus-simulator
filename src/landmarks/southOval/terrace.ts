import { Masonry, brick, iron, lamp, ledge, trim } from '../oval/masonry'
import { facade, handrail, stairs } from './details'
import { prism, type Site } from '../wexner/structure'

const floor=.17
const outline:Site[]=[
  [21.19,13.13],[28.38,13.13],[28.38,-6.29],[24.12,-10.77],[1.31,-10.77],
  [1.31,-3.24],[21.16,-3.04],[23.39,-.59],[23.4,5.49],[21.19,7.9],
]

function dining(m:Masonry,x:number,z:number,angle:number,umbrella=false){
  m.frame(x,z,angle,()=>{
    m.drum(iron,0,floor,0,.24,.069,.22,7)
    m.box(iron,0,.22,0,.085,.68,.085)
    m.box(0x95664a,0,.9,0,1.09,.076,.92)
    for(let i=0;i<4;i++)m.frame(0,0,i*Math.PI/2,()=>{
      m.box(0x59392d,0,.61,.89,.44,.067,.445)
      for(const s of [-1,1]){
        m.box(iron,s*.193,floor,.709,.029,.45,.027)
        m.box(iron,s*.193,floor,1.084,.029,.86,.027)
      }
      for(let j=0;j<3;j++)m.box(0x795440,0,.746+j*.126,1.084,.42,.066,.034)
    })
    if(umbrella){
      m.drum(0x54433a,0,.967,0,.038,1.88,.042,7)
      m.drum(0xac2933,0,2.64,0,1.81,.51,.13,8)
      m.drum(0x802631,0,2.525,0,1.81,.123,1.81,8)
    }
  })
}

function festoon(m:Masonry,a:Site,b:Site){
  facade(m,a,b,w=>{
    const n=Math.floor(w/.451)
    const y=(t:number)=>3.96-.55*Math.sin(Math.PI*t)
    for(let i=0;i<n;i++){
      const x=(i/n-.5)*w
      m.bar(iron,x,y(i/n),x+w/n,y((i+1)/n),0,.024)
      m.bar(iron,x,y(i/n),x+w/n,y((i+1)/n),.004,-.024)
      const h=y(i/n)-.086
      m.panel(iron,x,h,.001,.036,.088)
      m.panel(iron,x,h,-.001,-.036,.088)
      const a=x-.046,b=x+.046
      m.face(lamp,[a,h-.096,.04],[b,h-.096,.04],[x,h,.04])
      m.face(lamp,[b,h-.096,.04],[x,h-.096,-.04],[x,h,.04])
      m.face(lamp,[x,h-.096,-.04],[a,h-.096,.04],[x,h,.04])
      m.face(lamp,[a,h-.096,.04],[x,h-.096,-.04],[b,h-.096,.04])
    }
  })
}

// The south and west terraces sit on a deep retaining wall above the
// fall toward Mirror Lake. Leave the outer path along the bottom free.
export function terrace(m:Masonry){
  prism(m,outline,brick,0xd7c8ad,-4.73,4.73+floor)
  for(let i=0;i<5;i++){
    const end:Site=i===0?[25.26,13.13]:outline[i+1]
    facade(m,outline[i],end,w=>{
      m.box(brick,0,floor,.015,w+.27,.77,.32)
      m.box(ledge,0,.94,.013,w+.33,.117,.394)
      m.box(trim,0,1.056,.013,w+.37,.034,.43)
      for(let x=.43-w/2;x<w/2-.2;x+=.32)m.panel(0x724f3c,x,.326,.191,.112,.474)
    })
  }
  const rows:Site[]=[[27.83,8.74],[27.83,-5.21],[21.36,-10.51],[12.58,-10.51],[3.86,-10.51]]
  const anchors:Site[]=[[23.43,4.06],[23.37,2.74],[18.84,-3.09],[11.04,-3.11],[3.67,-3.1]]
  for(let j=0;j<rows.length;j++){
    m.box(iron,rows[j][0],floor,rows[j][1],.067,3.87,.068)
    festoon(m,rows[j],anchors[j])
    if(j>1)festoon(m,rows[j],anchors[j-1])
  }
  dining(m,25.26,9.68,.14,true)
  dining(m,25.63,3.56,.31)
  dining(m,25.31,-2.45,-.27)
  dining(m,21.66,-6.84,.11,true)
  dining(m,17.51,-7.26,-.08)
  dining(m,8.92,-6.71,.38)
  dining(m,4.36,-7.19,-.17,true)
  // The west service path climbs to the gated end of the terrace.
  stairs(m,26.49,13.13,2.25,.154,1.22,floor,-.79,5)
  for(const x of [25.32,27.66]){
    m.box(brick,x,-.51,13.16,.31,1.9,.44)
    m.box(ledge,x,1.39,13.16,.39,.12,.56)
    handrail(m,x,13.4,1.12,.12,-.73,2)
  }
  m.box(brick,28.02,-.9,13.13,.69,1.83,.29)
  m.box(ledge,28.02,.93,13.13,.86,.16,.39)
  for(const y of [.27,1.2])m.box(iron,26.49,y,13.14,2.13,.05,.05)
  for(let i=-6;i<=6;i++)m.box(iron,26.49+i*.16,.28,13.14,.029,1.013,.029)
}
