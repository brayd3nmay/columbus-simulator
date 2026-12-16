import { Group } from 'three'
import type { City } from '../data'
import type { Lighting } from '../sky'
import { Block, Lettering } from './medical/geometry'
import { campusMaterial } from './medical/surfaces'
import { sites, type Name } from './innovation/sites'
import { Lot } from './innovation/frame'
import { grounds } from './innovation/grounds'
import { beds, pelotonia } from './innovation/pelotonia'
import { energy } from './innovation/energy'
import { garage, james } from './innovation/james'
import { bevis, blankenship, mount, pressey, rightmire, scott } from './innovation/halls'
import { andelyn, biotech, edison, greenhouse, recreation } from './innovation/lane'
import { tower, concourse, pavilion, outpatient, integrative } from './innovation/morehouse'
import { automotive, bank, clinical, kenny, metro, office, store930, vehicle } from './innovation/kenny'
import {
  annex1212,
  distribution,
  graybar,
  kinnear1100,
  logistics,
  sherman,
  steelwood,
  supercomputer,
  training,
} from './innovation/central'
import { diversity, electro, power, propagation, reactor, research, shed, village, wave } from './innovation/labs'

type Model = (l: Lot) => void
type District = [name: string, origin: Name, range: number, models: Partial<Record<Name, Model>>]
const districts: District[] = [
  ['Innovation District · research plaza', 'pelotonia', 428, { pelotonia }],
  ['Energy Advancement and Innovation Center', 'energy', 397, { energy }],
  ['James Outpatient Care', 'james', 422, { james, garage }],
  ['Mount Hall', 'mount', 268, { mount, support: recreation }],
  [
    'Carmack Road · research halls',
    'pressey',
    396,
    { pressey, scott, rightmire, bevis, biotech, greenhouse, service: recreation },
  ],
  ['Blankenship Hall', 'blankenship', 224, { blankenship }],
  ['West Lane · EWI', 'edison', 283, { edison }],
  ['West Lane · Andelyn', 'andelyn', 326, { andelyn }],
  ['Morehouse Medical Plaza', 'pavilion', 352, { pavilion, tower, concourse }],
  ['Kenny Road · clinics', 'outpatient', 230, { outpatient, integrative }],
  ['Kenny Road · east', 'automotive', 349, { automotive, clinical, kenny, office, store930, vehicle }],
  ['Kinnear Road · credit union', 'bank', 208, { bank }],
  ['Metro School', 'metro', 208, { metro }],
  ['Kinnear Road · central', 'kinnear1100', 436, { kinnear1100, steelwood, sherman }],
  ['Kinnear Road · research', 'annex1212', 385, { supercomputer, graybar, annex1212, training }],
  ['Kinnear Road · studios', 'distribution', 318, { distribution, logistics, storage1260: propagation, seagrant: shed }],
  [
    'Kinnear Road · western labs',
    'wave',
    390,
    { wave, electro, research, power, reactor, annex: shed, zoology: shed, boathouse: shed, storage234: shed },
  ],
  ['Kinnear Road · Science Village', 'village', 295, { village }],
  ['Museum of Biological Diversity', 'diversity', 287, { diversity }],
]
export const innovationIds: string[] = districts.flatMap(([, , , group]) =>
  (Object.keys(group) as Name[]).map((k) => sites[k][0]),
)

