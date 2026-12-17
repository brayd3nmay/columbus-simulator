import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  BoxGeometry, InstancedMesh, Line, Mesh, MeshBasicMaterial, Points, Scene, ShaderMaterial,
  Sprite, SpriteMaterial, Texture,
} from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { LandmarkRooms, releaseInterior } from '../src/interiors/cache.ts'

function room() {
  return {
    scene: new Scene(), spawn: {x:0,z:0,yaw:0},
    canWalk:()=>true, zone:()=>'',
  }
}

test('the library lift stays warm and only the least recently visited landmark is evicted',async()=>{
  const recent = new LandmarkRooms()
  const closed: string[] = []
  const load = (name:string) => async () => ({
    createInterior: () => ({...room(),dispose:()=>{closed.push(name)}})
  })
  const lobby = await recent.open('thompson', load('lobby'))
  const top = await recent.open('overlook', load('overlook'))
  assert.equal(await recent.open('thompson',load('other')),lobby)
  assert.deepEqual(closed,[])
  await recent.open('orton',load('museum'))
  assert.deepEqual(closed,['overlook'])
  assert.notEqual(await recent.open('overlook',load('overlook')),top)
  assert.deepEqual(closed,['overlook','lobby'])
})

test('releasing an interior frees shared art, reflections and concert lights exactly once',()=>{
  const hall = room()
  const map = new Texture()
  const shader = new ShaderMaterial({uniforms:{art:{value:map}}})
  const panels = new MeshBasicMaterial({map})
  const glow = new Sprite(new SpriteMaterial({map}))
  const wall = new BoxGeometry()
  const seats = new InstancedMesh(wall,panels,3)
  const lights = new Points(new BoxGeometry(),shader)
  const trim = new Line(new BoxGeometry(),shader)
  const floor = new Reflector(new BoxGeometry(),{textureWidth:8,textureHeight:8})
  hall.scene.add(new Mesh(wall,[panels,shader]),seats,lights,trim,glow,floor)
  const assets = [map,shader,panels,wall,seats,lights.geometry,trim.geometry,glow.material,
    floor.material,floor.geometry,floor.getRenderTarget()].flat()
  const calls = assets.map(()=>0)
  assets.forEach((asset,i) => asset.addEventListener('dispose',()=>calls[i]++))
  glow.geometry.addEventListener('dispose',()=>assert.fail('shared sprite geometry was released'))
  releaseInterior(hall)
  assert.deepEqual(calls,assets.map(()=>1))
})
