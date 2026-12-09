
import { useState } from 'react'
import { Users, Feather, BookOpen } from 'lucide-react'
import characters from '../data/characters.json'

export default function CharacterExplorer() {
  const [selectedId, setSelectedId] = useState(characters[0].id)

  const character = characters.find(
    (person) => person.id === selectedId
  )

  return (
    <div className="space-y-8">

      {/* Character selection */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {characters.map((person) => (
          <button
            key={person.id}
            type="button"
            onClick={() => setSelectedId(person.id)}
            aria-pressed={selectedId === person.id}
            className={`cursor-pointer rounded-lg border p-6
              text-center transition-all duration-200
              ${
                selectedId === person.id
                  ? 'bg-[#e5d7c0] border-[#92704b]'
                  : 'bg-[#fffaf1] border-[#dfd2bf] hover:bg-[#eee4d3]'
              }`}
          >
            <div className="w-16 h-16 rounded-full bg-[#d7c8b3]
              flex items-center justify-center mx-auto mb-4">
              <span className="font-serif text-3xl">
                {person.initial}
              </span>
            </div>

            <h2 className="font-serif text-2xl">
              {person.name}
            </h2>

            <p className="text-xs text-[#846b50] mt-2">
              {person.subtitle}
            </p>
          </button>
        ))}
      </div>

      {/* Selected character profile */}

      <article className="bg-[#fffaf1] border border-[#dfd2bf]
        rounded-lg p-6 md:p-10">

        <p className="text-xs uppercase tracking-widest
          text-[#92704b] mb-3">
          {character.role}
        </p>

        <h2 className="font-serif text-5xl mb-3">
          {character.name}
        </h2>

        <p className="font-serif italic text-xl text-[#846b50]">
          {character.subtitle}
        </p>

        <p className="leading-relaxed mt-6">
          {character.description}
        </p>

        <div className="border-t border-[#dfd2bf] my-8" />

        {/* Motivation and conflict */}

        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-xs uppercase tracking-widest
              text-[#92704b] mb-3">
              Motivation
            </h3>
            <p>{character.motivation}</p>
          </div>

          <div>
            <h3 className="text-xs uppercase tracking-widest
              text-[#92704b] mb-3">
              Central conflict
            </h3>
            <p>{character.conflict}</p>
          </div>
        </div>

        {/* Themes */}

        <div className="mt-8">
          <h3 className="text-xs uppercase tracking-widest
            text-[#92704b] mb-4">
            Associated themes
          </h3>

          <div className="flex flex-wrap gap-2">
            {character.themes.map((theme) => (
              <span
                key={theme}
                className="bg-[#eee4d3] rounded-full
                  px-4 py-2 text-sm"
              >
                {theme}
              </span>
            ))}
          </div>
        </div>

        <div className="border-t border-[#dfd2bf] my-8" />

        {/* Relationships */}

        <div>
          <h3 className="flex items-center gap-2
            font-serif text-2xl mb-5">
            <Users size={20} />
            Relationships
          </h3>

          <div className="space-y-3">
            {character.relationships.map((relation) => (
              <div
                key={relation.character}
                className="bg-[#f5efe3] rounded-md p-4
                  flex flex-col sm:flex-row
                  sm:justify-between gap-2"
              >
                <span className="font-medium">
                  {relation.character}
                </span>

                <span className="text-sm text-[#846b50]">
                  {relation.relationship}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-[#dfd2bf] my-8" />

        {/* Literary analysis */}

        <div>
          <h3 className="flex items-center gap-2
            font-serif text-2xl mb-4">
            <Feather size={20} />
            Literary significance
          </h3>

          <p className="leading-relaxed">
            {character.analysis}
          </p>
        </div>

        {/* Critical thinking */}

        <div className="mt-8 bg-[#eee4d3]
          border-l-4 border-[#92704b] rounded-r-md p-6">

          <h3 className="flex items-center gap-2
            text-xs uppercase tracking-widest
            text-[#92704b] mb-3">
            <BookOpen size={16} />
            Critical reflection
          </h3>

          <p className="font-serif italic text-xl">
            {character.question}
          </p>
        </div>

      </article>
    </div>
  )
}
