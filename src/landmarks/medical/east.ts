import { aluminum, type Block, type Point, rect, type Wall, stone } from './geometry'
import { rossPlaza } from './plazas'
import { bridge, entrance, helipad, identification, rooftopPlant } from './features'
import { brick, glass, masonry, panel } from './surfaces'

const terracotta=0xa6573d
const burgundy=0x8d4236
const clay=0xc0795b
const sandstone=0xc09488

function ross(b: Block) {
  const {core:m,detail:d}=b
  b.levelAt(67,29)
  // The street edge bows to follow West 10th, while the glazed lobby aligns
  // with Rhodes on the older street grid.
  const curved: Point[]=[[0,19],[32,19],[51,23.5],[59,27],[64.5,31.1],[67.8,36.3],
    [69.4,42.4],[69.4,71.45],[55.3,71.45],[36.4,70.59],[17.4,68.9],[-3.43,66.04]]
  const ground=b.outline('ross')
  if(!ground.length)return
  m.prism(ground,b.ground,5.57,w=>w.length>5?glass(Math.ceil(w.length/1.61),1,0x354d53,.81):brick(burgundy))
  const walls=m.prism(curved,5.56,29.87,w=>panel(sandstone,Math.max(1,Math.round(w.length/3.7)),29),0x999b9c)
  for(let k=2;k<walls.length;k++){
    const wall=walls[k]
    const n=Math.max(1,Math.round(wall.length/7.36))
    const near=d.wall(wall.a,wall.b)
    for(let i=0;i<n;i++){
      const u=wall.length*(i+.5)/n
      const count=wall.length/n>4.1?2:1
      const w=count===1?1.46:3.16
      wall.face(u,w,5.9,29.49,.075,masonry(sandstone,count,5,.85,.57,.91))
      for(let floor=0;floor<5;floor++){
        const y=8.22+4.74*floor
        for(let line=-1;line<=1;line++)near.face(u,w,y+line*.69,y+line*.69+.064,.117,0xd0cac2)
      }
    }
    near.strip(29.63,30.04,.085,aluminum)
  }
  m.box(.06,-.2,69.45,19.07,b.ground,19.97,w=>w.length>18?
    masonry(terracotta,Math.round(w.length/3.76),4,.79,.61):brick(terracotta))
  m.box(0,11,22,24.12,19.94,29.83,panel(0xa6a1a2,6,8))
  m.box(38,-.05,69.41,20.55,5.55,23.86,brick(terracotta))
  const foyer=m.box(61.46,11.27,69.57,42.5,b.ground,22.58,w=>glass(Math.ceil(w.length/1.87),5,0x365164,.75))[1]
  for(let i=0;i<19;i++)foyer.strip(4.4+i*.983,4.505+i*.983,.081,0xcad2d1)
  for(let i=0;i<6;i++)foyer.project(i*6.21,.178,4.23,23.08,.2,aluminum)
  entrance(b,foyer,11.7,'ROSS HEART HOSPITAL',6.7,0)
  const entranceWall=m.wall([69.46,0],[69.46,11.3])
  entranceWall.label('Richard M. Ross Heart Hospital',5.7,10,17.32,.77,.165)
  const canopy=m.box(69.43,-10.92,75.76,40.31,4.2,4.53,0xb8caca,0x90a9b4)
  for(let i=0;i<13;i++){
    const z=-10+i*4.1
    d.box(69.35,z,75.92,z+.126,4.44,4.68,aluminum)
    if(i%2===0)d.drum(74.59,z,.139,b.ground,4.36,aluminum,8)
  }
  canopy[1].strip(4.44,4.6,.04,stone)
  // Curved raised roof and trapezoidal central mechanical enclosure.
  m.prism([[19,22],[49,22],[41,57],[27,57]],29.83,35.83,panel(0xc3c3be,6,5))
  m.box(19.3,21.72,49.35,26,35.75,36.34,0x7c898a)
  for(let i=0;i<4;i++)rooftopPlant(d,20+i*7,22,36.33,5.7,3.2,.84)
  rooftopPlant(d,31,32,35.84,7.1,5,1.15)
  for(let i=0;i<18;i++){
    const a=Math.PI*i/18, c=Math.PI*(i+1)/18
    const arc=(t: number,r: number): Point=>[30+Math.cos(t)*r,67-Math.sin(t)*r]
    d.prism([arc(a,31.78),arc(a,32.27),arc(c,32.27),arc(c,31.78)],29.8,30.37,0x898786)
  }
}

