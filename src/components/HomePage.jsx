
import { useRef, useState } from 'react'
import AuroraBackground from './AuroraBackground'
import ProjectCredit from './ProjectCredit'
import './HomePage.css'

const fragments = [
  {
    number: '01',
    slug: 'plot',
    title: 'Plot',
    subtitle: 'A world interrupted',
  },
  {
    number: '02',
    slug: 'characters',
    title: 'Characters',
    subtitle: 'Three lives, three freedoms',
  },
  {
    number: '03',
    slug: 'history',
    title: 'History',
    subtitle: 'A nation divided',
  },
  {
    number: '04',
    slug: 'themes',
    title: 'Themes',
    subtitle: 'Threads of belonging',
  },
  {
    number: '05',
    slug: 'context',
    title: 'Context',
    subtitle: 'Behind the novel',
  },
  {
    number: '06',
    slug: 'test-yourself',
    title: 'Test Yourself',
    subtitle: 'Reassemble the fragments',
  },
]

export default function HomePage({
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
      item => item.slug === fragment.slug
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
          A Digital Companion
        </span>
      </header>

      <div className="exhibition-stage">
        <div className="exhibition-title">
          <h1 className="metallic-text hero-metal">
            Independence
          </h1>

          <p className="exhibition-author">
            Chitra Banerjee Divakaruni
          </p>
        </div>

        <nav
          className="exhibition-navigation"
          aria-label="Literary exhibition sections"
        >
          {fragments.map((fragment, index) => (
            <button
              type="button"
              key={fragment.slug}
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

      <ProjectCredit />
    </main>
  )
}
