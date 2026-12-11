
import { useMemo, useState } from 'react'
import {
    BookOpen,
    Users,
    Network,
    Search,
    ChevronDown,
    ShieldCheck,
    Eye,
    EyeOff,
    MapPin,
    CalendarDays,
    X
} from 'lucide-react'

import { plotParts, plotEvents } from '../data/plot'
import './PlotExplorer.css'
import { searchPlotEvents } from '../utils/plotSearch'

const MODES = [
    {
        id: 'chronology',
        label: 'Narrative Chronology',
        icon: BookOpen,
        description: 'Explore the plot in its original narrative order.'
    },
    {
        id: 'characters',
        label: 'Character Trajectories',
        icon: Users,
        description: 'Trace individual characters across the novel.'
    },
    {
        id: 'threads',
        label: 'Narrative Threads',
        icon: Network,
        description: 'Follow interconnected storylines across the novel.'
    }
]

const normalise = value =>
    String(value ?? '').trim().toLowerCase()

function uniqueLabels(values) {
    const labels = new Map()

    values.forEach(value => {
        const key = normalise(value)

        if (key && !labels.has(key)) {
            const cleaned = value.trim()
            labels.set(
                key,
                cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
            )
        }
    })

    return [...labels.values()].sort((a, b) =>
        a.localeCompare(b)
    )
}

function formatValue(value) {
    return Array.isArray(value)
        ? value.join(', ')
        : value
}

function PlotEvent({ event }) {
    return (
        <details className="plot-event">
            <summary className="plot-event-heading">
                <div className="plot-event-heading-content">
                    <div className="plot-event-meta">
                        <span>
                            <CalendarDays size={13} />
                            {event.period}
                        </span>

                        <span>
                            <MapPin size={13} />
                            {event.location}
                        </span>
                    </div>

                    <h4>{event.title}</h4>

                    <p className="plot-event-perspective">
                        {event.chapter == null
                            ? 'Epilogue'
                            : `Chapter ${event.chapter}`}
                        {' · '}
                        {event.perspective}'s perspective
                    </p>
                </div>

                <ChevronDown
                    size={18}
                    className="plot-chevron"
                />
            </summary>

            <div className="plot-event-body">
                {event.summary}
            </div>
        </details>
    )
}

function ChapterGroup({ chapter, events, expanded }) {
    return (
        <details
            className="plot-chapter"
            open={expanded || undefined}
        >
            <summary className="plot-chapter-heading">
                <span>
                    {chapter == null
                        ? 'Epilogue'
                        : `Chapter ${chapter}`}
                </span>

                <span className="plot-count">
                    {events.length} {events.length === 1 ? 'event' : 'events'}
                </span>

                <ChevronDown
                    size={16}
                    className="plot-chevron"
                />
            </summary>

            <div className="plot-chapter-events">
                {events.map(event => (
                    <PlotEvent key={event.id} event={event} />
                ))}
            </div>
        </details>
    )
}

function PartGroup({ part, events, expanded }) {
    const chapters = [...new Set(
        events.map(event => event.chapter)
    )]

    return (
        <details
            className="plot-part"
            open={expanded || undefined}
        >
            <summary className="plot-part-heading">
                <div>
                    <h3>{part.title}</h3>

                    <p className="plot-part-meta">
                        {formatValue(part.chapters)}
                    </p>
                </div>

                <span className="plot-count">
                    {events.length} {events.length === 1 ? 'event' : 'events'}
                </span>

                <ChevronDown
                    size={20}
                    className="plot-chevron"
                />
            </summary>

            <div className="plot-part-content">
                {part.locations && part.locations.length > 0 && (
                    <p className="plot-part-locations">
                        <MapPin size={15} />
                        {formatValue(part.locations)}
                    </p>
                )}

                {part.description && (
                    <p className="plot-part-description">
                        {part.description}
                    </p>
                )}

                {chapters.map(chapter => (
                    <ChapterGroup
                        key={chapter ?? 'epilogue'}
                        chapter={chapter}
                        events={events.filter(
                            event => event.chapter === chapter
                        )}
                        expanded={expanded}
                    />
                ))}
            </div>
        </details>
    )
}

