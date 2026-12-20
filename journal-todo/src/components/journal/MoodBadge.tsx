import type { CSSProperties } from 'react'
import { moodById } from '../../journal/moods.ts'
import type { MoodId } from '../../journal/types.ts'

export default function MoodBadge({ mood }: { mood: MoodId }) {
  const m = moodById[mood]
  return (
    <span className="mood-badge" style={{ '--mood': m.color } as CSSProperties}>
      <span aria-hidden="true">{m.emoji}</span> {m.label}
    </span>
  )
}
