import { type Wall } from '../medical/geometry'
import { blockO } from '../medical/features'
import { brick, glass, panel } from '../medical/surfaces'
import { type Lot, entry, silver, snow, steel } from './frame'
import { ridge } from './lane'

const enamel=0xa22630
const concrete=0xd6ccc1
const trim=0x8f7872

function ribbons(l:Lot,w:Wall,n:number,floors:number,y0:number,step:number){
  const pitch=w.length/n
  const detail=l.near.near(w)
  for(let j=0;j<floors;j++){
    const y=y0+j*step
    w.strip(y,y+step*.671,.092,enamel)
    for(let i=0;i<n;i++){
      const u=pitch*(i+.5)
      w.face(u,pitch-.682,y+.148,y+step*.637,.141,glass(Math.ceil(pitch/1.68),1,0x557689,.619))
    }
    detail.strip(y+step*.62,y+step*.66,.204,trim)
    detail.strip(y-.126,y+.035,.194,0xddd7cb)
  }
}

export function tower(l:Lot){
  const m=l.core,d=l.near
  const walls=m.prism(l.outline,l.foot,39.385,w=>panel(concrete,Math.ceil(w.length/2.136),11),0xb7b9b9)
  const upper=m.prism([[-13.075,-19.622],[20.037,-19.622],[20.037,11.053],[13.219,13.69],
    [-13.075,-10.865]],39.374,45.241,w=>panel(concrete,Math.ceil(w.length/2.161),2),0xb7b5b2)
  for(const w of walls){
    if(w.length<24)continue
    w.strip(-.329,5.214,.056,glass(Math.ceil(w.length/2.317),1,0x243545))
    ribbons(l,w,5,10,5.486,3.301)
    for(let i=0;i<5;i++)w.project(w.length*(i+.5)/5,.403,-.29,5.442,.287,enamel)
  }
  for(const w of upper){
    if(w.length<29)continue
    const u=w.length*.5
    blockO(w,u+10.25,42.399,2.478,.231)
    w.label('THE OHIO STATE UNIVERSITY',u+10.252,6.953,40.373,.419,.146,'#33363b')
    w.label('Martha Morehouse',u-4.741,16.849,42.898,1.417,.212,'#323542')
    w.label('Medical Plaza Tower',u-4.718,16.917,41.278,1.477,.212,'#323542')
  }
  for(const [x,z] of [[-11.637,-13.254],[13.455,12.281]]){
    m.round(x,z,2.367,l.foot,44.747,0xe7e1d6,15)
    d.round(x,z,2.471,44.595,44.912,0xb9bab5,15)
  }
  l.plant(4.734,-12.177,45.243,7.64,5.77,1.687)
  const east=m.wall([20.082,-19.084],[20.082,11.048])
  entry(l,east,26.126,'Morehouse Tower',6.587,3.281,0,.392)
  l.pad(19.731,2.739,25.912,12.023)
}

export function pavilion(l:Lot){
  const m=l.core,d=l.near
  const low=m.prism(l.outline,l.foot,9.213,w=>panel(concrete,Math.ceil(w.length/1.85),4),0xb3b0a9)
  for(const w of low){
    if(w.length>14)ribbons(l,w,Math.ceil(w.length/13.127),2,1.117,4.318)
    w.strip(8.998,9.34,.086,silver)
  }
  for(const [x,z,u,v] of [[-45.615,-41.873,-5.654,-6.713],[-1.461,-1.218,46.508,41.674]]){
    const sides=m.box(x,z,u,v,9.203,13.293,w=>panel(concrete,Math.ceil(w.length/2.17),3),0xbab7b1)
    for(const w of sides){
      ribbons(l,w,Math.ceil(w.length/12.454),1,9.474,4.361)
      w.strip(13.144,13.426,.161,silver)
    }
  }
  m.box(-12.012,-10.433,11.006,6.353,9.195,14.208,panel(0xbabbb9,10,4))
  for(let i=0;i<4;i++)m.box(-11.717,-10.149+i*4.097,5.233,-7.937+i*4.1,14.185,14.625,0xdeebe5)
  m.box(-47.031,-8.02,-43.735,.033,.358,12.843,enamel)
  const front=m.wall([46.79,42.024],[-21.742,42.024])
  entry(l,front,33.961,'Morehouse Pavilion',7.637,7.15,0,.228)
  for(const x of [8.691,17.223])d.round(x,48.027,.191,l.foot,3.531,steel)
  l.pad(4.323,41.911,21.532,52.847)
  // South and east pedestrian connectors are offset from the main facade.
  for(const [x,z,u,v] of [[-16.418,40.036,-13.364,63.228],[-62.862,60.144,-16.357,63.218],[46.189,-2.361,80.657,.827]]){
    const tunnel=m.box(x,z,u,v,l.foot,3.217,w=>glass(Math.max(1,Math.round(w.length/2.177)),1,0x303c4b),0xd0d4cb)
    for(const w of tunnel)w.strip(2.618,3.41,.068,panel(0xaea699,Math.ceil(w.length/3),1))
  }
}

