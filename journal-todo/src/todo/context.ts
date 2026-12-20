import { createContext, useContext } from 'react'
import type { Task, TaskInput } from './types.ts'

export interface TodoStore {
  tasks: Task[]
  addTask: (input: TaskInput) => Task
  updateTask: (id: string, input: TaskInput) => void
  toggleTask: (id: string) => void
  /** Removes the tasks and returns them, so the caller can offer undo. */
  deleteTasks: (ids: string[]) => Task[]
  restoreTasks: (tasks: Task[]) => void
}

export const TodoContext = createContext<TodoStore | null>(null)

export function useTodos(): TodoStore {
  const store = useContext(TodoContext)
  if (!store) throw new Error('useTodos must be used inside <TodoProvider>')
  return store
}
