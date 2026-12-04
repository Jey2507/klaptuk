import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { DEFAULT_LANGUAGE } from './index'

/**
 * Content fields are stored as { uk: '...', en: '...' }.
 * `pick(field)` returns the current language, falling back to Ukrainian
 * when the English value has not been filled in yet. Plain strings pass through.
 */
export function useLocalized() {
  const { i18n } = useTranslation()
  const lang = i18n.resolvedLanguage ?? DEFAULT_LANGUAGE

  const pick = useCallback(
    (field) => {
      if (field == null) return ''
      if (typeof field === 'string' || typeof field === 'number') return String(field)
      return field[lang] || field[DEFAULT_LANGUAGE] || ''
    },
    [lang],
  )

  return { lang, pick }
}
