import type { Bay, Batch } from '../../stadium/geometry'
import { random } from '../../../data'
import { beam, bush, post, steps, walkway } from '../details'
import { panel, type Street } from '../materials'

export const ivory=0xf4eee1, dark=0x292833, stone=0xc6b5a2, iron=0x29272c
export const sides=[-1,1] as const

/** Local x runs toward the back of the right-hand side. */
export function side(f:Bay,sign:number):Bay {
  return (x,y,z=0)=>f(sign*z,y,-sign*x)
}

export function block(material:Batch,f:Bay,l:number,r:number,z:number,back:number,h:number,color:number) {
  material.box(f,(l+r)*.5,h*.5,(z+back)*.5,r-l,h,z-back,color)
}

/** Hipped, clipped or mansard roof. The two insets locate the upper ridge rectangle. */
export function hip(st:Street,f:Bay,l:number,r:number,z:number,back:number,h:number,
                    rise:number,dx:number,dz:number,slate:number) {
  const a=f(l,h,z), b=f(r,h,z), c=f(r,h,back), d=f(l,h,back)
  const A=f(l+dx,h+rise,z-dz), B=f(r-dx,h+rise,z-dz)
  const C=f(r-dx,h+rise,back+dz), D=f(l+dx,h+rise,back+dz)
  st.slate.quad(a,b,B,A,slate)
  st.slate.quad(b,c,C,B,slate)
  st.slate.quad(c,d,D,C,slate)
  st.slate.quad(d,a,A,D,slate)
  if (r-l>2*dx+.001 && z-back>2*dz+.001) st.shell.quad(A,B,C,D,0x6a696a)
}

/** Front gable with projecting roof, soffit, double fascia and rake boards. */
export function gable(st:Street,f:Bay,x:number,z:number,w:number,depth:number,h:number,
                     rise:number,material:Batch,face:number,slate:number,trim=ivory,rake=.24) {
  const half=w/2, eave=z+rake*1.3
  const a=f(x-half,h,z), b=f(x+half,h,z), c=f(x,h+rise,z)
  material.quad(a,b,c,a,face)
  const back=z-depth
  const d=f(x-half,h,back), e=f(x+half,h,back), g=f(x,h+rise,back)
  material.quad(e,d,g,e,face)
  const peak=h+rise+rake*rise/half
  for(const s of sides) {
    const edge=x+s*(half+rake)
    st.slate.quad(f(edge,h,eave),f(x,peak,eave),f(x,peak,back),f(edge,h,back),slate)
    beam(st,f,x,peak-rake*.38,edge,h-rake*.38,eave-rake*.55,rake*1.05,rake*1.45,trim)
    beam(st,f,x,peak,edge,h,eave+.028,rake*.29,.07,0xbdb5a7)
    st.shell.box(f,edge-s*rake/2,h-rake*.24,(eave+back)/2,rake*1.1,rake*.55,eave-back,trim)
  }
}

export function chimney(st:Street,f:Bay,x:number,z:number,y:number,top:number,w:number,color:number) {
  st.wall.box(f,x,(top+y)*.5,z,w,top-y,w*.84,color)
  st.shell.box(f,x,top-.12,z,w+.15,.16,w*.84+.14,stone)
  st.stone.box(f,x,top,z,w+.05,.09,w*.84+.04,dark)
}

/** Pane groups for ribbon windows, divided-light sidelights, dormers and returns. */
export function glazing(st:Street,f:Bay,x:number,y:number,z:number,w:number,h:number,
                         count:number,trim=ivory,tint=0xffffff) {
  st.shell.panel(f,x,y,z+.018,w+.16,h+.16,0x332b29)
  st.shell.panel(f,x,y,z+.036,w+.1,h+.1,trim)
  const step=w/count
  for(let i=0;i<count;i++)panel(st.sash,f,x+step*(i-(count-1)/2),y,z+.054,
    step-.05,h-.03,Math.abs(Math.floor(x*3+y+i*3))%8,4,.5,tint)
}

export function returns(st:Street,f:Bay,x:number,z:number,back:number,n:number,rows:number[],trim=ivory) {
  const sign=Math.sign(x), frame=side(f,sign)
  for(let i=0;i<n;i++) {
    const u=-sign*(z+(back-z)*(i+.5)/n)
    for(const y of rows)glazing(st,frame,u,y,Math.abs(x),1.01,1.55,1,trim)
  }
}

