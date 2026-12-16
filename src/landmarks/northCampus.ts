import { Group } from 'three'
import { caldwell } from './northCampus/caldwell'
import { library } from './northCampus/library'
import { materials } from './northCampus/materials'
import { mathematics } from './northCampus/math'
import { scott } from './northCampus/scott'
import { Site } from './northCampus/structure'

// Architectural interpretation of OSM footprints along 18th and 19th.
// The two gables, arcade, window groups and labs follow public photographs.
// https://homepages.bluffton.edu/~sullivanm/ohio/columbus/johnson/library.html
// https://homepages.bluffton.edu/~sullivanm/ohio/columbus/johnson/mathtower.html
// https://www.ennead.com/work/osu
// https://maps.columbus.gov/arcgis/rest/services/Imagery/Imagery2025/MapServer
export function createNorthCampus():Group {
  const group=new Group()
  group.name='18th Avenue and engineering quadrangle'
  const finishes=materials()
  function add(name:string,x:number,z:number,draw:(m:Site)=>void) {
    const m=new Site(finishes)
    draw(m)
    group.add(m.build(name,x,z))
  }
  add('18th Avenue Library',-114.5,-1848.5,library)
  add('Math Tower and 209 W. 18th',-206,-1835,mathematics)
  add('Scott Laboratory',-183,-1923,scott)
  add('Caldwell Laboratory and Neil Avenue skybridge',-259.5,-1938.5,caldwell)
  return group
}
