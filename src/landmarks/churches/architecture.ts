import { Masonry, type Finish, type Point, Wall, lit, rect, windows } from '../downtown/masonry.ts'

export const limestone = 0xdccfb8, ashlar = 0xbaaf9a, lead = 0x4a494b, gold = 0xe8ba60, slate = 0x555860,
  copper = 0x72a193, iron = 0x2b3036, timber = 0x603626
export const darkGlass = {base:0x283548,course:20,bottom:0xd48a50,top:0xd48a50}, amber = lit(0x9f7440,0xffce88), blue = lit(0x426588,0x71b7fc)
export const stone=(base:number, course=3) => ({base,course,bottom:0x533820,top:0x1e1816})
export const brick=(base:number) => stone(base,9.1)
export type Style = 'round'|'point'
type P3 = [number,number,number]
export function vertex([x,z]:Point,y:number):P3 {return [x,y,z]}

// The same stonework shader is shared with the downtown landmarks. Wall coordinates
// are in metres. u runs clockwise around the plan, out is positive towards the street.
export class Church extends Masonry {
  constructor(readonly detail:boolean){super()}

  // Intersect two circular arcs at the crown. With a semicircular transom
  // the two arc centres coincide. Use a short facet count in the skyline.
  private arch(w:Wall,u:number,width:number,lo:number,hi:number,out:number,style:Style,finish:Finish) {
    const a=width/2, rise=Math.min(style==='round'?a:a*1.52,(hi-lo)*.94)
    const y=hi-rise,offset=(rise*rise-a*a)/(2*a),theta=Math.atan2(rise,offset)
    const count=this.detail?5:2
    const points:P3[]=[vertex(w.at(u-a,out),lo)]
    for(let i=-count;i<=count;i++){
      const t=theta*(1-Math.abs(i)/count)
      const dx=Math.sign(i)*((a+offset)*Math.cos(t)-offset)
      points.push(vertex(w.at(u+dx,out),y+(a+offset)*Math.sin(t)))
    }
    points.push(vertex(w.at(u+a,out),lo))
    this.face(points,finish)
  }

  window(w:Wall,u:number,width:number,lo:number,hi:number,style:Style='point',trim=limestone,
         lights=1,glass:Finish=darkGlass,depth=0) {
    const a=Math.min(.21,width*.089)
    if(this.detail) {
      this.arch(w,u,width+.11,lo-.06,hi+.09,depth+.033,style,lead)
      this.arch(w,u,width,lo,hi,depth+.062,style,trim)
    }
    this.arch(w,u,width-a*2,lo+a,hi-a*1.47,depth+.092,style,glass)
    if(!this.detail)return
    const sill=lo+a, spring=hi-width*(style==='point' ? .72 : .5)-a
    w.relief(u,width+.14,lo-.07,lo+a,depth+.16,trim)
    for(let i=1;i<lights;i++) {
      const dx=(width-a*2)*(i/lights-.5)
      const top=spring+(1-Math.abs(dx)*2/width)*(hi-spring-a*2)
      w.panel(u+dx,Math.min(.15,width*.055),sill,top,depth+.12,trim)
    }
    if(width>2.5 && lights>1) {
      const r=width*.126
      this.rose(w,u,hi-width*(style==='point' ? .32 : .26),r,trim,depth+.14,6)
    }
    if(width>.9 && glass===darkGlass) {
      const lines=Math.floor((spring-sill)/1.16)
      for(let j=1;j<=lines;j++){
        const h=sill+(spring-sill)*j/(lines+.6)
        w.panel(u,width-2*a,h,h+.056,depth+.108,iron)
      }
    }
  }

