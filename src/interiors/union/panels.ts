import { BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial, Object3D, Vector3 } from 'three'
import { paint } from './surfaces'

type Image = HTMLCanvasElement

/** Batch the original posters, banners, signs and directories into a single draw per room.
 * A margin around each graphic protects its edges when mipmapped into the distance. */
export class Panels {
  private uses = new Map<Image, Object3D[]>()

  add(image: Image) {
    const placement = new Object3D()
    if (!this.uses.has(image)) this.uses.set(image, [])
    this.uses.get(image)!.push(placement)
    return placement
  }

  mesh() {
    const images = [...this.uses.keys()].sort((a, b) => b.height - a.height)
    const gap = 8
    // Try a few shelf widths to avoid wasting texture memory at mobile resolutions.
    const minimum = Math.max(...images.map((image) => image.width + gap * 2))
    function pack(width: number) {
      const rows: { width: number; top: number }[] = []
      let height = 0
      const atlas = images.map((image) => {
        const span = image.width + gap * 2
        let row = rows.find((item) => item.width + span <= width)
        if (!row) {
          row = { width: 0, top: height }
          rows.push(row)
          height += image.height + gap * 2
        }
        const tile = { image, left: row.width + gap, top: row.top + gap }
        row.width += span
        return tile
      })
      const used = Math.max(...rows.map((row) => row.width))
      return { width: used, height, atlas, area: used * height * (height > 2048 ? 2 : 1) }
    }
    let best = pack(2048)
    for (let w = minimum; w < 2048; w += 32) {
      const trial = pack(w)
      if (trial.area < best.area) best = trial
    }
    const { width, height, atlas } = best
    const map = paint(
      width,
      height,
      (c) => {
        for (const { image, left, top } of atlas) {
          c.drawImage(image, left - gap, top - gap, image.width + gap * 2, image.height + gap * 2)
          c.drawImage(image, left, top)
        }
      },
      1
    )
    const positions: number[] = [],
      uv: number[] = [],
      index: number[] = []
    for (const { image, left, top } of atlas) {
      for (const placement of this.uses.get(image)!) {
        const start = positions.length / 3
        placement.updateMatrix()
        for (const [u, v] of [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ]) {
          const p = new Vector3(u - 0.5, v - 0.5, 0).applyMatrix4(placement.matrix)
          positions.push(p.x, p.y, p.z)
          uv.push((left + u * image.width) / width, 1 - (top + (1 - v) * image.height) / height)
        }
        index.push(start, start + 1, start + 2, start, start + 2, start + 3)
      }
    }
    this.uses.clear()
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
    geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
    geometry.setIndex(index)
    return new Mesh(geometry, new MeshBasicMaterial({ map }))
  }
}
