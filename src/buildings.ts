import * as T from 'three'
import { chapters } from './landmarks/greek/chapters'
import customBuildings from './landmarks/footprints.json'
import { districtIds } from './landmarks/districts'
import type { Building } from './data'
import type { Lighting } from './sky'
import { buildingTile, stride } from './architecture'
import { cityMaterial } from './facades'

// Dedicated models retain their OSM footprints for navigation and collision.
export const modeled = new Set([...customBuildings,...districtIds,...chapters.map(c=>c.id)])

export function buildings(data: Building[], uniforms: Lighting) {
  const group=new T.Group(), tiles=new Map<number,Building[]>()
  const material=cityMaterial(uniforms)
  for (const b of data) {
    if(modeled.has(b.id)) continue
    const key=Math.floor(b.p[0]/640)*32+Math.floor(b.p[1]/640)
    if(!tiles.has(key))tiles.set(key,[])
    tiles.get(key)!.push(b)
  }
  for (const tile of tiles.values()) {
    const {vertices,indices}=buildingTile(tile)
    const geo=new T.BufferGeometry()
    const buffer=new T.InterleavedBuffer(vertices,stride)
    geo.setAttribute('position',new T.InterleavedBufferAttribute(buffer,3,0))
    geo.setAttribute('uv',new T.InterleavedBufferAttribute(buffer,2,3))
    geo.setAttribute('facade',new T.InterleavedBufferAttribute(buffer,4,5))
    geo.setAttribute('shell',new T.InterleavedBufferAttribute(buffer,3,9))
    geo.setIndex(indices)
    geo.computeBoundingSphere()
    const mesh=new T.Mesh(geo,material)
    mesh.layers.enable(1)
    group.add(mesh)
  }
  return group
}