export function prepareInnovation(city: City) {
  const existing: number[] = []
  for (let i = 0; i < city.trees.length; i += 3) {
    const x = city.trees[i],
      z = city.trees[i + 1]
    if (x > -2910 && x < -1430 && z > -2170 && z < -1410) existing.push(x, z)
  }
  // Tree islands visible in the 2025 aerial along Carmack, Kenny and Kinnear roads.
  for (const [x, z, h] of [
    [-1828, -1969, 11],
    [-1842, -1967, 13],
    [-1845, -1964, 9],
    [-1836, -1894, 10],
    [-1816, -1902, 12],
    [-1901, -1952, 13],
    [-1899, -1917, 13],
    [-2124, -2083, 11],
    [-2115, -2089, 8],
    [-2143, -2082, 13],
    [-2130, -2149, 13],
    [-2197, -2059, 14],
    [-2179, -2059, 15],
    [-2217, -2051, 12],
    [-2254, -2058, 12],
    [-2249, -2022, 10],
    [-2257, -2002, 9],
    [-2302, -2081, 15],
    [-2265, -2086, 10],
    [-2291, -2093, 11],
    [-2169, -2139, 11],
    [-2170, -2112, 14],
    [-2176, -2099, 12],
    [-2214, -1956, 9],
    [-2067, -1574, 12],
    [-2070, -1529, 9],
    [-2071, -1519, 12],
    [-2072, -1507, 10],
    [-2073, -1491, 13],
    [-1960, -1558, 10],
    [-1962, -1532, 9],
    [-1963, -1507, 12],
    [-1964, -1493, 11],
    [-1966, -1482, 7],
    [-1978, -1482, 11],
    [-1983, -1466, 11],
    [-1727, -1585, 10],
    [-1718, -1598, 12],
    [-1719, -1582, 12],
    [-1711, -1604, 11],
    [-1873, -1584, 8],
    [-1844, -1585, 9],
    [-1821, -1623, 8],
    [-1800, -1622, 7],
    [-2362, -1686, 11],
    [-2353, -1686, 14],
    [-2447, -1680, 9],
    [-2444, -1652, 9],
    [-2431, -1629, 7],
    [-2354, -1626, 7],
    [-2755, -1572, 11],
    [-2754, -1561, 13],
    [-2751, -1527, 11],
    [-2748, -1501, 14],
    [-2715, -1514, 12],
    [-2665, -1508, 10],
    [-2635, -1492, 14],
    [-2889, -1508, 10],
    [-2876, -1503, 9],
    [-2874, -1536, 9],
    [-2789, -1501, 8],
    [-2854, -1573, 9],
    [-2840, -1572, 8],
    [-1495, -1463, 10],
    [-1493, -1453, 9],
    [-1485, -1426, 10],
    [-1446, -1443, 7],
    [-1451, -1465, 7],
  ]) {
    let room = true
    for (let i = 0; i < existing.length; i += 2) {
      const dx = existing[i] - x,
        dz = existing[i + 1] - z
      if (dx * dx + dz * dz < 13) {
        room = false
        break
      }
    }
    if (room) {
      city.trees.push(x, z, h)
      existing.push(x, z)
    }
  }
  const [, x, z, yaw] = sites.pelotonia,
    t = (yaw * Math.PI) / 180,
    c = Math.cos(t),
    s = Math.sin(t)
  for (const [u, v] of beds) city.trees.push(x + u * c - v * s, z + v * c + u * s, 4.26 + 0.61 * Math.cos(u))
}

/**
 * OSM ground footprints stay in place for navigation and search. The campus
 * map gallery, Columbus 2025 orthophotos and USGS Ohio 3DEP roof elevations
 * informed these exteriors. Newer facilities use published project photographs.
 * https://maps.osu.edu/
 * https://fdc.osu.edu/projects/interdisciplinary-research-facility
 * https://fdc.osu.edu/news/2023/10/30/slideshow-energy-advancement-and-innovation-center
 * https://fdc.osu.edu/news/2023/03/16/slideshow-james-outpatient-care
 */
export function createInnovation(city: City, sky?: Lighting): Group {
  const group = new Group()
  group.name = 'West Campus · Innovation District'
  const records = new Map(city.buildings.filter((b) => innovationIds.includes(b.id)).map((b) => [b.id, b]))
  const mass = campusMaterial(sky)
  const north = new Lettering(),
    south = new Lettering()
  for (const [name, origin, range, models] of districts) {
    const [, x, z] = sites[origin]
    const signs = z < -1850 || origin === 'wave' ? north : south
    const district = new Block(group, records, { mass, signs }, name, x, z, 0)
    for (const key of Object.keys(models) as Name[]) {
      const b = records.get(sites[key][0])
      if (!b) continue
      const lot = new Lot(district, b, key)
      models[key]!(lot)
      grounds(lot)
    }
    district.finish(range)
  }
  return group
}
