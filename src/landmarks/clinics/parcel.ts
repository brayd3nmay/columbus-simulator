import type { Group } from 'three'
import type { Building } from '../../data'
import { Block, type Point, rect, shadow, type Wall } from '../medical/geometry'
import { type Finish, glass, glow, paving } from '../medical/surfaces'

export class Parcel extends Block {
  readonly plan:Point[]
  private records:Map<string,Building>
  constructor(parent:Group,records:Map<string,Building>,styles:ConstructorParameters<typeof Block>[2],
              site:Building,x:number,z:number,angle:number) {
    super(parent,records,styles,site.name,x,z,angle)
    this.records=records
    this.plan=this.part(site.id)
  }
  part(id:string):Point[] {
    const site=this.records.get(id)
    if(!site)return []
    const n=site.holes[0]??site.p.length/2
    return Array.from({length:n},(_,j)=>this.local(site.p[2*j],site.p[2*j+1]))
  }
  near(edge:Wall) {return this.detail.wall(edge.a,edge.b)}
  pad(x0:number,z0:number,x1:number,z1:number,tint=0xd8d3c8,module=2.12) {
    const finish=paving(tint,module,module*.68,.11)
    for(let x=x0;x<x1;x+=2.4)for(let z=z0;z<z1;z+=2.4)
      this.pavement.cap(rect(x,z,Math.min(x1,x+2.4),Math.min(z1,z+2.4)),.12,finish)
  }
}

// Projecting trim and floor lines should remain visibly separate from the
// glass even on mobile screens where fine mullions fall below a pixel.
export function framed(edge:Wall,u:number,w:number,low:number,high:number,style:Finish,
                       border=0x535c60,out=.1,trim=.11){
  edge.face(u,w,low,high,out,border)
  edge.face(u,w-2*trim,low+trim,high-trim,out+.038,style)
}

export function door(s:Parcel,edge:Wall,u:number,w=3.64,y=0,color=0x969ea4,out=.21){
  const a=s.near(edge)
  a.project(u,w+.2,y-.42,y+2.97,out,shadow)
  a.face(u,w,y-.12,y+2.91,out+.039,glass(4,1,0x476070,1.36))
  for(let j=-2;j<=2;j++)a.project(u+j*w/4,.068,y-.11,y+2.93,out+.11,color,out+.02)
  for(const side of [-1,1])a.project(u+side*.124,.037,y+.79,y+1.43,out+.186,0xe0ddce,out+.06)
  a.face(u,w,y+2.23,y+2.31,out+.132,color)
  a.face(u,w,y+.98,y+1.016,out+.129,glow(0xbbc8ca,.16))
  a.face(u,w,y+.06,y+.17,out+.115,color)
}

export function coping(edge:Wall,y:number,tint=0xb5b5af,out=.123,h=.16) {
  edge.project(edge.length*.5,edge.length+.025,y-h,y+.032,out,tint,-.19)
}

export function ribs(edge:Wall,y:number,top:number,count:number,tint:number,out=.147,thick=.09){
  for(let i=0;i<=count;i++)
    edge.project(edge.length*i/count,thick,y,top,out,tint,out-.114)
}

export function louver(edge:Wall,u:number,w:number,y:number,h:number,tint:number,out=.1){
  edge.face(u,w,y,y+h,out,shadow)
  for(let v=y+.057;v<y+h;v+=.149)edge.face(u,w-.083,v,v+.046,out+.044,tint)
}

export function pilasterSign(s:Parcel,edge:Wall,u:number,w:number,name:string){
  const near=s.near(edge)
  near.project(u,w,-.4,2.02,1.72,0x3a3c42,1.49)
  near.project(u,w+.08,2.02,2.24,1.75,0xa40e29,1.46)
  near.label('THE OHIO STATE UNIVERSITY',u,w-.13,2.131,.136,1.79)
  near.label(name,u,w-.21,1.62,.251,1.77)
}
