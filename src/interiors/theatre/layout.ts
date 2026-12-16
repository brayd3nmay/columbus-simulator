// Seating blocks and curved cross aisles are based on BalletMet's 2023–24 map.
// Dimensions and the connecting stair galleries are approximations for walking.
export const rake = 0.009
export const depth = (x: number, z: number) => z + rake * x * x
export const lower = (z: number) => Math.max(0, z - 2) * 0.068
export const balcony = 7.18
export const tiers = [
  { name: 'Loge', start: 18.3, count: 7, rise: 0.3, base: balcony },
  { name: 'Mezzanine', start: 25.6, count: 10, rise: 0.34, base: balcony + 2.1 },
  { name: 'Balcony', start: 35.2, count: 11, rise: 0.365, base: balcony + 5.5 },
]
export const run = 0.8
export const stairTop = 22.88,
  stairBottom = 32.48
export const stairHeight = (z: number) => {
  const t = Math.min(1, Math.max(0, (z - stairTop) / (stairBottom - stairTop)))
  return (1 - t) * tiers[1].base + t * lower(33.6)
}
export function upper(d: number) {
  let h = balcony
  for (const tier of tiers) h += Math.min(tier.count, Math.max(0, (d - tier.start) / run)) * tier.rise
  return h
}

export const pitch = 0.534
export type Row = { center: number; count: number }
export function seatRows(index: number, section: number): Row[] {
  const sym = (c: number, n: number) => [
    { center: -c, count: n },
    { center: c, count: n },
  ]
  if (section < 0) {
    const count = Math.min(12, Math.min(4 + index, 38 - index))
    return [...sym(0.87 + 7 * pitch, 14), ...sym(9.96 + (count * pitch) / 2, count)]
  }
  if (section === 0) return [{ center: 0, count: 19 }, ...sym(6.62 + 7.5 * pitch, 15)]
  const n = section === 1 ? 14 : 13
  const edge = section === 1 ? 4 : Math.max(0, Math.min(4, 9 - index))
  return [
    { center: 0, count: section === 2 && index >= 8 ? 14 : 15 },
    ...sym(5.98 + (n * pitch) / 2, n),
    ...sym(14.64 + (edge * pitch) / 2, edge),
  ]
}

function bySeats(index: number, section: number, x: number) {
  return seatRows(index, section).some((b) => b.count && Math.abs(x - b.center) < b.count * pitch * 0.5 + 0.17)
}

function inGallery(x: number, z: number, y: number) {
  if (x > 21.78 || z < 21.08 || z > 34.4) return false
  if (x >= 19.24) return Math.abs(stairHeight(z) - y) < 0.35
  return (z > 32.94 && y < 3.7) || (z < 22.55 && y > 8.7)
}

export function canWalk(x: number, z: number, y = 0) {
  const a = Math.abs(x),
    d = depth(a, z)
  if (a > 17.58) return inGallery(a, z, y)
  if (y < 5) {
    if (z < 2.98 || z > 35.38 || (a > 16.94 && Math.abs(z - 33.6) > 0.68)) return false
    if (z < 6.7 && a > 8.7 + z) return false
    const row = Math.floor((d - 4.96) / 0.94)
    if (row < 0 || row >= 29) return true
    return !bySeats(row, -1, x)
  }
  if (d < 18.03 || d > 44.82 || (a > 16.94 && Math.abs(z - 21.82) > 0.64)) return false
  if (a > 16.75 && (d < 23.93 || d > 25.6) && d < 33.6) return false
  for (const [s, t] of tiers.entries()) {
    const row = Math.floor((d - t.start) / run)
    if (row >= 0 && row < t.count) return !bySeats(row, s, x)
  }
  return true
}

export function floor(x: number, z: number, y = 0) {
  if (Math.abs(x) > 17.58) return stairHeight(z)
  return y < 5 ? lower(z) : upper(depth(x, z))
}

export function zone(x: number, z: number, y = 0) {
  if (Math.abs(x) > 17.58) return x > 0 ? 'Right Stair Gallery' : 'Left Stair Gallery'
  if (y < 5) return z < 4.8 ? 'Stage Apron' : 'Orchestra'
  const d = depth(x, z)
  if (d < 24.6) return 'Loge'
  return d < 35 ? 'Mezzanine' : 'Balcony'
}
