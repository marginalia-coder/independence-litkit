import HistoryLinks from './HistoryLinks.jsx'
import { getThemesForCharacter } from '../utils/themeNavigation.js'
import './ThemeLinks.css'
import FilterDropdown from './FilterDropdown'
import { useEffect, useState } from 'react'
import { Users, Network, BookOpen, Search, Eye, EyeOff } from 'lucide-react'
import {
  characterCategories,
  getVisibleCharacters,
  getCharacterRelationships,
  getConnectedCharacter,
  relationshipTypes
} from "../data/characters/index.js";
import './CharacterExplorer.css'
import RelationshipNetwork from './RelationshipNetwork'
import CharacterComparison from './CharacterComparison'
import { getCharacterTrajectory, getInitialCharacterNavigation, rememberCharacterProfile, readShowSpoilers, writeShowSpoilers } from '../utils/plotNavigation.js'

const MODES = [
  { id: 'profiles', label: 'Character Profiles', icon: Users },
  { id: 'network', label: 'Relationship Network', icon: Network },
  { id: 'comparison', label: 'Character Comparison', icon: BookOpen },
]
const normalise = value => String(value ?? '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().trim()
const aliasName = alias => typeof alias === 'string' ? alias : alias.name

export default function CharacterExplorer() {
  const [initialNavigation] = useState(getInitialCharacterNavigation)
  const [mode, setMode] = useState(() => {
    if (initialNavigation.explicit) return 'profiles'
    let savedMode
    try { savedMode = sessionStorage.getItem('litkit-character-mode') } catch { /* optional storage */ }

    return ['profiles', 'network', 'comparison'].includes(savedMode)
      ? savedMode
      : 'profiles'
  })
  useEffect(() => {
    try { sessionStorage.setItem('litkit-character-mode', mode) } catch { /* optional storage */ }
  }, [mode])
  const [showSpoilers, setShowSpoilers] = useState(readShowSpoilers)
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState(initialNavigation.id)
  const visible = getVisibleCharacters(showSpoilers)
  const search = normalise(query)
  const results = visible.filter(person =>
    (category === 'all' || person.classification === category) &&
    normalise([person.name, person.displayName, ...(person.aliases || []).map(aliasName)].join(' ')).includes(search)
  )
  const selected = results.find(person => person.id === selectedId) ?? results[0] ?? null
  const connections = selected ? getCharacterRelationships(selected.id, { showSpoilers, includeHistorical: true, includeSupplementary: true, includeDerived: true }) : []

  useEffect(() => {
    if (mode === 'profiles' && selected?.id) rememberCharacterProfile(selected.id)
  }, [mode, selected?.id])

  const associatedThemes = selected ? getThemesForCharacter(selected.id) : []
  const trajectory = selected ? getCharacterTrajectory(selected.id, showSpoilers) : null

  function openProfile(id) {
    setQuery('')
    setCategory('all')
    setSelectedId(id)
    setMode('profiles')
  }

  function toggleSpoilers() {
    if (showSpoilers) {
      setQuery('')
      setSelectedId(current => getVisibleCharacters(false).some(person => person.id === current) ? current : 'priya')
    }
    writeShowSpoilers(!showSpoilers)
    setShowSpoilers(!showSpoilers)
  }

  return (
    <div className="character-explorer">
      <nav className="ce-modes" aria-label="Character exploration modes">
        {MODES.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" aria-pressed={mode === id} onClick={() => setMode(id)}>
            <Icon size={19} aria-hidden="true" /> {label}
          </button>
        ))}
      </nav>
      <div className="ce-toolbar">
        <div aria-hidden="true" />
        <button
          type="button"
          className={`ce-spoiler ${!showSpoilers ? 'protected' : ''}`}
          aria-pressed={!showSpoilers}
          onClick={toggleSpoilers}
        >
          {showSpoilers ? <Eye size={17} /> : <EyeOff size={17} />}
          {showSpoilers ? 'Spoilers visible' : 'Spoilers hidden'}
        </button>
      </div>
      {mode === 'network' ? (
        <RelationshipNetwork
          showSpoilers={showSpoilers}
          onOpenProfile={openProfile}
        />
      ) : mode === 'comparison' ? (
        <CharacterComparison
          key={String(showSpoilers)}
          showSpoilers={showSpoilers}
          onOpenProfile={openProfile}
        />
      ) : mode !== 'profiles' ? (
        <section className="ce-paper ce-empty">
          <h2>{MODES.find(item => item.id === mode).label}</h2>
          <p>This mode will be implemented in a later development phase.</p>
          <button type="button" onClick={() => setMode('profiles')}>Return to Character Profiles</button>
        </section>
      ) : (
        <>
          <div className="ce-filters">
            <label className="ce-search"><Search size={18} aria-hidden="true" /><input aria-label="Search characters by name or alias" placeholder="Search names and aliases…" value={query} onChange={event => setQuery(event.target.value)} /></label>
            <FilterDropdown label="Category" value={category} onChange={setCategory} options={[
              { value: 'all', label: `All categories (${visible.length})` },
              ...characterCategories.map(item => ({ value: item.id, label: `${item.label} (${visible.filter(person => person.classification === item.id).length})` }))
            ]} />
          </div>
          <div className="ce-layout">
            <aside className="ce-paper ce-directory" aria-label="Character directory">
              <h2>Directory</h2>
              <p className="ce-muted" aria-live="polite">{results.length} results</p>
              {characterCategories.map(item => {
                const people = results.filter(person => person.classification === item.id)
                if (!people.length) return null
                return <section key={item.id} className="ce-group"><h3>{item.label}</h3>{people.map(person => <button type="button" key={person.id} aria-pressed={selected?.id === person.id} onClick={() => setSelectedId(person.id)}>{person.displayName || person.name}</button>)}</section>
              })}
              {!results.length && <p>No matching profiles.</p>}
            </aside>
            {selected ? (
              <article className="ce-paper ce-profile">
                <header className="ce-profile-header">
                  <p className="ce-kicker">{characterCategories.find(item => item.id === selected.classification)?.label}</p>
                  <h2>{selected.name}</h2>
                  {selected.lifespan && <p className="ce-muted">{selected.lifespan}</p>}
                  {selected.narrativePerspective && <p className="ce-muted">Narrative perspective character</p>}
                  {!!selected.aliases?.length && <p className="ce-muted">Also known as: {selected.aliases.map(aliasName).join(', ')}</p>}
                </header>
                {selected.sections.map(section => (
                  <section key={section.id} className="ce-profile-section">
                    <h3>{section.title}</h3>
                    {section.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                  </section>
                ))}
                {!selected.sections.length && <p className="ce-notice">This profile's narrative details are hidden by the current spoiler settings.</p>}
                {associatedThemes.length > 0 && (
                  <section className="ce-profile-section">
                    <h3>Associated themes</h3>
                    <div className="litkit-theme-links">
                      {associatedThemes.map(theme => <a key={theme.id} href={`#/themes?theme=${encodeURIComponent(theme.id)}`}>{theme.title}</a>)}
                    </div>
                  </section>
                )}
                <HistoryLinks kind="character" id={selected.id} showSpoilers={showSpoilers} className="ce-profile-section" />
                {showSpoilers && !!selected.themes?.length && <section className="ce-profile-section"><h3>Additional thematic notes</h3><div className="ce-tags">{selected.themes.map((theme, i) => <span key={i}>{theme}</span>)}</div></section>}
                <section className="ce-profile-section">
                  <h3>Structured relationships</h3>
                  {!connections.length && <p>No connections available under the current spoiler settings.</p>}
                  {connections.map(edge => {
                    const person = getConnectedCharacter(edge, selected.id, showSpoilers)
                    if (!person) return null
                    return <div className="ce-connection" key={edge.id}><button type="button" onClick={() => openProfile(person.id)}>{person.displayName || person.name}</button><div className="ce-tags">{edge.attributes.map((attribute, index) => <span key={index}>{relationshipTypes.find(type => type.id === attribute.type)?.label || attribute.type} · {attribute.label}</span>)}</div></div>
                  })}
                </section>
                {showSpoilers && selected.keyChapters && <section className="ce-profile-section"><h3>Key chapters</h3><p>{selected.keyChapters}</p></section>}
                {trajectory && (
                  <section className="ce-profile-section">
                    <h3>Associated Plot events</h3>
                    <p className="ce-muted">{trajectory.count} {trajectory.count === 1 ? 'associated event' : 'associated events'}{showSpoilers ? '' : ' visible with spoiler protection'}.</p>
                    <button
                      type="button"
                      className="ce-spoiler"
                      onClick={() => {
                        writeShowSpoilers(showSpoilers)
                        window.location.hash = `/plot?character=${encodeURIComponent(selected.id)}`
                      }}
                    >
                      <BookOpen size={18} aria-hidden="true" /> Explore character trajectory
                    </button>
                  </section>
                )}
              </article>
            ) : <section className="ce-paper ce-empty"><h2>No matching characters</h2><p>Try a different search or category.</p><button type="button" onClick={() => { setQuery(''); setCategory('all') }}>Clear filters</button></section>}
          </div>
        </>
      )}
    </div>
  )
}
