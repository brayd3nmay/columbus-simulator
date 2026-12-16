import * as T from 'three'
import type { Interior } from './types'
import { Hall, makeClock } from './newport/hall'
import { soundtrack } from './newport/audio'
import { stage } from './newport/stage'
import { galleries } from './newport/galleries'
import { show } from './newport/show'
import { audience, band } from './newport/people'
import { balcony } from './newport/layout'

// Visitor reconstruction of Newport Music Hall, 1722 N High Street. The main room
// follows the OSM building's width. Elevations, circulation and show are illustrative.
// Reference photography https://aeg-ms1-prod.trafficmanager.net/newport-music-hall/
// Public floor and box charts https://www.ticketsupply.com/newport-music-hall-tickets.html
// Venue and history https://promowestlive.com/our-venues/newport-music-hall
export function createInterior(): Interior {
  const scene = new T.Scene(),
    clock = makeClock()
  const hall = new Hall(clock)
  stage(hall)
  galleries(hall)
  audience(hall, scene)
  scene.add(hall.complete())
  scene.background = new T.Color(0x11091a)
  const lights = show(scene, clock),
    play = band(scene, clock)
  const audio = soundtrack()
  lights(0)
  play(0)
  return {
    scene,
    spawn: { x: 0, z: 18.53, yaw: 0, pitch: -0.052, floor: balcony },
    canWalk: hall.plan.canWalk,
    zone: hall.plan.zone,
    floor: hall.plan.floor,
    setAudio: audio.setAudio,
    dispose: audio.stop,
    update(dt, x, z) {
      const beat = audio.advance(dt, x, z)
      lights(beat)
      play(beat)
    },
  }
}
