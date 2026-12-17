import { gameLength, snaps } from '../drive.ts'

// Field metres, Michigan attacking toward -z. Paths between the three recorded
// ball spots are original choreography. Each play is relative to its snap.
export const spots = [[0, 25], [-1.1, 27], [-6.1, 28], [-5.25, 25]]
  .map(([x, yard]) => ({ x, z: (50 - yard) * .9144 }))
export const contact = [2.26, 2.67, 1.68]
export const count = 30
export const official = 23
export const runner = 10
export const passer = 9
export const pi = Math.PI
const sampleRate = 16
const frames = gameLength * sampleRate + 1
export const mix = (a: number, b: number, f: number) => a + (b - a) * f
export function smooth(a: number, b: number, t: number) {
  const f = Math.min(1, Math.max(0, (t - a) / (b - a)))
  return f * f * (3 - 2 * f)
}
export const tackling = (i: number, p: number) =>
  i === (p === 0 ? 15 : p === 1 ? 17 : 12) || (p === 2 && i === 16)
export const front = (i: number) => i < 6 || (i >= 11 && i <= 14)
const angle = (x: number, z: number) => Math.atan2(x, z)
const turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

type Frame = { t: number, x: number, z: number, yaw: number }
type Mark = [x: number, z: number, yaw: number]
type Route = [time: number, ...Mark][]
export type State = { x: number, z: number, yaw: number, phase: number, speed: number, vx: number, vz: number }

// Keep the officiating crew clear of the wide receivers. The center judge
// comes in to return the ball, the two wings pinch in to mark forward progress.
function formation(i: number, p: number): Mark {
  const side = i % 2 ? -1 : 1
  const x = spots[p].x
  const wide = (side < 0 ? -17 : 16) - .68 * x
  if (i === 0) return [0, .78, pi]
  if (i <= 2) return [side * 1.24, .97, pi - side * .07]
  if (i <= 4) return [side * 2.52, 1.1, pi - side * .1]
  if (i === 5) return [3.84, .94, pi - .12]
  if (i === 6) return [-7.3 - .25 * x, 1.8, pi + .12]
  if (i <= 8) return [wide, i === 7 ? .66 : 1.62, pi + side * .14]
  if (i === passer) return [0, 4.63, pi]
  if (i === runner) return [-1.76, 5.38, pi - .23]
  if (i <= 12) return [side * (i === 11 ? 1.38 : .53), -.84, side * -.11]
  if (i <= 14) return [side * (i === 13 ? 3.29 : 3.86), -.95, -side * .34]
  if (i <= 16) return [side * (i === 16 && p === 1 ? 3.02 : 2.05), -4.11, -side * .22]
  if (i === 17) return [-6.2 - .22 * x, -3.19, .44]
  if (i <= 19) {
    const sx = (i === 18 ? -17 : 16) - .68 * x
    return [sx * .97, -4.53, side * .61]
  }
  if (i <= 21) return [-side * 7.22 - .45 * x, -11.7 - (i % 2), side * .39]
  if (i <= 23) return [side * 6.53, 11.25, pi + side * .52]
  if (i <= 25) return [side * 24.65 - x, 0, -side * pi / 2]
  if (i <= 27) return [side * 24.25 - x, -17, -side * .94]
  if (i === 28) return [3.04, -7.25, -.3]
  return [-.6, -21, 0]
}

