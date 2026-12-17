import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  Box3, BoxGeometry, Group, Mesh, PerspectiveCamera, Scene, Sphere, Texture, Vector3,
  type InstancedBufferGeometry, type InstancedMesh, type WebGLRenderer,
} from 'three'
import type { Building } from '../src/data.ts'
import { detailTiles } from '../src/detailTiles.ts'
import { createRooftops } from '../src/rooftops.ts'
import { createSky } from '../src/sky.ts'
import { sunlight } from '../src/sunlight.ts'

test('detail tiles use full footprints, stable order, and separate load and eviction distances',()=>{
  const wide=new Box3(new Vector3(-1300,0,-10),new Vector3(-30,20,30))
  const near=new Sphere(new Vector3(0,10,0),8)
  let builds=0, drops=0
  const cache=detailTiles([{bounds:wide},{bounds:near}],100,tile=>{
    builds++
    return tile.bounds
  },()=>{drops++})
  assert.equal(builds,0)
  const eye=new Vector3(0,10,0)
  assert.deepEqual(cache.update(eye),[wide,near])
  assert.equal(builds,2)
  // Both left the preload margin. Neither should be rebuilt on return.
  cache.update(eye.set(230,10,0))
  cache.update(eye.set(0,10,0))
  assert.equal(builds,2)
  assert.equal(drops,0)
  assert.deepEqual(cache.update(eye.set(0,700,0)),[])
  assert.equal(drops,2)
  assert.deepEqual(cache.update(eye.set(-1200,10,0)),[wide])
  assert.equal(builds,3)
})

test('preloading replaces a pending destination without losing the current view',t=>{
  let time=0
  t.mock.method(performance,'now',()=>time)
  const eye=new Vector3(0,20,0)
  const tiles=[0,2200,-2200].map(x=>({bounds:new Sphere(new Vector3(x,20,0),4)}))
  const cache=detailTiles(tiles,355,tile=>tile)
  assert.deepEqual(cache.update(eye),[tiles[0]])
  cache.preload(2200,0)
  assert.deepEqual(cache.update(eye),[tiles[0],tiles[1]])
  cache.preload(-2200,0)
  assert.deepEqual(cache.update(eye),[tiles[0],tiles[2]])
  time+=3500
  assert.deepEqual(cache.update(eye),[tiles[0]])
})

test('a cold jump builds every visible tile before spending another frame on the margin',t=>{
  let time=0
  t.mock.method(performance,'now',()=>time)
  const tiles=[0,50,100,120,140].map(x=>({bounds:new Sphere(new Vector3(x,0,0),1)}))
  const cache=detailTiles(tiles,100,tile=>{
    time+=5
    return tile
  })
  const eye=new Vector3()
  assert.deepEqual(cache.update(eye),tiles.slice(0,3))
  // A small move brings the next tile in range without another index lookup.
  assert.deepEqual(cache.update(eye.set(20,0,0)),tiles.slice(0,4))
  assert.deepEqual(cache.update(eye),tiles)
})

test('roof placements survive a round trip while distant pitched meshes are freed',()=>{
  const building=(id:string,x:number):Building=>({
    id,h:20,base:2,l:4,s:3,name:'',gable:false,
    p:[x,0,x+60,0,x+60,40,x,40],holes:[],i:[0,1,2,0,2,3]
  })
  const sky=createSky(new Scene())
  const roofs=createRooftops([building('a1',0),building('a308409362',70),building('a3',2000)],new Set(),sky.uniforms)
  const camera=new PerspectiveCamera(70,1.5,.1,5000)
  function view(x:number){
    camera.position.set(x,70,105)
    camera.lookAt(x,0,0)
    camera.updateMatrixWorld()
    roofs.update(camera)
    const cars=roofs.group.children[0] as InstancedMesh
    const boxes=(roofs.group.children[2] as Mesh<InstancedBufferGeometry>).geometry
    assert.ok(cars.count>0&&boxes.instanceCount>0)
    return {
      cars:cars.instanceMatrix.array.slice(0,16*cars.count),
      boxes:boxes.attributes.center.array.slice(0,10*boxes.instanceCount),
    }
  }
  assert.equal(roofs.group.children.length,4)
  const before=view(5)
  const original=roofs.group.children[4] as Mesh
  let disposals=0
  original.geometry.addEventListener('dispose',()=>{disposals++})
  original.material.addEventListener('dispose',()=>{disposals++})
  view(2025)
  assert.equal(original.parent,null)
  assert.equal(disposals,2)
  assert.deepEqual(view(5),before)
  assert.notEqual(roofs.group.children[4],original)
  assert.deepEqual((roofs.group.children[4] as Mesh).geometry.attributes.position.array,original.geometry.attributes.position.array)
})

test('new and evicted shops invalidate the cached sunlight even at a fixed camera position',()=>{
  const sky=createSky(new Scene())
  sky.update('Day',1)
  const shops=new Group(), shop=new Mesh(new BoxGeometry())
  const light=sunlight([],new Mesh(),new Texture(),sky.uniforms,false,shops)
  const camera=new PerspectiveCamera()
  const frames:boolean[]=[]
  const renderer={
    setRenderTarget(){},
    render(scene:Scene){frames.push(scene.children.some(obj=>(obj as Mesh).geometry===shop.geometry))}
  } as unknown as WebGLRenderer
  light.update(renderer,camera)
  const distant=new Mesh(new BoxGeometry())
  distant.position.x=3000
  shops.add(distant)
  light.update(renderer,camera)
  assert.deepEqual(frames,[false])
  shops.add(shop)
  light.update(renderer,camera)
  light.update(renderer,camera)
  shops.remove(shop)
  light.update(renderer,camera)
  assert.deepEqual(frames,[false,true,false])
})
