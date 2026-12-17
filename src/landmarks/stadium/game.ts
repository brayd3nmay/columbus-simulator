import * as T from 'three'
import { canvas } from './canvas'
import { drive } from './drive.ts'
import { Athlete, Football } from './game/poses.ts'
import { count, motion } from './game/routes.ts'
import { jointCount, uniforms } from './game/uniforms'

function pigskin() {
  const map = canvas(256, 256, p => {
    p.fillStyle = '#984025'
    p.fillRect(0, 0, 256, 256)
    p.fillStyle = '#743119'
    for (let y = 0; y < 256; y += 4) {
      for (let x = y % 8 ? 0 : 3; x < 256; x += 6) p.fillRect(x, y, 2, 2)
    }
    p.fillStyle = '#4b2919'
    for (let x = 0; x < 256; x += 64) p.fillRect(x, 0, 2, 256)
    p.fillStyle = '#fff8ee'
    for (const y of [48, 197]) p.fillRect(45, y, 166, 11)
    p.fillRect(125, 84, 7, 88)
    for (let y = 87; y < 172; y += 11) p.fillRect(115, y, 27, 4)
  })
  const sphere = new T.SphereGeometry(1, 24, 24)
  const pos = sphere.getAttribute('position')
  for (let j = 0; j < pos.count; j++) {
    const y = pos.getY(j), radius = .087 * (1 - .29 * y * y)
    pos.setXYZ(j, radius * pos.getX(j), .14 * y, radius * pos.getZ(j))
  }
  sphere.rotateX(Math.PI * .5)
  sphere.computeVertexNormals()
  const material = new T.MeshLambertMaterial({map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: .62})
  material.userData.night = true
  const ball = new T.InstancedMesh(sphere, material, 1)
  ball.name = 'Game ball'
  return ball
}

function contacts() {
  const map = canvas(64, 64, p => {
    const color = p.createRadialGradient(32, 32, 0, 32, 32, 32)
    color.addColorStop(0, 'rgba(255,255,255,.76)')
    color.addColorStop(.52, 'rgba(255,255,255,.37)')
    color.addColorStop(1, 'rgba(255,255,255,0)')
    p.fillStyle = color
    p.fillRect(0, 0, 64, 64)
  })
  const shade = new T.MeshBasicMaterial({ map, color: 0x21181e, opacity: .8,
    depthWrite: false, transparent: true, side: T.DoubleSide, forceSinglePass: true })
  const mesh = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), shade, count * 4 + 1)
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.name = 'Player and ball contact shadows'
  mesh.boundingSphere = new T.Sphere(new T.Vector3(0, 0, 16), 38)
  const frame = new T.Matrix4()
  function shadeAt(index: number, point: T.Vector3, w: number, d: number) {
    mesh.setMatrixAt(index, frame.makeScale(w, 1, d).setPosition(point.x, .017, point.z))
  }
  function update(players: Athlete[], ball: Football) {
    let k = 0
    for (const actor of players) {
      shadeAt(k++, actor.center, 1.42, 1.22)
      shadeAt(k++, actor.chest, .98, .98)
      for (const shoe of actor.shoes) {
        const strength = 1 / (1 + 4 * Math.max(0, shoe.y - .1))
        shadeAt(k++, shoe, .52 * strength, .66 * strength)
      }
    }
    shadeAt(k, ball.position, .28, .35)
    mesh.instanceMatrix.needsUpdate = true
  }
  return {mesh, update}
}

/** The last Michigan possession. Attach to Ohio Stadium after static collision
 * generation. Every pose uses the same elapsed time as both video boards. */
export function createGame() {
  const group = new T.Group()
  group.name = 'The Game • November 28, 2026'
  group.position.y = .26
  const sample = motion()
  const players = Array.from({ length: count }, (_, i) => new Athlete(i))
  const ball = new Football()
  const mesh = pigskin()
  const shade = contacts()
  const { teams, matrices, data } = uniforms()
  group.add(mesh, shade.mesh)
  for (const team of teams) group.add(team.near, team.far)

  const eye = new T.Vector3(), field = new T.Vector3(), facing = new T.Vector3()
  const hide = new T.Matrix4().makeTranslation(0, -60, 0)
  let last = -1, detail = false
  function update(elapsedSeconds: number, camera: T.Camera) {
    group.updateWorldMatrix(true, false)
    field.set(0, 1, 15).applyMatrix4(group.matrixWorld).sub(camera.position)
    const distance = field.length()
    group.visible = distance < 550 && field.dot(camera.getWorldDirection(facing)) > -42
    if (!group.visible) return
    // At street scale, refresh at a reduced cadence. The close model follows
    // the camera frame for frame, including fast scrubbing over a snap.
    const near = distance < (detail ? 86 : 77)
    const time = near ? elapsedSeconds : Math.floor(elapsedSeconds * 18) / 18
    if (time === last && !near && !detail) return
    last = time
    detail = near
    eye.copy(camera.position)
    group.worldToLocal(eye)
    const clock = drive(time)
    const states = sample(clock.time)
    for (const p of players) p.pose(states[p.index], clock)
    ball.update(clock, players, states)
    mesh.position.copy(ball.position)
    mesh.rotation.copy(ball.spin)
    shade.mesh.visible = distance < 163
    if (shade.mesh.visible) shade.update(players, ball)
    for (const team of teams) {
      team.near.visible = near
      team.far.visible = !near
      const batch = near ? team.near : team.far
      for (let i = 0; i < batch.count; i++) {
        const actor = players[team.first + i]
        actor.arms(states[actor.index], clock, ball.position, players)
        actor.write(data, actor.index * jointCount * 16)
        const close = eye.y < 2.4 && (actor.center.distanceToSquared(eye) < .18 || actor.chest.distanceToSquared(eye) < .39)
        batch.setMatrixAt(i, close ? hide : actor.root)
      }
      batch.instanceMatrix.needsUpdate = true
    }
    matrices.needsUpdate = true
  }

  function occupied(x: number, z: number) {
    if (last < 0) return false
    const blocked = (p: T.Vector3) =>
      (x - p.x) ** 2 + (z - p.z) ** 2 < .4 && (eye.x - p.x) ** 2 + (eye.z - p.z) ** 2 >= .4
    for (const player of players) {
      // If a player has run into a stationary spectator, allow an immediate
      // escape rather than trapping the camera until the team huddles again.
      if (blocked(player.center) || blocked(player.chest) || blocked(player.foot)) return true
    }
    return false
  }
  return { group, update, occupied }
}
