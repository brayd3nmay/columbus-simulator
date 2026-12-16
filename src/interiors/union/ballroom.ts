// Connected to the second gallery via three open portals. References include the
// banquet plan and photos on the Ohio Union's public ballroom visitor page:
// https://ohiounion.osu.edu/whats-inside/our-spaces/archie-griffin-ballroom
import type { Hall } from './geometry'
import { ballroomDoors, storey, type Blocker } from './levels'
import { ballroomMaterial } from './light'
import { parquet } from './parquet'
import { paint, sign } from './surfaces'

const pi = Math.PI,
  cx = 25.4
const wood = 0x512a25,
  trim = 0x2e2022,
  gold = 0xcb9e61,
  bronze = 0x75503a
const silk = 0xf1e1cc,
  crystal = 0xfff4dd

function stepsOfLight(h: Hall, z: number) {
  // A stepped, chamfered metal canopy carries strands of hanging crystal.
  for (let i = 0; i < 4; i++) {
    const r = 4.33 - i * 0.62,
      y = 14.5 - i * 0.28
    for (let j = 0; j < 8; j++) {
      const a = (j * pi) / 4
      const x = cx + r * Math.sin(a),
        v = z + r * Math.cos(a)
      const span = 2 * r * Math.tan(pi / 8) + 0.29
      h.box(x, y, v, span, 0.27, 0.69, i === 3 ? gold : bronze).rotation.y = a
      h.box(x, y - 0.13, v, span, 0.04, 0.63, gold).rotation.y = a
      h.box(x, y - 0.16, v, span, 0.028, 0.08, crystal, true).rotation.y = a
    }
  }
  h.cyl(cx, 13.59, z, 2.32, 0.11, 0xffe5b3, true)
  for (let i = 0; i < 175; i++) {
    const angle = 2.39996 * i,
      r = 2.29 * Math.sqrt((i + 0.5) / 175)
    const x = cx + r * Math.cos(angle),
      v = z + r * Math.sin(angle)
    const len = 1.33 + 0.88 * (1 - r / 2.29) + 0.45 * Math.sin(i * 4.21)
    h.box(x, 13.54 - len / 2, v, 0.023, len, 0.023, [0xffefce, 0xffdb9b, 0xb98e60, 0xe8ddc8][i % 4], true)
    h.box(x, 13.52 - len, v, 0.065, 0.103, 0.065, crystal, true).rotation.z = pi / 4
  }
  for (const s of [-1, 1]) {
    h.glow(cx, 12.81, z + 1.8 * s, 8, 5, s === 1 ? 0 : pi)
    h.glow(cx + s * 1.8, 12.81, z, 8, 5, (s * pi) / 2)
  }
}

function ceiling(h: Hall) {
  h.box(cx, 14.99, 6.4, 26.8, 0.46, 61.2, 0xe5dac8)
  for (const z of [-13.6, 6.4, 26.4]) {
    for (const s of [-1, 1]) {
      h.box(cx + s * 12.4, 14.41, z, 1.74, 0.78, 20, 0x866752)
      h.box(cx + s * 11.43, 14.4, z, 0.085, 0.12, 18.37, 0xffebc4, true)
      h.box(cx, 14.38, z + s * 9.71, 23.5, 0.77, 0.78, bronze)
      h.box(cx, 14.4, z + s * 9.1, 22.86, 0.11, 0.08, 0xffebc4, true)
      for (let i = -4; i <= 4; i++) {
        h.cyl(cx + i * 2.67, 13.989, z + s * 9.71, 0.116, 0.045, 0xfff0c6, true)
        h.cyl(cx + s * 12.4, 14.014, z + i * 2.1, 0.09, 0.045, 0xfff0c6, true)
      }
    }
    stepsOfLight(h, z)
  }
}

