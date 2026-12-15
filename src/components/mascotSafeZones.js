// Reading sections exclude the entire main column; the homepage uses individual obstacles.
export const CLEARANCE = 54
const MIN_WIDTH = 2 * CLEARANCE + 4
const MIN_HEIGHT = 260
const clamp = (n, min, max) => Math.max(min, Math.min(max, n))

export function calculateSafeZones(width, height, bounds, headerHeight = 0) {
  if (!bounds || width <= 700) return []
  const top = Math.ceil(Math.max(12, headerHeight + 12))
  const bottom = height - 12
  if (bottom - top < MIN_HEIGHT) return []
  const leftEnd = clamp(Math.floor(bounds.left - 12), 0, width)
  const rightStart = clamp(Math.ceil(bounds.right + 12), 0, width)
  return [
    { side: 'left', left: 0, top, width: leftEnd, height: bottom - top },
    { side: 'right', left: rightStart, top, width: width - rightStart, height: bottom - top },
  ].filter(zone => zone.width >= MIN_WIDTH)
}

export function measureSafeZones() {
  const width = document.documentElement.clientWidth
  const height = document.documentElement.clientHeight
  const section = document.querySelector('.section-page')
  const home = document.querySelector('.exhibition')
  if (section) {
    const main = section.querySelector('main')
    if (!main) return []
    const rect = main.getBoundingClientRect()
    if (!rect.width) return []
    const bounds = { left: rect.left, right: Math.max(rect.right, rect.left + main.scrollWidth) }
    // Explicitly marked obstacles outside the main column are protected too.
    for (const element of section.querySelectorAll('[data-mascot-obstacle]')) {
      const obstacle = element.getBoundingClientRect()
      if (!obstacle.width || !obstacle.height) continue
      bounds.left = Math.min(bounds.left, obstacle.left)
      bounds.right = Math.max(bounds.right, obstacle.right)
    }
    return calculateSafeZones(width, height, bounds, section.querySelector('header')?.getBoundingClientRect().height ?? 0)
  }
  if (home) {
    if (width <= 700) return []
    const top = Math.ceil(Math.max(12, (home.querySelector('.exhibition-header')?.getBoundingClientRect().bottom ?? 0) + 12))
    const bottom = Math.min(height - 12, home.getBoundingClientRect().bottom - 12)
    if (bottom - top < MIN_HEIGHT) return []
    return [{ side: 'home', left: 0, top, width, height: bottom - top }]

  }
  return []
}

export function positionInZone(zone, point) {
  const x = CLEARANCE + point.x * Math.max(0, zone.width - 2 * CLEARANCE)
  const y = CLEARANCE + point.y * Math.max(0, zone.height - 2 * CLEARANCE - 36)
  return { x, y }
}

export function pointFromClient(zone, x, y) {
  return {
    side: zone.side,
    x: clamp((x - zone.left - CLEARANCE) / Math.max(1, zone.width - 2 * CLEARANCE), 0, 1),
    y: clamp((y - zone.top - CLEARANCE) / Math.max(1, zone.height - 2 * CLEARANCE - 36), 0, 1),
  }
}

export function chooseZone(zones, side) {
  return zones.find(zone => zone.side === side) ?? zones[0] ?? null
}