function routes(i: number, p: number): Frame[] {
  const o = spots[p], end = spots[p + 1]
  const [x, z, face] = formation(i, p)
  const hit = contact[p]
  const stopX = p === 1 ? -5.82 : end.x - o.x
  const stopZ = end.z - o.z
  const finish = p === 1 ? pi + .93 : p === 0 ? pi + .08 : pi - .17
  // The ball, carried under the runner's arm, leads his hips on the fall.
  const hx = stopX - Math.sin(finish) * .64
  const hz = stopZ - Math.cos(finish) * .64
  const path: Route = []
  const play = (...keys: Route) => path.push(...keys)
  const release = hit + 1.31 + (i % 4) * .12
  const side = Math.sign(x) || 1
  if (p > 0 && i < 22) {
    const [u, v] = huddle(i)
    const a = angle(x - u, z - v)
    const depart = -15 + (i % 4) * .75
    const set = -6.2 + (i % 5) * .43
    play([depart, u, v, a], [set - 1.2, mix(u, x, .92), mix(v, z, .92), a],
      [set, x, z, face])
  } else if (p === 0 && i < 22) {
    play([-4, x, z, face])
  } else {
    play([p === 0 ? -4 : -16, x, z, face])
  }
  play([0, x, z, face])

  if (i === passer) {
    play([.38, .01, 4.71, pi], [.91, -.12, 4.58, -1.97], [1.25, -.08, 4.45, -2.16],
      [1.76, .9, 4.41, 1.81], [2.75, 3.31, 4.04, 2.32], [4, 4.59, 3.71, -2.19],
      [6, 4.32, 3.75, -2.16])
  } else if (i === runner) {
    play([.32, -1.68, 5.23, pi - .56], [.94, -1.13, 4.37, pi - .3],
      [1.21, -1.01, 3.76, p === 1 ? -2.48 : p === 2 ? 2.32 : -pi])
    if (p === 1) play([1.91, -3.14, 1.72, -2.31])
    if (p === 0) play([1.83, -1.11, 1.15, -pi])
    play([hit, hx - .75 * Math.sin(finish), hz - .75 * Math.cos(finish), finish],
      [hit + .48, hx, hz, finish], [hit + 1.53, hx, hz, finish],
      [5.1, hx - .061, hz + .037, finish], [5.98, hx - .35, hz + .08, -.97],
      [6.71, hx - .35, hz + .08, -1.45])
  } else if (tackling(i, p)) {
    const right = i === 16
    const dir = right ? 1 : -1
    const a = right ? -.998 : p === 1 ? .86 : .973
    const tx = hx + (p === 1 ? -.421 : dir * 1.06)
    const tz = hz - (p === 1 ? 1.069 : .203)
    if (i === 15) play([.69, -1.83, -3.71, .08], [1.61, -1.45, -2.88, -.12])
    if (i === 17) play([.9, -6.64, -2.53, .55], [1.85, -6.39, -.98, .48])
    if (i === 12) play([.49, .06, -.33, -.65], [1.15, -.32, 1.1, .22])
    if (i === 16) play([.58, 1.83, -2.34, -.28], [1.16, 1.04, .85, -.12])
    play([hit, tx - .24 * Math.sin(finish), tz - .063, a * .52],
      [hit + .51, tx, tz, a],
      [hit + 1.4, tx, tz, a],
      [5.63, tx + dir * .41, tz - .85, a * .61], [6.58, tx + dir * .54, tz - 1.31, 0])
  } else if (i < 6 || (i >= 11 && i <= 16)) {
    // Guards and tackles wash the rush to each side of the running lane.
    // On third down a tackle splits the line and the backside linebacker fills.
    const pairs = p === 0 ? [1, 0, 3, 5, -1, 2]
      : p === 1 ? [1, 2, 3, 5, 0, 4] : [0, -1, 3, 5, 1, -1]
    const defense = i >= 11
    const pair = defense ? pairs[i - 11] : i
    const blocker = pairs.indexOf(pair)
    const y = defense ? 0 : pi
    const bx = [[.46, -1.73, 1.69, -3.3, 2.83, 4.16], [-.18, -1.3, 1.1, -2.5, 2.39, 3.79],
      [.55, -1.66, 1.81, -2.94, 2.95, 4.12]][p][pair]
    const ex = [[.36, -2.41, 1.83, -3.9, 3.12, 4.6], [-.78, -1.85, .53, -3.03, 1.82, 3.1],
      [1.13, -1.77, 2.19, -3.54, 3.39, 4.67]][p][pair]
    const ez = [[-.57, -.62, -1.98, .3, -1.51, -.62], [-.37, -.17, -1.21, .04, -1.36, .51],
      [-.58, -1.25, -.94, .51, -.17, .42]][p][pair]
    const engaged = blocker >= 0
    const depth = defense ? -.61 : .61
    const tilt = Math.sign(ex - bx) * .34
    const jam = blocker >= 4 ? 1.26 : .49
    play([jam, bx, (blocker >= 4 ? -1 : 0) + depth, y],
      [hit, ex - depth * tilt, ez + depth, y - tilt],
      [release, ex - depth * tilt + .11 * side, ez + depth * 1.38, y - tilt],
      [5.9, ex + .17 * side, ez + (engaged && i !== 16 ? 3.1 : 2) * depth, angle(hx - ex, hz - ez - depth)])
  } else if (i < 22) {
    const receiver = i <= 8, slot = i === 6, safety = i >= 20
    const press = i === 17
    const crossed = p === 1 && (slot || i === 20)
    const tx = crossed ? -8.31 : slot || press ? -6.1 - .25 * o.x
      : safety ? side * 4 - .12 * o.x : (side < 0 ? -15 : 14) - .66 * o.x
    const tz = (crossed ? -4.63 : safety ? -6.21 : slot || press ? -3.5 : -6.7) + (receiver ? .62 : -.62)
    const a = receiver ? pi + .25 * side : -.25 * side
    play([.62, mix(x, tx, .19), z + (receiver ? -1.54 : safety ? -.42 : -.8), a],
      [2.12, tx, tz, a], [release, tx - side * .78, tz - .22, angle(hx - tx, hz - tz)],
      [6.1, tx - side * 1.64, tz + .53, angle(hx - tx, hz - tz)])
  } else if (i === official) {
    play([1, x, z, face], [3.84, hx - 3.11, hz + 4.15, 2.69],
      [5.98, hx - 1.38, hz + .16, 1.71], [6.6, hx - 1.38, hz + .16, 1.71],
      [8.18, end.x - o.x - .67, stopZ, 1.57], [9.48, end.x - o.x - .67, stopZ, 1.57])
  } else {
    const wing = i === 24 || i === 25
    const ex = wing ? side * 16.3 - o.x : x + (hx - x) * .25
    const ez = wing ? stopZ : z * .72 + stopZ
    const a = angle(stopX - ex, stopZ - ez)
    play([1, x, z, face], [4.96, ex, ez, a], [7.46, ex, ez, a])
  }

  const [t, u, v] = path[path.length - 1]
  if (p === 2) {
    // The clock runs out. The two teams drift toward the sidelines.
    const home = i >= 11 && i < 22
    const d = home ? -1 : 1
    const [a, b] = i < 22 ? huddle(i) : [u + 2.3, v]
    const sx = i < 22 ? (home ? -5 : 6) + a * 1.13 + (i === 8 ? 3 : 0) : a
    const sz = i < 22 ? (home ? -2 : 1) + b * 1.12 : b
    const ex = i < 22 ? d * (15 + i % 5) - o.x : Math.max(-14, Math.min(14, sx * .81))
    const ez = i < 22 ? sz - (i % 4) * 3.51 : sz - 4.7
    const yaw = angle(sx - u, sz - v)
    play([t + .8, u, v, yaw], [17 + i % 6, sx, sz, yaw],
      [22 + i % 4, sx, sz, angle(ex - sx, ez - sz)], [36, ex, ez, d * 1.58])
  } else {
    const [a, b, look] = i < 22 ? huddle(i) : formation(i, p + 1)
    const sx = end.x - o.x + a, sz = stopZ + b
    const yaw = angle(sx - u, sz - v)
    const finishTime = 13.4 + (i % 4) * .53
    play([t + .66, u, v, yaw])
    if (i === 16 && p === 1) play([8.8, -.88, -2.07, yaw])
    play([finishTime - .7, mix(u, sx, .93), mix(v, sz, .93), yaw],
      [finishTime, sx, sz, look])
  }
  return path.map(([t, x, z, yaw]) => ({ t: t + snaps[p], x: x + o.x, z: z + o.z, yaw }))
}

