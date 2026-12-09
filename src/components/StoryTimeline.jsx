
import { useState } from 'react'
import {
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  Lock,
  Feather
} from 'lucide-react'
import events from '../data/story.json'

export default function StoryTimeline() {
  const [showSpoilers, setShowSpoilers] = useState(false)
  const [expanded, setExpanded] = useState([1])

  function toggleEvent(id) {
    setExpanded((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    )
  }

  return (
    <div className="space-y-8">

      {/* Spoiler controls */}

      <div className="bg-[#eee4d3] border border-[#dfd2bf]
        rounded-lg p-5 flex flex-wrap items-center
        justify-between gap-4">

        <div className="flex items-center gap-3">
          {showSpoilers ? <Eye size={22} /> : <EyeOff size={22} />}

          <div>
            <p className="font-medium">
              Spoiler protection
            </p>

            <p className="text-sm text-[#846b50]">
              {showSpoilers
                ? 'Major plot developments are visible.'
                : 'Major plot developments are hidden.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowSpoilers(!showSpoilers)}
          aria-pressed={showSpoilers}
          className="cursor-pointer border border-[#92704b]
            rounded-md px-4 py-2 text-sm
            hover:bg-[#d7c8b3] transition-colors"
        >
          {showSpoilers ? 'Hide spoilers' : 'Reveal spoilers'}
        </button>
      </div>

      {/* Timeline controls */}

      <div className="flex justify-end gap-4 text-sm">
        <button
          onClick={() => setExpanded(events.map((event) => event.id))}
          className="cursor-pointer text-[#846b50] hover:underline"
        >
          Expand all
        </button>

        <button
          onClick={() => setExpanded([])}
          className="cursor-pointer text-[#846b50] hover:underline"
        >
          Collapse all
        </button>
      </div>

      {/* Narrative timeline */}

      <div className="relative border-l border-[#c6b395]
        ml-3 md:ml-5 space-y-8">

        {events.map((event) => {
          const isExpanded = expanded.includes(event.id)
          const isHidden = event.spoiler && !showSpoilers

          return (
            <div key={event.id} className="relative pl-7 md:pl-10">

              {/* Timeline marker */}

              <div className="absolute -left-[7px] top-1
                w-3.5 h-3.5 rounded-full
                bg-[#92704b] ring-4 ring-[#f5efe3]"
              />

              <p className="text-xs uppercase tracking-widest
                text-[#92704b] mb-3">
                {event.period}
              </p>

              <article className="bg-[#fffaf1]
                border border-[#dfd2bf] rounded-lg overflow-hidden">

                <button
                  type="button"
                  onClick={() => toggleEvent(event.id)}
                  aria-expanded={isExpanded}
                  className="w-full cursor-pointer text-left
                    flex items-center justify-between gap-4
                    p-5 md:p-6 hover:bg-[#eee4d3]
                    transition-colors"
                >
                  <h2 className="font-serif text-xl md:text-2xl">
                    {isHidden
                      ? 'Hidden plot development'
                      : event.title}
                  </h2>

                  {isExpanded
                    ? <ChevronUp size={20} />
                    : <ChevronDown size={20} />}
                </button>

                {isExpanded && (
                  <div className="border-t border-[#dfd2bf]
                    p-5 md:p-6">

                    {isHidden ? (
                      <div className="flex items-center gap-3
                        text-[#846b50]">
                        <Lock size={18} />
                        <p className="text-sm">
                          Enable spoilers to explore this event.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-6">

                        <p className="leading-relaxed">
                          {event.summary}
                        </p>

                        <div className="bg-[#f5efe3]
                          border-l-4 border-[#92704b]
                          rounded-r-md p-5">

                          <h3 className="flex items-center gap-2
                            text-xs uppercase tracking-widest
                            text-[#92704b] mb-3">
                            <Feather size={16} />
                            Literary significance
                          </h3>

                          <p className="leading-relaxed">
                            {event.significance}
                          </p>
                        </div>

                        <div>
                          <h3 className="text-xs uppercase
                            tracking-widest text-[#92704b] mb-3">
                            Characters involved
                          </h3>

                          <p className="text-sm">
                            {event.characters.join(' · ')}
                          </p>
                        </div>

                        <div>
                          <h3 className="text-xs uppercase
                            tracking-widest text-[#92704b] mb-3">
                            Associated themes
                          </h3>

                          <div className="flex flex-wrap gap-2">
                            {event.themes.map((theme) => (
                              <span
                                key={theme}
                                className="bg-[#eee4d3]
                                  rounded-full px-3 py-1 text-sm"
                              >
                                {theme}
                              </span>
                            ))}
                          </div>
                        </div>

                      </div>
                    )}
                  </div>
                )}
              </article>
            </div>
          )
        })}
      </div>

      <p className="text-xs italic text-[#846b50] text-center">
        A thematic narrative chronology
      </p>
    </div>
  )
}
