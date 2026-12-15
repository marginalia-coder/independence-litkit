import { useCallback, useEffect, useRef, useState } from 'react'
import MascotSprite from './MascotSprite.jsx'
import useMascotMovement from './useMascotMovement.js'
import { chooseZone, measureSafeZones, pointFromClient, positionInZone } from './mascotSafeZones.js'
import { homePoint } from './mascotHomeRouting.js'
import { getReactionSteps, MASCOT_REACTION_EVENT } from './mascotActions.js'
import './Mascot.css'

import { getDialogueRoute } from './mascotDialogue.js'
import { readMemory, saveMemory, visitSection, chooseThought, greetingFor, recordGreeting } from './mascotMemory.js'

function useSafeZones() {
  const [zones, setZones] = useState([])
  useEffect(() => {
    let frame = 0
    let stopped = false
    const observed = new Set()
    const observer = new ResizeObserver(schedule)
    function measure() {
      frame = 0
      if (stopped) return
      const targets = new Set([
        document.documentElement,
        ...document.querySelectorAll('.section-page main, .section-page header, .exhibition, .exhibition-header, .exhibition-fragment, [data-mascot-obstacle]'),
      ])
      for (const element of observed) {
        if (!targets.has(element)) { observer.unobserve(element); observed.delete(element) }
      }
      for (const element of targets) {
        if (!observed.has(element)) { observer.observe(element); observed.add(element) }
      }
      const measured = measureSafeZones()
      // A very crowded/short homepage uses the existing shelf rather than
      // placing the kitten over an obstacle when no free footprint exists.
      const next = measured[0]?.side === 'home' && !homePoint(measured[0], {x: .5, y: .8}) ? [] : measured
      setZones(previous => JSON.stringify(previous) === JSON.stringify(next) ? previous : next)
    }
    function schedule() {
      if (!stopped && !frame) frame = requestAnimationFrame(measure)
    }
    const mutations = new MutationObserver(records => {
      if (records.some(record => !record.target.parentElement?.closest('.mascot-space') && !record.target.closest?.('.mascot-space'))) schedule()
    })
    const root = document.getElementById('root')
    if (root) mutations.observe(root, { childList: true, subtree: true })
    window.addEventListener('resize', schedule)
    window.addEventListener('hashchange', schedule)
    window.addEventListener('scroll', schedule, { passive: true })
    document.fonts?.ready.then(schedule)
    schedule()
    return () => {
      stopped = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      mutations.disconnect()
      window.removeEventListener('resize', schedule)
      window.removeEventListener('hashchange', schedule)
      window.removeEventListener('scroll', schedule)
    }
  }, [])
  return zones
}

