import * as T from 'three'
import { Studio, brass, bronze, glint, gold, pi } from './studio'
import { arch, candles, medallion, pilaster, swag } from './carving'
import type { Finishes } from './patterns'
import { lower, stairBottom, stairHeight, stairTop, upper } from './layout'

function wayfinding(label: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 128
  const g = canvas.getContext('2d')!
  g.fillStyle = '#401c18'
  g.fillRect(0, 0, 512, 128)
  g.strokeStyle = '#edb263'
  g.lineWidth = 5
  g.strokeRect(5, 5, 502, 118)
  g.strokeRect(14, 14, 484, 100)
  g.font = 'bold 48px Georgia,serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = '#ffe9b8'
  g.fillText(label, 256, 67)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function portal(s: Studio, x: number, y: number, label: T.Texture) {
  const h = 2.94
  for (const side of [-1, 1]) {
    const a = x + side * 1.08
    s.box(a, y, 0.06, 0.22, h, 0.24, bronze)
    s.box(a - 0.08 * side, y, 0.18, 0.055, h, 0.06, gold)
    s.box(a, y, 0.14, 0.33, 0.21, 0.27, brass)
    s.box(a, y + h - 0.26, 0.14, 0.34, 0.26, 0.31, gold)
    candles(s, x + side * 1.47, y + 1.9, 0.33)
  }
  s.box(x, y + h, 0.11, 2.63, 0.18, 0.4, brass)
  s.box(x, y + h + 0.18, 0.11, 2.69, 0.06, 0.42, glint)
  s.texture(label, () => s.panel(x, y + h + 0.35, 0.1, 1.62, 0.4, 0xffffff, 1.6))
}

function stairs(s: Studio, m: Finishes, side: number) {
  const left = side * 17.92,
    right = side * 22.16
  const steps = 40,
    dz = (stairBottom - stairTop) / steps,
    dy = (stairHeight(stairTop) - stairHeight(stairBottom)) / steps
  const start = 20.74,
    end = 34.72
  function tread(a: number, b: number, y: number) {
    const u = a > stairTop - 0.01 && b < stairBottom + 0.01 ? 19.07 * side : left
    s.texture(m.carpet, () =>
      s.quad(
        [u, y, a],
        [right, y, a],
        [right, y, b],
        [u, y, b],
        0xf7c496,
        1,
        1,
        [0, 0],
        [3, 0],
        [3, b - a],
        [0, b - a],
      ),
    )
  }
  tread(start, stairTop, stairHeight(stairTop))
  tread(stairBottom, end, stairHeight(stairBottom))
  for (let j = 0; j < steps; j++) {
    const z = stairTop + j * dz,
      y = stairHeight(z)
    s.box(side * 20.616, y - dy, z + 0.006, 3.1, dy, 0.012, 0x461b11)
    s.box(side * 20.616, y - 0.039, z, 3.1, 0.04, 0.048, glint)
    tread(z, z + dz, y - dy)
  }
  // A descending carpeted stair rejoins the rear orchestra cross aisle.
  for (const u of [18.98, 22.15]) {
    const x = side * u,
      a = stairTop - 0.16,
      b = stairBottom + 0.16
    const p = stairHeight(a),
      q = stairHeight(b)
    s.texture(m.brocade, () => {
      s.quad(
        [x, p - 0.13, a],
        [x, q - 0.13, b],
        [x, q + 4.28, b],
        [x, p + 4.28, a],
        0xffe2ab,
        0.8,
        1,
        [0, 0],
        [7, 0],
        [7, 3],
        [0, 3],
      )
    })
    for (const h of [0.22, 1.19, 3.86]) {
      s.rod([x, p + h, a], [x, q + h, b], 0.065, gold, 6)
    }
    const offset = x + (u < 20 ? 0.13 : -0.13) * side
    s.rod([offset, p + 0.91, a], [offset, q + 0.91, b], 0.067, gold, 8)
    for (let j = 0; j < 4; j++) {
      const z = stairTop + dz * (j * 10 + 5),
        y = stairHeight(z)
      if (u > 20) {
        s.orb(offset, y + 2.4, z, 0.19, 0.32, 0xffe5b8, 2.2)
        s.glow(offset - 0.16 * side, y + 2.4, z, 2.32, 0.91)
      }
      s.rod([x, y + 1, z], [offset, y + 0.9, z], 0.04, bronze)
    }
  }
  s.texture(m.panel, () => {
    for (const [a, b] of [
      [start, stairTop - 0.16],
      [stairTop - 0.16, stairBottom + 0.16],
      [stairBottom + 0.16, end],
    ]) {
      const ya = stairHeight(a),
        yb = stairHeight(b)
      s.quad(
        [left, ya + 4.26, a],
        [right, ya + 4.26, a],
        [right, yb + 4.26, b],
        [left, yb + 4.26, b],
        0xffd0ba,
        0.78,
        0.78,
        [0, 0],
        [3, 0],
        [3, b - a],
        [0, b - a],
      )
      s.quad(
        [right, ya, a],
        [right, yb, b],
        [right, yb + 4.28, b],
        [right, ya + 4.28, a],
        0xfac27b,
        0.83,
        0.94,
        [0, 0],
        [b - a, 0],
        [b - a, 3],
        [0, 3],
      )
    }
    for (const z of [start, end]) {
      const y = stairHeight(z)
      s.panel(side * 20, y, z, 4.33, 4.3, 0xffe8ba, 0.88, 1, 2, 2)
    }
  })
  // Narrow inner return walls at the two landings.
  for (const [z, y] of [
    [stairTop, stairHeight(stairTop)],
    [stairBottom, stairHeight(stairBottom)],
  ]) {
    s.box(side * 18.47, y - 0.06, z, 1.17, 4.32, 0.077, 0xbf764a)
  }
}

function boxSeat(s: Studio, m: Finishes, x: number, y: number) {
  s.panel(x, y, 0.077, 3.46, 4.65, 0x29121b)
  for (const side of [-1, 1]) {
    const u = x + 1.73 * side
    s.box(u, y, 0.29, 0.25, 4.63, 0.36, brass)
    s.box(u + side * 0.15, y, 0.33, 0.14, 4.63, 0.37, gold)
    s.box(u - side * 0.25, y, 0.23, 0.42, 4.6, 0.14, 0x761414)
    s.box(u - side * 0.25, y + 1.81, 0.29, 0.51, 0.16, 0.2, gold)
    swag(s, x + side * 0.83, y + 4.5, 0.29, 1.7, 1.06, true, 15)
  }
  s.box(x, y + 4.51, 0.22, 3.9, 0.28, 0.62, gold)
  medallion(s, x, y + 4.55, 0.57, 0.42)
  // Projecting bow front, gilded cartouches and a polished top rail.
  for (let j = 0; j < 9; j++) {
    const a = -1.84 + (j * 3.68) / 9,
      b = a + 3.68 / 9,
      u = 0.98 - 0.174 * a * a,
      v = 0.98 - 0.174 * b * b
    s.texture(m.rail, () =>
      s.quad([x + a, y, u], [x + b, y, v], [x + b, y + 0.76, v], [x + a, y + 0.76, u], 0xffe2be),
    )
    s.rod([x + a, y, u], [x + b, y, v], 0.068, gold)
    s.rod([x + a, y + 0.76, u], [x + b, y + 0.76, v], 0.073, glint)
    s.quad([x + a, y, u], [x + b, y, v], [x + b, y, 0.08], [x + a, y, 0.08], bronze)
  }
}

function rearDoors(s: Studio, x: number, z: number, y: number) {
  s.panel(x, y, z, 3.04, 2.66, 0x321517)
  for (const d of [-1, 1]) {
    s.box(x + 1.51 * d, y, z, 0.12, 2.81, 0.25, gold)
    s.panel(x + 0.77 * d, y + 0.22, z - 0.022, 1.19, 2.08, 0x71342c, 0.76, 1.08)
    s.box(x + 0.18 * d, y + 1.04, z - 0.15, 0.082, 0.46, 0.12, glint)
  }
  s.box(x, y + 2.66, z, 3.29, 0.17, 0.27, brass)
  s.box(x, y + 2.79, z - 0.025, 3.46, 0.057, 0.31, glint)
  medallion(s, x, y + 3.13, z - 0.08, 0.35)
}

export function room(s: Studio, m: Finishes) {
  const orchestra = wayfinding('ORCHESTRA'),
    loge = wayfinding('LOGE  •  BALCONY')
  for (const side of [-1, 1]) {
    stairs(s, m, side)
    s.local(side * 18, 0, (-side * pi) / 2, () => {
      // Preserve real holes in the walls wherever the walkable stairs connect.
      for (const [lo, hi, start, end, mid, h] of [
        [0, 6.63, 0, 36, 33.6, lower(33.6)],
        [6.63, 18, 0, 45.39, 21.85, stairHeight(stairTop)],
      ]) {
        const panel = (a: number, b: number, y: number, v: number) => {
          s.texture(m.brocade, () =>
            s.panel((side * (a + b)) / 2, y, 0, b - a, v - y, 0xf4d2ac, 0.71, 0.96, (b - a) / 1.7, (v - y) / 1.7),
          )
        }
        panel(start, mid - 1, lo, hi)
        panel(mid + 1, end, lo, hi)
        panel(mid - 1, mid + 1, lo, h - 0.085)
        panel(mid - 1, mid + 1, h + 3, hi)
        portal(s, side * mid, h, lo === 0 ? loge : orchestra)
      }
      s.box(side * 22, 6.34, 0.09, 44, 0.24, 0.38, gold)
      for (let i = 0; i < 6; i++) {
        const a = 6.28 + i * 5.71,
          base = lower(a)
        const x = side * a
        const foot = i === 5 ? 6.59 : base
        pilaster(s, m, x, foot, 0.21, 0.295, 15.24 - foot)
        if (i !== 5) {
          candles(s, x, 4.69, 0.68)
          candles(s, x, 10.47, 0.71, true)
        }
        if (i < 5) {
          const u = x + side * 2.855
          if (i !== 2) {
            boxSeat(s, m, u, 7.42)
            arch(s, m, u, 12.02, 0.14, 2.41, 3.69)
          } else {
            arch(s, m, u, 13.27, 0.18, 2.48, 3.01)
          }
          // Gilded scalloped canopy rises into the painted barrel vault.
          arch(s, m, u, 15.44, 1.15, 2.78, 4.23)
          s.box(u, 15.19, 0.64, 5.46, 0.26, 1.29, brass)
          s.box(u, 15.37, 0.69, 5.46, 0.12, 1.4, glint)
          for (let j = -1; j <= 1; j++) {
            s.lathe(
              u + j,
              1.31,
              [
                [15.49, 0.13],
                [15.55, 0.089],
                [15.61, 0],
              ],
              glint,
              7,
              2.3,
            )
            s.glow(u + j, 15.59, 1.52, 1.63, 0.7)
          }
          if (i < 4) {
            s.texture(m.panel, () => s.panel(u, base + 0.29, 0.09, 4.19, 5.93 - base, 0xe4bc94, 0.36, 0.61))
            swag(s, u, 6, 0.3, 4.81, 1.11, false, 16)
          }
        }
      }
      for (let j = 0; j < 2; j++) {
        const y = 15.93 + j * 0.36
        s.box(side * 39.72, y, 0.25, 8.45, 0.14, 0.45, gold)
      }
      for (let j = 0; j < 3; j++) swag(s, side * (36.72 + j * 2.64), 18, 0.61, 2.62, 1.31, true, 17)
    })
  }
  s.texture(m.brocade, () => {
    s.panel(0, lower(35.8) - 0.22, 35.9, 36, 4.77, 0xffdeb8, 0.84, 1.21, 19, 3.1)
    s.panel(0, 6.68, 45.39, 36, 15.8, 0xffce95, 0.67, 1, 20, 10)
  })
  for (let i = -3; i <= 3; i++) {
    const x = 5.11 * i
    rearDoors(s, x, 35.76, lower(35.76))
    candles(s, x + 2.04, 4.87, 35.48)
    s.box(x, 5.9, 35.51, 5.19, 0.26, 0.49, brass)
    swag(s, x, 21.53, 45.08, 5.15, 1.33, true, 17)
    candles(s, x + 1.79, 19.54, 45.01)
    if (i % 2 === 0) rearDoors(s, x, 45.27, upper(44))
  }
}
