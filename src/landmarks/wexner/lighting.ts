import {
  AdditiveBlending, BufferGeometry, DataTexture, Float32BufferAttribute, LinearFilter, Mesh,
  MeshBasicMaterial, MeshLambertMaterial,
} from 'three'
import { spine } from './structure'

// Contact with the ground makes the depth of the frame legible at street level.
// The two surfaces stay in its local coordinates and share the daylight settings
// used by the building lights. Neither needs individual shadow maps or point lights.
export function concourseLighting() {
  const dark: number[] = [], glow: number[] = []
  const indices:number[] = [], coords:number[] = []
  function shade(x:number,z:number,x2:number,z2:number,w:number) {
    const len=Math.hypot(x-x2,z-z2)
    const a=w*(z-z2)/(2*len), b=w*(x2-x)/(2*len)
    const corners=[x+a,z+b,x-a,z-b,x2-a,z2-b,x2+a,z2+b]
    for(const i of [0,2,1,0,3,2]) dark.push(corners[2*i],.076,corners[2*i+1])
  }
  function pool(x:number,z:number,w:number,d:number) {
    const i=glow.length/3
    for(const [a,b] of [[0,1],[1,1],[1,0],[0,0]]) {
      glow.push(x+(a-.5)*w,.086,z+(b-.5)*d)
      coords.push(a,b)
    }
    indices.push(i,i+1,i+2,i,i+2,i+3)
  }

  const bay = 157.34/42
  for (let i=0;i<42;i++) {
    const z=-i*bay
    const length=i<3?4.8:3.61
    const left=i<3?-10.05:-2.43
    shade(left+2.19,z-3.75,3.61,z-3.75,.146)
    shade(left+4.21,z-6.99,5.64,z-6.99,.148)
    shade(-2.43,z,-2.43+length,z-length*1.61,.168)
    if(i<3) shade(-6.28,z,-1.48,z-7.73,.168)
    if(i%2===0) pool(-.52,z,7.96,9.4)
  }
  shade(-.24,-3.75,-.24,-159.4,.19)
  shade(1.78,-6.99,1.78,-160.58,.19)
  shade(-4.07,-3.75,-4.07,-10.29,.18)
  for(let i=0;i<4;i++) pool(-5.89+i*1.74,-9.91,5.26,8.61)
  pool(-3.2,-1.51,8.31,9.1)
  pool(2.07,-16.74,9.89,6.48)
  pool(2.07,-28.16,8.78,7.41)
  for(let i=0;i<8;i++) pool(-11-i*2.91,-28.1,4.86,5.79)
  pool(-22.81,-9.38,9.93,6.32)
  pool(-29.8,-8.04,6.51,5.31)
  for(const z of [3.45,9.69,15.93,22.17]) pool(-9.95,z,4.47,3.85)

  const shadowGeo = new BufferGeometry()
  shadowGeo.setAttribute('position',new Float32BufferAttribute(dark,3))
  const exposureGeo = new BufferGeometry()
  exposureGeo.setAttribute('position',new Float32BufferAttribute(glow,3))
  exposureGeo.setAttribute('uv',new Float32BufferAttribute(coords,2))
  exposureGeo.setIndex(indices)
  exposureGeo.computeVertexNormals()
  const size=64
  const data=new Uint8Array(size*size*4)
  for(let i=0;i<size*size;i++) {
    const u=((i%size+.5)/size-.5)*2, v=((Math.floor(i/size)+.5)/size-.5)*2
    const k=Math.max(0,1-u*u-v*v)
    data[i*4]=data[i*4+1]=data[i*4+2]=Math.round(255*k*k)
    data[i*4+3]=255
  }
  const map=new DataTexture(data,size,size)
  map.minFilter=map.magFilter=LinearFilter
  map.needsUpdate=true
  const overlay = {
    transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-1.4, polygonOffsetUnits:-4,
  }
  const shadow=new Mesh(shadowGeo,new MeshBasicMaterial({...overlay,color:0x231e30,opacity:.22}))
  const light=new Mesh(exposureGeo,new MeshLambertMaterial({
    ...overlay,color:0,blending:AdditiveBlending,emissive:0xffb672,emissiveMap:map,emissiveIntensity:.115,
  }))
  light.material.userData.night=true
  for(const mesh of [shadow,light]) {
    mesh.position.set(spine[0],0,spine[1])
    mesh.rotation.y=spine[2]
  }
  return [shadow,light]
}
