import * as T from 'three'
import { Floor, ink, pi, silver, snow, texture } from './model'

// The through-car stays in camera space. Once both doors have shut we swap
// the floor around it, which keeps one complete level out of the render pass.
export const liftX = -5.087,
  liftZ = 8.557,
  halfDepth = 1.425
export const lobby = liftZ + halfDepth
export const upperDoor: [number, number] = [28.615, 11.582]

export function elevator(scene: T.Scene) {
  const shell = new Floor()
  const width = 1.314
  for (const s of [-1, 1]) {
    shell.box([s * width, 1.34, 0], [0.11, 2.77, 2 * halfDepth], 0x8795a6, 'stone')
    for (let j = 0; j < 3; j++) {
      shell.box([s * (width - 0.073), 1.344, (j - 1) * 0.903], [0.038, 2.462, 0.886], 0xadb5be, 'stone')
      shell.box([s * (width - 0.096), 1.337, (j - 1) * 0.903], [0.018, 2.399, 0.821], 0xbfc6c8, 'glass')
    }
    shell.rod([s * 1.156, 0.924, -1.24], [s * 1.156, 0.924, 1.24], 0.029, silver)
    for (const q of [-1, 1]) shell.box([s * 1.226, 0.924, 1.066 * q], [0.153, 0.035, 0.038], silver)
    shell.box([s * 1.196, 1.529, 0.01], [0.064, 0.823, 0.231], ink)
    for (let j = 0; j < 3; j++)
      shell.rod([s * 1.169, 1.295 + j * 0.151, 0], [s * 1.145, 1.295 + j * 0.151, 0], 0.051, j === 0 ? 0xffcf79 : snow, 'light')
  }
  shell.box([0, 0.001, 0], [2.688, 0.028, 2.85], 0x615c5d, 'stone')
  shell.box([0, 2.65, 0], [2.71, 0.142, 2.851], ink)
  for (let j = -1; j <= 1; j++) shell.box([j * 0.727, 2.571, 0], [0.58, 0.04, 2.39], 0xfff6da, 'light')
  const indicators: T.CanvasTexture[] = []
  const leaves: { mesh: T.Scene; side: number; front: boolean }[] = []
  for (const s of [-1, 1]) {
    shell.at([0, 0, s * halfDepth], s > 0 ? 0 : pi, () => {
      shell.box([0, 2.911, 0], [4.39, 1.206, 0.19], 0x777f87, 'stone')
      shell.box([0, 2.398, 0], [2.113, 0.219, 0.245], 0x2c3340)
      for (const q of [-1, 1]) {
        shell.box([q * 1.561, 1.189, 0], [1.244, 2.432, 0.177], 0x95999e, 'stone')
        shell.box([q * 1.078, 1.173, 0.118], [0.137, 2.326, 0.117], silver)
        shell.box([q * 0.952, 1.147, 0.116], [0.039, 2.31, 0.062], 0xffe6a9, 'light')
      }
      shell.box([0, 0.012, 0], [2.168, 0.037, 0.361], silver)
      shell.box([1.395, 1.303, 0.121], [0.196, 0.543, 0.058], ink)
      shell.label([1.395, 1.368, 0.152], 0.186, 0.236, s > 0 ? '▲' : '▼', '#1e252d', '#ffd08b')
      shell.label(
        [0, 2.888, 0.117],
        3.843,
        0.664,
        s > 0 ? '↑   Research Commons   ·   3' : '↓   18th Avenue Library   ·   1',
        '#19293d',
        '#fff9e8',
        s > 0 ? 'Walk into the elevator' : 'Walk in to return to the café',
      )
      shell.at([0, 2.404, -0.147], pi, () => {
        const map = texture(288, 46, () => {})
        indicators.push(map)
        shell.plane([0, 0, 0], 1.108, 0.176, map)
      })
    })
    for (const q of [-1, 1]) {
      const door = new Floor()
      door.box([0, 1.143, 0], [0.949, 2.286, 0.066], 0x939eac, 'stone')
      door.box([q * 0.459, 1.143, 0], [0.022, 2.276, 0.078], 0x484d56)
      for (const j of [-1, 1]) door.box([j * 0.351, 1.147, 0], [0.01, 2.284, 0.07], 0x7b8893)
      door.at([0, 1.491, -s * 0.042], s > 0 ? pi : 0, () => {
        door.label([0, 0, 0], 0.687, 0.181, s > 0 ? (q > 0 ? '1' : 'Library') : q < 0 ? '3' : 'Commons', '#334454', '#f5f2e8')
      })
      door.build()
      const mesh = door.scene
      mesh.position.set(liftX + 0.4725 * q, 0, liftZ + s * halfDepth)
      scene.add(mesh)
      leaves.push({ mesh, side: q, front: s === 1 })
    }
  }
  shell.build()
  shell.scene.position.set(liftX, 0, liftZ)
  scene.add(shell.scene)
  const downlight = new T.PointLight(0xffffff, 2.07, 4.5, 2)
  downlight.position.set(liftX, 2.36, liftZ)
  scene.add(downlight)

  let upper = false,
    locked = false,
    timer = -1,
    sign = ''
  function indicator(value: string) {
    if (value === sign) return
    sign = value
    for (const map of indicators) {
      const c = map.image.getContext('2d')!
      c.fillStyle = '#161f2c'
      c.fillRect(0, 0, 288, 46)
      c.fillStyle = '#ffdf83'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = 'bold 29px Arial'
      c.fillText(value, 144, 24, 267)
      map.needsUpdate = true
    }
  }
  function opening(t: number) {
    for (const leaf of leaves) {
      const active = leaf.front !== upper
      leaf.mesh.position.x = liftX + leaf.side * (0.473 + (active ? t * 0.947 : 0))
    }
  }
  const closing = 0.63,
    ride = 1.54
  function reset() {
    timer = -1
    upper = false
    locked = false
    opening(1)
    indicator('1    ↑   Level 3')
  }
  reset()
  return {
    get upper() {
      return upper
    },
    reset,
    zone() {
      if (timer >= 0)
        return timer < closing
          ? 'Elevator · Doors closing'
          : timer > closing + ride
            ? 'Elevator · Doors opening'
            : 'Elevator · In motion'
      if (locked) return upper ? '3 · Walk out to Research Commons' : '1 · Walk out to the library'
      return upper ? 'Elevator · Step in for level 1' : 'Elevator · Step in for level 3'
    },
    walk(x: number, z: number) {
      const dx = Math.abs(x - liftX),
        dz = (z - liftZ) * (upper ? -1 : 1)
      if (dz > halfDepth + 0.267) return null
      if (dz < -halfDepth - 0.267 || dx > 2.416) return null
      if (dx > 0.714) return false
      if (dz < -halfDepth + 0.308) return false
      return timer < 0 || dz < halfDepth - 0.32
    },
    update(dt: number, x: number, z: number) {
      const dist = (z - liftZ) * (upper ? -1 : 1)
      if (locked && dist > halfDepth + 0.283) locked = false
      if (timer < 0 && !locked && Math.abs(x - liftX) < 0.737 && Math.abs(z - liftZ) < 0.847) {
        timer = 0
      }
      if (timer < 0) return
      timer += dt
      const blend = (v: number) => T.MathUtils.smoothstep(v, 0, closing)
      opening(1 - blend(timer) + blend(timer - closing - ride))
      if (timer >= closing && !locked) {
        upper = !upper
        locked = true
      }
      if (timer > closing && timer < closing + ride) {
        indicator(timer < closing + ride * 0.66 ? (upper ? '2    ↑' : '2    ↓') : upper ? '3    Commons' : '1    Library')
      }
      if (timer >= 2 * closing + ride) {
        timer = -1
        opening(1)
        indicator(upper ? '3    ↓   Level 1' : '1    ↑   Level 3')
      }
    },
  }
}
