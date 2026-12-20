import { useMemo, useState, type CSSProperties } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Icon from '../../components/Icon.tsx'
import MoodBadge from '../../components/journal/MoodBadge.tsx'
import PageHeader from '../../components/PageHeader.tsx'
import { useJournal } from '../../journal/context.ts'
import { clearDraft, countWords, draftKeyFor, excerpt, loadDraft } from '../../journal/entry.ts'
import { MOODS, moodById, parseMood } from '../../journal/moods.ts'
import type { JournalEntry, MoodId } from '../../journal/types.ts'
import {
  computeStreak,
  formatDayShort,
  formatLong,
  formatMonth,
  formatWeekday,
  lastNDays,
  parseISODate,
  todayISO,
} from '../../lib/date.ts'

export default function JournalListPage() {
  const { entries, allTags } = useJournal()
  const [params, setParams] = useSearchParams()
  const [draft, setDraft] = useState(() => loadDraft(draftKeyFor()))

  const query = params.get('q') ?? ''
  const moodFilter = parseMood(params.get('mood'))
  const tagFilter = params.get('tag')
  const dateFilter = params.get('date')
  const filtering = Boolean(query || moodFilter || tagFilter || dateFilter)
  const today = todayISO()

  function setParam(key: string, value: string | null) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return entries.filter(
      (e) =>
        (!moodFilter || e.mood === moodFilter) &&
        (!tagFilter || e.tags.includes(tagFilter)) &&
        (!dateFilter || e.date === dateFilter) &&
        (!q || [e.title, e.body, e.gratitude, ...e.tags].some((s) => s.toLowerCase().includes(q))),
    )
  }, [entries, query, moodFilter, tagFilter, dateFilter])

  const months = useMemo(() => groupByMonthAndDay(filtered), [filtered])
  const wroteToday = entries.some((e) => e.date === today)

  function discardDraft() {
    clearDraft(draftKeyFor())
    setDraft(null)
  }

  return (
    <section className="page">
      <PageHeader
        title="Journal"
        subtitle={formatLong(today)}
        actions={
          <Link to="/journal/new" className="btn btn-filled">
            <Icon name="edit" size={18} />
            New entry
          </Link>
        }
      />

      {draft && (
        <div className="banner">
          <Icon name="edit" className="banner-icon" />
          <div className="banner-text">
            <strong>Unsaved draft</strong>
            <span>{draft.title || excerpt(draft.body, 60) || formatDayShort(draft.date)}</span>
          </div>
          <div className="banner-actions">
            <button type="button" className="btn btn-text" onClick={discardDraft}>
              Discard
            </button>
            <Link to="/journal/new" className="btn btn-tonal">
              Continue
            </Link>
          </div>
        </div>
      )}

      {!wroteToday && !filtering && <CheckIn />}

      {entries.length > 0 && !filtering && <Insights entries={entries} />}

      {entries.length > 0 && (
        <div className="toolbar">
          <label className="search-field">
            <Icon name="search" size={20} />
            <input
              type="search"
              placeholder="Search entries"
              value={query}
              onChange={(e) => setParam('q', e.target.value || null)}
              aria-label="Search entries"
            />
          </label>
          <div className="chip-set" role="group" aria-label="Filter by mood">
            {dateFilter && (
              <button type="button" className="chip selected" onClick={() => setParam('date', null)}>
                <Icon name="calendar" size={16} />
                {formatDayShort(dateFilter)}
                <Icon name="close" size={16} />
              </button>
            )}
            {MOODS.map((m) => {
              const on = moodFilter === m.id
              return (
                <button
                  key={m.id}
                  type="button"
                  className={on ? 'chip selected' : 'chip'}
                  aria-pressed={on}
                  onClick={() => setParam('mood', on ? null : m.id)}
                >
                  <span className="chip-emoji" aria-hidden="true">
                    {m.emoji}
                  </span>
                  {m.label}
                </button>
              )
            })}
          </div>
          {allTags.length > 0 && (
            <div className="chip-set" role="group" aria-label="Filter by tag">
              {allTags.slice(0, 12).map((t) => {
                const on = tagFilter === t
                return (
                  <button
                    key={t}
                    type="button"
                    className={on ? 'chip chip-sm selected' : 'chip chip-sm'}
                    aria-pressed={on}
                    onClick={() => setParam('tag', on ? null : t)}
                  >
                    #{t}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}

      {entries.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <Icon name="book" size={32} />
          </div>
          <p className="empty-title">Your journal is empty</p>
          <p className="empty-text">Write a few lines, or just log how you feel.</p>
          <Link to="/journal/new" className="btn btn-filled">
            Write your first entry
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <Icon name="search" size={32} />
          </div>
          <p className="empty-title">{dateFilter && !query && !moodFilter && !tagFilter ? 'Nothing written this day' : 'No matching entries'}</p>
          <div className="empty-actions">
            <button type="button" className="btn btn-outlined" onClick={() => setParams({}, { replace: true })}>
              Clear filters
            </button>
            {dateFilter && dateFilter <= today && (
              <Link to="/journal/new" className="btn btn-filled">
                Write an entry
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="agenda">
          {filtering && (
            <p className="results-count">
              {filtered.length} of {entries.length} entries
            </p>
          )}
          {months.map(([month, days]) => (
            <section key={month} className="agenda-month">
              <h2 className="agenda-month-title">{month}</h2>
              {days.map(([day, list]) => (
                <div key={day} className="agenda-day">
                  <div className={day === today ? 'agenda-date today' : 'agenda-date'}>
                    <span className="agenda-weekday">{formatWeekday(day)}</span>
                    <span className="agenda-daynum">{parseISODate(day).getDate()}</span>
                  </div>
                  <div className="agenda-items">
                    {list.map((e) => (
                      <EntryRow key={e.id} entry={e} />
                    ))}
                  </div>
                </div>
              ))}
            </section>
          ))}
        </div>
      )}
    </section>
  )
}

function CheckIn() {
  return (
    <div className="card card-filled checkin">
      <div className="card-head">
        <Icon name="mood" className="card-head-icon" />
        <p className="card-title">How are you feeling today?</p>
      </div>
      <div className="mood-grid">
        {MOODS.map((m) => (
          <Link
            key={m.id}
            to={`/journal/new?mood=${m.id}`}
            className="mood-option"
            style={{ '--mood': m.color } as CSSProperties}
          >
            <span className="mood-emoji" aria-hidden="true">
              {m.emoji}
            </span>
            <span className="mood-label">{m.label}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}

function Insights({ entries }: { entries: JournalEntry[] }) {
  const days = lastNDays(14)
  // Entries are newest first, so the first mood seen for a day is that day's latest.
  const moodByDay = new Map<string, MoodId>()
  for (const e of entries) if (e.mood && !moodByDay.has(e.date)) moodByDay.set(e.date, e.mood)

  const streak = computeStreak(new Set(entries.map((e) => e.date)))
  const words = entries.reduce((sum, e) => sum + countWords(e.body), 0)

  return (
    <div className="insights">
      <div className="stat-card">
        <span className="stat-value">{entries.length}</span>
        <span className="stat-label">{entries.length === 1 ? 'Entry' : 'Entries'}</span>
      </div>
      <div className="stat-card">
        <span className="stat-value">{streak}</span>
        <span className="stat-label">Day streak</span>
      </div>
      <div className="stat-card">
        <span className="stat-value">{words.toLocaleString()}</span>
        <span className="stat-label">Words</span>
      </div>
      <div className="stat-card trend-card">
        <span className="stat-label">Mood · last 14 days</span>
        <div className="trend-days">
          {days.map((day) => {
            const mood = moodByDay.get(day)
            const m = mood ? moodById[mood] : null
            return (
              <div key={day} className="trend-day" title={`${formatDayShort(day)}${m ? ` · ${m.label}` : ''}`}>
                <span
                  className={m ? 'trend-dot' : 'trend-dot empty'}
                  style={m ? ({ '--mood': m.color } as CSSProperties) : undefined}
                />
                <span className="trend-weekday">{formatWeekday(day).charAt(0)}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function EntryRow({ entry }: { entry: JournalEntry }) {
  const color = entry.mood ? moodById[entry.mood].color : 'var(--outline)'
  return (
    <Link to={`/journal/${entry.id}`} className="entry-row" style={{ '--mood': color } as CSSProperties}>
      <span className="entry-row-bar" aria-hidden="true" />
      <div className="entry-row-main">
        <div className="entry-row-head">
          <h3 className="entry-row-title">{entry.title || 'Untitled entry'}</h3>
          {entry.mood && <MoodBadge mood={entry.mood} />}
        </div>
        {entry.body && <p className="entry-row-excerpt">{excerpt(entry.body)}</p>}
        {entry.tags.length > 0 && (
          <div className="tag-row">
            {entry.tags.map((t) => (
              <span key={t} className="tag">
                #{t}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  )
}

function groupByMonthAndDay(list: JournalEntry[]): [string, [string, JournalEntry[]][]][] {
  const months = new Map<string, Map<string, JournalEntry[]>>()
  for (const e of list) {
    const monthKey = formatMonth(e.date)
    let days = months.get(monthKey)
    if (!days) months.set(monthKey, (days = new Map()))
    const day = days.get(e.date)
    if (day) day.push(e)
    else days.set(e.date, [e])
  }
  return [...months.entries()].map(([m, days]) => [m, [...days.entries()]])
}
