import type { Interior } from './types'
import { Floor } from './sel/model'
import { architecture } from './overlook/shell'
import { readingRoom } from './overlook/study'
import { lightRoom } from './overlook/lighting'

/**
 * Thompson 1120, interpreted from the normal seating and event photos at
 * https://library.osu.edu/roomrental/tho1120 and the G–11 elevator position at
 * https://library.osu.edu/thompson-library-map/second-floor
 * Furniture details from the Libraries’ 2026 Campus Reading Room tour
 * https://www.youtube.com/watch?v=KNGjRtmjB5Y
 * Coordinates match stackTower in landmarks/oval/thompson. X runs north,
 * Z runs east. Leave the openings and scene background clear for the city.
 */
export function createInterior(): Interior {
  const room = new Floor()
  architecture(room)
  readingRoom(room)
  room.build()
  const lighting = lightRoom(room)
  lighting('Sunset', 0)
  return {
    scene: room.scene,
    spawn: { x: 0.71, z: -7.54, yaw: 0.42, pitch: -0.072 },
    update(dt, _x, _z, time = 'Sunset') {
      lighting(time, dt)
      room.update(dt, time)
    },
    canWalk(x, z) {
      return Math.abs(x) < 18.38 && Math.abs(z) < 8.03 && room.clear(x, z)
    },
    zone(x, z) {
      if (z < -5) return 'West windows · Level 11'
      if (z > 5) return 'The Oval · Level 11'
      if (Math.abs(x + 4.3) < 0.95 && Math.abs(z) < 2.7) return 'Elevators · Level 11'
      return 'Campus Reading Room · Level 11'
    },
  }
}
