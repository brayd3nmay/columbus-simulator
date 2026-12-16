import type { Interior } from './types'
import { Studio } from './theatre/studio'
import { finishes } from './theatre/patterns'
import { seats } from './theatre/seating'
import { ceiling } from './theatre/ceiling'
import { stage } from './theatre/stage'
import { room } from './theatre/room'
import { canWalk, depth, floor, zone, upper } from './theatre/layout'

// Visitor reconstruction inspired by CAPA's Ohio Theatre photographs and the
// public auditorium seating diagram. All decorative patterns are drawn locally.
// https://www.capa.com/ohio-theatre/
// https://www.balletmet.org/wp-content/uploads/2023/08/23-24_OhioTheatre_SeatingMap.pdf
export function createInterior(): Interior {
  const s = new Studio()
  const m = finishes()
  seats(s, m)
  ceiling(s, m)
  stage(s, m)
  room(s, m)
  const x = -5.24,
    z = 34.18
  return {
    scene: s.finish(),
    spawn: { x, z, yaw: -0.162, pitch: 0.046, floor: upper(depth(x, z)) },
    floor,
    canWalk,
    zone,
  }
}
