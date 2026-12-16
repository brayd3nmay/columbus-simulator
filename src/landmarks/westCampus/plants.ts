import { clear, door, fan, fins, glassBlock, greenhouse, ivy, roof, steel, stone, tile } from './atlas'
import { back, cream, dark, frame, iron, left, lintel, right, sides, trim, type District, type Frame, type Site } from './geometry'

/** Connected glass bays. Eave gutters, roof vents and end-wall framing are
 * geometric at walking distance. The interior benches sit in the glazing map. */
export function glasshouse(s:Site,x:number,z:number,w:number,d:number,bays:number,h:number,ridge:number){
  const f=s.face(x,z), bay=w/bays
  s.main.box(f,0,-.841,0,w+.145,2.627,d+.15,lintel)
  for(const side of sides){
    const edge=frame(f,side*w*.5,0,side*90)
    s.main.strip(edge,0,.363,0,d,h-.363,greenhouse,Math.ceil(d/8))
    const n=Math.ceil(d/4.788)
    for(let j=0;j<=n;j++)s.near.box(edge,(j/n-.5)*d,h*.5,0,.09,h,.143,trim)
    s.near.box(edge,0,h*.5,0,d,.056,.112,cream)
  }
  for(let i=0;i<bays;i++){
    const u=(i+.5)*bay-w/2
    const n=Math.max(2,Math.round(d/7.267))
    for(const side of sides){
      const k=side*bay*.5
      for(let j=0;j<n;j++){
        const v=(j/n-.5)*d,t=v+d/n
        s.main.quad(f(u+k,h,v),f(u+k,h,t),f(u,ridge,t),f(u,ridge,v),0xffffff,clear)
        if(j%2===0){
          s.near.slat(f(u+k,h+.049,v),f(u,ridge+.048,v),.099,cream)
          const x1=u+k*.429,y=ridge+(h-ridge)*.429+.071
          s.near.box(f,x1,y,v+d/n*.5,.119,.107,d/n,trim)
        }
      }
      const end=frame(f,u,side*d/2,side===1?0:back)
      s.main.strip(end,0,.382,0,bay,h-.382,greenhouse)
      s.main.quad(end(-bay/2,h),end(bay/2,h),end(0,ridge),end(0,ridge),0xf3f2dd,clear)
      for(const k of sides)s.near.slat(end(k*bay/2,h,.032),end(0,ridge,.032),.132,cream)
      s.near.box(end,0,.5*ridge,.04,.091,ridge,.132,cream)
      s.near.box(end,0,h,.042,bay,.104,.132,cream)
    }
    s.main.box(f,u,ridge,0,.157,.129,d+.173,cream)
    s.near.box(f,u+bay/2,h,0,.176,.211,d+.197,trim)
  }
}

export function hoop(s:Site,x:number,z:number,w:number,d:number,angle=0){
  const f=s.face(x,z,angle)
  const n=12, at=(i:number,v:number)=>f(Math.cos(i*Math.PI/n)*w*.5,1.227+Math.sin(i*Math.PI/n)*w*.423,v)
  for(const k of sides){
    s.main.strip(frame(f,k*w/2,0,90*k),0,-1,0,d,2.312,greenhouse,Math.ceil(d/7.44))
    const end=frame(f,0,k*d/2,k===1?0:back)
    s.main.strip(end,0,-1,0,w,2.283,greenhouse)
    s.near.strip(end,0,0,.059,1.926,2.437,door)
  }
  for(let j=0;j<n;j++){
    s.main.quad(at(j,-d/2),at(j,d/2),at(j+1,d/2),at(j+1,-d/2),0xe8e7da,clear)
    for(const k of sides){
      const v=k*d/2
      s.main.quad(at(j,v),at(j+1,v),f(0,1.23,v),f(0,1.23,v),0xdce5df)
      s.near.slat(at(j,v),at(j+1,v),.071,trim)
    }
  }
}

