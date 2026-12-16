import { type Point, type Wall } from '../medical/geometry'
import { glass, glow, panel } from '../medical/surfaces'
import { type Lot, steel, silver, entry, banded } from './frame'
import { sites } from './sites'

// The PV rack has its own north-south grid independent of the canted lab.
// Each integer column represents four modules. The notch clears roof access.
// 704 panels, approximately 2.9 m above the membrane.
// https://www.architecturalrecord.com/articles/16803-a-luminous-lab-at-ohio-state-models-renewable-energy-strategies
function photovoltaic(l:Lot,roof:number){
  const m=l.core,d=l.near
  const rows=[[6,13],[5,15],[5,15],[4,15],[4,15],[2,15],[2,15],[2,15],[2,13],
    [0,13],[0,13],[0,13],[0,12],[0,12],[0,8],[0,8]]
  const angle=(sites.energy[3]-1.85)*Math.PI/180, c=Math.cos(angle),s=Math.sin(angle)
  const local=(a:number,b:number):Point=>[a*c+b*s,b*c-a*s]
  const rack=(x:number,z:number,u:number,v:number):Point[]=>[local(x,z),local(u,z),local(u,v),local(x,v)]
  const y=roof+2.833
  const x=(i:number)=>-22.4+i*1.997+Math.floor((i+2)/4)*.87
  const z=(i:number)=>-32.14+i*4.524
  for(let i=0;i<rows.length;i++){
    const [start,end]=rows[i]
    const a=z(i)
    const left=x(start)+.028,right=x(end-1)+1.954
    d.prism(rack(left,a+2.26,right,a+2.487),y-.587,y-.193,0x7a8793)
    for(let j=start;j<end;j++){
      if(i===7&&(j===6||j===7))continue
      const b=x(j)
      // Thin metal rim under each group and dark photovoltaic cells on top.
      m.prism(rack(b,a,b+1.975,a+4.29),y-.135,y+.036,steel,0x263648)
      for(let k=0;k<4;k++){
        const t=a+k*1.06+.033
        d.cap(rack(b+.04,t,b+1.926,t+1.021),y+.078,panel((i+j+k)%5===1?0x364e67:0x2d425b,3,6))
      }
      if(j===start||(j+2)%4===0||j===end-1){
        const t=j===end-1?b+1.86:b+.12
        d.prism(rack(t,a-.158,t+.109,a+4.41),y-.266,y-.082,silver)
      }
    }
  }
  for(const a of [-17.52,-9.15,.01,8.65]){
    const t=a< -13?5:a< -8?-22:-30
    const u=a>7?13:32
    m.prism(rack(a,t,a+.292,u),y-.972,y-.624,0x626d78)
  }
  for(let i=0;i<7;i++)for(const x of [-7.76,4.381]){
    const z=i*8.15-24.41
    m.box(x,z,x+.298,z+.362,roof-.077,y-.381,steel)
    d.box(x-.45,z-.261,x+.742,z+.599,roof-.054,roof+.268,silver)
  }
  for(let i=0;i<4;i++){
    const z=i*12.35-14.25
    m.box(-15.352,z,6.61,z+.31,y-1.165,y-.849,0x566472)
  }
}

// The Block O on this building is an outline made of white LED strips.
function outline(w:Wall,u:number,y:number){
  const path=(w:number,h:number,c:number)=>[[-w+c,-h],[w-c,-h],[w,-h+c],[w,h-c],[w-c,h],[-w+c,h],[-w,h-c],[-w,-h+c]]
  for(const scale of [1,.49]){
    const points=(r:number)=>path(2.067*scale+r,2.826*scale+r,.752*scale+r*.5)
    const a=points(.068),b=points(-.057)
    const point=([x,z]:number[])=>w.vertex(u-x,y+z,.298)
    for(let k=0;k<8;k++){
      const j=(k+1)%8
      w.layer.face([point(a[k]),point(a[j]),point(b[j]),point(b[k])],glow(0xf6ffff,.81))
    }
  }
}

function skin(l:Lot,edge:Wall,u:number,size:number,start:number,top:number,c=0xb8cdd4){
  edge.face(u,size,start,top,.103,panel(c,Math.ceil(size/.473),1))
  const w=l.near.near(edge)
  for(let i=0;i<size;i+=.474)
    w.face(u-size*.5+i,.025,start,top,.119,0xdde5ea)
  for(const i of [-1,1])w.project(u+i*.5*size,.091,start,top,.196,silver,.034)
  w.face(u,size,start,start+.09,.136,0x758793)
}

export function energy(l:Lot) {
  const m=l.core,d=l.near
  const outline2d:Point[]=[[-10.32,-31.382],[6.704,-31.382],[10.23,-13.22],[10.128,25.282],
    [1.934,25.282],[1.869,31.351],[-10.33,31.351]]
  const base=m.prism(outline2d,l.foot,1.172,w=>panel(0xb1afaa,Math.ceil(w.length/1.8),2))
  const roof=21.54
  const walls=m.prism(outline2d,1.127,roof,w=>glass(Math.ceil(w.length/1.488),4,0x598089,.91),0x8e999c)
  for(const wall of walls){
    banded(wall,6.023,21.338,5.034,0x737d83,.041,.122)
    wall.strip(21.319,21.627,.063,0xdfdfdb)
    const w=d.near(wall), n=Math.round(w.length/2.825)
    for(let i=0;i<=n;i++)w.face(i*w.length/n,.083,1.21,21.38,.083,0x919c9e)
  }
  const north=walls[0]
  skin(l,north,14.027,5.97,1.184,roof)
  skin(l,north,2.526,5.04,6.23,roof)
  outline(north,14.045,15.223)
  for(const i of [1,2,6]){
    const w=walls[i],n=Math.max(2,Math.round(w.length/6.4))
    const pitch=w.length/n
    for(let j=0;j<n;j++){
      if(i===2&&[1,2,5].includes(j)){
        w.project(pitch*(j+.5),pitch-.06,-.48,21.53,.244,panel(0xdfdfdb,6,2))
      }else if(j%3!==2){
        skin(l,w,pitch*(j+.5),pitch-.08,(i+j)%2===1?1.242:6.3,21.53,j%2===1?0xb7c8ce:0xcfdbde)
      }
    }
  }
  skin(l,walls[5],6.1,12.149,6.167,21.514)
  skin(l,walls[3],6.525,3.241,1.247,21.517,0xdedddc)
  const east=base[2]
  east.project(24.94,7.37,-.57,5.948,.347,panel(0xb5b4ad,6,3))
  east.face(25.99,3.522,-.172,3.717,.382,panel(0x8a949a,1,15))
  const long=walls[6]
  entry(l,long,9.517,'Energy Advancement and Innovation Center',9.711,1.826,-.556,.261,steel)
  l.pad(-15.75,15.718,-9.971,31.509)
  l.pad(1.75,25.1,13.9,32.79,0xc7c5bd)
  l.pad(9.9,11.31,17.25,25.26,0xc7c5bd)
  l.bollards(14,15.7,0,2.341,5)
  m.box(-.659,1.33,4.114,5.126,roof-.054,roof+1.645,0x839099)
  photovoltaic(l,roof)
}
