import { Group } from 'three'
import type { City } from '../data'
import { Studio } from './fisher/studio'
import { Site, finish } from './engineering/frame'
import { hitchcock, bolz, dreese, baker } from './engineering/north'
import { northwest, tuttle } from './engineering/garage'
import { enarson, journalism, independence } from './engineering/campus'
import { mccracken, central, maintenance, generator, smith } from './engineering/power'
import { townshend, lazenby } from './engineering/historic'
import { wilce, cunz, psychology } from './engineering/south'

// OSM outline, survey origin in east/south metres, local rotation in
// radians and builder. Heights and roof breaks are reconstructions using
// USGS OH Statewide P3 5 B21 and Columbus Imagery2025. Public university,
// CampusParc and Wikimedia photos inform the street-facing details.
const sites: [string, number, number, number, (site: Site) => void][] = [
  ['a308408886', -271.55, -2057.99, 0.1546, hitchcock],
  ['a308408436', -265.5, -2016.63, 0.1517, bolz],
  ['a77823224', -358.31, -1995.24, 0.1555, northwest],
  ['a77823220', -444.16, -1982.77, 0.147, tuttle],
  ['a601685412', -343.75, -1908.65, 0.1502, dreese],
  ['a308408726', -414.62, -1910.99, 0.1472, enarson],
  ['a317368304', -259.21, -1888.93, 0.1489, journalism],
  ['a308408420', -334.08, -1843.71, 0.1463, baker],
  ['a308409134', -410.97, -1798.97, 0.1528, mccracken],
  ['a317373690', -393.41, -1868.2, 0.1476, central],
  ['a308409568', -473.83, -1912.78, 0.1529, maintenance],
  ['a308408910', -321.95, -1707.0, 0.1288, independence],
  ['a308409362', -324.1, -1642.37, -0.2092, townshend],
  ['a317405262', -379.13, -1614.66, 0.147, wilce],
  ['a308408774', -429.62, -1519.18, 0.1466, cunz],
  ['a308409266', -354.07, -1504.51, 0.1489, psychology],
  ['a308409068', -318.99, -1508.67, 0.1442, lazenby],
  ['a760308940', -419.47, -1859.75, 0.1451, generator],
  ['a308409620', -479.55, -1788.18, 0.1449, smith],
]

export const engineeringIds = [...sites.map(([id]) => id), 'a325765422']

export function createEngineering(city: City): Group {
  const group = new Group(),
    studio = new Studio()
  group.name = 'Engineering and west campus'
  const records = new Map(city.buildings.filter((b) => engineeringIds.includes(b.id)).map((b) => [b.id, b]))
  for (const [id, x, z, yaw, build] of sites) {
    const footprint = records.get(id)
    if (!footprint) continue
    const site = new Site(studio, footprint, x, z, yaw)
    build(site)
    site.addTo(group)
  }
  finish(group, studio)
  return group
}
