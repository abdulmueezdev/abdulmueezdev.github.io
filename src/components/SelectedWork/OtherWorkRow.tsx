import { useState } from 'react'
import './OtherWorkRow.css'

interface OtherWorkRowProps {
  id: string
  title: string
  children: string
}

/** Reveal a project's details in place while keeping its controls linked. */
export function OtherWorkRow({ id, title, children }: OtherWorkRowProps) {
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [expanded, setExpanded] = useState<boolean>()
  const open = expanded ?? (hovered || focused)
  const triggerId = `other-work-${id}-trigger`
  const panelId = `other-work-${id}-panel`

  return (
    <div
      className={`other-work-item${open ? ' is-open' : ''}`}
      onPointerEnter={event => {
        if (event.pointerType === 'mouse') setHovered(true)
      }}
      onPointerLeave={event => {
        if (event.pointerType !== 'mouse') return
        setHovered(false)
        if (!focused) setExpanded(undefined)
      }}
    >
      <button
        type="button"
        id={triggerId}
        className="other-work-trigger"
        onFocus={event => setFocused(event.currentTarget.matches(':focus-visible'))}
        onBlur={() => {
          setFocused(false)
          setExpanded(undefined)
        }}
        onClick={() => setExpanded(!open)}
        onKeyDown={event => {
          if (event.key === 'Escape') setExpanded(false)
        }}
        aria-expanded={open}
        aria-controls={panelId}
      >
        <span className="other-work-title">{title}</span>
        <span className="other-work-icon" aria-hidden="true">+</span>
      </button>
      <div
        id={panelId}
        role="region"
        aria-labelledby={triggerId}
        aria-hidden={!open}
        className="other-work-panel"
      >
        <p>{children}</p>
      </div>
    </div>
  )
}
