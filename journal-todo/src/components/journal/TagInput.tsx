import { useState, type KeyboardEvent } from 'react'

interface Props {
  value: string[]
  onChange: (tags: string[]) => void
  /** Existing tags to offer, most used first. */
  suggestions: string[]
}

const normalize = (raw: string) => raw.trim().replace(/^#+/, '').replace(/\s+/g, '-').toLowerCase()

export default function TagInput({ value, onChange, suggestions }: Props) {
  const [text, setText] = useState('')

  function add(raw: string) {
    const tag = normalize(raw)
    if (tag && !value.includes(tag)) onChange([...value, tag])
    setText('')
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      add(text)
    } else if (e.key === 'Backspace' && !text && value.length) {
      onChange(value.slice(0, -1))
    }
  }

  const query = normalize(text)
  const offered = suggestions
    .filter((t) => !value.includes(t) && (!query || t.startsWith(query)))
    .slice(0, 6)

  return (
    <div className="tag-input-wrap">
      <div className="tag-input">
        {value.map((tag) => (
          <span key={tag} className="tag tag-removable">
            #{tag}
            <button
              type="button"
              aria-label={`Remove tag ${tag}`}
              onClick={() => onChange(value.filter((t) => t !== tag))}
            >
              ×
            </button>
          </span>
        ))}
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => text && add(text)}
          placeholder={value.length ? 'Add another…' : 'work, family, health…'}
          aria-label="Add a tag"
        />
      </div>
      {offered.length > 0 && (
        <div className="tag-suggestions">
          <span className="caption">Recent</span>
          {offered.map((t) => (
            <button
              key={t}
              type="button"
              className="tag tag-suggestion"
              // Keep focus in the input so its blur handler doesn't commit the half-typed text first.
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => add(t)}
            >
              #{t}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
