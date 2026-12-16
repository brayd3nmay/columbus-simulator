import * as T from 'three'
import { Museum, texture, type Finish, type Point } from '../orton/model'

export { texture, type Finish, type Point }
export const pi = Math.PI
export const tau = pi * 2
export const steel = 0x94a5ac
export const ink = 0x10253e
export const aqua = 0x48e6ff
export const amber = 0xffbb51
export const white = 0xf4f6f4

const sphere = new T.SphereGeometry(1, 22, 14)
const torusRotation = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), pi / 2)
export function rotation(x: number, y: number, z: number) {
  return new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ'))
}
export function radial(c: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, radius)
  g.addColorStop(0, color)
  g.addColorStop(1, '#00000000')
  c.fillStyle = g
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}

/** Use the same static mesh batching and seeded texture tools as Orton Hall. */
export class ScienceCenter extends Museum {
  private halo = texture(128, 128, (c) => {
    const fade = c.createRadialGradient(64, 64, 0.01, 64, 64, 64)
    fade.addColorStop(0, '#ffffffdd')
    fade.addColorStop(0.21, '#fffffe88')
    fade.addColorStop(0.62, '#ffffff23')
    fade.addColorStop(1, '#ffffff00')
    c.fillStyle = fade
    c.fillRect(0, 0, 128, 128)
  })

  ring(p: Point, r: number, gauge: number, hue: number, finish: Finish = 'paint', flat = false, segments = 56) {
    this.add(new T.TorusGeometry(r, gauge, 7, segments), p, [1, 1, 1], hue, finish, flat ? torusRotation : undefined)
  }

  globe(p: Point, r: Point, hue: number, finish: Finish = 'paint', q?: T.Quaternion) {
    this.add(sphere, p, r, hue, finish, q)
  }

  lamp(p: Point, color: number, power: number, reach: number) {
    const light = new T.PointLight(color, power, reach, 2)
    light.position.set(...p)
    this.scene.add(light)
    return light
  }

  glow(p: Point, size: Point, hue: number, opacity: number) {
    const sprite = new T.Sprite(
      new T.SpriteMaterial({
        map: this.halo,
        color: hue,
        transparent: true,
        opacity,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    )
    sprite.position.set(...p)
    sprite.scale.set(...size)
    this.scene.add(sprite)
    return sprite
  }

  sign(p: Point, w: number, h: number, title: string, sub: string, bg: string, fg: string) {
    const height = Math.max(100, Math.round((768 * h) / w))
    const map = texture(768, height, (c) => {
      c.fillStyle = bg
      c.fillRect(0, 0, 768, height)
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillStyle = fg
      c.font = '700 ' + Math.round(height * (sub ? 0.34 : 0.58)) + 'px Arial, sans-serif'
      c.fillText(title, 384, height * (sub ? 0.359 : 0.519), 702)
      if (sub) {
        c.font = Math.round(0.2 * height) + 'px Arial, sans-serif'
        c.fillText(sub, 384, 0.738 * height, 684)
      }
    })
    this.plane(p, w, h, map)
  }
}
