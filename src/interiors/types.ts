import type { Scene } from 'three'
import type { Time } from '../sky'

export type Interior = {
  scene: Scene
  // Camera yaw in radians (0 looks down -Z, +PI/2 looks west), eye 1.68m.
  spawn: { x: number; z: number; yaw: number; pitch?: number; floor?: number }
  update?(dt: number, x: number, z: number, time?:Time): void
  canWalk(x: number, z: number, y?: number): boolean
  zone(x: number, z: number, y?: number): string
  setAudio?(enabled:boolean):void
  dispose?():void
  // Floor height above y=0, optional for stairs.
  floor?(x: number, z: number, y?: number): number
}
