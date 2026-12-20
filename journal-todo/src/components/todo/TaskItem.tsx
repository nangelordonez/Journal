import type { CSSProperties } from 'react'
import { formatTimestamp } from '../../lib/date.ts'
import { dueBucket, formatDue } from '../../todo/due.ts'
import { priorityById, type Task } from '../../todo/types.ts'
import Icon from '../Icon.tsx'

interface Props {
  task: Task
  now: Date
  onToggle: () => void
  onEdit: () => void
  onDelete: () => void
}

export default function TaskItem({ task, now, onToggle, onEdit, onDelete }: Props) {
  const bucket = dueBucket(task, now)
  const overdue = !task.done && bucket === 'overdue'
  const priority = priorityById[task.priority]
  const classes = ['task', task.done && 'done', overdue && 'overdue', task.priority !== 'none' && 'has-priority']
    .filter(Boolean)
    .join(' ')

  return (
    <li className={classes} style={{ '--priority': priority.color } as CSSProperties}>
      <label className="check" title={task.done ? 'Mark as not done' : 'Mark as done'}>
        <input
          type="checkbox"
          checked={task.done}
          onChange={onToggle}
          aria-label={`${task.done ? 'Mark as not done' : 'Mark as done'}: ${task.title}`}
        />
        <span className="check-box" aria-hidden="true">
          <Icon name="check" size={14} />
        </span>
      </label>

      <button type="button" className="task-body" onClick={onEdit} aria-label={`Edit: ${task.title}`}>
        <span className="task-title">{task.title}</span>
        {task.notes && <span className="task-notes">{task.notes}</span>}
        {(task.dueDate || task.priority !== 'none' || task.done) && (
          <span className="task-meta">
            {task.dueDate && !task.done && (
              <span className={`due-chip due-${bucket}`}>
                <Icon name="clock" size={14} />
                {overdue && 'Overdue · '}
                {formatDue(task, now)}
              </span>
            )}
            {task.priority !== 'none' && !task.done && (
              <span className="priority-chip-static">
                <Icon name="flag" size={14} />
                {priority.label}
              </span>
            )}
            {task.done && task.completedAt && (
              <span className="completed-note">
                <Icon name="check" size={14} />
                Completed {formatTimestamp(task.completedAt)}
              </span>
            )}
          </span>
        )}
      </button>

      <button
        type="button"
        className="icon-btn task-delete"
        onClick={onDelete}
        aria-label={`Delete: ${task.title}`}
        title="Delete"
      >
        <Icon name="trash" size={18} />
      </button>
    </li>
  )
}
