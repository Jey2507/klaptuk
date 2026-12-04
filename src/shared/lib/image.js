/**
 * Re-encodes an image file as WebP in the browser, scaled down so its longer side is at most `maxSide`.
 * Keeps uploads small without a server. Falls back to the original file if the browser cannot encode WebP.
 */
export async function toWebp(file, { maxSide = 2000, quality = 0.9 } = {}) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.getContext('2d').drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', quality))
  return blob?.type === 'image/webp' ? blob : file
}

/** Short random id for file names. */
export const randomId = () => Math.random().toString(36).slice(2, 10)

const previews = new WeakMap()

/**
 * Object URL to preview a picked File, created once per file and reused across renders.
 * Not revoked: admin sessions pick a handful of files, and the URLs die with the tab.
 */
export function previewUrl(file) {
  if (!previews.has(file)) previews.set(file, URL.createObjectURL(file))
  return previews.get(file)
}
