import { BufferGeometry, Float32BufferAttribute } from 'three'
import { Model, PI, quad, tube, finish as f } from './model'
import { readingDesk } from './furniture'

export const westEdge = (z: number) => -67.5 + 3.25*(z/20)**2

function curvedFacade(m: Model) {
  const vertices: number[] = [], indices: number[] = [], uv: number[] = []
  for(let k=0; k<=20; k++){
    const z = k*2-20, x = westEdge(z)
    vertices.push(x,0,z,-55.25,0,z)
    uv.push(0,k/20,1,k/20)
    m.cuboid(0x454c4d,x,3.67,z,.143,7.34,.123,f.brass)
    if(!k) continue
    const a = k*2, left = westEdge(z-2)
    indices.push(a-2,a,a-1,a-1,a,a+1)
    const yaw = Math.atan2(x-left,2), width = Math.hypot(2,x-left)
    m.place((x+left)/2,0,z-1,yaw, () => {
      m.draw(quad,0xb1d0e9,0,3.65,0,width,7.3,1,f.glass,PI/2)
      for(let j=0; j<8; j++) m.cuboid(0x485357,0,j*.914+.066,0,.095,.063,width,f.brass)
      m.cuboid(0x3d4149,0,.17,0,.303,.34,width)
    })
  }
  const floor = new BufferGeometry()
  floor.setIndex(indices)
  floor.setAttribute('position',new Float32BufferAttribute(vertices,3))
  floor.setAttribute('uv',new Float32BufferAttribute(uv,2))
  floor.computeVertexNormals()
  m.draw(floor,0xc0b19f,0,0,0,1,1,1,f.tile)
  m.draw(floor,0x625c54,0,7.3,0,1,1,1)
  for (const s of [-1,1]) {
    m.cuboid(0x9b623f,-55.35,3.65,s*11.49,.194,7.3,17.13,f.oak)
    m.cuboid(0x916343,-55.35,5.213,s*1.5,.191,4.24,3.04,f.oak)
    m.draw(quad,0xb9dcf6,-59.785,3.65,s*19.96,8.99,7.32,1,f.glass)
    for(let j=0; j<8; j++) m.cuboid(0x485357,-59.785,j*.914+.066,s*19.96,9,.062,.086,f.brass)
    for(let j=0; j<=5; j++) m.cuboid(0x485357,-55.25-j*1.8,3.65,s*19.96,.108,7.31,.129)
  }
}

export function buckeye(m: Model) {
  curvedFacade(m)
  for(const s of [-1,1]){
    for(const d of [3.5,10.5,17.5]) {
      const z = s*d, x = westEdge(z) + 1.43
      m.draw(tube,0xbdb4a8,x,3.65,z,.515,7.3,.515)
      m.shadow(x,z,.74,.74,.5,.55)
      m.solid(x,z,.515,.515)
      m.place(x+.913,0,z,0, () => {
        m.solid(0,0,.885,1.823)
        m.shadow(0,0,1,1.95,.54,.38)
        m.cuboid(0x932d19,0,.294,0,.864,.443,1.842)
        m.cuboid(0xba4825,-.392,.559,0,.197,.922,1.842)
        for (const t of [-1,1]) {
          m.cuboid(0xa33f20,0,.484,.857*t,.864,.511,.128)
          m.cuboid(0xd14f2a,.04,.502,.389*t,.75,.127,.747)
        }
      })
    }
    for(let k=0;k<4;k++) m.place(-59.745,0,s*(2.99+k*4.417),0, () => {
      readingDesk(m,0,0,k,true)
    })
  }
  for(let i=0; i<22; i++) for(const k of [0,1,2]){
    const z = 1.78*i-18.69
    const x = -57.02-3.023*k-Math.cos(i*2.73+k)*.57
    const y = 4.03+.915*Math.sin(1.3*i+k*4.62)
    m.draw(tube,0x403733,x,(7.3+y)/2,z,.023,7.3-y,.023)
    m.draw(tube,0x6c6057,x,y+.226,z,.174,.493,.174,f.brass)
    m.draw(tube,0xfff6d5,x,y-.148,z,.176,.299,.176,f.luminous)
    m.draw(quad,0xffddac,x,y-.148,z,1.88,1.88,1,f.halo)
  }
}
