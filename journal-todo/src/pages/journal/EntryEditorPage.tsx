import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Icon from '../../components/Icon.tsx'
import EnergyScale from '../../components/journal/EnergyScale.tsx'
import MoodPicker from '../../components/journal/MoodPicker.tsx'
import TagInput from '../../components/journal/TagInput.tsx'
import { useJournal } from '../../journal/context.ts'
import {
  clearDraft,
  countWords,
  draftKeyFor,
  emptyInput,
  hasContent,
  loadDraft,
  sameInput,
  saveDraft,
  toInput,
} from '../../journal/entry.ts'
import { parseMood } from '../../journal/moods.ts'
import type { EntryInput, JournalEntry } from '../../journal/types.ts'
import { formatLong, todayISO } from '../../lib/date.ts'
import NotFound from '../NotFound.tsx'

const PROMPTS = [
  "What's on your mind?",
  'What made you smile today?',
  'What drained your energy, and what restored it?',
  'What is one thing you want to remember about today?',
  'What are you looking forward to?',
  'What did you learn about yourself recently?',
  'What would make tomorrow a good day?',
  'Who did you connect with today, and how did it feel?',
]

export default function EntryEditorPage() {
  const { id } = useParams()
  const { getEntry } = useJournal()
  const existing = id ? getEntry(id) : undefined
  if (id && !existing) return <NotFound what="entry" />
  return <EntryEditor key={id ?? 'new'} existing={existing} />
}

type DraftStatus = 'clean' | 'saving' | 'saved'

