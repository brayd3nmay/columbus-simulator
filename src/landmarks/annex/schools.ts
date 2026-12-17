import { E,N,S,W, cream, iron, metal, positions, red, rose, shadow, slate, stone, type Face, type Pair } from '../healthCampus/site'
import { bar } from '../northCampus/structure'
import { chimney, cornice, gable, porch } from './detail'
import type { Site } from './model'

// The elementary school's steep tiled roof crests at twenty metres. The
// low, skewed western gym has its own flat roof at six metres.
export function graham(m:Site) {
  const clay=0x9c4b38,tile=0x9d6043
  m.block(13.23,.56,39.46,23.51,14.03,clay)
  m.block(-11.01,1.1,11.33,29.09,14.11,clay)
  m.block(37.54,1.06,11.43,28.96,14.09,clay)
  const gym:Pair[]=[[-16.42,-5.73],[-36.9,-15.68],[-44.58,.92],[-22.09,12.43],[-16.46,11.19]]
  gym.reverse()
  m.walls(gym,6.09,0xad745a,-1.46,0xb8af9d)
  for(let i=0;i<3;i++){
    const face=m.edge(gym[i],gym[i+1])
    m.windows(face,'ribbon',positions(Math.max(1,Math.round(face.w/6)),5.57),[3.38],4.02,1.39)
    m.ribbon(face,5.93,.23,.4,stone)
    if(i===1)m.doors(face,0,.08,.21,2.94,false)
  }
  m.hip(13.24,.7,60.72,24.37,14.19,6.18,tile)
  for(const x of [-11.01,37.52]){
    m.hip(x,1.04,12.02,30.12,14.29,3.47,tile)
    for(const z of [-5.4,5.8])chimney(m,x+(x>0?-4.3:4.3),z,15.48,19.56,1.8)
  }
  for(const x of [3.89,19.61])chimney(m,x,-5.8,16.39,19.44,.96)
  function hall(f:Face,n:number,door=false) {
    m.panel(f,0,-.75,.058,f.w,3.42,0x816659)
    m.ribbon(f,2.69,.39,.42,stone)
    const step=f.w/n
    for(const u of positions(n,step)){
      if(door&&Math.abs(u)<3.9)continue
      m.windows(f,'sash',[u],[.67],1.13,1.17,.123)
      m.windows(f,'office',[u],[3.39,8.64],1.85,3.29,.123)
      for(const y of [6.89,12.13]) {
        m.fine.box(f,u,y,.149,2.36,.36,.36,cream)
        m.fine.box(f,u,y-.26,.096,.27,.59,.21,stone)
      }
    }
    cornice(m,f,14.11,cream)
    if(door){
      m.solid.box(f,0,4.09,.16,6.02,4.96,.52,stone)
      for(const x of [-2.81,2.81])m.solid.box(f,x,7.39,.27,.54,12.94,.81,0x884432)
      m.doors(f,0,1.78,.57,3.81,false)
      m.stairs(f,0,.74,6.59,1.78,10)
      m.windows(f,'stone',[-1.12,1.12],[8.69],2.09,3.68,.147)
      m.solid.box(f,0,5.9,.46,6.64,.91,.87,cream)
      m.text(f,0,5.54,.914,6.16,.72,iron)
      gable(m,f,0,14.12,.61,8.89,5.73,2.51,clay,tile,cream)
      m.marker(f,-6.5,5.54)
      for(const x of [-11.73,11.73])m.hedge(f,x,1.3,11.44,1.01,1.33)
    }
  }
  hall(m.face(14.19,12.36,S,41.11),13,true)
  hall(m.face(13.24,-11.25,N,37.22),11,true)
  for(const x of [-11.01,37.57]) {
    hall(m.face(x,-13.46,N,11.27),3)
    hall(m.face(x,15.68,S,11.27),3)
  }
  hall(m.face(43.31,1.04,E,28.91),8)
  m.windows(m.face(-16.73,1.11,W,28.94),'office',positions(8,3.49),[8.73],1.83,3.28)
}

