import { pi } from '../shop/room'
import { finish as f } from '../shop/light'
import { type Pub, flights, iron, brick, oak, walnut, brass, storey as H } from './plan'
import { type Art, lampSign, plaque, tv } from './art'

function slabs(r:Pub){
  const slab=(l:number,u:number,a:number,b:number,y:number)=>r.plank((l+u)/2,(a+b)/2,u-l,b-a,y)
  slab(-4.16,5.52,-16.33,.03,0)
  slab(-5.96,-4.16,-16.33,-8.6,0)
  slab(-3.1,5.52,-21.39,-16.33,0)
  // The planks wrap around the two stairwells rather than covering them.
  slab(-4.16,5.52,-1.47,.03,H)
  slab(-4.16,3.73,-6.73,-1.47,H)
  slab(5.31,5.52,-6.73,-1.47,H)
  slab(-4.16,5.52,-8.6,-6.73,H)
  slab(-5.96,5.52,-9.97,-8.6,H)
  slab(-4.12,5.52,-15.36,-9.97,H)
  slab(-5.96,-5.70,-15.36,-9.97,H)
  slab(-5.96,5.52,-16.33,-15.36,H)
  slab(-3.1,5.52,-21.39,-16.33,H)
  for(const [x,z,w,d] of [[.68,-4.30,9.68,8.6],[-.22,-12.465,11.48,7.73],[1.21,-18.86,8.62,5.06]]){
    r.box(x,H+2.88,z,w,.16,d,0x795846,f.plaster)
  }
  for(const y of [0,H]){
    r.wallAt(-4.15,-4.29,.15,8.65,y)
    r.wallAt(5.5,-10.68,.17,21.49,y)
    r.wallAt(-5.94,-12.47,.16,7.82,y,brick,f.brick)
    r.wallAt(-5.04,-8.6,1.95,.14,y)
    r.wallAt(-4.53,-16.33,2.95,.14,y,brick,f.brick)
    r.wallAt(-3.1,-18.84,.16,5.10,y)
    // Structural beams and exposed conduit.
    for(const z of [-1.10,-8.56,-9.59,-15.84,-17.82,-20.8]){
      const rear=z< -16,side=z< -8.6&&!rear
      const w=rear?8.50:side?11.32:9.52
      r.box(5.42-w*.5,y+2.778,z,w,.143,.148,0x4a291d,f.timber)
      r.rod(5.42-w,y+2.722,z-.13,5.42,y+2.722,z-.13,.018,iron)
    }
    r.box(5.367,y+.14,-10.68,.139,.28,21.3,0x412319,f.timber)
    r.box(-4.00,y+.15,-4.3,.13,.30,8.54,0x47211a,f.timber)
  }
}

// Brick piers carry three arches beside the main counter. The lower curve
// uses individually tilted wedge courses and clear, full-height openings.
function arcade(r:Pub,a:Art,y:number){
  const x=y===0?1.1:.96
  const depth=.29,top=2.81
  const gaps=y===0?[[-2.08,1.62],[-4.82,1.54],[-7.39,1.62]]:[[-2.37,1.68],[-6.72,1.78]]
  let end=0
  for(const [z,w] of gaps){
    const rad=w*.5,t=z+rad,base=1.72
    r.wallAt(x,(t+end)/2,depth,end-t,y,brick,f.brick)
    for(const s of [-1,1]){
      const u=z+s*(rad+.077)
      r.box(x,y+base*.50,u,depth+.045,base,.152,0x9b5a3a,f.brick)
    }
    r.box(x,y+(base+rad+top)*.5,z,depth,top-base-rad,w,brick,f.brick)
    const n=36
    for(let i=0;i<n;i++){
      const q=-rad+w*(i+.5)/n
      const curve=Math.sqrt(Math.max(0,rad*rad-q*q))
      r.box(x,y+base+(curve+rad)*.5,z+q,depth,Math.max(.015,rad-curve),w/n,brick,f.brick)
    }
    for(let i=0;i<19;i++){
      const angle=(i+.5)*pi/19
      const u=rad+.061
      r.box(x,y+base+u*Math.sin(angle),z+u*Math.cos(angle),depth+.068,.199,u*.178,i%2?0xa15e43:0xb66a45,f.plaster).rotateX(pi/2-angle)
    }
    end=z-rad
  }
  r.wallAt(x,(end-9.15)*.5,depth,end+9.15,y,brick,f.brick)
  r.box(x,y+2.866,-4.56,.41,.20,9.13,walnut,f.timber)
  if(y===0){
    r.frame(x-.20,-4.82,-pi/2,()=>lampSign(r,a,0,0,2.60,0,1.02))
    for(const z of [-3.49,-6.06]){
      r.box(x-.236,1.04,z,.22,.084,.83,oak,f.timber)
      r.rod(x-.28,1.01,z,x-.18,.66,z,.036,walnut)
    }
  }else{
    r.frame(x-.18,-4.51,-pi/2,()=>plaque(r,a.darts,0,2.12,0,1.11,.48))
  }
}

