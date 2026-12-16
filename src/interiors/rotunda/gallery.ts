import * as T from 'three'
import { Architecture, PI, cos, sin, black, brass, bronze, cream, limestone, peach, wood } from './architecture'
import { inscription, planter } from './details'
import paintingUrl from './perrys-victory.jpg'

export function sconce(b: Architecture, x: number, h: number, z: number, scale = 1) {
  b.post(x, h, z, 0.043 * scale, 0.97 * scale, bronze)
  b.ball(x, h - 0.36 * scale, z, 0.085 * scale, brass)
  b.rod([x, h, z], [x, h, z - 0.45 * scale], 0.055 * scale, bronze)
  b.ball(x, h, z, 0.118 * scale, brass)
  for (const side of [-1, 0, 1]) {
    const X = x + side * 0.57 * scale,
      Y = h + (side ? -0.12 : 0.58) * scale
    if (side) {
      // Curled metalwork mirrored around the wall mount.
      const arc = new T.TorusGeometry(0.153, 0.015, 5, 16, PI * 1.68)
      b.add(arc, brass, x + side * 0.3 * scale, h, z, scale, scale, scale, 0, 0, side === 1 ? 0.24 : PI / 2)
      b.rod([X, Y, z], [X - side * 0.14 * scale, h + 0.09 * scale, z], 0.021 * scale, bronze)
    }
    b.post(X, Y, z, 0.06 * scale, 0.105 * scale, brass)
    b.ball(X, Y + 0.145 * scale, z, 0.112 * scale, 0xfffdc8, 0.13 * scale)
    b.glow(X, Y + 0.145 * scale, z, 1.42 * scale)
  }
}

function drawArch(b: Architecture) {
  const h = 10.4
  for (const side of [-1, 1]) {
    b.box(side * 3.02, h / 2, -9.98, 2.08, h, 0.36, peach)
    b.box(side * 2.27, h / 2, -10.2, 0.57, h, 1.35, limestone)
    for (let j = 0; j < 9; j++) {
      b.box(side * 2.29, j + 1.1, -9.505, 0.43, 0.995, 0.054, j % 2 ? 0xe0d3bf : 0xe7d7c5)
    }
    b.box(side * 2.28, 0.325, -10.16, 0.75, 0.65, 1.62, 0xb7ac99)
    b.box(side * 2.28, 0.68, -10.1, 0.72, 0.073, 1.55, cream)
    b.box(side * 3.25, 0.28, -9.785, 1.64, 0.56, 0.2, limestone)
    b.box(side * 3.25, 10.11, -9.8, 1.64, 0.44, 0.2, 0xb8846a)
    b.box(side * 2.28, 9.93, -10.16, 0.74, 0.52, 1.59, limestone)
    b.box(side * 2.28, 10.3, -10.16, 0.91, 0.14, 1.76, cream)
    b.box(side * 3.29, 10.36, -9.79, 1.56, 0.088, 0.6, cream)
  }
  // Spandrel cut to the same radius as the inside of the vault.
  const shape = new T.Shape()
  shape.moveTo(-4.09, h)
  shape.lineTo(-1.975, h)
  shape.absarc(0, h, 1.975, PI, 0, true)
  shape.lineTo(4.09, h)
  shape.lineTo(4.09, 13.33)
  shape.lineTo(-4.09, 13.33)
  b.add(new T.ShapeGeometry(shape, 32), peach, 0, 0, -9.8)
  b.add(new T.CylinderGeometry(1.98, 1.98, 1.57, 48, 1, true, PI / 2, PI), 0xc2a994, 0, h, -10.135, 1, 1, 1, PI / 2)
  for (const [r, R, color] of [
    [1.98, 2.52, 0x968472],
    [1.98, 2.06, cream],
    [2.38, 2.47, cream],
    [2.095, 2.35, limestone],
  ]) {
    b.add(new T.RingGeometry(r, R, 48, 1, 0, PI), color, 0, h, r === 1.98 && R === 2.52 ? -9.48 : -9.467)
  }
  for (let i = 1; i < 15; i++) {
    const a = (i * PI) / 15
    b.box(2.25 * cos(a), h + 2.25 * sin(a), -9.46, 0.53, 0.013, 0.021, 0x978171, a)
  }
  b.box(0, 12.65, -9.54, 0.42, 0.75, 0.36, cream)
  b.ball(0, 12.7, -9.33, 0.132, brass, 0.21, 0.09)
}

function painting(b: Architecture, angle: number) {
  const z = -10.59,
    y = 4.15
  for (const [margin, offset, color] of [
    [0.2, 0, bronze],
    [0.17, 0.04, brass],
    [0.11, 0.062, 0xbd772d],
    [0.065, 0.071, brass],
    [0.03, 0.08, black],
  ]) {
    b.box(0, y, z + offset, 3.26 + margin * 2, 2.35 + margin * 2, 0.06, color)
  }
  // W.H. Powell, Perry's Victory (1865), Ohio Statehouse photo gallery 110464.
  const texture = new T.TextureLoader().load(paintingUrl)
  texture.colorSpace = T.SRGBColorSpace
  texture.offset.set(0.029, 0.032)
  texture.repeat.set(0.953, 0.936)
  const art = new T.Mesh(new T.PlaneGeometry(3.26, 2.35), new T.MeshBasicMaterial({ map: texture }))
  art.position.set(0, y, z + 0.119).applyAxisAngle(new T.Vector3(0, 1, 0), -angle)
  art.rotation.y = -angle
  b.scene.add(art)
  b.box(0, 1.52, z, 1.11, 0.31, 0.1, bronze)
  inscription(
    b,
    'PERRY’S VICTORY',
    'William Henry Powell   ·   1865',
    angle,
    -z - 0.058,
    1.52,
    1.06,
    '#d4a866',
    '#4b291d',
  )
}

