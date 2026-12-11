
import { useState, useEffect } from 'react'
import SectionPage from './components/SectionPage'
import ExhibitionHome from './components/ExhibitionHome'
import Mascot from './components/Mascot'

import {
  BookOpen,
  Users,
  Landmark,
  Layers,
  Feather,
  Brain,
} from 'lucide-react'

const sections = [
  {
    number: '01',
    slug: 'plot',
    title: 'Plot',
    description: 'Explore the narrative and its defining moments.',
    icon: BookOpen,
  },
  {
    number: '02',
    slug: 'characters',
    title: 'The Characters',
    description: 'Discover the people, relationships and conflicts.',
    icon: Users,
  },
  {
    number: '03',
    slug: 'history',
    title: 'The History',
    description: 'Situate the novel within independence and Partition.',
    icon: Landmark,
  },
  {
    number: '04',
    slug: 'themes',
    title: 'The Themes',
    description: 'Uncover recurring ideas, symbols and motifs.',
    icon: Layers,
  },
  {
    number: '05',
    slug: 'literary-analysis',
    title: 'Literary Analysis',
    description: 'Explore critical perspectives and theoretical frameworks.',
    icon: Feather,
  },
  {
    number: '06',
    slug: 'test-yourself',
    title: 'Test Yourself',
    description: 'Revisit the novel through quizzes and flashcards.',
    icon: Brain,
  },
]

// Determine the active section from the URL.

function getSectionFromURL() {
  const slug = window.location.hash
    .replace(/^#\/?/, '')
    .replace(/\/$/, '')

  return sections.find(section =>
    section.slug === slug
  ) || null
}

export default function App() {
  const [activeSection, setActiveSection] = useState(
    getSectionFromURL
  )

  // Respond to URL changes, including browser
  // back and forward navigation.

  useEffect(() => {
    function handleHashChange() {
      setActiveSection(getSectionFromURL())
      window.scrollTo(0, 0)
    }

    window.addEventListener(
      'hashchange',
      handleHashChange
    )

    return () => {
      window.removeEventListener(
        'hashchange',
        handleHashChange
      )
    }
  }, [])

  // Navigate to a module.

  function navigateToSection(section) {
    window.location.hash = `/${section.slug}`
  }

  // Navigate back to the homepage.

  function navigateHome() {
    window.location.hash = '/'
  }

  return (
    <>
      {activeSection ? (
        <SectionPage
          key={activeSection.slug}
          section={activeSection}
          onBack={navigateHome}
        />
      ) : (
        <ExhibitionHome
          sections={sections}
          onSelect={navigateToSection}
        />
      )}

      <Mascot />
    </>
  )
}