  rose(w:Wall,u:number,y:number,r:number,trim=limestone,out=.075,petals=10) {
    const n=this.detail?Math.max(12,petals*2):10
    w.disk(u,y,r,out,trim,n)
    w.disk(u,y,r*.86,out+.027,darkGlass,n)
    if(!this.detail)return
    const bright=lit(0x954e43,0xee704b)
    for(let i=0;i<petals;i++) {
      const a=i*Math.PI*2/petals,dx=Math.sin(a)*r,dy=Math.cos(a)*r
      w.brace(u+dx*.19,y+dy*.19,u+dx*.86,y+dy*.86,r*.066,out+.048,trim)
      const b=a+Math.PI/petals
      w.disk(u+Math.sin(b)*r*.57,y+Math.cos(b)*r*.57,Math.min(.16,1.36/petals)*r,out+.05,i%2?blue:bright,7)
    }
    if(r>1.85) {
      for(let i=0;i<petals;i++) {
        const t=(i+.5)*Math.PI*2/petals
        const px=u+Math.sin(t)*r*.59,py=y+Math.cos(t)*r*.59
        w.disk(px,py,r*1.58/petals,out+.051,trim,12)
        w.disk(px,py,r*1.33/petals,out+.064,i%2?blue:bright,12)
      }
    }
    w.disk(u,y,r*.265,out+.07,trim,12)
    w.disk(u,y,r*.19,out+.09,amber,10)
  }

  // Hood mouldings follow the same circular centres as the opening, but
  // stand proud of the wall. Short tapered courses frame the arched doors.
  surround(w:Wall,u:number,width:number,lo:number,hi:number,style:Style,trim:number,depth=.235){
    if(!this.detail)return
    const a=width*.5,rise=Math.min(style==='round'?a:a*1.52,(hi-lo)*.94)
    const spring=hi-rise,offset=(rise*rise-a*a)/(2*a),theta=Math.atan2(rise,offset)
    const count=Math.max(6,Math.floor(width*1.5))
    for(const sign of [-1,1]){
      const at=(i:number,d:number)=> {
        const t=i*theta/count
        return vertex(w.at(u+sign*((a+offset+d)*Math.cos(t)-offset),depth),spring+(a+offset+d)*Math.sin(t))
      }
      for(let i=0;i<count;i++){
        const block=[at(i+.006,0),at(i+.006,.16),at(i+.96,.16),at(i+.96,0)]
        this.face(sign>0?block.reverse():block,i%3?trim:ashlar)
      }
      w.relief(u+sign*(a+.063),.16,lo,spring,depth,trim)
      w.relief(u+sign*(a+.063),.34,spring-.12,spring+.08,depth+.07,trim)
      w.relief(u+sign*(a+.063),.3,lo,lo+.41,depth+.06,trim)
    }
    w.panel(u,.22,hi-.12,hi+.24,depth+.013,trim)
  }

  door(w:Wall,u:number,width:number,lo:number,hi:number,style:Style='point',trim=limestone,wood=timber) {
    const stoneWidth=width*.105
    this.arch(w,u,width,lo,hi,.071,style,trim)
    this.arch(w,u,width-stoneWidth*2,lo,hi-stoneWidth*1.34,.127,style,iron)
    if(!this.detail)return
    if(width>=2.3)this.surround(w,u,width,lo,hi,style,trim)
    const door=width*.686,top=lo+Math.min(3.32,(hi-lo)*.60),division=top-lo
    this.arch(w,u,door,lo,hi-stoneWidth*1.89,.147,style,lit(0x41627a,0xefbc81))
    if(hi-top>1.09) {
      for(let i=-2;i<=2;i++) {
        const dx=i*door*.138,dy=(hi-top-stoneWidth*1.89)*(1-Math.abs(i)*.295)
        w.brace(u,top, u+dx,top+dy,.061,.167,iron)
      }
    }
    w.panel(u,door,lo,top,.16,wood)
    w.panel(u,door+.05,top-.12,top+.04,.18,iron)
    w.panel(u,.046,lo,top,.18,iron)
    w.panel(u,door,lo+.012,lo+.12,.191,lead)
    for(const sign of [-1,1]) {
      w.relief(u+sign*width*.448,stoneWidth*.77,lo-.1,hi-width*.76,.19,trim)
      for(const [v,h] of [[.06,.27],[.4,.55]]) {
        const bottom=lo+v*division,high=bottom+h*division
        w.panel(u+sign*door*.25,door*.39,bottom,high,.183,0x291d19)
        w.panel(u+sign*door*.25,door*.345,bottom+.073,high-.073,.198,wood)
      }
      w.relief(u+sign*.109,.042,lo+.89,lo+1.38,.254,gold)
    }
  }

