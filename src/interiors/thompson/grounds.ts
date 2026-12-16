import { Model, PI, box, quad, tube, finish as f } from './model'

// Nearby trees and the west-facing hall provide parallax at the windows.
export function grounds(m: Model) {
  m.cuboid(0x95af69,-31,-8.4,0,270,1,235,f.outside)
  m.cuboid(0xd8c7ac,78,-7.865,0,140,.08,5,f.outside)
  for (const sign of [-1,1]){
    m.draw(box,0xc9b999,55,-7.867,21*sign,104,.087,3.3,f.outside,-sign*.435)
    for(let k=0; k<6; k++){
      const x = -97+39*k
      m.cuboid(0xc09e89,x,1,sign*85,31,19,22,f.outside)
      m.cuboid(0x88756d,x,11,sign*85,32,1.4,23,f.outside)
    }
  }
  for (let k=0; k<57; k++) {
    const east = k<38
    const row = k%2 ? 1 : -1
    const x = east ? 18+(k*17.13)%84 : -73-k%5*2.73
    const z = east ? row*(9+(k*19.75)%60) : (k-47)*6
    const h = 12+3.9*Math.sin(k*11)+Math.cos(k*2)
    const tint = k%4===0 ? 0xffceb2 : 0xe4f1dd
    m.draw(quad,tint,x,h/2-7.9,z,h*.97,h,1,f.leaves,PI/2+.14*Math.sin(k))
    m.draw(quad,tint,x,h/2-7.9,z,h*.81,h,1,f.leaves,.14*Math.cos(k))
  }
  m.cuboid(0xd6b398,-106,1.2,0,17,18,67,f.outside)
  for(const y of [-2,2.27,7.97,10.09]) m.cuboid(0xf7e4cc,-97.36,y,0,.54,.29,67.49,f.outside)
  for(let j=-8; j<=8; j++){
    const z = j*3.7
    for(const y of [.16,5.22]){
      m.cuboid(0xf8e6d2,-97.45,y,z,.36,3.91,2.27,f.outside)
      m.cuboid(0x6f8082,-97.19,y,z,.24,3.46,1.97,f.outside)
      m.cuboid(0xd3d1bd,-97.05,y,z,.145,3.46,.116,f.outside)
      m.cuboid(0xd3d1bd,-97.05,y,z,.131,.129,1.97,f.outside)
    }
  }
  for(const s of [-1,1]) m.draw(box,0xba745c,-106+4.2*s,11.82,0,10.35,.418,68,f.outside,0,0,-s*.397)
  m.draw(tube,0xab7466,-112,10,-16,2.54,35,2.54,f.outside)
}
