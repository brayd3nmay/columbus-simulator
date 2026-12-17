import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  BufferGeometry, Float32BufferAttribute, Group, InterleavedBuffer,
  InterleavedBufferAttribute, Mesh, MeshBasicMaterial,
} from 'three'
import { barriers } from '../src/barriers.ts'
import type { City } from '../src/data.ts'

const empty:City={buildings:[],roads:[],paths:[],water:[],trees:[],lamps:[],signals:[]}

function triangle(vertices:number[]){
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(vertices,3))
  return new Mesh(g,new MeshBasicMaterial())
}

test('long, transformed walls cover grid corners, rounded endpoints and both directions',()=>{
  // A vertical quad, split into two indexed triangles. sample along its
  // actual centreline to test the index independently of its cell size.
  for(const [dx,dz] of [[308,0],[0,-308],[308,-245],[-308,245],[-140,-140],[308,.25]]){
    const mesh=triangle([0,0,0,dx,0,dz,dx,3,dz,0,3,0])
    mesh.geometry.setIndex([0,1,2,0,2,3])
    const parent=new Group()
    parent.position.set(-35,0,14)
    parent.add(mesh)
    const blocked=barriers([parent],empty)
    const length=Math.hypot(dx,dz),u=dx/length,v=dz/length
    for(let i=0;i<=1250;i++){
      const x=-35+dx*i/1250,z=14+dz*i/1250
      assert.ok(blocked(x,z))
      for(const d of [-.480001,-.479999,.479999,.480001]){
        assert.equal(blocked(x-v*d,z+u*d),Math.abs(d)<.48)
      }
    }
    for(const d of [.479999,.480001]){
      assert.equal(blocked(-35-u*d,14-v*d),d<.48)
      assert.equal(blocked(-35+dx+u*d,14+dz+v*d),d<.48)
    }
  }
})

test('only nested wall cuts may be merged, including for interleaved meshes',()=>{
  const g=new BufferGeometry()
  const p=new InterleavedBuffer(new Float32Array([0,0,0,7, 40,2,0,8, 0,0,4,9]),4)
  g.setAttribute('position',new InterleavedBufferAttribute(p,3,0))
  const blocked=barriers([new Mesh(g)],empty)
  for(const y of [.39,1.04,1.69]){
    // At each height this inclined triangle cuts a separate vertical
    // line in plan. None of the three slices touches either of the others.
    assert.ok(blocked(20*y,.2))
    assert.ok(!blocked(20*y+.5,.2))
  }
  assert.ok(!blocked(16,.2))
})

test('point obstacles crossing page boundaries retain their own radii',()=>{
  const trees:number[]=[]
  for(let i=0;i<16500;i++)trees.push(i%150*2-150,Math.floor(i/150)*2-120,i%10)
  const blocked=barriers([],{...empty,trees,lamps:[-7,14,4]})
  for(const i of [0,3585,16383,16384,16499]){
    const [x,z,h]=trees.slice(i*3,i*3+3)
    const r=.32+h*.027
    assert.ok(blocked(x+r-.000001,z))
    assert.ok(!blocked(x+r+.000001,z))
  }
  assert.ok(blocked(-7.41,14))
  assert.ok(!blocked(-7.43,14))
})

test('camera clearance straddles negative and positive tile seams without filling empty space',()=>{
  const low=triangle([-33,5,31,-31,5,31,-33,5,33])
  const high=triangle([-31,9,33,-31,9,32,-30,9,33])
  const hidden=triangle([-33,24,32,-32,24,32,-33,24,33])
  hidden.visible=false
  const blocked=barriers([low,high,hidden],empty)
  assert.equal(blocked.ceiling(-32.75,31.5,.1),5)
  assert.equal(blocked.ceiling(-32.75,31.5,2),9)
  assert.equal(blocked.ceiling(10,10,3),0)
  assert.equal(blocked(-32.75,31.5),false)
})
