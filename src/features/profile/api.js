import { contentSource } from '@/shared/api/content-source'
import { createUploader, isPendingFile, removeStaleFiles } from '@/shared/api/media'

export const getProfile = () => contentSource.getProfile()
export const updateProfile = (patch) => contentSource.updateProfile(patch)
export const listTeams = () => contentSource.list('teams')

/** Max portraits in the hero (FeaturedCharacters shows a 3x2 grid). */
export const HERO_LIMIT = 6

const heroPaths = (picks) => (picks ?? []).map((p) => p.image?.path)

/**
 * Saves the hero portraits: `[{ projectId, character, image? }]`.
 * `image` is an optional hero-only photo that overrides the role photo; it may be a pending `{ file }`.
 */
export async function saveHeroCharacters({ picks, previous }) {
  const uploader = createUploader('hero')
  try {
    const stored = []
    for (const { image, ...pick } of picks) {
      if (isPendingFile(image)) {
        const { url, path } = await uploader.upload(image.file, { maxSide: 900 })
        stored.push({ ...pick, image: { url, path } })
      } else {
        stored.push(image ? { ...pick, image } : pick)
      }
    }
    const profile = await contentSource.updateProfile({ heroCharacters: stored })
    await removeStaleFiles(heroPaths(previous), heroPaths(stored))
    return profile
  } catch (error) {
    await uploader.rollback()
    throw error
  }
}
