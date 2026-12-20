import { addDays, todayISO } from '../../lib/date.ts'
import Icon from '../Icon.tsx'

interface Props {
  date: string | null
  time: string | null
  onChange: (date: string | null, time: string | null) => void
}

/** Optional due date with quick picks, plus an optional time once a date is set. */
export default function DueFields({ date, time, onChange }: Props) {
  const today = todayISO()
  const tomorrow = addDays(today, 1)

  const quick = (value: string, label: string) => (
    <button
      type="button"
      className={date === value ? 'chip selected' : 'chip'}
      aria-pressed={date === value}
      onClick={() => onChange(date === value ? null : value, date === value ? null : time)}
    >
      {label}
    </button>
  )

  return (
    <div className="chip-set">
      {quick(today, 'Today')}
      {quick(tomorrow, 'Tomorrow')}
      <input
        type="date"
        className="field field-sm"
        value={date ?? ''}
        onChange={(e) => onChange(e.target.value || null, e.target.value ? time : null)}
        aria-label="Due date"
      />
      {date && (
        <>
          <input
            type="time"
            className="field field-sm"
            value={time ?? ''}
            onChange={(e) => onChange(date, e.target.value || null)}
            aria-label="Due time (optional)"
          />
          <button
            type="button"
            className="icon-btn icon-btn-sm"
            onClick={() => onChange(null, null)}
            aria-label="Clear due date"
            title="Clear due date"
          >
            <Icon name="close" size={18} />
          </button>
        </>
      )}
    </div>
  )
}
