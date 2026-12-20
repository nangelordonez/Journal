import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { JournalContext, type JournalStore } from './context.ts'
import { clearDraft, draftKeyFor } from './entry.ts'
import type { EntryInput, JournalEntry } from './types.ts'

const STORAGE_KEY = 'journal.entries.v1'

function loadEntries(): JournalEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? (parsed as JournalEntry[]) : []
  } catch {
    return []
  }
}

const newestFirst = (a: JournalEntry, b: JournalEntry) =>
  b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)

export default function JournalProvider({ children }: { children: ReactNode }) {
  const [rawEntries, setRawEntries] = useState(loadEntries)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rawEntries))
  }, [rawEntries])

  const entries = useMemo(() => [...rawEntries].sort(newestFirst), [rawEntries])

  const allTags = useMemo(() => {
    const counts = new Map<string, number>()
    for (const e of rawEntries) for (const t of e.tags) counts.set(t, (counts.get(t) ?? 0) + 1)
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t)
  }, [rawEntries])

  const getEntry = useCallback((id: string) => rawEntries.find((e) => e.id === id), [rawEntries])

  const addEntry = useCallback((input: EntryInput) => {
    const now = new Date().toISOString()
    const entry: JournalEntry = { ...input, id: crypto.randomUUID(), createdAt: now, updatedAt: now }
    setRawEntries((prev) => [...prev, entry])
    return entry
  }, [])

  const updateEntry = useCallback(
    (id: string, input: EntryInput) => {
      const existing = rawEntries.find((e) => e.id === id)
      if (!existing) throw new Error(`No entry with id ${id}`)
      const updated: JournalEntry = { ...existing, ...input, updatedAt: new Date().toISOString() }
      setRawEntries((prev) => prev.map((e) => (e.id === id ? updated : e)))
      return updated
    },
    [rawEntries],
  )

  const deleteEntry = useCallback((id: string) => {
    setRawEntries((prev) => prev.filter((e) => e.id !== id))
    clearDraft(draftKeyFor(id))
  }, [])

  const store: JournalStore = useMemo(
    () => ({ entries, allTags, getEntry, addEntry, updateEntry, deleteEntry }),
    [entries, allTags, getEntry, addEntry, updateEntry, deleteEntry],
  )

  return <JournalContext.Provider value={store}>{children}</JournalContext.Provider>
}
