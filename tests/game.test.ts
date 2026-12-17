import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fieldSpawn, onField } from '../src/field.ts'
import { drive, gameLength, snaps } from '../src/landmarks/stadium/drive.ts'
import { Athlete, Football } from '../src/landmarks/stadium/game/poses.ts'
import { count, motion, passer, runner, spots } from '../src/landmarks/stadium/game/routes.ts'

const sample = motion()
const team = Array.from({ length: count }, (_, i) => new Athlete(i))
const ball = new Football()

function pose(time: number) {
  const clock = drive(time)
  const players = sample(clock.time)
  for (const p of team) p.pose(players[p.index], clock)
  ball.update(clock, team, players)
  return players
}

test('the three snaps, handoffs and new ball spots replay at the same positions after seeking', () => {
  for (const [i, snap] of snaps.entries()) {
    pose(snap)
    assert.deepEqual(ball.position.toArray(), [spots[i].x, .089, spots[i].z])
    pose(snap + .46)
    assert.ok(team[passer].chest.distanceTo(ball.position) < .47)
    pose(snap + 1.46)
    assert.ok(team[runner].chest.distanceTo(ball.position) < .39)
    const carry = ball.position.toArray()
    pose(snap + 10)
    assert.deepEqual(ball.position.toArray(), [spots[i + 1].x, .089, spots[i + 1].z])
    pose(snap + 1.46)
    assert.deepEqual(ball.position.toArray(), carry)
  }
})

test('players and officials clear the spectator spawn throughout the final drive', () => {
  let x = 0, z = 0
  onField(fieldSpawn.x, fieldSpawn.z, (u, v) => { x = u; z = v; return false })
  assert.equal(team.length, 22 + 8)
  const data = new Float32Array(15 * 16)
  for (let n = 0; n < gameLength * 16; n++) {
    const t = n / 16, players = pose(t)
    for (const a of team) {
      const s = players[a.index]
      assert.ok(s.speed < 9)
      for (const p of [a.center, a.chest, a.foot]) {
        assert.ok((x - p.x) ** 2 + (z - p.z) ** 2 > 1)
      }
      for (let j = a.index + 1; j < count; j++) {
        assert.ok(a.center.distanceToSquared(team[j].center) > .7 ** 2)
        assert.ok(a.chest.distanceToSquared(team[j].chest) > .5 ** 2)
      }
      if (n % 8 === 0) {
        a.arms(s, drive(t), ball.position, team)
        a.write(data, 0)
        assert.ok(data.every(Number.isFinite))
      }
    }
  }
})
