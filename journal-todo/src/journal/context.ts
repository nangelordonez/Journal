import { createContext, useContext } from 'react'
import type { EntryInput, JournalEntry } from './types.ts'

export interface JournalStore {
  /** Newest first. */
  entries: JournalEntry[]
  /** Every tag in use, most used first. */
  allTags: string[]
  getEntry: (id: string) => JournalEntry | undefined
  addEntry: (input: EntryInput) => JournalEntry
  updateEntry: (id: string, input: EntryInput) => JournalEntry
  deleteEntry: (id: string) => void
}

export const JournalContext = createContext<JournalStore | null>(null)

export function useJournal(): JournalStore {
  const store = useContext(JournalContext)
  if (!store) throw new Error('useJournal must be used inside <JournalProvider>')
  return store
}
