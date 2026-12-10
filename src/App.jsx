
import { useState } from 'react'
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

  return (
    <>
      {activeSection ? (
        <SectionPage
          section={activeSection}
          onBack={() => setActiveSection(null)}
        />
      ) : (
        <ExhibitionHome
          sections={sections}
          onSelect={setActiveSection}
        />
      )}

      <Mascot />
    </>
  )
}
