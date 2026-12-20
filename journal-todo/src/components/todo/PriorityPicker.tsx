import type { CSSProperties } from 'react'
import { PRIORITIES, type Priority } from '../../todo/types.ts'
import Icon from '../Icon.tsx'

interface Props {
  value: Priority
  onChange: (priority: Priority) => void
}

export default function PriorityPicker({ value, onChange }: Props) {
  return (
    <div className="chip-set" role="radiogroup" aria-label="Priority">
      {PRIORITIES.filter((p) => p.id !== 'none').map((p) => {
        const selected = value === p.id
        return (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={selected}
            className={selected ? 'chip priority-chip selected' : 'chip priority-chip'}
            style={{ '--priority': p.color } as CSSProperties}
            onClick={() => onChange(selected ? 'none' : p.id)}
          >
            <Icon name="flag" size={16} />
            {p.label}
          </button>
        )
      })}
    </div>
  )
}