function rhodes(b: Block) {
  const {core:m,detail:d}=b
  b.levelAt(105,-9)
  const shell=b.outline('rhodes')
  if(!shell.length)return
  m.prism(shell,b.ground,10.7,w=>w.length>8?glass(Math.round(w.length/2.41),2,0x2e3d4b,.71):brick(terracotta))
  m.box(20.5,-68,149.22,-13.9,10.67,15.66,brick(terracotta))
  m.box(18.96,-45,41.11,-10.3,7.56,35.47,w=>masonry(clay,Math.round(w.length/4.2),7,.78,.61))
  const tower=m.box(41.4,-70.66,149.32,-12.19,10.69,38.1,brick(terracotta),0x958981)
  const front=tower[2]
  const bays=17
  for(let i=0;i<bays;i++){
    const u=3.85+i*(front.length-7.7)/(bays-1)
    front.face(u,4.39,10.68,36.19,.082,glass(2,7,0x26333f,.43))
    front.project(u,.362,10.7,36.38,.296,brick(terracotta))
    front.project(u-2.3,.25,10.72,36.29,.308,brick(terracotta))
    for(let floor=0;floor<7;floor++)
      d.wall(front.a,front.b).face(u,4.39,11.14+floor*3.53,11.52+floor*3.53,.122,0x333945)
  }
  front.strip(37.94,38.14,.242,0xddd4bd)
  for(const i of [0,1,3]){
    const wall=tower[i]
    wall.strip(11.05,36.42,.062,masonry(terracotta,Math.floor(wall.length/3.45),7,.69,.78))
  }
  const sign=m.box(87,-17,117,-12.15,38.07,43.08,brick(terracotta))[2]
  identification(sign,15,40.47,26.52,3.29)
  // Exposed steel truss links the penthouse to the rooftop sign.
  m.box(47,-18.94,87,-12.72,42.71,43.29,0xc9caca)
  for(let i=0;i<6;i++){
    const x=47+i*6.67
    for(const [x0,x1] of [[x,x+6.67],[x+6.67,x]]){
      const z=-12.82
      const ends:[number,number,number][]=[[x0-.15,38,z],[x0+.15,38,z],[x1+.15,42.83,z],[x1-.15,42.83,z]]
      d.face(ends,0xd5d4c8)
      d.face(ends.reverse(),0xd5d4c8)
    }
    d.box(x-.09,-14.34,x+.12,-12.54,38.07,42.78,0xd5d4c8)
  }
  const vestibule=m.box(100.98,-13.39,126.09,-9.04,b.ground,10.39,
    w=>glass(Math.max(1,Math.round(w.length/1.61)),2,0x334459,.84))
  entrance(b,vestibule[2],12.3,'RHODES HALL',7.65,6.54)
  for(let i=0;i<6;i++){
    const x=45+i*16.96
    m.box(x,-57.72,x+13,-27,38.06,40.12,0x978c84)
    for(let j=0;j<3;j++){
      const z=-55+8.9*j
      d.box(x+.8,z,x+12.2,z+7.19,40.1,40.3,panel(0xb7afa6,9,7))
    }
    rooftopPlant(d,x+.56,-66.71,38.09,11.72,7,3.85)
  }
  m.box(79,-70.5,140.75,-57.67,38.1,48.39,brick(burgundy))
  m.box(52.3,-35.71,70.6,-17.41,40.01,45.75,0xb1b1a7)
  helipad(m,61.45,-26.57,46.31,9.49,0xc48570)
  m.box(40.79,-34,47.6,-20,38.09,56.42,brick(terracotta))
  m.box(40.74,-34.14,47.71,-19.96,56.35,57.12,0x99948f)
  m.wall([47.6,-20],[40.79,-20]).face(3.41,5.92,46.87,53.81,.08,glass(5,4,0x3a4753,.22))
  m.wall([47.6,-34],[47.6,-20]).face(7,11,46.87,53.81,.08,glass(9,4,0x3a4753,.22))
  for(const x of [72,119]){
    const z=-22
    d.box(x,z,x+13,z+6.9,38,45.84,panel(0xc8cbc7,9,4))
    rooftopPlant(d,x+1.4,z+.6,45.82,10.4,5.87,1.73)
  }
}

