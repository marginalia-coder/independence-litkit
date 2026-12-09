
import { useState } from 'react'
import SectionPage from './components/SectionPage'

import {
  BookOpen,
  Users,
  Landmark,
  Layers,
  Feather,
  Brain,
  ArrowUpRight
} from 'lucide-react'

const sections = [
  {
    number: '01',
    title: 'The Story',
    description: 'Explore the narrative and its defining moments.',
    icon: BookOpen,
  },
  {
    number: '02',
    title: 'The Characters',
    description: 'Discover the people, relationships and conflicts.',
    icon: Users,
  },
  {
    number: '03',
    title: 'The History',
    description: 'Situate the novel within independence and Partition.',
    icon: Landmark,
  },
  {
    number: '04',
    title: 'The Themes',
    description: 'Uncover recurring ideas, symbols and motifs.',
    icon: Layers,
  },
  {
    number: '05',
    title: 'Literary Analysis',
    description: 'Explore critical perspectives and theoretical frameworks.',
    icon: Feather,
  },
  {
    number: '06',
    title: 'Test Yourself',
    description: 'Revisit the novel through quizzes and flashcards.',
    icon: Brain,
  },
]

export default function App() {
  const [activeSection, setActiveSection] = useState(null)

  if (activeSection) {
    return (
      <SectionPage
        section={activeSection}
        onBack={() => setActiveSection(null)}
      />
    )
  }

  return (
    <div className="min-h-screen bg-[#f5efe3] text-[#493526]">
      <header className="border-b border-[#d7c8b3]">
        <nav className="max-w-6xl mx-auto px-6 py-5 flex justify-between items-center">
          <span className="font-serif text-2xl font-bold">
            LitKit
          </span>
          <span className="text-xs tracking-widest uppercase">
            The Digital Companion
          </span>
        </nav>
      </header>

      <main className="max-w-6xl mx-auto px-6">
        <section className="text-center py-20 md:py-28">
          <p className="uppercase tracking-[0.3em] text-xs text-[#92704b] mb-6">
            Bengal · 1946–1954
          </p>

          <h1 className="font-serif text-6xl md:text-8xl mb-5">
            Independence
          </h1>

          <p className="font-serif italic text-xl text-[#846b50]">
            Chitra Banerjee Divakaruni
          </p>

          <div className="w-16 h-px bg-[#92704b] mx-auto my-8" />

          <p className="font-serif text-2xl">
            Three sisters. Two nations.
            <br />
            Three visions of freedom.
          </p>

          <p className="max-w-xl mx-auto mt-6 text-sm leading-relaxed text-[#846b50]">
            An interactive digital companion exploring narrative,
            history, identity and belonging.
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pb-20">
          {sections.map((section) => {
            const Icon = section.icon

            return (
              <button
                type="button"
                key={section.number}
                onClick={() => setActiveSection(section)}
                className="group text-left cursor-pointer bg-[#fffaf1] border border-[#dfd2bf] rounded-lg p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex justify-between items-center mb-8">
                  <Icon size={28} strokeWidth={1.4} />
                  <span className="text-xs text-[#92704b]">
                    {section.number}
                  </span>
                </div>

                <h2 className="font-serif text-2xl mb-3">
                  {section.title}
                </h2>

                <p className="text-sm leading-relaxed text-[#846b50]">
                  {section.description}
                </p>

                <div className="mt-6 flex justify-end">
                  <ArrowUpRight size={18} />
                </div>
              </button>
            )
          })}
        </section>
      </main>

      <footer className="border-t border-[#d7c8b3] py-8 text-center">
        <p className="text-sm text-[#846b50]">
          An interactive guide to reading Independence by Chitra Banerjee Divakaruni.
        </p>
        <p className="text-xs mt-2 text-[#92704b]">
          marginalia-coder / independence-litkit
        </p>
      </footer>
    </div>
  )
}
