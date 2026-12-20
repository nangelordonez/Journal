import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { TodoContext, type TodoStore } from './context.ts'
import type { Task, TaskInput } from './types.ts'

const STORAGE_KEY = 'todo.tasks.v1'

function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? (parsed as Task[]) : []
  } catch {
    return []
  }
}

const clean = (input: TaskInput): TaskInput => ({
  ...input,
  title: input.title.trim(),
  notes: input.notes.trim(),
  dueTime: input.dueDate ? input.dueTime : null,
})

export default function TodoProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState(loadTasks)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  const addTask = useCallback((input: TaskInput) => {
    const task: Task = {
      ...clean(input),
      id: crypto.randomUUID(),
      done: false,
      completedAt: null,
      createdAt: new Date().toISOString(),
    }
    setTasks((prev) => [...prev, task])
    return task
  }, [])

  const updateTask = useCallback((id: string, input: TaskInput) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...clean(input) } : t)))
  }, [])

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, done: !t.done, completedAt: t.done ? null : new Date().toISOString() } : t,
      ),
    )
  }, [])

  const deleteTasks = useCallback(
    (ids: string[]) => {
      const remove = new Set(ids)
      const removed = tasks.filter((t) => remove.has(t.id))
      setTasks((prev) => prev.filter((t) => !remove.has(t.id)))
      return removed
    },
    [tasks],
  )

  const restoreTasks = useCallback((restored: Task[]) => {
    setTasks((prev) => {
      const present = new Set(prev.map((t) => t.id))
      return [...prev, ...restored.filter((t) => !present.has(t.id))]
    })
  }, [])

  const store: TodoStore = useMemo(
    () => ({ tasks, addTask, updateTask, toggleTask, deleteTasks, restoreTasks }),
    [tasks, addTask, updateTask, toggleTask, deleteTasks, restoreTasks],
  )

  return <TodoContext.Provider value={store}>{children}</TodoContext.Provider>
}
