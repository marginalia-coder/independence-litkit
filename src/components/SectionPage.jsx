
import { ArrowLeft } from 'lucide-react'
import CharacterExplorer from './CharacterExplorer'
import StoryTimeline from './StoryTimeline'
import HistoryTimeline from './HistoryTimeline'
import ThemeExplorer from './ThemeExplorer'
import LiteraryAnalysis from './LiteraryAnalysis'
import RevisionCentre from './RevisionCentre'

export default function SectionPage({ section, onBack }) {
  const Icon = section.icon

  return (
    <div className="min-h-screen bg-[#f5efe3] text-[#493526]">

      {/* Header */}

      <header className="border-b border-[#d7c8b3]">
        <nav className="max-w-6xl mx-auto px-6 py-5 flex justify-between items-center">

          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 hover:opacity-60 cursor-pointer"
          >
            <ArrowLeft size={18} />
            <span className="font-serif text-xl">LitKit</span>
          </button>

          <span className="text-xs uppercase tracking-widest">
            Independence
          </span>

        </nav>
      </header>

      {/* Main content */}

      <main className="max-w-5xl mx-auto px-6 py-16">

        {/* Section heading */}

        <div className="flex items-center gap-3 mb-5 text-[#92704b]">
          <Icon size={24} strokeWidth={1.5} />

          <span className="text-xs uppercase tracking-widest">
            Section {section.number}
          </span>
        </div>

        <h1 className="font-serif text-5xl md:text-6xl mb-5">
          {section.title}
        </h1>

        <p className="text-[#846b50] text-lg">
          {section.description}
        </p>

        <div className="border-t border-[#d7c8b3] my-10" />

        {/* Section modules */}

        {section.number === '01' ? (
          <StoryTimeline />
        ) : section.number === '02' ? (
          <CharacterExplorer />
        ) : section.number === '03' ? (
          <HistoryTimeline />
        ) : section.number === '04' ? (
          <ThemeExplorer />
        ) : section.number === '05' ? (
          <LiteraryAnalysis />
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

      </main>

    </div>
  )
}
