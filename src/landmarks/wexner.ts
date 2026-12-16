import type { Group } from 'three'
import { Masonry } from './oval/masonry'
import { artsCenter } from './wexner/center'
import { turf } from './wexner/garden'
import { lettering } from './wexner/lettering'
import { concourseLighting } from './wexner/lighting'
import { auditorium } from './wexner/mershon'
import { artsPlaza } from './wexner/plaza'

export function createWexner(): Group {
  const m = new Masonry()
  artsCenter(m)
  auditorium(m)
  artsPlaza(m)
  const group = m.build('Wexner Center for the Arts',0,0,0)
  group.add(turf(),...concourseLighting())
  if (typeof document !== 'undefined') group.add(lettering())
  return group
}
