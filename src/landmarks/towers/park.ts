import * as T from 'three'
import { Batch, bay, type Bay } from '../stadium/geometry'
import { courts } from './courts'

const steel=0x576066, dark=0x263836, white=0xf3f4ee
const radians=Math.PI/180
const tennisCenters=[
  [-651.41,-1673.67],[-665.53,-1671.34],[-683.69,-1669.02],[-697.63,-1666.92],
  [-716.2,-1663.98],[-730.78,-1661.66],[-645.5,-1636.91],[-662.84,-1634.34],
  [-678.23,-1632.23],[-692.83,-1629.95],[-710.75,-1627.22],[-725.61,-1625.06],
  [-639.71,-1596.25],[-653.93,-1594.29],[-671.98,-1591.38],[-686.27,-1588.81]
]
const tennisEnclosures=[
  [-691.87,-1667.99,97.22,33.96,8.4],
  [-685.6,-1631.29,98.65,35.13,8.78],
  [-662.5,-1593.25,66.08,33.69,7.95]
]

function netMaterial(){
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=64
  const pen=sheet.getContext('2d')!
  pen.fillStyle='#ffffff'
  pen.fillRect(0,0,64,7)
  pen.fillRect(0,0,7,64)
  const map=new T.CanvasTexture(sheet)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=4
  return new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.26,side:T.DoubleSide})
}