  stairs(w:Wall,u:number,width:number,height:number,depth:number){
    const count=this.detail?Math.max(2,Math.ceil(height/.175)):1
    for(let i=0;i<count;i++){
      const low=i?height*i/count:-1.94,high=height*(i+1)/count
      w.relief(u,width,low,high,depth*(1-i/(count+1)),i%2?ashlar:0xc8bfad)
    }
    if(this.detail)for(const sign of [-1,1]){
      const x=u+sign*(width/2-.12)
      for(const t of [.06,.5,.94]) {
        const [a,b]=w.at(x,depth*(1-t))
        this.box(a,b,.055,.055,height*t-.07,height*t+.98,iron)
      }
      const point=(t:number,dy:number)=>vertex(w.at(x,depth*(1-t)),height*t+.98+dy)
      this.face([point(0,0),point(0,.064),point(1,.064),point(1,0)],iron)
      this.face([point(1,0),point(1,.064),point(0,.064),point(0,0)],iron)
    }
  }

  buttress(w:Wall,u:number,width:number,h:number,wall:Finish,trim=limestone,projection=.44){
    if(!this.detail)return
    w.relief(u,width,-1.8,h*.55,projection+.15,wall)
    w.relief(u,width+.07,h*.55,h*.55+.16,projection+.19,trim)
    w.relief(u,width*.83,h*.55+.16,h,projection,wall)
    w.relief(u,width*.9,h,h+.17,projection+.05,trim)
  }

  // Distinct ridge/gable planes keep the brick end walls vertical on steep roofs.
  nave(x:number,z:number,width:number,depth:number,eave:number,peak:number,wall:Finish,
       roof=slate,bays=0,style:Style='point',across=false,trim=limestone) {
    const walls=this.box(x,z,width,depth,-2.6,eave,wall,roof)
    const f=walls[across?1:0],b=walls[across?3:2], span=f.length
    for(const g of [f,b]) {
      g.pediment(0,span,eave,peak,0,wall)
      if(this.detail)for(const sign of [-1,1]){
        const e=g.at(sign*(span*.5+.18),.128),ridge=g.at(0,.128)
        const cap=[vertex(e,eave),vertex(ridge,peak+.126),vertex(ridge,peak-.17),vertex(e,eave-.29)]
        this.face(sign<0?cap:cap.reverse(),lead)
        g.brace(0,peak,sign*span/2,eave,.235,.14,trim)
      }
    }
    for(const sign of [-1,1]) {
      const points=[vertex(f.at(sign*(span/2+.18),.128),eave),vertex(b.at(-sign*(span/2+.18),.128),eave),
        vertex(b.at(0,.128),peak+.126),vertex(f.at(0,.128),peak+.126)]
      this.face(sign<0?points:points.reverse(),roof)
    }
    const side1=walls[across?0:1],side2=walls[across?2:3]
    for(const side of [side1,side2]){
      const d=side.length, pitch=d/Math.max(1,bays)
      if(this.detail){
        side.relief(0,d+.16,eave-.32,eave,.21,lead)
        side.relief(0,d,eave-.49,eave-.31,.125,trim)
        side.panel(0,d,-2.5,1.45,.023,ashlar)
      }
      if(bays>0)for(let i=0;i<=bays;i++){
        const u=(i-bays/2)*pitch
        if(i<bays)this.window(side,u+pitch*.5,Math.min(2.9,pitch*.53),eave*.26,eave-.92,style,trim,pitch>4.3?2:1)
        this.buttress(side,u*.978,.63,eave-.59,wall,trim)
      }
    }
    return {front:f,back:b,sides:[side1,side2],walls}
  }

