import type { Interior } from './types'
import { Model } from './thompson/model'
import { grounds } from './thompson/grounds'
import { grand } from './thompson/grand'
import { level, onStair, onTreads, stairHeight } from './thompson/lobby'
import { atrium } from './thompson/atrium'
import { buckeye, westEdge } from './thompson/buckeye'

/**
 * Visitor interpretation of public rooms on Thompson Library's first and second floors.
 * https://library.osu.edu/thompson-library-map/first-floor
 * https://library.osu.edu/thompson-library-map/second-floor
 * https://library.osu.edu/building-ohio-state/renovation-of-thompson-library
 * https://library.osu.edu/locations/thompson
 */
export function createInterior(): Interior {
  const model = new Model()
  grand(model)
  atrium(model)
  buckeye(model)
  grounds(model)
  model.build()
  const { scene, obstacles, lobbyObstacles } = model
  return {
    scene,
    spawn: { x: 0, z: -11.52, yaw: Math.PI, pitch: .143 },
    floor: stairHeight,
    canWalk(x,z,y=0) {
      const height = stairHeight(x,z,y)
      if (Math.abs(height-y)>.45) return false
      if (onStair(x,z)) return onTreads(z)
      const side = Math.abs(z)
      if (height === -level) {
        if (x > -8.93 || x < -33.825 || side > 17.7) return false
        if (x < -23.793 && x > -24.936 && Math.abs(z-11)>.657) return false
        if (x <= -24.936 && Math.abs(z-11)>4.408) return false
        for (const [a,b,c,d] of lobbyObstacles) if (x>a && x<c && z>b && z<d) return false
        return true
      }
      if (x > 7.54 || x < westEdge(z)+.35) return false
      if (side > (x > -8.34 ? 15.4 : x < -55.66 ? 19.66 : 17.765)) return false
      if (x < -7.73 && x > -8.54 && Math.min(side, Math.abs(side-8.25))>.806) return false
      if (x < -54.94 && x > -55.72 && side>2.66) return false
      if (side < 6.37 && ((x<-10.39 && x>-24.25) || (x<-39.25 && x>-53.1))) return false
      for (const [a,b,c,d] of obstacles) if(x>a && x<c && z>b && z<d) return false
      return true
    },
    zone(x,z,y=0) {
      if (onStair(x,z)) return 'East stairs'
      if (y <= -level+.01) {
        if (x<-24.25) return 'Thompson Gallery'
        return z < -6 ? 'Circulation' : 'East Atrium · Level 1'
      }
      if (x > -8.25) return 'Grand Reading Room'
      if (x < -55.25) return 'Buckeye Reading Room'
      if (x < -24.25 && x > -39.25) return Math.abs(z) < 16 ? 'Book Tower' : 'Stacks Gallery'
      if (Math.abs(z)>6.5) return 'Study Gallery'
      return x > -24.25 ? 'East Atrium' : 'West Atrium'
    },
  }
}
