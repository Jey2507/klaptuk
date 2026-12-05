import { contentSource } from '@/shared/api/content-source'
import { createUploader, isPendingFile, removeStaleFiles } from '@/shared/api/media'

export const listProjects = () => contentSource.list('projects')

/** Storage paths a project owns: an uploaded cover and uploaded character photos. */
const ownedPaths = (project) => [project?.cover?.path, ...(project?.roles ?? []).map((r) => r.imagePath)]

/**
 * Saves a project. `cover` may be a pending `{ file }`, and each role's `image` may be a
 * pending `{ file }` too (stored roles keep `image` as a URL string plus `imagePath` when uploaded).
 * Uploads first, saves, then deletes files that are no longer referenced.
 */
export async function saveProject({ project, previous }) {
  const uploader = createUploader(`projects/${project.id}`)
  try {
    let cover = project.cover
    if (isPendingFile(cover)) cover = { ...(await uploader.upload(cover.file, { maxSide: 1000 })), source: 'upload', ref: null }

    const roles = []
    for (const { image, imagePath, ...role } of project.roles) {
      if (isPendingFile(image)) {
        const stored = await uploader.upload(image.file, { maxSide: 600 })
        roles.push({ ...role, image: stored.url, imagePath: stored.path })
      } else {
        roles.push({ ...role, ...(image && { image }), ...(image && imagePath && { imagePath }) })
      }
    }

    const saved = await contentSource.save('projects', { ...project, cover, roles })
    await removeStaleFiles(ownedPaths(previous), ownedPaths(saved))
    return saved
  } catch (error) {
    await uploader.rollback()
    throw error
  }
}

export async function deleteProject(project) {
  await contentSource.remove('projects', project.id)
  await removeStaleFiles(ownedPaths(project), [])
}
