import { addDays, parseISODate, toISODate } from '../lib/date.ts'
import { priorityById, type Task } from './types.ts'

export type DueBucket = 'overdue' | 'today' | 'tomorrow' | 'week' | 'later' | 'none'

export const BUCKET_ORDER: DueBucket[] = ['overdue', 'today', 'tomorrow', 'week', 'later', 'none']

export const BUCKET_LABELS: Record<DueBucket, string> = {
  overdue: 'Overdue',
  today: 'Today',
  tomorrow: 'Tomorrow',
  week: 'Next 7 days',
  later: 'Later',
  none: 'No due date',
}

const toHHMM = (d: Date) =>
  `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`

/** Where a task falls relative to `now`. A task due today at a time that has passed is overdue. */
export function dueBucket(task: Pick<Task, 'dueDate' | 'dueTime'>, now: Date): DueBucket {
  if (!task.dueDate) return 'none'
  const today = toISODate(now)
  if (task.dueDate < today) return 'overdue'
  if (task.dueDate === today) return task.dueTime && task.dueTime <= toHHMM(now) ? 'overdue' : 'today'
  if (task.dueDate === addDays(today, 1)) return 'tomorrow'
  if (task.dueDate <= addDays(today, 7)) return 'week'
  return 'later'
}

export function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number)
  return new Date(2000, 0, 1, h, m).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

/** "Today, 3:00 PM", "Tomorrow", "Wednesday", "Jan 4", "Jan 4, 2028". */
export function formatDue(task: Pick<Task, 'dueDate' | 'dueTime'>, now: Date): string {
  if (!task.dueDate) return ''
  const today = toISODate(now)
  const d = task.dueDate
  const date = parseISODate(d)
  let day: string
  if (d === today) day = 'Today'
  else if (d === addDays(today, 1)) day = 'Tomorrow'
  else if (d === addDays(today, -1)) day = 'Yesterday'
  else if (d > today && d <= addDays(today, 6)) day = date.toLocaleDateString(undefined, { weekday: 'long' })
  else
    day = date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() === now.getFullYear() ? undefined : 'numeric',
    })
  return task.dueTime ? `${day}, ${formatTime(task.dueTime)}` : day
}

/** Soonest due first (tasks without a time sort after timed ones that day), then priority, then oldest. */
export function compareActive(a: Task, b: Task): number {
  if (!a.dueDate !== !b.dueDate) return a.dueDate ? -1 : 1
  const key = (t: Task) => `${t.dueDate}T${t.dueTime ?? '99'}`
  return (
    key(a).localeCompare(key(b)) ||
    priorityById[b.priority].rank - priorityById[a.priority].rank ||
    a.createdAt.localeCompare(b.createdAt)
  )
}

/** Most recently completed first. */
export const compareCompleted = (a: Task, b: Task) =>
  (b.completedAt ?? '').localeCompare(a.completedAt ?? '')
