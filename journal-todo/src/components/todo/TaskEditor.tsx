import { useState, type KeyboardEvent } from 'react'
import type { Task, TaskInput } from '../../todo/types.ts'
import Icon from '../Icon.tsx'
import DueFields from './DueFields.tsx'
import PriorityPicker from './PriorityPicker.tsx'

interface Props {
  task: Task
  onSave: (input: TaskInput) => void
  onCancel: () => void
  onDelete: () => void
}

/** Inline editor that replaces a task row while it is being edited. */
export default function TaskEditor({ task, onSave, onCancel, onDelete }: Props) {
  const [draft, setDraft] = useState<TaskInput>({
    title: task.title,
    notes: task.notes,
    dueDate: task.dueDate,
    dueTime: task.dueTime,
    priority: task.priority,
  })
  const canSave = draft.title.trim() !== ''

  function save() {
    if (canSave) onSave(draft)
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault()
      onCancel()
    } else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey || (e.target as HTMLElement).tagName === 'INPUT')) {
      e.preventDefault()
      save()
    }
  }

  return (
    <li className="task-editor" onKeyDown={onKeyDown}>
      <input
        className="editor-title"
        value={draft.title}
        onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
        placeholder="Task name"
        aria-label="Task name"
        autoFocus
      />
      <textarea
        className="editor-notes"
        value={draft.notes}
        onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))}
        placeholder="Notes"
        aria-label="Notes"
        rows={2}
      />
      <div className="option-group">
        <span className="option-label">
          <Icon name="clock" size={18} />
          Due
        </span>
        <DueFields
          date={draft.dueDate}
          time={draft.dueTime}
          onChange={(dueDate, dueTime) => setDraft((d) => ({ ...d, dueDate, dueTime }))}
        />
      </div>
      <div className="option-group">
        <span className="option-label">
          <Icon name="flag" size={18} />
          Priority
        </span>
        <PriorityPicker value={draft.priority} onChange={(priority) => setDraft((d) => ({ ...d, priority }))} />
      </div>
      <div className="task-editor-actions">
        <button type="button" className="btn btn-text btn-danger-text" onClick={onDelete}>
          Delete
        </button>
        <span className="spacer" />
        <button type="button" className="btn btn-text" onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className="btn btn-filled" onClick={save} disabled={!canSave}>
          Save
        </button>
      </div>
    </li>
  )
}
