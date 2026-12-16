import { DataTexture, LinearFilter, LinearMipmapLinearFilter, Matrix4, RedFormat } from 'three'
import { Studio, brass, bronze, glint, gold, type Point } from './studio'
import { balcony, lower, pitch, rake, run, seatRows, tiers, upper } from './layout'
import type { Finishes } from './patterns'

// Local seat faces the stage along -Z. A sloped upholstered back catches a seam
// of light on its crown; one shared armrest per seat keeps the mesh compact.
function chair() {
  const s = new Studio()
  const velvet = 0xdc2731
  const ring = [
    [-0.244, 0.43],
    [-0.244, 0.93],
    [-0.205, 0.987],
    [0, 1.01],
    [0.205, 0.987],
    [0.244, 0.93],
    [0.244, 0.43],
  ]
  const edge = (i: number, offset: number): Point => [ring[i][0], ring[i][1], 0.115 + ring[i][1] * 0.115 + offset]
  for (let i = 0; i < ring.length - 1; i++) {
    const a = edge(i, 0),
      b = edge(i + 1, 0),
      c = edge(i + 1, -0.115),
      d = edge(i, -0.115)
    s.quad(a, b, c, d, velvet, i === 0 || i === 5 ? 0.59 : 1.3)
    s.tri(a, b, [0, 0.43, a[2] - 0.115 * (a[1] - 0.43)], 0x97181e, 0.82)
    s.tri(c, d, [0, 0.43, a[2] - 0.115 * (a[1] - 0.43) - 0.115], velvet, 0.84)
  }
  s.box(0, 0.093, 0.13, 0.092, 0.364, 0.11, 0x311718)
  s.box(0, -0.087, 0.13, 0.18, 0.192, 0.24, 0x301416)
  s.quad([-0.23, 0.43, 0.15], [0.23, 0.43, 0.15], [0.23, 0.49, -0.31], [-0.23, 0.49, -0.31], velvet, 0.32, 0.86)
  s.panel(0, 0.373, -0.31, 0.46, 0.12, velvet, 0.32, 0.69)
  s.box(-0.263, 0.59, -0.033, 0.04, 0.054, 0.4, 0x4a1b13)
  s.panel(-0.257, 0.17, 0.15, 0.052, 0.43, bronze)
  for (const side of [-1, 1]) {
    const x = 0.23 * side
    s.quad([x, 0.33, 0.146], [x, 0.37, -0.31], [x, 0.49, -0.31], [x, 0.43, 0.15], 0x7e1314)
  }
  s.quad([-0.27, 0.18, 0.134], [-0.27, 0.56, 0.134], [-0.27, 0.59, -0.19], [-0.27, 0.43, -0.19], bronze)
  s.quad([-0.23, 0.33, 0.148], [0.23, 0.33, 0.148], [0.23, 0.43, 0.148], [-0.23, 0.43, 0.148], 0x491318)
  s.panel(-0.257, 0.49, 0.154, 0.052, 0.07, brass)
  return s
}

// Bake soft occlusion beneath the actual seats into a shared single-channel
// texture. Orchestra z=2..36, balcony z=15..46 shifted 24 m down the atlas.
function seatShadows(poses: { matrix: Matrix4 }[]) {
  const w = 512,
    scale = w / 36
  const mask = new Uint8Array(w * w * 2).fill(255)
  for (const { matrix } of poses) {
    const [x, y, z] = matrix.elements.slice(12)
    const cx = (x + 18) * scale - 0.5,
      cz = (z + (y > 6 ? 24 : 0) + 0.075) * scale - 0.5
    for (let j = Math.ceil(cz - 9); j <= cz + 9; j++) {
      for (let i = Math.ceil(cx - 9); i <= cx + 9; i++) {
        const r2 = ((i - cx) ** 2 + (j - cz) ** 2) / 81
        if (r2 < 1) mask[i + j * w] *= 1 - 0.919 * (1 - r2) ** 2
      }
    }
  }
  const tex = new DataTexture(mask, w, w * 2, RedFormat)
  tex.magFilter = LinearFilter
  tex.minFilter = LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.needsUpdate = true
  return tex
}

