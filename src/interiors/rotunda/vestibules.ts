import { Architecture, PI, black, brass, cream, limestone, peach, wood } from './architecture'
import { sconce } from './gallery'

function oakDoors(b: Architecture, distance: number) {
  const z = -distance
  b.box(0, 6.15, z - 0.2, 7.65, 12.6, 0.4, 0xbd785d)
  b.box(0, 2.27, z, 3.55, 4.54, 0.42, black)
  for (const s of [-1, 1]) {
    b.box(s * 1.84, 2.26, z + 0.13, 0.29, 4.54, 0.5, limestone)
    b.box(s * 0.78, 2.15, z + 0.17, 1.46, 4.3, 0.18, wood)
    for (let i = 0; i < 3; i++) {
      b.box(s * 0.77, 1.38 + i * 1.04, z + 0.269, 1.17, 0.9, 0.014, 0xffffff)
      b.box(s * 0.77, 1.38 + i * 1.04, z + 0.28, 0.048, 0.94, 0.041, black)
    }
    b.rod([s * 0.22, 1, z + 0.43], [s * 0.22, 1.48, z + 0.43], 0.037, brass)
    b.box(s * 0.22, 1.26, z + 0.3, 0.21, 0.63, 0.14, black)
  }
  b.box(0, 4.18, z + 0.23, 3.38, 0.29, 0.16, black)
  b.box(0, 4.43, z + 0.14, 4.42, 0.19, 0.8, limestone)
  b.box(0, 8.76, z + 0.11, 3.24, 3.25, 0.65, black)
  b.box(0, 8.76, z + 0.45, 2.96, 2.95, 0.02, 0xffffff)
  for (let i = -1; i <= 1; i++) {
    b.box(0, 8.76 + i * 0.74, z + 0.51, 3, 0.056, 0.06, black)
    b.box(i * 0.74, 8.76, z + 0.51, 0.056, 3, 0.06, black)
  }
}

// Side stairs climb to a gallery above each of the three outer vestibules.
// Keep both levels at the same x,z navigable using the current floor height.
export const flightStart = 15.15,
  flightEnd = 20.9,
  galleryLevel = 5.05,
  hallEnd = 23.44
const steps = 23
function sideStair(b: Architecture, s: number) {
  const tread = (flightEnd - flightStart) / steps,
    rise = galleryLevel / steps
  for (let i = 0; i < steps; i++) {
    const z = -flightStart - (i + 0.5) * tread,
      y = rise * (1 + i)
    b.box(s * 2.53, y * 0.5, z, 1.68, y, tread + 0.001, 0xa69586)
    b.box(s * 2.53, y + 0.021, z, 1.72, 0.044, tread + 0.028, cream)
    b.post(s * 1.78, y + 0.51, z, 0.049, 1, limestone)
    b.post(s * 1.78, y + 0.32, z, 0.083, 0.22, cream)
  }
  b.rod([s * 1.78, 1 + rise, -flightStart], [s * 1.78, 1.04 + galleryLevel, -flightEnd], 0.076, wood)
  b.box(s * 1.78, 0.63, -flightStart, 0.26, 1.26, 0.26, limestone)
  b.ball(s * 1.78, 1.33, -flightStart, 0.15, brass)
}

function upperLanding(b: Architecture) {
  const depth = hallEnd - flightEnd
  const z = -flightEnd - depth / 2
  b.box(0, galleryLevel - 0.28, z, 6.97, 0.56, depth, limestone)
  b.box(0, galleryLevel - 0.13, -flightEnd, 6.97, 0.14, 0.115, cream)
  b.box(0, galleryLevel + 1.02, -flightEnd, 3.69, 0.089, 0.109, wood)
  for (let j = -8; j <= 8; j++) b.post(j * 0.217, galleryLevel + 0.5, -flightEnd, 0.046, 1.02, limestone)
  for (let i = -3; i <= 3; i++) b.box(i * 0.92, galleryLevel + 0.005, z, 0.023, 0.01, depth, 0x997d63)
}

export const stairTop = 13.75,
  stairRun = 3.96,
  stairDrop = 1.98
export function walkingHeight(x: number) {
  return -Math.min(1, Math.max(0, (x - stairTop) / stairRun)) * stairDrop
}

