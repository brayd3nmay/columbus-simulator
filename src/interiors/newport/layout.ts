// Approximate public GA configuration. X across the room, Z from downstage to High Street.
export const deck = 0.64,
  balcony = 4.42,
  edge = 6.68,
  bend = 11.34
export const rise = 0.17,
  first = 22.32,
  last = 28.08
export const stairStart = 32.48,
  stairEnd = 39.56
export const ramp = (x: number) => Math.min(1, Math.max(0, x))
export function upper(z: number) {
  return balcony + 16 * rise * ramp((z - first) / (last - first))
}
export function lobbyStair(z: number) {
  return balcony + (deck - balcony) * ramp((z - stairStart) / (stairEnd - stairStart))
}
export function pit(x: number, z: number) {
  return deck * Math.max(ramp((Math.abs(x) - 5.36) / 1.16), ramp((z - 13.12) / 1.16))
}

type Wall = [x: number, z: number, w: number, d: number]
export class Layout {
  private lower: Wall[] = []
  private high: Wall[] = []
  block(x: number, z: number, w: number, d: number, up = false, pad = 0.25) {
    const list = up ? this.high : this.lower
    list.push([x, z, w / 2 + pad, d / 2 + pad])
  }
  canWalk = (x: number, z: number, y = 0) => {
    const a = Math.abs(x)
    const top = y > 2.5
    if (z >= 30.8) {
      if (a > 3.85 || z > 41.62) return false
      if (x > 0.26 && z > 32.25 && z < 39.78) return x > 0.55 && Math.abs(lobbyStair(z) - y) < 0.25
      if (y > deck + 0.17 && y < balcony - 0.17) return false
      if (top && (z > 32.32 || x < 0.51)) return false
      if (!top && x > -0.19 && z < 39.72) return false
      if (z < 31.44 && (a > 3.5 || (top ? x < 0.54 : x > -0.38))) return false
      return true
    }
    if (a > 10.94 || z < 1.64) return false
    if (top) {
      if (Math.hypot(x, Math.max(0, z - bend)) < edge + 0.32) return false
      if (z < 12.35 && a > 9.41) return false
      if (z > first - 0.11 && z < last + 0.92 && Math.abs(a - 7.55) < 0.24) return false
      if (a < 7.82 && Math.abs(z - last - 0.64) < 0.26) return false
      if (z > 30.46 && a > 3.5) return false
    } else {
      if (z < 3.64 && a > 8.65) return false
      if (z < 13.16 && a > 5.05 && a < 6.66 && (z < 6.27 || z > 8.64)) return false
    }
    const walls = top ? this.high : this.lower
    for (const [u, v, w, d] of walls) if (Math.abs(x - u) < w && Math.abs(z - v) < d) return false
    return true
  }
  floor = (x: number, z: number, y = 0) => {
    if (x > 0.25 && z > 32.2 && z < 39.8) return lobbyStair(z)
    if (z > 30.8) return y > 2.5 ? balcony : deck
    if (y > 2.5) return Math.abs(x) <= 7.55 && z < last + 0.64 ? upper(z) : balcony
    return pit(x, z)
  }
  zone = (x: number, z: number, y = 0) => {
    if (z >= 30.8) return z > 32.25 && z < 39.8 && x > 0.25 ? 'Marble Staircase' : 'High Street Lobby'
    if (y > 2.5) {
      if (z > 22) return 'Balcony Steps'
      if (Math.abs(x) > 6.3 && z < 16) return x < 0 ? 'House Left Balcony' : 'House Right Balcony'
      return 'Wraparound Balcony'
    }
    if (z > 20) return 'Main Bar'
    if (z > 14.4) return 'Sound Desk'
    if (Math.abs(x) > 5.2) return x < 0 ? 'House Left Tables' : 'House Right Wing'
    return z < 3.8 ? 'Front Row' : 'General Admission'
  }
}
