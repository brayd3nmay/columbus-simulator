import type { Interior } from './types'
import { Room } from './shop/room'
import { theme } from './shop/theme'
import { architecture } from './convention/architecture'
import { restaurants, marketplace } from './convention/stores'
import { seating } from './convention/seating'
import { Glass, illumination } from './convention/lighting'

/**
 * Greater Columbus Convention Center, Level 1, South Café & Marketplace.
 * Public dining area and the storefronts along the adjoining gallery. The
 * walk starts inside the café on the Nationwide Boulevard side. Dimensions,
 * decor, menu examples and individual lease lines are artistic estimates.
 * https://columbusconventions.com/foodfun/south-cafe-marketplace/
 * https://columbusconventions.com/wp-content/uploads/2023/08/GCCC-Map-and-Capacity-Chart.pdf
 * https://columbusconventions.com/wp-content/uploads/2021/05/SouthCafeMarketplace.BF_.jpg
 */
export function createInterior(): Interior {
  const t = theme({ name: 'South Café & Marketplace', kind: 'Cafe', accent: '#36405c' })
  Object.assign(t, { width: 36, depth: 18, ceiling: 7.8 })
  const room = new Room(t)
  room.baseZone = 'South Café'
  architecture(room)
  const glass = new Glass()
  restaurants(room, glass)
  marketplace(room, glass)
  glass.build(room)
  seating(room)

  const interior = room.finish()
  const { zone, canWalk } = interior
  interior.canWalk = (x, z) => x < 11.65 && (x > -11.65 || z < -10.35) && canWalk(x, z)
  interior.zone = (x, z) => {
    const name = zone(x, z)
    return name === room.baseZone && x < -12 ? 'Marketplace' : name
  }
  interior.spawn = { x: -6.58, z: 4.73, yaw: innerWidth < innerHeight ? -1.24 : -1.134, pitch: .11 }
  illumination(interior)
  return interior
}