// Limestone outlines the twin gables and circular clerestories that
// distinguish the older hospital pavilion from its adjoining wings.
function pavilionGable(b: Block,wall: Wall) {
  const {core:m,detail:d}=b
  const center=wall.length/2
  const clay=brick(0xa7664a)
  const trim=0xf1e0bc
  const face=d.wall(wall.a,wall.b)
  const vertex=(u: number,y: number,out: number)=>wall.vertex(center+u,y,out)
  const width=wall.length/2
  m.face([vertex(-width,44.52,0),vertex(-4.4,50.17,0),vertex(4.4,50.17,0),vertex(width,44.52,0)],clay)
  m.face([vertex(width,44.52,-4),vertex(4.4,50.17,-4),vertex(-4.4,50.17,-4),vertex(-width,44.52,-4)],clay)
  wall.project(center,8.81,44.51,51.68,-.05,clay,-4)
  for(const s of [-1,1]){
    const slope=[vertex(width*s,44.52,0),vertex(4.4*s,50.17,0),vertex(4.4*s,50.17,-4),vertex(width*s,44.52,-4)]
    m.face(s>0?slope:slope.reverse(),trim)
    const coping=[vertex(width*s,44.26,.06),vertex(4.4*s,49.91,.06),
      vertex(4.4*s,50.52,.06),vertex(width*s,44.87,.06)]
    m.face(s>0?coping:coping.reverse(),trim)
    wall.project(center+2.96*s,2.87,50.22,55.32,.05,clay,-4)
    wall.project(center+2.96*s,3.04,55.28,55.84,.16,trim,-4.1)
    wall.face(center+5.48*s,1.55,19,43,.161,masonry(0xa7664a,1,6,.95,.42,.34))
    wall.face(center+3.05*s,.46,17.45,43,.211,trim)
    const [x,z]=wall.at(center+3.3*s,.74)
    m.drum(x,z,.41,b.ground,16.34,trim,12)
    d.drum(x,z,.58,15.3,16.28,stone,12)
  }
  wall.face(center,5.74,18.31,43,.18,glass(5,7,0x253444,.37))
  wall.face(center,15.54,16.27,18.36,.175,trim)
  wall.face(center,wall.length-.18,0,16.29,.17,glass(9,4,0x223141,.28))
  for(const y of [2.95,6.88,10.72,14.38,36.63,39.36])
    face.face(center,y<16.3?15.37:15.54,y,y+.422,.24,trim)
  const arc=(i: number,r: number,out: number)=>{
    const angle=Math.PI*i/16
    return vertex(Math.cos(angle)*r,43+Math.sin(angle)*r,out)
  }
  for(let i=0;i<32;i++){
    m.face([vertex(0,43,.23),arc(i+1,2.72,.23),arc(i,2.72,.23)],0x273038)
    m.face([arc(i,2.7,.26),arc(i+1,2.7,.26),arc(i+1,3.05,.26),arc(i,3.05,.26)],trim)
  }
}

function doan(b: Block) {
  const {core:m,detail:d}=b
  b.levelAt(95,-117)
  for(const name of ['doan','annex'] as const){
    const foot=b.outline(name)
    if(!foot.length)continue
    const h=name==='doan'?17.9:32.41
    const walls=m.prism(foot,b.ground,h,wall=>wall.length>4 ?
      masonry(0x9c5343,Math.round(wall.length/3.37),Math.round(h/4.16),.74,.54):brick(burgundy))
    for(const wall of walls)if(wall.length>8)wall.strip(h-.59,h,.1,stone)
  }
  const back=m.prism([[57,-77],[85,-105],[139,-105],[139,-74],[57,-74]],17.85,25.17,
    wall=>masonry(terracotta,Math.ceil(wall.length/3.2),2))
  back[1].strip(24.91,25.23,.14,aluminum)
  const east=m.prism([[132.4,-123.65],[160.14,-123.65],[160.14,-66.3],[146.25,-66.3],
    [146.25,-75.1],[132.4,-75.1]],17.83,40.68,w=>masonry(clay,Math.round(w.length/3.64),6,.7,.58))
  for(const wall of east){
    wall.strip(39.31,40.17,.123,stone)
    wall.strip(21.63,21.92,.113,stone)
  }
  m.box(135,-118,152,-100,40.59,48.7,panel(0xd5cec3,5,4))
  m.box(128,-85,139,-76,24.72,44.3,brick(terracotta))
  rooftopPlant(d,135,-96,40.63,8.33,11,1.45)
  m.box(106,-127.39,119.1,-112.2,32.35,37.7,0xafa9a4)
  rooftopPlant(d,90,-128,32.32,12,8.4,1.43)
  const brain=b.outline('brain')
  if(!brain.length)return
  b.levelAt(222,-37.5)
  m.prism(brain,b.ground,15.5,w=>w.length>6?masonry(terracotta,Math.round(w.length/3.51),3,.74,.62):brick(terracotta))
  const tower: Point[]=[[204.5,-76.8],[254.24,-76.8],[258.21,-72.57],[258.21,-56.96],
    [254.32,-52.57],[224.94,-52.57],[224.94,-39.01],[220.66,-34.51],[204.6,-34.51],
    [200.11,-39.14],[200.11,-72.54]]
  const walls=m.prism(tower,15.48,44.52,(w,i)=>i===2||i===7||w.length<7?
    brick(0xa7664a):masonry(0xa7664a,Math.round(w.length/3.81),8,.45,.48))
  for(const wall of walls){
    for(const h of [16.17,19.5,42.66,44.19])wall.strip(h,h+.29,.123,0xe9d1bd)
  }
  pavilionGable(b,walls[2])
  pavilionGable(b,walls[7])
  const corner=walls[3], midpoint=corner.length/2
  corner.face(midpoint,corner.length,.1,16,.13,brick(0xa7664a))
  corner.face(midpoint,4.65,6.82,10.96,.18,0xa64025)
  corner.label('300',midpoint,2.67,12.25,1.26,.25)
  corner.label('UH',midpoint,2.01,9.98,1.18,.26)
  corner.label('Pavilion',midpoint,3.81,8.23,1.15,.26)
  m.box(204.44,-85.26,242.39,-75.6,15.44,35.55,w=>masonry(0x9b5948,Math.round(w.length/3.9),5,.48,.67))
  m.box(208,-73,220,-40.71,44.52,52.07,panel(0xd0cbc1,6,4))
  m.box(222,-71,251,-58,44.52,51.4,0xbab6ae)
  for(let i=0;i<2;i++)rooftopPlant(d,224.7+12*i,-67.6,51.36,10,6.2,1.78)
  const portal=m.wall([225,-52.6],[225,-39])
  portal.face(6.8,13.58,0,15.47,.12,brick(0xa7664a))
  entrance(b,portal,6.39,'BRAIN AND SPINE HOSPITAL',8.2,7.9)
  for(const u of [2.11,5.47,8.83,12.19]){
    portal.face(u,2.63,4.36,12.55,.21,glass(2,2,0x303c49,.59))
    portal.face(u,2.69,12.31,12.94,.236,stone)
  }
  for(const z of [-42.09,-50.34])d.drum(232.36,z,.123,b.ground,4.21,aluminum,8)
}