function eastSteps(b: Architecture) {
  b.box(0, -0.153, -stairTop + 0.05, 4.03, 0.3056, 0.101, limestone)
  for (let i = 0; i < 11; i++) {
    const z = -stairTop - ((i + 0.5) * stairRun) / 12
    const y = (-stairDrop * (i + 1)) / 12
    b.box(0, y - 0.136, z, 3.94, 0.19, 0.338, 0xa08f7e)
    b.box(0, y - 0.027, z, 3.96, 0.054, 0.35, cream)
    for (const s of [-1, 1]) b.post(s * 1.79, y + 0.53, z, 0.038, 1.06, brass)
  }
  for (const s of [-1, 1]) {
    b.rod([s * 1.79, 1, -stairTop], [s * 1.79, 1 - stairDrop, -stairTop - stairRun], 0.06, wood)
    for (const d of [stairTop, stairTop + stairRun]) {
      const h = walkingHeight(d)
      b.post(s * 1.79, h + 0.54, -d, 0.109, 1.08, brass)
      b.ball(s * 1.79, h + 1.13, -d, 0.15, brass)
    }
    b.box(s * 1.97, -1.03, -15.7, 0.16, 2.13, 4.17, limestone)
  }
}

export function vestibules(b: Architecture) {
  for (let i = 0; i < 4; i++) {
    b.face((i * PI) / 2)
    const east = i === 1
    const end = east ? 23.12 : hallEnd
    for (const s of [-1, 1]) {
      const x = s * 3.44
      b.box(s * 2.06, 6, -11.86, 0.16, 12.66, 3.18, limestone)
      b.box(s * 2.72, 6, -13.34, 1.48, 13.86, 0.28, peach)
      b.box(x, 5.27, -(end + 13.3) / 2, 0.3, 14.91, end - 13.3, 0xdd9475)
      b.box(x, 9.9, -(end + 13.3) / 2, 0.6, 0.27, end - 13.3, limestone)
      b.box(x, 10.15, -(end + 13.3) / 2, 0.67, 0.22, end - 13.3, cream)
      b.box(s * 2.06, 10.39, -11.86, 0.36, 0.19, 3.18, limestone)
      if (!east) {
        sideStair(b, s)
        b.face(
          ((i + s) * PI) / 2,
          17.44 * Math.sin((i * PI) / 2) + s * 2.88 * Math.cos((i * PI) / 2),
          -17.44 * Math.cos((i * PI) / 2) + s * 2.88 * Math.sin((i * PI) / 2),
        )
        sconce(b, 0, 5.46, 0, 0.8)
        b.face((i * PI) / 2)
      } else {
        b.box(s * 2.65, -1.09, -15.67, 1.45, 2.18, 4.75, 0xe0cdac)
        b.box(s * 2.65, -0.03, -15.67, 1.46, 0.12, 4.79, cream)
        b.box(s * 2.65, -1.01, -17.81, 1.42, 2.02, 0.24, limestone)
        b.box(x, 1.35, -20.44, 0.56, 6.59, 0.31, limestone)
        b.box(x, 1.35, -22.16, 0.56, 6.59, 0.31, limestone)
      }
      sconce(b, s * 2.59, 7.86, -end + 0.58, 0.84)
    }
    b.box(0, 12.52, -(end + 10) / 2, 7.12, 0.28, end - 9.96, 0xecd1ab)
    for (let j = 0; j < 4; j++) {
      b.box(0, 12.26, -14.11 - j * 2.39, 6.92, 0.27, 0.33, limestone)
      b.box(0, 12.08, -14.11 - j * 2.39, 6.92, 0.11, 0.43, cream)
    }
    if (east) {
      b.box(0, 6.22, 2.2 - end, 6.94, 0.51, 2.57, limestone)
      b.box(0, 6.49, 3.53 - end, 6.97, 0.12, 0.115, cream)
      b.box(0, 7.49, 3.53 - end, 6.97, 0.089, 0.109, wood)
      for (let j = -14; j <= 14; j++) b.post(j * 0.227, 6.98, 3.53 - end, 0.046, 0.974, limestone)
      eastSteps(b)
    } else {
      upperLanding(b)
      oakDoors(b, end)
    }
  }
  b.face()
}
