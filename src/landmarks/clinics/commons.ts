import { type Point, shadow, type Wall } from '../medical/geometry'
import { brick, glass, masonry } from '../medical/surfaces'
import { coping, door, framed, louver, type Parcel, pilasterSign } from './parcel'

const buff=0xaf896c,slate=0x666563

// Small low-pitched wings tie the brick blocks together. Run the ridgeline
// between the two short ends, including the oblique end at Pennsylvania.
function gabled(s:Parcel,path:Point[],y:number,rise:number){
  const m=s.core
  const vertex=(p:Point,h:number):[number,number,number]=>[p[0],h,p[1]]
  const wall=m.wall(path[0],path[3]),end=m.wall(path[1],path[2])
  const a=vertex(wall.at(wall.length/2),y+rise)
  const b=vertex(end.at(end.length/2),y+rise)
  const [nw,ne,se,sw]=path.map(p=>vertex(p,y))
  m.face([nw,a,b,ne],slate)
  m.face([a,sw,se,b],0x71706d)
  m.face([sw,a,nw],buff)
  m.face([ne,b,se],buff)
}

function sashes(s:Parcel,edge:Wall,count:number,base:number,rows:number) {
  const near=s.near(edge)
  const w=Math.min(1.37,edge.length/count*.47)
  for(let j=0;j<count;j++){
    const u=(j+.5)*edge.length/count
    for(let k=0;k<rows;k++){
      const y=base+k*3.42
      framed(edge,u,w,y,y+1.72,glass(1,1,0x484d52,.51),0x8f8577,.084,.064)
      near.project(u,w+.146,y-.09,y+.03,.218,0xaaa499)
      near.face(u,w,y+.34,y+.39,.145,shadow)
    }
  }
}

// The limestone stair and the projecting low wings frame the Neil Avenue
// entrance. Two irregular roof setbacks follow the lidar cross sections.
export function mershon(s:Parcel) {
  const {core:m,detail:d,plan:p}=s
  const base=m.prism(p,-1.85,3.79,brick(buff),slate)
  for(const [i,edge] of base.entries()){
    if(i===2||i===17||edge.length<6)continue
    sashes(s,edge,Math.max(1,Math.round(edge.length/4.7)),1.09,1)
    coping(s.near(edge),3.84,0x786a5a)
  }
  gabled(s,[p[21],p[0],[-2.36,-3.74],p[20]],3.796,1.13)
  gabled(s,[[1.47,18.01],[16.77,18.01],p[11],p[12]],3.8,1.09)
  gabled(s,[[10.31,-14.86],[17.18,-14.95],[16.99,16.71],[9.63,16.59]],3.814,1.05)
  const middle:Point[]=[[-12.32,-13.81],[-7.62,-13.81],[-2.47,-19.59],p[2],p[3],p[4],
    [10.46,-8.89],[15.67,-3.69],[15.67,-1.52],[10.18,4.08],[10.14,8.28],
    [15.72,13.79],[15.65,21.89],[6.58,21.89],[2.41,17.6],[-2.46,17.61],[-2.46,11.93],
    [-1.32,11.93],p[17],[-9.91,-1.03],[-9.53,-7.41],[-12.32,-9.74]]
  const wings=m.prism(middle,3.785,8.31,brick(buff),0xaaa396)
  for(const i of [6,8,10,11,12,13])sashes(s,wings[i],2,5.13,1)
  const tall:Point[]=[[-9.56,-13.89],[-7.63,-13.89],[-2.39,-19.62],p[2],p[3],p[4],
    [10.23,-8.86],[10.94,-7.31],[10.91,11.23],[7.32,11.23],[3.83,16.83],[-2.31,16.83],
    [-2.31,12],[-1.31,12],p[17],[-9.87,-.98]]
  const high=m.prism(tall,8.298,12.36,brick(buff),0x666967)
  for(const [i,w] of high.entries()){
    if(w.length>=4&&i!==9&&i!==10){
      const count=Math.round(w.length/3.68)
      sashes(s,w,count,8.97,1)
      if(i===3||i===14||i===15||i===5)sashes(s,w,count,5.53,1)
    }
    coping(s.near(w),12.42,0x918474)
  }
  m.box(-1.74,12.52,2.74,16.88,8.23,14.38,brick(0xac8668))
  louver(d.wall([2.76,16.88],[-1.74,16.88]),2.19,2.97,12.58,1.22,0x767572)
  for(const [i,u] of [[2,3.14],[17,10.48]]){
    const wall=base[i],near=s.near(wall)
    wall.face(u,4.01,.09,3.71,.081,0x382f2c)
    door(s,wall,u,3.39,.68,0x886d59)
    for(let j=0;j<5;j++)near.project(u,3.97,.015,.81-j*.143,.58+j*.357,0xbcb2a4)
    for(const sign of [-1,1]){
      const a=u+sign*2.04
      near.project(a,.157,-.33,1.067,2.22,0xbeb0a0)
      near.project(a,.059,1.51,1.59,2.16,0x5a544a)
      for(let k=0;k<5;k++)near.project(a,.047,.84,1.55,.5+k*.407,shadow,.443+k*.407)
    }
  }
  pilasterSign(s,base[0],3.06,2.24,'Mershon Center')
}

export function pennsylvania(s:Parcel) {
  const {core:m,detail:d,plan:p}=s
  const low=m.prism(p,-1.42,3.16,brick(buff),slate)
  for(const edge of low)if(edge.length>5)coping(s.near(edge),3.17,0x5c5044)
  const connector=[p[3],p[4],p[12],p[13]]
  gabled(s,connector,3.17,1.65)
  for(const i of [3,12]){
    sashes(s,low[i],5,.76,1)
    if(i===12)door(s,low[i],16.91,2.18,.02,0x60513d)
  }
  // Three tall blocks turn independently around the landscaped courtyard.
  const masses:Point[][]=[
    [p[5],p[6],p[7],p[8],p[9],p[10],p[11],[9.12,-11.67]],
    [[-13.16,-.76],p[1],p[2],[-5.86,-3.04],[-4.04,-.91],p[14],[-12.77,5.94]],
    [[-15.94,11.11],[-6.69,11.12],...p.slice(16,21)],
  ]
  for(const path of masses){
    const tower=m.prism(path,3.143,6.66,w=>w.length>5?
      masonry(buff,Math.round(w.length/3.12),1,.36,.54):brick(buff),slate)
    for(const w of tower)coping(s.near(w),6.68,0x6d564b)
  }
  for(const [x,z,h] of [[11.17,-17.78,9.38],[-11.7,.01,10.07],[-13.59,11.73,9.82]]){
    const high=m.box(x,z,x+5.16,z+5.28,6.62,h,brick(buff),0x696963)
    louver(s.near(high[1]),2.49,2.65,h-2.15,1.57,0x746f63)
    high[2].strip(h-.12,h,.05,0x5a534b)
    d.drum(x+1.53,z+2.68,.53,h-.11,h+.65,0xb3afaa)
  }
  const fill=m.wall(p[15],p[16])
  fill.face(4.41,8.51,-.26,3.38,.088,glass(7,1,0x34414c,.67))
  door(s,fill,3.07,3.68)
  fill.project(4.48,8.89,2.86,3.71,.61,0x73634e)
  door(s,low[11],1.1,1.65,.04,0x846856)
  s.pad(-6.77,6.96,-1.47,14.47)
}
