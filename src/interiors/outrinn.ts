import type { Interior } from './types'
import { Art } from './outrinn/art'
import { Pub } from './outrinn/plan'
import { shell } from './outrinn/shell'
import { bar } from './outrinn/bar'
import { games } from './outrinn/games'
import { patio } from './outrinn/patio'
import { light } from './outrinn/light'

/**
 * 20 E Frambes Ave, the house facing south and the patio to its northeast.
 * The outer dimensions follow OpenStreetMap a961480500. Room partitions,
 * stair runs, service details and furniture are estimates from public photos.
 * https://www.outrinn.com/yearbook
 * https://scoundrelsfieldguide.com/ohio/columbus/osu-campus/out-r-inn/
 * https://sagemenu.com/columbus/out-r-inn-columbus/
 * https://lovelettertocolumbus.com/out-r-inn/
 */
export function createInterior():Interior {
  const pub=new Pub(),art=new Art()
  shell(pub,art)
  bar(pub,art)
  games(pub,art)
  patio(pub,art)
  const room=pub.finish()
  light(room)
  // Looking through the arches, holding forward clears the stools and
  // both pool tables, even on a narrow screen.
  room.spawn={x:.127,z:-.52,yaw:.031,pitch:-.082}
  room.canWalk=pub.walk.bind(pub)
  room.floor=pub.floorAt.bind(pub)
  room.zone=pub.area.bind(pub)
  return room
}
