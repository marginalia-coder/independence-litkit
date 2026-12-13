
import { useState, useEffect, useRef } from 'react'

import {
  getObstacles,
  isPathClear,
} from './mascotCollision'

import {
  findPath,
  smoothPath,
} from './mascotPathfinding'

const WALK_SPEED = 45

const TURN_PENALTY = 180

function scoreRoute(start, route) {
  let totalDistance = 0
  let turns = 0
  let previousDirection = null
  let current = start

  for (const point of route) {
    const dx =
      (point.x - current.x) * window.innerWidth / 100

    const dy =
      (point.y - current.y) * window.innerHeight / 100

    totalDistance += Math.hypot(dx, dy)

    const direction = dx < 0 ? 'left' : 'right'

    if (
      previousDirection !== null &&
      direction !== previousDirection
    ) {
      turns++
    }

    previousDirection = direction
    current = point
  }

  return totalDistance + turns * TURN_PENALTY
}

const destinations = []

for (const y of [10, 20, 35, 50, 65, 80, 90]) {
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
  const [action, setAction] = useState('sleep')
  const hasStarted = useRef(false)

  const positionRef = useRef(position)
  const previousDestination = useRef(null)

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    if (paused) {
      hasStarted.current = true
      return
    }

    if (reducedMotion) return

    const initialActionTimer = setTimeout(() => {
      setAction(hasStarted.current ? 'idle' : 'sleep')
    }, 0)

    let frameId
    let restTimer

    function rest(delay = 5000 + Math.random() * 6000) {
      const random = Math.random()

      let restingAction = 'idle'
      let restingDuration = delay

      if (random < 0.15) {
        restingAction = 'sleep'
        restingDuration = 10000 + Math.random() * 10000
      } else if (random < 0.65) {
        restingAction = 'sit'
        restingDuration = 7000 + Math.random() * 5000
      }

      setAction(restingAction)

      restTimer = setTimeout(walk, restingDuration)
    }

    function walk() {
      const start = { ...positionRef.current }
      const obstacles = getObstacles()

      const candidates = destinations.filter(point => {
        const distance = Math.hypot(
          (point.x - start.x) * window.innerWidth / 100,
          (point.y - start.y) * window.innerHeight / 100
        )

        return (
          distance >= 100 &&
          point !== previousDestination.current
        )
      })
        .map(point => ({
          point,
          priority:
            Math.random() + Math.abs(point.y - start.y) / 100,
        }))
        .sort((a, b) => b.priority - a.priority)
        .map(item => item.point)

      let route = null
      let destination = null
      let bestScore = Infinity
      let validRoutes = 0
      for (const candidate of candidates.slice(0, 12)) {
        const rawRoute = findPath(
          start,
          candidate,
          obstacles
        )

        if (!rawRoute || rawRoute.length === 0) {
          continue
        }

        const smoothedRoute = smoothPath(
          start,
          rawRoute,
          obstacles
        )

        const score = scoreRoute(start, smoothedRoute)

        if (score < bestScore) {
          bestScore = score
          route = smoothedRoute
          destination = candidate
        }

        validRoutes++

        if (validRoutes >= 4) {
          break
        }
      }

      if (!route || route.length === 0) {
        rest(2500)
        return
      }
      previousDestination.current = destination
      let waypointIndex = 0

      setAction('walk')

      function moveToNextWaypoint() {
        if (waypointIndex >= route.length) {
          rest()
          return
        }

        const from = { ...positionRef.current }
        const target = route[waypointIndex]

        const dx = target.x - from.x
        const dy = target.y - from.y

        const distance = Math.hypot(
          dx * window.innerWidth / 100,
          dy * window.innerHeight / 100
        )

        const duration =
          Math.max(distance / WALK_SPEED * 1000, 1)

        setDirection(dx < 0 ? 'left' : 'right')

        let startTime = null
        let lastCollisionCheck = 0

        function animate(timestamp) {
          if (startTime === null) {
            startTime = timestamp
          }

          if (timestamp - lastCollisionCheck > 250) {
            lastCollisionCheck = timestamp

            if (!isPathClear(
              positionRef.current,
              target,
              getObstacles()
            )) {
              rest(1000)
              return
            }
          }

          const progress = Math.min(
            (timestamp - startTime) / duration,
            1
          )

          const nextPosition = {
            x: from.x + dx * progress,
            y: from.y + dy * progress,
          }

          positionRef.current = nextPosition
          setPosition(nextPosition)

          if (progress < 1) {
            frameId = requestAnimationFrame(animate)
          } else {
            waypointIndex++
            moveToNextWaypoint()
          }
        }

        frameId = requestAnimationFrame(animate)
      }

      moveToNextWaypoint()
    }

    restTimer = setTimeout(() => {
      hasStarted.current = true
      setAction('idle')

      restTimer = setTimeout(walk, 1000)
    }, hasStarted.current ? 5000 : 3000)

    return () => {
      clearTimeout(initialActionTimer)
      cancelAnimationFrame(frameId)
      clearTimeout(restTimer)
    }
  }, [paused])

  return {
    position,
    direction,
    action: paused ? 'sit' : action,
  }
}
