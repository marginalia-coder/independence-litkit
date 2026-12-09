
import { useState } from 'react'
import {
  Landmark,
  BookOpen,
  ExternalLink,
  Feather
} from 'lucide-react'
import events from '../data/history.json'

const filters = [
  { id: 'all', label: 'All events' },
  { id: 'history', label: 'History' },
  { id: 'fiction', label: 'Fiction' }
]

export default function HistoryTimeline() {
  const [filter, setFilter] = useState('all')

  const visibleEvents = events.filter(
    (event) => filter === 'all' || event.type === filter
  )

  return (
    <div className="space-y-8">

      {/* Introduction */}

      <div className="bg-[#eee4d3] border border-[#dfd2bf]
        rounded-lg p-6">

        <h2 className="font-serif text-2xl mb-3">
          Where history meets fiction
        </h2>

        <p className="text-sm leading-relaxed text-[#846b50]">
          Independence situates the fictional lives of three
          sisters within the historical transformations of
          twentieth-century Bengal. This timeline distinguishes
          documented historical events from fictional experiences
          and explores the relationship between them.
        </p>
      </div>

      {/* Filters */}

      <div className="flex flex-wrap gap-2">
        {filters.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setFilter(item.id)}
            aria-pressed={filter === item.id}
            className={`cursor-pointer px-5 py-2.5
              rounded-md border text-sm transition-colors
              ${
                filter === item.id
                  ? 'bg-[#493526] text-[#fffaf1] border-[#493526]'
                  : 'bg-[#fffaf1] border-[#dfd2bf] hover:bg-[#eee4d3]'
              }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Legend */}

      <div className="flex flex-wrap gap-6 text-sm">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#56766b]" />
          Documented history
        </div>

        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#ac7750]" />
          Fictional narrative
        </div>
      </div>

      <p className="text-xs text-[#846b50]">
        Showing {visibleEvents.length} of {events.length} entries
      </p>

      {/* Timeline */}

      <div className="relative border-l border-[#c6b395]
        ml-3 md:ml-5 space-y-8">

        {visibleEvents.map((event) => {
          const isHistory = event.type === 'history'
          const Icon = isHistory ? Landmark : BookOpen

          return (
            <div
              key={event.id}
              className="relative pl-7 md:pl-10"
            >

              {/* Timeline marker */}

              <div
                className={`absolute -left-[7px] top-1
                  w-3.5 h-3.5 rounded-full
                  ring-4 ring-[#f5efe3]
                  ${
                    isHistory
                      ? 'bg-[#56766b]'
                      : 'bg-[#ac7750]'
                  }`}
              />

              <p className="text-xs uppercase tracking-widest
                text-[#92704b] mb-3">
                {event.period}
              </p>

              <article className="bg-[#fffaf1]
                border border-[#dfd2bf] rounded-lg p-6">

                <div
                  className={`flex items-center gap-2
                    text-xs uppercase tracking-widest mb-4
                    ${
                      isHistory
                        ? 'text-[#56766b]'
                        : 'text-[#ac7750]'
                    }`}
                >
                  <Icon size={16} />

                  {isHistory
                    ? 'Historical event'
                    : 'Fictional narrative'}
                </div>

                <h2 className="font-serif text-2xl md:text-3xl mb-4">
                  {event.title}
                </h2>

                <p className="leading-relaxed">
                  {event.description}
                </p>

                {/* Literary connection */}

                <div className="mt-6 bg-[#f5efe3]
                  rounded-md p-5">

                  <h3 className="flex items-center gap-2
                    text-xs uppercase tracking-widest
                    text-[#92704b] mb-3">
                    <Feather size={16} />

                    {isHistory
                      ? 'Connection to the novel'
                      : 'Literary significance'}
                  </h3>

                  <p className="text-sm leading-relaxed">
                    {event.connection}
                  </p>
                </div>

                {/* Historical source */}

                {event.source && (
                  <div className="mt-5 border-t
                    border-[#dfd2bf] pt-4">

                    <p className="text-xs uppercase
                      tracking-widest text-[#92704b] mb-2">
                      Further reading
                    </p>

                    <a
                      href={event.source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2
                        text-sm text-[#56766b] hover:underline"
                    >
                      {event.source.name}
                      <ExternalLink size={14} />
                    </a>
                  </div>
                )}
              </article>
            </div>
          )
        })}
      </div>

      {/* Methodological note */}

      <div className="border-t border-[#d7c8b3] pt-6">
        <h3 className="font-serif text-xl mb-3">
          A note on history and fiction
        </h3>

        <p className="text-sm leading-relaxed text-[#846b50]">
          Historical entries describe real-world events.
          Fictional entries describe selected narrative
          developments and their interpretation. Their placement
          alongside historical events is intended to facilitate
          contextual reading, not to suggest that fictional
          characters constitute historical evidence.
        </p>
      </div>
    </div>
  )
}
