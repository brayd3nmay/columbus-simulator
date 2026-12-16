import type { Interior } from './types'
import { Taproom } from './ethyl/plan'
import { shell } from './ethyl/shell'
import { bars } from './ethyl/bars'
import { seating } from './ethyl/seating'
import { street } from './ethyl/street'
import { lighting } from './ethyl/light'
import { glazing, varnish } from './ethyl/glass'

/**
 * 19 E 13th Avenue, OSM way 793363632. +Z faces the street.
 * Artistic reconstruction from public customer views. The galleries, stair
 * rise and upstairs event furnishings are estimates, not a measured plan.
 * https://opalstackhouse.com/content/ethyl-tank-interior
 * https://breakfastwithnick.com/2014/04/30/ethyl-tank-columbus-oh/
 * https://www.ethylandtank.com/events
 */
export function createInterior(): Interior {
  const r=new Taproom()
  shell(r)
  bars(r)
  seating(r)
  street(r)
  glazing(r)
  const room=r.finish()
  lighting(room)
  room.dispose=varnish(room.scene)
  return room
}
