import { amberAt, halfLength, halfWidth, lane, pose, signalCycle, type Pass, type Pose, type Vehicle } from './lane.ts'

const point = (): Pose => ({ x: 0, z: 0, dx: 0, dz: 0 })
const passingSpeed = 5.8
const braking = 3.8
const minimumClearance = .72
const separation = .96 // room for the walker, side mirrors and a safety margin

// Use the actual oriented footprint of the car, including its overhang on
// corners. The minimum clearance is measured from a side or a bumper.
function clearance(car: Vehicle, p: Pose, x: number, z: number) {
  const u = x - p.x, v = z - p.z
  return Math.max(Math.abs(u * p.dx + v * p.dz) - halfLength(car),
    Math.abs(v * p.dx - u * p.dz) - halfWidth(car))
}

function separated(car: Vehicle, a: Pose, other: Vehicle, b: Pose, front = 2.8, side = .63) {
  const u = b.x - a.x, v = b.z - a.z
  const cos = Math.abs(a.dx * b.dx + a.dz * b.dz)
  const sin = Math.abs(a.dx * b.dz - a.dz * b.dx)
  return Math.abs(u * a.dx + v * a.dz) > halfLength(car) + halfLength(other) * cos + halfWidth(other) * sin + front ||
    Math.abs(v * a.dx - u * a.dz) > halfWidth(car) + halfWidth(other) * cos + halfLength(other) * sin + side
}

// Position of a neighbor accelerating or braking toward its current target.
function progress(car: Vehicle, time: number) {
  const target = Math.min(car.target, car.yieldSpeed)
  const a = target > car.speed ? 2.6 : -braking
  const t = Math.min(time, (target - car.speed) / a)
  return (car.speed + a * t * .5) * t + target * (time - t)
}

function arrival(speed: number, distance: number) {
  const a = speed < passingSpeed ? 2.6 : -5
  const t = (passingSpeed - speed) / a
  const ramp = (speed + passingSpeed) * t * .5
  if (distance >= ramp) return t + (distance - ramp) / passingSpeed
  return (Math.sqrt(speed * speed + 2 * a * distance) - speed) / a
}

interface Request {
  car: Vehicle
  entry: number
  last: number
  left: number
  right: number
}

