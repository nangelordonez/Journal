import type { CSSProperties } from 'react'
import { MOODS } from '../../journal/moods.ts'
import type { MoodId } from '../../journal/types.ts'

interface Props {
  value: MoodId | null
  onChange: (mood: MoodId | null) => void
}

/** Five-point mood selector. Clicking the selected mood clears it. */
export default function MoodPicker({ value, onChange }: Props) {
  return (
    <div className="mood-picker" role="radiogroup" aria-label="Mood">
      {MOODS.map((m) => {
        const selected = value === m.id
        return (
          <button
            key={m.id}
            type="button"
            role="radio"
            aria-checked={selected}
            className={selected ? 'mood-option selected' : 'mood-option'}
            style={{ '--mood': m.color } as CSSProperties}
            onClick={() => onChange(selected ? null : m.id)}
          >
            <span className="mood-emoji" aria-hidden="true">
              {m.emoji}
            </span>
            <span className="mood-label">{m.label}</span>
          </button>
        )
      })}
    </div>
  )
}
