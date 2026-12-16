import { Hall } from './geometry'
import { ballroomDoors, dinerDoor, storey, type Blocker, walnut, steel } from './levels'
import { directories, directoryBoard, gallery } from './gallery'

const pi = Math.PI
const oak = 0xba7944
const scarlet = 0xba152d
const onyx = 0x2c2224
const gold = 0xcfab73

/** Furnish the public galleries and the lounge clusters along the hall axis. */
export function furnish(h: Hall, block: Blocker) {
  function chair(x: number, y: number, z: number, angle: number, color = scarlet) {
    const cos = Math.cos(angle),
      sin = Math.sin(angle)
    function piece(u: number, v: number, w: number, width: number, height: number, depth: number, tint: number) {
      return h.box(x + u * cos + w * sin, y + v, z + w * cos - u * sin, width, height, depth, tint).rotateY(angle)
    }
    h.shadow(x, y, z, 1.68, 1.53)
    piece(0, 0.31, 0, 0.87, 0.47, 0.79, color)
    piece(0, 0.535, 0, 0.68, 0.11, 0.64, color)
    piece(0, 0.7, -0.35, 0.87, 0.54, 0.19, color).rotateX(-0.115)
    piece(0, 0.966, -0.38, 0.872, 0.017, 0.195, 0x822332)
    for (const s of [-1, 1]) {
      for (const v of [-0.28, 0.28]) piece(0.33 * s, 0.085, v, 0.07, 0.17, 0.08, walnut)
      piece(s * 0.37, 0.57, 0, 0.135, 0.32, 0.74, color)
      piece(s * 0.37, 0.73, 0, 0.147, 0.037, 0.72, oak)
    }
    block(x, y, z, 0.88, 0.88)
  }
  function roundTable(x: number, y: number, z: number) {
    h.shadow(x, y, z, 1.62, 1.62)
    h.cyl(x, y + 0.225, z, 0.42, 0.41, 0x70242b)
    h.cyl(x, y + 0.052, z, 0.435, 0.09, walnut)
    h.cyl(x, y + 0.441, z, 0.46, 0.053, oak)
    h.cyl(x, y + 0.477, z, 0.425, 0.017, 0xe6b481)
    block(x, y, z, 0.84, 0.84)
  }
  function bistro(x: number, z: number) {
    h.shadow(x, 0, z, 1.38, 2.92)
    h.box(x, 0.025, z, 0.58, 0.05, 0.58, onyx)
    h.cyl(x, 0.53, z, 0.064, 1, steel)
    h.box(x, 1.063, z, 0.85, 0.075, 0.79, oak)
    for (const s of [-1, 1]) {
      h.box(x, 0.76, z + s * 0.69, 0.53, 0.121, 0.48, scarlet)
      h.box(x, 1.114, z + s * 0.897, 0.54, 0.295, 0.064, 0xa4212c)
      for (const a of [-1, 1]) {
        h.box(x + a * 0.227, 0.65, z + s * 0.895, 0.048, 1.3, 0.05, oak)
        h.box(x + a * 0.227, 0.37, z + s * 0.52, 0.048, 0.74, 0.05, oak)
        h.box(x + a * 0.227, 0.34, z + s * 0.72, 0.045, 0.044, 0.39, oak)
      }
      h.box(x, 0.34, z + s * 0.52, 0.48, 0.045, 0.04, oak)
    }
    block(x, 0, z, 0.86, 1.98)
  }
  function plant(x: number, y: number, z: number) {
    h.shadow(x, y, z, 1.53, 1.56)
    h.cyl(x, y + 0.34, z, 0.32, 0.68, 0x724e35)
    h.cyl(x, y + 0.64, z, 0.36, 0.09, gold)
    h.cyl(x, y + 0.69, z, 0.31, 0.04, 0x342820)
    for (let i = 0; i < 22; i++) {
      const a = i * 2.4
      const u = Math.cos(a),
        v = Math.sin(a)
      const height = 1.18 + (i % 5) * 0.14
      h.beam(x, y + 0.64, z, x + 0.4 * u, y + height, z + 0.4 * v, 0.014, 0x384727)
      const leaf = h.box(
        x + 0.36 * u,
        y + height,
        z + 0.36 * v,
        0.155,
        0.52,
        0.058,
        [0x527633, 0x477047, 0x85923d][i % 3]
      )
      leaf.rotation.set(0, pi / 2 - a, 0)
      leaf.rotateX(0.57 + (i % 5) * 0.15)
    }
    block(x, y, z, 0.72, 0.72)
  }
  function directory(x: number, y: number, z: number) {
    h.box(x, y + 0.06, z, 0.92, 0.12, 0.52, onyx)
    h.box(x, y + 0.91, z, 0.77, 1.74, 0.11, walnut)
    h.panel(directoryBoard(y > 0), x, y + 1.19, z + 0.06, 0.742, 1.113)
    h.shadow(x, y, z, 1.65, 1.05)
    block(x, y, z, 0.83, 0.47)
  }
  directory(-0.47, 0, -8.12)
  directory(-3.1, storey, -26.37)

  for (const z of [-4.65, 0.87, 6.38]) {
    roundTable(0.12, 0, z)
    for (let i = 0; i < 4; i++) {
      const a = (i * pi) / 2 + 0.78
      chair(0.12 + 1.08 * Math.sin(a), 0, z + 1.06 * Math.cos(a), a + pi, i % 3 === 0 ? 0x81313b : scarlet)
    }
  }
  for (const s of [-1, 1]) {
    for (const z of [-16, -8, 0, 8, 16]) {
      if (s === 1 || z >= 0) bistro(s * 5.56, z)
      if (s === -1 || z >= 0) {
        chair(s * 6.94, storey, z - 1.19, s * 0.43)
        chair(s * 6.94, storey, z + 1.19, pi - s * 0.43, 0x892234)
        roundTable(s * 6.94, storey, z)
      }
      if (z === 0 || (z < 0 && s === -1)) plant(s * 9.1, 0, z + 2)
    }
    // Study desks tucked into the rail-side alcoves of the third gallery.
    for (const z of [-8, 0, 8]) {
      const x = 6.62 * s,
        y = 2 * storey
      h.box(x, y + 0.775, z, 0.92, 0.073, 2.65, oak)
      h.shadow(x, y, z, 1.53, 3.42)
      block(x, y, z, 0.98, 2.64)
      for (const d of [-1, 1]) {
        h.box(x, y + 0.377, z + 1.14 * d, 0.83, 0.756, 0.091, walnut)
        chair(x + 1.09 * s, y, z + 0.64 * d, -s * 1.51, 0x822730)
        h.box(x, y + 0.833, z + 0.61 * d, 0.34, 0.038, 0.24, d > 0 ? 0x324357 : 0xbbab7e).rotation.y = d * 0.16
        h.box(x, y + 0.84, z + 0.61 * d, 0.32, 0.025, 0.234, 0xeee5d7).rotation.y = d * 0.16
      }
      h.cyl(x, y + 0.84, z, 0.12, 0.053, onyx)
      h.cyl(x, y + 1.024, z, 0.014, 0.39, gold)
      h.cyl(x, y + 1.25, z, 0.102, 0.16, 0xffedc8, true)
      h.cyl(x, y + 1.331, z, 0.108, 0.026, gold)
      h.glow(x + 0.108 * s, y + 1.25, z, 0.91, 0.93, (s * pi) / 2)
    }
    for (const y of [0, storey, 2 * storey]) {
      plant(5.48 * s, y, 23.9)
      plant(5.48 * s, y, -23.9)
      for (const end of [-1, 1]) {
        if (!y && end > 0) continue
        const z = 23.38 * end,
          x = 3.23 * s
        chair(x - 0.88, y, z, 1.25 * end)
        chair(x + 0.88, y, z, -1.25 * end)
        roundTable(x, y, z)
      }
    }
  }
}

