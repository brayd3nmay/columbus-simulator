// A single decoder serves the bounded terrain and building queues. Renderer
// initialization and browsers without transferable bitmaps need no worker.
let worker:Worker|null|undefined
let serial = 0
const pending = new Map<number,(image?:ImageBitmap)=>void>()

function stop() {
  worker?.terminate()
  worker = null
  for (const complete of pending.values()) complete()
  pending.clear()
}

function start() {
  if (typeof Worker === 'undefined') return null
  try {
    const decoder = new Worker(new URL('./bitmap-worker.ts', import.meta.url), {type:'module'})
    decoder.onmessage = ({data}) => {
      const complete = pending.get(data.id)
      if (complete) complete(data.bitmap)
      else data.bitmap?.close()
    }
    decoder.onerror = event => {
      event.preventDefault()
      stop()
    }
    decoder.onmessageerror = stop
    return decoder
  } catch {
    return null
  }
}

export function decodeBitmap(blob:Blob, options:ImageBitmapOptions) {
  if (worker === undefined) worker = start()
  if (!worker) return createImageBitmap(blob, options)
  const decoder = worker
  return new Promise<ImageBitmap>((resolve, reject) => {
    const id = ++serial
    const timeout = setTimeout(stop, 5000)
    pending.set(id, image => {
      clearTimeout(timeout)
      pending.delete(id)
      if (image) resolve(image)
      else Promise.resolve().then(()=>createImageBitmap(blob, options)).then(resolve,reject)
    })
    try {
      decoder.postMessage({id, blob, options})
    } catch {
      stop()
    }
  })
}
