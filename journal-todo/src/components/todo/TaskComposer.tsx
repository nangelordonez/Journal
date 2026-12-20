import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { useTodos } from '../../todo/context.ts'
import { emptyTaskInput, type TaskInput } from '../../todo/types.ts'
import Icon from '../Icon.tsx'
import DueFields from './DueFields.tsx'
import PriorityPicker from './PriorityPicker.tsx'

/** Quick-add bar. Due date, time and priority options unfold when it's in use. */
export default function TaskComposer({ defaultDate }: { defaultDate?: string | null }) {
  const { addTask } = useTodos()
  const location = useLocation()
  const [input, setInput] = useState<TaskInput>(emptyTaskInput)
  const [focused, setFocused] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const titleRef = useRef<HTMLInputElement>(null)

  const hasOptions = input.dueDate !== null || input.priority !== 'none'
  const expanded = focused || input.title !== '' || hasOptions

  // "Create → Task" navigates here with a fresh token in location state.
  const focusToken = (location.state as { focusComposer?: number } | null)?.focusComposer
  useEffect(() => {
    if (focusToken) titleRef.current?.focus()
  }, [focusToken])

  function submit(e?: FormEvent) {
    e?.preventDefault()
    if (!input.title.trim()) return
    addTask(input)
    setInput(emptyTaskInput())
    titleRef.current?.focus()
  }

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      setInput(emptyTaskInput())
      titleRef.current?.blur()
      setFocused(false)
    }
  }

  // Keep focus where it is when clicking option buttons (Safari doesn't focus buttons on click,
  // so the blur would otherwise collapse the panel before the click lands).
  function keepFocus(e: MouseEvent) {
    if ((e.target as HTMLElement).closest('button')) e.preventDefault()
  }

  return (
    <form
      ref={formRef}
      className={expanded ? 'composer expanded' : 'composer'}
      onSubmit={submit}
      onKeyDown={onKeyDown}
      onFocus={() => {
        setFocused(true)
        // Pre-fill the due date when the list is filtered to a day from the calendar.
        if (defaultDate && !input.title && input.dueDate === null) setInput((i) => ({ ...i, dueDate: defaultDate }))
      }}
      onBlur={(e) => {
        if (!formRef.current?.contains(e.relatedTarget as Node | null)) setFocused(false)
      }}
    >
      <div className="composer-main">
        <span className="composer-plus" aria-hidden="true">
          <Icon name="plus" size={20} />
        </span>
        <input
          ref={titleRef}
          className="composer-input"
          value={input.title}
          onChange={(e) => setInput((i) => ({ ...i, title: e.target.value }))}
          placeholder="Add a task"
          aria-label="New task"
        />
        {expanded && (
          <button type="submit" className="btn btn-filled" disabled={!input.title.trim()}>
            Add
          </button>
        )}
      </div>
      {expanded && (
        <div className="composer-options" onMouseDown={keepFocus}>
          <div className="option-group">
            <span className="option-label">
              <Icon name="clock" size={18} />
              Due
            </span>
            <DueFields
              date={input.dueDate}
              time={input.dueTime}
              onChange={(dueDate, dueTime) => setInput((i) => ({ ...i, dueDate, dueTime }))}
            />
          </div>
          <div className="option-group">
            <span className="option-label">
              <Icon name="flag" size={18} />
              Priority
            </span>
            <PriorityPicker value={input.priority} onChange={(priority) => setInput((i) => ({ ...i, priority }))} />
          </div>
        </div>
      )}
    </form>
  )
}
