import { useEffect } from 'react'
import { mascotActions } from './mascotActions.js'
import './MascotSprite.css'

let assetsQueued = false
const assetUrl = file => `${import.meta.env.BASE_URL}mascot/${file}`

// Warm the animation cache once, after the initial render. No timers in render.
function warmMascotAssets() {
  if (assetsQueued) return
  assetsQueued = true
  const files = new Set(Object.values(mascotActions).flatMap(({ file, prop }) => prop ? [file, prop] : [file]))
  for (const file of files) {
    const image = new Image()
    image.decoding = 'async'
    image.fetchPriority = 'low'
    image.src = assetUrl(file)
  }
}

export default function MascotSprite({ action = 'idle', direction = 'right' }) {
  useEffect(() => {
    if (assetsQueued) return
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(warmMascotAssets, { timeout: 1800 })
      return () => window.cancelIdleCallback(id)
    }
    const id = window.setTimeout(warmMascotAssets, 500)
    return () => window.clearTimeout(id)
  }, [])

  const id = Object.hasOwn(mascotActions, action) ? action : 'idle'
  const animation = mascotActions[id]
  return (
    <span key={id} className={`mascot-motion${animation.motion ? ` motion-${animation.motion}` : ''}`} aria-hidden="true" style={{ '--facing': direction === 'left' ? -1 : 1 }}>
      <span className="mascot-art">
        <span
          className={`mascot-sprite mascot-${id} ${animation.frames === 1 ? 'mascot-static' : ''}`}
          style={{
            '--sprite-image': `url("${assetUrl(animation.file)}")`,
            '--frame-count': animation.frames,
            '--animation-duration': `${animation.duration}s`,
            '--facing': direction === 'left' ? -1 : 1,
            animationName: animation.sequence ? `mascot-${animation.sequence}` : animation.frames > 1 ? 'mascot-frames' : 'none',
            ...(animation.sequence ? {
              animationTimingFunction: 'step-end',
              animationIterationCount: animation.once ? 1 : 'infinite',
              animationFillMode: animation.once ? 'both' : 'none',
            } : {}),
          }}
        />
      </span>
      {id === 'purr' && (
        <span className="mascot-purr-hearts">
          <span>♥</span><span>♥</span><span>♥</span>
        </span>
      )}
    </span>
  )
}
