import { contentSource } from '@/shared/api/content-source'
import { createUploader, isPendingFile, removeStaleFiles } from '@/shared/api/media'

export const listPosters = () => contentSource.list('posters')

/** Storage paths a poster owns (only uploaded files have one; hotlinks and /media files do not). */
const ownedPaths = (poster) => [...(poster?.images ?? []).map((i) => i.path), poster?.original?.path]

/**
 * Saves a poster. `poster` is the full poster object, except that `images[]` and `original`
 * may hold pending `{ file }` entries: those are converted to WebP and uploaded first.
 * Files of the previous version that are no longer referenced are deleted afterwards.
 */
export async function savePoster({ poster, previous }) {
  const uploader = createUploader(`posters/${poster.id}`)
  try {
    const images = []
    for (const image of poster.images) {
      if (!isPendingFile(image)) images.push(image)
      else {
        // Keep what was set on the picked file before saving (hidden logos, alt text).
        const { file, ...rest } = image
        images.push({ ...rest, ...(await uploader.upload(file)) })
      }
    }

    let original = poster.original
    if (isPendingFile(original)) original = { ...(await uploader.upload(original.file)), source: 'upload', ref: null }

    const saved = await contentSource.save('posters', { ...poster, images, original })
    await removeStaleFiles(ownedPaths(previous), ownedPaths(saved))
    return saved
  } catch (error) {
    await uploader.rollback()
    throw error
  }
}

export async function deletePoster(poster) {
  await contentSource.remove('posters', poster.id)
  await removeStaleFiles(ownedPaths(poster), [])
}

/** Persists a new order: `posters` in the wanted order, each gets `order` = its index. */
export async function reorderPosters(posters) {
  const changed = posters.map((p, order) => ({ ...p, order })).filter((p, i) => posters[i].order !== p.order)
  await contentSource.saveMany('posters', changed)
}