function passage(r:Pub,x:number,z:number,w:number,y:number){
  r.box(x,y+2.54,z,w,.70,.21,walnut,f.timber)
  r.box(x,y+2.23,z,w+.23,.17,.29,0x643620,f.timber)
  for(const s of [-1,1]){
    r.box(x+s*w*.5,y+1.11,z,.138,2.22,.28,0x49261c,f.timber)
    r.stop(x+s*w*.5,z,.138,.28,y)
  }
}

function partitions(r:Pub,a:Art,y:number){
  r.wallAt(-2.57,-9.15,2.94,.183,y,brick,f.brick)
  r.wallAt(1.79,-9.15,1.74,.18,y,brick,f.brick)
  r.wallAt(4.985,-9.15,1.03,.165,y,brick,f.brick)
  passage(r,-.09,-9.15,2.02,y)
  passage(r,3.57,-9.15,1.82,y)
  if(y===0){
    lampSign(r,a,2,-.09,2.577,-8.997,1.23)
    plaque(r,a.game,1.79,1.87,-9.013,1.15,.525)
    plaque(r,a.pool,3.56,2.55,-9.016,1.09,.47)
    r.frame(4.52,-1.47,0,()=>plaque(r,a.stairs,0,2.694,.028,1.21,.487))
    r.frame(-4.91,-15.36,pi,()=>plaque(r,a.stairs,0,2.694,.028,1.21,.487))
  }else{
    plaque(r,a.darts,3.57,y+2.55,-9.016,1.11,.48)
  }
  for(const [l,u] of [[-3.1,-2.4],[-.45,3.08],[5.04,5.51]]){
    r.wallAt((l+u)/2,-16.33,u-l,.18,y,brick,f.brick)
  }
  passage(r,-1.425,-16.33,1.95,y)
  passage(r,4.06,-16.33,1.96,y)
  plaque(r,y?a.rest:a.patio,4.06,y+2.54,-16.19,1.02,.42)
  tv(r,a,1.32,y+2.04,-16.18,1.53)
  r.wallAt(-.10,-21.35,6,.17,y)
  r.wallAt(5.28,-21.35,.48,.17,y)
  passage(r,3.98,-21.35,2.10,y)
  plaque(r,y?a.exit:a.patio,3.98,y+2.54,-21.20,1.08,.46)
  r.frame(3.98,-21.51,pi,()=>lampSign(r,a,1,0,y+2.51,0,.94))
}

// The covered porch and street-facing windows give the entrance a real
// exterior view. Frambes lies to the south, across the positive Z axis.
function frontage(r:Pub,a:Art){
  r.stop(.67,0,9.72,.18)
  r.stop(.67,-.052,9.72,.39,H)
  for(const [l,u] of [[-4.15,-.72],[.72,5.55]]){
    const x=(l+u)*.5,w=u-l
    r.box(x,.58,0,w,1.16,.18,walnut,f.timber)
    r.box(x,2.55,0,w,.85,.18,walnut,f.timber)
    r.box(x,1.18,0,w,.10,.32,oak,f.timber)
    for(let i=0;i<=4;i++)r.box(l+w*i/4,1.63,0,.09,1.04,.16,walnut,f.timber)
    for(let i=0;i<4;i++)r.box(x,1.30+i*.239,.028,w,.042,.04,iron)
  }
  r.frame(0,0,pi,()=>{
    r.box(0,.39,0,1.40,.78,.18,walnut,f.timber)
    r.box(0,2.64,0,1.45,.73,.19,walnut,f.timber)
    r.box(0,2.131,0,1.4,.286,.17,walnut,f.timber)
    for(const s of [-1,1])r.box(.618*s,1.38,0,.22,1.34,.21,walnut,f.timber)
    plaque(r,a.exit,0,2.49,.122,.552,.24)
    r.box(0,.946,.15,1.27,.049,.066,brass,f.brass)
    r.box(-.67,H+1.425,0,9.72,2.85,.17,0x75402b,f.timber)
    for(const x of [-3.75,-1.54,1.54,3.63]){
      r.box(x,H+1.51,.13,.59,.61,.15,iron,f.timber)
      r.box(x,H+1.51,.21,.49,.5,.018,0xd9e9ed,18)
      r.box(x,H+1.51,.23,.49,.036,.042,walnut)
    }
    tv(r,a,.13,H+2.21,.18,1.24)
  })
  r.box(.67,-.095,1.44,9.73,.20,2.88,0x71503c,f.floor)
  r.box(.67,2.67,1.47,9.73,.104,2.96,0x862a2a)
  for(let x=-4;x<6;x+=1.43){
    r.box(x,1.33,2.68,.09,2.66,.09,iron)
    r.box(x,.48,2.66,1.39,.96,.16,0x8a7564,f.brick)
  }
  for(const y of [1,1.23])r.box(.67,y,2.66,9.70,.068,.084,walnut,f.timber)
  r.box(2,-.52,0,100,.17,100,0x5b5753,17)
  for(let x=-21;x<22;x+=4){
    r.box(x,6,18,3.95,14,5,x%3?0xc08460:0xb98e73,17)
    for(const h of [1.6,5,8.2])r.box(x,h,15.4,2.41,2.29,.13,0x9db0ad,18)
  }
}

export function shell(r:Pub,a:Art){
  slabs(r)
  flights(r)
  frontage(r,a)
  for(const y of [0,H]){
    arcade(r,a,y)
    partitions(r,a,y)
  }
}
