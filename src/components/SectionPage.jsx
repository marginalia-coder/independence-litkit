
import { ArrowLeft } from 'lucide-react'
import { useRef, lazy, Suspense } from 'react'
import AuroraBackground from './AuroraBackground'
import ProjectCredit from './ProjectCredit'
import './SectionPage.css'
import './MidnightInk.css'

// Lazy-loaded section modules

const CharacterExplorer = lazy(() => import('./CharacterExplorer'))
const PlotExplorer = lazy(() => import('./PlotExplorer'))
const HistoryTimeline = lazy(() => import('./HistoryTimeline'))
const ThemeExplorer = lazy(() => import('./ThemeExplorer'))
const ContextExplorer = lazy(() => import('./ContextExplorer'))
const RevisionCentre = lazy(() => import('./RevisionCentre'))

export default function SectionPage({ section, onBack }) {
  const pointerRef = useRef({ x: 0, y: 0 })

  return (
    <div className="section-page min-h-screen text-[#493526]">

      <div className="section-background" aria-hidden="true">
        <AuroraBackground pointerRef={pointerRef} />
        <div className="exhibition-vignette" />
      </div>

      {/* Header */}

      <header className="border-b border-[#d7c8b3]">
        <nav className="max-w-6xl mx-auto px-6 py-5 flex justify-between items-center">

          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 hover:opacity-60 cursor-pointer"
          >
            <ArrowLeft size={18} />
            <span className="section-brand exhibition-logo metallic-text">LitKit</span>
          </button>

          <span className="section-brand exhibition-logo metallic-text">
            Independence
          </span>

        </nav>
      </header>

      {/* Main content */}

      <main className="max-w-5xl mx-auto px-6 py-16 litkit-midnight">

        <h1 className="section-title font-serif text-5xl md:text-6xl mb-5">
          {section.title}
        </h1>

        <p className="text-[#846b50] text-lg">
          {section.description}
        </p>

        <div className="border-t border-[#d7c8b3] my-10" />

        {/* Section modules */}

        <Suspense
          fallback={
            <div
              role="status"
              className="py-12 text-center opacity-70"
            >
              Loading section…
            </div>
          }
        >

          {section.number === '01' ? (
            <PlotExplorer />
          ) : section.number === '02' ? (
            <CharacterExplorer />
          ) : section.number === '03' ? (
            <HistoryTimeline />
          ) : section.number === '04' ? (
            <ThemeExplorer />
          ) : section.number === '05' ? (
            <ContextExplorer />
          ) : section.number === '06' ? (
            <RevisionCentre />
          ) : (
            <div className="bg-[#fffaf1] border border-[#dfd2bf] rounded-lg p-12 text-center">

              <p className="font-serif text-2xl mb-3">
                A new chapter awaits.
              </p>

              <p className="text-sm text-[#846b50]">
                This section is currently under development.
              </p>

            </div>
          )}

        </Suspense>

      </main>

      <ProjectCredit />
    </div>
  )
}
