
import { useState } from 'react'
import MascotSprite from './MascotSprite'
import useMascotMovement from './useMascotMovement'
import './Mascot.css'

const greetings = [
  "Hey you! Where shall we begin?",
  "There's no right section to start. Just follow your curiosity!",
  "Have you met all the characters yet?",
  "I wonder what freedom means to each of us.",
  "So many stories to discover. So little time for naps!",
  "Who says we have to read everything in an order?",
]

// Change to true once walk.png is ready.
const HAS_WALK_SPRITE = true

export default function Mascot() {
  const [talking, setTalking] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [hovering, setHovering] = useState(false)
  const [messageIndex, setMessageIndex] = useState(0)

  const { position, direction, action } =
    useMascotMovement(
      talking || hidden || hovering
    )

  function nextMessage() {
    setMessageIndex(previous =>
      (previous + 1) % greetings.length
    )
  }

  if (hidden) {
    return (
      <button
        className="mascot-restore"
        onClick={() => setHidden(false)}
      >
        Show companion
      </button>
    )
  }

  return (
    <div
      className="mascot-container"
      style={{
        left: `${position.x}%`,
        top: `${position.y}%`,
      }}
      onPointerEnter={() => setHovering(true)}
      onPointerLeave={() => setHovering(false)}
    >
      {talking && (
        <div
          className={
            'mascot-bubble' +
            (position.x < 30 ? ' bubble-right' : '') +
            (position.y < 30 ? ' bubble-below' : '')
          }
        >
          <button
            className="mascot-close"
            aria-label="Close message"
            onClick={() => setTalking(false)}
          >
            ×
          </button>

          <p>{greetings[messageIndex]}</p>

          <div className="mascot-actions">
            <button onClick={nextMessage}>
              Another thought
            </button>

            <button
              onClick={() => {
                setTalking(false)
                setHidden(true)
                setHovering(false)
              }}
            >
              Hide me
            </button>
          </div>
        </div>
      )}

      <button
        className="mascot-character"
        onClick={() => setTalking(previous => !previous)}
        onFocus={() => setHovering(true)}
        onBlur={() => setHovering(false)}
        aria-label="Talk to your literary companion"
        aria-expanded={talking}
      >
        <MascotSprite
          action={HAS_WALK_SPRITE ? action : 'idle'}
          direction={direction}
        />
      </button>
    </div>
  )
}
