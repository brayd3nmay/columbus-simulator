import * as T from 'three'
import { Architecture, PI, cos, sin, type Point } from './architecture'

// A pair of small museum labels and the carved Senate Building inscription.
export function inscription(
  b: Architecture,
  title: string,
  caption: string,
  angle: number,
  r: number,
  y: number,
  width: number,
  background: string,
  ink: string,
) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = caption ? 224 : 128
  const c = canvas.getContext('2d')!
  c.fillStyle = background
  c.fillRect(0, 0, 1024, canvas.height)
  c.fillStyle = ink
  c.font = caption ? 'bold 71px Georgia, serif' : 'bold 78px Georgia, serif'
  c.textAlign = 'center'
  c.fillText(title, 512, caption ? 106 : 89, 955)
  if (caption) {
    c.font = '43px Georgia, serif'
    c.fillText(caption, 512, 175, 944)
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const label = new T.Mesh(new T.PlaneGeometry(width, (width * canvas.height) / 1024), new T.MeshBasicMaterial({ map }))
  label.position.set(r * sin(angle), y, -r * cos(angle))
  label.rotation.y = -angle
  b.scene.add(label)
}

function palmFrond() {
  const vertices: number[] = []
  function leaf(a: Point, b: Point, c: Point) {
    vertices.push(...a, ...b, ...c)
  }
  const stem = (t: number, w = 0): Point => [w, 1.86 * t - 1.32 * t * t, t * 0.72]
  for (let i = 0; i < 15; i++) {
    const t = i / 15,
      p = stem(t, -0.008),
      q = stem(t, 0.008),
      r = stem(t + 1 / 15, 0.008)
    leaf(p, q, r)
    leaf(r, stem(t + 1 / 15, -0.008), p)
    if (i < 3) continue
    for (const side of [-1, 1]) {
      const end = stem(t + 0.15, 0.206 * side * sin(t * PI))
      end[1] -= 0.045
      leaf(stem(t), stem(t + 0.072), end)
    }
  }
  const shape = new T.BufferGeometry()
  shape.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  shape.computeVertexNormals()
  return shape
}

export function planter(b: Architecture, x: number, y: number, z: number, scale = 1) {
  const pot = new T.LatheGeometry(
    [
      [0.17, 0],
      [0.22, 0.1],
      [0.275, 0.38],
      [0.296, 0.39],
      [0.296, 0.45],
      [0.24, 0.46],
      [0.24, 0.36],
    ].map(([r, h]) => new T.Vector2(r, h)),
    24,
  )
  b.add(pot, 0x9d4935, x, y, z, scale, scale, scale)
  b.post(x, y + 0.38 * scale, z, 0.25 * scale, 0.058 * scale, 0x43291b)
  const leaf = palmFrond()
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4
    const height = 0.85 + (i % 4) * 0.16
    const top: Point = [x + 0.11 * scale * sin(a), y + scale * height, z + 0.11 * scale * cos(a)]
    b.rod([x, y + 0.4 * scale, z], top, 0.013 * scale, 0x534f2e)
    b.add(leaf, [0x396243, 0x6a8a4d, 0x376347, 0x629249][i % 4], ...top, scale, scale * (1 + 0.3 * sin(a)), scale, 0, a)
  }
}
