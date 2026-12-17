// Some WebKit builds spend the whole decode on the calling thread, even
// though createImageBitmap returns a promise. Transfer the pixels once.
export {}
self.onmessage = async ({data}: MessageEvent<{id:number, blob:Blob, options:ImageBitmapOptions}>) => {
  const {id, blob, options} = data
  let bitmap:ImageBitmap|undefined
  try {
    bitmap = await createImageBitmap(blob, options)
    self.postMessage({id, bitmap}, {transfer:[bitmap]})
  } catch {
    bitmap?.close()
    self.postMessage({id})
  }
}
