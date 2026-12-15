
import { getInitialHistoryNavigation } from '../utils/historyNavigation.js'
import { useState, lazy, Suspense } from 'react'
import { CalendarDays, Map as MapIcon, BookOpen, Eye, EyeOff, ArrowUpRight, ChevronDown } from 'lucide-react'
import { historyTimeline, historyContext, historyGeography, getHistorySource } from '../data/history/index.js'
import { getAvailablePlotEvents, readShowSpoilers, writeShowSpoilers } from '../utils/plotNavigation.js'
import { getVisibleCharacters } from '../data/characters/index.js'
import themes from '../data/themes.json'
import './HistoryTimeline.css'

const HistoricalMap = lazy(() =>
  import('./HistoryMaps.jsx').then(module => ({
    default: module.HistoricalMap
  }))
)

const NovelPlacesMap = lazy(() =>
  import('./HistoryMaps.jsx').then(module => ({
    default: module.NovelPlacesMap
  }))
)

const views = [
  { id: 'timeline', label: 'Timeline', Icon: CalendarDays },
  { id: 'geography', label: 'Geography', Icon: MapIcon },
  { id: 'context', label: 'Context', Icon: BookOpen },
]

const groups = [...new Set(historyTimeline.map(event => event.group))]

function References({ ids = [] }) {
  const sources = [...new Set(ids)].map(getHistorySource).filter(Boolean)
  if (!sources.length) return null
  return <p className="ht-references">References: {sources.map((source, index) => <a key={source.id} href={source.url} target="_blank" rel="noopener noreferrer" title={source.name} aria-label={`Reference ${index + 1}: ${source.name}`}>[{index + 1}]</a>)}</p>
}

function RelatedLinks({ entry, showSpoilers }) {
  if (!showSpoilers && entry.connectionSpoiler) return null

  const availableEvents = new Map(getAvailablePlotEvents(showSpoilers)
    .map(event => [event.id, event]))
  const availablePeople = new Map(getVisibleCharacters(showSpoilers).map(person => [person.id, person]))
  const availableThemes = new Map(themes.map(theme => [theme.id, theme]))
  const sections = [
    { label: 'Plot', route: 'plot', param: 'event', items: [...new Set(entry.plotEventIds || [])].map(id => availableEvents.get(id)).filter(Boolean) },
    { label: 'Characters', route: 'characters', param: 'character', items: [...new Set(entry.characterIds || [])].map(id => availablePeople.get(id)).filter(Boolean) },
    { label: 'Themes', route: 'themes', param: 'theme', items: [...new Set(entry.themeIds || [])].map(id => availableThemes.get(id)).filter(Boolean) },
  ].filter(section => section.items.length)
  if (!sections.length) return null

  return <section className="ht-related" aria-label="Related literary material">
    <h4>Explore related material</h4>
    <p className="ht-related-note">{entry.relationshipType === 'direct' ? 'Related narrative moments and literary perspectives.' : 'Broader historical and literary context.'}</p>
    {sections.map(({ label, route, param, items }) => <div className="ht-related-group" key={route}>
      <span className="ht-related-label">{label}</span>
      <div className="ht-related-links">{items.map(item => <a key={item.id} href={`#/${route}?${param}=${encodeURIComponent(item.id)}`}>
        {item.displayName || item.title || item.name}<ArrowUpRight size={13} aria-hidden="true" />
      </a>)}</div>
    </div>)}
  </section>
}

function Entry({ entry, showSpoilers, timeline = false }) {
  return <article className="ht-entry">
    {timeline && <><p className="ht-kicker">{entry.period}</p><h3>{entry.title}</h3></>}
    <p>{entry.description}</p>
    {entry.connection && <section className="ht-connection"><h4>Connection to the novel</h4><p>{entry.connectionSpoiler && !showSpoilers ? 'This connection is hidden to avoid spoilers.' : entry.connection}</p></section>}
    <RelatedLinks entry={entry} showSpoilers={showSpoilers} />
    <References ids={entry.sourceIds} />
  </article>
}

function Timeline({ showSpoilers, targetEntryId }) {
  return <section className="ht-view" aria-labelledby="ht-timeline-title">
    <h2 id="ht-timeline-title">Historical timeline</h2>
    <p className="ht-muted">Explore documented historical events and their relevance to the novel.</p>
    <p className="ht-kicker">{targetEntryId ? 1 : historyTimeline.length} historical entries</p>
    {groups.map((group, index) => {
      const entries = historyTimeline.filter(event => event.group === group && (!targetEntryId || event.id === targetEntryId))
      if (!entries.length) return null
      return <details className="ht-disclosure" key={group} open={targetEntryId || index === 0 ? true : undefined}>
        <summary><span><strong>{group}</strong><small>{entries.length} historical entries</small></span><ChevronDown size={18} className="ht-chevron" aria-hidden="true" /></summary>
        <div className="ht-timeline">{entries.map(entry => <Entry key={entry.id} entry={entry} showSpoilers={showSpoilers} timeline />)}</div>
      </details>
    })}
  </section>
}

