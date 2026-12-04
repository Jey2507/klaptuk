import { contentSource } from '@/shared/api/content-source'
import { randomId, toWebp } from '@/shared/lib/image'

export const listPosters = () => contentSource.list('posters')

/** Storage paths a poster owns (only uploaded files have one; hotlinks and /media files do not). */
const ownedPaths = (poster) => [...(poster?.images ?? []).map((i) => i.path), poster?.original?.path].filter(Boolean)

/** A pending image is `{ file }` (picked in the form, not uploaded yet); everything else is already stored. */
const isPending = (image) => Boolean(image?.file)

/**
 * Saves a poster. `poster` is the full poster object, except that `images[]` and `original`
 * may hold pending `{ file }` entries: those are converted to WebP and uploaded first.
 * Files of the previous version that are no longer referenced are deleted afterwards.
 */
export async function savePoster({ poster, previous }) {
  const uploaded = []
  const upload = async (file) => {
    const blob = await toWebp(file)
    const ext = blob.type === 'image/webp' ? 'webp' : (file.name.split('.').pop() || 'img').toLowerCase()
    const stored = await contentSource.uploadFile(`posters/${poster.id}/${randomId()}.${ext}`, blob)
    uploaded.push(stored.path)
    return stored
  }

  try {
    const images = []
    for (const image of poster.images) images.push(isPending(image) ? await upload(image.file) : image)

    let original = poster.original
    if (isPending(original)) original = { ...(await upload(original.file)), source: 'upload', ref: null }

    const saved = await contentSource.save('posters', { ...poster, images, original })

    const keep = new Set(ownedPaths(saved))
    const stale = ownedPaths(previous).filter((path) => !keep.has(path))
    await contentSource.removeFiles(stale).catch(() => {}) // a leftover file is harmless
    return saved
  } catch (error) {
    await contentSource.removeFiles(uploaded).catch(() => {})
    throw error
  }
}

export async function deletePoster(poster) {
  await contentSource.remove('posters', poster.id)
  await contentSource.removeFiles(ownedPaths(poster)).catch(() => {})
}

/** Persists a new order: `posters` in the wanted order, each gets `order` = its index. */
export async function reorderPosters(posters) {
  const changed = posters.map((p, order) => ({ ...p, order })).filter((p, i) => posters[i].order !== p.order)
  await contentSource.saveMany('posters', changed)
}
