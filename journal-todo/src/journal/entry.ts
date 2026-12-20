import { todayISO } from '../lib/date.ts'
import type { EntryInput, JournalEntry } from './types.ts'

export const emptyInput = (): EntryInput => ({
  date: todayISO(),
  title: '',
  body: '',
  mood: null,
  energy: null,
  tags: [],
  gratitude: '',
})

export function toInput(entry: JournalEntry): EntryInput {
  const { date, title, body, mood, energy, tags, gratitude } = entry
  return { date, title, body, mood, energy, tags, gratitude }
}

export const sameInput = (a: EntryInput, b: EntryInput) =>
  JSON.stringify(toComparable(a)) === JSON.stringify(toComparable(b))

const toComparable = ({ date, title, body, mood, energy, tags, gratitude }: EntryInput) => [
  date,
  title,
  body,
  mood,
  energy,
  tags,
  gratitude,
]

export const hasContent = (input: EntryInput) =>
  Boolean(input.title.trim() || input.body.trim() || input.mood)

export const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length

export function excerpt(text: string, max = 180): string {
  const flat = text.replace(/\s+/g, ' ').trim()
  return flat.length > max ? `${flat.slice(0, max).trimEnd()}…` : flat
}

/* Drafts: unsaved edits are kept in localStorage so nothing is lost on navigation or reload. */

const DRAFT_PREFIX = 'journal.draft.'

export const draftKeyFor = (entryId?: string) => DRAFT_PREFIX + (entryId ?? 'new')

export function loadDraft(key: string): EntryInput | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? { ...emptyInput(), ...JSON.parse(raw) } : null
  } catch {
    return null
  }
}

export const saveDraft = (key: string, input: EntryInput) =>
  localStorage.setItem(key, JSON.stringify(input))

export const clearDraft = (key: string) => localStorage.removeItem(key)