export default function PlotExplorer() {
    const [mode, setMode] = useState('chronology')
    const [query, setQuery] = useState('')
    const [character, setCharacter] = useState('')
    const [thread, setThread] = useState('')
    const [hideSpoilers, setHideSpoilers] = useState(true)

    const availableEvents = useMemo(() =>
        plotEvents.filter(event =>
            !hideSpoilers || !event.spoiler
        ),
        [hideSpoilers]
    )

    const characters = useMemo(() =>
        uniqueLabels([
            ...availableEvents.flatMap(event => event.characters),
            character
        ]),
        [availableEvents, character]
    )

    const threads = useMemo(() =>
        uniqueLabels([
            ...availableEvents.flatMap(event => event.threads),
            thread
        ]),
        [availableEvents, thread]
    )

    const filteredEvents = useMemo(() => {
        const matchingEvents = searchPlotEvents(
            availableEvents,
            mode === 'chronology' ? query : ''
        )

        return matchingEvents.filter(event => {
            const matchesCharacter =
                !character || event.characters.some(
                    name =>
                        normalise(name) === normalise(character)
                )

            const matchesThread =
                !thread || event.threads.some(
                    name =>
                        normalise(name) === normalise(thread)
                )

            return matchesCharacter && matchesThread
        })
    }, [availableEvents, query, character, thread, mode])

    const activeMode = MODES.find(item => item.id === mode)

    const hasFilters = Boolean(query || character || thread)

    const awaitingSelection =
        (mode === 'characters' && !character) ||
        (mode === 'threads' && !thread)

    function changeMode(nextMode) {
        if (nextMode === mode) return

        setMode(nextMode)
        setQuery('')
        setCharacter('')
        setThread('')
    }

    function clearFilters() {
        setQuery('')
        setCharacter('')
        setThread('')
    }

    function toggleSpoilers() {
        setHideSpoilers(previous => !previous)
    }

    return (
        <div className="plot-explorer">

            <nav
                className="plot-modes"
                aria-label="Plot exploration modes"
            >
                {MODES.map(item => {
                    const Icon = item.icon

                    return (
                        <button
                            key={item.id}
                            type="button"
                            aria-pressed={mode === item.id}
                            className={`plot-mode ${
                                mode === item.id ? 'active' : ''
                            }`}
                            onClick={() => changeMode(item.id)}
                        >
                            <Icon size={20} />
                            <span>{item.label}</span>
                        </button>
                    )
                })}
            </nav>

            <p className="plot-mode-description">
                {activeMode.description}
            </p>

            <div className="plot-toolbar">

                <div
                    className="plot-search"
                    style={{
                        visibility: mode === 'chronology'
                            ? 'visible'
                            : 'hidden'
                    }}
                    aria-hidden={mode !== 'chronology'}
                >
                    <Search size={18} />

                    <input
                        type="search"
                        aria-label="Search plot events"
                        placeholder="Search plot events..."
                        value={query}
                        disabled={mode !== 'chronology'}
                        tabIndex={mode === 'chronology' ? 0 : -1}
                        onChange={event => setQuery(event.target.value)}
                    />
                </div>

                <button
                    type="button"
                    className={`plot-spoiler-toggle ${
                        hideSpoilers ? 'protected' : ''
                    }`}
                    style={{
                        marginLeft: 'auto',
                        justifySelf: 'end'
                    }}
                    aria-pressed={hideSpoilers}
                    onClick={toggleSpoilers}
                >
                    {hideSpoilers
                        ? <EyeOff size={17} />
                        : <Eye size={17} />}

                    {hideSpoilers
                        ? 'Spoilers hidden'
                        : 'Spoilers visible'}
                </button>

                <div className="plot-filters">

                    {mode !== 'threads' && (
                        <label>
                            Character
                            <select
                                value={normalise(character)}
                                onChange={event =>
                                    setCharacter(event.target.value)
                                }
                            >
                                <option value="">
                                    {mode === 'characters'
                                        ? 'Choose a character'
                                        : 'All characters'}
                                </option>

                                {characters.map(name => (
                                    <option
                                        key={name}
                                        value={normalise(name)}
                                    >
                                        {name}
                                    </option>
                                ))}
                            </select>
                        </label>
                    )}

                    {mode !== 'characters' && (
                        <label>
                            Narrative thread
                            <select
                                value={normalise(thread)}
                                onChange={event =>
                                    setThread(event.target.value)
                                }
                            >
                                <option value="">
                                    {mode === 'threads'
                                        ? 'Choose a narrative thread'
                                        : 'All narrative threads'}
                                </option>

                                {threads.map(name => (
                                    <option
                                        key={name}
                                        value={normalise(name)}
                                    >
                                        {name}
                                    </option>
                                ))}
                            </select>
                        </label>
                    )}

                    {hasFilters && (
                        <button
                            type="button"
                            className="plot-clear"
                            onClick={clearFilters}
                        >
                            <X size={15} />
                            Clear filters
                        </button>
                    )}
                </div>
            </div>

            {hideSpoilers && (
                <div className="plot-spoiler-notice">
                    <ShieldCheck size={17} />
                    <span>
                        Spoiler protection is active.
                        Events marked as spoilers are hidden.
                    </span>
                </div>
            )}

            {awaitingSelection ? (
                <div className="plot-empty">
                    {mode === 'characters'
                        ? 'Select a character to explore their trajectory.'
                        : 'Select a narrative thread to explore its development.'}
                </div>
            ) : (
                <>
                    <div className="plot-results-heading">
                        <h2>
                            {mode === 'characters'
                                ? characters.find(
                                    name => normalise(name) === normalise(character)
                                ) || character
                                : mode === 'threads'
                                    ? threads.find(
                                        name => normalise(name) === normalise(thread)
                                    ) || thread
                                    : 'Narrative Chronology'}
                        </h2>

                        <span aria-live="polite">
                            {filteredEvents.length} of {availableEvents.length} events
                        </span>
                    </div>

                    {filteredEvents.length === 0 ? (
                        <div className="plot-empty">
                            No plot events match your current filters.
                        </div>
                    ) : (
                        <div
                            className="plot-parts"
                            key={`${mode}-${query}-${character}-${thread}-${hideSpoilers}`}
                        >
                            {plotParts.map(part => {
                                const events = filteredEvents.filter(
                                    event => event.partId === part.id
                                )

                                if (!events.length) return null

                                return (
                                    <PartGroup
                                        key={part.id}
                                        part={part}
                                        events={events}
                                        expanded={hasFilters}
                                    />
                                )
                            })}
                        </div>
                    )}
                </>
            )}
        </div>
    )
}
