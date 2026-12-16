import { Group } from 'three'
import { bricker } from './northOval/bricker'
import { derby } from './northOval/derby'
import { Masonry } from './oval/masonry'
import { hopkins, hopkinsCourt } from './northOval/hopkins'
import { hughes } from './northOval/hughes'

/**
 * Local origins are the midpoints of the south elevations in the OpenStreetMap
 * footprints. Roof shapes follow the Franklin County 2025 leaf-on orthoimagery.
 * A rigid foundation keeps the courses level across each sloping site.
 */
export function createNorthOval(): Group {
  const group = new Group()
  group.name = 'North Oval Mall'
  for (const hall of [bricker(),derby(),hopkins(),hughes()]) {
    hall.userData.elevationAnchor = [hall.position.x,hall.position.z]
    group.add(hall)
  }
  const court = new Masonry()
  hopkinsCourt(court)
  group.add(court.build('Hopkins Courtyard',29.65,-1717.65,.149,350))
  return group
}
