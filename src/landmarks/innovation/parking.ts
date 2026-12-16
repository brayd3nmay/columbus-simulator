import { sites, type Name } from './sites'

// Missing Kinnear and Kenny Road lots in the 2025 Columbus aerial. Each
// start point is a stall centre in its building's local frame. Keep drive
// aisles, landscaped islands and pedestrian access to the doors free.
type Row = [name: Name, x: number, z: number, count: number, cross?: boolean]
const spaces: Row[] = [
  ['metro', -51.11, -38.38, 14, true],
  ['metro', -51.11, 5.88, 14, true],
  ['metro', 34.41, -38.38, 14, true],
  ['metro', 34.41, 5.88, 14, true],
  ['metro', -32.74, 63.08, 11],
  ['metro', 5.58, 63.08, 8],
  ['automotive', -23.98, 42.88, 12],
  ['automotive', 19.4, 42.88, 3],
  ['automotive', 28.55, -17.26, 20, true],
  ['automotive', -19.51, -42.96, 8],
  ['vehicle', -42.32, 21.81, 8],
  ['vehicle', -11.195, 21.81, 3],
  ['vehicle', -38.91, -24.84, 21],
  ['vehicle', -41.76, -8.24, 6],
  ['bank', 24.46, -23.27, 14, true],
  ['bank', 38.09, -23.27, 14, true],
  ['bank', 33.21, 28.82, 6],
  ['clinical', -53.49, 21.37, 13],
  ['supercomputer', -29.64, 31.68, 22],
  ['electro', 13.1, 24.14, 12],
  ['electro', -13.24, 40.17, 8],
]
export function innovationParking(add: (x: number, z: number, angle: number, count: number) => void) {
  for (const [name, x, z, count, cross] of spaces) {
    const [, a, b, degrees] = sites[name]
    const angle = (degrees * Math.PI) / 180
    const c = Math.cos(angle),
      s = Math.sin(angle)
    add(a + c * x - s * z, b + s * x + c * z, angle + (cross ? Math.PI / 2 : 0), count)
  }
}
