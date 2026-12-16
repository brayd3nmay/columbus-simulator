import { type Interior } from './types'
import { Room } from './shop/room'
import { theme } from './shop/theme'
import { buildShop } from './buckeyeDonuts/shell'
import { showcase } from './buckeyeDonuts/showcase'
import { diningRoom } from './buckeyeDonuts/dining'
import { service } from './buckeyeDonuts/service'
import { lighting } from './buckeyeDonuts/light'
import { passingCars } from './buckeyeDonuts/traffic'
import { street } from './buckeyeDonuts/street'

/**
 * 1998 N High at E 18th. +Z is the High Street storefront. The first 9 m of
 * OSM way 391599523 form the wide corner bay. The glass door is set into its
 * second bay from the north. Shop dimensions, equipment, artwork and the
 * views through the windows are estimates based on public photographs.
 *
 * https://buckeyedonuts.com/
 * https://buckeyedonuts.com/menu
 * https://614now.com/2024/food-drink/55-year-old-local-donut-shop-named-the-best-in-ohio-by-national-publication
 * https://breakfastwithnick.com/2022/08/29/buckeye-donuts-best-donuts-columbus/
 * https://www.petersbigadventure.com/15-awesome-coffee-shops-in-columbus
 * https://onthegrid.city/columbus/columbus/buckeye-donuts
 */
export function createInterior(): Interior {
  const t = theme({ name: 'Buckeye Donuts', kind: 'Cafe', accent: '#cc152c' })
  t.width = 4.17
  t.depth = 4.28
  t.ceiling = 2.88
  t.paint = 0xad1630
  const r = new Room(t)
  r.baseZone = 'Dining room'
  buildShop(r)
  showcase(r)
  service(r)
  diningRoom(r)
  street(r)
  const night = { value: 0 }
  passingCars(r, night)
  const interior = r.finish()
  lighting(interior, night)
  // A narrower field of view needs a small turn to keep the pastry case in frame.
  const aspect = innerWidth / innerHeight
  const yaw = aspect < 0.85 ? 0.153 : aspect < 1.48 ? 0.021 : -0.121
  interior.spawn = { x: -1.53, z: 3.51, yaw, pitch: -0.116 }
  return interior
}
