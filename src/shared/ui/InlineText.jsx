const LINK = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g

/**
 * Plain text with optional inline links written as `[label](https://...)`,
 * so content edited by hand in Supabase can link a title right inside a sentence.
 */
export function InlineText({ text }) {
  if (!text) return null
  const parts = []
  let last = 0
  for (const match of text.matchAll(LINK)) {
    if (match.index > last) parts.push(text.slice(last, match.index))
    parts.push(
      <a
        key={match.index}
        href={match[2]}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-gold-300 underline decoration-gold-400/40 underline-offset-4 transition-colors duration-200 hover:text-gold-200 hover:decoration-gold-300"
      >
        {match[1]}
      </a>,
    )
    last = match.index + match[0].length
  }
  if (last < text.length) parts.push(text.slice(last))
  return parts
}