export function dormer(st:Street,f:Bay,x:number,z:number,y:number,w:number,h:number,depth:number,
                       cap:'gable'|'round'|'shed',slate:number,count=1,trim=ivory) {
  st.shell.box(f,x,y+h/2,z-depth/2,w,h,depth,trim)
  glazing(st,f,x,y+h/2,z,w-.21,h-.20,count,trim)
  st.stone.box(f,x,y+.03,z+.02,w+.14,.11,.18,trim)
  if(cap==='gable') gable(st,f,x,z,w,depth,y+h,.37,st.shell,trim,slate,trim,.095)
  else if(cap==='shed') st.slate.box(f,x,y+h,z-depth/2,w+.18,.09,depth+.29,slate)
  else {
    const p=(i:number,d:number)=>f(x+(i/6-.5)*(w+.12),y+h+.20*Math.sin(i*Math.PI/6),d)
    for(let i=0;i<6;i++) {
      const a=p(i,z+.10), b=p(i+1,z+.10)
      st.slate.quad(a,b,p(i+1,z-depth),p(i,z-depth),slate)
      st.stone.quad(a,b,f(x,y+h-.08,z+.10),a,trim)
    }
  }
}

export function column(st:Street,f:Bay,x:number,z:number,y:number,top:number,r:number) {
  const w=r*2.65
  post(st,f,x,z,y+.13,top-.15,r,ivory,r*.81,12)
  for(const sign of sides) {
    const v=sign===1?y:top
    st.shell.box(f,x,v+sign*.072,z,w,.15,w,ivory)
    post(st,f,x,z,v+sign*.13,v+sign*.24,r*1.21,ivory,r*1.06)
    post(st,f,x,z,v+sign*.24,v+sign*.29,r*1.06,0xd8cdb9,r*.96)
  }
}

export function lamp(st:Street,f:Bay,x:number,y:number,z:number) {
  st.stone.box(f,x,y,z+.12,.105,.41,.25,iron)
  st.glow.box(f,x,y,z+.27,.17,.28,.18)
  for(const sign of sides)st.stone.box(f,x,y+sign*.17,z+.27,.22,.07,.23,iron)
  st.stone.box(f,x,y+.26,z+.27,.06,.13,.06,iron)
}

export function cornice(st:Street,f:Bay,x:number,y:number,z:number,w:number,c=ivory) {
  st.shell.box(f,x,y-.20,z+.045,w,.31,.24,c)
  st.stone.box(f,x,y-.31,z+.12,w+.04,.08,.23,0xc5b6a1)
  st.shell.box(f,x,y-.035,z+.11,w+.19,.13,.32,c)
}

/** Dense foundation planting, kept out of the pedestrian path. */
export function hedge(st:Street,f:Bay,x:number,z:number,w:number,h:number,n:number) {
  const r=w/n*.7
  st.stone.box(f,x,.096,z,w+.16,.16,r*1.7,0x523e34)
  for(let i=0;i<n;i++)bush(st,f,x+w*((i+.5)/n-.5),z+Math.sin(i*4)*.083,r,h*(1+Math.cos(i*2)*.09),
    [0x364f2b,0x334d25,0x42602b,0x2b482b][i%4])
}

/** Raised stoop and sidewalk. Length follows the curb's offset from the particular lot. */
export function path(st:Street,f:Bay,x:number,z:number,w:number,y:number,end:number) {
  const n=Math.max(1,Math.round(y/.162))
  steps(st,f,x,z,w,y,n*.32,n,stone)
  walkway(st,f,x,z+n*.32-.09,end,Math.min(2.6,w))
}

/** Soft ambient occlusion under a roof overhang or a deep gallery. */
export function undercut(st:Street,f:Bay,x:number,y:number,z:number,w:number,d:number) {
  const a=x-w/2,b=x+w/2
  st.shade.quad(f(a,y-d,z),f(b,y-d,z),f(b,y,z),f(a,y,z),0x282126,[.35,0,.65,.39])
}

/** Secondary elevations receive cheaper divided lights than the street facade. */
export function rear(st:Street,f:Bay,x:number,z:number,w:number,n:number,rows:number[]) {
  const back=side(side(f,1),1)
  for(let i=0;i<n;i++)for(const y of rows)
    glazing(st,back,-x+w*((i+.5)/n-.5),y,-z,.97,1.49,1,0xd0c5af)
  st.shell.box(back,-x,rows[rows.length-1]+1.12,-z,w,.12,.16,0xb4a38b)
}

// Petals and leaves share the garden material. Paired leaf faces give the
// plants a silhouette from close range without adding another draw call.
export function bed(st:Street,f:Bay,x:number,z:number,w:number,n:number,color:number) {
  st.stone.box(f,x,.075,z,w+.12,.12,.53,0x513a30)
  for(let i=0;i<n;i++) {
    const u=x+w*((i+.5)/n-.5), d=z+.11*Math.sin(i*2.32), y=.29+.1*Math.cos(i*.65)
    for(let j=0;j<5;j++) {
      const a=j*2.4+i*.52, c=Math.cos(a),s=Math.sin(a),r=.17+.05*Math.sin(i+j)
      const tip=f(u+c*r,y+.08*Math.sin(j),d+s*r)
      st.stone.quad(f(u,.08,d),f(u+c*r*.56-s*.072,y*.63,d+s*r*.56+c*.072),tip,
        f(u+c*r*.56+s*.061,y*.69,d+s*r*.56-c*.061),j%2?0x546d35:0x6f853a)
    }
    for(const sign of sides){
      const v=u+.064*sign, h=y+.082+sign*.048
      st.stone.quad(f(v-.065,h,d),f(v,h-.092,d+.045),f(v+.057,h+.035,d),f(v,h+.047,d-.038),color)
    }
  }
  st.shadow(f,x,z,w*1.42,1.18)
}