// Updated after the 2025 rehabilitation. The central court remains open
// between the limestone classroom wings facing Indianola.
// https://www.campuspartners.org/news/2023/8/21/campus-partners-contributes-to-indianola-middle-school-renovation
export function east420(m:Site) {
  const sand=0xc6ac89,lightRoof=0xe3dfd6
  const school:Pair[]=[[-42.57,-26.22],[-7.39,-26.22],[-7.39,-28.38],[-1.11,-28.38],
    [-1.02,31.42],[-2.21,33.07],[-5.82,33.46],[-7.4,31.26],[-42.51,31.32],
    [-42.52,13.44],[-19.47,13.38],[-19.47,-8.57],[-42.58,-8.57]]
  const pool:Pair[]=[[-1.14,-10.93],[12.93,-10.93],[12.93,-24.97],[29.85,-24.97],
    [29.85,-27.14],[42.49,-27.14],[42.42,15.59],[-1,15.69]]
  m.walls(school,10.72,sand,-1.44,lightRoof)
  m.walls(pool,5.14,sand,-1.44,lightRoof)
  m.block(9.56,2.12,30.43,21.94,10.61,sand,5.06,lightRoof)
  m.block(-4.19,-30.81,6.43,5.5,5.19,sand)
  m.hip(-22.66,-16.42,40.39,9.84,10.89,3.8,slate)
  m.hip(-4.68,-18.26,6.99,19.33,10.82,3.04,slate)
  m.hip(-4.64,22.23,7.03,22.17,10.86,3.05,slate)
  m.hip(-23.63,27.83,37.43,7.21,10.84,3.44,slate)
  m.air(-17.77,-16.12,13.97,5.31,3.1,1.44)
  m.air(37.73,-22.27,5.16,8.27,8.14,2.06)
  m.air(19.04,-16.4,5.15,6.44,3.32,1.94)
  function classroom(f:Face,n:number,portal?:number){
    const step=f.w/n
    m.panel(f,0,-.46,.056,f.w,1.16,stone)
    for(const u of positions(n,step)) {
      if(portal!==undefined&&Math.abs(u-portal)<3.67)continue
      const w=Math.min(2.87,step-.78)
      m.windows(f,'stone',[u],[1.32,5.9],w,3.24,.091)
      m.fine.box(f,u,9.37,.156,w+.19,.33,.26,cream)
      m.fine.box(f,u,4.81,.156,w+.19,.29,.26,stone)
    }
    for(const x of positions(n-1,step))m.solid.box(f,x,5.24,.162,.36,10.96,.64,0xb79f81)
    for(const y of [.8,10.51])m.ribbon(f,y,.28,.34,cream)
    if(portal!==undefined) {
      m.solid.box(f,portal,5.68,.58,7.34,11.67,1.21,0xbbab92)
      gable(m,f,portal,11.3,1.21,7.43,6.6,3.21,0xbead90,slate,cream)
      m.windows(f,'stone',[portal],[5.33],3.19,4.77,1.21)
      m.doors(f,portal,.67,1.37,3.06)
      m.stairs(f,portal,1.68,5.43,.68,4)
      for(const s of [-1,1])m.solid.box(f,portal+s*2.68,5.71,1.1,.61,11.45,.71,cream)
    }
  }
  classroom(m.edge(school[7],school[8]),9,13.67)
  classroom(m.edge(school[0],school[1]),10)
  for(const i of [8,9,10,11,12]){
    const side=m.edge(school[i],school[(i+1)%school.length])
    classroom(side,Math.round(side.w/3.66))
  }
  m.marker(m.edge(school[7],school[8]),7.43,4.72)
  m.doors(m.edge(school[10],school[11]),0,.07,.72,4.41)
  for(let i=0;i<7;i++){
    const edge=m.edge(pool[i],pool[i+1])
    m.ribbon(edge,4.97,.29,.36,cream)
    if(edge.w>6){
      const n=Math.round(edge.w/6.12)
      m.windows(edge,'picture',positions(n,edge.w/n),[1.67],edge.w/n*.68,1.81)
    }
  }
  const side=m.edge(pool[6],pool[7])
  m.doors(side,-3.28,.08,.26,4.1,false)
  m.solid.box(side,-3.28,3.78,1.56,7.18,.36,3.52,0x6d6d6c)
  for(const x of [-6.37,-.2])m.fine.box(side,x,1.76,2.98,.15,3.83,.17,metal)
  for(const sign of [-1,1])m.windows(m.face(9.56,2.12+sign*11.03,sign===1?S:N,30.41),
    'ribbon',positions(5,5.86),[7.29],4.32,2.22)
}

