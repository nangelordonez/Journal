export type MoodId = 'great' | 'good' | 'okay' | 'low' | 'rough'

export interface JournalEntry {
  id: string
  /** The day the entry is about, `YYYY-MM-DD`. */
  date: string
  createdAt: string
  updatedAt: string
  title: string
  body: string
  mood: MoodId | null
  /** 1 (drained) to 5 (energized). */
  energy: number | null
  tags: string[]
  gratitude: string
}

/** The fields a person edits; the rest are managed by the store. */
export type EntryInput = Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>
