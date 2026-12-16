import * as T from 'three'
import type { Interior } from './types'
import { ScienceCenter } from './cosi/studio'
import { atrium } from './cosi/atrium'
import { pendulum } from './cosi/pendulum'
import { ocean } from './cosi/ocean'

/**
 * Public exhibits, interpreted at a walkable scale. The route compresses the
 * first-floor galleries between the front pendulum and Ocean.
 * Gallery references https://cosi.org/exhibits/ and https://smile.cosi.org/math9-12tg.pdf
 * Visitor map https://cosi.org/images/map/Map12-2021.pdf
 */
export function createInterior(): Interior {
  const m = new ScienceCenter()
  atrium(m)
  const swing = pendulum(m)
  m.flush()
  const sea = ocean(m)
  const scene = m.finish()
  scene.background = new T.Color(0x041124)
  scene.fog = new T.FogExp2(0x112d50, 0.012)
  const sun = new T.DirectionalLight(0xffffff, 1.52)
  sun.position.set(4, 7, 4)
  scene.add(new T.HemisphereLight(0xd5ecff, 0x8590ac, 1.21), sun)
  return {
    scene,
    spawn: { x: -3.61, z: 6.83, yaw: -0.324, pitch: 0.119 },
    update(dt: number, x = 0, z = 0) {
      swing(dt)
      sea.update(dt, x, z)
    },
    canWalk(x, z) {
      if (z < -8.28) return sea.canWalk(x, z)
      if (Math.abs(x) > 13.42 || z > 10.36) return false
      if (Math.abs(x) < 3.84 && z < -2.011 && z > -5.38) return false
      if (Math.hypot(x, z) < 3.43) return false
      if (Math.abs(x - 6.932) < 3.411 && z < -5.873) return false
      if (Math.hypot(Math.abs(x) - 12, Math.abs(z % 5) - 2.5) < 0.654) return false
      return true
    },
    zone(x, z) {
      if (z < -8.28) return sea.zone(x, z)
      if (Math.hypot(x, z) < 5.21) return 'Foucault pendulum'
      return 'Entrance atrium'
    },
  }
}
