import { Group } from 'three'
import { boards, finishes, Model } from './arena/model'
import { nationwide } from './arena/nationwide'
import { crew } from './arena/crew'
import { huntington } from './arena/huntington'

export function createArenaDistrict(): Group {
  const district = new Group()
  district.name = 'Arena District'
  const materials = finishes()
  const lettering = boards()
  for (const build of [nationwide, huntington, crew]) {
    district.add(build(new Model(materials), lettering))
  }
  return district
}
