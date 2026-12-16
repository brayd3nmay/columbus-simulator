import {
  BufferGeometry,
  CanvasTexture,
  Float32BufferAttribute,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  SRGBColorSpace,
  Vector3,
} from 'three'

export type Ink = CanvasRenderingContext2D
export type Print = HTMLCanvasElement

export function paint(w: number, h: number, draw: (c: Ink) => void) {
  const sheet = document.createElement('canvas')
  sheet.width = w
  sheet.height = h
  draw(sheet.getContext('2d')!)
  return sheet
}
export function mapOf(sheet: Print) {
  const map = new CanvasTexture(sheet)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  return map
}
export function colorHex(color: number) {
  return '#' + color.toString(16).padStart(6, '0')
}

export function atlas(uses: Map<Print, Object3D[]>) {
  const margin = 4
  const sheets = [...uses.keys()].sort((a, b) => b.height - a.height)
  function pack(width: number) {
    const rows: { x: number; y: number }[] = []
    let height = 0
    const entries = sheets.map((sheet) => {
      const span = sheet.width + margin * 2
      let row = rows.find((r) => r.x + span <= width)
      if (!row) {
        row = { x: 0, y: height }
        rows.push(row)
        height += sheet.height + margin * 2
      }
      const tile = { sheet, x: row.x + margin, y: row.y + margin }
      row.x += span
      return tile
    })
    const used = Math.max(...rows.map((r) => r.x))
    return { width: used, height, entries, area: used * height * (height > 1536 ? 2 : 1) }
  }
  let best = pack(1536)
  for (let width = Math.max(...sheets.map((sheet) => sheet.width + 2 * margin)); width < 1536; width += 32) {
    const trial = pack(width)
    if (trial.area < best.area) best = trial
  }
  const { width, height, entries } = best
  const map = mapOf(
    paint(width, height, (c) => {
      for (const { sheet, x, y } of entries) {
        c.drawImage(sheet, x - margin, y - margin, sheet.width + 2 * margin, sheet.height + 2 * margin)
        c.drawImage(sheet, x, y)
      }
    })
  )
  const points: number[] = [],
    coords: number[] = [],
    indices: number[] = []
  for (const { sheet, x, y } of entries)
    for (const panel of uses.get(sheet)!) {
      const start = points.length / 3
      panel.updateMatrix()
      for (const [u, v] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]) {
        const p = new Vector3(u - 0.5, v - 0.5, 0).applyMatrix4(panel.matrix)
        points.push(p.x, p.y, p.z)
        coords.push((x + u * sheet.width) / width, 1 - (y + sheet.height * (1 - v)) / height)
      }
      indices.push(start, start + 1, start + 2, start, start + 2, start + 3)
    }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(coords, 2))
  geometry.setIndex(indices)
  return new Mesh(geometry, new MeshBasicMaterial({ map }))
}
