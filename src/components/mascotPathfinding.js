
import { isPathClear } from './mascotCollision'

const GRID_SIZE = 25

export function findPath(start, destination, obstacles) {
  const width = window.innerWidth
  const height = window.innerHeight

  const radius = width <= 700 ? 25 : 35
  const margin = radius + 5

  function toPixels(point) {
    return {
      x: point.x * width / 100,
      y: point.y * height / 100,
    }
  }

  function toPercent(point) {
    return {
      x: point.x / width * 100,
      y: point.y / height * 100,
    }
  }

  function distance(a, b) {
    return Math.hypot(
      a.x - b.x,
      a.y - b.y
    )
  }

  function key(point) {
    return `${point.x},${point.y}`
  }

  function insideViewport(point) {
    return (
      point.x >= margin &&
      point.x <= width - margin &&
      point.y >= margin &&
      point.y <= height - margin
    )
  }

  function clear(a, b) {
    return isPathClear(
      toPercent(a),
      toPercent(b),
      obstacles
    )
  }

  function validDirection(a, b) {
    const dx = Math.abs(b.x - a.x)
    const dy = Math.abs(b.y - a.y)

    return dx > 0 && dy <= dx * 1.5
  }

  const origin = toPixels(start)
  const target = toPixels(destination)

  if (!insideViewport(target)) return null

  // Prefer a direct route whenever possible.
  if (
    validDirection(origin, target) &&
    clear(origin, target)
  ) {
    return [destination]
  }

  const open = [{
    point: origin,
    g: 0,
    f: distance(origin, target),
    path: [],
  }]

  const bestCosts = new Map([
    [key(origin), 0],
  ])

  // Horizontal and diagonal movement only.
  const directions = [
    [-1, 0],
    [1, 0],
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]

  let iterations = 0

  while (open.length > 0 && iterations < 5000) {
    iterations++

    open.sort((a, b) => a.f - b.f)

    const current = open.shift()

    if (
      current.g >
      bestCosts.get(key(current.point))
    ) continue

    // Connect directly to the destination
    // when an unobstructed route becomes available.
    if (
      validDirection(current.point, target) &&
      clear(current.point, target)
    ) {
      return [
        ...current.path,
        target,
      ].map(toPercent)
    }

    for (const [dx, dy] of directions) {
      const next = {
        x: current.point.x + dx * GRID_SIZE,
        y: current.point.y + dy * GRID_SIZE,
      }

      if (!insideViewport(next)) continue

      if (!clear(current.point, next)) continue

      const cost =
        current.g + distance(current.point, next)

      const nextKey = key(next)

      if (
        bestCosts.has(nextKey) &&
        bestCosts.get(nextKey) <= cost
      ) continue

      bestCosts.set(nextKey, cost)

      open.push({
        point: next,
        g: cost,
        f: cost + distance(next, target),
        path: [...current.path, next],
      })
    }
  }

  return null
}

export function smoothPath(start, route, obstacles) {
  if (!route || route.length === 0) {
    return []
  }

  const smoothed = []
  let current = start
  let index = 0

  function validDirection(a, b) {
    const dx = Math.abs(b.x - a.x)
      * window.innerWidth / 100

    const dy = Math.abs(b.y - a.y)
      * window.innerHeight / 100

    return dx > 0.1 && dy <= dx * 1.5
  }

  while (index < route.length) {
    let furthest = index

    // Find the furthest reachable waypoint.
    for (let j = route.length - 1; j >= index; j--) {
      if (
        validDirection(current, route[j]) &&
        isPathClear(current, route[j], obstacles)
      ) {
        furthest = j
        break
      }
    }

    smoothed.push(route[furthest])

    current = route[furthest]
    index = furthest + 1
  }

  return smoothed
}

