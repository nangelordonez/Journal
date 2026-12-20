import { useMemo, useState, type CSSProperties } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useJournal } from '../../journal/context.ts'
import { moodById } from '../../journal/moods.ts'
import { addDays, parseISODate, toISODate, todayISO } from '../../lib/date.ts'
import { useTodos } from '../../todo/context.ts'
import Icon from '../Icon.tsx'

const WEEKDAYS = Array.from({ length: 7 }, (_, i) =>
  new Date(2024, 0, 7 + i).toLocaleDateString(undefined, { weekday: 'narrow' }),
)

/**
 * Month grid. Days with journal entries (or, in Todo, open tasks due) get a dot;
 * clicking a day filters the current section to that date.
 */
export default function MiniCalendar({ onPick }: { onPick?: () => void }) {
  const { entries } = useJournal()
  const { tasks } = useTodos()
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const section = pathname.startsWith('/todo') ? 'todo' : 'journal'
  const selected = pathname === `/${section}` ? params.get('date') : null
  const today = todayISO()

  const [month, setMonth] = useState(() => {
    const d = parseISODate(selected ?? today)
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })

  const marks = useMemo(() => {
    const map = new Map<string, string>()
    if (section === 'journal') {
      for (const e of entries) if (!map.has(e.date)) map.set(e.date, e.mood ? moodById[e.mood].color : 'var(--primary)')
    } else {
      for (const t of tasks) if (!t.done && t.dueDate) map.set(t.dueDate, 'var(--primary)')
    }
    return map
  }, [section, entries, tasks])

  const start = addDays(toISODate(month), -month.getDay())
  const days = Array.from({ length: 42 }, (_, i) => addDays(start, i))
  const monthIndex = month.getMonth()
  const title = month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })

  function pick(day: string) {
    const next = new URLSearchParams(pathname === `/${section}` ? params : undefined)
    if (day === selected) next.delete('date')
    else next.set('date', day)
    const qs = next.toString()
    navigate(`/${section}${qs ? `?${qs}` : ''}`)
    onPick?.()
  }

  const shift = (n: number) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1))

  return (
    <div className="mini-cal">
      <div className="mini-cal-head">
        <span className="mini-cal-title">{title}</span>
        <button type="button" className="icon-btn icon-btn-sm" onClick={() => shift(-1)} aria-label="Previous month">
          <Icon name="chevronLeft" size={18} />
        </button>
        <button type="button" className="icon-btn icon-btn-sm" onClick={() => shift(1)} aria-label="Next month">
          <Icon name="chevronRight" size={18} />
        </button>
      </div>
      <div className="mini-cal-grid" role="grid" aria-label={title}>
        {WEEKDAYS.map((w, i) => (
          <span key={i} className="mini-cal-weekday" aria-hidden="true">
            {w}
          </span>
        ))}
        {days.map((day) => {
          const d = parseISODate(day)
          const mark = marks.get(day)
          const classes = [
            'mini-cal-day',
            d.getMonth() !== monthIndex && 'outside',
            day === today && 'today',
            day === selected && 'selected',
          ]
            .filter(Boolean)
            .join(' ')
          return (
            <button
              key={day}
              type="button"
              className={classes}
              onClick={() => pick(day)}
              aria-pressed={day === selected}
              aria-label={d.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
            >
              {d.getDate()}
              {mark && <span className="mini-cal-dot" style={{ '--dot': mark } as CSSProperties} />}
            </button>
          )
        })}
      </div>
    </div>
  )
}
