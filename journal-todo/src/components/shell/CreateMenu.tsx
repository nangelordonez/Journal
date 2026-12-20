import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '../Icon.tsx'

interface Props {
  /** `drawer`: the large button at the top of the sidebar. `fab`: floating button on small screens. */
  variant: 'drawer' | 'fab'
  onPick?: () => void
}

export default function CreateMenu({ variant, onPick }: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  function go(to: string, state?: unknown) {
    setOpen(false)
    onPick?.()
    navigate(to, { state })
  }

  return (
    <div ref={ref} className={`create create-${variant}`}>
      <button
        type="button"
        className={variant === 'fab' ? 'fab' : 'create-button'}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Create"
        onClick={() => setOpen((o) => !o)}
      >
        <Icon name={open && variant === 'fab' ? 'close' : 'plus'} size={variant === 'fab' ? 24 : 22} />
        {variant === 'drawer' && <span>Create</span>}
        {variant === 'drawer' && <Icon name="chevronDown" size={18} className="create-caret" />}
      </button>
      {open && (
        <div className="menu" role="menu">
          <button type="button" role="menuitem" className="menu-item" onClick={() => go('/journal/new')}>
            <Icon name="book" />
            Journal entry
          </button>
          <button
            type="button"
            role="menuitem"
            className="menu-item"
            onClick={() => go('/todo', { focusComposer: Date.now() })}
          >
            <Icon name="task" />
            Task
          </button>
        </div>
      )}
    </div>
  )
}
