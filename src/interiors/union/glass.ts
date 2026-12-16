import { CatmullRomCurve3, Color, Float32BufferAttribute, Mesh, MeshPhongMaterial, TubeGeometry, Vector3 } from 'three'
import type { Hall } from './geometry'
import { storey, type Blocker } from './levels'

/** Two original, blown-glass-inspired forms beside the west lounge windows. */
export function glassArt(h: Hall, block: Blocker) {
  const works: Mesh[] = []
  for (const s of [-1, 1]) {
    const x = s * 4.86,
      y = storey,
      z = -26.23
    h.shadow(x, y, z, 1.86, 1.26)
    h.box(x, y + 0.426, z, 1.28, 0.85, 0.82, 0x503c38)
    h.box(x, y + 0.856, z, 1.31, 0.032, 0.86, 0xffebac, true)
    block(x, y, z, 1.32, 0.85)
    const knots = []
    for (let i = 0; i < 48; i++) {
      const a = (2 * Math.PI * i) / 48
      knots.push(
        new Vector3(0.36 * Math.sin(a * s) + 0.18 * Math.sin(3 * a), 0.68 * Math.cos(2 * a), 0.29 * Math.cos(3 * a))
      )
    }
    const tube = new TubeGeometry(new CatmullRomCurve3(knots, true), 96, 0.085, 8, true)
    const colors: number[] = []
    for (let i = 0; i < tube.attributes.position.count; i++) {
      const t = i / tube.attributes.position.count
      const col = new Color().setHSL(
        s > 0 ? 0.5 + 0.17 * Math.sin(t * 4 * Math.PI) : 0.01 + 0.076 * Math.sin(t * 4 * Math.PI),
        0.82,
        0.47
      )
      colors.push(col.r, col.g, col.b)
    }
    tube.setAttribute('color', new Float32BufferAttribute(colors, 3))
    const art = new Mesh(
      tube,
      new MeshPhongMaterial({ vertexColors: true, transparent: true, opacity: 0.82, specular: 0xffffff, shininess: 65 })
    )
    art.position.set(x, y + 1.625, z)
    works.push(art)
  }
  return works
}
