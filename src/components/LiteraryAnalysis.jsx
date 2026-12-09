
import { useState } from 'react'
import {
  Feather,
  BookOpen,
  Library,
  PenLine,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Copy,
  Check
} from 'lucide-react'
import data from '../data/analysis.json'

const tabs = [
  { id: 'lenses', label: 'Critical Lenses', icon: Feather },
  { id: 'techniques', label: 'Narrative Techniques', icon: BookOpen },
  { id: 'scholarship', label: 'Reading List', icon: Library },
  { id: 'essays', label: 'Essay Workshop', icon: PenLine }
]

function Field({ title, children }) {
  return (
    <div>
      <h3 className="text-xs uppercase tracking-widest
        text-[#92704b] mb-3">
        {title}
      </h3>
      <div className="leading-relaxed text-sm">
        {children}
      </div>
    </div>
  )
}

function Tags({ items }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <span
          key={item}
          className="bg-[#eee4d3] rounded-full
            px-4 py-2 text-sm"
        >
          {item}
        </span>
      ))}
    </div>
  )
}

function Reflection({ title, children }) {
  return (
    <div className="bg-[#eee4d3] border-l-4
      border-[#92704b] rounded-r-md p-5">

      <h3 className="text-xs uppercase tracking-widest
        text-[#92704b] mb-3">
        {title}
      </h3>

      <p className="font-serif text-xl leading-relaxed">
        {children}
      </p>
    </div>
  )
}

export default function LiteraryAnalysis() {
  const [activeTab, setActiveTab] = useState('lenses')
  const [expanded, setExpanded] = useState('feminist')
  const [copied, setCopied] = useState(null)

  function changeTab(id) {
    setActiveTab(id)
    setExpanded(data[id][0]?.id || null)
    setCopied(null)
  }

  function openReference(id) {
    setActiveTab('scholarship')
    setExpanded(id)
    setCopied(null)
  }

  async function copyCitation(item) {
    const citation =
      `${item.author} (${item.year}). ` +
      `${item.title}. ${item.publisher}.`

    try {
      await navigator.clipboard.writeText(citation)
      setCopied(item.id)
    } catch {
      setCopied(null)
      window.alert('Unable to copy. Please copy the citation manually.')
    }
  }

  return (
    <div className="space-y-8">

      {/* Introduction */}

      <div className="bg-[#eee4d3] border border-[#dfd2bf]
        rounded-lg p-6">

        <h2 className="font-serif text-2xl mb-3">
          From reading to interpretation
        </h2>

        <p className="text-sm leading-relaxed text-[#846b50]">
          Explore theoretical frameworks, narrative techniques
          and relevant scholarship. Develop your own
          interpretations through guided close-reading
          exercises and essay questions.
        </p>
      </div>

      {/* Navigation tabs */}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {tabs.map((tab) => {
          const Icon = tab.icon

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => changeTab(tab.id)}
              aria-pressed={activeTab === tab.id}
              className={`cursor-pointer rounded-lg border
                p-4 flex flex-col items-center gap-3
                text-sm transition-colors
                ${
                  activeTab === tab.id
                    ? 'bg-[#493526] text-[#fffaf1] border-[#493526]'
                    : 'bg-[#fffaf1] border-[#dfd2bf] hover:bg-[#eee4d3]'
                }`}
            >
              <Icon size={22} strokeWidth={1.5} />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Expandable content cards */}

      <div className="space-y-4">
        {data[activeTab].map((item) => {
          const isExpanded = expanded === item.id

          return (
            <article
              key={item.id}
              className="bg-[#fffaf1] border border-[#dfd2bf]
                rounded-lg overflow-hidden"
            >
              <button
                type="button"
                onClick={() =>
                  setExpanded(isExpanded ? null : item.id)
                }
                aria-expanded={isExpanded}
                className="w-full cursor-pointer text-left
                  p-6 flex items-center justify-between
                  gap-4 hover:bg-[#eee4d3] transition-colors"
              >
                <div>
                  <h2 className="font-serif text-2xl">
                    {activeTab === 'scholarship'
                      ? item.author
                      : item.title}
                  </h2>

                  <p className="text-sm text-[#846b50] mt-2">
                    {activeTab === 'scholarship'
                      ? `${item.title} (${item.year})`
                      : item.subtitle || item.question}
                  </p>
                </div>

                <div className="shrink-0">
                  {isExpanded
                    ? <ChevronUp size={20} />
                    : <ChevronDown size={20} />}
                </div>
              </button>

              {isExpanded && (
                <div className="border-t border-[#dfd2bf]
                  p-6 md:p-8 space-y-7">

                  {/* Critical lenses */}

                  {activeTab === 'lenses' && (
                    <>
                      <Field title="Theoretical framework">
                        {item.framework}
                      </Field>

                      <Field title="Application to the novel">
                        {item.application}
                      </Field>

                      <Field title="Key concepts">
                        <Tags items={item.concepts} />
                      </Field>

                      <Field title="Close-reading strategy">
                        {item.readingStrategy}
                      </Field>

                      <Reflection title="Critical question">
                        {item.question}
                      </Reflection>

                      <Field title="Suggested scholarship">
                        <div className="space-y-2">
                          {item.references.map((id) => {
                            const reference =
                              data.scholarship.find(
                                (entry) => entry.id === id
                              )

                            if (!reference) return null

                            return (
                              <button
                                key={id}
                                type="button"
                                onClick={() => openReference(id)}
                                className="block cursor-pointer
                                  text-left text-[#56766b]
                                  hover:underline"
                              >
                                {reference.author}
                                {' '}({reference.year})
                                {' — '}{reference.title}
                              </button>
                            )
                          })}
                        </div>
                      </Field>
                    </>
                  )}

                  {/* Narrative techniques */}

                  {activeTab === 'techniques' && (
                    <>
                      <Field title="Definition">
                        {item.definition}
                      </Field>

                      <Field title="Application to the novel">
                        {item.application}
                      </Field>

                      <Field title="Literary effect">
                        {item.effect}
                      </Field>

                      <Reflection title="Close-reading exercise">
                        {item.task}
                      </Reflection>
                    </>
                  )}

                  {/* Reading list */}

                  {activeTab === 'scholarship' && (
                    <>
                      <Field title="Bibliographic information">
                        <p>{item.author} ({item.year}).</p>

                        <p className="italic">
                          {item.title}.
                        </p>

                        <p>{item.publisher}.</p>
                      </Field>

                      <Field title="Research area">
                        <Tags items={[item.category]} />
                      </Field>

                      <Field title="Relevance to the novel">
                        {item.relevance}
                      </Field>

                      <div className="flex flex-wrap gap-3">
                        <a
                          href={
                            'https://scholar.google.com/scholar?q=' +
                            encodeURIComponent(
                              item.author + ' ' + item.title
                            )
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2
                            border border-[#dfd2bf] rounded-md
                            px-4 py-2 text-sm hover:bg-[#eee4d3]"
                        >
                          Find on Google Scholar
                          <ExternalLink size={15} />
                        </a>

                        <button
                          type="button"
                          onClick={() => copyCitation(item)}
                          className="cursor-pointer inline-flex
                            items-center gap-2 border
                            border-[#dfd2bf] rounded-md
                            px-4 py-2 text-sm hover:bg-[#eee4d3]"
                        >
                          {copied === item.id
                            ? <Check size={15} />
                            : <Copy size={15} />}

                          {copied === item.id
                            ? 'Copied'
                            : 'Copy reference'}
                        </button>
                      </div>
                    </>
                  )}

                  {/* Essay workshop */}

                  {activeTab === 'essays' && (
                    <>
                      <Reflection title="Essay question">
                        {item.question}
                      </Reflection>

                      <Field title="Potential argument">
                        {item.argument}
                      </Field>

                      <Field title="Theoretical approach">
                        {item.lens}
                      </Field>

                      <Field title="Relevant characters">
                        <Tags items={item.characters} />
                      </Field>

                      <Field title="Textual evidence to investigate">
                        <ul className="list-disc pl-5 space-y-2">
                          {item.evidence.map((entry) => (
                            <li key={entry}>{entry}</li>
                          ))}
                        </ul>
                      </Field>

                      <Field title="Suggested essay structure">
                        <div className="space-y-3">
                          {item.outline.map((step, index) => (
                            <div
                              key={step}
                              className="bg-[#f5efe3] rounded-md
                                p-4 flex items-start gap-4"
                            >
                              <span className="font-serif
                                text-xl text-[#92704b]">
                                0{index + 1}
                              </span>

                              <p>{step}</p>
                            </div>
                          ))}
                        </div>
                      </Field>
                    </>
                  )}

                </div>
              )}
            </article>
          )
        })}
      </div>

      {/* Academic transparency */}

      <div className="border-t border-[#d7c8b3] pt-6">
        <h3 className="font-serif text-xl mb-3">
          A note on interpretation
        </h3>

        <p className="text-sm leading-relaxed text-[#846b50]">
          The theoretical frameworks and scholarly works
          presented here provide starting points for independent
          literary analysis. Their application to Independence
          represents suggested interpretations rather than
          established scholarly consensus. Readers should
          substantiate their arguments through close reading
          of the primary text and consultation of the
          original academic sources.
        </p>
      </div>
    </div>
  )
}
