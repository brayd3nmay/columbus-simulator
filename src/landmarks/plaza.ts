import { terraceShade } from './plaza/shade'
import { gardens, leafLitter } from './plaza/garden'
import { terrace, bicycles } from './plaza/terrace'
import { attachGraphics, markers } from './plaza/art'
import { monument } from './plaza/monument'
import { Masonry } from './oval/masonry'

// In the library's local frame, +z is east along the Long Walk and +x is north.
const angle = Math.PI/2 + .149
const originX = -203.955, originZ = -1590.49

// Approximate mature canopy centers traced from Franklin County's summer 2025
// leaf-on orthoimagery. Keep the middle lawns and the radiating walks open.
const canopy = [
  [-8.2,23.6,21.3],[8.2,23.1,20.7],[-20.8,23.3,19.1],[-23.8,32.9,17.2],
  [30.9,19.8,18.7],[-35.2,24.4,17.4],[-39,33,20.6],[-12.1,39.5,20.9],
  [-10,52.2,18.4],[-28.8,44.4,16.3],[19.7,24,17.5],[23.5,31,18.4],
  [31,31,20.2],[41,47,17.2],[33,56.7,21.2],[15.3,39.3,17.2],
  [17.6,58.9,16.6],[-34.2,64,19.3],[-45.5,57.8,18.1],[-45,77,17.3],
  [-13.5,65.9,22.1],[-8.8,76.3,22.6],[-16.1,84.2,19.1],[-7.9,91.2,17.9],
  [-42,94.1,19.9],[-51,111.6,20.5],[-41.8,126,22.1],[-31.2,126.5,15.6],
  [-60,127.9,20.3],[39.6,76.9,20.4],[39.7,97.7,18.8],[49,116.4,23.1],
  [54.3,128,19.7],[18.9,154.4,14.9],[-23.8,175.9,21.8],[-14.5,185,23.3],
  [-10.6,173.7,20.9],[-31.4,196,21.7],[-25.8,208,17.3],[12.2,197,16.3],
  [-46.5,262,18.4],[-52,288,21.9],[-12.7,338.4,22.1],[22.5,338.3,17.5],
  [8.9,366.5,21.8],[-15.8,367.4,19.4],[6.5,389.1,19.6],
]

export function addOvalTrees(trees: number[]): void {
  const c = Math.cos(angle), s = Math.sin(angle)
  for (const [x,z,h] of canopy) {
    const east = originX + x*c + z*s, south = originZ - x*s + z*c
    // Retain existing OpenStreetMap trunks when the canopy is already mapped.
    let index = 0
    for (; index < trees.length; index += 3) {
      if ((trees[index]-east)**2 + (trees[index+1]-south)**2 < 9) break
    }
    if (index === trees.length) trees.push(east,south,h)
    else trees[index+2] = Math.max(h,trees[index+2])
  }
}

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
  for (const [x,z,h] of canopy) {
    m.contact(x,z,h*.78,h*.78)
    m.contact(x,z,h*.21,h*.21)
  }
  const group = m.build('Thompson Plaza',originX,originZ,angle)
  terraceShade(group)
  group.add(plants)
  attachGraphics(group)
  return group
}
