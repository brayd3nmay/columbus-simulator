import type { Hall } from './geometry'

export const steel = 0x999b99
export const walnut = 0x562b21
export const storey = 5.25
const stairRun = 12,
  flight = 5.12
const stairs = [
  { x: -3.14, w: 3.9, z: -8, base: 0 },
  { x: 9.85, w: 2.75, z: -13, base: storey },
]

export const ballroomDoors = [-8, 8, 16]
export const dinerDoor = -24

type Block = { x: number; z: number; w: number; d: number; y: number }

function climb(d: number) {
  const run = Math.min(flight, Math.max(0, d)) + Math.min(flight, Math.max(0, d - (stairRun - flight)))
  return (run * storey) / (2 * flight)
}

/** Preserve the current storey everywhere the same plan position has multiple floors. */
export function routes() {
  const blocks: Block[] = []
  const block = (x: number, y: number, z: number, w: number, d: number) =>
    blocks.push({ x, y, z, w: w * 0.5 + 0.22, d: d * 0.5 + 0.22 })

  function floor(x: number, z: number, y = 0) {
    for (const stair of stairs) {
      if (
        Math.abs(x - stair.x) <= stair.w * 0.5 &&
        z <= stair.z &&
        z >= stair.z - stairRun &&
        y >= stair.base - 0.01 &&
        y <= stair.base + storey + 0.01
      ) {
        return stair.base + climb(stair.z - z)
      }
    }
    return Math.round(y / storey) * storey
  }
  function canWalk(x: number, z: number, y = 0) {
    if (x < -11.16 && y === 0) {
      if (x < -29.55 || z < -27.55 || z > -19.45) return false
      if (x > -13.44 && Math.abs(z - dinerDoor) > 1.25) return false
    } else if (x > 11.16 && y === storey) {
      if (x > 37.55 || z < -22.83 || z > 35.88) return false
      if (x < 13.53 && !ballroomDoors.some((door) => Math.abs(z - door) < 1.38)) return false
    } else {
      if (Math.abs(x) > 11.16 || Math.abs(z) > 27.02) return false
      if (y >= 2 * storey && Math.abs(x) < 6.4 && Math.abs(z) > 25.93) return false
    }
    const h = floor(x, z, y)
    if (Math.abs(h - y) > 0.46) return false
    for (const stair of stairs) {
      if (z > stair.z + 0.1 || z < stair.z - stairRun - 0.34 || h < stair.base || h > stair.base + storey) continue
      const side = Math.abs(x - stair.x) - stair.w / 2
      if (side < -0.26) return true
      if (side < 0.27) return false
    }
    if (h > 0 && Math.abs(x) < 6.02 && Math.abs(z) < 20.3) return false
    return !blocks.some((b) => b.y === h && Math.abs(x - b.x) < b.w && Math.abs(z - b.z) < b.d)
  }
  function zone(x: number, z: number, y = 0) {
    if (y % storey > 0.01) return y < storey ? 'Grand staircase' : 'West stairs'
    if (y > storey) return z > 20 ? 'Sigma Epsilon Lounge' : 'Third-floor gallery'
    if (y === storey) {
      if (x > 12) return 'Archie M. Griffin Grand Ballroom'
      if (z < -20) return 'Glass Art Lounge'
      if (z > 20) return 'Danny Price Student Lounge'
      return x > 0 ? 'Grand Ballroom foyer' : 'Second-floor gallery'
    }
    if (x < -12) return 'Sloopy’s Diner'
    if (z > 21) return 'High Street lobby'
    if (z < -20) return x > 5 ? 'Union Market' : x < -5 ? 'Diner lobby' : 'Roth Lounge'
    if (x > 6 && z < -3) return 'Woody’s Tavern'
    if (x > 6 && z > 2) return 'Great Hall Meeting Room foyer'
    if (x < -6 && z > 0) return 'Information Center'
    if (x < -6 && z < 0) return 'Performance Hall foyer'
    return 'Great Hall'
  }
  return { block, floor, canWalk, zone }
}

export type Blocker = ReturnType<typeof routes>['block']

export function guard(h: Hall, x: number, z: number, u: number, v: number, y: number) {
  const length = Math.hypot(u - x, v - z)
  const n = Math.ceil(length / 1.4)
  for (let i = 0; i <= n; i++) {
    h.box(x + ((u - x) * i) / n, y + 0.53, z + ((v - z) * i) / n, 0.05, 1.08, 0.05, steel)
  }
  for (let i = 1; i < 8; i++) {
    const t = y + i * 0.13
    h.box((x + u) / 2, t, (z + v) / 2, Math.abs(u - x) + 0.021, 0.025, Math.abs(v - z) + 0.021, steel)
  }
  h.box((x + u) / 2, y + 1.09, (z + v) / 2, Math.abs(u - x) + 0.115, 0.075, Math.abs(v - z) + 0.115, walnut)
}

