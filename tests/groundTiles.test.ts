import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { border, cols, fadeHeight, fadeSteps, fadeWidth, fillFadeGrid, rows, selectTiles, size } from '../src/groundTiles.ts'

function distance(key:number,x:number,z:number) {
  const dx=(key%cols-cols/2)*size-x
  const dz=(Math.floor(key/cols)-rows/2)*size-z
  return Math.hypot(Math.max(0,dx,-dx-size),Math.max(0,dz,-dz-size))
}

test('both ends of a jump stay sharp even across four-way corners',()=>{
  const destination={x:1536,z:2048}
  const preload=selectTiles(undefined,destination,8,[])
  assert.equal(preload.length,4)
  for(const capacity of [8,12]) {
    let current:number[]=[]
    for(let x=-size;x<=size;x+=32)for(let z=-size;z<=size;z+=32) {
      const view={x,z,dx:Math.sin(x),dz:Math.cos(z)}
      const keys=selectTiles(view,destination,capacity,current)
      assert.ok(keys.length<=capacity)
      assert.equal(new Set(keys).size,keys.length)
      assert.deepEqual(keys.slice(0,4),preload)
      for(let key=0;key<cols*rows;key++) {
        if(distance(key,x,z)<=(capacity===8?235:350))assert.ok(keys.includes(key))
      }
      current=keys
    }
  }
})

test('prefetch uses north-first image rows and clamps at all four world edges',()=>{
  for(const [x,z,key] of [[-3072,-4096,0],[3072,-4096,11],[-3072,4096,180],[3072,4096,191]]) {
    assert.deepEqual(selectTiles(undefined,{x,z},8,[]),[key])
  }
  assert.deepEqual(selectTiles(undefined,{x:-834,z:-2162},12,[]),[40,52])
  assert.deepEqual(selectTiles(undefined,{x:0,z:0},12,[]),[89,90,101,102])
})

test('a small turn does not discard selected pages and a large one favours the road ahead',()=>{
  const view={x:0,z:0,dx:0,dz:-1}
  const keys=selectTiles(view,undefined,12,[])
  const small=selectTiles({...view,dx:.01},undefined,12,keys)
  assert.deepEqual(new Set(small),new Set(keys))
  const opposite=selectTiles({...view,dz:1},undefined,12,keys)
  assert.ok(opposite.some(key=>!keys.includes(key)))
  assert.ok(opposite.reduce((a,b)=>a+b)>keys.reduce((a,b)=>a+b))
})

test('common sides fade to the less complete page, with a shared weight for all four corners',()=>{
  const fades=new Uint8Array(cols*rows).fill(255)
  const grid=new Uint8Array(fadeHeight*fadeWidth)
  const at=(x:number,z:number)=>grid[z*fadeWidth+x]
  const k=fadeSteps
  fades[0]=218
  fades[1]=126
  fades[cols]=170
  fades[cols+1]=0
  fillFadeGrid(fades,grid)
  assert.equal(at(0,0),218)
  assert.equal(at(k-1,k-1),218)
  assert.equal(at(k,k-1),126)
  assert.equal(at(k-1,k),170)
  assert.equal(at(k,k),0)
  assert.equal(at(fadeWidth-1,fadeHeight-1),255)
  fades.fill(255)
  fillFadeGrid(fades,grid)
  assert.ok(grid.every(weight=>weight===255))
})

test('every paired page is a lossless WebP with room for both bordered mip chains',()=>{
  const w=size+border*2
  for(let key=0;key<cols*rows;key++){
    const packet=readFileSync(new URL(`../public/maps/${key}.webp`,import.meta.url))
    assert.equal(packet.toString('ascii',8,16),'WEBPVP8L')
    assert.equal(packet[20],0x2f)
    const dimensions=packet.readUInt32LE(21)
    assert.equal((dimensions&0x3fff)+1,w+w/2)
    assert.equal(((dimensions>>>14)&0x3fff)+1,w+w/4)
  }
})
