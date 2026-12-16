import { east, west } from '../engineering/frame'
import { local } from '../fisher/studio'
import { type Bay } from '../stadium/geometry'
import { type Block, dark } from './frame'

function blade(b: Block, f: Bay, x: number, top: number, scale: number) {
  const w = 2.24 * scale,
    h = 10.73 * scale
  const z = 0.41 + w * 0.5
  b.core.box(f, x, top - h / 2, z, 0.291, h, w, 0x151c28)
  for (const k of [-1, 1]) {
    const sign = local(f, x, z, k === 1 ? east : west)
    b.core.panel(sign, 0, top - h / 2, 0.158, w - 0.098, h - 0.11, 0x1c2431)
    for (const [j, c] of Array.from('WOSU').entries()) {
      const y = top - h * (0.143 + j * 0.235)
      b.lintel(sign, c, 0, y, 0.184, w * (c === 'W' ? 0.967 : 0.826), 2.623 * scale, 0xe7eff6)
      b.detail.panel(sign, w * 0.5 - 0.046, y, 0.164, 0.029, 2.4 * scale, 0x444d5a)
    }
  }
  for (const v of [0.07, 0.41, 0.77, 0.94]) b.detail.box(f, x, top - v * h, 0.219, 0.102, 0.142, 0.65, dark)
}
export function wosu(b: Block) {
  const brick = 0xb46c4c,
    spandrel = 0x487083,
    iron = 0x25303c
  const { core, s, detail } = b
  b.tier(b.points, -0.92, 20.83, brick, 0xcac7c1)
  const { f: side, width: w } = b.walls[4],
    { f: face, width: front } = b.walls[3]
  // Lower glass ribbon around the studio, stepped two sides of the corner
  // at 14th. Continuous frit bands occur at the actual four floor levels.
  function glass(f: Bay, x: number, width: number, h: number, n: number) {
    b.facade(f, x, (h + 4.67) / 2, 0.074, width, h - 4.67, n, 3, 0x6286a3, iron)
    for (const y of [4.92, 6.16, 10.99, 15.85, h - 0.319]) {
      if (y > h + 0.064) continue
      const band = y < 5 ? 0.426 : y > h - 0.5 ? 0.412 : 0.91
      core.panel(f, x, y, 0.193, width, band, spandrel)
      detail.panel(f, x, y - band / 2, 0.22, width, 0.094, iron)
      detail.panel(f, x, y + band / 2, 0.22, width, 0.065, iron)
    }
    core.box(f, x, h, 0.11, width + 0.121, 0.184, 0.394, dark)
    for (let j = 0; j <= n; j++)
      detail.panel(f, x + width * (j / n - 0.5), (h + 4.58) / 2, 0.229, 0.048, h - 4.58, 0x222a31)
  }
  glass(face, 0, front - 0.049, 20.71, 10)
  glass(side, w / 2 - 5.53, 11.03, 19.74, 7)
  core.panel(face, 0, 2.15, 0.069, front, 5.11, iron)
  core.panel(side, w / 2 - 5.54, 2.15, 0.074, 11.03, 5.11, iron)
  b.facade(face, 1.07, 2.33, 0.138, front - 3.16, 4.41, 8, 2, 0x23333f, dark)
  b.facade(side, w / 2 - 6.39, 2.33, 0.139, 8.171, 4.41, 5, 2, 0x23333f, dark)
  // Black entrance box and black porcelain base return.
  for (const [f, x, width] of [
    [face, -front / 2 + 3.49, 7],
    [side, w / 2 - 3.81, 7.64],
  ] as const) {
    core.box(f, x, 1.783, 0.213, width, 4.352, 0.532, dark)
    for (let j = 1; j < 4; j++) detail.panel(f, x, j * 0.949, 0.483, width, 0.031, 0x111722)
    detail.panel(f, x, 3.736, 0.483, width, 0.074, iron)
    b.facade(f, x - 0.639, 2.118, 0.53, 3.69, 3.2, 3, 1, 0x2c4350, iron)
    b.door(f, x - 0.532, 0.067, 0.58, 2, iron, 2.9)
  }
  b.lintel(side, 'WOSU', w / 2 - 1.545, 1.743, 0.561, 1.762, 0.382, 0xf1f7ff)
  b.lintel(side, 'PUBLIC MEDIA', w / 2 - 1.545, 1.413, 0.561, 1.742, 0.187, 0xb5c3cc)
  for (const [x, width] of [
    [-15.53, 1.931],
    [-10.775, 1.981],
    [-4.3, 7.161],
    [5.36, 1.972],
  ]) {
    b.facade(side, x, 10.129, 0.064, width, 17.921, width > 4 ? 4 : 1, 4, 0x364e61, dark)
    for (const y of [5.94, 10.61, 15.12]) core.panel(side, x, y, 0.183, width, 1.615, 0x313641)
    detail.box(side, x, 1.104, 0.09, width + 0.119, 0.089, 0.281, dark)
  }
  const { f: back, width: across } = b.walls[0]
  for (let j = 0; j < 6; j++) {
    const x = ((j - 2.5) * across) / 6
    b.facade(back, x, 10.75, 0.083, j === 3 ? 5.07 : 2.083, 16.401, 2, 4, 0x465561, iron)
  }
  const { f: rear, width: rw } = b.walls[5]
  b.facade(rear, 0, 10.941, 0.073, rw - 6.651, 15.711, 12, 4, 0x395370, iron)
  b.door(rear, 0, 0.03, 0.175, 2)
  for (const i of [1, 2]) {
    const { f, width } = b.walls[i]
    b.facade(f, i === 2 ? 0.524 : -0.524, 10.82, 0.066, width * 0.415, 17.471, 1, 4, 0x354e67, dark)
    for (const y of [5.87, 10.52, 15.22]) core.panel(f, i === 2 ? 0.524 : -0.524, y, 0.19, width * 0.446, 1.621, iron)
  }
  blade(b, face, -front / 2 + 0.22, 18.862, 1)
  blade(b, side, -w / 2 + 0.99, 12.892, 0.681)
  b.pave(side, 0, 1.43, w, 2.95, 0x986855)
  b.pave(face, 0, 1.51, front + 3.6, 3.36, 0xada394)
  b.hedge(face, 3.363, 2.02, 8.911)
  b.hedge(face, 2.943, 2.92, 7.86)
  b.plant(1.21, -8.135, 20.84, 6.27, 3.917, 2.094)
  b.plant(1.84, 5.218, 20.84, 11.383, 3.199, 1.96)
  b.plant(-2.01, 0.237, 20.84, 6.4, 2.431, 2.24)
  b.plant(7.153, -12.89, 20.84, 2.127, 5.282, 1.733)
  for (const [x, z] of [
    [-6.41, -5.14],
    [-2, -14.621],
    [4.14, -12.24],
  ]) {
    b.round(b.frame, x, z, 20.81, 22.483, 0.206, iron, 0.206, 8, s.fine)
    b.round(b.frame, x, z, 22.483, 23.152, 0.273, 0xece9e3, 1.281, 16, s.fine)
    b.round(b.frame, x, z, 22.483, 23.152, 0.27, 0xcad0cf, 1.246, 16, s.fine)
    b.round(b.frame, x, z, 22.483, 23.48, 0.056, iron, 0.118, 8, s.fine)
  }
}
