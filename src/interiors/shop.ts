import type { Interior } from './types'
import { theme, type Store } from './shop/theme'
import { Room } from './shop/room'
import { shell } from './shop/shell'
import { retail } from './shop/retail'
import { food } from './shop/food'
import { decorate } from './shop/atmosphere'
import { bar } from './shop/bar'

/** A representative venue with an original layout. Real business names,
 * cuisine and shop tags seed the appearance. Objects, artwork and animation are
 * local to this instance so the controller can discard everything on exit. */
export function createInterior(shop: Store): Interior {
  const room = new Room(theme(shop))
  shell(room)
  if (room.t.bar) bar(room)
  else if (room.t.retail) retail(room)
  else food(room)
  decorate(room)
  return room.finish()
}
