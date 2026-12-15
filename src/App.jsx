
import { useState, useEffect } from 'react'
import SectionPage from './components/SectionPage'
import HomePage from './components/HomePage'
import Mascot from './components/Mascot'
import { isSameHashActivation } from './utils/hashNavigation.js'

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
    title: 'Characters',
    description: 'Get to know the people, relationships and conflicts.',
    icon: Users,
  },
  {
    number: '03',
    slug: 'history',
    title: 'History',
    description: 'Situate the novel within independence and Partition.',
    icon: Landmark,
  },
  {
    number: '04',
    slug: 'themes',
    title: 'Themes',
    description: 'Explore recurring ideas, symbols and motifs.',
    icon: Layers,
  },
  {
    number: '05',
    slug: 'context',
    title: 'Context',
    description: 'Explore the author, inspirations and literary world behind the novel.',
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

function getSectionFromURL(hash) {
  const slug = hash
    .replace(/^#\/?/, '')
    .split('?')[0]
    .replace(/\/$/, '')

  return sections.find(section =>
    section.slug === slug
  ) || null
}

export default function App() {
  const [route, setRoute] = useState(() => window.location.hash)
  const [navigationEpoch, setNavigationEpoch] = useState(0)
  const activeSection = getSectionFromURL(route)

  // Respond to URL changes, including browser
  // back and forward navigation.

  useEffect(() => {
    function handleHashChange() {
      setRoute(window.location.hash)
      window.scrollTo(0, 0)
    }

    function handleSameHashClick(event) {
      if (!isSameHashActivation(event, window.location)) return
      event.preventDefault()
      setNavigationEpoch(epoch => epoch + 1)
      window.scrollTo(0, 0)
    }

    document.addEventListener('click', handleSameHashClick)
    window.addEventListener(
      'hashchange',
      handleHashChange
    )

    return () => {
      document.removeEventListener('click', handleSameHashClick)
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
          key={`${route}:${navigationEpoch}`}
          section={activeSection}
          onBack={navigateHome}
        />
      ) : (
        <HomePage
          sections={sections}
          onSelect={navigateToSection}
        />
      )}

      <Mascot route={route} />
    </>
  )
}
