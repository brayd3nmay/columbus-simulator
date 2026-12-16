import { aluminum, type Point, shadow, type Wall } from '../medical/geometry'
import { rooftopPlant } from '../medical/features'
import { brick, glass, masonry, panel } from '../medical/surfaces'
import { coping, door, framed, type Parcel, ribs } from './parcel'

function arch(s:Parcel,edge:Wall,u:number,w:number) {
  const a=s.near(edge)
  const pt=(angle:number,r:number,out:number)=>a.vertex(u-Math.cos(angle)*r,2.15+Math.sin(angle)*r,out)
  const radius=w*.5
  framed(edge,u,w,.4,2.28,glass(3,1,0x486367,.73),0x5b625e,.099,.083)
  for(let i=0;i<10;i++){
    const theta=i*Math.PI/10,next=(i+1)*Math.PI/10
    a.layer.face([a.vertex(u,2.15,.14),pt(theta,radius,.14),pt(next,radius,.14)],0x465b61)
    a.layer.face([pt(theta,radius-.11,.17),pt(theta,radius,.17),pt(next,radius,.17),pt(next,radius-.11,.17)],0x98998b)
    if(i%2===1)a.layer.face([pt(theta,.19,.17),pt(theta,radius,.17),pt(theta+.046,radius,.17)],0x747b70)
  }
}

function balcony(s:Parcel,e:Wall,u:number,w:number){
  const near=s.near(e)
  e.face(u,w,4.07,14.54,.07,0x3c3633)
  near.face(u,w*.7,4.17,14.48,.102,glass(2,3,0x253443,.43))
  for(let j=0;j<3;j++){
    const low=4.17+j*3.41
    near.project(u,w+.14,low-.14,low+.11,.43,0xb8ab9d)
    near.project(u,w+.08,low+.98,low+1.06,.449,0x665f57,.349)
    const count=Math.round(w/.23)
    for(let k=1;k<count;k++)near.face(u-w/2+k*w/count,.047,low,low+1.04,.428,0x7f7568)
  }
}

// The street wall on Yard Street is three residential blocks with narrow
// bridges. Two-story stone arches and balconies distinguish the end bays.
export function grandview(s:Parcel) {
  const {core:m,detail:d}=s
  const clay=0xa9684e
  const walls=m.prism(s.plan,s.ground,14.79,brick(clay),0xc9c8c4)
  for(const [i,e] of walls.entries()){
    if(e.length<4.13)continue
    const east=e.dz>.8,west=e.dz<-.8
    const end=i===1||i===29
    const pavilion=east&&e.length<13.2||[27,31,53,3].includes(i)
    const near=s.near(e)
    if(i===7||i===15||i===39||i===45){
      e.strip(-.32,4.24,.081,0x52453d)
      e.strip(4.38,12.79,.141,glass(4,2,0x556575,.36))
      continue
    }
    e.strip(-1.03,.49,.079,0xb0a08d)
    e.strip(3.89,4.12,.1,0xe0cfbb)
    if(!east&&!end&&!pavilion){
      const count=Math.max(1,Math.round(e.length/(west?3.63:3.14)))
      e.strip(.46,14.41,.062,masonry(clay,count,4,.59,.61))
      coping(near,14.91)
      continue
    }
    const top=pavilion?15.62:14.85
    if(pavilion){
      e.project(e.length/2,e.length,14.74,top,.084,brick(clay),-1.33)
      e.strip(-.42,4.06,.09,0xede3d1)
      for(let u=.32;u<e.length;u+=1.32)near.project(u,.22,top-.63,top-.16,.274,0xdcc8b0)
    }
    coping(near,top,0xe8d3b4,.44,.273)
    e.strip(top-.88,top-.67,.114,0xddc4a8)
    const count=end?2:Math.max(1,Math.round(e.length/4.88))
    const step=e.length/count
    for(let j=0;j<count;j++){
      const u=step*(j+.5),w=Math.min(3.48,step*.761)
      if(pavilion&&east)arch(s,e,u,w*.828)
      else framed(e,u,w,.56,3.56,glass(3,1,0x6b827e,.71),0x947d6e)
      if(end||east&&!pavilion&&j%3===1)balcony(s,e,u,step*.812)
      else{
        e.face(u,w,4.21,14.04,.082,0xd4d2bb)
        for(let k=0;k<3;k++){
          const y=4.46+3.3*k
          near.face(u,w-.18,y,y+2.67,.127,glass(3,1,0x718791,.32))
          near.face(u,w,y+.83,y+.92,.139,0xd6d6c7)
        }
        for(const sign of [-1,1])near.project(u+sign*w/6,.083,4.2,14.02,.189,0xe1dfce,.069)
      }
    }
    if(east&&!pavilion){
      const x=step*(Math.floor(count/2)+.5)
      door(s,e,x,3.28,.13,0xa19583)
      near.project(x,4.51,3.06,3.32,1.49,shadow)
      if(i===9)near.label('895',x,1.17,3.56,.44,.204)
    }
  }
  for(const [z,count] of [[-91,6],[-26,5],[35,6]]){
    for(let i=0;i<count;i++){
      const p=z+8.79*i
      rooftopPlant(d,-3.91,p,14.79,3.39,2.47,.84)
      rooftopPlant(d,1.11,p+1.19,14.79,2.61,1.41,.74)
    }
  }
  s.pad(11.04,-99.67,14.79,-88.84,0xd3bdaa)
}

