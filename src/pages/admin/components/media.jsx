import { useRef, useState } from 'react'
import { previewUrl } from '@/shared/lib/image'
import { cn } from '@/shared/lib/cn'
import { Icon } from '@/shared/ui/Icon'
import { inputClass } from './form-styles'

/* Image pickers and small controls shared by admin editors. */

const ACCEPT = 'image/png,image/jpeg,image/webp,image/avif'

/** Hidden file input + drop zone. Calls `onFiles` with image files only. */
export function DropZone({ multiple, onFiles, children, className, compact = false }) {
  const inputRef = useRef(null)
  const [over, setOver] = useState(false)
  const take = (list) => {
    const files = [...list].filter((f) => f.type.startsWith('image/'))
    if (files.length) onFiles(multiple ? files : files.slice(0, 1))
  }
  return (
    <button
      type="button"
      onClick={() => inputRef.current.click()}
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        take(e.dataTransfer.files)
      }}
      className={cn(
        'flex items-center justify-center gap-2 rounded-md border border-dashed text-center text-sm transition-colors',
        compact ? 'px-3 py-2' : 'flex-col p-4',
        over
          ? 'border-gold-400 bg-gold-400/10 text-gold-200'
          : 'border-ink-600 text-muted hover:border-gold-400/60 hover:bg-ink-800/40 hover:text-bone',
        className,
      )}
    >
      <Icon name="image" className={compact ? 'size-4' : 'size-7'} />
      {children}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        multiple={multiple}
        hidden
        onChange={(e) => {
          take(e.target.files)
          e.target.value = ''
        }}
      />
    </button>
  )
}

/** Shows a stored image (`url`) or a picked file (`file`, previewed locally). */
export function ImagePreview({ image, alt = '' }) {
  const src = image?.file ? previewUrl(image.file) : image?.url
  return src ? <img src={src} alt={alt} className="size-full object-cover" /> : null
}

export function Tag({ children, gold }) {
  return (
    <span
      className={cn(
        'rounded-full px-2 py-0.5 text-[0.7rem] font-bold backdrop-blur-sm',
        gold ? 'bg-gold-400 text-ink-950' : 'bg-ink-950/85 text-bone',
      )}
    >
      {children}
    </span>
  )
}

export function IconButton({ label, icon, iconClassName, danger, disabled, onClick }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'grid size-9 place-items-center rounded-md transition-colors disabled:opacity-25',
        danger ? 'text-red-300 hover:bg-red-400/10' : 'text-muted hover:bg-ink-800 hover:text-bone',
      )}
    >
      <Icon name={icon} className={cn('size-4', iconClassName)} />
    </button>
  )
}

const SOURCE_LABEL = { upload: 'завантажено', anilist: 'AniList', wikipedia: 'Wikipedia', url: 'посилання', poster: 'з постера' }
const sourceLabel = (value) => (value.file ? 'Нове' : (SOURCE_LABEL[value.source] ?? 'посилання'))

/**
 * The image itself: a preview with "replace" / "remove" under it, or a drop zone when empty.
 * `value` is `{ url, source?, path? }`, a pending `{ file }`, or null. `frameClassName` sets size and aspect ratio.
 * `fill`: take the free height of a flex column parent (the preview shrinks to fit, controls keep their size).
 */
export function ImageSlot({
  value,
  onChange,
  frameClassName = 'w-full aspect-[2/3]',
  removeLabel = 'Прибрати',
  emptyLabel = 'Завантажити',
  fill = false,
}) {
  const pick = ([file]) => onChange({ file })
  const area = fill ? 'flex min-h-0 flex-1 justify-center' : undefined
  if (!value) {
    return (
      <div className={area}>
        <DropZone onFiles={pick} className={frameClassName}>
          <span className="flex flex-col gap-0.5">
            <span className="font-medium">{emptyLabel}</span>
            <span className="text-xs text-muted/70">або перетягніть файл</span>
          </span>
        </DropZone>
      </div>
    )
  }
  return (
    <div className={cn('flex flex-col gap-2', fill && 'min-h-0 flex-1')}>
      <div className={area}>
        <div className={cn('relative overflow-hidden rounded-md border border-ink-700 bg-ink-950', frameClassName)}>
          <ImagePreview image={value} />
          <span className="absolute top-2 left-2">
            <Tag>{sourceLabel(value)}</Tag>
          </span>
        </div>
      </div>
      <div className="flex shrink-0 gap-2">
        <DropZone compact onFiles={pick} className="flex-1">
          <span>Замінити</span>
        </DropZone>
        <IconButton label={removeLabel} icon="close" danger onClick={() => onChange(null)} />
      </div>
    </div>
  )
}

/** "Paste an image URL" input with an inline "Взяти" button. Calls `onPick({ url, source: 'url', ref: null })`. */
export function ImageUrlInput({ onPick, placeholder = 'Вставте посилання на картинку' }) {
  const [url, setUrl] = useState('')
  const valid = /^https?:\/\/\S+$/.test(url.trim())
  const apply = (e) => {
    e.preventDefault()
    if (!valid) return
    onPick({ url: url.trim(), source: 'url', ref: null })
    setUrl('')
  }
  return (
    <div className="relative">
      <input
        type="url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && apply(e)}
        placeholder={placeholder}
        className={cn(inputClass, 'pr-20')}
      />
      <button
        type="button"
        onClick={apply}
        disabled={!valid}
        className="absolute inset-y-1 right-1 rounded-sm bg-ink-700 px-3 text-xs font-semibold text-bone transition-colors hover:bg-ink-600 disabled:opacity-0"
      >
        Взяти
      </button>
    </div>
  )
}

/**
 * One image with every way to set it: file, pasted URL, remove. Stacked vertically,
 * so it fits a side column. `children` = extra actions (e.g. "take the project cover").
 */
export function SingleImagePicker({ value, onChange, frameClassName, removeLabel, fill = false, children }) {
  return (
    <div className={cn('flex flex-col gap-3', fill && 'min-h-0 flex-1')}>
      <ImageSlot value={value} onChange={onChange} frameClassName={frameClassName} removeLabel={removeLabel} fill={fill} />
      <ImageUrlInput onPick={onChange} placeholder="Посилання на картинку" />
      {children}
      {value?.ref && (
        <a href={value.ref} target="_blank" rel="noreferrer" className="truncate text-xs text-muted hover:text-gold-300">
          Джерело: {value.ref}
        </a>
      )}
    </div>
  )
}
