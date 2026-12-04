const ID = /^[\w-]{11}$/

/**
 * Pulls the video id out of whatever Klaptuk pastes: a bare id, or a
 * youtube.com/watch?v=, youtu.be/, /shorts/, /embed/ or /live/ link
 * (extra params like &list= or ?si= are ignored). Returns null if there is no id.
 */
export function parseYouTubeId(input) {
  const value = input.trim()
  if (ID.test(value)) return value
  let url
  try {
    url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`)
  } catch {
    return null
  }
  const host = url.hostname.replace(/^(www\.|m\.|music\.)/, '')
  let id = null
  if (host === 'youtu.be') id = url.pathname.split('/')[1]
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    id = url.searchParams.get('v') ?? url.pathname.match(/^\/(?:shorts|embed|live|v)\/([^/]+)/)?.[1]
  }
  return id && ID.test(id) ? id : null
}

/** hqdefault exists for every video (maxres does not); object-cover crops its letterbox bars. */
export const youtubeThumb = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`

export const youtubeWatchUrl = (id) => `https://www.youtube.com/watch?v=${id}`