// https://elfordrealty.com/wp-content/uploads/2020/11/The-Reach-Flyer.pdf
// The white fins wrap a lower corner suite, with a black curtain wall set
// back behind it and a separate brick wing to the west.
export function reach(s:Parcel) {
  const {core:m,detail:d}=s
  const clay=0x977461
  const walls=m.box(-32.59,-14.16,32.61,9.86,-1.58,18.84,brick(clay),0xdfdeda)
  for(const [i,w] of walls.entries()){
    const near=s.near(w)
    if(i===1) {
      w.strip(.32,18.59,.056,glass(12,4,0x2f404e,.39))
      w.face(7.7,14.83,-.56,14.81,.114,masonry(clay,3,3,.62,.66))
      w.face(7.71,14.93,14.81,18.84,.13,brick(clay))
    }else{
      const span=i===3?w.length:i===2?34.37:48.13
      const u=i===2?w.length-span*.5:span*.5,n=Math.round(span/4.69)
      w.face(u,span,.01,18.51,.079,masonry(clay,n,4,.735,.62))
      if(i!==3){
        const width=w.length-span
        const at=i===2?width*.5:w.length-width*.5
        w.face(at,width,.09,18.83,.114,glass(Math.ceil(width/1.7),4,0x293643,.42))
        if(i===2)door(s,w,27.51,4.62)
      }
      for(let j=0;j<n;j++){
        const center=u-span*.5+span*(j+.5)/n
        for(let k=0;k<4;k++)near.face(center,3.56,.82+k*4.58,1.01+k*4.58,.141,0xb3957f)
      }
    }
    coping(near,18.97,0x746a61)
  }
  const pavilion=m.prism([[11.47,2.84],[32.72,2.84],[32.68,14.26],[11.49,12.77]],-1.27,14.61,
    e=>glass(Math.ceil(e.length/1.73),3,0x2b4657,.69))
  for(const i of [1,2,3]){
    const face=pavilion[i]
    ribs(face,-.85,14.74,i===2?5:3,0xedeae0,.67,.77)
    face.project(face.length*.5,face.length+.73,13.1,14.78,.71,0xe9e6dc)
    for(const y of [4.58,8.88])face.strip(y,y+.66,.13,shadow)
    coping(s.near(face),14.86,aluminum)
  }
  const entrance=walls[0]
  door(s,entrance,56.39,4.47,.12,aluminum)
  entrance.project(56.4,7.04,3.16,3.61,2.16,shadow)
  entrance.label('535',56.39,1.92,4.37,.79,.24)
  s.pad(18.67,-17.62,28.39,-14.03)
  m.box(8.7,-4.51,29.68,6.74,18.82,20.67,w=>panel(0xc7c5c1,Math.ceil(w.length/.74),1))
  rooftopPlant(d,13.23,-2.74,20.67,10,3.73,.91)
  rooftopPlant(d,-11.22,-2.18,18.84,5.14,3.89,2.67)
  rooftopPlant(d,-29.77,-9.64,18.84,4.22,4.18,1.06)
}

