
import './MascotSprite.css'


const animations = {
  idle: {
    file: 'idle.png',
    frames: 1,
    duration: 1,
  },
  walk: {
    file: 'walk.png',
    frames: 8,
    duration: 0.9,
  },
  sit: {
    file: 'sit.png',
    frames: 1,
    duration: 1,
  },
  sleep: {
    file: 'sleep.png',
    frames: 1,
    duration: 1,
  },
}

export default function MascotSprite({
  action = 'idle',
  direction = 'right',
}) {
  const animation = animations[action] || animations.idle

  return (
    <span
     className={`mascot-sprite mascot-${action} ${
  animation.frames === 1 ? 'mascot-static' : ''
}`}
      role="img"
      aria-label="Little white kitten"
      style={{
        '--sprite-image': `url("${import.meta.env.BASE_URL}mascot/${animation.file}")`,
        '--frame-count': animation.frames,
        '--animation-duration': `${animation.duration}s`,
        '--facing': direction === 'left' ? -1 : 1,
        animationName:
          animation.frames > 1 ? 'mascot-frames' : 'none',
      }}
    />
  )
}
