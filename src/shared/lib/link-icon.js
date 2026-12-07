/** Picks an <Icon> name for an external URL. */
export function linkIcon(url = '') {
  if (url.includes('t.me')) return 'telegram'
  if (url.includes('youtube') || url.includes('youtu.be')) return 'youtube'
  if (url.includes('toloka.to')) return 'toloka'
  if (url.includes('patreon')) return 'heart'
  if (url.includes('send.monobank.ua')) return 'jar'
  return 'link'
}

const SERVICE_LABELS = { telegram: 'Telegram', youtube: 'YouTube', toloka: 'Толока', heart: 'Patreon', jar: 'monobank' }

/** Human label for a link: its own label, or the service name guessed from the URL. */
export function serviceLabel(url = '') {
  return SERVICE_LABELS[linkIcon(url)] ?? new URL(url).hostname.replace(/^www\./, '')
}
