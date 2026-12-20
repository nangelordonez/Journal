import { useState, type CSSProperties } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Icon from '../../components/Icon.tsx'
import MoodBadge from '../../components/journal/MoodBadge.tsx'
import { useJournal } from '../../journal/context.ts'
import { countWords } from '../../journal/entry.ts'
import { ENERGY_LABELS, moodById } from '../../journal/moods.ts'
import { formatLong, formatTimestamp } from '../../lib/date.ts'
import NotFound from '../NotFound.tsx'

export default function EntryDetailPage() {
  const { id } = useParams()
  const { getEntry, deleteEntry } = useJournal()
  const navigate = useNavigate()
  const [confirming, setConfirming] = useState(false)

  const entry = id ? getEntry(id) : undefined
  if (!entry) return <NotFound what="entry" />

  const edited = entry.updatedAt !== entry.createdAt
  const words = countWords(entry.body)
  const color = entry.mood ? moodById[entry.mood].color : 'var(--outline)'

  function remove() {
    deleteEntry(entry!.id)
    navigate('/journal', { replace: true })
  }

  return (
    <article className="page entry-detail" style={{ '--mood': color } as CSSProperties}>
      <div className="detail-bar">
        <Link to="/journal" className="icon-btn" aria-label="Back to all entries" title="All entries">
          <Icon name="arrowLeft" size={22} />
        </Link>
        <span className="topbar-spacer" />
        {confirming ? (
          <div className="confirm">
            <span>Delete this entry?</span>
            <button type="button" className="btn btn-text" onClick={() => setConfirming(false)}>
              Keep
            </button>
            <button type="button" className="btn btn-danger" onClick={remove}>
              Delete
            </button>
          </div>
        ) : (
          <>
            <Link to={`/journal/${entry.id}/edit`} className="icon-btn" aria-label="Edit entry" title="Edit">
              <Icon name="edit" />
            </Link>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setConfirming(true)}
              aria-label="Delete entry"
              title="Delete"
            >
              <Icon name="trash" />
            </button>
          </>
        )}
      </div>

      <div className="detail-head">
        <span className="detail-swatch" aria-hidden="true" />
        <div>
          <h1 className="detail-title">{entry.title || 'Untitled entry'}</h1>
          <p className="detail-date">{formatLong(entry.date)}</p>
        </div>
      </div>

      <div className="detail-rows">
        {(entry.mood || entry.energy) && (
          <div className="detail-row">
            <Icon name="mood" className="form-row-icon" />
            <div className="detail-meta">
              {entry.mood && <MoodBadge mood={entry.mood} />}
              {entry.energy && (
                <span className="meta-chip">
                  <span className="energy-mini" aria-hidden="true">
                    {ENERGY_LABELS.map((_, i) => (
                      <i key={i} className={i < entry.energy! ? 'on' : ''} />
                    ))}
                  </span>
                  {ENERGY_LABELS[entry.energy - 1]} energy
                </span>
              )}
            </div>
          </div>
        )}

        <div className="detail-row">
          <Icon name="notes" className="form-row-icon" />
          {entry.body ? (
            <div className="entry-body">{entry.body}</div>
          ) : (
            <p className="entry-body-empty">No writing for this day, just a check-in.</p>
          )}
        </div>

        {entry.gratitude && (
          <div className="detail-row">
            <Icon name="heart" className="form-row-icon" />
            <div>
              <span className="form-row-label">Grateful for</span>
              <p className="gratitude-text">{entry.gratitude}</p>
            </div>
          </div>
        )}

        {entry.tags.length > 0 && (
          <div className="detail-row">
            <Icon name="tag" className="form-row-icon" />
            <div className="tag-row">
              {entry.tags.map((t) => (
                <Link key={t} to={`/journal?tag=${encodeURIComponent(t)}`} className="chip chip-sm">
                  #{t}
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="detail-row detail-foot">
          <Icon name="clock" className="form-row-icon" />
          <p className="caption">
            {words > 0 && `${words} ${words === 1 ? 'word' : 'words'} · `}
            Written {formatTimestamp(entry.createdAt)}
            {edited && ` · Edited ${formatTimestamp(entry.updatedAt)}`}
          </p>
        </div>
      </div>
    </article>
  )
}
