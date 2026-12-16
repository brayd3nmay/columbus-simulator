import { halfLength as cityZ, halfWidth as cityX, random, type Road } from '../data.ts'
import { amberAt, halfLength, lane, pose, radius, redAt, signalCycle, type Edge, type Node, type Vehicle } from './lane.ts'
import { pedestrianAvoidance } from './avoidance.ts'

// Nominal travel speed (m/s) and initial separation (m per direction).
const profiles: Record<string, [number, number]> = {
  motorway: [26, 48], trunk: [20, 65], primary: [13, 77], secondary: [12, 95],
  tertiary: [11, 130], unclassified: [9, 265], residential: [8, 425], link: [12, 150],
}

export interface Junction {
  x: number
  z: number
  dx: number
  dz: number
  width: number
  one: boolean
  mastX: number
  mastZ: number
  across: number
  phase: number
  name: string
}

const alignment = (a: Edge, b: Edge) => a.dx * b.dx + a.dz * b.dz

const key = (x: number, z: number) => Math.round(x * 10) * 100000 + Math.round(z * 10)

// Skewed streets and lane changes move the far curb away from the nominal
// corner. Find the nearest clear spot on the same side of the intersection.
function mastPosition(e: Edge, across: number) {
  const { b, dx, dz } = e
  const nearby = new Set([...b.entries, ...b.exits])
  for (const edge of nearby) {
    for (const n of [edge.a, edge.b]) {
      if ((n.x - b.x) ** 2 + (n.z - b.z) ** 2 > 22 ** 2) continue
      for (const road of n.entries) nearby.add(road)
      for (const road of n.exits) nearby.add(road)
    }
  }
  const right = e.road.w * .5 + .92
  let mastX = right, mastZ = across + 1, best = -Infinity
  for (let ring = 0; ring <= 10; ++ring) {
    for (let u = -ring; u <= ring; ++u) {
      for (let v = -ring; v <= ring; ++v) {
        if (Math.max(Math.abs(u), Math.abs(v)) !== ring) continue
        const offset = right + .65 * u, forward = across + 1 + .65 * v
        if (offset < 3 || forward < 1) continue
        const x = b.x + dx * forward - dz * offset
        const z = b.z + dz * forward + dx * offset
        let clearance = Infinity
        for (const road of nearby) {
          const a = x - road.a.x, p = z - road.a.z
          const s = Math.max(0, Math.min(road.length, a * road.dx + p * road.dz))
          clearance = Math.min(clearance, Math.sqrt((a - s * road.dx) ** 2 + (p - s * road.dz) ** 2) - road.road.w * .5)
          if (clearance <= best) break
        }
        if (clearance <= best) continue
        best = clearance
        mastX = offset
        mastZ = forward
        if (best > .53) return { mastX, mastZ }
      }
    }
  }
  return { mastX, mastZ }
}

