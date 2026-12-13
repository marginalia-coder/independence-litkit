import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown, Search } from 'lucide-react'
import './FilterDropdown.css'

const normalise = value => String(value ?? '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().trim()

export default function FilterDropdown({ label, value, options, onChange, searchable = false, className = '' }) {
  const id = useId()
  const root = useRef(null)
  const trigger = useRef(null)
  const focusTarget = useRef(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [above, setAbove] = useState(false)
  const selected = options.find(option => String(option.value) === String(value))
  const filtered = options.filter(option => normalise(option.label).includes(normalise(query)))
  const index = Math.min(active, Math.max(0, filtered.length - 1))
  const activeId = filtered.length ? `${id}-option-${index}` : undefined

  function close(restoreFocus = false) {
    setOpen(false)
    if (restoreFocus) trigger.current?.focus()
  }
  function show(last = false) {
    const rect = trigger.current.getBoundingClientRect()
    setAbove(window.innerHeight - rect.bottom < 300 && rect.top > window.innerHeight - rect.bottom)
    setQuery('')
    const selectedIndex = options.findIndex(option => String(option.value) === String(value))
    setActive(last ? Math.max(0, options.length - 1) : Math.max(0, selectedIndex))
    setOpen(true)
  }
  function choose(option) {
    if (!option) return
    close(true)
    onChange(option.value)
  }
  useEffect(() => {
    if (!open) return
    focusTarget.current?.focus({ preventScroll: true })
    function outside(event) {
      if (!root.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])
  useEffect(() => {
    if (open && activeId) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [open, activeId])

  function handleKeys(event) {
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(true); return }
    if (event.key === 'Tab') { close(true); return }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setActive(Math.max(0, Math.min(filtered.length - 1, index + (event.key === 'ArrowDown' ? 1 : -1))))
    } else if (!searchable && (event.key === 'Home' || event.key === 'End')) {
      event.preventDefault(); setActive(event.key === 'Home' ? 0 : Math.max(0, filtered.length - 1))
    } else if (event.key === 'Enter' || (!searchable && event.key === ' ')) {
      event.preventDefault(); choose(filtered[index])
    } else if (!searchable && event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const next = filtered.findIndex(option => normalise(option.label).startsWith(normalise(event.key)))
      if (next >= 0) setActive(next)
    }
  }
  return (
    <div className={`lk-filter ${className}`} ref={root} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) close()
    }}>
      <span className="lk-filter-label" id={`${id}-label`}>{label}</span>
      <div className="lk-dropdown">
        <button ref={trigger} type="button" className="lk-dropdown-trigger"
          aria-labelledby={`${id}-label ${id}-value`} aria-haspopup="listbox" aria-expanded={open}
          aria-controls={open ? `${id}-list` : undefined}
          onClick={() => open ? close(true) : show()}
          onKeyDown={event => {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); if (!open) show(event.key === 'ArrowUp') }
          }}>
          <span id={`${id}-value`}>{selected?.label ?? 'Choose an option'}</span><ChevronDown size={16} aria-hidden="true" />
        </button>
        {open && <div className={`lk-dropdown-popup${above ? ' lk-dropdown-above' : ''}`} onKeyDown={handleKeys}>
          {searchable && <div className="lk-dropdown-search"><Search size={16} aria-hidden="true" />
            <input ref={focusTarget} role="combobox" aria-label={`Search ${label.toLowerCase()}`} aria-expanded="true" aria-autocomplete="list" aria-controls={`${id}-list`} aria-activedescendant={activeId} placeholder="Search…" value={query} onChange={event => { setQuery(event.target.value); setActive(0) }} />
          </div>}
          <div id={`${id}-list`} role="listbox" aria-labelledby={`${id}-label`} className="lk-dropdown-list"
            ref={searchable ? undefined : focusTarget} tabIndex={searchable ? undefined : -1} aria-activedescendant={searchable ? undefined : activeId}>
            {filtered.map((option, i) => <div key={String(option.value)} id={`${id}-option-${i}`} role="option"
              aria-selected={String(option.value) === String(value)} className={`lk-dropdown-option${i === index ? ' lk-active' : ''}`}
              onMouseDown={event => event.preventDefault()} onClick={() => choose(option)}>
              <span>{option.label}</span>{String(option.value) === String(value) && <Check size={15} aria-hidden="true" />}
            </div>)}
          </div>
          {!filtered.length && <div className="lk-dropdown-empty" role="status">No matching options.</div>}
        </div>}
      </div>
    </div>
  )
}
