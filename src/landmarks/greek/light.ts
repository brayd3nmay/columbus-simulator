import * as T from 'three'
import { Batch, bay, type Bay } from '../stadium/geometry'
import { lights, trees } from './avenues'
import { chapters } from './chapters'

export function falloff() {
  const n=64, data=new Uint8Array(n*n*4)
  for(let i=0;i<n*n;i++) {
    const x=((i%n)+.5)/n*2-1,y=(Math.floor(i/n)+.5)/n*2-1
    const v=255*Math.max(0,1-x*x-y*y)**2.2
    data.set([v,v,v,v],i*4)
  }
  const texture=new T.DataTexture(data,n,n)
  texture.magFilter=texture.minFilter=T.LinearFilter
  texture.needsUpdate=true
  return texture
}

function pool(b:Batch,f:Bay,x:number,z:number,w:number,d:number,color:number) {
  b.quad(f(x-w/2,.05,z-d/2),f(x-w/2,.05,z+d/2),f(x+w/2,.05,z+d/2),
    f(x+w/2,.05,z-d/2),color)
}

export function lighting(group:T.Group) {
  const map=falloff()
  const soft=new Batch(new T.MeshBasicMaterial({
    map,vertexColors:true,transparent:true,opacity:.53,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2
  }))
  const warm=new T.MeshLambertMaterial({color:0x000000,emissive:0xff9955,emissiveMap:map,
    emissiveIntensity:.155,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2
  })
  warm.userData.night=true
  const pools=new Batch(warm)
  const origin=bay(0,0,0)
  for(const [x,z,h] of trees) {
    pool(soft,origin,x,z,h*.94,h*.99,0x070b06)
    pool(soft,origin,x,z,2,1.83,0x070b06)
  }
  for(const [x,z] of lights) {
    pool(soft,origin,x,z,1.68,1.67,0x070806)
    pool(pools,origin,x,z,12.5,12.5,0xffffff)
  }
  // Local coordinates of doors on asymmetric fronts and side porches.
  const entries:Record<string,[number,number]>={
    'ΑΓΔ':[3.54,4.1],'ΧΩ':[-1.73,5.7],'ΚΑΘ':[4.42,1.94],'ΠΒΦ':[5.3,1.54],
    'ΑΓΣ':[3.86,4.9],'ΠΚΑ':[-8.74,-2.44],'ΑΧΩ':[1.79,1.77],'ΑΦ':[1.38,3.23],
    'ΒΘΠ':[-.22,1.05],'ΔΤΔ':[-1.04,1.28]
  }
  for(const h of chapters){
    const [,,x,z]=h.walk
    const f=bay(x,z,h.heading*Math.PI/180)
    pool(soft,f,0,.58,Math.max(h.frontage*1.36,13),9.3,0x150e0c)
    const [u,v]=entries[h.letters]??[0,2.67]
    pool(pools,f,u,v,9,7.5,0xffffff)
  }
  soft.addTo(group,'Canopy shadows')
  pools.addTo(group,'Sidewalk lighting')
}