/** Painted metal numerals, sized and aligned for the door casing or column. */
export function numberPlate(st:Street,f:Bay,text:string,x:number,y:number,z:number,size:number,
                            vertical=false,c=0xb69b6d) {
  const outlines:Record<string,number[]>={
    '1':[.06,.77,.31,1,.31,0,.03,0,.59,0],
    '2':[.03,.81,.17,1,.45,1,.59,.83,.59,.66,0,.03,.59,.03],
    '3':[.03,.97,.59,.97,.28,.55,.49,.55,.59,.42,.59,.16,.45,.03,.15,.03,.02,.16],
    '4':[.46,0,.46,.97,.03,.33,.61,.33],
    '5':[.56,.97,.07,.97,.07,.56,.45,.56,.58,.42,.58,.17,.46,.04,.14,.04,.02,.15],
    '6':[.54,.93,.34,.98,.13,.79,.03,.49,.03,.17,.15,.03,.44,.03,.56,.16,.56,.38,.41,.53,.05,.53],
    '7':[.02,.97,.60,.97,.17,.02],
    '8':[.16,.5,.05,.61,.05,.85,.19,.98,.43,.98,.58,.85,.58,.61,.43,.50,.15,.50,.03,.36,.03,.16,.16,.03,.45,.03,.58,.16,.58,.37,.43,.5],
    '9':[.06,.05,.28,.01,.46,.22,.56,.54,.56,.83,.44,.97,.15,.97,.03,.84,.03,.62,.18,.47,.55,.47]
  }
  for(let i=0;i<text.length;i++){
    const d=i-(text.length-1)*.5
    const a=x+size*((vertical?0:d*.79)-.30), b=y-size*((vertical?d*1.43:0)+.5)
    const points=outlines[text[i]]
    for(let k=0;k<points.length-2;k+=2) {
      const u=points[k+2]-points[k],v=points[k+3]-points[k+1]
      const t=Math.hypot(u,v), w=.06*size/t
      const point=(idx:number,s:number)=>f(a+size*points[idx]-s*w*v,b+size*points[idx+1]+s*w*u,z)
      st.stone.quad(point(k,-1),point(k+2,-1),point(k+2,1),point(k,1),c)
    }
  }
}

/** Burgundy ornamental tree with angled branching and a low, spreading crown. */
export function ornamental(st:Street,f:Bay,x:number,z:number,h:number) {
  const wood=0x543931
  post(st,f,x,z,0,h*.63,h*.031,wood,.053,7)
  st.shadow(f,x,z,h*1.24,h*1.13)
  st.shadow(f,x,z,.94,1.12)
  const rng=random(55)
  const palette=[0x682832,0x672d40,0x5f2336,0x7e3544,0x4e2833,0x722438,0x84374a,0x451b28]
  // Vary each cluster's radius and spread to avoid a level lower edge.
  for(let i=0;i<9;i++){
    const a=i*2.4,reach=i===8?0:(.20+.059*Math.sin(i))*h
    const u=x+reach*Math.cos(a),v=z+reach*Math.sin(a), y=h*(i===8?.90:.69+.079*Math.sin(5*i))
    const frame:Bay=(s,t,d=0)=>f(x+s*Math.cos(a)-d*Math.sin(a),t,z+s*Math.sin(a)+d*Math.cos(a))
    beam(st,frame,0,h*(.25+i*.017),reach,y,0,.067,.072,wood)
    const radius=h*(.148+.039*rng())
    for(let j=0;j<62;j++) {
      const b=(j+.5)/31-1,a=j*2.4+i*1.73
      const s=Math.sin(a),c=Math.cos(a), r=radius*(.8+.28*rng())*Math.sqrt(1-b*b)
      const px=u+r*c,pz=v+r*s,py=y+b*radius*.89
      const w=.23+rng()*.13,t=.21+rng()*.11
      const left=f(px-s*w,py,pz+c*w),right=f(px+s*w,py,pz-c*w)
      st.stone.quad(left,f(px-.18*c,py+t,pz-.18*s),right,
        f(px+.15*c,py-t,pz+.15*s),palette[Math.floor(rng()*8)])
    }
  }
}
