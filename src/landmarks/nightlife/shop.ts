import type { Building, Venue } from '../../data'
import { elevation } from '../../elevation'
import { Front, type Patch, type Finish } from '../campusShops/mesh'
import { type Palette, print, windowBay } from '../campusShops/glass'

export const dark=0x212023, ivory=0xeee5d1, red=0xbd1b27, gold=0xd7aa5d, steel=0x5c636b
export const cream='#fff1d7', scarlet='#dc2535', black='#15161c'
export const bold='900 100px Arial', book='bold 100px Georgia', script='bold italic 100px Georgia'

type Paint=(c:CanvasRenderingContext2D,w:number,h:number)=>void
export function fill(c:CanvasRenderingContext2D,w:number,h:number,color:string){
  c.fillStyle=color
  c.fillRect(0,0,w,h)
}

export class Shop extends Front {
  readonly l:number
  readonly r:number
  readonly h:number
  readonly mid:number
  readonly w:number
  constructor(readonly v:Venue,readonly p:Palette,readonly b:Building,left:number,right:number,top=4.52){
    super()
    const [x,z,nx,nz,width]=v.front!
    // The venue points give the actual walk-in doors. Expand past the generic
    // nameplate to the ends of the measured OSM segment, stopping at co-tenants.
    let l=-width*.5,r=width*.5
    const n=(b.holes[0]??b.p.length/2)*2
    for(let i=0;i<n;i+=2){
      const j=(i+2)%n
      const u=b.p[i]-x,t=b.p[i+1]-z,a=b.p[j]-x,c=b.p[j+1]-z
      if(Math.abs(u*nx+t*nz)>.075||Math.abs(a*nx+c*nz)>.075)continue
      const s=u*nz-t*nx,e=a*nz-c*nx
      if(s*e>0)continue
      l=Math.min(s,e)
      r=Math.max(s,e)
      break
    }
    this.l=Math.max(l+.058,-left)
    this.r=Math.min(r-.058,right)
    this.mid=(this.l+this.r)*.5
    this.w=this.r-this.l
    const grade=elevation(x,z)
    this.h=Math.max(3.18,Math.min(top,(b.profile?.e??b.h)+(b.base??grade)-grade-.035))
  }
  // Signs are drawn in a common design grid. Pack at a slightly lower
  // resolution to keep the entire corridor on one 2048px atlas.
  art(w:number,h:number,paint:Paint){
    const scale=w>100?.795:1
    const width=Math.round(w*scale),height=Math.round(h*scale)
    return this.p.art(width,height,c=>{
      c.scale(width/w,height/h)
      paint(c,w,h)
    })
  }
  mark(text:string,ink=cream,font=bold,paper?:string,outline?:string){
    const width=Math.min(438,Math.max(128,text.length*25))
    return this.art(width,72,(c,w,h)=>{
      if(paper)fill(c,w,h,paper)
      print(c,text,w/2,h/2,w*.926,51,ink,font,outline)
    })
  }
  wall(finish:Finish,top=this.h){
    if(typeof finish==='number')this.box(this.l,this.r,0,top,.042,finish)
    else this.tile(this.l,this.r,0,top,.04,finish,3.24,2.85)
  }
  bay(l:number,r:number,b=.39,t=2.69,patch=this.p.bar,divisions=2,frame=dark,lit=-.85){
    if(r-l<.46||t-b<.33)return
    windowBay(this,l,r,b,t,patch,divisions,frame,lit)
  }
  // The same central axis is used by directory.ts and the collision solver.
  // All eye-level frames stay inside the existing sidewalk safety margin.
  entry(width=1.24,frame=dark,glass=this.p.bar,solid=false,offset=0){
    const a=width/2,twin=width>1.46
    this.box(offset-a-.075,offset+a+.075,0,2.49,.164,frame)
    this.box(offset-a-.076,offset+a+.076,0,.055,.285,steel)
    for(const side of twin?[-1,1]:[1]){
      const l=offset+(twin&&side===1?.028:-a),r=offset+(twin&&side<0?-.028:a)
      this.face(l,r,.075,2.302,.171,frame)
      if(!solid){
        const view=glass.w<500?glass:{
          ...glass,x:glass.x+(side<0?167:289),w:glass.h*(r-l-.146)/1.868,parallax:.018,
        }
        this.face(l+.073,r-.073,.34,2.208,.178,view,-.644)
      }else{
        this.face(l+.19,r-.19,1.26,1.94,.177,this.p.pane,-.19)
        this.box(l+.135,r-.135,.211,.734,.188,frame,.174)
      }
      this.box(l+.06,r-.06,.108,.212,.189,0x858379,.172)
      const x=offset+side*(twin?.135:a-.154)
      this.box(x-.023,x+.024,.919,1.372,.264,ivory,.222,.13)
      for(const y of [.964,1.34])this.box(x-.018,x+.018,y-.015,y+.015,.252,steel,.174)
      if(!solid)this.box(l+.069,r-.069,.95,1.019,.196,frame,.172)
    }
    const number=this.v.address?.match(/^\d+/)?.[0]
    if(number)this.face(offset-.231,offset+.231,2.31,2.47,.18,this.art(88,32,(c,w,h)=>{
      fill(c,w,h,'#231b17')
      print(c,number,w*.5,h*.5,number.length*14,21,cream)
    }),.77)
  }
  // Glass with operable horizontal leaves, as seen on the patios along High.
  roller(l:number,r:number,t:number,cols=3,rows=4,glass=this.p.sports){
    this.bay(l,r,.17,t,glass,cols,dark,-.98)
    for(let i=1;i<rows;i++){
      const y=.17+(t-.17)*i/rows
      this.box(l,r,y-.026,y+.026,.152,dark,.117)
    }
  }
  rail(l:number,r:number,h=1.075){
    const n=Math.ceil((r-l)/.168)
    for(const y of [.19,h])this.box(l,r,y-.028,y+.029,.338,dark,.277)
    for(let i=0;i<=n;i++){
      const x=l+(r-l)*i/n
      this.face(x-.015,x+.015,i%7?.17:.02,h,.319,dark)
    }
  }
  awning(l:number,r:number,t:number,b:number,depth:number,color:number,lip=.165){
    this.quad([l,b,depth],[r,b,depth],[r,t,.13],[l,t,.13],color,.08)
    this.box(l,r,b-lip,b,depth,color,depth-.044,.09)
    for(const x of [l,r]){
      this.quad([x,b-lip,.08],[x,b-lip,depth],[x,b,depth],[x,t,.08],color)
      this.box(x-.024,x+.024,b-lip,b-lip+.046,depth-.01,dark,.08)
    }
  }
  // Flat hall canopies include actual soffit holes and recessed warm lamps.
  canopy(l:number,r:number,t:number,depth:number,color=dark){
    this.box(l,r,t-.17,t,depth,color)
    const n=Math.max(2,Math.floor((r-l)/1.37))
    for(let i=0;i<n;i++){
      const x=l+(r-l)*(i+.5)/n,d=depth*.71
      this.quad([x-.08,t-.177,d-.06],[x+.08,t-.177,d-.06],
        [x+.08,t-.177,d+.06],[x-.08,t-.177,d+.06],0xffcb79,2.79)
    }
  }
  sign(x:number,b:number,t:number,depth:number,art:Patch,glow=1.04,near=.245){
    this.box(x-.047,x+.047,t+.09,t+.148,depth+.035,dark)
    for(const d of [near+.18,depth-.18])this.box(x-.021,x+.021,t-.04,t+.139,d+.035,dark,d)
    this.box(x-.077,x+.077,b,t,depth,dark,near)
    this.blade(x,b,t,near,depth,.084,art,glow)
  }
  neon(text:string,x:number,y:number,width:number,color=scarlet){
    const w=Math.min(248,26*text.length+36)
    const a=this.art(w,68,(c,w,h)=>{
      fill(c,w,h,'#120e1a')
      c.strokeStyle=c.shadowColor='#297eff'
      c.shadowBlur=5;c.lineWidth=2.8
      c.strokeRect(6,6,w-12,h-12)
      c.shadowColor=color
      print(c,text,w/2,h/2,w-31,31,'#ffddbb','100px Arial',color)
    })
    const hh=.5*width*a.h/a.w
    this.face(x-width*.5,x+width*.5,y-hh,y+hh,.159,a,1.67)
  }
  festoon(l:number,r:number,y:number,d:number,count=18,sag=.36,colors=[0xffbf63]){
    const step=(r-l)/count
    for(let i=0;i<count;i++){
      const x=l+i*step,b=y-sag*Math.sin(i*Math.PI/count),t=y-sag*Math.sin((i+1)*Math.PI/count)
      this.quad([x,b,d],[x+step,t,d],[x+step,t+.017,d],[x,b+.017,d],dark)
      this.box(x-.031,x+.031,b-.105,b-.017,d+.026,colors[i%colors.length],d-.026,2.65)
    }
  }
}
export type Builder=(shop:Shop)=>void
