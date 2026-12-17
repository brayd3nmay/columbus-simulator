import type { City } from '../../data'
import { light } from '../transit/build'
import { at, type Park, type Plan, type XYZ, cream, ink, metal, motif } from './geometry'
import { balusters, brick, label } from './signs'

// OSM w572783958. The path along the old floodwall is distinct from
// both the winding intermediate walk and the lower riverfront trail.
const walk:Plan[]=[
  [710.9,2598.4],[728.8,2628.2],[737.4,2643.2],[755.2,2681.9],
  [765.5,2714.7],[774.7,2763.8],[775.9,2771.5],[777.2,2793],
  [777.6,2808.8],[777.2,2834.2],[773.5,2872.7],[768.6,2896.1],
  [765.4,2908],[760.1,2931],[756.3,2944.9],[746.9,2968.9],
]
const stone=0xbeb19c,cap=0xe1d7c4
export function preparePromenade(city:City){
  for(const layer of [city.trees,city.lamps]){
    for(let i=layer.length-3;i>=0;i-=3){
      const x=layer[i],z=layer[i+1]
      if(x<612||x>804||z<2592||z>3248)continue
      const upper=walk.some(([a,b],j)=>{
        if(j===0||z<b-48||z>b+6)return false
        const [u,v]=walk[j-1]
        if(z<v-5)return false
        const cx=u+(a-u)*Math.min(1,Math.max(0,(z-v)/(b-v)))
        return Math.abs(x-cx)<(layer===city.trees?9.7:5.6)
      })
      if(upper||(x>749&&x<777&&z>2731&&z<2780)||
         Math.hypot(x-689,z-3171)<26||
         Math.hypot(x-635.6,z-3226.6)<15||
         (x>721&&x<759&&z>2940&&z<2973)){
        layer.splice(i,3)
      }
    }
  }
}

function rail(b:Park,length:number,z:number){
  b.box(0,.077,z,length+.042,.571,.444,stone)
  b.box(0,.351,z,length+.057,.087,.503,cap)
  b.box(0,1.058,z,length+.062,.166,.455,cap)
  b.box(0,.941,z,length+.043,.073,.368,stone)
  const count=Math.ceil(length/3.5)
  for(let i=0;i<count;i++){
    const u=(i/count-.5)*length,v=u+length/count
    b.panel([u,.374,z],[v,.374,z],[v,.969,z],[u,.969,z],0xffffff,motif,balusters)
  }
  b.box(-length/2,.553,z,.597,1.254,.634,stone)
  b.box(-length/2,1.188,z,.701,.125,.706,cap)
}

function swing(b:Park,length:number,end:boolean){
  const x=-length/2,z=-2.71
  if(end){
    b.box(-x,1.642,z,.448,3.782,.48,stone)
    b.box(-x,.351,z,.681,.843,.693,cap)
    b.box(-x,3.286,z,.638,.273,.639,cap)
    b.box(-x,3.475,z,.835,.189,.847,stone)
    b.box(-x,3.685,z,.233,.238,3.693,metal)
  }
  b.box(x,1.642,z,.448,3.782,.48,stone)
  b.box(x,.351,z,.681,.843,.693,cap)
  b.box(x,3.286,z,.638,.273,.639,cap)
  b.box(x,3.475,z,.835,.189,.847,stone)
  b.box(x,3.685,z,.233,.238,3.693,metal)
  for(const s of [-1,1]){
    b.box(0,3.559,z+s*.323,length+.071,.185,.119,metal)
    b.box(0,3.709,z+s*1.223,length+.071,.164,.151,ink)
  }
  for(let i=0;i<9;i++){
    const u=(i/9-.46)*length
    b.box(u,3.857,z,.144,.16,3.446,metal)
  }
  for(let i=0;i<4;i++)b.box(0,3.979,z+(i-1.5)*.776,length+.059,.084,.084,ink)
  b.box(0,3.464,z,1.288,.087,.155,cream,light)
  for(const s of [-1,1]){
    for(const t of [-1,1])b.beam([1.031*s,.619,z+.274*t],[1.066*s,3.537,z+.043*t],.031,metal)
    b.box(1.033*s,.784,z,.061,.466,.076,ink)
    b.box(1.033*s,1.008,z,.082,.066,.641,ink)
    b.box(1.03*s,.591,z,.076,.102,.641,ink)
  }
  for(let i=0;i<5;i++){
    b.box(0,.647,z+(i-2)*.116,2.022,.068,.088,ink)
    b.box(0,.717+i*.122,z-.246-i*.017,2.033,.091,.049,ink)
  }
  b.wash(0,z,5.591,4.123)
}

