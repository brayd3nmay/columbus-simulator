import * as THREE from 'three'
import { bay, Batch, between, type Point } from './geometry'
import { horseshoe, last, south } from './bowl'
import type { Finishes } from './finishes'
import { northBoard, southBoard, videoBoard } from './scoreboards'

/** Keep the stepped silhouette and illumination from across town without drawing individual rows. */
export function distantStadium(f: Finishes) {
  const group = new THREE.Group()
  group.visible = false
  const shell = new Batch(f.stone.material)
  const seats = new Batch(f.crowd.material)
  const ribbon = new Batch(f.red.material)
  const lights = new Batch(f.white.material)
  const glass = new Batch(f.glass.material)
  const halo = new Batch(f.halo.material)
  const screen = new Batch(f.screen.material)
  const ground = new Batch(f.field.material)
  for (const [shape, end] of [[horseshoe,last],[south,8]] as const) {
    for (let i=-end; i<end; i++) {
      const a = shape(i), b = shape(i+1)
      const short = shape===horseshoe && i>=-4 && i<4
      const edge = short ? .715 : 1, height = short ? 31 : 43
      const strip = (batch: Batch, t: number, y: number, u: number, h: number, color: number) =>
        batch.quad(a(t,y),b(t,y),b(u,h),a(u,h),color)
      const vertical = (batch: Batch, start: Point, end: Point, h: number, color: number) =>
        batch.quad(start,end,[end[0],end[1]+h,end[2]],[start[0],start[1]+h,start[2]],color)

      strip(seats,0,1,.462,20,0xc4abac)
      strip(ribbon,.462,20,.462,21.6,0xd51235)
      strip(seats,.462,21.6,edge,height,0xf2dbd7)
      strip(shell,edge,0,edge,height,0xbab4ac)
      if (i%2===0) {
        shell.quad(a(0,2),between(a(0,2),b(0,2),.14),
          between(a(edge,height+.5),b(edge,height+.5),.1),a(edge,height+.5),0xc9c3c0)
      }
      for (const [t,y] of [[.235,10],[.59,27.5],[.81,36.5]]) {
        if (t>edge || (i%2===0 && t>.3)) continue
        vertical(glass,between(a(t,y),b(t,y),.28),between(a(t,y),b(t,y),.72),2.5,0x352f38)
      }
      const [x,,z] = between(a(.46,21),b(.46,21),.5)
      halo.panel(bay(x,z,Math.atan2(-x,-z*.62)),0,20.9,.54,29,12,0xff3915)

      if (!short) {
        strip(ribbon,1.003,34,1.003,35,0xcc1c29)
        strip(glass,1.003,28,1.003,34,0x3b4f5c)
        const A = a(1.004,0), B = b(1.004,0)
        vertical(glass,between(A,B,.18),between(A,B,.82),15.8,0x262837)
        vertical(lights,between(A,B,.05),between(A,B,.14),4.2,0x987455)
        const [x,,z] = between(A,B,.5)
        const panel = bay(x,z,Math.atan2(x,z*.67))
        halo.panel(panel,0,5.7,1.4,19,31,0xdda96b)
        if (i%4===0) ribbon.panel(panel,0,23,.52,3,10,0xcd1331)
      }
      if (shape===horseshoe && i>=-27 && i<-12) {
        strip(shell,.69,54.82,1.035,54.82,0xe3e2e1)
        strip(glass,.72,43,.69,54.82,0x617080)
        strip(glass,1,43,1,54.82,0x506171)
        strip(lights,.697,50,.697,50.5,0xffe0ae)
        strip(lights,1.008,47,1.008,47.6,0xffe0ae)
      }
    }
  }
  const p = bay(0,0,0)
  shell.box(p,0,16,-131,48,32,13,0xb9a996)
  glass.box(p,0,59,135,29,3,2,0x292636)
  glass.box(p,0,65,135,11,9,2,0x242634)
  ribbon.panel(p,0,65,133.91,7,7,0xc51621)
  ribbon.panel(p,0,65,136.1,7,7,0xc51621)
  for(const {z,angle,y,width,height} of [southBoard,northBoard]){
    const frame=bay(0,z,angle)
    glass.box(frame,0,y,0,width+(z>0?10:2),height+1.1,2,0x36313a)
    videoBoard(screen,frame,y,1.37,width,height)
  }
  glass.box(p,0,9,-137,21,18,3,0x73655c)
  halo.panel(p,0,12,-140,64,45,0xf6bd71)
  for (const side of [-1,1]) {
    shell.box(p,side*74,19,86,16,38,11,0xcac3b1)
    shell.box(p,side*49,9,83,31,18,6,0xb7b2a8)
    shell.box(p,side*29,15,-122,21,30,10,0xc2baae)
    glass.box(p,side*40,17,-126,7,34,15,0x485766)
    lights.box(p,side*16,21,-138,5,5,.38,0xffe0ae)
  }
  for (const i of [-24,-19,-14,12,26]) {
    const [x,,z] = horseshoe(i)(i<0 ? .74 : .982,0)
    const frame = bay(x,z,Math.atan2(-x,-.49*z)), y = i<0 ? 57 : 49
    lights.box(frame,0,y,0,25,2.3,2.5,0x9e9faa)
    halo.panel(frame,0,y,1.7,72,24,0xaeceff)
    halo.quad(frame(-31,y+1.28,15),frame(31,y+1.28,15),frame(31,y+1.28,-15),frame(-31,y+1.28,-15),0x9bc9ff)
  }
  ground.quad([-37,.26,66.5],[37,.26,66.5],[37,.26,-66.5],[-37,.26,-66.5])
  for (const [name,batch] of Object.entries({shell,seats,ribbon,lights,glass,ground,screen,halo})) batch.addTo(group,name)
  return group
}
