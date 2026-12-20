import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { useSearchParams } from 'react-router-dom'
import Icon from '../../components/Icon.tsx'
import PageHeader from '../../components/PageHeader.tsx'
import TaskComposer from '../../components/todo/TaskComposer.tsx'
import TaskEditor from '../../components/todo/TaskEditor.tsx'
import TaskItem from '../../components/todo/TaskItem.tsx'
import { formatDayShort, formatLong, todayISO, toISODate } from '../../lib/date.ts'
import { useNow } from '../../lib/useNow.ts'
import { useTodos } from '../../todo/context.ts'
import {
  BUCKET_LABELS,
  BUCKET_ORDER,
  compareActive,
  compareCompleted,
  dueBucket,
  type DueBucket,
} from '../../todo/due.ts'
import { PRIORITIES, parsePriority, type Task } from '../../todo/types.ts'

type Status = 'all' | 'active' | 'completed'
type DueFilter = 'overdue' | 'today' | 'upcoming' | 'none'

const STATUSES: { id: Status; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
]

const DUE_FILTERS: { id: DueFilter; label: string }[] = [
  { id: 'overdue', label: 'Overdue' },
  { id: 'today', label: 'Today' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'none', label: 'No date' },
]

const parseStatus = (v: string | null): Status => (v === 'active' || v === 'completed' ? v : 'all')
const parseDue = (v: string | null): DueFilter | null =>
  DUE_FILTERS.some((f) => f.id === v) ? (v as DueFilter) : null

function matchesDue(task: Task, filter: DueFilter, now: Date): boolean {
  const bucket = dueBucket(task, now)
  switch (filter) {
    case 'overdue':
      return !task.done && bucket === 'overdue'
    case 'today':
      return task.dueDate === toISODate(now)
    case 'upcoming':
      return bucket === 'tomorrow' || bucket === 'week' || bucket === 'later'
    case 'none':
      return bucket === 'none'
  }
}

interface Toast {
  message: string
  tasks: Task[]
}

