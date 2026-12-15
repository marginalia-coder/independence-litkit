import { useCallback, useEffect, useRef, useState } from 'react'
import { chooseZone, CLEARANCE, positionInZone } from './mascotSafeZones.js'
import { homeObstacles, homeBounds, homePoint, chooseHomePath, validWalkingDirection, clearSegment } from './mascotHomeRouting.js'
import { getMascotRoute } from './mascotActions.js'
import { createPersonality, completeActivity, petPersonality, planRoutine } from './mascotPersonality.js'

const initial = { side: 'left', x: 0.5, y: 0.8, edgeOffset: null }
const clamp = value => Math.max(0, Math.min(1, value))

export default function useMascotMovement(paused, zones, arenaRef) {
  const [position, setPosition] = useState(initial)
  const [action, setAction] = useState('sit')
  const [direction, setDirection] = useState('right')
  const positionRef = useRef(initial)
  const cancelRef = useRef(null)
  const walksSinceCross = useRef(0)
  const lastInput = useRef(0)
  const lastRestAction = useRef(null)
  const lastPlayed = useRef({})
  const personality = useRef(null)
  if (personality.current === null) personality.current = createPersonality()

  useEffect(() => {
    const markActive = () => { lastInput.current = Date.now() }
    const pet = event => {
      if (event.target.closest?.('.mascot-character')) personality.current = petPersonality(personality.current)
    }
    window.addEventListener('click', pet)
    markActive()
    const events = ['pointermove', 'pointerdown', 'keydown', 'scroll', 'touchstart']
    for (const name of events) window.addEventListener(name, markActive, { passive: true })
    return () => {
      for (const name of events) window.removeEventListener(name, markActive)
      window.removeEventListener('click', pet)
    }
  }, [])

  const update = useCallback(next => {
    positionRef.current = next
    setPosition(next)
  }, [])

  const relocate = useCallback(point => {
    const next = { side: point.side, x: clamp(point.x), y: clamp(point.y), edgeOffset: null }
    const zone = chooseZone(zones, next.side)
    if (zone?.side === 'home') {
      const safe = homePoint(zone, next)
      if (!safe) return
      update(safe)
    } else update(next)
    setAction('sit')
    cancelRef.current?.()
  }, [update, zones])

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    let timer = 0
    let frame = 0
    let stopped = false
    const cancel = () => {
      window.clearTimeout(timer)
      window.cancelAnimationFrame(frame)
    }

    function settle() {
      const previous = positionRef.current
      const zone = chooseZone(zones, previous.side)
      if (zone?.side === 'home') {
        const safe = homePoint(zone, previous)
        if (safe && (previous.side !== 'home' || previous.edgeOffset !== null || Math.abs(safe.x-previous.x)>1e-6 || Math.abs(safe.y-previous.y)>1e-6)) update(safe)
        return
      }
      if (previous.edgeOffset !== null || (zone && zone.side !== previous.side)) {
        update({ ...previous, side: zone?.side ?? previous.side, edgeOffset: null })
      }
    }

    function rest() {
      if (stopped || paused || document.hidden) return
      settle()
      if (media.matches) {
        setAction('sit')
        return
      }
      const now = Date.now()
      const routine = planRoutine({
        state: personality.current,
        route: getMascotRoute(window.location.hash),
        inactivityMs: now - lastInput.current,
        previousAction: lastRestAction.current,
        lastPlayed: lastPlayed.current,
        now,
      })
      personality.current = routine.state
      lastRestAction.current = routine.primary
      function playStep(index) {
        if (stopped || paused || document.hidden || media.matches) return
        const step = routine.steps[index]
        if (!step) { chooseActivity(); return }
        if (step.action !== 'readBook') lastPlayed.current[step.action] = Date.now()
        const finishStep = () => {
          if (stopped || paused || document.hidden || media.matches) return
          if (step.action === 'readBook') lastPlayed.current[step.action] = Date.now()
          personality.current = completeActivity(personality.current, step.action)
          playStep(index + 1)
        }
        setAction(step.action)
        timer = window.setTimeout(finishStep, step.ms)
      }
      playStep(0)
    }

    function animate(from, to, duration, done, guard) {
      let start
      function tick(now) {
        if (stopped || document.hidden || media.matches) return
        if (start === undefined) start = now
        const t = Math.min(1, (now - start) / Math.max(1, duration))
        const next = { ...from, x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t,
          edgeOffset: from.edgeOffset === null ? null : from.edgeOffset + (to.edgeOffset - from.edgeOffset) * t }
        if (guard && !guard(next)) { setAction('sit'); settle(); rest(); return }
        update(next)
        if (t < 1) frame = window.requestAnimationFrame(tick)
        else done()
      }
      frame = window.requestAnimationFrame(tick)
    }

    function crossScreen(zone, other, from) {
      const startX = positionInZone(zone, from).x
      const exitX = zone.side === 'left' ? -CLEARANCE : zone.width + CLEARANCE
      const out = { ...from, edgeOffset: startX }
      update(out)
      setDirection(zone.side === 'left' ? 'left' : 'right')
      setAction('walk')
      animate(out, { ...out, edgeOffset: exitX }, Math.min(1100, Math.max(350, Math.abs(exitX - startX) / 180 * 1000)), () => {
        // Both exit and entry are fully outside their clipped lanes. No path crosses the reading area.
        const entryX = other.side === 'left' ? -CLEARANCE : other.width + CLEARANCE
        const target = { side: other.side, x: 0.5, y: from.y, edgeOffset: null }
        const entry = { ...target, edgeOffset: entryX }
        update(entry)
        timer = window.setTimeout(() => {
          const endX = positionInZone(other, target).x
          setDirection(other.side === 'left' ? 'right' : 'left')
          const finishEntry = () => {
            update(target)
            walksSinceCross.current = 0
            personality.current = completeActivity(personality.current, 'walk')
            rest()
          }
          if (Math.random() < 0.3) {
            // Occasionally look around while partly visible at the outer edge.
            // No change to the 180 ms off-screen pause, nor any central path.
            const edge = { ...entry, edgeOffset: other.side === 'left' ? 12 : other.width - 12 }
            animate(entry, edge, 260, () => {
              setAction('peek')
              timer = window.setTimeout(() => {
                if (stopped || paused || document.hidden || media.matches) return
                setAction('walk')
                animate(edge, { ...entry, edgeOffset: endX }, 500, finishEntry)
              }, 450)
            })
          } else {
            animate(entry, { ...entry, edgeOffset: endX }, Math.min(1000, Math.max(350, Math.abs(endX - entryX) / 180 * 1000)), finishEntry)
          }
        }, 180)
      })
    }

    function chooseActivity() {
      if (stopped || paused || document.hidden || media.matches) return
      const from = positionRef.current
      const zone = chooseZone(zones, from.side)
      if (zone?.side === 'home') {
        settle()
        const start = positionRef.current, a = positionInZone(zone,start), bounds=homeBounds(zone)
        const path=chooseHomePath(a,bounds,homeObstacles(zone))
        if(!path){rest();return}
        function walkSegment(i){
          if(i>=path.length){personality.current=completeActivity(personality.current,'walk');rest();return}
          const from=positionRef.current, a=positionInZone(zone,from), b=path[i]
          if(!validWalkingDirection(a,b)||!clearSegment(a,b,homeObstacles(zone))){rest();return}
          const target={side:'home',x:(b.x-bounds.left)/Math.max(1,bounds.right-bounds.left),y:(b.y-bounds.top)/Math.max(1,bounds.bottom-bounds.top),edgeOffset:null}
          setDirection(b.x<a.x?'left':'right');setAction('walk')
          animate(from,target,Math.hypot(b.x-a.x,b.y-a.y)/80*1000,()=>walkSegment(i+1),next=>clearSegment(positionInZone(zone,positionRef.current),positionInZone(zone,next),homeObstacles(zone)))
        }
        walkSegment(0);return
      }
      const other = zones.find(item => item.side !== zone?.side)
      if (zone && other && (walksSinceCross.current >= 2 || (walksSinceCross.current >= 1 && Math.random() < 0.4))) {
        crossScreen(zone, other, { ...from, side: zone.side })
        return
      }
      const rect = zone ?? arenaRef.current?.getBoundingClientRect()
      if (!rect) { rest(); return }
      const target = { ...from, side: zone?.side ?? from.side, edgeOffset: null,
        x: from.x < 0.5 ? 0.85 : 0.15,
        y: zone ? (from.y < 0.5 ? 0.85 : 0.15) : from.y }
      const a = positionInZone(rect, from)
      let b = positionInZone(rect, target)
      // Restrict displacement in CSS pixels, not normalized lane coordinates.
      const dy = Math.max(-Math.abs(b.x-a.x)*1.5, Math.min(Math.abs(b.x-a.x)*1.5,b.y-a.y))
      target.y = clamp(from.y + dy / Math.max(1,rect.height-2*CLEARANCE-36))
      b = positionInZone(rect,target)
      const distance = Math.hypot(b.x - a.x, b.y - a.y)
      if (distance < 18 || !validWalkingDirection(a,b)) {
        if (zone && other) crossScreen(zone, other, { ...from, side: zone.side })
        else rest()
        return
      }
      setDirection(b.x < a.x ? 'left' : b.x > a.x ? 'right' : zone?.side === 'right' ? 'left' : 'right')
      setAction('walk')
      animate({ ...from, side: target.side, edgeOffset: null }, target,
        Math.max(1800, Math.min(6500, distance / 80 * 1000)), () => {
          if (zone && other) walksSinceCross.current += 1
          personality.current = completeActivity(personality.current, 'walk')
          rest()
        })
    }

    function resume() {
      cancel()
      if (document.hidden) { setAction('sit'); return }
      timer = window.setTimeout(() => {
        settle()
        if (paused || media.matches) setAction('sit')
        else rest()
      }, 0)
    }
    cancelRef.current = resume
    resume()
    media.addEventListener('change', resume)
    document.addEventListener('visibilitychange', resume)
    return () => {
      stopped = true
      cancel()
      cancelRef.current = null
      media.removeEventListener('change', resume)
      document.removeEventListener('visibilitychange', resume)
    }
  }, [paused, zones, arenaRef, update])

  return { position, direction, action: paused ? 'sit' : action, relocate }
}
