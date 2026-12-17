import { test } from 'node:test'
import assert from 'node:assert/strict'
import { decodeBitmap } from '../src/bitmap.ts'

test('tile and facade decodes can finish out of order and survive a worker failure',async()=>{
  const jobs: {id:number,blob:Blob,options:ImageBitmapOptions}[] = []
  let port!: Worker
  let stopped = false
  class Decoder {
    constructor(){ port = this as unknown as Worker }
    postMessage(message:typeof jobs[number]){ jobs.push(message) }
    terminate(){ stopped = true }
  }
  const fallback:Blob[] = []
  Object.assign(globalThis,{Worker:Decoder,createImageBitmap:async(blob:Blob)=>{
    fallback.push(blob)
    return {width:11}
  }})
  const terrain = new Blob(['terrain'])
  const facade = new Blob(['facade'])
  const ground = decodeBitmap(terrain,{colorSpaceConversion:'none'})
  const sign = decodeBitmap(facade,{imageOrientation:'flipY'})
  assert.equal(jobs.length,2)
  assert.equal(jobs[1].options.imageOrientation,'flipY')
  function receive(index:number,bitmap:object){
    port.onmessage!.call(port,{data:{id:jobs[index].id,bitmap}} as MessageEvent)
  }
  receive(1,{width:512})
  receive(0,{width:816})
  assert.equal((await ground).width,816)
  assert.equal((await sign).width,512)
  assert.equal(fallback.length,0)

  const a = decodeBitmap(terrain,{})
  const b = decodeBitmap(facade,{})
  port.onmessageerror!.call(port,{} as MessageEvent)
  assert.equal((await a).width,11)
  assert.equal((await b).width,11)
  assert.deepEqual(fallback,[terrain,facade])
  assert.ok(stopped)
  let closed = false
  receive(2,{close(){closed=true}})
  assert.ok(closed)
  await decodeBitmap(facade,{})
  assert.equal(jobs.length,4)
})
