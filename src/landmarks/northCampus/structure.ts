import * as T from 'three'
import { Batch, bay, type Bay, type Point } from '../stadium/geometry'
import { uv, type Cell, type Finishes } from './materials'

export const base=bay(0,0,0)
export const south=0, east=Math.PI/2, west=-east, north=Math.PI
export const pale=0xdfd7ca, steel=0xb4bdc1, iron=0x494a51, bronze=0x62493c
export const yaw=.1487
export type Wall=Bay

// A separate foundation for each parcel keeps roof planes and mortared
// courses straight even along 19th, where the adjacent grades diverge.
export class Site {
  brick:Batch
  glass:Batch
  solid:Batch
  constructor(finishes:Finishes) {
    this.brick=new Batch(finishes.brick)
    this.solid=new Batch(finishes.solid)
    this.glass=new Batch(finishes.glass)
  }
  build(name:string,x:number,z:number) {
    const group=new T.Group()
    group.position.set(x,0,z)
    group.rotation.y=yaw
    group.name=name
    group.userData.elevationAnchor=[x,z]
    this.brick.addTo(group,name+' masonry')
    this.solid.addTo(group,name+' trim')
    this.glass.addTo(group,name+' glazing')
    return group
  }

  // y is always the bottom of a panel. The wall's local +z points out.
  cell(f:Wall,cell:Cell,x:number,y:number,d:number,w:number,h:number,tint=0xffffff) {
    this.glass.quad(f(x-w/2,y,d),f(x+w/2,y,d),f(x+w/2,y+h,d),f(x-w/2,y+h,d),tint,uv(cell))
  }
  pave(f:Wall,x:number,z:number,w:number,l:number,y:number) {
    const n=Math.max(1,Math.round(w/4.5)),k=Math.max(1,Math.round(l/4.5))
    for(let i=0;i<n;i++)for(let j=0;j<k;j++){
      const a=x-w/2+w*i/n,b=a+w/n,c=z-l/2+l*j/k,d=c+l/k
      this.glass.quad(f(a,y,d),f(b,y,d),f(b,y,c),f(a,y,c),0xffffff,uv(w/n>3?'tile':'coping'))
    }
  }
  wall(f:Wall,x:number,y:number,d:number,w:number,h:number,tint=0xffffff) {
    const a=x-w/2,b=x+w/2
    this.brick.quad(f(a,y,d),f(b,y,d),f(b,y+h,d),f(a,y+h,d),tint,[a/5,y/3.4,b/5,(y+h)/3.4])
  }
  pier(f:Wall,x:number,y:number,w:number,h:number,out:number,depth:number,tint=0xfde4d6) {
    this.wall(f,x,y,out,w,h,tint)
    for(const s of [-1,1]) {
      const u=x+s*w/2
      this.brick.quad(f(u,y,out-depth),f(u,y,out),f(u,y+h,out),f(u,y+h,out-depth),
        0xd1b4a7,[0,y/3.4,depth/5,(y+h)/3.4])
    }
    this.solid.quad(f(x-w/2,y+h,out-depth),f(x+w/2,y+h,out-depth),f(x+w/2,y+h,out),f(x-w/2,y+h,out),bronze)
    if(y>.2)this.solid.quad(f(x-w/2,y,out-depth),f(x+w/2,y,out-depth),f(x+w/2,y,out),f(x-w/2,y,out),bronze)
  }
  // Semicircular rowlock, with a shadowed inner arch face.
  arch(f:Wall,x:number,spring:number,r:number,thick:number,d:number,rise=r,segments=12,
       color=0xc37855,returnDepth=.14) {
    const at=(i:number,edge=0,dep=d)=>f(x+Math.cos(i*Math.PI/segments)*(r+edge),
      spring+Math.sin(i*Math.PI/segments)*(rise+edge),dep)
    for(let i=0;i<segments;i++){
      this.solid.quad(at(i),at(i+1),at(i+1,thick),at(i,thick),color)
      this.solid.quad(at(i),at(i+1),at(i+1,0,d-returnDepth),at(i,0,d-returnDepth),0x65382d)
    }
  }
  // The library colonnade has genuine open reveals, including the soffits.
  opening(f:Wall,x:number,y:number,r:number,d:number,depth:number,top:number,rise=r) {
    const n=20
    for(let i=0;i<n;i++) {
      const a=Math.PI*i/n,b=Math.PI*(i+1)/n
      const u=x+r*Math.cos(a),v=x+r*Math.cos(b),h=y+rise*Math.sin(a),k=y+rise*Math.sin(b)
      for(const t of [d,d-depth]) {
        this.brick.quad(f(v,k,t),f(u,h,t),f(u,top,t),f(v,top,t),0xffffff,[v/5,(h+k)/6.8,u/5,top/3.4])
      }
      this.brick.quad(f(v,k,d),f(u,h,d),f(u,h,d-depth),f(v,k,d-depth),0xb1958a,
        [i*.1,0,(i+1)*.1,depth/3.4])
    }
    // Each adjoining pier already supplies the vertical side of this bay.
    this.arch(f,x,y,r,.19,d+.029,rise,n,0xb46e55,.029)
  }
  window(f:Wall,x:number,bottom:number,style:Cell='regular',w=1.85,h=1.95,d=.03) {
    const arched=style.startsWith('arch')
    this.cell(f,style,x,bottom,d,w,h)
    this.solid.box(f,x,bottom-.055,d,w+.13,.13,.21,pale)
    if(arched)this.arch(f,x,bottom+h*.5,w*.49,.15,d+.069,h*.5)
    else this.solid.panel(f,x,bottom+h+.048,d+.035,w+.08,.1,0x774235)
  }
  doorway(f:Wall,x:number,y:number,d:number,w:number,n=2) {
    this.solid.box(f,x,y+1.44,d-.037,w+.18,2.93,.15,iron)
    const size=w/n
    for(let i=0;i<n;i++){
      const mid=x+(i-(n-1)/2)*size
      this.cell(f,'doors',mid,y+.02,d+.06,size-.06,2.83)
      this.solid.box(f,mid,y+2.18,d+.11,size-.03,.065,.086,steel)
      this.solid.box(f,mid,y+.99,d+.12,size-.19,.046,.079,steel)
      this.solid.box(f,mid,y+1.11,d+.15,.05,.66,.06,pale)
      this.solid.box(f,mid,y+.122,d+.11,size-.04,.24,.064,steel)
    }
  }
  roof(x:number,z:number,w:number,l:number,y:number,color=0xbfbab2) {
    this.solid.box(base,x,y-.12,z,w,.24,l,color)
    for(const s of [-1,1]){
      this.solid.box(base,x+s*w*.5,y+.12,z,.24,.34,l+.15,steel)
      this.solid.box(base,x,y+.12,z+s*l*.5,w,.34,.24,steel)
    }
  }
  // Roof-mounted air handlers, with louvered end panels and a shadow curb.
  air(x:number,z:number,y:number,w:number,l:number,h:number) {
    this.solid.box(base,x,y+.09,z,w+.26,.18,l+.27,iron)
    this.solid.box(base,x,y+h/2,z,w,h,l,0xb0aeaa)
    this.solid.box(base,x,y+h,z,w+.21,.13,l+.21,0xe2dfd8)
    for(const s of [-1,1])this.cell(bay(x,z+s*l*.5,s===1?south:north),'vent',0,y+.22,.03,w*.86,h-.39)
    if(w<6){
      this.solid.box(base,x,y+h+.09,z,w*.56,.08,l*.58,0x737776)
      return
    }
    // Folded panels and expansion joints divide the larger penthouses.
    for(let i=1;i<Math.ceil(w/3.12);i++){
      const u=x+w*(i/Math.ceil(w/3.12)-.5)
      this.solid.quad([u,y+h+.07,z-l/2],[u+.052,y+h+.07,z-l/2],
        [u+.052,y+h+.07,z+l/2],[u,y+h+.07,z+l/2],0x9ca0a3)
    }
    for(let s=-1;s<=1;s+=2){
      const side=bay(x+s*w/2,z,s===1?east:west)
      for(let i=0;i<Math.floor(l/4.68);i++){
        const u=-l/2+2.36+i*4.68
        this.solid.panel(side,u,y+h/2,.052,.06,h,0x767979)
        if(i%3===1&&h>2.5)this.cell(side,'vent',u-1.94,y+.76,.043,2.88,h-.99)
      }
    }
  }
}