function monument(b: Architecture, angle: number) {
  for (const [y, width, height, c] of [
    [0.18, 2.54, 0.36, black],
    [0.44, 2.39, 0.16, bronze],
    [0.89, 2.08, 0.74, cream],
    [1.32, 2.35, 0.12, limestone],
    [1.93, 1.93, 1.1, cream],
    [2.54, 2.2, 0.12, limestone],
    [2.65, 2.35, 0.1, cream],
  ]) {
    b.box(0, y, -9.98, width, height, width * 0.41, c)
  }
  inscription(b, 'LINCOLN–VICKSBURG', 'Thomas Dow Jones', angle, 9.54, 0.91, 1.52, '#c7b499', '#554337')
  // Shallow carved figures across the stone relief.
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.25,
      h = 2.07 + 0.083 * cos(i * 1.6)
    b.box(x, 1.54, -9.55, 0.175, 0.28, 0.106, limestone)
    b.ball(x, (h + 1.69) / 2, -9.525, 0.093, cream, (h - 1.58) / 2, 0.073)
    for (const side of [-1, 1]) {
      b.rod([x + side * 0.052, 1.69, -9.53], [x + side * 0.073, 1.41, -9.49], 0.038, cream)
      b.rod([x + side * 0.082, h - 0.045, -9.49], [x + side * 0.08, 1.79, -9.455], 0.036, limestone)
    }
    b.ball(x, h + 0.065, -9.512, 0.081, cream, 0.105, 0.09)
  }
  b.post(0, 2.78, -9.98, 0.28, 0.16, limestone)
  b.ball(0, 3.07, -9.98, 0.418, cream, 0.25, 0.223)
  b.ball(0, 3.38, -9.98, 0.12, cream, 0.23, 0.14)
  b.ball(0, 3.59, -9.98, 0.165, cream, 0.264, 0.172)
  b.ball(0, 3.765, -10.015, 0.179, limestone, 0.133, 0.197)
  b.ball(0, 3.45, -9.93, 0.144, limestone, 0.143, 0.112)
  b.ball(0, 3.58, -9.81, 0.027, cream, 0.057, 0.045)
  for (const sign of [-1, 1]) {
    b.ball(sign * 0.15, 3.63, -9.98, 0.031, limestone, 0.083, 0.05)
    b.box(sign * 0.063, 3.649, -9.831, 0.075, 0.032, 0.03, limestone, 0.12 * sign)
    b.box(sign * 0.132, 3.11, -9.77, 0.083, 0.33, 0.063, limestone, -0.51 * sign)
    b.box(sign * 0.08, 3.25, -9.791, 0.093, 0.12, 0.045, cream, 0.62 * sign)
  }
  for (const s of [-1, 1]) {
    b.post(s * 1.53, 1.67, -10.03, 0.025, 3.34, bronze)
    b.ball(s * 1.53, 3.42, -10.03, 0.061, brass, 0.103)
    b.post(s * 1.53, 0.18, -10.03, 0.185, 0.36, black)
    for (let i = 0; i < 9; i++) {
      b.box(
        s * (1.51 + i * 0.029),
        2.03,
        -10.01 + 0.06 * cos(i),
        0.034,
        2.56 - i * 0.11,
        0.066,
        i % 2 ? 0xd4ccc4 : 0xa0202f,
        0.052 * s,
      )
    }
    b.box(s * 1.53, 3.06, -9.89, 0.18, 0.46, 0.064, 0x203750)
  }
}

function bench(b: Architecture) {
  for (let i = 0; i < 4; i++) b.box(0, 0.46, -9.55 - i * 0.11, 2.3, 0.046, 0.099, wood)
  for (let i = 0; i < 3; i++) b.box(0, 0.59 + i * 0.13, -9.95, 2.3, 0.092, 0.053, wood)
  for (const s of [-1, 1]) {
    for (const z of [-9.62, -9.95]) b.post(s * 0.92, 0.232, z, 0.032, 0.465, black)
    b.post(s * 0.92, 0.65, -9.98, 0.035, 0.56, black)
  }
}

export function gallery(b: Architecture) {
  for (let i = 0; i < 8; i++) {
    const angle = (i * PI) / 4
    b.face(angle)
    drawArch(b)
    if (i % 2) {
      b.box(0, 6.24, -10.92, 4.18, 12.48, 0.44, 0xdf8f73)
      b.box(0, 0.275, -10.65, 4, 0.55, 0.15, limestone)
      if (i === 1) painting(b, angle)
      else if (i === 5) monument(b, angle)
      else bench(b)
    }
    b.face(angle + PI / 8)
    b.box(0, 5.15, -10.63, 0.45, 10.3, 0.45, peach)
    sconce(b, 0, 3.05, -10.01)
    planter(b, 0, 0, -9.85)
  }
  b.face()
}