function colonnade(b:Park){
  // Miter the continuous brick walkway at each turn. Butt-ended rectangles
  // would leave wedges of turf along the outside of the bend.
  const directions=walk.slice(1).map(([x,z],i)=>{
    const [u,v]=walk[i],length=Math.hypot(u-x,v-z)
    return [(v-z)/length,(x-u)/length]
  })
  const normals=walk.map((_,i)=>{
    const a=directions[i-1]??directions[i],c=directions[i]??a
    const scale=1/(1+a[0]*c[0]+a[1]*c[1])
    return [(a[0]+c[0])*scale,(a[1]+c[1])*scale]
  })
  let index=0
  for(let i=1;i<walk.length;i++){
    const [x,z]=walk[i-1],[u,v]=walk[i]
    const length=Math.hypot(u-x,v-z),angle=Math.atan2(z-v,u-x)
    const count=Math.ceil(length/6.887),d=length/count
    b.frame(0,0)
    const steps=count*5
    const paved=(s:number,k:number):XYZ=>{
      const a=normals[i-1],c=normals[i],t=s/steps,r=k*1.398-4.127
      return [x+(u-x)*t+r*(a[0]+(c[0]-a[0])*t),.107,z+(v-z)*t+r*(a[1]+(c[1]-a[1])*t)]
    }
    const [l,t,r,h]=brick
    const tx=(j:number)=>l+(r-l)*j/5,ty=(j:number)=>t+(h-t)*j/6
    for(let j=0;j<steps;j++)for(let k=0;k<6;k++){
      b.panel(paved(j,k),paved(j+1,k),paved(j+1,k+1),paved(j,k+1),0xb78169,motif,
        [tx(j%5),ty(k),tx(j%5+1),ty(k+1)],true)
    }
    const point=(s:number,f:number):Plan=>at(x,z,angle,s,f)
    for(let j=0;j<count;j++,index++){
      const [a,c]=point((j+.5)*d,0)
      b.frame(a,c,angle,d,8.41)
      if(c>2733&&c<2777||c>2939)continue
      rail(b,d,4.034)
      if(index%6===2){
        b.lamp(-d/2,4.031,4.719)
        b.bench(.711,-2.11,2.18,metal)
      }else if(index%6===3||index%6===4){
        b.box(0,.241,-2.543,d-.99,.552,1.881,stone)
        for(let k=-1;k<=1;k++)b.blooms(k*1.362,-2.534,1.92,1.18,index,.44)
      }else swing(b,d,index%6===1||(c<2733&&c+d>=2733)||c+d>2939)
      if(index===5||index===40){
        b.box(0,1.467,3.828,2.963,.57,.125,ink)
        b.sign(0,1.467,3.756,2.886,.522,label(4),Math.PI)
      }
    }
  }
}

function plaza(b:Park){
  // Huntington Plaza. The three low basins share forty-four bronze fish
  // spouts facing the river, with the main promenade clear to their east.
  b.frame(763.83,2755.21,.157,19,40)
  b.pave(0,0,17.549,39.818,0xbd8069,brick,.134,5.64,1.233)
  for(const s of [-1,1]){
    b.bench(-5.888,s*15.82,2.912,metal)
    b.lamp(-6.177,s*17.63)
  }
  for(let i=0;i<7;i++){
    const a=(i-3)*.135
    const [x,z]=at(763.83,2755.21,.157,-10.061+41*(1-Math.cos(a)),41*Math.sin(a))
    b.frame(x,z,a+.157-Math.PI/2,5.771,.568)
    rail(b,5.611,0)
  }
  for(const [x,z,n] of [[3.66,-12.307,14],[-.112,.083,16],[3.79,12.474,14]]){
    const [u,v]=at(763.83,2755.21,.157,x,z)
    const w=n*.587+.384
    b.frame(u,v,-Math.PI/2+.157,w,3.59)
    b.box(0,.19,0,w,.681,3.564,0x88847b)
    b.box(0,.562,0,w+.127,.161,3.699,cap)
    b.box(0,.655,0,w-.162,.038,3.313,0x477e8b)
    b.box(0,.829,-1.461,w-.34,.403,.273,stone)
    for(let j=0;j<n;j++){
      const x=(j-(n-1)*.5)*.587
      b.drum(x,-1.384,.984,.248,.125,.179,0x5b6251,6)
      b.beam([x,1.132,-1.607],[x,1.237,-1.067],.201,0x928868)
      b.drum(x,-1.284,1.202,.174,.096,.017,0x586655,6)
      b.jet([x,1.216,-1.016],[x,.682,1.053],.631,.048,6)
      b.box(x,.682,1.122,.163,.026,.117,cream,light)
    }
    b.wash(0,1.143,w+.221,5.627)
  }
}

function overlook(b:Park){
  b.frame(742.16,2956.42,-.399,21,21)
  b.pave(0,0,21.26,20.786,0xc5b79e,undefined,.094,6,1.127)
  for(const s of [-1,1]){
    b.box(-5.631,.222,5.977*s,6.889,.669,2.481,stone)
    for(let j=0;j<4;j++)b.blooms(-8.021+j*1.584,5.977*s,2.38,1.027,0,.496)
  }
  for(let i=0;i<6;i++){
    const a=(i-2.5)*.249
    const [x,z]=at(742.16,2956.42,-.399,-11.881+16*(1-Math.cos(a)),16*Math.sin(a))
    b.frame(x,z,a-.399-Math.PI/2,4.241,.684)
    rail(b,4,0)
  }
  b.frame(741.27,2953.83,-.399-Math.PI/2)
  b.bench(1.403,-1.252,2.37,metal)
  b.bench(-2.339,-1.252,2.37,metal)
  b.lamp(-6.443,.741)
  b.lamp(6.443,.741)
}

export function promenade(b:Park){
  colonnade(b)
  plaza(b)
  overlook(b)
}
