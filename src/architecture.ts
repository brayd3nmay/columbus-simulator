import type { Building, Footprint } from './data.ts'
import { pitchedCap } from './roof.ts'
import { elevation } from './elevation.ts'

// One interleaved buffer per spatial tile. The material and finish values are
// constant across a face. No per-building uniforms, textures or draw calls.
export const stride=12

function seedFor(id:string) {
  let k=Number(id.slice(1))|0
  k=Math.imul(k^(k>>>16),0x7feb352d)
  k=Math.imul(k^(k>>>15),0x846ca68b)
  return ((k^(k>>>16))>>>0)/4294967296
}

type Outline = Pick<Footprint,'p'|'i'> & {holes?:number[]}

export function buildingTile(tile:Building[]) {
  const vertices:number[]=[], indices:number[]=[]
  for(const b of tile){
    const {profile:roof,h,s,base:grade=0,detail=0,roofColor=-1,wallColor=-1}=b
    const seed=seedFor(b.id),eaves=roof?.e??h,foot=b.minHeight??0
    const family=(detail>>4)&7
    const spacing=s===2?2.22:family===6?4.3:family===3?3.06:s===3?4.64:3.24
    const rowHeight=((roof?.f==='step'?h:eaves)-foot)/Math.max(1,b.l)
    // Extra plinth where the grade drops below a level threshold. A raised
    // building passage is capped underneath and has no ground-level plinth.
    function walls(part:Outline,from:number,to:number,upper=false){
      const {p}=part
      let start=0
      const rings=part.holes
      for(let ring=0;ring<=(rings?.length??0);ring++){
        const end=rings?.[ring]??p.length/2
        for(let j=start;j<end;j++){
          const k=j+1===end?start:j+1
          const x=p[2*j],z=p[2*j+1],x2=p[2*k],z2=p[2*k+1]
          const w=Math.hypot(x2-x,z2-z)
          if(w<.01)continue
          const floor=from>0?from:Math.min(-1.8,elevation(x,z)-grade-1.1,elevation(x2,z2)-grade-1.1,
            elevation((x+x2)/2,(z+z2)/2)-grade-1.1)
          const count=Math.max(1,Math.round(w/spacing))
          const type=w<1.1||upper&&to-from<2.35?5:s
          const base=vertices.length/stride
          const sy=upper?Math.max(1,Math.round((to-from)/rowHeight))/(to-from):1/rowHeight
          const bottom=(floor-from)*sy,top=(to-from)*sy
          const style=upper?(detail&15):detail
          vertices.push(
            x,grade+floor,z,0,bottom,to-from,type,seed,count,grade+from,style,wallColor,
            x2,grade+floor,z2,count,bottom,to-from,type,seed,count,grade+from,style,wallColor,
            x2,grade+to,z2,count,top,to-from,type,seed,count,grade+from,style,wallColor,
            x,grade+to,z,0,top,to-from,type,seed,count,grade+from,style,wallColor)
          indices.push(base,base+1,base+2,base,base+2,base+3)
        }
        start=end
      }
    }
    function deck({p,i}:Outline,y:number,surface=-1){
      const first=vertices.length/stride
      for(let j=0;j<p.length;j+=2)vertices.push(
        p[j],y+grade,p[j+1],p[j],p[j+1],y,s,seed,surface,grade,detail,roofColor)
      for(const k of i)indices.push(first+k)
    }

    walls(b,foot,eaves)
    if(foot>0)deck(b,foot,-3)
    if(!roof||roof.f==='step'){
      deck(b,eaves)
      if(roof?.f==='step')for(const tier of roof.tiers){
        if(tier.h<=eaves+.01)continue
        walls(tier,eaves,tier.h,true)
        deck(tier,tier.h)
      }
      continue
    }

    const cap=roof.f==='mesh'?roof:pitchedCap(b,roof,h)
    const {p,i,w}=cap
    const c=roof.f==='mesh'?1:Math.cos(roof.a),d=roof.f==='mesh'?0:Math.sin(roof.a)
    const start=vertices.length/stride
    for(let j=0;j<p.length;j+=3){
      const x=p[j],y=p[j+1],z=p[j+2]
      vertices.push(x,grade+y,z,c*x+d*z,c*z-d*x,h,s,seed,-2,grade,detail,roofColor)
    }
    for(const k of i)indices.push(start+k)
    if(w.length){
      // Only the vertices on the vertical fascias need wall attributes.
      const shared=new Int32Array(p.length/3)
      for(const k of w){
        if(!shared[k]){
          shared[k]=vertices.length/stride
          vertices.push(p[3*k],p[3*k+1]+grade,p[3*k+2],0,0,eaves,s,seed,0,grade,detail,wallColor)
        }
        indices.push(shared[k])
      }
    }
  }
  return {vertices:new Float32Array(vertices),indices}
}
