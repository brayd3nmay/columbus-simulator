import { Group } from 'three'
import { mirrorLakeFountain } from './oval/fountain'
import { hayesHall } from './oval/hayes'
import { ortonHall } from './oval/orton'
import { thompsonLibrary } from './oval/thompson'
import { universityHall } from './oval/university'
import { longWalk } from './oval/walk'

export function createOval() {
  const oval = new Group()
  oval.name = 'The Oval'
  for(const hall of [thompsonLibrary(), universityHall(), ortonHall(), hayesHall()]){
    hall.userData.elevationAnchor=[hall.position.x,hall.position.z]
    oval.add(hall)
  }
  oval.add(longWalk(), mirrorLakeFountain())
  return oval
}
