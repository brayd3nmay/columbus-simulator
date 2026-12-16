import { bay } from '../stadium/geometry'
import { elevation } from '../../elevation'
import { base, east, iron, north, pale, Site, south, steel, steps, west, type Wall } from './structure'

const belt=14.11
const eave=18.86
const brick=0xe9d4c6

function masonry(m:Site,f:Wall,w:number,height=eave) {
  m.wall(f,0,-.98,0,w,height+.99,brick)
  m.solid.box(f,0,.09,.057,w,1.93,.24,0xbdb09d)
  m.solid.box(f,0,1.14,.119,w,.18,.32,pale)
  m.solid.box(f,0,belt-.23,.11,w,.29,.34,pale)
  m.solid.box(f,0,belt,.18,w,.16,.55,0xe5dccc)
  m.solid.box(f,0,height,.12,w+.07,.17,.34,pale)
}

function windows(m:Site,f:Wall,x:number,w:number,n=3,door=false) {
  // Vertical spandrel panels link floors one through three.
  m.solid.box(f,x,7.39,.045,w,11.48,.14,0x494443)
  for(let j=0;j<n;j++){
    if(j===0&&door)continue
    const y=2+j*4.34
    m.cell(f,'lab',x,y,.129,w-.16,2.47,j%2===1?0xd1d3da:0xfff8e7)
    m.solid.box(f,x,y-.073,.14,w+.09,.16,.31,pale)
    m.solid.box(f,x,y+2.49,.19,w,.12,.26,0x756a61)
  }
  for(const sign of [-1,1])m.solid.box(f,x+sign*w/2,7.51,.134,.1,11.64,.21,0x6e6864)
}

function portal(m:Site,f:Wall,x:number) {
  steps(m,f,x,5.53,9,1.26,-.73)
  m.doorway(f,x,1.26,.22,3.09)
  m.solid.box(f,x,4.68,.45,4.87,.73,1.21,0x847761)
  m.cell(f,'caldwell',x,4.39,1.07,4.57,.53,0xe2d8be)
  m.solid.box(f,x,5.15,.46,4.98,.18,1.37,pale)
  for(const s of [-1,1])m.solid.box(f,x+s*1.88,2.79,.28,.56,3.83,.68,pale)
  // Recessed stone medallion centered over the engraved lintel.
  const at=(r:number,i:number,d:number)=>f(x+r*Math.cos(i*Math.PI/10),5.77+r*Math.sin(i*Math.PI/10),d)
  for(let i=0;i<20;i++){
    m.solid.quad(at(.54,i,.26),at(.54,i+1,.26),at(.43,i+1,.32),at(.43,i,.32),pale)
    m.solid.quad(at(.43,i,.28),at(.43,i+1,.28),at(.08,i+1,.275),at(.08,i,.275),
      i%2===0?0xbbaa8f:0x9a8c74)
  }
  m.solid.box(f,x,5.74,.28,.14,.17,.11,pale)
}

