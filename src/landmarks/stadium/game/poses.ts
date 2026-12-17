import { Euler, Matrix4, Vector3 } from 'three'
import { drive } from '../drive.ts'
import { contact, front, mix, official, passer, pi, runner, smooth, spots, tackling, type State } from './routes.ts'

type Clock = ReturnType<typeof drive>
const v = () => new Vector3()
const axis = v(), bend = v(), right = v(), forward = v()
const orientation = new Euler(0, 0, 0, 'YXZ')
const hip = v(), shoulder = v(), knee = v(), elbow = v(), wrist = v(), target = v()
const inverse = new Matrix4()
const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x))

// Intersect the two bones' reach spheres. The pole points toward the knee
// (or away from the palm for the elbow). The feet can stay on the turf while
// a lineman leans forward into a block.
function hinge(a: Vector3, b: Vector3, pole: Vector3, upper: number, lower: number, out: Vector3) {
  axis.subVectors(b, a)
  const d = Math.max(.01, axis.length())
  axis.multiplyScalar(1 / d)
  const u = (d * d + upper * upper - lower * lower) / (2 * d)
  const h = Math.sqrt(Math.max(0, upper * upper - u * u))
  bend.copy(pole).addScaledVector(axis, -pole.dot(axis)).normalize()
  return out.copy(a).addScaledVector(axis, u).addScaledVector(bend, h)
}

// The two ends of every limb template are y = 0 and y = -1.
function link(a: Vector3, b: Vector3, frame: Matrix4) {
  axis.subVectors(a, b)
  right.set(1, 0, 0)
  if (Math.abs(axis.x) > axis.length() * .975) right.set(0, 0, 1)
  forward.crossVectors(right, axis).normalize()
  right.crossVectors(axis, forward).normalize()
  frame.makeBasis(right, axis, forward).setPosition(a)
}

export class Athlete {
  readonly index: number
  readonly width: number
  readonly height: number
  readonly root = new Matrix4()
  readonly body = new Matrix4()
  readonly head = new Matrix4()
  readonly pelvis = new Matrix4()
  readonly shoes = [v(), v()]
  readonly center = v()
  readonly chest = v()
  readonly foot = v()
  private active = 0
  private set = 0
  private fall = 0
  private drive = 0
  private readonly shoulderSpan: number
  private readonly ref: boolean
  private readonly line: boolean
  private readonly matrices = Array.from({length: 12}, () => new Matrix4())

  constructor(index: number) {
    this.index = index
    this.ref = index >= 22
    this.line = front(index)
    this.width = (this.line ? 1.135 : .957) + .045 * Math.sin(index * 13.37)
    this.height = (this.line ? 1.024 : this.ref ? .941 : .979) + .031 * Math.sin(17.3 * index)
    this.shoulderSpan = this.ref ? .205 : .254
  }

  pose(s: State, clock: Clock) {
    const i = this.index
    const { time, play, sinceSnap: t } = clock
    const hit = contact[play]
    const lineman = this.line
    const ref = this.ref
    const carrier = i === runner, defender = tackling(i, play)
    const tempo = time * 2.2 + i * 9.51
    const swing = Math.sin(s.phase)
    const gait = this.active = smooth(.07, .91, s.speed)
    const sprint = smooth(1.5, 5.8, s.speed)
    const ready = this.set = smooth(-5.9 + (i % 4) * .47, -2.37, t) * (1 - smooth(-.03, .49, t))
    const drive = this.drive = smooth(-.09, .37, t) * (1 - smooth(hit + .57, hit + 1.77, t))
    const crouching = i === 0 || i === 11 || i === 13
    const pushing = lineman && (!defender || i === 12)
    const fall = this.fall = carrier || defender
      ? smooth(hit - .116, hit + .485, t) * (1 - smooth(hit + (carrier ? 1.46 : 1.12), carrier ? 5.32 : 4.88, t)) : 0
    const rise = carrier || defender ? smooth(hit + 1.35, hit + 2.01, t) * (1 - smooth(4.76, 5.43, t)) : 0
    const placing = i === official ? smooth(7.28, 8.5, t) * (1 - smooth(9.16, 10.2, t)) : 0
    const watching = ref ? .08 : lineman ? .104 : .035
    const rest = watching + .084 * gait + .245 * sprint
    let lean = mix(rest, i === 0 ? 1.258 : crouching ? 1.17 : lineman ? .727 :
      ref ? .17 : i === passer ? .195 : i < 9 ? .466 : .38, ready)
    lean = mix(lean, pushing ? .35 : carrier ? .422 : defender ? .49 : rest, drive)
    lean = mix(lean, 1.175, placing)
    lean = mix(lean, .76, rise)
    lean = mix(lean, 1.47, fall)
    const restHeight = .953 - .029 * gait - .072 * sprint + .006 * Math.cos(tempo)
      + (.021 + sprint * .019) * gait * Math.cos(2 * s.phase - 1.7)
    let lift = mix(restHeight, i === 0 ? .638 : crouching ? .669 : lineman ? .722 : ref ? .91 : i === passer ? .865 : .8, ready)
    lift = mix(lift, pushing ? .784 + .021 * Math.cos(time * 14 + i) : restHeight - .051, drive)
    lift = mix(lift, .652, placing)
    lift = mix(lift, .534, rise)
    lift = mix(lift, carrier ? .288 : .238, fall)
    const twist = .092 * gait * swing * (1 - fall)
    const shift = .019 * Math.sin(tempo * .71)
    const roll = .063 * gait * Math.cos(s.phase) + (carrier ? -.35 : i === 16 ? -.24 : .24) * fall
    const scan = Math.sin(tempo * .626) * (.158 - .091 * gait)
    const track = (i === 6 || i === 7 || i === 8) ? Math.sign(s.x - spots[play].x) * .67 * ready : 0

    this.root.makeRotationY(s.yaw).scale(target.set(this.width, this.height, this.height)).setPosition(s.x, 0, s.z)
    this.pelvis.makeRotationY(-twist).setPosition(shift, lift, 0)
    this.body.makeRotationFromEuler(orientation.set(lean, twist, roll)).setPosition(shift, lift, 0)
    this.head.makeRotationFromEuler(orientation.set(lean * .38 - .034 - .14 * drive,
      scan + track + twist * .5, roll * .69)).setPosition(target.set(0, .753, .042).applyMatrix4(this.body))
    this.center.set(0, lift, 0).applyMatrix4(this.root)
    this.chest.set(0, .447, 0).applyMatrix4(this.body).applyMatrix4(this.root)
    this.foot.set(0, .1, -.81 * fall).applyMatrix4(this.root)
    this.step(s, sprint, placing, rise)
  }

