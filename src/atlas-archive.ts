// Encode in sequence. Transferring every district at once would temporarily
// retain another copy of all the full-resolution city artwork.
type Job = { source: HTMLCanvasElement, done: (blob:Blob|null)=>void, fallback?: boolean }

export class AtlasArchive {
  private worker?: Worker
  private queue: Job[] = []
  private pending?: Job
  private sealed = false
  private serial = 0
  private pixels = 0
  private resume?: () => void
  private readonly limit = 28 * 1024 * 1024 // 112 MiB of unfinished RGBA sheets

  constructor() {
    if (typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap !== 'function') return
    try {
      this.worker = new Worker(new URL('./atlas-encoder.ts',import.meta.url), {type:'module'})
      this.worker.onmessage = ({data}) => {
        if (data.id !== this.serial || !this.pending || this.pending.fallback) return
        if (data.blob) this.finish(data.blob)
        else this.fallback()
      }
      this.worker.onerror = event => {
        event.preventDefault()
        this.stop()
        if (this.pending) this.fallback()
      }
    } catch {
      // An embedded browser may restrict workers. Canvas encoding also works.
    }
  }

  save(source:HTMLCanvasElement, done: Job['done']) {
    this.pixels += source.width * source.height
    this.queue.push({source,done})
    this.pump()
  }

  // A fast CPU can generate every district before the worker finishes a
  // handful of PNGs. Let it catch up during startup. A stalled worker or
  // the idle-callback fallback must never block entry into the simulator.
  waitForSpace() {
    if (!this.worker || this.pixels <= this.limit) return
    return new Promise<void>(resolve => {
      const timeout = setTimeout(() => {
        this.stop()
        if (this.pending) this.fallback()
      }, 1000)
      this.resume = () => {
        clearTimeout(timeout)
        this.resume = undefined
        resolve()
      }
    })
  }

  seal() {
    this.sealed = true
    this.pump()
  }

  private pump() {
    if (this.pending) return
    const job = this.queue.shift()
    if (!job) {
      if (this.sealed) this.stop()
      return
    }
    this.pending = job
    const id = ++this.serial
    if (!this.worker) return this.fallback()
    createImageBitmap(job.source).then(bitmap => {
      if (!this.worker || this.pending !== job || job.fallback) return bitmap.close()
      try {
        this.worker.postMessage({id,bitmap}, [bitmap])
      } catch {
        bitmap.close()
        this.fallback()
      }
    }, () => { if (this.pending === job) this.fallback() })
  }

  private stop() {
    this.worker?.terminate()
    this.worker = undefined
    this.resume?.()
  }

  private fallback() {
    const task = this.pending
    // Both a rejected bitmap conversion and a worker error can arrive for
    // the same job. Never let a late callback finish the next district.
    if (!task || task.fallback) return
    task.fallback = true
    const run = () => {
      if (this.pending !== task) return
      try {
        task.source.toBlob(blob => {
          if (this.pending === task) this.finish(blob)
        }, 'image/png')
      } catch {
        this.finish(null)
      }
    }
    if (typeof requestIdleCallback === 'function') requestIdleCallback(run,{timeout:500})
    else setTimeout(run,16)
  }

  private finish(blob:Blob|null) {
    const task = this.pending!
    this.pixels -= task.source.width * task.source.height
    task.done(blob)
    this.pending = undefined
    if (this.pixels <= this.limit) this.resume?.()
    this.pump()
  }
}