export default function Mascot({ route = "" }) {
  const zones = useSafeZones()
  const [talking, setTalking] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [focused, setFocused] = useState(false)
  const [pointerActive, setPointerActive] = useState(false)
  const [dragging, setDragging] = useState(false)
  const dialogueRoute = getDialogueRoute(route)
  const [initialMemory] = useState(readMemory)
  const memory = useRef(initialMemory)
  const returning = Object.keys(initialMemory.visits).length > 0
  const greeted = useRef(false)
  const lastRoute = useRef(null)
  const [message, setMessage] = useState(null)
  const [greeting, setGreeting] = useState('')
  const commitMemory = useCallback(next => {
    memory.current = next
    saveMemory(next)
  }, [])
  const nextThought = useCallback((section) => {
    const next = chooseThought(memory.current, section)
    commitMemory(next.memory)
    setMessage(next.message)
    setGreeting('')
  }, [commitMemory])
  useEffect(() => {
    if (lastRoute.current === dialogueRoute) return
    lastRoute.current = dialogueRoute
    commitMemory(visitSection(memory.current, dialogueRoute))
  }, [dialogueRoute, commitMemory])
  const [reaction, setReaction] = useState(null)
  const reactionTimer = useRef(0)
  const reactionSequence = useRef(0)
  const clearReaction = useCallback(() => {
    window.clearTimeout(reactionTimer.current)
    reactionSequence.current += 1
    setReaction(null)
  }, [])
  const playReaction = useCallback(action => {
    const steps = getReactionSteps(action)
    if (!steps.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    window.clearTimeout(reactionTimer.current)
    const sequence = ++reactionSequence.current
    function playStep(index) {
      if (sequence !== reactionSequence.current) return
      const step = steps[index]
      if (!step) { setReaction(null); return }
      setReaction({ id: step.action, sequence: `${sequence}-${index}` })
      reactionTimer.current = window.setTimeout(() => playStep(index + 1), step.ms)
    }
    playStep(0)
  }, [])
  // Reset route-specific UI before rendering the new section. Keep timer
  // cancellation in effect cleanup rather than setting state from an effect.
  const [previousRoute, setPreviousRoute] = useState(dialogueRoute)
  if (previousRoute !== dialogueRoute) {
    setPreviousRoute(dialogueRoute)
    setTalking(false)
    setMessage(null)
    setGreeting('')
    setReaction(null)
  }
  useEffect(() => () => {
    window.clearTimeout(reactionTimer.current)
    reactionSequence.current += 1
  }, [dialogueRoute])
  useEffect(() => {
    function onReaction(event) {
      if (!hidden && !pointerActive && !document.hidden) playReaction(event.detail?.action)
    }
    window.addEventListener(MASCOT_REACTION_EVENT, onReaction)
    return () => window.removeEventListener(MASCOT_REACTION_EVENT, onReaction)
  }, [hidden, pointerActive, playReaction])
  const arenaRef = useRef(null)
  const characterRef = useRef(null)
  const restoreRef = useRef(null)
  const pointer = useRef(null)
  const suppressClick = useRef(false)
  const { position, direction, action, relocate } = useMascotMovement(
    talking || hidden || focused || pointerActive || Boolean(reaction), zones, arenaRef,
  )
  const zone = chooseZone(zones, position.side)
  const floating = Boolean(zone)
  const placement = zone ? positionInZone(zone, position) : null
  const sideStyle = zone ? { left: zone.left, top: zone.top, width: zone.width, height: zone.height } : undefined
  const characterStyle = zone ? {
    left: zone.side === position.side && position.edgeOffset !== null ? position.edgeOffset : placement.x,
    top: placement.y,
  } : {
    left: `calc(${position.x * 100}% + ${54 - 108 * position.x}px)`,
    top: `calc(${position.y * 100}% + ${54 - 144 * position.y}px)`,
  }

  function startPointer(event) {
    if (!event.isPrimary || event.button !== 0) return
    const rect = event.currentTarget.getBoundingClientRect()
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY,
      offsetX: event.clientX - (rect.left + rect.width / 2),
      offsetY: event.clientY - (rect.top + rect.height / 2), moved: false }
    suppressClick.current = false
    setPointerActive(true)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function movePointer(event) {
    const active = pointer.current
    if (!active || active.id !== event.pointerId) return
    if (!active.moved && Math.hypot(event.clientX - active.x, event.clientY - active.y) < 6) return
    if (!active.moved) {
      active.moved = true
      suppressClick.current = true
      setDragging(true)
      clearReaction()
      setTalking(false)
    }
    const x = event.clientX - active.offsetX
    const y = event.clientY - active.offsetY
    if (floating) {
      // Snap between margins at the midpoint without ever covering the reading area.
      const side = event.clientX < document.documentElement.clientWidth / 2 ? 'left' : 'right'
      const target = zones.find(item => item.side === side) ?? zone
      if (target) relocate(pointFromClient(target, x, y))
    } else if (arenaRef.current) {
      const rect = arenaRef.current.getBoundingClientRect()
      relocate(pointFromClient({ side: position.side, left: rect.left, top: rect.top, width: rect.width, height: rect.height }, x, y))
    }
  }

  function endPointer(event) {
    if (pointer.current?.id !== event.pointerId) return
    const active = pointer.current
    if (event.type === 'pointerup' && active.moved && floating) {
      // A drop anywhere on the opposite half snaps to that safe margin.
      const side = event.clientX < document.documentElement.clientWidth / 2 ? 'left' : 'right'
      const target = zones.find(item => item.side === side)
      if (target) relocate(pointFromClient(target, event.clientX - active.offsetX, event.clientY - active.offsetY))
    }
    if (event.type !== 'pointerup' || active.moved) suppressClick.current = true
    pointer.current = null
    setPointerActive(false)
    setDragging(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
  }

  function moveWithKeyboard(event) {
    const deltas = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] }
    const delta = deltas[event.key]
    if (!delta) return
    event.preventDefault()
    const other = zones.find(item => item.side !== zone?.side)
    const crosses = zone && other && ((zone.side === 'left' && delta[0] > 0 && position.x >= 0.99) || (zone.side === 'right' && delta[0] < 0 && position.x <= 0.01))
    if (crosses) relocate({ side: other.side, x: other.side === 'right' ? 0 : 1, y: position.y })
    else relocate({ side: zone?.side ?? position.side, x: position.x + delta[0], y: position.y + delta[1] })
  }

  function talk(event) {
    if (suppressClick.current && event.detail !== 0) { suppressClick.current = false; return }
    suppressClick.current = false
    if (!talking) {
      nextThought(dialogueRoute)
      if (!greeted.current) {
        setGreeting(greetingFor(memory.current, returning))
        commitMemory(recordGreeting(memory.current))
        greeted.current = true
      }
    }
    setTalking(!talking)
    playReaction('purr')
  }

  function hide() {
    clearReaction()
    setTalking(false)
    setFocused(false)
    setHidden(true)
    requestAnimationFrame(() => restoreRef.current?.focus())
  }

  function restore() {
    setHidden(false)
    requestAnimationFrame(() => characterRef.current?.focus())
  }

  return (
    <aside className={`mascot-space ${floating ? `mascot-margin${zone?.side === 'home' ? ' mascot-home' : ''}` : 'mascot-shelf'}${hidden ? ' is-hidden' : ''}`}
      style={sideStyle} aria-label="Literary companion">
      {hidden ? (
        <button type="button" className="mascot-restore" ref={restoreRef} onClick={restore}>Show companion</button>
      ) : (
        <>
          <div className="mascot-arena" ref={arenaRef}>
            <button type="button" ref={characterRef}
              className={`mascot-character${dragging ? ' is-dragging' : ''}`}
              style={characterStyle}
              onClick={talk} onPointerDown={startPointer} onPointerMove={movePointer}
              onPointerUp={endPointer} onPointerCancel={endPointer} onLostPointerCapture={endPointer}
              onFocus={event => setFocused(event.currentTarget.matches(':focus-visible'))} onBlur={() => setFocused(false)}
              onKeyDown={moveWithKeyboard} aria-label="Talk to your literary companion. Drag or use arrow keys to move her."
              aria-expanded={talking}>
              <MascotSprite key={reaction ? `reaction-${reaction.sequence}` : 'autonomous'}
                action={reaction?.id || action} direction={direction} />
            </button>
          </div>
          {talking && message && (
            <div className={`mascot-bubble${position.y > 0.5 ? ' bubble-top' : ' bubble-bottom'}${zone?.side === 'home' && position.x > 0.5 ? ' bubble-left' : ''}`}>
              <button type="button" className="mascot-close" aria-label="Close message" onClick={() => { setTalking(false); characterRef.current?.focus() }}>×</button>
              <p aria-live="polite">{greeting && <span className="mascot-greeting">{greeting} </span>}{message.text}</p>
              <a className="mascot-link" href={`#${message.href}`} onClick={() => setTalking(false)}>{message.label} ↗</a>
              <button type="button" className="mascot-thought" onClick={() => nextThought(dialogueRoute)}>Another thought</button>

            </div>
          )}
          <button type="button" className="mascot-hide" onClick={hide}>Hide me</button>
        </>
      )}
    </aside>
  )
}
