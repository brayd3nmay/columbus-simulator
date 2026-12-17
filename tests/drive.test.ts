import { test } from 'node:test'
import assert from 'node:assert/strict'
import { drive, gameLength } from '../src/landmarks/stadium/drive.ts'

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
