import type { MoodId } from './types.ts'

export interface Mood {
  id: MoodId
  label: string
  emoji: string
  color: string
}

/** Ordered best to worst. */
export const MOODS: Mood[] = [
  { id: 'great', label: 'Great', emoji: '😄', color: '#0b8043' },
  { id: 'good', label: 'Good', emoji: '🙂', color: '#33b679' },
  { id: 'okay', label: 'Okay', emoji: '😐', color: '#f6bf26' },
  { id: 'low', label: 'Low', emoji: '😕', color: '#f4511e' },
  { id: 'rough', label: 'Rough', emoji: '😣', color: '#d50000' },
]

export const moodById = Object.fromEntries(MOODS.map((m) => [m.id, m])) as Record<MoodId, Mood>

export function parseMood(value: string | null | undefined): MoodId | null {
  return value && value in moodById ? (value as MoodId) : null
}

export const ENERGY_LABELS = ['Drained', 'Low', 'Steady', 'Good', 'Energized']