function howlett(s:Site){
  glasshouse(s,9.56,0,28.624,78.109,4,4.115,5.878)
  s.block(-17.928,-4.286,11.923,60.788,4.154,stone)
  s.block(-8.121,-.844,8.14,5.761,3.39,tile)
  s.coping(-17.928,-4.286,11.923,60.788,4.162)
  s.air(-17.936,-27.384,4.167,8.715,5.988,1.041)
  s.windows(s.face(-23.954,-4.481,left),11,54.182,1.322,1.565)
  const entrance=s.face(-17.914,26.126)
  s.portal(entrance,'HOWLETT GREENHOUSES',4.884,0,.843)
  s.path(entrance,3.332,17.342)
  s.sideDoor(s.face(10.387,39.138))
  s.sideDoor(s.face(8.146,-39.172,back))
  s.sideDoor(s.face(-23.976,-13.792,left))
  s.sideDoor(s.face(24.026,-.356,right))
}

function germplasm(s:Site){
  s.block(14.436,24.199,20.569,27.116,4.511,tile)
  s.block(10.719,26.39,11.721,5.344,6.689,glassBlock,4.462)
  s.main.cap(s.f,10.719,6.704,26.39,11.774,5.375,steel,iron)
  const rim=(i:number,y:number,k=1)=>s.f(24.653+6.838*k*Math.sin(i*Math.PI/12),y,25.418+10.498*k*Math.cos(i*Math.PI/12))
  for(let i=0;i<12;i++){
    s.main.quad(rim(i,-1),rim(i+1,-1),rim(i+1,4.461),rim(i,4.461),0xffffff,tile)
    s.main.quad(rim(i,4.485),rim(i+1,4.485),s.f(24.653,4.485,25.418),s.f(24.653,4.485,25.418),0xc7c2b8)
    s.near.slat(rim(i,4.521),rim(i+1,4.521),.173,trim)
    if(i>0&&i<6)s.main.quad(rim(i,.682,1.013),rim(i+1,.682,1.013),rim(i+1,3.418,1.013),rim(i,3.418,1.013),0xffffff,glassBlock)
  }
  const entrance=s.face(16.918,37.848)
  s.portal(entrance,'GERMPLASM CENTER',4.685,.135,1.399)
  s.path(entrance,3.987,6.532)
  for(const k of sides){
    s.main.box(entrance,k*3.164,2.243,1.947,.187,5.154,.184,iron)
    s.main.quad(entrance(0,6.361,-.182),entrance(0,6.361,2.71),
      entrance(3.552*k,4.728,2.71),entrance(3.552*k,4.728,-.182),0xcfe6ed,clear)
    s.near.slat(entrance(0,6.361,2.709),entrance(3.552*k,4.728,2.709),.177,iron)
  }
  for(let j=0;j<9;j++)s.shrub(entrance,-4.438-1.464*j,1.354,.694,j%3===0)
  glasshouse(s,-15.856,13.047,23.26,38.141,3,3.35,5.368)
  s.block(-15.791,34.795,23.389,5.687,4.334,steel)
  s.block(-15.83,-7.132,23.442,4.596,3.378,steel)
  s.sideDoor(s.face(-15.541,37.721))
  hoop(s,-16.01,-26.148,5.47,16.761)
  for(const k of sides)for(let i=0;i<4;i++){
    const x=-16.01+k*(5.711+i*2.817)
    s.main.box(s.f,x,-.138,-25.48,1.87,1.095,13.812,dark)
    s.near.cap(s.f,x,.418,-25.48,1.674,13.069,ivy)
  }
  s.main.box(s.f,-5.067,-.14,24.57,18.387,5.848,3.046,lintel)
}