function network(roads: Road[], signalLocations: number[]) {
  const mapped = new Set<number>()
  for (let i = 0; i < signalLocations.length; i += 2) mapped.add(key(signalLocations[i], signalLocations[i + 1]))
  const junctions: Junction[] = []
  const nodes = new Map<number, Node>()
  const edges: Edge[] = []
  function node(x: number, z: number) {
    const id = key(x, z)
    let n = nodes.get(id)
    if (!n) {
      n = { x, z, exits: [], entries: [] }
      nodes.set(id, n)
    }
    return n
  }
  for (const road of roads) {
    const { p, w, kind, one } = road
    const profile = profiles[kind.endsWith('_link') ? 'link' : kind]
    if (!profile || w < 3 || p.length < 4) continue
    const [limit, spacing] = profile
    const count = Math.max(one ? 1 : 2, Math.round(w / 3.3))
    // Offsets are measured to the vehicle's right. Leave center turn lanes free.
    const lanes = Array.from({ length: one ? count : count >> 1 },
      (_, i) => w * ((one ? 0 : Math.ceil(count / 2)) + i + .5) / count - w / 2)

    function connect(a: Node, b: Node) {
      const length = Math.hypot(b.x - a.x, b.z - a.z)
      if (length < .1 || a.exits.some(e => e.b === b)) return
      const edge: Edge = {
        a, b, length, dx: (b.x - a.x) / length, dz: (b.z - a.z) / length,
        limit, spacing, road, stop: 6, lanes, onward: [], occupants: [],
      }
      a.exits.push(edge)
      b.entries.push(edge)
      edges.push(edge)
    }

    let a = node(p[0], p[1])
    for (let i = 2; i < p.length; i += 2) {
      const b = node(p[i], p[i + 1])
      connect(a, b)
      if (!one) connect(b, a)
      a = b
    }
  }
  for (const { entries, exits, x, z } of nodes.values()) {
    const axis = entries[0]
    const crossing = exits.length >= 2 && entries.some(e => Math.abs(alignment(axis, e)) < .72)
    const signal = (crossing || mapped.has(key(x, z))) && entries.every(e => e.limit <= 13)
    const marked = mapped.size ? mapped.has(key(x, z)) : entries.filter(e => e.limit >= 11).length >= 3
    for (const e of entries) {
      e.onward = exits.filter(t => t.b !== e.a && alignment(e, t) > -.78)
        .sort((s, t) => alignment(e, t) - alignment(e, s))
      if (signal) {
        // Opposing traffic shares a green phase. Stagger neighboring intersections.
        e.phase = (x + z) * .058 + 1000 + (Math.abs(alignment(axis, e)) < .72 ? signalCycle / 2 : 0)
        if (marked) {
          const cross = [...entries, ...exits].filter(t => Math.abs(alignment(e, t)) < .72)
            .sort((s, t) => t.road.w - s.road.w)[0]?.road
          const across = (cross?.w ?? 6) / 2
          e.stop = across + 4.8
          junctions.push({
            x, z, dx: e.dx, dz: e.dz, phase: e.phase, width: e.road.w, one: e.road.one,
            across, name: cross?.name ?? '', ...mastPosition(e, across),
          })
        }
      }
    }
  }
  // Prune dead ends backwards so cars are not continually respawning on a
  // short spur. Routes ending at the outskirts still carry outbound traffic.
  const inland = (e: Edge) => Math.abs(e.b.x) < cityX - 1 && Math.abs(e.b.z) < cityZ - 1
  const dead = edges.filter(e => !e.onward.length && inland(e))
  for (const e of dead) {
    for (const prev of e.a.entries) {
      const index = prev.onward.indexOf(e)
      if (index < 0) continue
      prev.onward.splice(index, 1)
      if (!prev.onward.length && inland(prev)) dead.push(prev)
    }
  }
  return { edges, junctions }
}

function follow(car: Vehicle, leader: Vehicle, distance: number) {
  const room = Math.max(0, distance - halfLength(car) - halfLength(leader) - 2)
  return Math.min(Math.sqrt(leader.speed ** 2 + 7 * room), room * 1.12)
}

function approach(car: Vehicle, time: number) {
  let target = car.route[0].limit * car.pace
  let d = -car.at
  car.turn = 0
  for (let i = 0; i < car.route.length && d < 75; ++i) {
    const e = car.route[i]
    for (const other of e.occupants) {
      const gap = d + other.at
      if (gap <= 0 || other === car || lane(e, other) !== lane(e, car)) continue
      target = Math.min(target, follow(car, other, gap))
    }
    d += e.length
    if (e.phase !== undefined) {
      const phase = (time + e.phase) % signalCycle
      const room = d - e.stop - halfLength(car)
      // Start braking at amber unless already committed to crossing the junction.
      if (room >= 0 && (phase >= redAt || (phase >= amberAt && room >= car.speed ** 2 / 11))) {
        target = Math.min(target, Math.sqrt(room * 7), room * 1.4)
      }
    }
    const next = car.route[i + 1]
    if (!next) continue
    if (alignment(e, next) < .8) {
      target = Math.min(target, Math.sqrt(22 + 6 * d))
      if (d < 27 && !car.turn && e.b.entries.length > 1) car.turn = Math.sign(e.dx * next.dz - e.dz * next.dx)
    }
    // Yield to traffic closer to the same merge point, including lane drops.
    if (e.b.entries.length > 1 || e.lanes.length > next.lanes.length) {
      for (const approach of e.b.entries) {
        for (const other of approach.occupants) {
          if (other === car || other.route[1] !== next || lane(next, other) !== lane(next, car)) continue
          const gap = d - (approach.length - other.at)
          if (gap > 0) target = Math.min(target, follow(car, other, gap))
        }
      }
    }
  }
  car.target = target
}

