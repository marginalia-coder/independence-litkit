import HistoryLinks from './HistoryLinks.jsx'
import { useState } from 'react'
import { Eye, EyeOff, ArrowUpRight, ShieldCheck } from 'lucide-react'
import themes from '../data/themes.json'
import { getVisibleCharacters } from '../data/characters/index.js'
import { getAvailablePlotEvents, readShowSpoilers, writeShowSpoilers } from '../utils/plotNavigation.js'
import './ThemeExplorer.css'

function initialTheme() {
  const id = new URLSearchParams(window.location.hash.split('?').slice(1).join('?')).get('theme')
  return themes.find(theme => theme.id === id)?.id || themes[0].id
}

export default function ThemeExplorer() {
  const [selectedId, setSelectedId] = useState(initialTheme)
  const [showSpoilers, setShowSpoilers] = useState(readShowSpoilers)
  const selected = themes.find(theme => theme.id === selectedId) || themes[0]
  const people = new Map(getVisibleCharacters(showSpoilers).map(person => [person.id, person]))
  const events = new Map(getAvailablePlotEvents(showSpoilers).map(event => [event.id, event]))
  const associatedPeople = selected.characterIds.map(id => people.get(id)).filter(Boolean)
  const associatedEvents = selected.plotEventIds.map(id => events.get(id)).filter(Boolean)

  function toggleSpoilers() {
    const next = !showSpoilers
    writeShowSpoilers(next)
    setShowSpoilers(next)
  }

  return (
    <div className="theme-explorer">
      <div className="te-toolbar">
        <p>Explore recurring ideas and prepare for discussion.</p>
        <button type="button" className={`te-spoiler ${!showSpoilers ? 'protected' : ''}`} aria-pressed={!showSpoilers} onClick={toggleSpoilers}>
          {showSpoilers ? <Eye size={17} /> : <EyeOff size={17} />}
          {showSpoilers ? 'Spoilers visible' : 'Spoilers hidden'}
        </button>
      </div>
      <div className="te-layout">
        <nav className="te-directory" aria-label="Themes">
          <h2>Explore themes</h2>
          {themes.map((theme, index) => (
            <button type="button" key={theme.id} aria-pressed={selected.id === theme.id} onClick={() => setSelectedId(theme.id)}>
              <span className="te-number">{String(index + 1).padStart(2, '0')}</span>
              {theme.title}
            </button>
          ))}
        </nav>
        <article className="te-paper" aria-labelledby="te-title">
          <header>
            <p className="te-kicker">Theme {String(themes.indexOf(selected) + 1).padStart(2, '0')}</p>
            <h2 id="te-title">{selected.title}</h2>
            <p>{selected.overview}</p>
          </header>
          {!showSpoilers && <p className="te-notice"><ShieldCheck size={17} /> Spoiler protection is active. Protected Plot events are hidden.</p>}
          <section>
            <h3>Associated characters</h3>
            <div className="te-links">
              {associatedPeople.map(person => <a key={person.id} href={`#/characters?character=${encodeURIComponent(person.id)}`}>{person.displayName || person.name}<ArrowUpRight size={14} aria-hidden="true" /></a>)}
            </div>
            {!associatedPeople.length && <p>No character profiles available under the current spoiler settings.</p>}
          </section>
          <section>
            <h3>Key narrative moments</h3>
            {associatedEvents.length ? <ul className="te-events">{associatedEvents.map(event => (
              <li key={event.id}><a href={`#/plot?event=${encodeURIComponent(event.id)}`}><span>{event.title}<small>{event.chapter == null ? 'Epilogue' : `Chapter ${event.chapter}`}</small></span><ArrowUpRight size={16} aria-hidden="true" /></a></li>
            ))}</ul> : <p>No associated Plot events are available under the current spoiler settings.</p>}
          </section>
          <HistoryLinks kind="theme" id={selected.id} showSpoilers={showSpoilers} />
          <section>
            <h3>Symbols and motifs</h3>
            <ul className="te-motifs">{selected.motifs.map(motif => <li key={motif}>{motif}</li>)}</ul>
          </section>
          <section>
            <h3>Discussion questions</h3>
            <ol className="te-questions">{selected.discussionQuestions.map(question => <li key={question}>{question}</li>)}</ol>
          </section>
        </article>
      </div>
    </div>
  )
}
