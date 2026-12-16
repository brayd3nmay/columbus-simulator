import { ShapeUtils, Vector2 } from 'three'
import { Masonry, type Paint } from '../oval/masonry'

export type Site = [number, number]
export type Point = [number, number, number]
export const white = 0xfffef4
export const zinc = 0x888f97
export const ceiling = 0xc3c3b7
export const clay: Paint = {color: 0xa14e37, finish: 'brick'}
export const red: Paint = {color: 0xbb6242, finish: 'brick'}
export const glass: Paint = {color: 0x3b5963,finish: 'dim'}
export const warm: Paint = {color: 0x527586,finish: 'lit'}
export const paving: Paint = {color: 0xd8c5b0, finish: 'pavers'}

// Origins correspond to the walk-through at the Wexner Center and the crown of
// Mershon's curved front. The two buildings follow the local street and campus grids.
export const spine: Point = [224.94,-1664.09,-.07147]
export const hall: Point = [260.77,-1697.64,.149]

export function prism(m: Masonry, outline: Site[], p: Paint, roof: Paint | null, y: number, h: number) {
  const points = outline.map(([x,z]) => new Vector2(x,z))
  if (!ShapeUtils.isClockWise(points)) points.reverse()
  const v = (i: number, height: number): Point => [points[i].x,height,points[i].y]
  for (let i=0; i<points.length; i++) {
    const j=(i+1)%points.length
    m.face(p,v(i,y),v(j,y),v(j,y+h),v(i,y+h),y === 0 ? .5 : .85,0,y)
  }
  if (roof === null) return
  for (const [a,b,c] of ShapeUtils.triangulateShape(points,[])) {
    m.face(roof,v(c,y+h),v(b,y+h),v(a,y+h))
    if (y > 0) m.face(ceiling,v(a,y),v(b,y),v(c,y))
  }
}

export function strip(m: Masonry, p: Paint, a: Site, b: Site, w: number, y: number, h: number) {
  const dx=b[0]-a[0], dz=b[1]-a[1]
  m.frame((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(-dz,dx),()=>{
    m.box(p,0,y,0,Math.hypot(dx,dz)+.018,h,w)
  })
}

export function glazing(m: Masonry,w: number,h: number,n: number,rows: number,frame = 0xb3bec0) {
  m.panel(0x1c262c,0,0,0,w,h)
  for (let col=0; col<n; col++) {
    const x=w*((col+.5)/n-.5)
    m.panel(col%5 === 1 ? warm : glass,x,.07,.021,w/n-.048,h-.14,.23)
    if (col !== 0) m.box(frame,x-w/n*.5,0,.073,.087,h,.107)
  }
  for (let i=1; i<rows; i++) {
    m.box(frame,0,h*i/rows-.047,.085,w,.094,.128)
  }
  for (const y of [0,h-.133]) m.box(frame,0,y,.081,w,.133,.135)
}

export function doors(m:Masonry,w:number) {
  m.box(zinc,0,0,.16,w+.31,2.75,.18)
  for (const s of [-1,1]) {
    m.panel(glass,s*w/4,.18,.264,w/2-.13,2.42,.4)
    m.box(white,s*.166,.8,.32,.047,.77,.077)
    m.box(white,s*w/4,1.06,.313,w/2-.061,.057,.068)
  }
  m.box(0x5b6975,0,2.83,.41,w+1.14,.076,1.33)
}
