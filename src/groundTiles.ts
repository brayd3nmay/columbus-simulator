// Tile coordinates match the unflipped source images, starting in the NW.
export const size = 512, cols = 12, rows = 16, border = 16
export const fadeSteps = 8, fadeWidth = cols * fadeSteps + 1, fadeHeight = rows * fadeSteps + 1

export type View = { x:number, z:number, dx:number, dz:number }
export type Destination = Pick<View, 'x'|'z'>

/** Always cover the player, including the other side of a tile boundary.
 * Reserve a few pages around an upcoming spawn, then favour the view ahead.
 * Give the current selection a margin so turning doesn't churn requests. */
export function selectTiles(view:View | undefined, destination:Destination | undefined,
                            capacity:number, current:readonly number[]) {
  const ranked:{key:number, score:number}[] = []
  const near = capacity < 10 ? 235 : 350
  const length = view ? Math.max(.2, Math.hypot(view.dx, view.dz)) : 1
  for (let key=0; key<cols*rows; key++) {
    const x = (key % cols + .5 - cols/2) * size
    const z = (Math.floor(key/cols) + .5 - rows/2) * size
    if (destination) {
      const dx = Math.max(0, Math.abs(x-destination.x)-size/2)
      const dz = Math.max(0, Math.abs(z-destination.z)-size/2)
      const distance = Math.hypot(dx, dz)
      if (distance <= 160) {
        ranked.push({key, score:distance-3000})
        continue
      }
    }
    if (!view) continue
    const dx = x-view.x, dz = z-view.z
    const distance = Math.hypot(Math.max(0, Math.abs(dx)-size/2), Math.max(0, Math.abs(dz)-size/2))
    if (distance <= near) {
      ranked.push({key, score:distance-1500})
      continue
    }
    const ahead = (dx*view.dx + dz*view.dz) / length
    const score = distance - .42 * ahead - (current.includes(key) ? 104 : 0)
    if (score < near * 2.4) ranked.push({key, score})
  }
  return ranked.sort((a,b) => a.score-b.score).slice(0, capacity).map(entry => entry.key)
}

/** All adjacent tiles share the lower blend weight on a common edge.
 * The transition is only one grid step wide and vanishes when both are
 * loaded. At a corner we use the minimum of all four contributors. */
export function fillFadeGrid(fades:Uint8Array, grid:Uint8Array) {
  for (let y=0; y<fadeHeight; y++) {
    const top = Math.max(0, Math.floor((y-1)/fadeSteps)) * cols
    const bottom = Math.min(rows-1, Math.floor(y/fadeSteps)) * cols
    for (let x=0; x<fadeWidth; x++) {
      const left = Math.max(0, Math.floor((x-1)/fadeSteps))
      const right = Math.min(cols-1, Math.floor(x/fadeSteps))
      grid[y*fadeWidth+x] = Math.min(fades[top+left], fades[top+right], fades[bottom+left], fades[bottom+right])
    }
  }
}
