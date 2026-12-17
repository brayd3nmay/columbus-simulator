import { Box3, CanvasTexture, Mesh, Vector3, type Object3D, type Texture } from 'three'
import { AtlasArchive } from './atlas-archive.ts'
import { decodeBitmap } from './bitmap.ts'

// Buildings share sheets of windows, lettering and masonry. Some sheets span
// several blocks. Track their actual users instead of the district's centre.
type ImageSource = HTMLCanvasElement | HTMLImageElement | ImageBitmap
type Page = {
  textures: Set<Texture>
  bounds: Box3[]
  preview: HTMLCanvasElement
  original?: HTMLCanvasElement
  native: ImageSource | null
  archive?: Blob
  loading: boolean
  retry: number
  distance: number
}

function release(image: ImageSource) {
  if ('close' in image) image.close()
  else if (image instanceof HTMLCanvasElement) image.width = image.height = 1
}

async function decode(blob: Blob, texture: Texture): Promise<ImageSource> {
  // WebGL ignores the usual unpack flags for ImageBitmaps. Apply them here.
  try {
    return await decodeBitmap(blob, {
      imageOrientation: texture.flipY ? 'flipY' : 'from-image',
      premultiplyAlpha: texture.premultiplyAlpha ? 'premultiply' : 'none',
      colorSpaceConversion: 'none',
    })
  } catch {
    const image = new Image()
    const url = URL.createObjectURL(blob)
    try {
      image.src = url
      await image.decode()
      return image
    } finally {
      URL.revokeObjectURL(url)
    }
  }
}

function swap(page: Page, next: ImageSource | null) {
  const previous = page.native
  // Keep the material, its texture transforms, and all consumers in sync.
  // Disposing the old GL handle avoids keeping its mip chain alive.
  for (const texture of page.textures) {
    texture.dispose()
    texture.image = next ?? page.preview
    texture.needsUpdate = true
  }
  page.native = next
  if (previous && previous !== page.original) release(previous)
}

export class ExteriorStream {
  private encoder = new AtlasArchive()
  private pages = new Map<CanvasTexture['source'], Page>()
  private eye = new Vector3(Infinity, Infinity, Infinity)
  private target = new Vector3()
  private targetTime = 0
  private decoding = 0
  private queue: Page[] = []

  private compact: boolean

  constructor(compact = false) {
    this.compact = compact
  }

  // Register each finished district before building the next one. Its source
  // canvas can then be released while the remaining districts are assembled.
  register(model: Object3D) {
    model.updateMatrixWorld(true)
    model.traverse(obj => {
      if (!(obj instanceof Mesh)) return
      let bounds: Box3 | undefined
      for (const material of [obj.material].flat()) {
        for (const texture of [material.map, material.emissiveMap]) {
          if (!(texture instanceof CanvasTexture)) continue
          let page = this.pages.get(texture.source)
          if (!page) {
            const image = texture.image as HTMLCanvasElement
            if (image.width * image.height < 512 * 512) continue
            const preview = document.createElement('canvas')
            preview.width = Math.ceil(image.width / 4)
            preview.height = Math.ceil(image.height / 4)
            const ctx = preview.getContext('2d')
            if (!ctx) continue
            ctx.imageSmoothingQuality = 'medium'
            ctx.drawImage(image, 0, 0, preview.width, preview.height)
            page = { textures: new Set(), bounds: [], preview, native: null, original: image,
              loading: false, retry: 0, distance: Infinity }
            this.pages.set(texture.source, page)
            texture.image = preview
            texture.needsUpdate = true
            this.encode(page, image)
          }
          page.textures.add(texture)
          // Bounds are in world coordinates, before the vertical site adjustment.
          bounds ??= new Box3().setFromObject(obj)
          if (page.bounds.at(-1) !== bounds) page.bounds.push(bounds)
        }
      }
    })
    // Retain the arrival area's native artwork through the loading screen.
    if (this.targetTime) this.select()
    return this.encoder.waitForSpace()
  }

  seal() {
    this.encoder.seal()
  }

  private encode(page: Page, image: HTMLCanvasElement) {
    // Keep the original pixels locally. Re-entering a neighbourhood never
    // downloads its artwork again or needs to rebuild its geometry.
    this.encoder.save(image, blob => {
      if (!blob) return // Retain the source if the browser can't encode it.
      page.archive = blob
      page.original = undefined
      if (page.native !== image) release(image)
    })
  }

  private get loadAt() { return this.compact ? 215 : 310 }
  private get unloadAt() { return this.loadAt + 105 }

  preload(x: number, z: number) {
    this.target.set(x, 20, z)
    this.targetTime = 3
    this.select()
  }

  private select() {
    this.queue.length = 0
    for (const page of this.pages.values()) {
      let distance = Infinity
      for (const box of page.bounds) {
        distance = Math.min(distance, box.distanceToPoint(this.eye))
        if (this.targetTime > 0) distance = Math.min(distance, box.distanceToPoint(this.target))
      }
      page.distance = distance
      if (page.native && distance > this.unloadAt) swap(page, null)
      if (!page.native && !page.loading && distance < this.loadAt) {
        if (page.original) swap(page, page.original)
        else this.queue.push(page)
      }
    }
    this.queue.sort((a,b) => a.distance - b.distance)
  }

  private async load(page: Page) {
    page.loading = true
    this.decoding++
    try {
      const image = await decode(page.archive!, page.textures.values().next().value!)
      // An earlier request can finish after a second teleport.
      if (page.distance > this.unloadAt) release(image)
      else swap(page, image)
    } catch {
      // A transient decode failure must not blank a facade or retry every frame.
      page.retry = performance.now() + 3000
      if (page.distance < this.loadAt) this.queue.push(page)
    } finally {
      page.loading = false
      this.decoding--
    }
  }

  update(eye: Vector3, dt: number, travelling = false) {
    const wasPrefetching = this.targetTime > 0
    this.targetTime = Math.max(0, this.targetTime - dt)
    // When crossing the city in two seconds, keep the origin and destination
    // sharp. Do not decode artwork for every block passed high overhead.
    const inTransit = travelling && this.targetTime > 0 && this.target.distanceToSquared(eye) > this.loadAt ** 2
    if (!inTransit && (this.eye.distanceToSquared(eye) > 8 ** 2 || (wasPrefetching && !this.targetTime))) {
      this.eye.copy(eye)
      this.select()
    }
    // Pace texture uploads even when many buildings come into view at once.
    if (this.decoding >= 2 || !this.queue.length) return
    const next = this.queue.shift()!
    if (next.retry <= performance.now()) void this.load(next)
    else this.queue.push(next)
  }
}
