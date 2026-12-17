import { test } from 'node:test'
import assert from 'node:assert/strict'
import { drive, gameLength, replayClock, finalScore } from '../src/landmarks/stadium/drive.ts'
import { fieldSpawn, onField, worldPoint } from '../src/field.ts'

test('Michigan’s last three rushes reach the 27, 28 and 25 before time expires', () => {
  const series = [0, 15, 49, 85].map(t => {
    const { down, toGo, yard } = drive(t)
    return [down, toGo, yard]
  })
  assert.deepEqual(series, [[1, 10, 25], [2, 8, 27], [3, 7, 28], [4, 10, 25]])
  for (let t = 0; t < gameLength; t += .25) {
    const current = drive(t)
    assert.equal(current.remaining, Math.max(0, 105 - Math.floor(t)))
    assert.equal(current.yard + current.toGo, 35)
    assert.deepEqual(current, drive(t + gameLength))
  }
})

test('all displays follow the same score, clock, pause, play skips and final whistle', () => {
  const clock = replayClock()
  assert.deepEqual(finalScore, { ohioState: 45, michigan: 0 })
  clock.tick(4.5)
  assert.equal(clock.state.remaining, 101)
  clock.toggle()
  clock.tick(12)
  assert.equal(clock.elapsed, 4.5)
  clock.next()
  assert.equal(clock.state.down, 2)
  assert.equal(clock.state.sinceSnap, -2)
  assert.ok(!clock.paused)
  clock.next()
  assert.equal(clock.state.down, 3)
  clock.tick(30)
  assert.equal(clock.state.remaining, 0)
  clock.tick(8)
  assert.equal(clock.state.remaining, 105)
  clock.tick(92)
  clock.next()
  assert.equal(clock.elapsed, 0)
  clock.toggle()
  clock.reset()
  assert.ok(!clock.paused)
})

test('field spawn looks at the line and movement respects both posts and the players', () => {
  const { x, z, yaw } = fieldSpawn
  assert.ok(onField(x, z))
  const target = worldPoint(-.2, 23.3)
  assert.ok(Math.abs(Math.atan2(x - target.x, z - target.z) - yaw) < 1e-8)
  for (const end of [-1, 1]) {
    const post = worldPoint(0, end*56.8)
    assert.ok(!onField(post.x, post.z))
    const out = worldPoint(end*28.01, 0)
    assert.ok(!onField(out.x, out.z))
  }
  assert.ok(!onField(x, z, (u, v) => Math.hypot(u-.35, v-17) < .5))
})