function Context({ showSpoilers, targetEntryId }) {
  const [query, setQuery] = useState('')
  const visible = historyContext.filter(entry => (!targetEntryId || entry.id === targetEntryId) && [entry.title, entry.subtitle, entry.description].join(' ').toLowerCase().includes(query.trim().toLowerCase()))

  return <section className="ht-view" aria-labelledby="ht-context-title">
    <h2 id="ht-context-title">Understanding the context</h2>
    <p className="ht-muted">Explore the historical concepts behind the novel.</p>
    <label className="ht-search-label" htmlFor="ht-search">Search historical concepts</label>
    <input id="ht-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search historical concepts…" />
    <p className="ht-kicker" aria-live="polite">{visible.length} of {historyContext.length} topics</p>
    {visible.map(entry => <details className="ht-disclosure" key={entry.id} open={targetEntryId ? true : undefined}><summary><span><small>{entry.subtitle}</small><strong>{entry.title}</strong></span><ChevronDown size={18} className="ht-chevron" aria-hidden="true" /></summary><Entry entry={entry} showSpoilers={showSpoilers} /></details>)}
    {!visible.length && <p className="ht-muted">No matching topics. Try another search.</p>}
  </section>
}

function Geography() {
  const { views, maps, locations, terminology } = historyGeography

  return <section className="ht-view" aria-labelledby="ht-geography-title">
    <h2 id="ht-geography-title">A world divided</h2>
    <p className="ht-muted">Explore the changing geographical landscape of Independence.</p>
    {views.map(view => <article className="ht-entry" key={view.id}>
      <h3>{view.title}</h3><p>{view.description}</p>
      {view.mapIds.map(id => maps.find(item => item.id === id)).filter(Boolean).map(item => <section className="ht-map" key={item.id}>
        <HistoricalMap item={item} source={getHistorySource(item.sourceId)} />
      </section>)}
      {view.id === 'novel-geography' && <NovelPlacesMap />}
      {view.id === 'novel-geography' && <div className="ht-locations">{locations.map(location => <section className="ht-map" key={location.id}><p className="ht-kicker">{location.type === 'real' ? 'Real location' : location.type === 'fictional' ? 'Fictional location' : 'Real-world identification unverified'}</p><h4>{location.name}</h4><p>{location.description}</p></section>)}</div>}
    </article>)}
    <section className="ht-entry"><h3>Historical and present-day terminology</h3><dl className="ht-terms">{terminology.map(term => <div key={term.historical}><dt>{term.historical}</dt><dd>{term.modern}</dd></div>)}</dl></section>
  </section>
}

export default function HistoryTimeline() {
  const [initialNavigation] = useState(getInitialHistoryNavigation)
  const [view, setView] = useState(initialNavigation.view)
  const [targetEntryId, setTargetEntryId] = useState(initialNavigation.entryId)
  const [showSpoilers, setShowSpoilers] = useState(readShowSpoilers)

  function toggleSpoilers() {
    const next = !showSpoilers
    writeShowSpoilers(next)
    setShowSpoilers(next)
  }

  return <div className="history-explorer">
    <div className="ht-toolbar"><p>Explore the historical world of <em>Independence</em>.</p><button type="button" className={`ht-spoiler ${showSpoilers ? '' : 'protected'}`} aria-pressed={!showSpoilers} onClick={toggleSpoilers}>{showSpoilers ? <Eye size={17} /> : <EyeOff size={17} />}{showSpoilers ? 'Spoilers visible' : 'Spoilers hidden'}</button></div>

    <nav className="ht-modes" aria-label="History views">{views.map(({ id, label, Icon }) => <button type="button" key={id} aria-pressed={view === id} onClick={() => { setTargetEntryId(''); setView(id) }}><Icon size={20} aria-hidden="true" />{label}</button>)}</nav>

    {targetEntryId && <div className="ht-connection"><p>Viewing a linked History entry.</p><button type="button" className="ht-spoiler" onClick={() => setTargetEntryId('')}>Show all {view === 'timeline' ? 'historical events' : 'context topics'}</button></div>}

    {view === 'timeline' ? (
      <Timeline key={targetEntryId} showSpoilers={showSpoilers} targetEntryId={targetEntryId} />
    ) : view === 'context' ? (
      <Context key={targetEntryId} showSpoilers={showSpoilers} targetEntryId={targetEntryId} />
    ) : (
      <Suspense fallback={
        <section className="ht-entry" role="status">
          <h3>Loading geography…</h3>
          <p className="ht-muted">Loading historical maps and geographical resources.</p>
        </section>
      }>
        <Geography />
      </Suspense>
    )}

    <p className="ht-method">Historical descriptions concern documented events. Connections to the novel are literary interpretations, not historical evidence.</p>
  </div>
}