  private step(s: State, sprint: number, placing: number, rise: number) {
    const c = Math.cos(s.yaw), a = Math.sin(s.yaw)
    const vx = (c * s.vx - a * s.vz) / Math.max(.13, s.speed)
    const vz = (a * s.vx + c * s.vz) / Math.max(.13, s.speed)
    const stride = 1.29 + Math.min(s.speed, 6.1) * .24
    const shift = this.set + .74 * this.drive + placing
    const wide = (this.line ? .154 : .068) * shift + Math.abs(vx) * .064
    const stance = .5 - sprint * .186
    for (let side = 0; side < 2; side++) {
      const sign = side === 0 ? -1 : 1, index = side * 6
      const cycle = (s.phase / (2 * pi) + side * .5) % 1
      const u = Math.max(0, (cycle - stance) / (1 - stance))
      const reach = stride * stance * .5
      const progress = u ? -reach * Math.cos(pi * u) : reach - stride * cycle
      const push = Math.sin(pi * u)
      const plant = sign * (.071 + .095 * Math.min(1, shift)) - .099 * this.set
      const height = .097 + this.active * push * (.146 + .22 * sprint)
      const front = mix(plant, progress * vz - push * sprint * .221, this.active)
      const foot = this.shoes[side]
      foot.set(sign * (.148 + wide) + .74 * vx * progress * this.active, height, front)
      if (rise) foot.lerp(target.set(sign * .208, .111, side ? -.43 : .326), rise)
      if (this.fall) foot.lerp(target.set(sign * .229, .185 + .164 * side, -.819 + .056 * side), this.fall)
      hip.set(sign * .103, -.012, 0).applyMatrix4(this.pelvis)
      target.set(sign * (.136 + .343 * shift + this.fall), .23 * this.fall, 1 - this.fall)
      hinge(hip, foot, target, .459, .43, knee)
      knee.y = Math.max(.115, knee.y)
      link(hip, knee, this.matrices[index])
      link(knee, foot, this.matrices[index + 1])
      const angle = (.43 + .48 * sprint) * this.active * push * (1 - u) + .557 * this.fall
      this.matrices[index + 2].makeRotationFromEuler(orientation.set(angle, sign * (.075 + .13 * shift),
        .12 * this.fall * sign)).setPosition(foot)
      foot.applyMatrix4(this.root)
    }
  }

  carry(p: Vector3, x: number, y: number, z: number) {
    return p.set(x, y, z).applyMatrix4(this.body).applyMatrix4(this.root)
  }

