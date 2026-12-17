import * as T from 'three'
import { decodeBitmap } from './bitmap.ts'
import { border, cols, fadeHeight, fadeSteps, fadeWidth, fillFadeGrid, rows, selectTiles, size,
  type Destination, type View } from './groundTiles.ts'

const side = size + 2 * border
const half = side / 2
const packetWidth = side + half, packetHeight = side + half / 2
type Tile = { key:number, weight:number }
type Transfer = { controller:AbortController, bitmap?:ImageBitmap }

// Immutable storage only. Six sub-image transfers populate one pair of
// layers, without mirroring the whole GPU cache on the CPU or rebuilding
// every other layer's mip chain each time a page arrives.
function layers(width:number, capacity:number, ground:boolean) {
  const texture = new T.DataArrayTexture(null, width, width, capacity)
  texture.source.dataReady = false
  texture.mipmaps = [width, width/2, width/4].map(n => ({width:n, height:n, data:new Uint8Array(0)}))
  texture.colorSpace = ground ? T.SRGBColorSpace : T.NoColorSpace
  texture.anisotropy = ground ? 8 : 4
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.magFilter = T.LinearFilter
  texture.needsUpdate = true
  return texture
}

function upload(renderer:T.WebGLRenderer, bitmap:ImageBitmap, slot:number,
                ground:T.DataArrayTexture, lighting:T.DataArrayTexture) {
  // The layout matches scripts/ground_tiles.py. Both arrays are stored
  // north-first in memory. A single decoded bitmap supplies all six crops.
  const src = new T.Texture(bitmap)
  const dest = new T.Vector3(0, 0, slot)
  const box = new T.Box2()
  function copy(target:T.DataArrayTexture, level:number, x:number, y:number, width:number) {
    box.min.set(x, y)
    box.max.set(x + width, y + width)
    renderer.copyTextureToTexture(src, target, box, dest, 0, level)
  }
  copy(ground, 0, 0, 0, side)
  copy(ground, 1, side, 0, half)
  copy(ground, 2, 0, side, half/2)
  copy(lighting, 0, side, half, half)
  copy(lighting, 1, half/2, side, half/2)
  copy(lighting, 2, half, side, half/4)
}

export type GroundMaps = Awaited<ReturnType<typeof loadGroundMaps>>

/** A complete distant map remains available through teleports, failed
 * downloads and context restoration. Near pages retain native resolution. */
