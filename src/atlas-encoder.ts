// The sheet already contains the browser's own font rasterization and paint.
// Preserve those pixels without making the rendering thread encode a PNG.
const canvas = new OffscreenCanvas(1, 1)
const ctx = canvas.getContext('2d')!
self.onmessage = async ({data}: MessageEvent<{id:number, bitmap:ImageBitmap}>) => {
  const {id, bitmap} = data
  try {
    canvas.width = bitmap.width
    canvas.height = bitmap.height
    ctx.drawImage(bitmap, 0, 0)
    bitmap.close()
    const blob = await canvas.convertToBlob({type: 'image/png'})
    self.postMessage({id, blob})
  } catch {
    bitmap.close()
    self.postMessage({id, blob: null})
  } finally {
    canvas.width = canvas.height = 1
  }
}
