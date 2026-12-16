import type { Road } from '../data.ts'

export const signalCycle = 24
export const amberAt = 7.9
export const redAt = 10

export interface Node {
  x: number
  z: number
  exits: Edge[]
  entries: Edge[]
}

export interface Edge {
  a: Node
  b: Node
  dx: number
  dz: number
  length: number
  limit: number
  spacing: number
  road: Road
  stop: number
  lanes: number[]
  onward: Edge[]
  occupants: Vehicle[]
  phase?: number
}

export interface Pass {
  start: number
  enter: number
  clear: number
  end: number
  shift: number
}

export interface Pose {
  x: number
  z: number
  dx: number
  dz: number
}

export interface Vehicle extends Pose {
  pass?: Pass
  yieldSpeed: number
  shape: number
  paint: number
  lane: number
  speed: number
  distance: number
  turn: number
  target: number
  at: number
  age: number
  pace: number
  origin: Edge
  reaction: number
  trail: Edge[]
  route: Edge[]
}

export const lane = (e: Edge, car: Vehicle) => Math.min(e.lanes.length - 1, car.lane)
export const halfWidth = (car: Vehicle) => car.shape === 2 ? 1.24 : car.shape === 1 ? .98 : .9
export const halfLength = (car: Vehicle) => car.shape === 2 ? 4.9 : 2.4

// Average the lane over a short interval of travel. Weighting by length
// smooths bends and lane changes even where OSM has many tiny segments.
export const radius = 7
export function pose(car: Vehicle, ahead = 0, out: Pose = car, pass = car.pass) {
  let i = 0, start = car.at + ahead - radius
  while (i < car.route.length - 1 && start >= car.route[i].length) start -= car.route[i++].length
  while (start < 0 && -i < car.trail.length) {
    start += car.trail[-i].length
    --i
  }
  let x = 0, z = 0, dx = 0, dz = 0, remaining = 2 * radius
  while (remaining > .0001) {
    const e = i < 0 ? car.trail[-i - 1] : car.route[i]
    const span = i < car.route.length - 1 ? Math.min(remaining, e.length - start) : remaining
    const distance = start + span * .5
    const side = e.lanes[lane(e, car)]
    x += (e.a.x + distance * e.dx - side * e.dz) * span
    z += (e.a.z + distance * e.dz + side * e.dx) * span
    dx += e.dx * span
    dz += e.dz * span
    remaining -= span
    start = 0
    ++i
  }
  const inv = 1 / (Math.sqrt(dx * dx + dz * dz) || 1)
  out.dx = dx * inv
  out.dz = dz * inv
  out.x = x / (2 * radius)
  out.z = z / (2 * radius)

  if (pass) {
    // A cubic eases into the gap, holds until the rear bumper clears, then
    // rejoins the lane. Its derivative turns the body into each lane change.
    const at = car.distance + ahead
    const returning = at > pass.clear
    const span = returning ? pass.clear - pass.end : pass.enter - pass.start
    const t = Math.max(0, Math.min(1, (at - (returning ? pass.end : pass.start)) / span))
    const offset = pass.shift * t * t * (3 - 2 * t)
    const slope = pass.shift * 6 * t * (1 - t) / span
    out.x -= out.dz * offset
    out.z += out.dx * offset
    const scale = 1 / Math.sqrt(1 + slope * slope)
    const forward = out.dx
    out.dx = (forward - out.dz * slope) * scale
    out.dz = (out.dz + forward * slope) * scale
  }
}
