import { Masonry, type Paint } from '../oval/masonry'

export type Point = [number,number,number]

// A tapered round rod along an arbitrary axis, for small metalwork and branches.
export function rod(m: Masonry, p: Paint, a: Point, b: Point, r: number, end = r, n = 6) {
  const x=b[0]-a[0], y=b[1]-a[1], z=b[2]-a[2]
  const h=Math.hypot(x,z), d=Math.hypot(x,y,z)
  if (!d) return
  const u=h ? z/h : 1, v=h ? -x/h : 0
  const vx=y*v/d, vy=(z*u-x*v)/d, vz=-y*u/d
  function point(i: number,t: Point,size: number): Point {
    const l=Math.cos(i*Math.PI*2/n)*size, k=Math.sin(i*Math.PI*2/n)*size
    return [t[0]+l*u+vx*k,t[1]+vy*k,t[2]+l*v+vz*k]
  }
  for (let j=0;j<n;j++) m.face(p,point(j,a,r),point(j+1,a,r),point(j+1,b,end),point(j,b,end),.84)
}

// Each ring gives a center followed by the two radii. The fold depth can change
// along the height of a casting, from the gathered shoulder to the lower hem.
export function loft(m: Masonry, p: Paint, rings: number[][], n = 12, folds = 0) {
  let lower: Point[] = []
  for (const [x,y,z,rx,rz,pleat=0] of rings) {
    const upper: Point[] = []
    for (let i=0;i<n;i++) {
      const t = i*Math.PI*2/n
      const wave = 1+pleat*(Math.cos(t*folds-y*.12)+.36*Math.sin(t*5+y*.2))
      upper.push([x+Math.sin(t)*rx*wave,y,z+Math.cos(t)*rz*wave])
    }
    for (let i=0;i<lower.length;i++) {
      const j=(i+1)%n
      m.face(p,lower[i],lower[j],upper[j],upper[i],.92)
    }
    lower=upper
  }
}

export function oval(m: Masonry, p: Paint, x: number, y: number, z: number, rx: number, ry: number, rz: number) {
  loft(m,p,[-1,-.67,0,.67,1].map(t=>{
    const k=Math.sqrt(1-t*t)
    return [x,y+t*ry,z,rx*k,rz*k]
  }),8)
}
