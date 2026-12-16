import type { Interior } from './types'
import { Architecture, PI } from './rotunda/architecture'
import { gallery } from './rotunda/gallery'
import { marbleFloor } from './rotunda/marble'
import { buildDome } from './rotunda/dome'
import { vestibules, walkingHeight, flightStart, flightEnd, galleryLevel, hallEnd } from './rotunda/vestibules'
import { atrium } from './rotunda/atrium'

// Visitor plan and Rotunda measurements from the Capitol Square Review
// and Advisory Board. Only the public halls and Atrium are represented.
// https://www.ohiostatehouse.org/Assets/Files/1000075.pdf
// https://www.ohiostatehouse.org/about/capitol-square/statehouse/rotunda
// https://www.ohiostatehouse.org/galleries/media/rotunda-floor-ohio-statehouse-102653
// https://www.ohiostatehouse.org/galleries/media/rotunda-dome-ohio-statehouse-102652
function floor(x: number, z: number, y = 0) {
  if (x >= 13.5) return walkingHeight(x)
  const depth = Math.max(Math.abs(x), Math.abs(z))
  const offset = Math.min(Math.abs(x), Math.abs(z))
  if (offset < 1.75 && y < galleryLevel - 0.55) return 0
  return galleryLevel * Math.max(0, Math.min(1, (depth - flightStart) / (flightEnd - flightStart)))
}

function canWalk(x: number, z: number, y = 0) {
  const a = Math.abs(x),
    b = Math.abs(z)
  if (x * x + z * z < 9.03 ** 2) return true
  if (x < 13.5) {
    const depth = Math.max(a, b),
      offset = Math.min(a, b)
    if (depth > hallEnd - 0.86 || offset > 2.93) return false
    if (depth < 13.84) return offset < 1.42
    if (depth < flightStart - 0.48) return true
    if (offset < 1.42 && y < 0.48) return true
    if (depth > flightEnd + 0.34 && y > galleryLevel - 0.48) return true
    return offset > 2.14 && Math.abs(floor(x, z, y) - y) < 0.52
  }
  if (b < 1.42 && x < 24) return true
  if (x > 18.28 && x < 24 && b < 2.75) return true
  if (x < 23.92 || x > 43.67 || b > 17.37) return false
  if (Math.abs(x - 26.85) < 1.23 && Math.abs((b % 4.5) - 2.25) < 1.23) return false
  if (Math.hypot(x - 28.9, b - 15.75) < 0.84) return false
  if (Math.abs(x - 34) < 2.9 && b > 16.67) return false
  if (x > 42.38 && b < 3.97) return false
  return true
}

function zone(x: number, z: number, y = 0) {
  if (y > galleryLevel - 0.1) return 'Upper Gallery'
  if (x > 23) return 'Atrium'
  if (x > 9.76) return 'East Stair Hall'
  if (x < -9.76) return 'West Stair Hall'
  if (Math.abs(z) > 9.76) return z < 0 ? 'North Hall' : 'South Hall'
  if (x > 3 && z < -3) return 'Perry’s Victory'
  if (x < -3 && z > 3) return 'Lincoln–Vicksburg Memorial'
  return 'Rotunda'
}

export function createInterior(): Interior {
  const b = new Architecture()
  buildDome(b)
  gallery(b)
  vestibules(b)
  atrium(b)
  b.scene.add(marbleFloor())
  return {
    scene: b.finish(),
    spawn: { x: -8.49, z: 0, yaw: -PI / 2, pitch: 0.195 },
    floor,
    canWalk,
    zone,
  }
}
