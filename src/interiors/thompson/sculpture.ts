import { BufferGeometry, Float32BufferAttribute } from 'three'
import { Model, PI, finish as f } from './model'

// A lofted, draped figure and layered pinions recall the cast of the Winged
// Victory of Samothrace on its oak pedestal at the end of Room 200.
function loft(rings: number[][], fold: number, twist: number) {
  const geometry = new BufferGeometry()
  const points: number[] = [], index: number[] = [], uv: number[] = []
  const n = 36
  rings.forEach(([x,y,z,width,depth],i) => {
    for (let j=0; j<n; j++) {
      const theta = j*PI*2/n, rib = theta + twist*i/rings.length
      const r = 1 + fold * (Math.sin(8*rib)*.8+Math.cos(11*rib)*.42)
      points.push(x + Math.cos(theta)*width*r,y,z + Math.sin(theta)*depth*r)
      uv.push(j/n, i/(rings.length-1))
      if (i === 0) continue
      const a = (i-1)*n+j, b = (i-1)*n+(j+1)%n
      index.push(a,a+n,b, b,a+n,b+n)
    }
  })
  geometry.setIndex(index)
  geometry.setAttribute('position',new Float32BufferAttribute(points,3))
  geometry.setAttribute('uv',new Float32BufferAttribute(uv,2))
  geometry.computeVertexNormals()
  return geometry
}

export function victory(m: Model) {
  const limestone = 0xe3d8bf
  const wing = loft([[.1,0,0,0,0],[.19,.49,.07,.22,.14],[.42,.7,.1,.24,.1],[.54,.74,.13,0,0]],.05,.1)
  const vane = loft([[0,0,0,0,0],[0,.24,0,.076,.047],[0,.77,.03,.072,.041],[0,1,.066,0,0]],.04,.24)
  const robe = loft([
    [0,0,0,0,0], [0,.02,.04,.47,.43], [.04,.14,.09,.46,.37],
    [.07,.42,.043,.365,.32],[.11,.65,.01,.38,.29],[.1,.81,0,.34,.28],
    [.04,1.06,-.052,.29,.265],[.01,1.16,-.05,.27,.235],
    [-.01,1.24,-.08,.304,.266],[-.045,1.32,-.093,.248,.205],
    [-.064,1.41,-.102,.23,.18],[-.066,1.56,-.154,.28,.22],
    [-.063,1.69,-.165,.327,.225],[-.07,1.79,-.163,.32,.175],
    [-.08,1.84,-.175,.19,.128],[-.08,1.92,-.18,.107,.091],[-.08,1.93,-.17,0,0],
  ],.12,.66)
  m.place(0,0,14.52,0, () => {
    m.solid(0,0,1.48,1.46)
    m.shadow(0,0,1.75,1.75,.53,.49)
    m.cuboid(0x87603d,0,.94,0,1.2,1.88,1.19,f.oak)
    for (const y of [.12,.31,1.68,1.87]){
      m.cuboid(0xad8058,0,y,0,1.35,.13,1.35,f.oak)
      m.cuboid(0x69482f,0,y-.073,0,1.39,.046,1.39)
    }
    for (let k=0; k<4; k++) m.place(0,0,0,k*PI/2, () => {
      for(const s of [-1,1]) m.cuboid(0xb08056,s*.469,1,.613,.08,1.33,.072,f.oak)
      m.cuboid(0xb28c5c,0,1.39,.616,.42,.19,.037,f.brass)
    })
    m.cuboid(limestone,0,1.987,0,1.13,.17,1.054)
    m.draw(robe,limestone,0,2.057,0,1.17,1.26,1.17)
    for (const s of [-1,1]) {
      m.draw(wing,limestone,.11*s,3.93,-.09,s*1.18,1.18,1.14)
      for (let j=0; j<14; j++){
        const d = j/13
        m.draw(vane, j%2 ? 0xe2d7bf : 0xdad1bd,
          s*(.39+d*.403),4.108+.626*d,-.052+.18*d, 1,.856+.023*Math.sin(d*PI),1,
          f.paint,-s*.22,0,-s*(1.96-d*.51))
      }
    }
  })
}
