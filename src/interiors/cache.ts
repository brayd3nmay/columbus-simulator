import { InstancedMesh, Line, Mesh, Points, ShaderMaterial, Sprite, Texture } from 'three'
import type { Reflector } from 'three/addons/objects/Reflector.js'
import type { Room } from '../places.ts'
import type { Interior } from './types.ts'

// Every interior owns its scene. A single floor can use the same artwork on
// many meshes and on a custom shader, so dispose each resource only once.
export function releaseInterior(room: Interior) {
  room.dispose?.()
  const resources = new Set<{dispose():void}>()
  const collect = (value:unknown) => {
    if (value instanceof Texture && !value.isRenderTargetTexture) resources.add(value)
  }
  collect(room.scene.background)
  collect(room.scene.environment)
  room.scene.traverse(obj => {
    if (!(obj instanceof Mesh || obj instanceof Line || obj instanceof Points || obj instanceof Sprite)) return
    if (obj instanceof InstancedMesh) resources.add(obj)
    // All Three.js sprites share one geometry across the application.
    if (!(obj instanceof Sprite)) resources.add(obj.geometry)
    if ('isReflector' in obj && obj.isReflector) resources.add((obj as Reflector).getRenderTarget())
    for (const material of [obj.material].flat()) {
      resources.add(material)
      for (const value of Object.values(material)) collect(value)
      if (material instanceof ShaderMaterial) {
        for (const uniform of Object.values(material.uniforms)) collect(uniform.value)
      }
    }
  })
  for (const item of resources) item.dispose()
}

type Factory = () => Promise<{createInterior(): Interior}>

// Keep two locations warm so the Thompson elevator can switch in either
// direction immediately. A tour of the whole city uses the same budget.
export class LandmarkRooms {
  private recent = new Map<Room, Interior>()

  async open(key:Room, load:Factory) {
    let room = this.recent.get(key)
    if (room) this.recent.delete(key)
    else {
      const module = await load()
      const oldest = this.recent.keys().next().value
      if (this.recent.size >= 2 && oldest) {
        releaseInterior(this.recent.get(oldest)!)
        this.recent.delete(oldest)
      }
      room = module.createInterior()
    }
    this.recent.set(key, room)
    return room
  }
}
