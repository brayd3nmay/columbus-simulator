import { Group } from 'three'
import type { City } from '../data'
import type { Lighting } from '../sky'
import { Studio } from './fisher/studio'
import { Block, complete } from './gateway/frame'
import { squareTrees } from './gateway/terrace'
import { universitySquare } from './gateway/square'
import { wosu } from './gateway/wosu'
import { apartments } from './gateway/apartments'
import { center, cinema } from './gateway/center'
import { garage, townhouses } from './gateway/garage'
import { highline } from './gateway/highline'

// Survey frames aligned with each OSM outline. Breaks in roof height and
// screen walls use Columbus Imagery2025 and USGS OH Statewide P3 5 B21.
// Public gallery references for the reconstructed street elevations:
// https://www.campuspartners.org/universitysquare
// https://www.wosu.org/about/wosu-headquarters
// https://www.campuspartners.org/gateway
// https://www.elkus-manfredi.com/project/osu-south-campus-gateway/
// https://www.rollbarresi.com/work/south-campus-gateway
// https://entrata.statehousecolumbus.com/columbus/statehouse-highline/student/
const sites: [string, number, number, number, (site: Block) => void][] = [
  ['a652345220', 578.11, -1006.74, -0.0606, garage],
  ['a772154286', 488.36, -1041.62, -0.0691, center],
  ['a782891400', 491.17, -976.77, -0.056, cinema],
  ['a782895730', 394.36, -1076.07, 0.1613, apartments],
  ['a783202664', 455.78, -1138.65, 0.1668, apartments],
  ['a1022360380', 575.82, -1061.5, -0.0625, townhouses],
  ['a1022360382', 583.45, -952.16, -0.0693, townhouses],
  ['a16880263', 501.47, -873.88, -0.047, highline],
  ['a1401472418', 437.08, -1574.06, -0.0598, wosu],
  ['a1540944814', 367.36, -1730.64, 0.155, universitySquare],
  ['a1540944824', 381.04, -1634.73, 0.1458, universitySquare],
]
export const gatewayIds = sites.map(([id]) => id)

export function prepareGateway(city: City) {
  squareTrees(city)
}

export function createGateway(city: City, uniforms: Lighting): Group {
  const group = new Group(),
    studio = new Studio()
  group.name = 'Gateway and University Square'
  studio.lamps.material.vertexColors = true
  const buildings = new Map(city.buildings.filter((b) => gatewayIds.includes(b.id)).map((b) => [b.id, b]))
  for (const [id, x, z, yaw, build] of sites) {
    const b = buildings.get(id)
    if (!b) continue
    const site = new Block(studio, city, b, x, z, yaw)
    build(site)
    site.addTo(group)
  }
  complete(group, studio, uniforms)
  return group
}
