import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BufferGeometry, DynamicDrawUsage, Float32BufferAttribute, InstancedBufferAttribute, Mesh } from 'three'
import { packSurfaces } from '../src/surfaces.ts'

test('packing static surface data preserves precision and leaves positions and tiled textures alone',()=>{
  const geo=new BufferGeometry()
  function attribute(name:string,values:number[]){
    const attr=new Float32BufferAttribute(Array(96).fill(values).flat(),values.length)
    geo.setAttribute(name,attr)
    return attr
  }
  const pos=attribute('position',[1358.25,27.43,2140.12])
  const color=attribute('color',[.002,.018,.734])
  const normal=attribute('normal',[-.6,.8,0])
  const tiled=attribute('uv',[-.12,12.08])
  const hdr=attribute('glow',[3.82,0,.07])
  const dynamic=attribute('glazing',[.23,.84,.02]).setUsage(DynamicDrawUsage)
  packSurfaces([new Mesh(geo)])
  assert.equal(geo.attributes.position,pos)
  assert.equal(geo.attributes.uv,tiled)
  assert.equal(geo.attributes.glow,hdr)
  assert.equal(geo.attributes.glazing,dynamic)
  assert.ok(geo.attributes.color.array instanceof Uint16Array)
  assert.ok(geo.attributes.normal.array instanceof Int8Array)
  assert.ok(Math.abs(color.getX(1)-geo.attributes.color.getX(1))<1/65535)
  assert.ok(Math.abs(normal.getX(1)-geo.attributes.normal.getX(1))<1/254)
  const instance=new InstancedBufferAttribute(new Float32Array(384),4)
  geo.setAttribute('color',instance)
  packSurfaces([new Mesh(geo)])
  assert.equal(geo.attributes.color,instance)
})