function gable(s:Parcel,a:Point,b:Point,c:Point,eave:number,peak:number){
  const g=s.core
  g.face([[a[0],eave,a[1]],[b[0],peak,b[1]],[c[0],eave,c[1]]],brick(0xa37963))
}

// Cross-gabled Chambers Road office. Five pairs of dormers are visible on
// the aerial and the two main ridges are about 12 metres above street level.
export function histology(s:Parcel){
  const {core:m,detail:d}=s
  const slate=0x575656,light=0xe0d8c9
  const walls=m.prism(s.plan,-1.48,8.51,w=>w.length>5?
    masonry(0xa4755c,Math.round(w.length/3.24),2,.51,.51):brick(0xa4755c),slate)
  for(const w of walls)coping(s.near(w),8.58,light)
  const x=-20.58,z=3.04
  m.face([[x,8.47,-4.39],[x,12.04,z],[13.53,12.04,z],[7.02,8.47,-4.39]],slate)
  m.face([[x,12.04,z],[x,8.46,10.22],[6.68,8.46,10.22],[13.53,12.04,z]],0x696865)
  m.face([[6.09,8.46,-10.34],[6.09,8.46,-3.79],[13.53,12.04,z],[13.53,12.04,-10.34]],0x615e5a)
  m.face([[13.53,12.04,-10.34],[13.53,12.04,10.3],[20.67,8.46,10.3],[20.67,8.46,-10.34]],slate)
  m.face([[6.67,8.46,10.28],[13.53,12.04,10.31],[13.53,12.04,z]],0x706c64)
  gable(s,[x,10.15],[x,z],[x,-4.32],8.49,12.05)
  gable(s,[6.1,-10.24],[13.53,-10.24],[20.58,-10.24],8.46,12.04)
  gable(s,[20.58,10.22],[13.53,10.22],[6.69,10.22],8.46,12.04)
  for(const side of [-1,1])for(let k=0;k<5;k++){
    const u=-17.32+k*4.38,v=z+side*5.93
    const dormer=d.box(u-.91,Math.min(v,z+side*2.01),u+.91,Math.max(v,z+side*2.01),8.56,10.35,light)
    const face=dormer[side<0?0:2]
    framed(face,.91,1.34,9.12,10.24,glass(2,1),0x927d69)
    d.box(u-1.02,Math.min(v,z+side*2.16)-.13,u+1.02,Math.max(v,z+side*2.16)+.13,10.34,10.5,slate)
  }
  door(s,walls[1],6.74,3.52,.1)
  walls[1].project(6.74,4.29,2.96,3.21,1.35,shadow)
  walls[1].label('1507',6.74,1.51,3.56,.471,.158)
}

// Only the eastern portion of this property falls within the city grid.
// https://www.loopnet.com/Listing/1550-W-5th-Ave-Columbus-OH/20897698/
export function fifth(s:Parcel) {
  const {core:m,detail:d,plan:p}=s
  const bay:Point[]=[[4.08,-9.21],p[1],p[2],[-3.94,-9.17]]
  m.prism(p,-1.08,2.91,brick(0x845841),0x646667)
  const walls=m.prism(bay,2.89,6.49,brick(0x8f5842),0x595c5d)
  for(const w of walls){
    w.strip(5.37,6.56,.131,panel(0x695049,Math.ceil(w.length/.184),1))
    if(w.length>10){
      const street=m.wall(w.a,w.b)
      street.strip(.62,5.28,.079,glass(14,2,0x435059,.48))
      ribs(s.near(street),.25,5.33,7,0x975942,.187,.467)
    }
    coping(s.near(w),6.59,0x63483d)
  }
  const front=walls[1]
  front.strip(.12,5.33,.107,glass(5,2,0x30404a,.45))
  door(s,front,4.61,2.79,.13,0x443e3d)
  front.label('1550',4.41,1.06,3.38,.454,.27)
  s.pad(-3.17,19.81,2.31,24.76)
  rooftopPlant(d,-2.56,1.53,6.5,3.55,5.44,.86)
}
