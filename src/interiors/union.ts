import { Box3, Frustum, Matrix4, Vector3 } from 'three'
import type { Interior } from './types'
import { atrium } from './union/atrium'
import { ballroom } from './union/ballroom'
import { diner, dinerEntrance } from './union/diner'
import { furnish, storefronts } from './union/furnishings'
import { glassArt } from './union/glass'
import { Hall } from './union/geometry'
import { ballroomDoors, dinerDoor, levels, routes, storey } from './union/levels'
import { floorMirror } from './union/surfaces'
import { glazing } from './union/windows'

/** Ohio Union public atrium, with the High Street entrance at +Z and West Plaza at −Z.
 * Spatial reference: https://ohiounion.osu.edu/whats-inside/building-maps/
 * Visual reference: https://pare.osu.edu/sites/default/files/space_needs_assessment.pdf#page=14
 */
export function createInterior(): Interior {
  const hall = new Hall()
  const { block, floor, canWalk, zone } = routes()
  levels(hall, block)
  atrium(hall, block)
  storefronts(hall, block)
  furnish(hall, block)
  const sculpture = glassArt(hall, block)
  dinerEntrance(hall)
  const windows = glazing()
  const lobby = hall.finish()
  lobby.add(floorMirror(), ...sculpture, ...windows)
  const events = ballroom(hall, block)
  const cafe = diner(hall, block, windows[0])

  // Render adjacent rooms only when the camera can see through a connecting doorway.
  // On the ground floor this also keeps the ballroom out of the marble reflection.
  const frustum = new Frustum(),
    projection = new Matrix4()
  const openings = ballroomDoors.map(
    (z) => new Box3(new Vector3(11.72, storey - 0.05, z - 1.74), new Vector3(12.54, storey + 3.1, z + 1.74))
  )
  const dinerOpening = new Box3(new Vector3(-13.3, 0, dinerDoor - 1.66), new Vector3(-11.65, 3.12, dinerDoor + 1.66))
  hall.scene.onBeforeRender = (_, __, camera) => {
    const { x, y, z } = camera.position
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    const visible = openings.some((door) => {
      if (!frustum.intersectsBox(door)) return false
      if (x >= -13.3) return true
      // From inside the diner, the view to the opposite gallery must pass through its entry.
      const t = (-13.3 - x) / (12.54 - x)
      const low = z + t * (door.min.z - z)
      const high = z + ((-13.3 - x) / (11.72 - x)) * (door.max.z - z)
      return low < dinerDoor + 1.8 && high > dinerDoor - 1.8
    })
    // The diner's recessed entry also blocks very oblique views from the central aisle.
    const threshold = x <= -11.4 || Math.abs(z - dinerDoor) < 1.66 + Math.max(0, x + 11.71) * 2.29
    const seesDiner = threshold && frustum.intersectsBox(dinerOpening)
    lobby.visible = (x <= 13.5 || visible) && (x >= -13.5 || seesDiner)
    cafe.visible = x <= -11.4 || (seesDiner && (x <= -5.72 || y * 7.48 < (x + 13.2) * 4.56))
    const t = x < 5.72 ? (5.72 - x) / (11.72 - x) : 0
    const upperRay = y + t * (storey + 3.1 - y)
    const lowerRay = y + t * (storey - y)
    // The third-floor return stair opens a second line of sight down to the west portal.
    const throughStairwell = z < -12 && y > 2 * storey
    events.visible =
      x >= 11.3 || (lobby.visible && visible && upperRay >= storey && (lowerRay <= 2 * storey || throughStairwell))
  }
  return {
    scene: hall.scene,
    spawn: { x: -1.1, z: 19.28, yaw: 0.047, pitch: 0.21 },
    floor,
    canWalk,
    zone,
  }
}
