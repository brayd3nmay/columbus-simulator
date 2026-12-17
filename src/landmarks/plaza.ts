import { terraceShade } from './plaza/shade'
import { gardens, leafLitter } from './plaza/garden'
import { terrace, bicycles } from './plaza/terrace'
import { attachGraphics, markers } from './plaza/art'
import { monument } from './plaza/monument'
import { Masonry } from './oval/masonry'

// In the library's local frame, +z is east along the Long Walk and +x is north.
const angle = Math.PI/2 + .149
const originX = -203.955, originZ = -1590.49

/**
 * Interpretation of Thompson's east terrace and the west Oval. The facade,
 * sculpture and pavement detailing use local architectural photo references.
 * https://www.herr2ck.com/2025/09/rubbing-head.html
 * https://library.osu.edu/walking-tour/thompson-library-statue
 * https://tiles.arcgis.com/tiles/7r2Wl09a1Apy459r/arcgis/rest/services/2025_Leaf_On_Imagery_RGB_Tile_Package/MapServer
 */
export function createPlaza() {
  const m = new Masonry()
  monument(m)
  markers(m)
  terrace(m)
  bicycles(m)
  leafLitter(m)
  const plants = gardens(m)
  const group = m.build('Thompson Plaza',originX,originZ,angle)
  terraceShade(group)
  group.add(plants)
  attachGraphics(group)
  return group
}