export function family(m:Site) {
  // Schoenbaum and the adjoining school share one continuous OSM footprint.
  // The rounded east wing steps down to a single floor.
  m.shell(4.89,rose,0x636463)
  m.block(-21.97,-10.69,99.41,22.58,8.63,rose,4.84,0xbcb4a8)
  m.block(-49.72,15.52,44.51,30.29,8.65,rose,4.86,0xbab0a2)
  m.block(35.54,-2.38,15.91,55.73,12.34,rose,4.84,0xada497)
  m.block(2.97,-21.32,33.31,5.96,9.03,red,4.85,0x969388)
  m.hip(-49.77,14.92,44.66,31.84,8.77,3.42,0x827c75)
  m.block(-49.4,15.3,23.91,14.42,11.89,0xbaa086,8.63,0xb7ab9b)
  m.air(-49.76,13.75,11.96,11.46,3.57,1.1)
  m.air(-39.57,-10.41,8.71,6.04,5.07,2.84)
  m.air(-57.69,-12.71,8.71,5.77,5.37,3.04)
  m.air(5.61,-17.83,9.05,6.72,5.81,1.24)
  m.air(37.53,-7.6,12.36,7.18,6.13,.67)
  function rooms(f:Face,y:number,n:number){
    const step=f.w/n
    for(const u of positions(n,step)){
      const width=step*.72
      m.windows(f,'curtain',[u],[y+.51,y+4.83],width,2.65,.14,false)
      for(const s of [-1,1])m.fine.box(f,u+s*width*.48,y+3.99,.23,.16,6.72,.24,stone)
      m.solid.box(f,u,y+7.58,.17,width+.23,.22,.33,cream)
      m.fine.box(f,u,y+3.35,.19,width+.1,.17,.22,cream)
    }
    m.ribbon(f,8.53,.28,.4,cream)
    for(const u of positions(n-1,step)) {
      m.solid.box(f,u,4.31,.26,.59,8.97,.52,0xad5842)
      m.solid.box(f,u,8.74,.28,.86,.27,.72,cream)
    }
  }
  rooms(m.face(-42.64,-22.06,N,57.97),0,8)
  rooms(m.face(3.09,-24.5,N,33.61),0,4)
  rooms(m.face(-71.77,-11.4,W,20.73),0,3)
  rooms(m.face(-72.46,16.49,W,31.23),0,4)
  rooms(m.face(-49.64,30.9,S,44.82),0,6)
  for(const [x,z,w] of [[-13.23,2.22,14.97],[12.21,2.56,14.96],[-25.69,.71,10.26]]){
    m.block(x,z-.97,w,1.99,8.7,red,4.79)
    rooms(m.face(x,z+.09,S,w),0,2)
  }
  const front=m.face(-39.14,-22.05,N,15.87)
  m.doors(front,0,.04,.24,5.47,false)
  m.solid.box(front,0,3.61,1.81,9.06,.58,3.83,0x9d2932)
  m.text(front,0,3.35,3.79,8.96,.54,cream)
  for(const s of [-1,1]){
    m.fine.box(front,s*4.08,1.69,3.53,.147,3.66,.142,metal)
    m.hedge(front,s*8.47,2.17,6.4,.74,1.44)
  }
  m.marker(front,6.21,6.49)
  for(const i of [17,19,21,22,23,24,25,30,32,34,39]){
    const edge=m.osmEdge(i)
    const n=Math.ceil(edge.w/7.36)
    m.windows(edge,'ribbon',positions(n,edge.w/n),[1.46],edge.w/n*.79,2.17,.09)
  }
  m.doors(m.osmEdge(17),.91,.12,.3,4.29,false)
  m.doors(m.osmEdge(34),-.43,.08,.3,3.27,false)
  m.curtain(m.face(27.55,10.22,W,31.51),4.93,11.76,2,'blue')
  m.windows(m.face(43.53,-1.79,E,54.71),'ribbon',positions(7,7.42),[8.37],5.27,2.31)
}

export function extension(m:Site) {
  m.shell(3.47,red,0x715047)
  gable(m,m.face(18.61,.58,E,18.43),0,3.39,.12,18.87,37.6,4.52,0x9c5142,0x855541,shadow)
  const f=m.face(0,-9.67,N,3.57)
  gable(m,f,0,3.39,.41,4.88,5.12,2.54,0xa55844,0x7f564c,oak)
  porch(m,f,0,.06,4.17,3.19,1.34,oak)
  m.doors(f,0,0,.24,2.76,false)
  m.text(f,0,3.39,.51,3.71,.44,cream)
  m.paving(f,0,.61,4.52,5.87)
  m.marker(f,-5.18,4.43)
  for(const s of [-1,1]){
    const side=m.face(s*10.24,-8.71,N,16.74)
    m.windows(side,'sash',[-6.44,-1.91,1.93,6.41],[.71],1.57,1.97)
    m.hedge(side,0,1.27,13.68,.51,1.12)
    m.windows(m.face(18.61*s,.58,s>0?E:W,18.28),'office',positions(3,4.49),[.76],2.11,1.87,.22)
  }
  m.windows(m.face(0,9.83,S,37.12),'office',positions(8,4.33),[.72],2.27,1.91)
  const sign=m.face(4.57,-15.31,N,1)
  bar(m.fine,sign(0,.01),sign(0,7.4),.046,metal)
}
const oak=0x5c4336
