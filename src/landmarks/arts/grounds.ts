import { random } from '../../data'
import { bay, type Bay } from '../stadium/geometry'
import { type Site, concrete, east, iron, north, origin, south, west, zinc } from './site'

// This batch follows the DEM at each vertex, independently of the level
// buildings. A short strip of pavers stays aligned when grades change.
export function grounds(m:Site){
  const t=m.trim,rng=random(713)
  const tile=(f:Bay,x:number,z:number,w:number,l:number,y:number,brick=false)=>{
    const n=Math.ceil(w/2.6),k=Math.ceil(l/2.7)
    for(let i=0;i<n;i++)for(let j=0;j<k;j++){
      const u=x+(i+.5-n/2)*w/n,v=z+(j+.5-k/2)*l/k
      t.top(f,u,v,y,w/n,l/k,brick?0xf9eee3:
        [0xc4bdb2,0xbbb6ae,0xc6bfb3][Math.floor(rng()*3)],brick?'pavers':undefined)
    }
  }
  function bench(f:Bay,x:number,z:number){
    for(const i of [-1,1]){
      t.box(f,x+i*.96,.29,z,.16,.47,.61,0x6d5140)
      t.box(f,x+i*.96,.095,z,.44,.16,.65,0x615047)
    }
    for(let i=-2;i<=2;i++)t.box(f,x,.512,z+i*.129,2.57,.132,.111,i%2?0xb27653:0x9d5c3c)
  }
  function bed(f:Bay,x:number,z:number,w:number,l:number){
    t.box(f,x,.081,z,w,.17,l,0x544233)
    for(const s of [-1,1]){
      t.box(f,x,.112,z+s*l*.5,w,.159,.086,concrete)
      t.box(f,x+s*w*.5,.112,z,.082,.162,l,concrete)
    }
    const n=Math.floor(w*l*2.21)
    for(let i=0;i<n;i++){
      const u=x+(rng()-.5)*(w-.26),v=z+(rng()-.5)*(l-.28),h=.44+rng()*.5
      const [a,,b]=f(u,0,v),angle=rng()*Math.PI
      const color=[0xadc56b,0x9da25e,0xfad892,0xcbbe88,0xe9cd81][Math.floor(rng()*5)]
      for(let j=0;j<2;j++)t.face(bay(a,b,angle+j*east),'rush',0,.12,0,.43+h*.46,h,color)
    }
  }
  function sign(f:Bay,music:boolean){
    for(const i of [-1,1])t.box(f,i*.889,.669,0,.074,1.39,.114,zinc)
    t.box(f,0,.884,0,1.91,.81,.08,0x37393d)
    t.box(f,0,1.335,0,1.956,.163,.124,0xb01227)
    t.face(f,music?'timashev':'theatre',0,.741,.053,1.59,.431)
  }
  // Brick mall between the two projecting corners.
  tile(origin,-5.47,81.81,63.31,8.46,.075,true)
  tile(origin,-24.15,75.81,12.54,3.54,.078,true)
  tile(origin,-25.75,87.74,10.45,3.39,.074,true)
  tile(origin,-3.53,74.93,28.8,5.63,.069)
  for(const z of [77.53,86.07])t.top(origin,-5.48,z,.086,63.39,.191,0x91624a)
  bed(origin,-12.83,74.69,8.62,2.48)
  bed(origin,.37,74.48,9.72,2.07)
  bed(origin,8.68,74.49,4.16,1.98)
  bench(origin,-6.41,74.84)
  bench(origin,3.66,76.34)
  sign(bay(-15.12,76.88,.31),false)
  sign(bay(-17.83,88.62,north-.15),true)

  // College Road apron and a border of ornamental grasses.
  const f=bay(0,0,west)
  tile(f,40.14,32.92,73.11,8.04,.066)
  tile(f,133.97,33.15,95.42,7.37,.068)
  for(const [lo,hi,side] of [[20.53,41.72,29.85],[52.03,70.4,29.85],[98.01,108.36,30.55],
    [116.5,141.28,30.55],[149.27,165.62,30.55]]){
    bed(f,(lo+hi)*.5,side,hi-lo,1.11)
  }
  for(const z of [27.76,67.71,101.21,131.23,156.77])bench(f,z,31.68)
  tile(origin,-21.1,179.71,18.45,5.08,.081)
  tile(origin,-26.9,175.76,5.39,7.12,.089)
  sign(bay(-14.07,181.31,-.43),true)
  bed(origin,-4.17,181.34,13.44,1.74)
  tile(origin,-3.2,184.14,14.63,3.68,.066)
  // Threshold paving, a pair of bicycle corrals and street furniture.
  for(const [x,z,w,l] of [[-56.98,1.31,10.33,4.22],[-57.33,15.41,10.82,3.36],
    [-57.04,28.71,10.79,3.35],[36.78,60.53,5.54,9.26],[20.13,7.91,9.49,4.85],
    [24.07,-36.61,3.12,14.38],[1.05,-36.2,16.4,11.37],[82.29,-31.91,25.12,8.45],
    [73.91,-151.23,7.03,14.33],[40.99,-152.45,3.44,11.38]]){
    tile(origin,x,z,w,l,.066)
  }
  // Carry the asphalt under the open lower deck and past the gates.
  for(let i=0;i<13;i++)for(let j=0;j<10;j++)
    t.top(origin,-11.85+i*5.97,-99.88+j*6.1,.12,5.97,6.1,0x696a68)
  for(const x of [-5.31,-1.17,2.97]){
    t.top(origin,x,-36.57,.102,.21,2.04,0xe3d9b8)
    const p=bay(x,-37.2,0)
    t.quad(p(-.56,.102),p(.56,.102),p(0,.102,-1.22),p(0,.102,-1.22),0xe3d9b8)
  }
  for(const [x,z,ang] of [[-57.11,-3.71,east],[42.36,60.67,south],[79.32,-150.4,north]]){
    const p=bay(x,z,ang)
    tile(p,0,0,4.53,2.55,.072)
    for(let i=-2;i<=2;i++){
      const u=.865*i
      for(const s of [-1,1])t.box(p,u,.45,s*.372,.053,.855,.052,iron)
      t.box(p,u,.883,0,.055,.059,.777,iron)
    }
  }
  for(const x of [-65.53,-75.07])bed(origin,x,43.02,7.18,1.39)
  bed(origin,28.02,56.92,5.82,1.34)
  bed(origin,50.51,56.91,14.91,1.25)
  bench(origin,47.93,58.53)
  bench(origin,-67.19,44.69)
}

