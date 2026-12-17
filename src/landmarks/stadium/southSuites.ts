import type { Finishes } from './finishes'
import { bay } from './geometry'
import { signPanel } from './signage'

// Ohio State's 2026 addition has nine field-level suites and 400 seats above.
// The footprint and seating pitch are fitted to the space in the south stand.
// https://ohiostatebuckeyes.com/sports/2025/5/23/south-endzone-premium-seating-ohio-stadium
export function southSuites(f: Finishes) {
  const p=bay(0,66.5,Math.PI)
  const width=53.64, depth=3, bayWidth=width/9
  const steel=0x353641, trim=0xbfbcb3, dark=0x171924
  const { equipment, glass, stone, fans }=f

  function guests(index:number,x:number,y:number,z:number,w:number,n:number){
    const u=(index*7%32)/32, v=(index*5%16)/16
    // The guests can be seen from the side at field level. Curve the
    // shoulders and stagger each spectator's depth within the row.
    for(let j=0;j<n;j++){
      const mid=x+w*((j+.5)/n-.5), r=Math.min(w/(2*n),.322)
      const d=z+.077*Math.cos(index*5+j*42), h=1.38+.1*Math.sin(index*7+j*51)
      const at=(t:number,dy:number)=>p(mid+t*r,y+dy,d-.17*t*t)
      for(let k=-2;k<2;k++){
        const a=k*.5,b=a+.5
        fans.quad(at(a,0),at(b,0),at(b,h),at(a,h),0xffffff,
          [u+(j+.5+.5*a)/32,v,u+(j+.5+.5*b)/32,v+1/16])
      }
    }
  }

  // Recess the seating and glazing so each open bay has depth at field level.
  equipment.box(p,0,.71,1.54,width,.92,2.92,0x922332)
  equipment.box(p,0,2.01,.31,width,1.77,.23,dark)
  equipment.box(p,0,3.11,1.54,width,.43,2.92,steel)
  equipment.box(p,0,1.19,depth-.08,width,.09,.2,trim)
  for(let n=0;n<9;n++){
    const x=(n-4)*bayWidth
    glass.panel(p,x,2.03,.44,bayWidth-.2,1.68,0x364354)
    for(const dx of [-1.39,0,1.39])equipment.panel(p,x+dx,2.03,.45,.063,1.68,steel)
    f.suites.panel(p,x,2.75,.5,bayWidth-.53,.072,0xffd089)
    equipment.box(p,x,1.24,1.42,bayWidth-.2,.18,.64,0x612433)
    for(let i=0;i<6;i++){
      const offset=(i-2.5)/6
      equipment.box(p,x+offset*(bayWidth-.65),1.55,1.48,.6,.56,.12,0x751e2b)
      equipment.box(p,x+offset*(bayWidth-.33),1.27,2.2,.63,.39,.13,0x751e2b)
    }
    guests(n,x,1.21,1.68,bayWidth-.65,6)
    guests(17+n,x,.84,2.47,bayWidth-.33,6)
    equipment.box(p,x,1.27,depth-.27,bayWidth-.17,.079,.2,dark)
    for(const dx of [-2.2,-.46,1.45]){
      equipment.box(p,x+dx,1.398,depth-.28,.093,.18,.093,0xb61c29)
      equipment.box(p,x+dx,1.488,depth-.28,.105,.018,.105,0xffffff)
    }
    equipment.panel(p,x,3.11,depth+.01,bayWidth-.16,.28,0x851324)
  }
  for(let i=0;i<=9;i++){
    const x=(i-4.5)*bayWidth
    equipment.box(p,x,2.03,1.43,.16,1.78,2.7,steel)
    equipment.box(p,x,2.21,depth-.13,.17,2.03,.22,trim)
  }
  for(const x of [-1,0,1]){
    signPanel(f.lettering,x===0?'college':'padding',p,x*width/3,.72,depth+.025,width/3-.12,.82)
  }

  // Five blocks of twenty chairs in each of four rows. The front guardrail
  // and stepped aisles fit behind the field's walkable southern limit.
  for(let row=0;row<4;row++){
    const z=depth-.75*row, y=3.4+.24*row
    stone.box(p,0,(y+3.3)/2,z-.37,width,y-3.3,.75,0x928e8e)
    for(let i=0;i<5;i++){
      const x=(i-2)*10.91
      equipment.box(p,x,y+.27,z-.64,10,.53,.14,0xb61628)
      guests(2+row*5+i,x,y,z-.41,10,20)
    }
  }
  for(const y of [3.74,4.15])equipment.box(p,0,y,depth,width,.055,.064,trim)
  for(let i=0;i<=30;i++)equipment.box(p,width*(i/30-.5),3.78,depth,.043,.77,.046,trim)
  for(const x of [-width/2,width/2]){
    for(let j=0;j<5;j++)equipment.box(p,x,3.77+j*.24,depth-j*.75,.052,.79,.052,trim)
    for(const y of [3.72,4.15]){
      equipment.quad(p(x,y,depth),p(x,y+.96),p(x,y+1.012),p(x,y+.052,depth),trim)
    }
  }
}
