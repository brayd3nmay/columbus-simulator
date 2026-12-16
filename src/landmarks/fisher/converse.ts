import { bay, type Bay } from '../stadium/geometry'
import type { Building } from '../../data'
import { brick, iron, local, outline, type Studio } from './studio'
import { hip, hvac } from './components'

const ashlar=0xcbc4b9,shadow=0x7d746e

function octagon(s:Studio,f:Bay,x:number,y:number,r:number) {
  const step=Math.PI/4
  for(let i=0;i<8;i++){
    const a=step*(i+.5),b=a+step
    const point=(angle:number,t:number,z:number)=>f(x+t*Math.sin(angle),y+t*Math.cos(angle),z)
    s.core.quad(point(a,r,.074),point(b,r,.074),f(x,y,.074),f(x,y,.074),0x415570)
    s.core.quad(point(a,r,.089),point(a,r+.14,.151),point(b,r+.14,.151),point(b,r,.089),iron)
    s.fine.quad(point(a,r+.14,.151),point(a,r+.205,.071),point(b,r+.205,.071),point(b,r+.14,.151),brick)
  }
}

function block(s:Studio,f:Bay,w:number,h:number){
  s.core.panel(f,0,h/2-.57,0,w,h+1.19,ashlar)
  for(let y=1.09;y<h-1.3;y+=.92)s.fine.panel(f,0,y,.017,w,.039,shadow)
  s.fine.panel(f,0,.28,.025,w,.57,0x8c8277)
  s.core.box(f,0,h-.21,.08,w+.27,.39,.34,iron)
}

export function converse(s:Studio,b:Building) {
  const f=bay(...outline(b)[3],-.065)
  const east=local(f,29.35,-44.21,Math.PI/2)
  const north=local(f,14.67,-55,Math.PI)
  const west=local(f,0,-44.21,-Math.PI/2)
  const tall=13.11
  block(s,east,21.61,tall)
  block(s,west,21.61,tall)
  block(s,north,29.38,tall)
  block(s,local(f,14.67,-33.42),29.38,tall)
  hip(s,f,14.67,-44.19,30.71,22.66,13.39,1.64,4.81,0x686e6c)
  hvac(s,f,8.8,-44,15.05,4.66,3.42,1.16)
  hvac(s,f,21.24,-44,15.05,3.77,4.02,1.06)
  for(const wall of [east,west]){
    for(const x of [-5.38,-1.79,1.79,5.38])octagon(s,wall,x,11.17,.91)
    for(const x of [-8.56,8.56]){
      s.wall.panel(wall,x,8.19,.061,.95,8.86,brick)
      s.curtain(wall,x,7.12,.089,.83,2.57,4,9)
      s.curtain(wall,x,11.92,.092,.88,1.63,4,6)
    }
    s.wall.panel(wall,0,5.12,.043,13.83,1.29,brick)
    for(const x of [-5.37,0,5.37])for(const y of [2.81,7.08]){
      const w=x===0?5.16:2.63
      s.curtain(wall,x,y,.099,w,2.55,x===0?6:3,3,0x5d7072)
      s.wall.box(wall,x,y-1.44,.063,w+.11,.29,.22,0x98553d)
    }
    for(const x of [-5.42,-1.81,1.81,5.42]){
      s.wall.panel(wall,x,9.05,.073,2.99,.62,0x914333)
      s.signs.write(wall,'ROTC',x,9.05,.108,2.48,.71,0xf7eee2,'Arial')
    }
    for(let i=0;i<11;i++) {
      const u=i/11,v=(i+1)/11
      const y=(t:number)=>5.06-1.16*(2*t-t*t)
      s.roof.quad(wall(-7.23,y(u),u*1.93),wall(-7.23,y(v),v*1.93),
                  wall(7.23,y(v),v*1.93),wall(7.23,y(u),u*1.93),0x615955)
      for(let x=-7.07;x<7.21;x+=.72){
        s.fine.quad(wall(x-.02,y(u)+.026,u*1.93),wall(x-.02,y(v)+.026,v*1.93),
                    wall(x+.02,y(v)+.026,v*1.93),wall(x+.02,y(u)+.026,u*1.93),0x282827)
      }
    }
    s.core.box(wall,0,3.89,1.96,14.65,.23,.25,iron)
    for(const dx of [-.49,.49]){
      s.core.box(wall,-8.45+dx,1.32,.115,.94,2.7,.18,0xad2d3e)
      s.fine.box(wall,-8.45+dx*.36,1.26,.211,.053,.53,.09,0xd0b375)
    }
    s.core.box(wall,-8.45,2.91,.16,2.48,.32,.44,0xede4d4)
  }
  for(const y of [2.6,6.91,11.06])for(const x of [-10.21,-6.63,0,6.63,10.21]){
    s.curtain(north,x,y,.063,x===0?5.61:2.31,2.62,x===0?6:2,3)
  }
  s.signs.write(north,'CONVERSE HALL',0,9.02,.087,10.3,.81,0x884435)
  for(const [wall,width] of [[local(f,29.35,-16.69,Math.PI/2),33.46],[local(f,0,-16.69,-Math.PI/2),33.46],
      [local(f,14.67,0),29.39]] as const){
    block(s,wall,width,8.53)
    for(let i=-2;i<=2;i++){
      const x=i*width/5
      s.curtain(wall,x,7.02,.056,4.15,2.26,5,2)
      if(i===2&&width>32)continue
      s.curtain(wall,x,2.38,.051,4.77,2.16,5,2)
      s.wall.box(wall,x,1.11,.058,4.94,.39,.17,brick)
    }
  }
  s.core.box(f,14.68,8.56,-16.71,30.26,.31,33.61,0x83857e)
  for(const x of [8.6,18.35]){
    hip(s,f,x,-18.21,6.87,23.58,8.99,1.21)
    hvac(s,f,x,-18.23,10.2,4.68,16.01,1.53)
  }
  s.core.box(east,-4.97,1.03,3.72,2.11,1.04,.15,0x4d4740)
  s.core.box(east,-4.97,1.56,3.72,2.11,.38,.14,0xb12538)
  s.signs.write(east,'Converse Hall',-4.97,1.16,3.816,1.79,.26,0xfffaf4,'Arial')
  for(const x of [-5.91,-4.04])s.fine.box(east,x,.29,3.72,.066,.91,.092,iron)
}