function walls(h: Hall) {
  const wayfinding = sign('Great Hall', '#492625')
  for (const s of [-1, 1]) {
    const x = cx + s * 13.38
    h.box(x, 11.87, 6.4, 0.36, 6.8, 60.8, 0x78675f)
    h.box(x - s * 0.23, 9.28, 6.4, 0.13, 0.34, 60.8, wood)
    h.box(x - s * 0.31, 9.15, 6.4, 0.09, 0.065, 60.8, gold)
    let start = -24
    for (const end of [...(s === -1 ? ballroomDoors.map((z) => z - 1.7) : []), 36.8]) {
      const z = (end + start) / 2
      h.box(x, 6.9, z, 0.36, 3.3, end - start, wood)
      h.box(x - s * 0.22, 5.4, z, 0.13, 0.3, end - start, trim)
      h.box(x - s * 0.22, 8.39, z, 0.13, 0.12, end - start, bronze)
      start = end + 3.4
    }
    for (let z = -20; z <= 36; z += 8) {
      const post = x - 0.43 * s
      h.box(post, 9.64, z, 0.53, 8.78, 0.95, trim)
      h.box(post - 0.3 * s, 10.53, z, 0.14, 3.41, 0.89, bronze)
      h.box(post - 0.39 * s, 10.53, z, 0.1, 3.2, 0.67, 0xffefd3, true)
      for (const d of [-1, 1]) h.box(post - 0.46 * s, 10.53, z, 0.04, 1.06, 0.04, gold).rotation.x = d * 0.51
      h.glow(post - 0.49 * s, 10.53, z, 3.92, 6.4, (-s * pi) / 2)
      if (z === 36) continue
      for (let j = 0; j < 5; j++) h.box(post, 12 + j * 0.17, z + 4, 0.06, 0.084, 4.72, trim)
      for (let j = 1; j <= 6; j++) {
        if (s === -1 && ballroomDoors.includes(z + 4) && Math.abs(j - 3.5) < 2) continue
        h.box(x - s * 0.18, 6.9, z + j + 0.5, 0.04, 2.95, 0.02, bronze)
      }
    }
  }
  for (const z of ballroomDoors) {
    h.box(12.33, 8.88, z, 0.22, 0.82, 4.61, trim)
    h.panel(wayfinding, 12.468, 8.88, z, 4.25, 0.54, pi / 2)
    for (const s of [-1, 1]) {
      h.box(12.72, 6.72, z + 1.63 * s, 1.1, 2.94, 0.095, wood)
      h.box(13.15, 6.43, z + 1.53 * s, 0.07, 0.53, 0.063, gold)
    }
  }
  h.box(cx, 10, -24.18, 26.75, 9.9, 0.36, 0x958375)
  h.box(cx, 7.07, -23.89, 26.4, 3.64, 0.26, wood)
  h.box(cx, 8.88, -23.68, 26.4, 0.2, 0.18, gold)
  for (const s of [-1, 1]) {
    for (const r of [4.03, 9.86]) {
      h.box(cx + s * r, 9.64, -23.55, 1.05, 8.78, 0.48, trim)
      h.box(cx + s * r, 10.51, -23.27, 0.74, 3, 0.13, 0xffe5c0, true)
      h.glow(cx + s * r, 10.5, -23.18, 4.7, 5.8)
    }
    h.box(cx + s * 6.93, 6.88, -23.62, 3, 3.23, 0.42, bronze)
    for (const t of [-1, 1]) {
      h.box(cx + s * 6.93 + t * 0.66, 6.72, -23.29, 1.25, 2.94, 0.3, 0x563429)
      h.box(cx + s * 6.93 + t * 0.11, 6.5, -23.1, 0.04, 0.58, 0.08, gold)
    }
  }
  h.cyl(cx, 11.46, -23.67, 1.97, 0.21, gold).rotation.x = pi / 2
  h.cyl(cx, 11.46, -23.52, 1.89, 0.18, 0x6d3a2e).rotation.x = pi / 2
  for (let i = 0; i < 24; i++) {
    const a = (i * pi) / 12
    h.box(cx + 1.43 * Math.cos(a), 11.46 + 1.43 * Math.sin(a), -23.37, 0.053, 0.48, 0.06, gold).rotation.z = a - pi / 2
  }
  h.cyl(cx, 11.46, -23.4, 1.15, 0.18, gold).rotation.x = pi / 2
  h.cyl(cx, 11.46, -23.29, 0.9, 0.18, wood).rotation.x = pi / 2
  h.panel(sign('Archie M. Griffin Grand Ballroom', '#3c2320'), cx, 7.71, -23.73, 6.73, 0.84)

  // Diffuse daylight and gathered sheers at the full-height High Street windows.
  const curtain = paint(384, 256, (c) => {
    const light = c.createLinearGradient(0, 0, 0, 256)
    light.addColorStop(0, '#afa799')
    light.addColorStop(0.14, '#e2edfa')
    light.addColorStop(0.63, '#fffbea')
    light.addColorStop(1, '#e4d5ba')
    c.fillStyle = light
    c.fillRect(0, 0, 384, 256)
    for (let i = 0; i < 384; i++) {
      const edge = Math.pow(Math.abs(i - 192) / 192, 4)
      c.fillStyle = `rgba(38, 35, 39,${(0.6 + 0.25 * Math.cos(i * 0.45)) * edge})`
      c.fillRect(i, 0, 1, 256)
    }
  })
  h.box(cx, 10, 36.93, 26.4, 9.88, 0.32, 0xe2e0dc)
  for (let i = -5; i <= 5; i++) {
    h.panel(curtain, cx + i * 2.4, 9.74, 36.64, 2.4, 8.98, pi)
    h.box(cx + i * 2.4 + 1.2, 9.74, 36.58, 0.066, 8.98, 0.11, iron)
  }
  h.box(cx, 10.1, 36.48, 26.4, 0.08, 0.16, iron)
}