export function seats(s: Studio, m: Finishes) {
  const poses: { matrix: Matrix4; gain: number }[] = []
  function row(index: number, tier: number, d: number) {
    for (const { center, count } of seatRows(index, tier)) {
      for (let i = 0; i < count; i++) {
        const x = center + (i + 0.5 - count * 0.5) * pitch,
          z = d - rake * x * x
        const y = tier < 0 ? lower(z) : upper(d)
        const matrix = new Matrix4().makeRotationY(Math.atan(x * 0.018))
        matrix.setPosition(x, y + 0.018, z)
        const gain = (0.94 + 0.14 * Math.sin(x * 480 + d * 31)) * (tier < 0 && z > 17 ? 0.72 : 1)
        poses.push({ matrix, gain })
      }
    }
  }
  for (let i = 0; i < 29; i++) row(i, -1, 5.43 + i * 0.94)
  // Curved terracing, recessed aisle lights and carpeted tread strips.
  for (const [section, tier] of tiers.entries()) {
    for (let i = 0; i < tier.count; i++) {
      const d = tier.start + (i + 0.5) * run
      row(i, section, d)
      for (const side of [-1, 1]) {
        const x = (section === 0 ? 5.82 : 4.98) * side
        s.box(x, upper(d) - 0.095, d - rake * x * x - 0.314, 0.094, 0.041, 0.04, 0xffce69, 3)
      }
    }
  }
  s.instances(chair(), poses)
  s.shadowMap(m.carpet, seatShadows(poses))
  // Orchestra carpet and underside of the cantilevered balcony.
  s.texture(m.carpet, () => {
    s.quad(
      [-18, lower(2), 2],
      [18, lower(2), 2],
      [18, lower(36), 36],
      [-18, lower(36), 36],
      0xffffff,
      0.94,
      0.61,
      [0, 0],
      [33, 0],
      [33, 31],
      [0, 31],
    )
  })
  const point = (x: number, d: number, y: number): Point => [x, y, d - rake * x * x]
  function strip(d: number, e: number, a: number, b: number, c: number, nx = 1, ny = 1, gain = 1) {
    for (let j = 0; j < 28; j++) {
      const x = (36 * j) / 28 - 18,
        u = (36 * (j + 1)) / 28 - 18
      s.quad(
        point(x, d, a),
        point(u, d, a),
        point(u, e, b),
        point(x, e, b),
        c,
        gain,
        gain,
        [(j * nx) / 28, 0],
        [((j + 1) * nx) / 28, 0],
        [((j + 1) * nx) / 28, ny],
        [(j * nx) / 28, ny],
      )
    }
  }
  s.texture(m.carpet, () => {
    for (let i = 0; i < tiers.length; i++) {
      const tier = tiers[i]
      const start = i === 0 ? 17.76 : tiers[i - 1].start + tiers[i - 1].count * run
      strip(start, tier.start, tier.base, tier.base, 0xffffff, 34, 1.3)
      for (let j = 0; j < 2 * tier.count; j++) {
        const d = tier.start + (j * run) / 2
        const h = upper(d + run / 4)
        strip(d, d + run / 2, h, h, 0xffffff, 34, 0.4)
        strip(d, d, h - tier.rise / 2, h, 0xf8bc8d, 26, 0.12)
      }
    }
    strip(44, 49, upper(44), upper(44), 0xffffff, 30, 5)
  })
  for (const tier of tiers) {
    for (let i = 0; i < 2 * tier.count; i++) {
      const d = tier.start + i * 0.4
      strip(d, d + 0.023, upper(d + 0.2) + 0.004, upper(d + 0.2) + 0.004, 0x9d622d)
    }
    const end = tier.start + tier.count * run
    strip(end, end, upper(end - 0.2), upper(end), 0x6c2118)
  }
  s.texture(m.panel, () => strip(17.74, 39.2, 6.38, 6.38, 0xffc896, 16, 9, 0.44))
  s.texture(m.rail, () => strip(17.74, 17.74, 6.44, 7.48, 0xffffff, 32, 1))
  for (const [d, y, h, c] of [
    [17.72, 6.25, 0.19, gold],
    [17.68, 6.4, 0.09, glint],
    [17.69, 7.41, 0.2, brass],
    [17.71, 7.62, 0.09, glint],
    [17.75, 7.71, 0.17, bronze],
  ]) {
    strip(d, d, y, y + h, c)
    strip(d, 17.98, y + h, y + h, c)
  }
  strip(17.98, 17.98, balcony, 7.88, bronze)
  for (let i = -8; i <= 8; i++) {
    const x = i * 2
    s.rod(point(x, 17.78, 7.88), point(x, 17.78, 8.22), 0.035, brass)
    if (i < 8) s.rod(point(x, 17.78, 8.22), point(x + 2, 17.78, 8.22), 0.053, bronze, 7)
  }
  for (const z of [19.4, 23.6, 27.8, 32]) {
    for (let i = -3; i <= 3; i++) {
      const x = i * 4.48
      s.lathe(
        x,
        z,
        [
          [6.24, 0],
          [6.27, 0.23],
          [6.32, 0.26],
          [6.38, 0.34],
        ],
        gold,
        12,
      )
      s.orb(x, 6.19, z, 0.16, 0.1, 0xffd891, 3, 7)
      s.glow(x, 6.07, z, 1.2)
    }
  }
}