function mainBlock(m:Site) {
  const front=bay(-23.37,-15.06,west)
  masonry(m,front,15.12)
  for(const u of [-4.51,0,4.51]){
    windows(m,front,u,3.28,3,u===0)
    m.cell(front,'course',u,15.41,.077,3.19,2.11)
    m.solid.box(front,u,15.33,.13,3.47,.18,.31,pale)
  }
  portal(m,front,0)
  // The freestanding marker and below-sill hedges on Neil Avenue.
  m.solid.box(front,-5.9,.57,3.31,1.8,1.69,.19,0x363940)
  m.solid.box(front,-5.9,1.55,3.31,1.85,.36,.23,0x9a2933)
  m.cell(front,'streetSign',-5.9,.85,3.422,1.67,.39)
  for(const s of [-1,1]){
    m.solid.box(front,-5.9+s*.95,.36,3.31,.11,2.73,.18,steel)
    m.solid.box(front,s*5.23,.03,1.07,3.8,1.46,1.31,0x556630)
    for(let j=0;j<5;j++){
      const u=s*(3.79+j*.72)
      m.solid.box(front,u,.68+.055*(j%3),1.05,.79,.31,1.24,j%2===0?0x798742:0x768337)
    }
  }
  const street=bay(-.38,-22.58,north)
  masonry(m,street,46.11)
  for(const u of [-20.15,20.15]){
    windows(m,street,u,3.18)
    m.cell(street,'course',u,15.41,.095,3.11,2.11)
    for(let k=0;k<11;k++)m.solid.panel(street,u,10.91+k*.197,.163,2.99,.048,steel)
  }
  for(let i=0;i<30;i++){
    m.solid.panel(street,0,1.51+i*.53,.035,34.41,.45,i%2?0xaaa697:0xbcb6a9)
  }
  for(const y of [1.88,6.31,15.43]){
    m.solid.box(street,0,y+1.07,.069,34.52,2.31,.123,iron)
    for(let i=0;i<6;i++)m.cell(street,'course',(i-2.5)*5.69,y,.15,5.57,2.14)
    m.solid.box(street,0,y-.086,.16,34.64,.17,.36,pale)
  }
  for(const x of [-16.77,-5.65,5.65,16.77]){
    m.solid.box(street,x,11.65,.093,.137,3.96,.18,pale)
  }
  const side=bay(22.73,-5.39,east)
  masonry(m,side,34.44)
  for(let i=0;i<7;i++) {
    const x=(i-3)*4.72
    windows(m,side,x,3.29,3,i===6)
    m.cell(side,'course',x,15.49,.062,3.11,2.11)
  }
  m.doorway(side,13.71,0,.31,3.13)
  m.solid.box(base,-.28,9.31,-5.26,45.88,18.92,34.47,0x8f5847)
  const back=bay(-.29,12.04,south)
  masonry(m,back,46.12)
  for(let i=0;i<8;i++)m.cell(back,'lab',-19.44+5.61*i,15.53,.127,3.17,2.16)
  m.roof(-.34,-5.3,46.03,34.53,eave+.03,0xd4d1c6)
  m.air(-.41,-2.48,eave+.14,15.93,15.62,2.69)
  m.air(-2.18,-16.65,eave+.14,22.18,3.33,1.67)
  m.air(16.27,7.38,eave+.14,8.85,4.17,1.94)
  for(const x of [-19,12,15,18])m.air(x,-13,eave+.17,1.89,2.48,1.1)
}

function annex(m:Site){
  const h=14.21
  // The three-storey wing steps around the loading court at the back.
  m.solid.box(base,-.08,6.63,15.75,45.46,14.7,11.07,0x9f5940)
  const side=bay(-23.53,8.54,west)
  masonry(m,side,31.82,h)
  for(const x of [-12.73,-6.41,.07,6.45,12.82]){
    windows(m,side,x,4.02)
  }
  m.solid.box(base,-22.77,6.72,8.54,1.46,14.34,31.75,0x9e5b42)
  m.roof(-18.55,8.51,9.91,31.82,h)
  m.roof(-3.93,16.74,20.23,9.33,h)
  m.roof(14.43,18.01,17.51,12.79,h)
  for(const [x,w,z,n] of [[-18.55,9.81,24.4,2],[-3.9,19.49,21.42,4],[14.42,17.62,24.4,3]]){
    m.solid.box(base,x,6.85,z-2.56,w,14.44,4.91,0x995544)
    const f=bay(x,z,south)
    masonry(m,f,w,h)
    for(let j=0;j<n;j++)windows(m,f,((j+.5)/n-.5)*w,2.92)
  }
  const rear=bay(23.21,18.21,east)
  masonry(m,rear,12.55,h)
  for(const x of [-3.25,3.25])windows(m,rear,x,3.69)
}

function bridge(m:Site) {
  // Bridge a325765420 clears Neil by 6.1 m, with the roof at 8.9 m.
  // Its foundation is Caldwell's, on the higher east side of the street.
  const y=6.1+elevation(-301,-1915.3)-elevation(-259.5,-1938.5)
  m.solid.box(base,-41.22,y+1.44,16.84,36.97,2.41,2.59,0x787b7c)
  m.solid.box(base,-41.22,y+2.71,16.84,37.03,.18,2.88,0xbab8b4)
  m.solid.box(base,-41.22,y+.145,16.84,37.1,.29,2.84,0x5c6162)
  for(const s of [-1,1]){
    const f=bay(-41.21,16.84+s*1.32,s>0?south:north)
    for(let i=0;i<6;i++){
      m.cell(f,'course',-15.36+i*6.14,y+.55,.04,6.11,1.82)
      m.solid.box(f,-18.42+i*6.14,y+1.43,.075,.12,2.36,.17,steel)
    }
  }
}

export function caldwell(m:Site) {
  mainBlock(m)
  annex(m)
  bridge(m)
}