function huddle(i: number): Mark {
  const a = (i - 9) * 2 * pi / 11
  if (i < 11) return [Math.sin(a) * 2.07, 7.74 + Math.cos(a) * 2.07, a + pi]
  if (i === 16) return [3.43, -4.84, -.41]
  const [x, z, look] = formation(i, 0)
  return [x * .66, z * .61 - 2.7, look * .7]
}

// A monotone cubic avoids overshooting the ball spots, yet permits continuous
// acceleration through the handoff. Bake once so scrubbing never changes a play.
function interpolate(frames: Frame[], j: number, t: number, axis: 'x' | 'z') {
  const a = frames[j], b = frames[j + 1]
  function slope(k: number) {
    const l = frames[k], r = frames[k + 1]
    return l && r ? (r[axis] - l[axis]) / (r.t - l.t) : 0
  }
  function tangent(k: number) {
    const x = slope(k), y = slope(k - 1)
    return x * y > 0 ? 2 * x * y / (x + y) : 0
  }
  const dt = b.t - a.t, u = (t - a.t) / dt
  return mix(a[axis], b[axis], u * u * (3 - 2 * u))
    + dt * u * (1 - u) * ((1 - u) * tangent(j) - u * tangent(j + 1))
}

type Sample = Pick<State, 'x' | 'z' | 'yaw' | 'phase'>
export function motion() {
  const stride = 4
  const data = new Float32Array(frames * count * stride)
  const offset = (n: number, i: number) => (n * count + i) * stride
  const keys = Array.from({ length: count }, (_, i) =>
    [0, 1, 2].flatMap(p => routes(i, p)))
  const cursor = new Int16Array(count)
  const residual = keys.map(() => ({ x: 0, z: 0 }))
  const state: Sample[] = keys.map(() => ({ x: 0, z: 0, yaw: 0, phase: 0 }))
  const actors: State[] = state.map(s => ({ ...s, vx: 0, vz: 0, speed: 0 }))
  // Resolve soft-body spacing between routes (especially breaking the huddle).
  // Limit the correction for the ball carrier and the center judge.
  function weight(i: number) {
    return i === runner ? 0 : i === official || i === passer ? .14 : 1
  }
  for (let n = 0; n < frames; n++) {
    const time = n / sampleRate
    for (let i = 0; i < count; i++) {
      const track = keys[i], s = state[i]
      while (cursor[i] < track.length - 2 && track[cursor[i] + 1].t < time) cursor[i]++
      const j = cursor[i], a = track[j], b = track[j + 1]
      const t = Math.min(b.t, time)
      // Ease out of a side-step instead of snapping through another player
      // when their two nominal tracks cross in opposite directions.
      const correction = residual[i]
      const x = interpolate(track, j, t, 'x')
      const z = interpolate(track, j, t, 'z')
      s.x = x + (s.x - correction.x) * .67
      s.z = z + (s.z - correction.z) * .67
      correction.x = x
      correction.z = z
      const margin = Math.min(.54, (b.t - a.t) * .5)
      const mid = (b.t + a.t) * .5
      const target = a.yaw + turn(b.yaw - a.yaw) * smooth(mid - margin, mid + margin, t)
      s.yaw += turn(target - s.yaw)
    }
    for (let pass = 0; pass < 6; pass++) {
      let changed = false
      for (let i = 0; i < count; i++) {
        const a = state[i]
        for (let j = i + 1; j < count; j++) {
          const b = state[j], dx = a.x - b.x
          if (dx > .92 || dx < -.92) continue
          const dz = a.z - b.z
          const d2 = dx * dx + dz * dz
          if (d2 > .835) continue
          const min = (front(i) || front(j)) ? .91 : .8
          const d = Math.sqrt(d2)
          if (d >= min || d < 1e-6) continue
          changed = true
          const k = (min / d - 1) / (weight(i) + weight(j))
          a.x += dx * k * weight(i)
          a.z += dz * k * weight(i)
          b.x -= dx * k * weight(j)
          b.z -= dz * k * weight(j)
        }
      }
      if (!changed) break
    }
    for (let i = 0; i < count; i++) {
      const s = state[i], k = offset(n, i), last = k - stride * count
      const ds = n === 0 ? 0 : Math.hypot(s.x - data[last], s.z - data[last + 1])
      const strideM = 1.29 + Math.min(ds * sampleRate, 6.1) * .24
      s.phase += 2 * pi * ds / strideM
      data[k] = s.x
      data[k + 1] = s.z
      data[k + 2] = s.yaw
      data[k + 3] = s.phase + i * 2.36
    }
  }
  function sample(time: number) {
    const frame = time * sampleRate, n = Math.floor(frame), u = frame - n
    const dt = Math.min(frames - 1, n + 2) - Math.max(0, n - 1)
    for (let i = 0; i < count; i++) {
      const k = offset(n, i), l = offset(Math.min(n + 1, frames - 1), i)
      const a = offset(Math.max(0, n - 1), i), b = offset(Math.min(n + 2, frames - 1), i)
      const s = actors[i]
      s.x = mix(data[k], data[l], u)
      s.z = mix(data[k + 1], data[l + 1], u)
      s.yaw = mix(data[k + 2], data[l + 2], u)
      s.phase = mix(data[k + 3], data[l + 3], u)
      s.vx = (data[b] - data[a]) * sampleRate / dt
      s.vz = (data[b + 1] - data[a + 1]) * sampleRate / dt
      s.speed = Math.hypot(s.vx, s.vz)
    }
    return actors
  }
  return sample
}