const iron = 0x42352f

function banquet(h: Hall, block: Blocker) {
  const y = storey
  for (const side of [-1, 1]) {
    for (const z of [-17.7, -12.7, -3.6, 1.4, 11.98, 20.41, 25.55, 30.86]) {
      const x = cx + side * 8.36
      h.shadow(x, y, z, 4.8, 4.8)
      h.cyl(x, y + 0.39, z, 0.84, 0.72, 0xa6886d)
      h.cyl(x, y + 0.747, z, 0.94, 0.11, silk)
      h.cyl(x, y + 0.81, z, 0.26, 0.016, bronze)
      h.cyl(x, y + 0.96, z, 0.105, 0.34, gold)
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4
        h.box(
          x + 0.144 * Math.sin(a),
          y + 1.17 + 0.047 * Math.cos(a),
          z + 0.144 * Math.cos(a),
          0.169,
          0.183,
          0.17,
          i % 2 === 0 ? 0xbf2039 : 0xeb725b
        ).rotation.set(0.4, a, 0.6)
      }
      block(x, y, z, 3.09, 3.09)
      for (let i = 0; i < 6; i++) {
        const a = (i * pi) / 3 + 0.26
        const u = Math.sin(a),
          v = Math.cos(a)
        const dx = x + 1.19 * u,
          dz = z + 1.19 * v
        h.cyl(x + 0.67 * u, y + 0.812, z + 0.67 * v, 0.146, 0.026, 0xfffcf2)
        h.box(x + 0.66 * u, y + 0.89, z + 0.66 * v, 0.11, 0.183, 0.11, 0xab1629).rotation.set(0.51, a, 0.31)
        h.box(dx, y + 0.48, dz, 0.49, 0.083, 0.48, 0x7c4b35).rotation.y = a
        for (const s of [-1, 1]) {
          h.box(dx + 0.2 * s * v + 0.2 * u, y + 0.48, dz - 0.2 * s * u + 0.2 * v, 0.025, 0.96, 0.025, iron)
          h.box(dx + 0.2 * s * v - 0.2 * u, y + 0.23, dz - 0.2 * s * u - 0.2 * v, 0.025, 0.46, 0.025, iron)
          h.box(dx + 0.112 * s * v + 0.2 * u, y + 0.797, dz - 0.112 * s * u + 0.2 * v, 0.022, 0.391, 0.023, iron)
            .rotateY(a)
            .rotateZ(-0.6 * s)
        }
        h.box(dx + 0.2 * u, y + 0.951, dz + 0.2 * v, 0.427, 0.035, 0.031, iron).rotation.y = a
      }
    }
  }
}

export function ballroom(h: Hall, block: Blocker) {
  h.matte = ballroomMaterial()
  walls(h)
  ceiling(h)
  banquet(h, block)
  const room = h.finish()
  room.add(parquet())
  return room
}
