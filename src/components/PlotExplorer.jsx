import HistoryLinks from './HistoryLinks.jsx'
import { getThemesForEvent } from '../utils/themeNavigation.js'
import './ThemeLinks.css'
import FilterDropdown from './FilterDropdown'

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

import { plotParts } from '../data/plot/index.js'
import './PlotExplorer.css'
import { getAvailablePlotEvents, getInitialPlotNavigation, getPlotEventProfiles, writeShowSpoilers } from '../utils/plotNavigation.js'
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

function PlotEvent({ event, showSpoilers, targetEventId }) {
    const profiles = getPlotEventProfiles(event, showSpoilers)
    const associatedThemes = getThemesForEvent(event.id)
    return (
        <details className="plot-event" open={event.id === targetEventId || undefined}>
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
            {profiles.length > 0 && (
                <div className="plot-event-profiles">
                    <h5>Associated characters</h5>
                    <div className="plot-profile-links">
                        {profiles.map(person => (
                            <a key={person.id} href={`#/characters?character=${encodeURIComponent(person.id)}`}>
                                {person.label}
                            </a>
                        ))}
                    </div>
                </div>
            )}
            {associatedThemes.length > 0 && (
                <div className="plot-event-profiles">
                    <h5>Associated themes</h5>
                    <div className="litkit-theme-links">
                        {associatedThemes.map(theme => <a key={theme.id} href={`#/themes?theme=${encodeURIComponent(theme.id)}`}>{theme.title}</a>)}
                    </div>
                </div>
            )}
            <HistoryLinks kind="event" id={event.id} showSpoilers={showSpoilers} className="plot-event-profiles" heading="h5" />
        </details>
    )
}

function ChapterGroup({ chapter, events, expanded, showSpoilers, targetEventId }) {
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
                    <PlotEvent key={event.id} event={event} showSpoilers={showSpoilers} targetEventId={targetEventId} />
                ))}
            </div>
        </details>
    )
}

function PartGroup({ part, events, expanded, showSpoilers, targetEventId }) {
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

                {(showSpoilers || part.id === 'part1') && part.description && (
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
                        showSpoilers={showSpoilers}
                        targetEventId={targetEventId}
                    />
                ))}
            </div>
        </details>
    )
}

export default function PlotExplorer() {
    const [initialNavigation] = useState(getInitialPlotNavigation)
    const [mode, setMode] = useState(initialNavigation.mode)
    const [targetEventId, setTargetEventId] = useState(initialNavigation.eventId)
    const [query, setQuery] = useState('')
    const [character, setCharacter] = useState(initialNavigation.character)
    const [thread, setThread] = useState('')
    const [hideSpoilers, setHideSpoilers] = useState(initialNavigation.hideSpoilers)

    const availableEvents = useMemo(() =>
        getAvailablePlotEvents(!hideSpoilers),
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
            if (targetEventId && event.id !== targetEventId) return false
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
    }, [availableEvents, query, character, thread, mode, targetEventId])

    const activeMode = MODES.find(item => item.id === mode)

    const hasFilters = Boolean(query || character || thread || targetEventId)

    const awaitingSelection =
        (mode === 'characters' && !character) ||
        (mode === 'threads' && !thread)

    function changeMode(nextMode) {
        if (nextMode === mode) return

        setMode(nextMode)
        setTargetEventId('')
        setQuery('')
        setCharacter('')
        setThread('')
    }

    function clearFilters() {
        setTargetEventId('')
        setQuery('')
        setCharacter('')
        setThread('')
    }

    function toggleSpoilers() {
        const nextHideSpoilers = !hideSpoilers
        const nextEvents = getAvailablePlotEvents(!nextHideSpoilers)
        // Clear selections that would reveal hidden narrative information.
        if (nextHideSpoilers) {
            if (character && !nextEvents.some(event => event.characters.some(
                name => normalise(name) === normalise(character)
            ))) setCharacter('')
            if (thread && !nextEvents.some(event => event.threads.some(
                name => normalise(name) === normalise(thread)
            ))) setThread('')
        }
        writeShowSpoilers(!nextHideSpoilers)
        setHideSpoilers(nextHideSpoilers)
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
                        onChange={event => { setTargetEventId(''); setQuery(event.target.value) }}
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
                        <FilterDropdown
                            label="Character"
                            searchable
                            value={normalise(character)}
                            onChange={value => { setTargetEventId(''); setCharacter(value) }}
                            options={[
                                { value: '', label: mode === 'characters' ? 'Choose a character' : 'All characters' },
                                ...characters.map(name => ({ value: normalise(name), label: name }))
                            ]}
                        />
                    )}

                    {mode !== 'characters' && (
                        <FilterDropdown
                            label="Narrative thread"
                            searchable
                            value={normalise(thread)}
                            onChange={value => { setTargetEventId(''); setThread(value) }}
                            options={[
                                { value: '', label: mode === 'threads' ? 'Choose a narrative thread' : 'All narrative threads' },
                                ...threads.map(name => ({ value: normalise(name), label: name }))
                            ]}
                        />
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

            {targetEventId && filteredEvents.length > 0 && (
                <div className="plot-spoiler-notice">
                    Viewing a linked Plot event. Select Clear filters to return to the full chronology.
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
                            {targetEventId ? 'This linked event is unavailable under the current spoiler settings or does not exist. Clear filters to browse the Plot.' : 'No plot events match your current filters.'}
                        </div>
                    ) : (
                        <div
                            className="plot-parts"
                            key={`${mode}-${query}-${character}-${thread}-${hideSpoilers}-${targetEventId}`}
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
                                        showSpoilers={!hideSpoilers}
                                        targetEventId={targetEventId}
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
