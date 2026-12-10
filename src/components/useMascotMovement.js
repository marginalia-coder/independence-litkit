
import { useState, useEffect, useRef } from 'react'

const WALK_SPEED = 45 // Pixels per second

const destinations = []
for (const y of [15, 30, 45, 60, 75, 90]) {
  for (const x of [8, 22, 38, 50, 62, 78, 92]) {
    destinations.push({ x, y })
  }
}

export default function useMascotMovement(paused) {
  const [position, setPosition] = useState({
    x: 94,
    y: 90,
  })

  const [direction, setDirection] = useState('right')
  const [action, setAction] = useState('idle')

  const positionRef = useRef(position)

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    setAction('idle')

    if (paused || reducedMotion) return

    let frameId
    let restTimer

    function walk() {
      const start = { ...positionRef.current }

      const validDestinations = destinations.filter(point => {
        const dx = Math.abs(point.x - start.x) * window.innerWidth / 100
        const dy = Math.abs(point.y - start.y) * window.innerHeight / 100
        return dx >= 80 && dy <= dx * 1.5
    })

if (validDestinations.length === 0) {
  restTimer = setTimeout(walk, 2000)
  return
}

const destination =
  validDestinations[
    Math.floor(Math.random() * validDestinations.length)
  ]

      const dx = destination.x - start.x
      const dy = destination.y - start.y

      const distance = Math.hypot(
        dx * window.innerWidth / 100,
        dy * window.innerHeight / 100
      )

      const duration = Math.max(
        (distance / WALK_SPEED) * 1000,
        100
      )

      let startTime = null

      setDirection(dx < 0 ? 'left' : 'right')
      setAction('walk')

      function animate(timestamp) {
        if (startTime === null) {
          startTime = timestamp
        }

        const progress = Math.min(
          (timestamp - startTime) / duration,
          1
        )

        const nextPosition = {
          x: start.x + dx * progress,
          y: start.y + dy * progress,
        }

        positionRef.current = nextPosition
        setPosition(nextPosition)

        if (progress < 1) {
          frameId = requestAnimationFrame(animate)
        } else {
          setAction('idle')

          restTimer = setTimeout(
            walk,
            5000 + Math.random() * 6000
          )
        }
      }

      frameId = requestAnimationFrame(animate)
    }

    restTimer = setTimeout(walk, 5000)

    return () => {
      cancelAnimationFrame(frameId)
      clearTimeout(restTimer)
    }
  }, [paused])

  return {
    position,
    direction,
    action: paused ? 'idle' : action,
  }
}