export function levels(h: Hall, block: Blocker) {
  const slab = (x: number, z: number, w: number, d: number, y: number) => {
    h.box(x, y - 0.39, z, w, 0.77, d, 0xe3d5c2)
    h.box(x, y - 0.04, z, w + 0.012, 0.08, d + 0.012, 0x86796b)
  }
  for (const y of [storey, 2 * storey]) {
    for (const s of [-1, 1]) {
      if (s === 1 && y === storey * 2) {
        // Leave the return stair open to the upper gallery.
        slab(8.86, 3.5, 6.28, 33, y)
        slab(7.0975, -19, 2.755, 12, y)
        slab(11.6125, -19, 0.775, 12, y)
      } else slab(s * 8.86, 0, 6.28, 40, y)
      guard(h, s * 5.76, -20, s * 5.76, 20, y)
      if (y === storey && s === -1) {
        guard(h, -5.76, -20, -5.09, -20, y)
        guard(h, -1.19, -20, 5.76, -20, y)
      } else {
        guard(h, -5.76, 20 * s, 5.76, 20 * s, y)
      }
      if (s === -1 && y === storey * 2) {
        slab(-3.14, -22.5, 17.72, 5, y)
        slab(0, -26.5, 24, 3, y)
      } else slab(0, 24 * s, 24, 8, y)
    }
    for (const s of [-1, 1]) {
      for (let z = -26; z <= 26; z += 2) {
        const x = Math.abs(z) > 20 ? s * 4 : y === storey * 2 && z < -12 ? s * 7.27 : s * 8.5
        h.cyl(x, y - 0.78, z, 0.126, 0.026, 0xfff2c8, true)
        h.cyl(x, y - 0.775, z, 0.145, 0.01, 0x594332)
      }
      for (let z = -20; z <= 20; z += 8) block(s * 6.14, y, z, 0.97, 0.97)
    }
  }

  for (const { x, z, w, base } of stairs) {
    const step = flight / 16,
      rise = storey / 32
    for (let i = 0; i < 32; i++) {
      const top = base + (i + 1) * rise
      const depth = i === 15 ? stairRun - 2 * flight + step : step
      const start = z - i * step - (i >= 16 ? stairRun - 2 * flight : 0)
      const center = start - depth / 2
      h.box(x, top - rise / 2, center, w, rise, depth, 0xb6aa96)
      h.box(x, top - 0.022, center, w + 0.03, 0.046, depth + 0.01, 0xdaceb9)
      h.box(x, top - 0.03, start, w + 0.04, 0.06, 0.025, 0x564942)
      if (base === 0) {
        h.box(x, top + 0.006, center, 0.73, 0.014, depth, 0x9e2030)
        h.box(x, top - rise / 2, start + 0.014, 0.73, rise, 0.014, 0x831923)
      }
    }
    for (const [a, b] of [
      [0, flight],
      [flight, stairRun - flight],
      [stairRun - flight, stairRun],
    ]) {
      const low = base + climb(a),
        high = base + climb(b)
      h.box(
        x,
        (low + high) / 2 - 0.12,
        z - (a + b) / 2,
        w,
        0.33,
        Math.hypot(high - low, b - a) + 0.1,
        0xad9d87
      ).rotation.x = Math.atan2(high - low, b - a)
    }
    for (const s of [-1, 1]) {
      const outer = x + (s * w) / 2
      h.box(outer, base + storey * 0.25, z - stairRun * 0.5, 0.1, storey * 0.5, stairRun - 2 * flight, 0xa89b8e)
      for (const [a, b] of [
        [0, flight],
        [flight, stairRun - flight],
        [stairRun - flight, stairRun],
      ]) {
        const low = base + climb(a),
          high = base + climb(b)
        const len = Math.hypot(high - low, b - a)
        const pitch = Math.atan2(high - low, b - a)
        h.box(outer, (low + high) / 2 - 0.05, z - (a + b) / 2, 0.15, 0.28, len + 0.05, 0x908783).rotation.x = pitch
        for (let i = 1; i <= 7; i++) {
          h.box(
            outer,
            (low + high) / 2 + 0.15 * i,
            z - (a + b) / 2,
            i === 7 ? 0.1 : 0.035,
            i === 7 ? 0.085 : 0.035,
            len + 0.04,
            i === 7 ? walnut : steel
          ).rotation.x = pitch
        }
        for (let i = 0; i < 4; i++)
          h.box(outer, low + 0.52 + ((high - low) * i) / 4, z - a - ((b - a) * i) / 4, 0.055, 1.06, 0.055, steel)
      }
    }
    if (base > 0) {
      for (const t of [-1, 1]) guard(h, x + (t * w) / 2, z, x + (t * w) / 2, z - stairRun, base + storey)
      guard(h, x - w / 2, z, x + w / 2, z, base + storey)
    }
  }
}
