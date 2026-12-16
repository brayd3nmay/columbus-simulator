import { Group } from 'three'
import type { City } from '../data'
import { chapters } from './greek/chapters'
import { east } from './greek/east'
import { fifteenth } from './greek/fifteenth'
import { indianola } from './greek/indianola'
import { iuka } from './greek/iuka'
import { lighting } from './greek/light'
import { materials, Street } from './greek/materials'
import { south } from './greek/south'

export { chapters }
export { addGreekRow } from './greek/avenues'

export function createGreekHouses(city:City):Group {
  const group=new Group()
  group.name='University District chapter houses'
  const finish=materials()
  const rows=[new Street(finish),new Street(finish),new Street(finish)]
  const collections={east,fifteenth,indianola,iuka,south}
  const ids=new Set(chapters.map(h=>h.id))
  const houses=new Map(city.buildings.filter(b=>ids.has(b.id)).map(b=>[b.id,b]))
  for(const home of chapters) {
    const building=houses.get(home.id)
    if(!building)continue
    const row=rows[home.z < -1790 ? 2 : home.x>715 ? 1 : 0]
    // Two adjoining Iuka homes share one OSM polygon but have distinct facades and viewpoints.
    row.startHouse(building.base??0,building)
    collections[home.collection](row,home,building)
  }
  for(const row of rows)row.addTo(group)
  lighting(group)
  return group
}