export function addPark(group: T.Group,solid: Batch,flood: Batch,glow: Batch,shade: Batch) {
  const court=courts()
  const net=new Batch(netMaterial())
  function screen(f: Bay,x: number,z: number,w: number,h: number,bottom: number,color: number) {
    const top=bottom+h
    net.quad(f(x-w/2,bottom,z),f(x+w/2,bottom,z),f(x+w/2,top,z),f(x-w/2,top,z),
      color,[0,0,Math.round(w*9),Math.round(h*9)])
  }

  function fence(f: Bay,w: number,h: number) {
    screen(f,0,0,w,h,.09,dark)
    solid.box(f,0,h+.1,0,w,.089,.09,dark)
    solid.box(f,0,.43,0,w,.067,.067,dark)
    const count=Math.ceil(w/4.2)
    for(let i=0;i<=count;i++)solid.box(f,(i/count-.5)*w,h/2,0,.104,h+.26,.104,dark)
  }

  function post(x: number,z: number,angle: number,h: number){
    const f=bay(x,z,angle)
    const radius=h>15 ? .143 : .11
    shade.quad(f(-2,.14,2),f(2,.14,2),f(2,.14,-2),f(-2,.14,-2))
    const lamps=h>15?6:3
    solid.box(f,0,h/2,0,2*radius,h,2*radius,steel)
    solid.box(f,0,.8,0,radius*4,1.6,radius*4,0x90908d)
    solid.box(f,0,h,0,lamps*.65,.55,.3,dark)
    for(let i=0;i<lamps;i++){
      const dx=(i-(lamps-1)/2)*.64
      flood.box(f,dx,h,.22,.53,.43,.19,white)
    }
    glow.panel(f,0,h,.35,lamps*2.1,lamps*1.47,0xa1c8ed)
    glow.panel(f,0,h,-.24,lamps*1.3,lamps*1.1,0x637c91)
  }

  function racquets(){
    const painted=tennisCenters.map(([x,z])=>court.tennis(bay(x,z,8.5*radians)))
    for(const [index,[x,z,w,d,a]] of tennisEnclosures.entries()){
      const r=a*radians
      const f=bay(x,z,r)
      court.apron(f,w,d,painted.slice(index*6,index*6+6))
      for(const s of [-1,1]){
        const [a1,,b1]=f(0,0,d*.5*s)
        fence(bay(a1,b1,r),w,3.35)
        for(const end of [-1,1]){
          const [a2,,b2]=f(s*w/2,0,(d+2.4)*end/4)
          fence(bay(a2,b2,r+Math.PI/2),(d-2.4)/2,3.35)
        }
      }
      const pairs=w>90?3:2
      for(let j=0;j<=pairs;j++){
        const [lx,,lz]=f((j/pairs-.5)*w,.1,-5.4)
        post(lx,lz,r+(j===pairs?-1:1)*Math.PI/2,10)
      }
    }
    for(const [x,z] of tennisCenters){
      const f=bay(x,z,radians*8.5)
      screen(f,0,0,12,.95,.12,0x181b1d)
      shade.quad(f(-9,.145,.7),f(9,.145,.7),f(9,.145,-.7),f(-9,.145,-.7))
      solid.box(f,0,1.09,0,12,.069,.05,white)
      for(const s of [-1,1])solid.box(f,6*s,.63,0,.108,1.14,.11,dark)
    }
  }

  function smallerCourts() {
    for(const [x,z] of [[-621.57,-1666.03],[-617.63,-1639.94]]){
      const f=bay(x,z,8.57*radians)
      court.edge(court.basketball(f))
      for(const s of [-1,1]){
        solid.box(f,0,1.74,11.85*s,.18,3.48,.19,steel)
        solid.box(f,0,3.42,11.15*s,.17,.15,1.47,steel)
        solid.box(f,0,3.55,10.4*s,1.82,1.07,.115,white)
        solid.box(f,0,3.46,10.33*s,.68,.44,.05,0xcf3b20)
        solid.box(f,0,3.46,10.3*s,.55,.32,.03,white)
        const [hx,,hz]=f(0,0,10*s)
        const rim=bay(hx,hz,0)
        for(let j=0;j<12;j++){
          const a=j*Math.PI/6,b=(j+1)*Math.PI/6
          const rx=Math.cos(a),rz=Math.sin(a),tx=Math.cos(b),tz=Math.sin(b)
          solid.quad(rim(.24*rx,3.14,.24*rz),rim(.24*tx,3.14,.24*tz),
            rim(.24*tx,3.2,.24*tz),rim(.24*rx,3.2,.24*rz),0xed4425)
          if(j%2)solid.quad(rim(.24*rx,3.14,.24*rz),rim(.22*rx,3.14,.22*rz),
            rim(.13*rx,2.78,.13*rz),rim(.15*rx,2.78,.15*rz),white)
        }
      }
      post(x+9.3,z-1.2,-Math.PI/2,10)
    }
    for(const [x,z] of [[-589.79,-1671.75],[-602.01,-1669.91]]){
      const f=bay(x,z,8.55*radians)
      court.edge(court.volleyball(f))
      screen(f,0,0,10,.96,1.6,dark)
      for(const y of [1.6,2.57])solid.box(f,0,y,0,10,.095,.075,white)
      for(const s of [-1,1])solid.box(f,5*s,1.42,0,.137,2.87,.137,0xa82d29)
    }
    post(-583,-1672,-Math.PI/2,10)
  }

  function goal(f: Bay){
    shade.quad(f(-7,.14,4.5),f(7,.14,4.5),f(7,.14,-2),f(-7,.14,-2))
    const top=2.56
    for(const side of [-1,1]){
      solid.box(f,3.66*side,top/2,0,.129,top,.129,white)
      solid.box(f,3.66*side,.19,1.07,.084,.1,2.17,white)
      net.quad(f(3.66*side,.12),f(3.66*side,.12,2.14),f(3.66*side,top,.73),
        f(3.66*side,top),white,[0,0,14,22])
    }
    solid.box(f,0,top,0,7.45,.13,.13,white)
    solid.box(f,0,.18,2.14,7.4,.096,.097,white)
    net.quad(f(-3.66,.12,2.14),f(3.66,.12,2.14),f(3.66,top,.73),f(-3.66,top,.73),
      white,[0,0,68,25])
    net.quad(f(-3.66,top),f(3.66,top),f(3.66,top,.73),f(-3.66,top,.73),
      white,[0,0,68,6])
  }

  function fields(){
    const a=9.4*radians
    const frame=bay(-677.44,-1468.48,a)
    // The two adjoining OSM pitches taper independently at the park boundaries.
    for(const [x,z,w,d,artificial] of [
      [-39,-62,69,115,true],[-39,50.7,69,106,false],
      [39,-45,74,106,true],[39,66,74,111,false]
    ] as [number,number,number,number,boolean][]){
      const [cx,,cz]=frame(x,0,z)
      const f=bay(cx,cz,a)
      const surface=artificial?court.turf:court.grass
      court.edge(surface(f,w,d))
      for(const side of [-1,1]){
        const [gx,,gz]=f(0,0,side*d*51/114)
        goal(bay(gx,gz,side===1?a:a+Math.PI))
        for(const end of [-1,1]){
          const edge=side*(w/2-.75)
          solid.box(f,edge,.58,end*14,.48,.115,4.24,0xc5c8b9)
          for(const step of [-1,1])solid.box(f,edge,.31,end*14+step*1.7,.35,.54,.14,steel)
          const pole=w/70*31*side
          solid.box(f,pole,.86,end*d*51/114,.065,1.58,.065,white)
          solid.panel(f,pole+.21,1.5,end*d*51/114,.41,.32,0xdb3829)
        }
      }
    }
    for(const x of [-75,0,78]){
      for(const z of [-94,-13,85]){
        const [px,,pz]=frame(x,0,z)
        post(px,pz,a+(x===78?-1:1)*Math.PI/2,22.5)
      }
    }
    for(const [x,z] of [[-39,-121],[-39,105],[39,-99],[39,123]]){
      const [fx,,fz]=frame(x,0,z)
      fence(bay(fx,fz,a),43,5)
    }
  }

  racquets()
  smallerCourts()
  fields()
  net.addTo(group,'Lincoln Tower Park • nets')
  court.surface.addTo(group,'Lincoln Tower Park • courts')
}