export function createFlow(roads: Road[], signalLocations: number[] = []) {
  const { edges, junctions } = network(roads, signalLocations)
  const rng = random(113)
  const entrances = edges.filter(e => e.onward.length && (Math.abs(e.a.x) > cityX - 1 || Math.abs(e.a.z) > cityZ - 1))
  const cars: Vehicle[] = []

  function extend(car: Vehicle) {
    let remaining = -car.at
    for (const edge of car.route) remaining += edge.length
    while (remaining < 80 || car.route.length < 2) {
      const choices = car.route[car.route.length - 1].onward
      if (!choices.length) break
      const e = choices.length > 1 && rng() < .13 ? choices[1 + Math.floor(rng() * (choices.length - 1))] : choices[0]
      car.route.push(e)
      remaining += e.length
    }
  }

  for (const e of edges) {
    if (!e.onward.length) continue
    for (let at = e.spacing * rng(); at < e.length; at += e.spacing) {
      const type = rng()
      const shape = type < .043 && e.limit >= 11 ? 2 : type < .43 ? 1 : 0
      const pace = .86 + rng() * .19
      const speed = e.limit * pace
      const car: Vehicle = {
        x: 0, z: 0, dx: 0, dz: 0, shape, pace, at, speed, yieldSpeed: Infinity, distance: at, turn: 0, target: speed,
        lane: Math.floor(rng() * e.lanes.length), paint: rng(),
        age: rng() * 90, reaction: rng() * .12, trail: [], origin: e, route: [e],
      }
      extend(car)
      pose(car)
      cars.push(car)
      e.occupants.push(car)
    }
  }

  for (const car of cars) {
    approach(car, 0)
    car.speed = Math.min(car.speed, car.target)
  }

  const walker = pedestrianAvoidance(cars)
  let time = 0
  function advance(dt: number, cameraX: number, cameraZ: number, walking = false) {
    time += dt
    walker.observe(dt, time, cameraX, cameraZ, walking)
    for (const car of cars) {
      car.reaction -= dt
      if (car.reaction <= 0) {
        extend(car)
        approach(car, time)
        car.reaction += .12
      }
      const change = Math.min(car.target, car.yieldSpeed) - car.speed
      const braking = Math.max(5, -1.45 * change)
      car.speed += Math.max(-braking * dt, Math.min(2.6 * dt, change))
      if (walking) walker.guard(car, dt)
      car.age += dt
      car.distance += car.speed * dt
      car.at += car.speed * dt
      while (car.at >= car.route[0].length) {
        const edge = car.route.shift()!
        edge.occupants.splice(edge.occupants.indexOf(car), 1)
        car.at -= edge.length
        car.trail.unshift(edge)
        let covered = 0
        for (let i = 0; i < car.trail.length; ++i) {
          covered += car.trail[i].length
          if (covered >= radius) {
            car.trail.length = i + 1
            break
          }
        }
        // Refresh distant vehicles to keep traffic flowing onto the map at the edges.
        const remote = (car.origin.a.x - cameraX) ** 2 + (car.origin.a.z - cameraZ) ** 2 > 1500 ** 2
        if (!car.route.length || (remote && car.age > 150 &&
          (car.x - cameraX) ** 2 + (car.z - cameraZ) ** 2 > 1500 ** 2)) {
          let spawn = car.origin
          car.at = spawn.length * rng()
          for (let i = 0; i < 8 && entrances.length; ++i) {
            if ((remote || i > 0) && !spawn.occupants.some(v => Math.abs(car.at - v.at) < 16)) break
            spawn = entrances[Math.floor(rng() * entrances.length)]
            car.at = spawn.length * rng()
          }
          car.trail.length = car.route.length = 0
          car.route.push(spawn)
          car.speed = car.target = spawn.limit * car.pace
          car.age = 0
          car.pass = undefined
        }
        car.route[0].occupants.push(car)
        extend(car)
        if (car.age === 0) {
          approach(car, time)
          car.speed = Math.min(car.speed, car.target)
        }
      }
      if (car.pass && car.distance >= car.pass.end) car.pass = undefined
      pose(car)
    }
    return time
  }
  return { cars, advance, junctions, occupied: walker.occupied }
}
