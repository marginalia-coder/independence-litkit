
import { useRef, useState } from 'react'
import AuroraBackground from './AuroraBackground'
import './ExhibitionHome.css'

const fragments = [
  {
    number: '01',
    title: 'The Story',
    subtitle: 'A world interrupted',
  },
  {
    number: '02',
    title: 'Characters',
    subtitle: 'Three lives, three freedoms',
  },
  {
    number: '03',
    title: 'History',
    subtitle: 'A nation divided',
  },
  {
    number: '04',
    title: 'Themes',
    subtitle: 'Threads of belonging',
  },
  {
    number: '05',
    title: 'Literary Analysis',
    subtitle: 'Ways of reading',
  },
  {
    number: '06',
    title: 'Test Yourself',
    subtitle: 'Reassemble the fragments',
  },
]

export default function ExhibitionHome({
  sections,
  onSelect,
}) {
  const sceneRef = useRef(null)
  const pointerRef = useRef({ x: 0, y: 0 })

  const [active, setActive] = useState(-1)

  function handlePointerMove(event) {
    if (
      window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches
    ) return

    const scene = sceneRef.current
    const bounds = scene.getBoundingClientRect()

    const x =
      (event.clientX - bounds.left) / bounds.width - .5

    const y =
      (event.clientY - bounds.top) / bounds.height - .5

    pointerRef.current = { x, y }

    scene.style.setProperty('--shift-x', `${x * 10}px`)
    scene.style.setProperty('--shift-y', `${y * 8}px`)
    scene.style.setProperty('--gold-angle', `${165 + x * 35}deg`)
    scene.style.setProperty('--hero-angle', `${172 + x * 25}deg`)
    scene.style.setProperty('--reflection', `${47 + y * 8}%`)
    scene.style.setProperty('--reflection-end', `${52 + y * 8}%`)
  }

  function resetPointer() {
    pointerRef.current = { x: 0, y: 0 }

    const scene = sceneRef.current

    ;[
      '--shift-x',
      '--shift-y',
      '--gold-angle',
      '--hero-angle',
      '--reflection',
      '--reflection-end',
    ].forEach(property => {
      scene.style.removeProperty(property)
    })
  }

  function openFragment(index) {
    const fragment = fragments[index]

    const section = sections.find(
      item => item.number === fragment.number
    )

    if (section) {
      onSelect(section)
    }
  }

  return (
    <main
      ref={sceneRef}
      className="exhibition"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
    >
      <AuroraBackground pointerRef={pointerRef} />

      <div
        className="exhibition-vignette"
        aria-hidden="true"
      />

      <header className="exhibition-header">
        <span className="exhibition-logo metallic-text">
          LitKit
        </span>

        <span className="exhibition-label">
          A digital companion
        </span>
      </header>

      <div className="exhibition-stage">
        <div className="exhibition-title">
          <p className="exhibition-author">
            Chitra Banerjee Divakaruni
          </p>

          <h1 className="metallic-text hero-metal">
            Independence
          </h1>

          <p className="exhibition-tagline metallic-text">
            Three sisters. A world divided.
          </p>
        </div>

        <nav
          className="exhibition-navigation"
          aria-label="Literary exhibition sections"
        >
          {fragments.map((fragment, index) => (
            <button
              type="button"
              key={fragment.number}
              className={
                `exhibition-fragment fragment-${fragment.number}` +
                (active === index ? ' is-active' : '')
              }
              onPointerEnter={() => setActive(index)}
              onPointerLeave={() => setActive(-1)}
              onFocus={() => setActive(index)}
              onBlur={() => setActive(-1)}
              onClick={() => openFragment(index)}
            >

              <span className="fragment-title metallic-text">
                {fragment.title}
              </span>

              <span
                className="fragment-line"
                aria-hidden="true"
              />
            </button>
          ))}
        </nav>
      </div>

      <div className="exhibition-footer">
        <p
          className="exhibition-hint"
          aria-live="polite"
        >
          {active === -1
            ? 'Explore without a fixed path'
            : fragments[active].subtitle}
        </p>
      </div>
    </main>
  )
}