// At street scale the fine cap edges and rails are more legible than a
// full cylinder. Four faces per length, including sloping roof seams.
export function bar(batch:Batch,a:Point,b:Point,r:number,color:number) {
  const dx=b[0]-a[0],dz=b[2]-a[2],dy=b[1]-a[1],len=Math.hypot(dx,dy,dz)
  if(!len)return
  const u=Math.hypot(dx,dz)
  const px=u?dz*r/u:r,pz=u?-dx*r/u:0
  const ox=dy*pz/len,oy=(dz*px-dx*pz)/len,oz=-dy*px/len
  const pt=(p:Point,s:number,t:number):Point=>[p[0]+s*px+t*ox,p[1]+t*oy,p[2]+s*pz+t*oz]
  for(const s of [1,-1]){
    batch.quad(pt(a,s,1),pt(b,s,1),pt(b,s,-1),pt(a,s,-1),color)
    batch.quad(pt(a,1,s),pt(b,1,s),pt(b,-1,s),pt(a,-1,s),color)
  }
}

export function steps(m:Site,f:Wall,x:number,w:number,n:number,h:number,grade=0) {
  const rise=(h-grade)/n
  for(let i=0;i<n;i++){
    const y=h-i*rise
    m.solid.box(f,x,(y+grade)/2-.23,.75+i*.36,w+(i>=n-2?1.2:0),y-grade+.46,i===0?1.49:.39,0xcfc6bb)
    m.solid.box(f,x,y-.032,1.5+i*.36,w+(i>=n-2?1.2:0),.069,.044,0xe9e2d7)
  }
  for(const side of [-1,1]){
    const u=x+side*w*.31
    for(const i of [0,n-1]){
      const y=h-i*rise
      m.solid.box(f,u,y+.42,1.32+i*.36,.048,.91,.048,steel)
    }
    bar(m.solid,f(u,h+.87,1.32),f(u,.87+grade+rise,1.32+(n-1)*.36),.038,pale)
    bar(m.solid,f(u,h+.87,.42),f(u,h+.87,1.32),.038,pale)
  }
}