export function storefronts(h: Hall, block: Blocker) {
  const posters = gallery(),
    menus = directories()
  for (const s of [-1, 1]) {
    for (const y of [0, storey, 2 * storey]) {
      const portals = s === 1 && y === storey ? ballroomDoors : s === -1 && !y ? [dinerDoor] : []
      let start = -28
      for (const end of [...portals.map((z) => z - 1.7), 28]) {
        const z = (start + end) / 2
        h.box(12 * s, y + 2.62, z, 0.38, 5.25, end - start, 0xd5b992)
        h.box(11.77 * s, y + 0.11, z, 0.105, 0.22, end - start, walnut)
        start = end + 3.4
      }
      h.box(11.72 * s, y + 4.13, 0, 0.18, 0.15, 56, 0xf8e9d5)
      if (y) {
        const shorten = s === 1 && y === storey
        const length = shorten ? 40 : 56
        const center = shorten ? 8 : 0
        h.box(s * 11.1, y + 4.02, center, 1.35, 0.28, length, 0xe8d5ba)
        h.box(s * 10.38, y + 4.04, center, 0.06, 0.064, length, 0xffefd2, true)
      }
      for (let i = 0; i < 7; i++) {
        const z = i * 8 - 24
        if (y > 0 && s === 1 && z <= -13) continue
        if (portals.includes(z)) {
          h.box(12 * s, y + 4.16, z, 0.38, 2.17, 3.41, 0xd5b992)
          h.box(12 * s, y + 3.03, z, 0.56, 0.18, 3.66, walnut)
          h.box(12.08 * s, y - 0.032, z, 0.58, 0.09, 3.43, oak)
          for (const side of [-1, 1]) {
            h.box(12 * s, y + 1.52, z + 1.68 * side, 0.56, 3.04, 0.14, walnut)
            h.box(12 * s, y + 1.49, z + 1.596 * side, 0.51, 2.98, 0.038, gold)
          }
          continue
        }
        const counter = !y && ((s === -1 && [8, 16].includes(z)) || (s === 1 && z <= -8))
        if (counter) {
          h.box(s * 11.71, 1.86, z, 0.24, 3.54, 7.6, 0x482727)
          h.box(s * 9.86, 0.54, z, 1.11, 1.08, 7.16, oak)
          h.box(s * 9.86, 1.13, z, 1.28, 0.133, 7.23, onyx)
          block(s * 10.46, 0, z, 2.48, 7.21)
          for (const t of [0.18, 0.71]) h.box(s * 9.28, t, z, 0.07, 0.046, 7.15, walnut)
          for (const d of [-2, 0, 2]) {
            h.box(s * 11.45, 2.67, z + d, 0.23, 1.05, 1.81, onyx)
            const directory = s === -1 && z > 0
            const display = menus[(directory ? 0 : 3) + (d + 2) / 2]
            h.panel(display, s * 11.31, 2.67, z + d, 1.71, 0.96, (-s * pi) / 2)
            h.box(s * 10, 1.27, z + d, 0.2, 0.18, 0.19, onyx)
            h.box(s * 10, 1.47, z + d, 0.08, 0.34, 0.53, onyx)
            h.cyl(s * 9.69, 1.29, z + d + 0.5, 0.078, 0.18, 0xf6ece0)
          }
          continue
        }
        h.box(s * 11.705, y + 1.55, z, 0.19, 3.11, 3.95, 0x593723)
        for (const d of [-1, 1]) {
          h.box(s * 11.59, y + 1.43, z + d * 0.915, 0.12, 2.84, 1.8, oak)
          h.box(s * 11.515, y + 1.78, z + d * 0.915, 0.04, 1.34, 1.23, 0x392f2e)
          h.box(s * 11.47, y + 1.78, z + d * 0.915, 0.07, 1.23, 1.13, 0x7d6653)
          h.box(s * 11.43, y + 1.11, z + d * 0.13, 0.055, 0.51, 0.041, gold)
          h.box(s * 11.63, y + 1.74, z + d * 2.98, 0.13, 1.84, 1.27, walnut)
          const poster = posters[(i + y / storey + d + 1) % 4]
          h.panel(poster, s * 11.555, y + 1.74, z + d * 2.98, 1.16, 1.74, (-s * pi) / 2)
        }
      }
    }
  }
  h.placard(-1, 9.51, 3.45, 16, 'Ohio Union', true)
  h.placard(-1, 9.51, 3.45, 8, 'Information Center', true)
  h.placard(1, 9.51, 3.45, -24, 'Union Market', true)
  h.placard(1, 9.51, 3.45, -16, 'Union Market')
  h.placard(1, 9.51, 3.45, -8, 'Woody’s Tavern')
  h.placard(1, 11.39, 3.52, 8, 'Great Hall Meeting Room')
  h.placard(-1, 11.39, 3.52, -8, 'Performance Hall')
  h.placard(-1, 11.39, 3.52, -16, 'Sloopy’s Diner   →', true)
  for (const z of ballroomDoors) {
    h.placard(1, 11.57, storey + 3.54, z, 'Archie M. Griffin Grand Ballroom', true)
  }
}
