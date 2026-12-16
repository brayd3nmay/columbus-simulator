import * as T from 'three'
import type { Interior } from './types'
import { Floor, lamp } from './sel/model'
import { daylight } from './sel/daylight'
import { library, libraryZone } from './sel/library'
import { research, researchZone } from './sel/commons'
import { elevator, halfDepth, liftX, liftZ, upperDoor } from './sel/elevator'

/**
 * An interpretation of 18th Avenue Library's public visitor spaces. Local
 * +X points toward the café on the north side, +Z to the east arcade.
 * https://library.osu.edu/locations/18th
 * https://physics.osu.edu/faculty-staff/facilities
 * https://dining.osu.edu/galleries/dining-facilities/
 * https://arts.osu.edu/public-art/wall-installation-4
 * https://www.bhdp.com/our-work/ohio-state-university-18th-avenue-library-research-commons
 * https://library.osu.edu/rooms
 * https://bpb-us-w2.wpmucdn.com/u.osu.edu/dist/d/39848/files/2016/11/Research-Commons-handouts-1mxg1u2.pdf#page=4
 */
export function createInterior(): Interior {
  const scene = new T.Scene()
  const lower = new Floor()
  library(lower)
  lower.build()
  const upper = new Floor()
  const visualize = research(upper)
  const ox = liftX - upperDoor[0],
    oz = liftZ - halfDepth - upperDoor[1]
  upper.build(ox, oz)
  upper.scene.position.set(ox, 0, oz)
  upper.scene.visible = false
  const groundSun = daylight(lower),
    upstairsSun = daylight(upper, true)
  const lift = elevator(scene)
  scene.background = new T.Color(0xd7e9f4)
  const ambient = new T.HemisphereLight(0xf8faff, 0xe3ddef, 1.89)
  const sun = new T.DirectionalLight(0xfff3e4, 1.145)
  sun.position.set(-4.55, 6.42, 3.44)
  scene.add(ambient, sun, lower.scene, upper.scene)
  lamp(lower.scene, [-1.812, 2.77, 8.238], 0xffe7c4, 4.18, 5.5)
  lamp(lower.scene, [0.099, 2.97, 4.937], 0xffeddb, 6.953, 6.582)
  lamp(lower.scene, [9.012, 2.89, 5.783], 0xffeedc, 8.892, 8.911)
  lamp(lower.scene, [-14.441, 2.66, -3.452], 0xe4efff, 8.062, 10.368)
  const spawn = { x: -0.296, z: 17.377, yaw: -0.047, pitch: -0.012 }
  return {
    scene,
    spawn,
    update(dt, x = spawn.x, z = spawn.z, time = 'Day') {
      // The controller caches interiors and returns to this fixed doorway.
      if (x === spawn.x && z === spawn.z) lift.reset()
      lift.update(dt, x, z)
      lower.scene.visible = !lift.upper
      upper.scene.visible = lift.upper
      const night = time === 'Night',
        dusk = time === 'Sunset'
      ambient.intensity = night ? 1.577 : dusk ? 1.902 : 1.89
      sun.color.setHex(night ? 0xacc4f9 : dusk ? 0xffc9a1 : 0xfff3e4)
      if (lift.upper) upstairsSun(time)
      else groundSun(time)
      const floor = lift.upper ? upper : lower
      floor.update(dt, time)
      if (lift.upper && x - ox < 20) visualize(dt)
    },
    canWalk(x, z) {
      const onboard = lift.walk(x, z)
      if (onboard !== null) return onboard
      if (lift.upper) {
        const a = x - ox,
          b = z - oz
        return a > 0.32 && a < 39.68 && b > 0.32 && b < 23.68 && upper.clear(a, b)
      }
      return Math.abs(x) < 17.64 && Math.abs(z) < 19.146 && lower.clear(x, z)
    },
    zone(x, z) {
      if (Math.abs(x - liftX) < 1.112 && Math.abs(z - liftZ) < halfDepth + 0.405) return lift.zone()
      return lift.upper ? researchZone(x - ox, z - oz) : libraryZone(x, z)
    },
  }
}
