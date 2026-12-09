
import { useState } from 'react'
import {
  Flag,
  Users,
  Landmark,
  HeartHandshake,
  Map,
  Heart,
  GraduationCap,
  Scissors,
  Feather,
  ArrowUpRight,
  ArrowDown,
  X
} from 'lucide-react'
import themes from '../data/themes.json'

const icons = {
  flag: Flag,
  users: Users,
  landmark: Landmark,
  'heart-handshake': HeartHandshake,
  map: Map,
  heart: Heart,
  'graduation-cap': GraduationCap,
  scissors: Scissors
}

const categories = [
  'All',
  'Political',
  'Social',
  'Relational',
  'Motifs'
]

export default function ThemeExplorer() {
  const [category, setCategory] = useState('All')
  const [selectedId, setSelectedId] = useState(null)

  const visibleThemes = themes.filter(
    (theme) =>
      category === 'All' || theme.category === category
  )

  const selected = themes.find(
    (theme) => theme.id === selectedId
  )

  function changeCategory(value) {
    setCategory(value)
    setSelectedId(null)
  }

  function openRelatedTheme(id) {
    setCategory('All')
    setSelectedId(id)
  }

  return (
    <div className="space-y-8">

      {/* Introduction */}

      <div className="bg-[#eee4d3] border border-[#dfd2bf]
        rounded-lg p-6">

        <h2 className="font-serif text-2xl mb-3">
          Reading between the lines
        </h2>

        <p className="text-sm leading-relaxed text-[#846b50]">
          Explore the recurring ideas, tensions and motifs
          that connect the novel's characters, narrative
          developments and historical contexts.
        </p>
      </div>

      {/* Category filters */}

      <div className="flex flex-wrap gap-2">
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => changeCategory(item)}
            aria-pressed={category === item}
            className={`cursor-pointer px-4 py-2.5
              rounded-md border text-sm transition-colors
              ${
                category === item
                  ? 'bg-[#493526] text-[#fffaf1] border-[#493526]'
                  : 'bg-[#fffaf1] border-[#dfd2bf] hover:bg-[#eee4d3]'
              }`}
          >
            {item}
          </button>
        ))}
      </div>

      <p className="text-xs text-[#846b50]">
        Showing {visibleThemes.length} of {themes.length} themes
      </p>

      {/* Theme cards */}

      <div className="grid sm:grid-cols-2 gap-4">
        {visibleThemes.map((theme) => {
          const Icon = icons[theme.icon] || Feather
          const isSelected = selectedId === theme.id

          return (
            <button
              key={theme.id}
              type="button"
              onClick={() =>
                setSelectedId(isSelected ? null : theme.id)
              }
              aria-pressed={isSelected}
              className={`cursor-pointer text-left
                border rounded-lg p-6 transition-all
                ${
                  isSelected
                    ? 'bg-[#e5d7c0] border-[#92704b]'
                    : 'bg-[#fffaf1] border-[#dfd2bf] hover:bg-[#eee4d3]'
                }`}
            >
              <div className="flex items-center
                justify-between mb-5">

                <Icon size={26} strokeWidth={1.5} />

                <span className="text-xs uppercase
                  tracking-widest text-[#92704b]">
                  {theme.category}
                </span>
              </div>

              <h2 className="font-serif text-2xl mb-3">
                {theme.title}
              </h2>

              <p className="text-sm leading-relaxed
                text-[#846b50]">
                {theme.description}
              </p>

              <div className="flex justify-end mt-4">
                <ArrowDown size={18} />
              </div>
            </button>
          )
        })}
      </div>

      {/* Selected theme */}

      {selected ? (
        <article className="bg-[#fffaf1] border
          border-[#dfd2bf] rounded-lg p-6 md:p-10">

          <div className="flex justify-between
            items-start gap-4">

            <div>
              <p className="text-xs uppercase tracking-widest
                text-[#92704b] mb-3">
                {selected.category}
              </p>

              <h2 className="font-serif text-4xl mb-4">
                {selected.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label="Close theme details"
              className="cursor-pointer hover:opacity-60"
            >
              <X size={22} />
            </button>
          </div>

          {/* Interpretation */}

          <p className="leading-relaxed">
            {selected.analysis}
          </p>

          <div className="border-t border-[#dfd2bf] my-8" />

          {/* Characters */}

          <h3 className="text-xs uppercase tracking-widest
            text-[#92704b] mb-4">
            Associated characters
          </h3>

          <div className="flex flex-wrap gap-2">
            {selected.characters.map((character) => (
              <span
                key={character}
                className="bg-[#eee4d3] rounded-full
                  px-4 py-2 text-sm"
              >
                {character}
              </span>
            ))}
          </div>

          {/* Narrative connections */}

          <h3 className="font-serif text-2xl mt-8 mb-4">
            Narrative connections
          </h3>

          <div className="space-y-3">
            {selected.narrativeConnections.map((item, index) => (
              <div
                key={item}
                className="flex items-start gap-4
                  bg-[#f5efe3] rounded-md p-4"
              >
                <span className="text-sm text-[#92704b]">
                  0{index + 1}
                </span>

                <p className="text-sm">{item}</p>
              </div>
            ))}
          </div>

          {/* Related themes */}

          <h3 className="font-serif text-2xl mt-8 mb-4">
            Explore related themes
          </h3>

          <div className="flex flex-wrap gap-2">
            {selected.relatedThemes.map((id) => {
              const related = themes.find(
                (theme) => theme.id === id
              )

              if (!related) return null

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => openRelatedTheme(id)}
                  className="cursor-pointer inline-flex
                    items-center gap-2 border border-[#dfd2bf]
                    rounded-full px-4 py-2 text-sm
                    hover:bg-[#eee4d3]"
                >
                  {related.title}
                  <ArrowUpRight size={14} />
                </button>
              )
            })}
          </div>

          <div className="border-t border-[#dfd2bf] my-8" />

          {/* Essay argument */}

          <div className="bg-[#f5efe3] rounded-md p-6">
            <h3 className="flex items-center gap-2
              text-xs uppercase tracking-widest
              text-[#92704b] mb-4">
              <Feather size={16} />
              Key Takeaway
            </h3>

            <p className="font-serif text-xl leading-relaxed">
              {selected.argument}
            </p>
          </div>

          {/* Critical reflection */}

          <div className="mt-6 bg-[#eee4d3]
            border-l-4 border-[#92704b]
            rounded-r-md p-6">

            <h3 className="text-xs uppercase tracking-widest
              text-[#92704b] mb-3">
              Critical reflection
            </h3>

            <p className="font-serif italic text-xl">
              {selected.question}
            </p>
          </div>
        </article>
      ) : (
        <p className="text-sm italic text-center
          text-[#846b50] py-4">
          Select a theme to explore its literary significance.
        </p>
      )}
    </div>
  )
}
