import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createFlow } from '../src/traffic/flow.ts'
import { halfLength, halfWidth, pose, type Vehicle } from '../src/traffic/lane.ts'

type Start = { x: number, west?: boolean, lane?: number, shape?: number, speed?: number }

// Use real route construction, but put drivers at deterministic distances.
function street(starts: Start[], w = 6.6, one = false, signal = false) {
  const p = signal ? [-3072, 0, 0, 0, 3072, 0] : [-3072, 0, -1200, 0, 1200, 0, 3072, 0]
  const flow = createFlow([{ p, w, one, kind: 'primary', bridge: false }], signal ? [0, 0] : [])
  const seeds = flow.cars.splice(0)
  for (const c of seeds) c.route[0].occupants.length = 0
  for (const { x, west, lane = 0, shape = 0, speed = 13 } of starts) {
    const seed = seeds.find(c => c.dx === (west ? -1 : 1) && c.route[0].length > 2000)!
    const at = (x - seed.route[0].a.x) * seed.dx
    const car = { ...seed, route: [...seed.route], trail: [], at, distance: at, lane, shape, speed, target: speed, reaction: 0 }
    pose(car)
    car.route[0].occupants.push(car)
    flow.cars.push(car)
  }
  return flow
}

function clearance(c: Vehicle, z: number) {
  const u = -c.x, v = z - c.z
  return Math.max(Math.abs(u * c.dx + v * c.dz) - halfLength(c), Math.abs(v * c.dx - u * c.dz) - halfWidth(c))
}

test('drivers steer around a standing walker, stay on the road and return smoothly', () => {
  for (const dt of [.1, 1 / 60]) for (const shape of [0, 1, 2]) {
    const sim = street([{ x: -60, shape }])
    const [car] = sim.cars
    const z = car.z
    let shift = 0
    for (let t = 0; t < 14; t += dt) {
      const prev = car.z
      sim.advance(dt, 0, z, true)
      shift = Math.max(shift, Math.abs(car.z - z))
      assert.ok(clearance(car, z) > .8)
      assert.ok(Math.abs(prev - car.z) < 2.5 * dt)
      assert.ok(Math.abs(car.z) + halfWidth(car) + Math.abs(car.dz) * halfLength(car) < 3.3)
    }
    assert.ok(shift > 1.8 && car.x > 20 && car.speed > 8)
    assert.ok(Math.abs(car.z - z) < .01)
  }
})

test('the driver waits for oncoming or overtaking traffic before borrowing its lane', () => {
  for (const west of [true, false]) {
    const sim = street([{ x: -55 }, { x: west ? 90 : -95, lane: west ? 0 : 1, west }], 6.6, !west)
    const [car, other] = sim.cars
    const z = car.z
    let waited = false
    for (let i = 0; i < 200; ++i) {
      sim.advance(.1, 0, z, true)
      if (car.speed < 1) waited = true
      if (Math.abs(other.x - car.x) < 4.8) {
        assert.ok(Math.abs(other.z - car.z) > 1.8 + 2.4 * Math.abs(car.dz))
      }
      assert.ok(clearance(car, z) > .8)
    }
    assert.ok(waited && car.x > 20)
  }
})

test('a blocked single lane queues and releases after the walker steps aside', () => {
  const sim = street([{ x: -55 }, { x: -70 }, { x: -85 }], 3.3, true)
  for (let i = 0; i < 140; ++i) {
    sim.advance(.1, 0, 0, true)
    for (let j = 1; j < sim.cars.length; ++j) assert.ok(sim.cars[j - 1].x - sim.cars[j].x > 5.5)
  }
  assert.ok(sim.cars.every(c => c.speed < .1 && c.x < -3 && !c.pass))
  for (let i = 0; i < 110; ++i) sim.advance(.1, 0, 4, true)
  assert.ok(sim.cars.every(c => c.x > 0))
})

test('a red light and an adjacent queue delay the pass until a safe gap opens', () => {
  const sim = street([{ x: -55 }, { x: -57, lane: 1 }], 6.6, true, true)
  const [car, other] = sim.cars
  const z = car.z
  for (let i = 0; i < 220; ++i) {
    const time = sim.advance(.1, 0, z, true)
    if (time < 7.9) assert.ok(car.x < 0 && !car.pass)
    assert.ok(clearance(car, z) > .8)
    assert.ok(Math.abs(car.x - other.x) > 5 || Math.abs(car.z - other.z) > 1.8)
  }
  assert.ok(car.x > 20 && other.x > car.x)
})

test('a sudden step in front of a fast vehicle triggers an emergency stop only in walk mode', () => {
  const sim = street([{ x: -7, shape: 2, speed: 25 }])
  const [car] = sim.cars
  const z = car.z
  for (let i = 0; i < 15; ++i) {
    sim.advance(.1, 0, z, true)
    assert.ok(clearance(car, z) >= .7)
  }
  assert.equal(car.speed, 0)
  assert.ok(sim.occupied(car.x + 4.9, z))
  assert.ok(!sim.occupied(0, z))
  assert.ok(!sim.occupied(car.x, z + 2.2))
  for (let i = 0; i < 50; ++i) sim.advance(.1, 0, z)
  assert.ok(car.x > 0 && !car.pass)
})

test('approaching traffic anticipates a moving crossing and waits for the walker to clear', () => {
  const sim = street([{ x: -20 }])
  const [car] = sim.cars
  for (let i = 0; i < 50; ++i) {
    const z = 9.5 - .54 * Math.min(i, 33)
    assert.ok(!sim.occupied(0, z))
    sim.advance(.1, 0, z, true)
    assert.ok(clearance(car, z) > 1)
    if (i === 9) assert.ok(car.speed < 10) // walker is still outside the lane
  }
  assert.ok(car.x > 10 && !car.pass)
})
