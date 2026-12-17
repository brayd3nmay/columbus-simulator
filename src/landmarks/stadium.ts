import * as THREE from 'three'
import { pitch } from '../field'
import { distantStadium } from './stadium/distant'
import { buildField } from './stadium/field'
import { buildBowl } from './stadium/bowl'
import { buildExterior, southFacade } from './stadium/exterior'
import { finishes } from './stadium/finishes'
import { buildLights } from './stadium/lights'
import { pennants } from './stadium/motion'
import { addTeam } from './stadium/sideline'
import { scoreboards } from './stadium/scoreboards'

/** Place at the center of the OSM football pitch. The rotunda faces 7° east of north. */
export function createStadium(): THREE.Group {
  const group = new THREE.Group()
  group.name = 'Ohio Stadium'
  group.rotation.y = -pitch.angle
  const boards = scoreboards()
  group.userData.updateScore = boards.update
  const f = finishes(boards.map)
  buildField(f)
  buildBowl(f)
  buildExterior(f)
  southFacade(f)
  buildLights(f)
  pennants(f)
  const detail = new THREE.Group()
  for (const [name, batch] of Object.entries(f)) batch.addTo(detail, name)
  addTeam(detail)
  const lod = new THREE.LOD()
  lod.addLevel(detail, 0)
  lod.addLevel(distantStadium(f), 1450, .09)
  group.add(lod)
  return group
}
