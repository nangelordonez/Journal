export type Priority = 'none' | 'low' | 'medium' | 'high'

export interface Task {
  id: string
  title: string
  notes: string
  /** Optional due day, `YYYY-MM-DD` (local). */
  dueDate: string | null
  /** Optional due time, `HH:MM` (24h). Only set together with dueDate. */
  dueTime: string | null
  priority: Priority
  done: boolean
  completedAt: string | null
  createdAt: string
}

/** The fields a person edits. */
export type TaskInput = Pick<Task, 'title' | 'notes' | 'dueDate' | 'dueTime' | 'priority'>

export const emptyTaskInput = (): TaskInput => ({
  title: '',
  notes: '',
  dueDate: null,
  dueTime: null,
  priority: 'none',
})

export interface PriorityInfo {
  id: Priority
  label: string
  color: string
  rank: number
}

export const PRIORITIES: PriorityInfo[] = [
  { id: 'high', label: 'High', color: '#d50000', rank: 3 },
  { id: 'medium', label: 'Medium', color: '#f6a821', rank: 2 },
  { id: 'low', label: 'Low', color: '#039be5', rank: 1 },
  { id: 'none', label: 'None', color: 'transparent', rank: 0 },
]

export const priorityById = Object.fromEntries(PRIORITIES.map((p) => [p.id, p])) as Record<
  Priority,
  PriorityInfo
>

export function parsePriority(value: string | null): Priority | null {
  return value && value in priorityById ? (value as Priority) : null
}
