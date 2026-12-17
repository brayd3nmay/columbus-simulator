import { PerspectiveCamera, Quaternion, Vector3 } from 'three'
import type { Scene, WebGLRenderer } from 'three'
import type { Time } from './sky'
import type { createWorld } from './world'

// The public reading room shares the orientation and footprint of the
// exterior tower. Translate each step in the room into a step in the city
// so the skyline, traffic, daylight and parallax stay live through the glass.
const floorOrigin=new Vector3(.25,35.95,-46.15)

export function campusView(world: Awaited<ReturnType<typeof createWorld>>) {
  const outside=new PerspectiveCamera()
  const tower=world.scene.getObjectByName('Thompson book tower')!
  const rotation=tower.getWorldQuaternion(new Quaternion())
  return (renderer:WebGLRenderer,room:Scene,eye:PerspectiveCamera,time:Time,dt:number)=>{
    outside.copy(eye,false)
    tower.localToWorld(outside.position.add(floorOrigin))
    outside.quaternion.premultiply(rotation)
    outside.near=.15
    outside.far=12500
    outside.updateProjectionMatrix()
    const visible=tower.visible, autoClear=renderer.autoClear
    try {
      tower.visible=false
      world.render(renderer,outside,time,dt)
      // Preserve the composed HDR city image behind the transparent room.
      renderer.autoClear=false
      renderer.clearDepth()
      renderer.render(room,eye)
    } finally {
      renderer.autoClear=autoClear
      tower.visible=visible
    }
  }
}