export default function TodoPage() {
  const { tasks, toggleTask, updateTask, deleteTasks, restoreTasks } = useTodos()
  const now = useNow()
  const [params, setParams] = useSearchParams()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showCompleted, setShowCompleted] = useState(true)
  const [toast, setToast] = useState<Toast | null>(null)

  const status = parseStatus(params.get('status'))
  const dueFilter = parseDue(params.get('due'))
  const priorityFilter = parsePriority(params.get('priority'))
  const dateFilter = params.get('date')
  const query = params.get('q') ?? ''
  const narrowing = Boolean(dueFilter || priorityFilter || query || dateFilter)

  function setParam(key: string, value: string | null) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 6000)
    return () => clearTimeout(timer)
  }, [toast])

  // Everything except the status filter, which decides which sections show.
  const matching = useMemo(() => {
    const q = query.trim().toLowerCase()
    return tasks.filter(
      (t) =>
        (!dueFilter || matchesDue(t, dueFilter, now)) &&
        (!priorityFilter || t.priority === priorityFilter) &&
        (!dateFilter || t.dueDate === dateFilter) &&
        (!q || t.title.toLowerCase().includes(q) || t.notes.toLowerCase().includes(q)),
    )
  }, [tasks, dueFilter, priorityFilter, dateFilter, query, now])

  const active = useMemo(() => matching.filter((t) => !t.done).sort(compareActive), [matching])
  const completed = useMemo(() => matching.filter((t) => t.done).sort(compareCompleted), [matching])

  const groups = useMemo(() => {
    const byBucket = new Map<DueBucket, Task[]>()
    for (const t of active) {
      const b = dueBucket(t, now)
      byBucket.set(b, [...(byBucket.get(b) ?? []), t])
    }
    return BUCKET_ORDER.filter((b) => byBucket.has(b)).map((b) => [b, byBucket.get(b)!] as const)
  }, [active, now])

  // Summary numbers are over all tasks, not the filtered view.
  const today = todayISO()
  const totalActive = tasks.filter((t) => !t.done).length
  const totalCompleted = tasks.length - totalActive
  const overdueCount = tasks.filter((t) => !t.done && dueBucket(t, now) === 'overdue').length
  // Still due later today (a task whose time has passed counts as overdue, not both).
  const dueTodayOpen = tasks.filter((t) => !t.done && dueBucket(t, now) === 'today').length
  const doneToday = tasks.filter((t) => t.done && t.completedAt && toISODate(new Date(t.completedAt)) === today).length
  const todayTotal = doneToday + dueTodayOpen + overdueCount
  const progress = todayTotal ? doneToday / todayTotal : 0

  function remove(ids: string[], message: string) {
    const removed = deleteTasks(ids)
    if (removed.length) setToast({ message, tasks: removed })
    setEditingId(null)
  }

  function undo() {
    if (toast) restoreTasks(toast.tasks)
    setToast(null)
  }

  const renderTask = (t: Task) =>
    editingId === t.id ? (
      <TaskEditor
        key={t.id}
        task={t}
        onSave={(input) => {
          updateTask(t.id, input)
          setEditingId(null)
        }}
        onCancel={() => setEditingId(null)}
        onDelete={() => remove([t.id], 'Task deleted')}
      />
    ) : (
      <TaskItem
        key={t.id}
        task={t}
        now={now}
        onToggle={() => toggleTask(t.id)}
        onEdit={() => setEditingId(t.id)}
        onDelete={() => remove([t.id], 'Task deleted')}
      />
    )

  const showActive = status !== 'completed'
  const showDone = status !== 'active'
  const nothingShown = (!showActive || active.length === 0) && (!showDone || completed.length === 0)

  return (
    <section className="page todo-page">
      <PageHeader title="Todo" subtitle={formatLong(today)} />

      <TaskComposer defaultDate={dateFilter} />

      {tasks.length > 0 && !narrowing && (
        <div className="summary">
          <div className="stat-card">
            <span className="stat-value">{totalActive}</span>
            <span className="stat-label">Active</span>
          </div>
          <div className="stat-card">
            <span className="stat-value">{dueTodayOpen}</span>
            <span className="stat-label">Due today</span>
          </div>
          <div className={overdueCount ? 'stat-card stat-alert' : 'stat-card'}>
            <span className="stat-value">{overdueCount}</span>
            <span className="stat-label">Overdue</span>
          </div>
          <div className="stat-card progress-card">
            <div className="progress-head">
              <span className="stat-label">Today's progress</span>
              <span className="progress-value">{todayTotal ? `${doneToday} / ${todayTotal}` : 'All clear'}</span>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={todayTotal}
              aria-valuenow={doneToday}
              aria-label="Tasks done today"
            >
              <div className="progress-fill" style={{ width: `${progress * 100}%` }} />
            </div>
          </div>
        </div>
      )}

      {tasks.length > 0 && (
        <div className="toolbar">
          <div className="toolbar-row">
            <div className="segmented" role="tablist" aria-label="Status">
              {STATUSES.map((s) => {
                const count = s.id === 'all' ? tasks.length : s.id === 'active' ? totalActive : totalCompleted
                const on = status === s.id
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    className={on ? 'segment selected' : 'segment'}
                    onClick={() => setParam('status', s.id === 'all' ? null : s.id)}
                  >
                    {on && <Icon name="check" size={16} />}
                    {s.label}
                    <span className="segment-count">{count}</span>
                  </button>
                )
              })}
            </div>
            <label className="search-field">
              <Icon name="search" size={20} />
              <input
                type="search"
                placeholder="Search tasks"
                value={query}
                onChange={(e) => setParam('q', e.target.value || null)}
                aria-label="Search tasks"
              />
            </label>
          </div>
          <div className="chip-set">
            {dateFilter && (
              <button type="button" className="chip selected" onClick={() => setParam('date', null)}>
                <Icon name="calendar" size={16} />
                Due {formatDayShort(dateFilter)}
                <Icon name="close" size={16} />
              </button>
            )}
            {DUE_FILTERS.map((f) => {
              const on = dueFilter === f.id
              const alert = f.id === 'overdue' && overdueCount > 0
              return (
                <button
                  key={f.id}
                  type="button"
                  className={['chip', on && 'selected', alert && 'chip-alert'].filter(Boolean).join(' ')}
                  aria-pressed={on}
                  onClick={() => setParam('due', on ? null : f.id)}
                >
                  {on && <Icon name="check" size={16} />}
                  {f.label}
                  {alert && <span className="chip-count">{overdueCount}</span>}
                </button>
              )
            })}
            <span className="chip-divider" aria-hidden="true" />
            {PRIORITIES.filter((p) => p.id !== 'none').map((p) => {
              const on = priorityFilter === p.id
              return (
                <button
                  key={p.id}
                  type="button"
                  className={on ? 'chip priority-chip selected' : 'chip priority-chip'}
                  style={{ '--priority': p.color } as CSSProperties}
                  aria-pressed={on}
                  onClick={() => setParam('priority', on ? null : p.id)}
                >
                  <Icon name="flag" size={16} />
                  {p.label}
                </button>
              )
            })}
            {narrowing && (
              <button
                type="button"
                className="btn btn-text"
                onClick={() => setParams(status === 'all' ? {} : { status }, { replace: true })}
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      )}

      {tasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <Icon name="task" size={32} />
          </div>
          <p className="empty-title">Nothing on your list</p>
          <p className="empty-text">Add a task above. Give it a due date or priority if you like.</p>
        </div>
      ) : nothingShown ? (
        <div className="empty-state">
          <div className="empty-icon">
            <Icon name={narrowing ? 'search' : 'task'} size={32} />
          </div>
          {narrowing ? (
            <>
              <p className="empty-title">{dateFilter ? `Nothing due ${formatDayShort(dateFilter)}` : 'No matching tasks'}</p>
              <p className="empty-text">Try a different filter or search.</p>
            </>
          ) : status === 'completed' ? (
            <>
              <p className="empty-title">Nothing completed yet</p>
              <p className="empty-text">Tasks you check off will collect here.</p>
            </>
          ) : (
            <>
              <p className="empty-title">All done 🎉</p>
              <p className="empty-text">Every task is checked off.</p>
            </>
          )}
        </div>
      ) : (
        <div className="task-groups">
          {showActive &&
            groups.map(([bucket, list]) => (
              <section key={bucket} className={`task-group group-${bucket}`}>
                <h2 className="group-heading">
                  {BUCKET_LABELS[bucket]}
                  <span className="group-count">{list.length}</span>
                </h2>
                <ul className="task-list">{list.map(renderTask)}</ul>
              </section>
            ))}

          {showActive && active.length === 0 && status === 'all' && completed.length > 0 && (
            <p className="all-done">All caught up. Nice work.</p>
          )}

          {showDone && completed.length > 0 && (
            <section className="task-group group-completed">
              <div className="group-heading-row">
                {status === 'all' ? (
                  <button
                    type="button"
                    className="group-heading group-toggle"
                    aria-expanded={showCompleted}
                    onClick={() => setShowCompleted((v) => !v)}
                  >
                    <Icon name="chevronRight" size={18} className={showCompleted ? 'caret open' : 'caret'} />
                    Completed
                    <span className="group-count">{completed.length}</span>
                  </button>
                ) : (
                  <h2 className="group-heading">
                    Completed
                    <span className="group-count">{completed.length}</span>
                  </h2>
                )}
                <button
                  type="button"
                  className="btn btn-text"
                  onClick={() =>
                    remove(
                      completed.map((t) => t.id),
                      `Cleared ${completed.length} completed ${completed.length === 1 ? 'task' : 'tasks'}`,
                    )
                  }
                >
                  Clear completed
                </button>
              </div>
              {(showCompleted || status === 'completed') && (
                <ul className="task-list">{completed.map(renderTask)}</ul>
              )}
            </section>
          )}
        </div>
      )}

      {toast && (
        <div className="snackbar" role="status">
          <span>{toast.message}</span>
          <button type="button" className="snackbar-action" onClick={undo}>
            Undo
          </button>
        </div>
      )}
    </section>
  )
}