function libraries(b: Block) {
  const {core:m,detail:d}=b
  b.levelAt(138,40)
  const prior=rect(137.64,-2.26,171.91,45.37)
  const lower=m.prism(prior,b.ground,20.8,w=>masonry(terracotta,Math.round(w.length/3.73),5,.647,.71))
  for(const wall of lower){
    for(const y of [1.31,19.45])wall.strip(y,y+.88,.102,stone)
    const n=Math.round(wall.length/3.73)
    for(let i=0;i<n;i++){
      const x=wall.length*(i+.5)/n
      d.wall(wall.a,wall.b).face(x,2.61,18.78,19.13,.138,stone)
    }
  }
  entrance(b,lower[2],17.4,'PRIOR HALL',6.4)
  m.prism(prior,20.76,25.4,w=>masonry(0xe6ded3,Math.round(w.length/3.6),1,.78,.76))
  m.prism(prior,25.4,29.85,w=>glass(Math.round(w.length/1.42),2,0x3b6b73,.45),0xeceae5)
  m.drum(156,14,13.2,29.79,35.04,0xb4c2c3,28)
  rooftopPlant(d,149,22,35,8.2,2.2,.75)
  const fry=b.outline('fry')
  if(fry.length){
    const walls=m.prism(fry,b.ground,25.29,w=>w.length>6?
      masonry(0xb37860,Math.round(w.length/3.23),6,.88,.53):brick(0x8c493c))
    for(const wall of walls)if(wall.length>3)wall.strip(24.81,25.31,.13,0xd7cab4)
    m.box(187.5,25.6,202,40.36,25.25,30.59,brick(0x945747))
    rooftopPlant(d,191,26,30.56,7,6,2.4)
  }
}

function links(b: Block) {
  const {core:m}=b
  b.levelAt(64,89)
  const elevated=bridge(b,b.outline('rossLink'),5.6,9.9,0x4e646f)
  if(elevated)for(const wall of elevated)if(wall.length>12)wall.strip(6.27,9.32,.034,panel(0xc5a99e,Math.round(wall.length/2.4),4))
  const lift=b.outline('elevator')
  if(lift.length)m.prism(lift,b.ground,33.6,w=>glass(Math.ceil(w.length/1.56),10,0x33495f,.64))
  const panera=b.outline('panera')
  if(panera.length){
    const walls=m.prism(panera,b.ground,7.37,w=>w.length>10?
      glass(Math.ceil(w.length/1.87),2,0x3f4b49,.67):brick(0x9b5341))
    walls[0].strip(5.26,6.85,.15,0x36453b)
    walls[0].label('Panera Bread',10,9.8,6.04,1.09,.235)
    entrance(b,walls[0],9.85,'PANERA BREAD',4.1,1.45)
  }
}

export function eastHospitals(block: Block) {
  ross(block)
  rossPlaza(block)
  rhodes(block)
  doan(block)
  libraries(block)
  links(block)
}