  arms(s: State, clock: Clock, ball: Vector3, players: Athlete[]) {
    const i = this.index
    const { play, sinceSnap: t } = clock
    const hit = contact[play]
    const holding = i === passer ? smooth(.003, .256, t) * (1 - smooth(1.02, 1.43, t)) :
      i === runner ? smooth(.625, .978, t) * (1 - smooth(5.91, 6.55, t)) :
      i === official ? smooth(5.5, 6.19, t) * (1 - smooth(9.04, 9.45, t)) : 0
    const closing = tackling(i, play) ? smooth(hit - .58, hit + .067, t) * (1 - smooth(hit + 1.29, 4.82, t)) : 0
    const wing = i === 24 || i === 25
    const mark = wing ? smooth(hit + .051, hit + .84, t) * (1 - smooth(6.91, 7.54, t)) : 0
    inverse.copy(this.root).invert()

    for (let side = 0; side < 2; side++) {
      const index = 6 * side + 3, sign = side === 0 ? -1 : 1
      shoulder.set(sign * this.shoulderSpan, .475, 0).applyMatrix4(this.body)
      const drive = Math.cos(s.phase) * sign
      const sprint = smooth(1.59, 4.71, s.speed)
      const idle = Math.sin(clock.time * 2.17 + i * 4 + side)
      const pace = this.active * drive
      wrist.copy(shoulder)
      wrist.x += sign * (.03 - .123 * this.active * sprint)
      wrist.y += -.605 + this.active * (.093 + .33 * sprint) + pace * (.077 + .201 * sprint) + .017 * idle
      wrist.z += .127 + this.active * .061 + pace * .396
      if (this.set) {
        const point = (i === 0 || i === 11 || i === 13) && sign < 0
        if (point) {
          if (i === 0) target.copy(ball).applyMatrix4(inverse).add(bend.set(-.019, .127, -.043))
          else target.set(-.206, .155, .63)
        } else if (i === passer) {
          target.set(sign * .112, 1.227 + .031 * idle, .383)
        } else {
          target.set(sign * (this.line ? .258 : .233), this.line ? .632 : this.ref ? .883 : .792,
            this.line ? .224 : .269 - .191 * sign)
        }
        wrist.lerp(target, this.set)
      }
      if (this.drive && this.line && (i !== 0 || t >= .07)) {
        target.copy(shoulder).add(bend.set(-sign * .062, -.016 + idle * .035, .501 + sign * .039))
        wrist.lerp(target, this.drive)
      }
      if (holding) {
        target.copy(ball).applyMatrix4(inverse)
        target.add(bend.set(sign * .124, sign * .053, -.018))
        wrist.lerp(target, i === runner && sign < 0 ? holding * (1 - .63 * smooth(1.2, 1.8, t) * (1 - this.fall)) : holding)
      }
      if (closing) {
        target.copy(players[runner].center).applyMatrix4(inverse)
        target.x += sign * .27
        target.y += .076
        target.z += .05
        wrist.lerp(target, closing)
      }
      if (mark) wrist.lerp(target.set(sign * .193, sign < 0 ? 2.008 : 1.04, .287), mark)
      if (play === 2 && i >= 11 && i < 22 && (sign === 1 || i % 3 === 0)) {
        const cheer = smooth(24 + i % 6, 28 + i % 6, t)
        wrist.lerp(target.set(sign * (.41 + .12 * idle), 1.952 + .113 * idle, .18), cheer)
      }
      wrist.y = Math.max(.137, wrist.y)
      axis.subVectors(wrist, shoulder).clampLength(.154, .666)
      wrist.copy(shoulder).add(axis)
      hinge(shoulder, wrist, target.set(sign * (.581 + .526 * this.drive), -.734, -.9), .351, .327, elbow)
      elbow.y = Math.max(.113, elbow.y)
      link(shoulder, elbow, this.matrices[index])
      link(elbow, wrist, this.matrices[index + 1])
      this.matrices[index + 2].copy(this.matrices[index + 1])
      this.matrices[index + 2].scale(target.set(1, 1 / Math.max(.01, wrist.distanceTo(elbow)), 1)).setPosition(wrist)
    }
  }

  write(data: Float32Array, offset: number) {
    this.body.toArray(data, offset)
    this.head.toArray(data, offset + 16)
    this.pelvis.toArray(data, offset + 32)
    for (let j = 0; j < this.matrices.length; j++) this.matrices[j].toArray(data, offset + (3 + j) * 16)
  }
}

const passPoint = v()
export class Football {
  readonly position = v()
  readonly spin = new Euler(0, 0, 0, 'YXZ')

  update(clock: Clock, actors: Athlete[], states: State[]) {
    const { play, sinceSnap: t } = clock
    const from = spots[play], to = spots[play + 1]
    const qb = actors[passer], back = actors[runner], judge = actors[official]
    const handoff = smooth(.64, 1.125, t)
    const returned = smooth(5.75, 6.56, t)
    const release = smooth(8.29, 8.974, t)
    const snap = clamp(t / .392, 0, 1)
    const p = this.position
    p.set(from.x, .089, from.z)
    qb.carry(passPoint, 0, .258, .359)
    p.lerp(passPoint, snap)
    p.y += 4 * snap * (1 - snap) * .214
    back.carry(passPoint, .164, .276, .202)
    p.lerp(passPoint, handoff)
    judge.carry(passPoint, -.137, .221, .302)
    p.lerp(passPoint, returned)
    p.lerp(passPoint.set(to.x, .089, to.z), release)
    p.y = Math.max(.089, p.y)
    const aim = mix(mix(states[passer].yaw, states[runner].yaw, handoff), states[official].yaw, returned)
    this.spin.set((-.19 - .157 * Math.sin(pi * snap)) * snap * (1 - release),
      mix(pi, aim, snap * (1 - release)), snap * (pi * 4))
  }
}
