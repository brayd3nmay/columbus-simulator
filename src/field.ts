import type { replayClock } from './landmarks/stadium/drive.ts'

export type Match = {
  clock: ReturnType<typeof replayClock>
  occupied: (u: number, v: number) => boolean
}

// The rotunda faces just east of north. Keep rendering, field-level movement
// and the players' collision checks in the same metre-based coordinate frame.
export const pitch = { x: -660.665, z: -1850.675, angle: 7.027054 * Math.PI / 180 } as const
const s = Math.sin(pitch.angle), c = Math.cos(pitch.angle)

export function worldPoint(u: number, v: number) {
  return { x: pitch.x + u*c - v*s, z: pitch.z + u*s + v*c }
}

export const fieldSpawn = {
  ...worldPoint(.35, 17),
  yaw: Math.atan2(.35 - (-.2), 17 - 23.3) - pitch.angle,
  pitch: .04,
  floor: .26,
}

export function onField(x: number, z: number, occupied?: (u: number, v: number) => boolean) {
  const dx = x - pitch.x, dz = z - pitch.z
  const u = dx*c + dz*s, v = dz*c - dx*s
  return Math.abs(u)<28 && Math.abs(v)<63 && Math.hypot(u, Math.abs(v)-56.8)>.65 && !occupied?.(u, v)
}
