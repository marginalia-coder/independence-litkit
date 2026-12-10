
const PROTECTED_ELEMENTS = [
  'h1',
  'h2',
  'h3',
  'h4',
  'p',
  'a',
  'button',
  'input',
  'textarea',
  'select',
  'label',
  'img',
  'table',
  '[data-mascot-obstacle]',
].join(',')

export function getObstacles() {
  const mascotSize = window.innerWidth <= 700 ? 50 : 70

  const padding = mascotSize / 2 + 4

  return Array.from(
    document.querySelectorAll(PROTECTED_ELEMENTS)
  )
    .filter(element => {
      if (
        element.closest(
          '.mascot-container, .mascot-restore'
        )
      ) return false

      const style = window.getComputedStyle(element)

      return (
        style.display !== 'none' &&
        style.visibility !== 'hidden' &&
        Number(style.opacity) !== 0
      )
    })
    .map(element => {
      const rect = element.getBoundingClientRect()

      if (rect.width === 0 || rect.height === 0) {
        return null
      }

      // Protect the actual text area of block elements,
      // rather than their entire container.
      let bounds = rect

      if (element.matches('h1,h2,h3,h4,p,label')) {
        const range = document.createRange()
        range.selectNodeContents(element)

        const textRect = range.getBoundingClientRect()

        if (textRect.width > 0 && textRect.height > 0) {
          bounds = textRect
        }
      }

      return {
        left: bounds.left - padding,
        right: bounds.right + padding,
        top: bounds.top - padding,
        bottom: bounds.bottom + padding,
      }
    })
    .filter(Boolean)
    .filter(rect =>
      rect.right > 0 &&
      rect.left < window.innerWidth &&
      rect.bottom > 0 &&
      rect.top < window.innerHeight
    )
}

function toPixels(point) {
  return {
    x: point.x * window.innerWidth / 100,
    y: point.y * window.innerHeight / 100,
  }
}

function insideObstacle(point, rect) {
  return (
    point.x >= rect.left &&
    point.x <= rect.right &&
    point.y >= rect.top &&
    point.y <= rect.bottom
  )
}

export function isPathClear(start, end, obstacles) {
  const a = toPixels(start)
  const b = toPixels(end)

  const distance = Math.hypot(
    b.x - a.x,
    b.y - a.y
  )

  const steps = Math.max(
    1,
    Math.ceil(distance / 4)
  )

  for (const rect of obstacles) {
    // Allow the kitten to leave an obstacle if
    // content has appeared underneath her.
    let escaping = insideObstacle(a, rect)

    for (let i = 1; i <= steps; i++) {
      const progress = i / steps

      const point = {
        x: a.x + (b.x - a.x) * progress,
        y: a.y + (b.y - a.y) * progress,
      }

      if (insideObstacle(point, rect)) {
        if (!escaping || i === steps) {
          return false
        }
      } else {
        escaping = false
      }
    }
  }

  return true
}