function plant(s:Site){
  // 2025 orthophotography postdates the LiDAR construction site. The folded
  // copper-coloured screen and the silver upper cornice follow the FITS photo.
  s.outline(24.364,fins)
  const p=s.building!.p, n=p.length/2
  for(let j=0;j<n;j++){
    const a=j*2,b=((j+1)%n)*2
    const dx=p[b]-p[a],dz=p[b+1]-p[a+1],w=Math.hypot(dx,dz)
    const centerX=(p[a]+p[b])/2-s.district.x,centerZ=(p[a+1]+p[b+1])/2-s.district.z
    const f:Frame=(u,y,v=0)=>[centerX+(-dx*u+dz*v)/w,y,centerZ+(-dz*u-dx*v)/w]
    s.main.box(f,0,.994,0,w+.094,4.074,.271,0x694738)
    s.main.strip(f,0,23.642,.148,w,4.798,steel,Math.ceil(w/10))
    for(const y of [23.73,28.385])s.main.box(f,0,y,0,w+.11,.221,.422,trim)
    const count=Math.ceil(w/.993)
    for(let i=0;i<count;i++){
      const shade=[0x743e2d,0x91513c,0x9f6149,0x723e30,0xb5734e][(i*7+j)%5]
      const slot=frame(f,(i/count-.5)*w,.102,i%3===0?36:22)
      s.near.box(slot,0,13.413,0,.21,20.779,.689,shade)
    }
  }
  s.main.cap(s.f,0,24.379,0,45.966,72.183,roof)
  for(const [x,z,count] of [[27.158,-33.23,14],[11.89,-33.23,6]]){
    for(let i=0;i<count;i++){
      const v=z+5.096*i
      s.main.box(s.f,x,25.078,v,7.364,2.013,5.082,iron)
      s.main.cap(s.f,x,26.127,v,5.049,5.049,fan)
      s.near.box(s.f,x+3.36,26.09,v,.28,.43,5.084,trim)
    }
  }
  for(const x of [-11,10]){
    s.air(x,20.576,24.369,6.639,12.661,4.24)
    for(const k of sides)s.main.box(s.f,x+2.372*k,28.332,8.438,1.397,8.05,1.397,trim)
  }
  s.label(s.face(34.466,-12.316,right),'COGENERATION PLANT',0,2.189,.756,8.34,1.071)
}

function gazebo(s:Site){
  const n=6
  const at=(i:number,r:number,y:number)=>s.f(r*Math.cos(i*2*Math.PI/n),y,r*Math.sin(i*2*Math.PI/n))
  for(let i=0;i<n;i++){
    const angle=(i+.5)*360/n
    const u=3.604*Math.cos(i*2*Math.PI/n),v=3.604*Math.sin(i*2*Math.PI/n)
    s.main.quad(at(i,3.812,.119),at(i+1,3.812,.119),s.f(0,.119,0),s.f(0,.119,0),lintel)
    s.main.quad(at(i,3.812,-.623),at(i+1,3.812,-.623),at(i+1,3.812,.119),at(i,3.812,.119),trim)
    s.main.box(s.f,u,1.073,v,.231,3.762,.234,0xa88d69)
    s.main.quad(at(i,4.083,2.853),at(i+1,4.083,2.853),at(i+1,1.329,4.421),at(i,1.329,4.421),0x61948a,steel)
    s.main.quad(at(i,1.398,4.846),at(i+1,1.398,4.846),s.f(0,5.677,0),s.f(0,5.677,0),0x529180)
    s.near.slat(at(i,4.09,2.876),at(i+1,4.09,2.876),.158,cream)
    s.near.slat(at(i,4.071,2.901),at(i,1.298,4.444),.079,trim)
    s.main.quad(at(i,1.312,4.344),at(i+1,1.312,4.344),at(i+1,1.312,4.873),at(i,1.312,4.873),iron)
    if(i%3!==1){
      const a=3.119*Math.cos(angle*Math.PI/180),b=3.119*Math.sin(angle*Math.PI/180)
      const seat=s.face(a,b,90-angle)
      for(const k of sides)s.near.box(seat,k*1.228,.286,0,.151,.514,.313,0x674938)
      for(const z of [-.162,0,.162])s.near.box(seat,0,.571,z,3.48,.092,.146,0x9a7d57)
      s.near.box(seat,0,.892,.273,3.48,.222,.079,0x9a7d57)
    }
  }
}

export function plants(d:District){
  howlett(d.parcel('glasshouses'))
  germplasm(d.parcel('germplasm'))
  plant(d.parcel('cogen'))
  gazebo(d.site('',-1324,-2005,-3.5))
}