export function concourse(l:Lot){
  const m=l.core
  const edges=m.prism(l.outline,l.foot,9.114,w=>panel(0xe1e2de,Math.ceil(w.length/1.779),3),0xb8b7b2)
  for(const wall of edges){
    if(wall.length>13){
      wall.face(wall.length*.32,wall.length*.589,.566,3.013,.05,glass(Math.ceil(wall.length/2.612),1,0x39434a))
      wall.face(wall.length*.696,wall.length*.518,4.926,6.441,.06,glass(Math.ceil(wall.length/3.617),1,0x293844))
    }
  }
  const front=m.wall([16.543,23.935],[-29.418,23.935])
  entry(l,front,13.903,'',5.023,2.367)
  front.label('Morehouse Concourse',13.908,9.124,4.457,.863,.114,'#353d42')
  l.plant(-23.85,-4.877,9.134,12.729,9.317,1.309)
  l.pad(-3.831,23.797,9.491,30.434)
}

function gableEntry(l:Lot,wall:Wall,u:number,name:string){
  const near=l.near.near(wall)
  wall.project(u,6.48,-.609,5.672,.906,brick(0xaa6f51))
  const tip=wall.vertex(u,9.318,.902)
  wall.layer.face([wall.vertex(u-3.241,5.662,.902),tip,wall.vertex(u+3.241,5.662,.902)],brick(0xac6d57))
  for(const q of [-1,1]){
    const ends=[wall.vertex(u+q*3.462,5.558,1.06),wall.vertex(u,9.476,1.06),
      wall.vertex(u,9.476,-5.863),wall.vertex(u+q*3.462,5.558,-5.863)]
    wall.layer.face(q<0?ends:ends.reverse(),0x67666d)
  }
  near.face(u,.689,5.364,6.611,.98,glass(1,1,0x44363c))
  entry(l,wall,u,name,3.142,1.438,0,1.007,0x393235)
}

export function outpatient(l:Lot){
  const m=l.core
  const w=m.box(-26.239,-14.693,26.239,14.698,l.foot,3.831,brick(0xbb8061))
  for(const wall of w){
    const n=wall.length>40?6:4,pitch=wall.length/n
    for(let i=0;i<n;i++)wall.face((i+.5)*pitch,pitch*.73,.429,3.15,.085,glass(4,1,0x474240))
    wall.strip(3.713,3.941,.191,snow)
  }
  // Clipped hips leave a flat ridge for the ventilation units.
  m.face([[-26.391,3.762,-14.92],[-21.212,8.518,-9.487],[21.231,8.518,-9.487],[26.391,3.762,-14.92]],0x7b7770)
  m.face([[26.391,3.762,14.92],[21.231,8.518,9.487],[-21.212,8.518,9.487],[-26.391,3.762,14.92]],0x7b7770)
  for(const q of [-1,1]){
    const corners:[number,number,number][]=[[q*26.391,3.762,-14.92],[q*21.231,8.518,-9.487],
      [q*21.231,8.518,9.487],[q*26.391,3.762,14.92]]
    m.face(q===1?corners:corners.reverse(),0x7b7770)
    for(const x of [-16.73,9.325]){
      const dormer=m.box(x,q>0?9.104:-13.511,x+6.241,q>0?13.511:-9.104,5.391,7.271,snow,0x75726b)
      dormer[q===1?2:0].face(3.123,5.613,5.624,7.055,.104,glass(4,1,0x504851))
    }
  }
  m.box(-21.213,-9.485,21.232,9.49,8.429,8.575,0x55565c)
  gableEntry(l,w[2],26.239,'2020 Kenny Road')
  gableEntry(l,w[0],26.239,'')
}

export function integrative(l:Lot){
  const m=l.core
  const w=m.prism(l.outline,l.foot,4.547,brick(0xc08261))
  for(const wall of w)if(wall.length>7){
    wall.face(wall.length*.5,wall.length*.79,.68,3.08,.087,glass(Math.ceil(wall.length/2.367),1,0x3a4349))
  }
  ridge(l,-10.09,-20.989,13.409,1.064,4.526,4.576,0x73706c,brick(0xb7795a))
  ridge(l,-13.629,1.025,1.744,14.763,4.469,3.385,0x73706c,brick(0xb7795a))
  gableEntry(l,m.wall([13.435,-20.782],[13.435,.811]),15.962,'Integrative Medicine')
}
