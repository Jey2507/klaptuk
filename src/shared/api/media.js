/**
 * Image upload helpers shared by features (posters, projects, teams...).
 * In forms, an image that is picked but not uploaded yet is `{ file }`; once stored it is `{ url, path }`.
 */
import { contentSource } from './content-source'
import { randomId, toWebp } from '@/shared/lib/image'

export const isPendingFile = (value) => Boolean(value?.file)

/**
 * Uploads files into `folder` of the media bucket (converted to WebP).
 * `rollback()` deletes everything this uploader stored, for when the save that needed them fails.
 */
export function createUploader(folder) {
  const uploaded = []
  return {
    async upload(file, options) {
      const blob = await toWebp(file, options)
      const ext = blob.type === 'image/webp' ? 'webp' : (file.name.split('.').pop() || 'img').toLowerCase()
      const stored = await contentSource.uploadFile(`${folder}/${randomId()}.${ext}`, blob)
      uploaded.push(stored.path)
      return stored
    },
    rollback: () => contentSource.removeFiles(uploaded).catch(() => {}),
  }
}

/** Deletes storage paths from `before` that are not in `after`. A leftover file is harmless, so errors are ignored. */
export function removeStaleFiles(before, after) {
  const keep = new Set(after.filter(Boolean))
  return contentSource.removeFiles(before.filter((path) => path && !keep.has(path))).catch(() => {})
}