export async function loadGroundMaps(compact=false) {
  const base = import.meta.env.BASE_URL + 'maps/'
  const loader = new T.TextureLoader().setPath(base)
  const [ground, lighting] = await Promise.all([loader.loadAsync('ground.webp'), loader.loadAsync('lighting.webp')])
  ground.colorSpace = T.SRGBColorSpace
  ground.anisotropy = 8
  lighting.anisotropy = 4
  // The two ends of a jump may each be at a four-way tile corner.
  const capacity = compact ? 8 : 12
  const concurrency = compact ? 2 : 3
  const pages = layers(side, capacity, true), lights = layers(half, capacity, false)
  const ids = new Uint8Array(cols*rows), fades = new Uint8Array(cols*rows)
  const grid = new Uint8Array(fadeWidth*fadeHeight)
  const index = new T.DataTexture(ids, cols, rows, T.RedFormat)
  const blend = new T.DataTexture(grid, fadeWidth, fadeHeight, T.RedFormat)
  blend.minFilter = blend.magFilter = T.LinearFilter
  index.needsUpdate = blend.needsUpdate = true
  const uniforms = { groundPages:{value:pages}, lightPages:{value:lights},
    groundIndex:{value:index}, groundBlend:{value:blend} }
  const slots:Tile[] = Array.from({length:capacity}, () => ({key:-1, weight:0}))
  const transfers = new Map<number, Transfer>()
  const retries = new Map<number, {time:number, delay:number}>()
  let canvas:HTMLCanvasElement|undefined, disposed = false, contextLost = false
  let jobs = 0
  let wanted:number[] = [], view:View|undefined, destination:Destination|undefined
  let until = 0, next = 0

  function retry(key:number) {
    const delay = Math.min(60000, (retries.get(key)?.delay ?? 1000)*2)
    retries.set(key, {time:performance.now()+delay, delay})
  }
  async function request(key:number) {
    const transfer:Transfer = {controller:new AbortController()}
    transfers.set(key, transfer)
    jobs++
    const timeout = setTimeout(() => transfer.controller.abort(), 10000)
    try {
      const response = await fetch(base+key+'.webp', {signal:transfer.controller.signal})
      if (!response.ok) throw new Error('Ground tile unavailable')
      const bitmap = await decodeBitmap(await response.blob(), {
        premultiplyAlpha:'none', colorSpaceConversion:'none'
      })
      if (transfer.controller.signal.aborted || bitmap.width !== packetWidth || bitmap.height !== packetHeight) {
        bitmap.close()
        throw new Error('Invalid ground tile')
      }
      transfer.bitmap = bitmap
    } catch {
      if (transfers.get(key) === transfer) {
        transfers.delete(key)
        retry(key)
      }
    } finally {
      clearTimeout(timeout)
      // Cancelled downloads and decodes still count until they finish.
      if (!transfer.bitmap) {
        jobs--
        pump(performance.now())
      }
    }
  }
  function pump(now:number) {
    if (disposed || contextLost) return
    for (const key of wanted) {
      // Completed, not-yet-uploaded bitmaps count toward the same limit.
      if (jobs >= concurrency) break
      if (!ids[key] && !transfers.has(key) && (retries.get(key)?.time ?? 0) <= now) void request(key)
    }
  }
  function select(now:number) {
    wanted = selectTiles(view, destination, capacity, wanted)
    for (const [key, task] of transfers) {
      if (wanted.includes(key)) continue
      transfers.delete(key)
      if (task.bitmap) {
        task.bitmap.close()
        jobs--
      } else task.controller.abort()
    }
    pump(now)
    next = now+140
  }
  function preload(x:number, z:number) {
    if (disposed) return
    destination = {x, z}
    const now = performance.now()
    until = now+4000
    select(now)
  }
  function releaseTextures() {
    for (const tex of [ground,lighting,index,blend,pages,lights]) tex.dispose()
  }
  function lost() {
    contextLost = true
    releaseTextures()
  }
  function reset() {
    contextLost = false
    for (const tile of slots) { tile.key = -1; tile.weight = 0 }
    ids.fill(0)
    fades.fill(0)
    grid.fill(0)
    index.needsUpdate = blend.needsUpdate = true
    retries.clear()
    next = 0
  }
  function update(renderer:T.WebGLRenderer, camera:T.Camera, dt:number, travelling=false) {
    if (disposed || contextLost) return
    if (!canvas) {
      canvas = renderer.domElement
      canvas.addEventListener('webglcontextlost', lost)
      canvas.addEventListener('webglcontextrestored', reset)
    }
    const now = performance.now(), {x,z} = camera.position
    if (destination && (now >= until || Math.hypot(x-destination.x, z-destination.z) < 96)) {
      destination = undefined
      next = 0
    }
    // Preload both ends of a fast map jump. Keep the overview between them
    // instead of downloading and immediately discarding intermediate pages.
    const inTransit = travelling && destination && Math.hypot(x-destination.x,z-destination.z) > size*.65
    if (!view || (!inTransit && (now >= next || Math.abs(view.x-x)+Math.abs(view.z-z) > 64))) {
      const m = camera.matrixWorld.elements
      view = {x, z, dx:-m[8], dz:-m[10]}
      select(now)
    }
    let dirty = false
    const step = Math.min(1, Math.max(0, dt)*6)
    for (const tile of slots) {
      if (tile.key === -1) continue
      const keep = wanted.includes(tile.key)
      const weight = T.MathUtils.clamp(tile.weight + (keep ? step : -step), 0, 1)
      if (weight !== tile.weight) {
        tile.weight = weight
        fades[tile.key] = Math.round(weight * 255)
        dirty = true
      }
      if (!keep && weight === 0) {
        ids[tile.key] = 0
        tile.key = -1
        index.needsUpdate = true
      }
    }
    if (dirty) {
      fillFadeGrid(fades, grid)
      blend.needsUpdate = true
    }

    // Upload at most one paired page per frame, then immediately release
    // its decoded storage. Never reuse a slot until it has faded to zero.
    const slot = slots.findIndex(tile => tile.key === -1)
    if (slot < 0) return
    for (const key of wanted) {
      const bitmap = transfers.get(key)?.bitmap
      if (!bitmap) continue
      transfers.delete(key)
      try {
        upload(renderer, bitmap, slot, pages, lights)
        slots[slot].key = key
        ids[key] = slot+1
        index.needsUpdate = true
        retries.delete(key)
      } catch {
        retry(key)
      } finally {
        bitmap.close()
        jobs--
      }
      pump(now)
      break
    }
  }
  function dispose() {
    disposed = true
    canvas?.removeEventListener('webglcontextlost', lost)
    canvas?.removeEventListener('webglcontextrestored', reset)
    for (const task of transfers.values()) {
      task.controller.abort()
      task.bitmap?.close()
    }
    transfers.clear()
    releaseTextures()
  }
  return {ground, lighting, uniforms, update, preload, dispose}
}