export function pedestrianAvoidance(cars: Vehicle[]) {
  const p = point(), q = point()
  const nearby: Vehicle[] = []
  const requests: Request[] = []
  let x = 0, z = 0, vx = 0, vz = 0, lastX = Infinity, lastZ = Infinity
  let reaction = 0, stationary = 0, active = false

  function open(car: Vehicle, pass: Pass, time: number) {
    // Do not enter a borrowed lane if a changing light could leave us
    // stranded in it. Re-evaluate gaps when the queue starts moving again.
    let remaining = -car.at
    for (const e of car.route) {
      remaining += e.length
      if (e.phase === undefined) continue
      const room = remaining - e.stop - halfLength(car)
      if (room < 0) continue
      if (room > pass.end - car.distance) break
      if ((time + e.phase) % signalCycle + arrival(car.speed, room) >= amberAt) return false
    }
    let i = 0, at = car.at
    // Check both the outward steer and the return, including bumper
    // overhang at the curb and predicted gaps in crossing traffic.
    for (let d = 0; d <= pass.end - car.distance; d += 1.25) {
      while (i < car.route.length - 1 && at + d > car.route[i].length) at -= car.route[i++].length
      const e = car.route[i]
      pose(car, d, p, pass)
      const side = (p.z - e.a.z) * e.dx - (p.x - e.a.x) * e.dz
      const overhang = Math.abs(p.dx * e.dz - p.dz * e.dx) * halfLength(car)
      if (Math.abs(side) + halfWidth(car) + overhang + .08 > e.road.w / 2 ||
        clearance(car, p, x, z) < .84) return false

      const t = arrival(car.speed, d)
      for (const other of nearby) {
        if (other === car) continue
        // Following vehicles already yield to us, even if their previous
        // target speed would carry them into the space we are leaving.
        const u = other.x - car.x, v = other.z - car.z
        if (other.dx * car.dx + other.dz * car.dz > .92 && u * car.dx + v * car.dz < 0 &&
          Math.abs(v * car.dx - u * car.dz) < 1.4) continue
        const ahead = progress(other, t)
        if ((other.x - p.x) ** 2 + (other.z - p.z) ** 2 > (ahead + 14) ** 2) continue
        pose(other, ahead, q)
        if (!separated(car, p, other, q) && !separated(other, q, car, p)) return false
      }
    }
    return true
  }

  function decide(car: Vehicle) {
    // Allow a little variation through curves after a pass is approved.
    const margin = car.pass ? .78 : separation
    const width = halfWidth(car) + margin
    const length = halfLength(car) + margin
    // Anticipate somebody stepping out from the sidewalk. Test where the
    // walker will be as the front and rear bumpers reach the crossing.
    const cross = vz * car.dx - vx * car.dz
    const closing = car.speed - vx * car.dx - vz * car.dz
    if (Math.abs(cross) > .5 && closing > 0) {
      const ahead = (x - car.x) * car.dx + (z - car.z) * car.dz
      const side = (z - car.z) * car.dx - (x - car.x) * car.dz
      const from = Math.max(0, (ahead - length) / closing)
      const to = Math.min(1.3, (ahead + length) / closing)
      const a = side + cross * from, b = side + cross * to
      if (from < to && Math.min(a, b) < width && Math.max(a, b) > -width) {
        car.yieldSpeed = Math.min(car.yieldSpeed, Math.sqrt(2 * braking * Math.max(0, ahead - length - 2)))
      }
    }
    let first = Infinity, last = 0, left = Infinity, right = -Infinity
    // Sweep the lane through the pedestrian rather than extrapolating a
    // straight line. A walker beyond a bend or a junction still gets seen.
    for (let d = 0; d <= 70; d += 1.5) {
      pose(car, d, p)
      const u = x - p.x, v = z - p.z
      const forward = u * p.dx + v * p.dz
      const side = v * p.dx - u * p.dz
      if (Math.abs(forward) > length || Math.abs(side) > width + 3) continue
      first = Math.min(first, d)
      last = d
      left = Math.min(left, side - width)
      right = Math.max(right, side + width)
    }
    if (left >= 0 || right <= 0) return
    const entry = Math.max(0, first - 2)
    // Leave room to steer out once a gap opens. On a single narrow lane
    // there may be no way past, so pull up a few metres before the walker.
    let i = 0, at = car.at + first
    while (i < car.route.length - 1 && at > car.route[i].length) at -= car.route[i++].length
    const e = car.route[i], offset = e.lanes[lane(e, car)]
    const space = e.road.w / 2 - halfWidth(car) - .08
    const fits = Math.min(Math.abs(offset + left), Math.abs(offset + right)) <= space
    const stop = fits ? Math.max(0, entry - (car.shape === 2 ? 18 : 10)) : entry
    car.yieldSpeed = Math.min(car.yieldSpeed, Math.sqrt(2 * braking * stop), stop * 1.6)
    if (fits && !car.pass && stationary >= .2 && entry <= (car.shape === 2 ? 24 : 17) && car.target >= passingSpeed && car.speed <= 10) {
      requests.push({ car, entry, last, left, right })
    }
  }

  function tryPass({ car, entry, last, left, right }: Request, time: number) {
    const e = car.route[0]
    const laneOffset = e.lanes[lane(e, car)]
    // Prefer staying on our side of the centerline. On narrow two-way roads
    // borrow a portion of the opposite lane only during a safe gap.
    const cost = (shift: number) => Math.abs(shift) + (!e.road.one && shift + laneOffset < halfWidth(car) ? 3 : 0)
    for (const shift of cost(left) < cost(right) ? [left, right] : [right, left]) {
      if (entry < Math.abs(shift) * 3 || Math.abs(shift) > 3.7) continue
      const ramp = Math.max(11, Math.abs(shift) * (car.shape === 2 ? 8.5 : 6))
      const enter = car.distance + entry, clear = car.distance + last + 2
      const pass = { shift, start: Math.max(car.distance, enter - ramp), enter, clear, end: clear + ramp }
      if (!open(car, pass, time)) continue
      car.pass = pass
      car.yieldSpeed = passingSpeed
      break
    }
  }

  // Recheck committed passes as queues, merging traffic and signals change.
  // The trailing car yields. At a crossing let the vehicle farther into the
  // junction finish first and give the other time to slow smoothly.
  function protect(car: Vehicle, pass: Pass) {
    for (const other of nearby) {
      if (other === car) continue
      const range = 35 + other.speed * 3
      if ((car.x - other.x) ** 2 + (car.z - other.z) ** 2 > range * range) continue
      for (let t = .2; t <= 3; t += .2) {
        const a = progress(car, t), b = progress(other, t)
        pose(car, a, p)
        pose(other, b, q)
        if (separated(car, p, other, q, 1.2, .4) || separated(other, q, car, p, 1.2, .4)) continue
        const u = q.x - p.x, v = q.z - p.z
        const towards = u * p.dx + v * p.dz, against = -u * q.dx - v * q.dz
        // Never slow an oncoming vehicle into the gap we are waiting for.
        const oncoming = p.dx * q.dx + p.dz * q.dz < -.7
        const trailing = oncoming ? car.distance + a < pass.enter : towards > against
        const driver = trailing ? car : other
        const room = (trailing ? a : b) - halfLength(driver) - 1.5
        driver.yieldSpeed = Math.min(driver.yieldSpeed, Math.max(0, room / (t + .4)))
        break
      }
    }
  }

  function observe(dt: number, time: number, px: number, pz: number, walking: boolean) {
    // Ignore discontinuities from quick travel and switching cameras.
    const moving = active && dt > 0 && (px - x) ** 2 + (pz - z) ** 2 <= (15 * dt) ** 2
    vx = moving ? (px - x) / dt : 0
    vz = moving ? (pz - z) / dt : 0
    x = px
    z = pz
    reaction -= dt
    if (walking) {
      if ((x - lastX) ** 2 + (z - lastZ) ** 2 > .3 ** 2) {
        lastX = x
        lastZ = z
        stationary = reaction = 0
      }
      stationary += dt
      if (active && reaction > 0) return
    }
    active = walking
    for (const car of nearby) car.yieldSpeed = Infinity
    nearby.length = 0
    if (!walking) {
      stationary = 0
      return
    }
    reaction = .1
    for (const car of cars) {
      if ((car.x - x) ** 2 + (car.z - z) ** 2 < 180 ** 2) nearby.push(car)
    }
    requests.length = 0
    for (const car of nearby) {
      if ((car.x - x) ** 2 + (car.z - z) ** 2 > 76 ** 2) continue
      if (car.pass) car.yieldSpeed = passingSpeed
      decide(car)
    }
    // Resolve the whole queue's stopping distances before granting passes.
    // Earlier vehicles reserve their paths for later drivers to see.
    requests.sort((a, b) => a.entry - b.entry)
    for (const request of requests) tryPass(request, time)
    for (const car of nearby) if (car.pass) protect(car, car.pass)
  }

  function guard(car: Vehicle, dt: number) {
    // The walker can enter the road between decisions. Check substeps on
    // every frame, including during a lane change, before committing motion.
    const distance = (car.x - x) ** 2 + (car.z - z) ** 2
    if (distance > 90 ** 2) return
    // A newly entered pedestrian can force the front of a queue to brake
    // faster than the following drivers anticipated at their last decision.
    let along = -car.at
    for (const e of car.route) {
      for (const lead of e.occupants) {
        if (lead === car || lane(e, car) !== lane(e, lead) || along + lead.at <= 0) continue
        const gap = Math.max(0, along + lead.at - halfLength(car) - halfLength(lead) - .85)
        car.speed = Math.min(car.speed, Math.sqrt(lead.speed ** 2 + 12 * gap))
      }
      along += e.length
      if (along > 55) break
    }
    if (distance > 12 ** 2) return
    const step = car.speed * dt
    const n = Math.max(1, Math.ceil(step * 2))
    for (let i = 1; i <= n; ++i) {
      pose(car, step * i / n, p)
      if (clearance(car, p, x, z) < minimumClearance) {
        car.speed = 0
        break
      }
    }
  }

  // The walk controller queries before the next traffic update. The local
  // set includes off-camera cars. A new landing can be anywhere in the city.
  function occupied(px: number, pz: number) {
    const local = active && (px - x) ** 2 + (pz - z) ** 2 < 140 ** 2
    for (const car of local ? nearby : cars) {
      if ((car.x - px) ** 2 + (car.z - pz) ** 2 < 7 ** 2 && clearance(car, car, px, pz) < minimumClearance) return true
    }
    return false
  }

  return { observe, guard, occupied }
}
