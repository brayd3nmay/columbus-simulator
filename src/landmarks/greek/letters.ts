import type { Bay } from '../stadium/geometry'
import type { Street } from './materials'

// The facade letters are separate raised bronze strokes, independent of the
// machine's installed fonts. Stroke coordinates lie on a 7 by 10 grid.
type Path = number[]
function arc(x:number,y:number,w:number,h:number,start:number,end:number) {
  const p:number[]=[]
  for(let i=0;i<=12;i++) {
    const t=start+(end-start)*i/12
    p.push(x+w*Math.cos(t), y+h*Math.sin(t))
  }
  return p
}
const circle=arc(3.5,5,3.4,4.95,0,2*Math.PI)
const alphabet:Record<string,Path[]> = {
  '△':[[0,0,5.8,10,11.6,0,0,0]],
  Α:[[0,0,3.5,10,7,0],[1,3.5,6,3.5]],
  Β:[[0,0,0,10,3.8,10,...arc(3.8,7.5,2.75,2.5,Math.PI/2,-Math.PI/2),0,5],
     [0,5,4,5,...arc(4,2.5,3,2.5,Math.PI/2,-Math.PI/2),0,0]],
  Γ:[[0,0,0,10,7,10]],
  Δ:[[0,0,3.5,10,7,0,0,0]],
  Ε:[[7,0,0,0,0,10,7,10],[0,5,5.3,5]],
  Ζ:[[0,10,7,10,0,0,7,0]],
  Θ:[circle,[1.7,5,5.3,5]],
  Κ:[[0,10,0,0],[7,10,0,4],[2.4,6,7,0]],
  Λ:[[0,0,3.5,10,7,0]],
  Ξ:[[0,10,7,10],[1,5,6,5],[0,0,7,0]],
  Π:[[0,0,0,10,7,10,7,0]],
  Ρ:[[0,0,0,10,3.8,10,...arc(3.8,7.25,3,2.75,Math.PI/2,-Math.PI/2),0,4.5]],
  Σ:[[7,10,0,10,4,5,0,0,7,0]],
  Τ:[[0,10,7,10],[3.5,10,3.5,0]],
  Φ:[[3.5,10.6,3.5,-.6],arc(3.5,5,4.15,3.64,0,Math.PI*2)],
  Χ:[[0,0,7,10],[7,0,0,10]],
  Ω:[[0,0,2.4,0,...arc(3.5,5.6,3.8,4.42,1.38*Math.PI,-.38*Math.PI),4.6,0,7,0]],
  F:[[0,0,0,10,7,10],[0,5,5.3,5]],
  H:[[0,0,0,10],[7,0,7,10],[0,5,7,5]],
  I:[[.5,0,6.5,0],[3.5,0,3.5,10],[.5,10,6.5,10]],
  J:[[0,2.3,1,0,4.8,0,6.3,1.5,6.3,10],[3.3,10,7,10]]
}

export function letters(st:Street,frame:Bay,word:string,y:number,z:number,height:number,color?:number,xOffset=0) {
  const unit=height/10
  for (let index=0;index<word.length;index++) {
    const x=xOffset+((index-(word.length-1)/2)*11.6-(word==='△'?5.8:3.5))*unit
    for(const path of alphabet[word[index]]) {
      for(let i=0;i+3<path.length;i+=2) {
        const a=path[i],b=path[i+1],c=path[i+2],d=path[i+3]
        const len=Math.hypot(c-a,d-b)
        if(len<.01)continue
        const u=(c-a)/len, v=(d-b)/len
        const point=(r:number,s:number,t:number)=>frame(
          x+(a+u*r-v*s)*unit,y+(b-5+v*r+u*s)*unit,z+t)
        const x0=-.35,x1=len+.35,w=.72
        const A=point(x0,-w,.1),B=point(x1,-w,.1),C=point(x1,w,.1),D=point(x0,w,.1)
        if(color===undefined)st.gold.quad(A,B,C,D)
        else st.stone.quad(A,B,C,D,color)
        const a0=point(x0,-w,0),b0=point(x1,-w,0),c0=point(x1,w,0),d0=point(x0,w,0)
        st.stone.quad(a0,b0,B,A,color===undefined?0x92682f:0x433836)
        st.stone.quad(b0,c0,C,B,color===undefined?0xcdaa60:0x433836)
        st.stone.quad(c0,d0,D,C,color===undefined?0xe6bf72:0x433836)
        st.stone.quad(d0,a0,A,D,color===undefined?0xad753c:0x433836)
      }
    }
  }
}