/** Shared by terrain, blade placement, footpath lighting and bridge decks.
 * The base maps use Three's flipped UVs. The tiles use north-first bitmap
 * rows. Take gradients before wrapping the coordinates at tile boundaries. */
export function groundShader(maps?:GroundMaps, vertex=false) {
  if (!maps) return `
    #define GroundPoint vec2
    #define groundPoint(uv) uv
    #define mappedGround(base,p) ${vertex ? 'textureLod(base,p,0.)' : 'texture2D(base,p)'}
    #define mappedLight(base,p) mappedGround(base,p)`
  return `
    uniform highp sampler2DArray groundPages,lightPages;
    uniform sampler2D groundIndex,groundBlend;
    struct GroundPoint { vec2 uv; vec2 dx; vec2 dy; vec3 local; float weight; };
    GroundPoint groundPoint(vec2 uv) {
      vec2 grid=vec2(uv.x,1.-uv.y)*vec2(${cols}.,${rows}.);
      vec2 cell=clamp(floor(grid),vec2(0.),vec2(${cols-1}.,${rows-1}.));
      float layer=round(texelFetch(groundIndex,ivec2(cell),0).r*255.)-1.;
      vec2 local=((grid-cell)*${size}.+${border}.)/${side}.;
      vec2 corner=(grid*${fadeSteps}.+.5)/vec2(${fadeWidth}.,${fadeHeight}.);
      float w=layer<0.?0.:textureLod(groundBlend,corner,0.).r;
      vec2 dx=${vertex ? 'vec2(0.)' : 'dFdx(uv)'}, dy=${vertex ? 'vec2(0.)' : 'dFdy(uv)'};
      // The distant map continues the mip chain beyond the last packed
      // level. Keep highly oblique road surfaces sharp in the short axis.
      vec2 extent=vec2(${cols*size}.,${rows*size}.);
      float footprint=min(length(dx*extent),length(dy*extent));
      w*=1.-smoothstep(4.,8.,footprint);
      return GroundPoint(uv,dx,dy,vec3(local,layer),smoothstep(0.,1.,w));
    }
    vec4 mappedPage(sampler2D base, highp sampler2DArray detail, GroundPoint p) {
      vec2 scale=vec2(${cols*size}.,-${rows*size}.)/${side}.;
      vec4 farColor=vec4(0.);
      if(p.weight<1.) farColor=${vertex ? 'textureLod(base,p.uv,0.)' : 'textureGrad(base,p.uv,p.dx,p.dy)'};
      if(p.weight<=0.) return farColor;
      vec4 nearColor=${vertex ? 'textureLod(detail,p.local,0.)' : 'textureGrad(detail,p.local,p.dx*scale,p.dy*scale)'};
      return mix(farColor,nearColor,p.weight);
    }
    #define mappedGround(base,p) mappedPage(base,groundPages,p)
    #define mappedLight(base,p) mappedPage(base,lightPages,p)`
}