// Inverted U rails and locked bikes. Thin spokes and rims are kept in the
// same opaque batch as the architecture so there are no extra draw calls.
export function bikeStand(m:Site,f:Wall) {
  m.pave(f,0,0,7.28,1.78,.084)
  for(const x of [-2.46,0,2.46]){
    for(const s of [-1,1]){
      m.solid.box(f,x+s*.56,.51,0,.057,.92,.057,steel)
      m.solid.box(f,x+s*.56,.108,0,.16,.061,.14,iron)
    }
    m.solid.box(f,x,.97,0,1.174,.061,.061,steel)
    if(x===0)continue
    const side=Math.sign(x)
    const at=(u:number,y:number,d=0)=>f(x+side*u,y+.094,side*(.166-u*.09)+d)
    for(const u of [-.56,.56]){
      const rim=(i:number,r:number)=>at(u+r*Math.cos(i*Math.PI/8),.34+r*Math.sin(i*Math.PI/8))
      for(let i=0;i<16;i++){
        m.solid.quad(rim(i,.343),rim(i+1,.343),rim(i+1,.298),rim(i,.298),0x202027)
        if(i%2===0)m.solid.quad(at(u,.34),rim(i,.312),rim(i+.09,.312),at(u,.34),steel)
      }
    }
    const hue=x<0?0x9f2326:0x3c5d75
    const a=at(-.56,.34),b=at(-.2,.79),c=at(-.08,.26),d=at(.34,.77)
    for(const [p,q] of [[a,b],[b,c],[c,a],[c,d],[d,b],[d,at(.56,.34)]])bar(m.solid,p,q,.024,hue)
    bar(m.solid,b,at(-.245,.94),.019,steel)
    bar(m.solid,at(-.36,.954),at(-.122,.954),.036,iron)
    bar(m.solid,d,at(.332,1.037),.019,iron)
    bar(m.solid,at(.332,1.037,-.23),at(.332,1.037,.23),.024,iron)
  }
}