function EntryEditor({ existing }: { existing?: JournalEntry }) {
  const { addEntry, updateEntry, allTags } = useJournal()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const draftKey = draftKeyFor(existing?.id)
  const presetMood = parseMood(searchParams.get('mood'))

  // The saved state we compare against to know whether there are unsaved changes.
  const [baseline] = useState<EntryInput>(() =>
    existing ? toInput(existing) : { ...emptyInput(), mood: presetMood },
  )
  const [restoredDraft] = useState(() => loadDraft(draftKey))
  const [form, setForm] = useState<EntryInput>(() =>
    restoredDraft ? { ...restoredDraft, mood: presetMood ?? restoredDraft.mood } : baseline,
  )
  const [showRestored, setShowRestored] = useState(Boolean(restoredDraft))
  // The draft as last written to storage, to tell "saving…" from "saved".
  const [storedDraft, setStoredDraft] = useState<EntryInput | null>(() => (restoredDraft ? form : null))
  const [promptIndex, setPromptIndex] = useState(() => Math.floor(Math.random() * PROMPTS.length))
  const committed = useRef(false)
  const bodyRef = useRef<HTMLTextAreaElement>(null)

  const dirty = !sameInput(form, baseline)
  const canSave = hasContent(form)
  const words = countWords(form.body)
  const draftStatus: DraftStatus = !dirty
    ? 'clean'
    : storedDraft && sameInput(storedDraft, form)
      ? 'saved'
      : 'saving'

  // Autosave the draft shortly after typing stops.
  useEffect(() => {
    if (!dirty) {
      clearDraft(draftKey)
      return
    }
    const timer = setTimeout(() => {
      if (committed.current) return
      saveDraft(draftKey, form)
      setStoredDraft(form)
    }, 500)
    return () => clearTimeout(timer)
  }, [form, dirty, draftKey])

  // Grow the writing area with its content.
  useLayoutEffect(() => {
    const el = bodyRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [form.body])

  useEffect(() => {
    if (!existing) bodyRef.current?.focus()
  }, [existing])

  const update = <K extends keyof EntryInput>(key: K, value: EntryInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }))

  function save() {
    if (!canSave) return
    const clean: EntryInput = { ...form, title: form.title.trim(), gratitude: form.gratitude.trim() }
    const entry = existing ? updateEntry(existing.id, clean) : addEntry(clean)
    committed.current = true
    clearDraft(draftKey)
    navigate(`/journal/${entry.id}`, { replace: !existing })
  }

  function discardDraft() {
    clearDraft(draftKey)
    setForm(baseline)
    setShowRestored(false)
  }

  /** Cancelling an edit drops the changes; a new entry's draft is kept until discarded. */
  function abandonEdits() {
    committed.current = true
    clearDraft(draftKey)
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      save()
    }
  }

  const closeTo = existing ? `/journal/${existing.id}` : '/journal'

  return (
    <form className="page editor" onSubmit={(e) => e.preventDefault()} onKeyDown={onKeyDown}>
      <div className="editor-bar">
        {existing ? (
          <Link to={closeTo} className="icon-btn" onClick={abandonEdits} aria-label="Cancel editing" title="Cancel">
            <Icon name="close" size={22} />
          </Link>
        ) : (
          <Link
            to={closeTo}
            className="icon-btn"
            aria-label={dirty ? 'Close and keep draft' : 'Close'}
            title={dirty ? 'Close (draft is kept)' : 'Close'}
          >
            <Icon name="close" size={22} />
          </Link>
        )}
        <input
          className="title-input"
          value={form.title}
          onChange={(e) => update('title', e.target.value)}
          placeholder="Add title"
          aria-label="Title"
        />
        <div className="editor-bar-actions">
          <span className={`draft-status ${draftStatus}`} aria-live="polite">
            {draftStatus === 'saving' && 'Saving draft…'}
            {draftStatus === 'saved' && (
              <>
                <Icon name="check" size={16} /> Draft saved
              </>
            )}
          </span>
          <button
            type="button"
            className="btn btn-filled"
            onClick={save}
            disabled={!canSave}
            title="Save (⌘ Enter)"
          >
            Save
          </button>
        </div>
      </div>

      {showRestored && (
        <div className="banner">
          <Icon name="refresh" className="banner-icon" />
          <div className="banner-text">
            <strong>Picked up where you left off</strong>
            <span>Your unsaved draft was restored.</span>
          </div>
          <div className="banner-actions">
            <button type="button" className="btn btn-text" onClick={discardDraft}>
              Discard draft
            </button>
          </div>
        </div>
      )}

      <div className="form-rows">
        <div className="form-row">
          <Icon name="calendar" className="form-row-icon" />
          <div className="form-row-body form-row-inline">
            <label className="form-row-value" htmlFor="entry-date">
              {formatLong(form.date)}
            </label>
            <input
              id="entry-date"
              type="date"
              className="field field-sm"
              value={form.date}
              max={todayISO()}
              onChange={(e) => e.target.value && update('date', e.target.value)}
              aria-label="Entry date"
            />
          </div>
        </div>

        <div className="form-row">
          <Icon name="mood" className="form-row-icon" />
          <div className="form-row-body">
            <span className="form-row-label">How are you feeling?</span>
            <MoodPicker value={form.mood} onChange={(m) => update('mood', m)} />
          </div>
        </div>

        <div className="form-row">
          <Icon name="bolt" className="form-row-icon" />
          <div className="form-row-body form-row-inline">
            <span className="form-row-label">Energy</span>
            <EnergyScale value={form.energy} onChange={(v) => update('energy', v)} />
          </div>
        </div>

        <div className="form-row form-row-writing">
          <Icon name="notes" className="form-row-icon" />
          <div className="form-row-body">
            <div className="writing">
              <textarea
                ref={bodyRef}
                className="body-input"
                value={form.body}
                onChange={(e) => update('body', e.target.value)}
                placeholder={PROMPTS[promptIndex]}
                aria-label="Entry"
                rows={8}
              />
              <div className="writing-footer">
                <button
                  type="button"
                  className="btn btn-text btn-sm"
                  onClick={() => setPromptIndex((i) => (i + 1) % PROMPTS.length)}
                >
                  <Icon name="refresh" size={16} />
                  Another prompt
                </button>
                <span className="caption">
                  {words} {words === 1 ? 'word' : 'words'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="form-row">
          <Icon name="heart" className="form-row-icon" />
          <div className="form-row-body">
            <label className="form-row-label" htmlFor="gratitude">
              One thing you're grateful for
            </label>
            <input
              id="gratitude"
              className="field"
              value={form.gratitude}
              onChange={(e) => update('gratitude', e.target.value)}
              placeholder="A small thing counts"
            />
          </div>
        </div>

        <div className="form-row">
          <Icon name="tag" className="form-row-icon" />
          <div className="form-row-body">
            <span className="form-row-label">Tags</span>
            <TagInput value={form.tags} onChange={(t) => update('tags', t)} suggestions={allTags} />
          </div>
        </div>
      </div>

      <p className="editor-hint caption">
        <kbd>⌘</kbd> <kbd>Enter</kbd> saves · drafts save automatically
      </p>
    </form>
  )
}
