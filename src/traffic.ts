import * as THREE from 'three'
import type { Road } from './data'
import { elevation } from './elevation.ts'
import { createFlow } from './traffic/flow'
import { model, wheelSpokes } from './traffic/models'
import { streetSignals } from './traffic/signals'
import { vehicleLights } from './traffic/lights'

const paints = [
  0xf0f1ef, 0xe4e3de, 0xc0c4cc, 0x848e9b, 0x545d6a, 0x383a46,
  0x262a33, 0x1a202b, 0x354969, 0x3266a1, 0x485748, 0xb76235,
  0xcd302a, 0x8d263a, 0xe1c6a4, 0xdfe9ed,
].map(value => new THREE.Color(value))

export function createTraffic(roads: Road[], signalLocations: number[] = []) {
  const group = new THREE.Group()
  group.name = 'Columbus traffic'
  const { cars, advance, junctions, occupied } = createFlow(roads, signalLocations)
  const material = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 37, specular: 0x343744 })
  const batches = Array.from({ length: 6 }, (_, i) => {
    const shape = i % 3
    const { body, trim, hubs, width, length, lightY } = model(shape, i < 3)
    const capacity = cars.filter(car => car.shape === shape).length
    const paint = new THREE.InstancedMesh(body, material, capacity)
    const details = new THREE.InstancedMesh(trim, material, capacity)
    paint.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    details.instanceMatrix = paint.instanceMatrix
    paint.frustumCulled = details.frustumCulled = false
    paint.count = details.count = 0
    group.add(paint, details)
    return { paint, details, hubs, width, length, lightY }
  })
  const { mesh: lights, signals } = vehicleLights(cars.length)
  const intersections = streetSignals(junctions)
  // Only nearby hubs resolve visibly. Render their rotating spokes together.
  const wheels = new THREE.InstancedMesh(wheelSpokes(), new THREE.MeshPhongMaterial({
    vertexColors: true, side: THREE.DoubleSide,
  }), 512)
  wheels.count = 0
  wheels.frustumCulled = false
  wheels.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  const axle = new THREE.Matrix4(), hub = new THREE.Matrix4(), scale = new THREE.Vector3()
  group.add(lights, intersections.group, wheels)
  const matrix = new THREE.Matrix4()
  const forward = new THREE.Vector3(), up = new THREE.Vector3(), side = new THREE.Vector3()
  const frustum = new THREE.Frustum()
  const bounds = new THREE.Sphere(new THREE.Vector3(), 14)
  const eye = new THREE.Vector3()

  // Fit a plane through the four tire contacts. Long vehicles need their
  // own axle spacing to stay planted at the crests of hills.
  function align(x: number, y: number, z: number, dx: number, dz: number, bus: boolean, d2: number) {
    const front = bus ? 3.18 : 1.4, rear = bus ? 2.96 : 1.4, halfTrack = bus ? 1.24 : 1
    const u = dz * halfTrack, v = -dx * halfTrack
    const fx = x + dx * front, fz = z + dz * front
    const rx = x - dx * rear, rz = z - dz * rear
    const fl = elevation(fx + u, fz + v), fr = elevation(fx - u, fz - v)
    const rl = elevation(rx + u, rz + v), rr = elevation(rx - u, rz - v)
    const grade = (fl + fr - rl - rr) / (2 * (front + rear))
    const bank = (fl + rl - fr - rr) / (4 * halfTrack)
    const ground = (rl + rr) / 2 + grade * rear
    const weight = Math.min(1, (420 - Math.sqrt(d2)) / 90)
    forward.set(dx, grade * weight, dz).normalize()
    side.set(dz, bank * weight, -dx)
    up.crossVectors(forward, side).normalize()
    side.crossVectors(up, forward)
    // Keep the underbody clear where the elevation grid has a sharp ridge.
    matrix.makeBasis(side, up, forward).setPosition(x, y + Math.max(-.18, ground - y) * weight, z)
  }

  function update(dt: number, camera: THREE.Camera, night: number, isWalking = false) {
    camera.getWorldPosition(eye)
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    const time = advance(Math.min(.1, dt), eye.x, eye.z, isWalking)
    intersections.update(eye, frustum, time, night)
    for (const { paint } of batches) paint.count = 0
    lights.count = wheels.count = 0
    lights.material.uniforms.night.value = night
    const range = night > .02 ? 2750 : 1300
    for (const car of cars) {
      const { x, z, dx, dz, shape } = car
      if ((eye.x - x) ** 2 + (eye.z - z) ** 2 > range * range) continue
      const y = elevation(x, z)
      bounds.center.set(x, y + 1, z)
      const d2 = eye.distanceToSquared(bounds.center)
      if (d2 > range * range || !frustum.intersectsSphere(bounds)) continue
      const { paint, hubs, width, length, lightY } = batches[shape + (d2 < 135 ** 2 ? 0 : 3)]
      if (d2 < 420 ** 2) {
        align(x, y, z, dx, dz, shape === 2, d2)
      } else {
        matrix.set(dz, 0, dx, x, 0, 1, 0, y, -dx, 0, dz, z, 0, 0, 0, 1)
      }
      if (d2 < 1300 ** 2) {
        const index = paint.count++
        paint.setMatrixAt(index, matrix)
        paint.setColorAt(index, paints[shape === 2 ? 0 : Math.floor(car.paint * paints.length)])
        if (d2 < 58 ** 2 && wheels.count + hubs.length <= wheels.instanceMatrix.count) {
          const radius = hubs[0][1]
          axle.makeRotationX(car.distance / radius).scale(scale.setScalar(radius))
          for (const [x, y, z] of hubs) {
            wheels.setMatrixAt(wheels.count++, hub.multiplyMatrices(matrix, axle.setPosition(x, y, z)))
          }
        }
      }
      const w = width - .255
      matrix.scale(scale.set(w, lightY, length))
      const blink = d2 < 115 ** 2 && (time * 1.45 + car.paint) % 1 < .45
      const braking = car.speed < 1 || car.speed > Math.min(car.target, car.yieldSpeed) + .45
      let turn = car.turn
      if (car.pass) {
        const { enter, clear, shift } = car.pass
        turn = car.distance < enter ? Math.sign(shift) : car.distance > clear - 2 ? -Math.sign(shift) : 0
      }
      signals.setXYZ(lights.count, braking ? 1 : 0, car.paint, blink ? turn : 0)
      lights.setMatrixAt(lights.count++, matrix)
    }
    for (const { paint, details } of batches) {
      details.count = paint.count
      paint.visible = details.visible = paint.count > 0
      if (!paint.count) continue
      upload(paint.instanceMatrix, paint.count)
      upload(paint.instanceColor!, paint.count)
    }
    wheels.visible = !!wheels.count
    if (wheels.count) upload(wheels.instanceMatrix, wheels.count)
    lights.visible = !!lights.count
    if (lights.count) {
      upload(lights.instanceMatrix, lights.count)
      upload(signals, lights.count)
    }
  }

  return { group, update, occupied }
}

function upload(attribute: THREE.InstancedBufferAttribute, count: number) {
  attribute.clearUpdateRanges()
  attribute.addUpdateRange(0, count * attribute.itemSize)
  attribute.needsUpdate = true
}