  wing(x:number,z:number,width:number,d:number,h:number,color:number,roof=0x92918e,floors=2){
    const walls=this.box(x,z,width,d,-3,h,windows(color,Math.max(1,Math.round(width/3.8)),floors,.49,.54,0x344554,.53),roof)
    if(this.detail)this.box(x,z,width+.3,d+.3,h,h+.19,lead,roof)
    return walls
  }

  hip(x:number,z:number,width:number,d:number,h:number,peak:number,roof=slate) {
    this.loft(rect(x,z,width+.25,d+.25),rect(x,z,Math.max(.1,width-d),Math.max(.1,d-width)),h,peak,roof)
  }

  cross(x:number,z:number,top:number,size=1.86,metal=gold) {
    const bar=size*.074
    this.box(x,z,bar,bar,top-size,top,metal)
    this.box(x,z,size*.63,bar*1.02,top-size*.32,top-size*.32+bar,metal)
  }

  spire(x:number,z:number,r:number,base:number,top:number,color:number,sides=8) {
    this.round(x,z,r,base,base+.14,lead,sides)
    this.round(x,z,r,base+.14,top,color,sides,.043)
    if(this.detail && top-base>8){
      // Standing seams on the tapered roof. Each seam follows a corner of the octagon.
      for(let i=0;i<sides;i++) {
        const a=(i-.5)*Math.PI*2/sides
        const at=(d:number,y:number,t:number):P3=>[x+Math.cos(a)*d-Math.sin(a)*t,y,z+Math.sin(a)*d+Math.cos(a)*t]
        this.face([at(r+.024,base+.14,-.058),at(.064,top,-.02),at(.064,top,.02),at(r+.024,base+.14,.058)],lead)
      }
    }
  }

  dome(x:number,z:number,r:number,eave:number,top:number,color=copper){
    const rings=this.detail?7:4,segments=this.detail?24:12
    let y=eave,d=r
    for(let i=1;i<=rings;i++){
      const a=i*Math.PI*.5/rings,d2=Math.max(.048,Math.cos(a)*r),next=eave+Math.sin(a)*(top-eave)
      this.round(x,z,d,y,next,color,segments,d2)
      d=d2;y=next
    }
  }

  battlements(w:Wall,h:number,n:number,wall:Finish,trim=limestone){
    if(!this.detail)return
    const pitch=w.length/n
    for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*pitch
      w.relief(u,pitch*.55,h,h+.55,.07,wall,.4)
      w.relief(u,pitch*.61,h+.55,h+.66,.13,trim,.46)
    }
  }

  belfry(x:number,z:number,width:number,base:number,h:number,wall:Finish,trim:number,
         style:Style='point',count=2) {
    const faces=this.box(x,z,width,width,base,h,wall)
    const pitch=width*.66/count
    for(const face of faces) {
      for(let i=0;i<count;i++) {
        const u=pitch*(i-(count-1)/2)
        this.window(face,u,pitch*.93,base+.58,h-.67,style,trim,1,lit(0x241f1f,0xb77839))
        if(this.detail)for(let v=base+1.02;v<h-.67-pitch*.63;v+=.29)
          face.panel(u,pitch*.68,v,v+.059,.145,lead)
      }
      if(this.detail)for(const sign of [-1,1])face.relief(sign*width*.446,width*.097,base,h,.115,wall)
    }
    this.box(x,z,width+.33,width+.33,base-.13,base+.16,trim)
    this.box(x,z,width+.29,width+.29,h,h+.18,trim)
    return faces
  }
}
