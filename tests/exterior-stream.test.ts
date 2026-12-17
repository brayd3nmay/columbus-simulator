import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BoxGeometry, CanvasTexture, Group, Mesh, MeshBasicMaterial, Vector3 } from 'three'
import { ExteriorStream } from '../src/exterior-stream.ts'
import { AtlasArchive } from '../src/atlas-archive.ts'

class Canvas {
  width = 1024
  height = 512
  getContext() { return {drawImage(){}} }
  toBlob(callback:(blob:Blob)=>void) { callback(new Blob()) }
}

class Bitmap {
  width = 1024
  height = 512
  closed = false
  close() { this.closed = true }
}

// These mocks are local to the single Node test file, with no DOM or GPU.
Object.assign(globalThis, {
  HTMLCanvasElement: Canvas,
  document: { createElement: () => new Canvas() },
  requestIdleCallback: (fn:()=>void) => queueMicrotask(fn),
})
const flush = () => new Promise(resolve => setImmediate(resolve))
const at = (x:number) => new Vector3(x, 2, 0)

function block(x:number, texture:CanvasTexture) {
  const mesh = new Mesh(new BoxGeometry(2, 10, 2), new MeshBasicMaterial({map:texture}))
  mesh.position.x = x
  return mesh
}

test('shared sheets follow all users, retain original resolution and unload beyond the buffer',async()=>{
  const sheet = new Canvas()
  const map = new CanvasTexture(sheet as unknown as HTMLCanvasElement)
  const copy = map.clone()
  const small = new Canvas()
  small.height = 32
  const label = new CanvasTexture(small as unknown as HTMLCanvasElement)
  const stream = new ExteriorStream(true)
  let disposed = 0
  map.addEventListener('dispose', () => ++disposed)
  stream.preload(0,0)
  await stream.register(new Group().add(block(0,map),block(1000,copy),block(4000,label)))
  stream.seal()
  await flush()
  assert.equal(map.image,sheet)
  assert.equal(map.image.width,1024)
  stream.update(at(1000),4)
  stream.update(at(1260),1)
  assert.equal(copy.image,sheet)
  stream.update(at(1400),1)
  assert.equal(sheet.width,1)
  assert.equal(copy.image.width,256)
  assert.equal(label.image,small)
  const prior = disposed
  const restored = new Bitmap()
  Object.assign(globalThis,{createImageBitmap:async()=>restored})
  stream.preload(0,0)
  stream.update(at(1400),.02)
  await flush()
  assert.equal(copy.image,restored)
  assert.equal(map.image.width,1024)
  assert.ok(disposed>prior)
  stream.update(at(1400),4)
  assert.ok(restored.closed)
  assert.equal(copy.image.width,256)
})

test('a second jump closes a late decode without replacing the distant surface',async()=>{
  const map = new CanvasTexture(new Canvas() as unknown as HTMLCanvasElement)
  const stream = new ExteriorStream()
  await stream.register(block(1000,map))
  stream.seal()
  await flush()
  const distant = map.image
  const late = new Bitmap()
  let complete!: (bitmap:Bitmap)=>void
  Object.assign(globalThis,{createImageBitmap:()=>new Promise(resolve=>complete=resolve)})
  stream.update(at(1000),.01)
  stream.update(at(-500),.01)
  complete(late)
  await flush()
  assert.ok(late.closed)
  assert.equal(map.image,distant)
})

test('a map flight loads both endpoints without unpacking every block in between',async()=>{
  const stream = new ExteriorStream(true)
  const maps = [0,1000,2000].map(()=>new CanvasTexture(new Canvas() as unknown as HTMLCanvasElement))
  stream.preload(0,0)
  await stream.register(new Group().add(...maps.map((map,i)=>block(i*1000,map))))
  stream.seal()
  await flush()
  stream.update(at(0),.01)
  stream.preload(2000,0)
  Object.assign(globalThis,{createImageBitmap:async()=>new Bitmap()})
  stream.update(at(1000),1,true)
  await flush()
  assert.deepEqual(maps.map(m=>m.image.width),[1024,256,1024])
  stream.update(at(2000),1,false)
  assert.deepEqual(maps.map(m=>m.image.width),[256,256,1024])
  stream.update(at(1000),2,false)
  await flush()
  assert.deepEqual(maps.map(m=>m.image.width),[256,1024,256])
})

test('when worker transfer fails the original canvas is encoded exactly once',async()=>{
  const copy = new Bitmap()
  let stopped = false
  class Worker {
    postMessage() { throw Error('Transfer unavailable') }
    terminate(){ stopped = true }
  }
  Object.assign(globalThis,{Worker,OffscreenCanvas:Canvas,createImageBitmap:async()=>copy})
  const encoder = new AtlasArchive()
  let calls = 0
  encoder.save(new Canvas() as unknown as HTMLCanvasElement, blob=>{
    assert.ok(blob)
    calls++
  })
  encoder.seal()
  await flush()
  assert.equal(calls,1)
  assert.ok(copy.closed && stopped)
})
