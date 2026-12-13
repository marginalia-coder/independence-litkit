import FilterDropdown from './FilterDropdown'
import { useState } from 'react'
import comparison from '../data/characters/comparison.json'
import { getVisibleCharacters } from '../data/characters/index.js'
import './CharacterComparison.css'

const DEFAULT_IDS = ['priya', 'jamini', 'deepa']
const entries = new Map(comparison.characters.map(entry => [entry.characterId, entry]))

const PRESETS = [
  {
    "title": "Three sisters: paths to independence",
    "ids": [
      "priya",
      "jamini",
      "deepa"
    ],
    "description": "Compare aspirations, abilities and social constraints."
  },
  {
    "title": "Amit and Raza: masculinity",
    "ids": [
      "amit",
      "raza"
    ],
    "description": "Compare attitudes towards marriage and personal autonomy."
  },
  {
    "title": "Bina and Manorama: domestic authority",
    "ids": [
      "bina",
      "manorama"
    ],
    "description": "Compare household responsibilities and gender conventions."
  },
  {
    "title": "Nabakumar and Raza: medical ethics",
    "ids": [
      "nabakumar",
      "raza"
    ],
    "description": "Compare medicine and public responsibility."
  },
  {
    "title": "Nabakumar and Somnath: resources and care",
    "ids": [
      "nabakumar",
      "somnath"
    ],
    "description": "Compare professional resources and forms of social support."
  },
  {
    "title": "Priya and Somnath: education and privilege",
    "ids": [
      "priya",
      "somnath"
    ],
    "description": "Compare intellectual abilities and access to resources."
  },
  {
    "title": "Deepa and Bina: economic agency",
    "ids": [
      "deepa",
      "bina"
    ],
    "description": "Compare work and household responsibilities."
  },
  {
    "title": "Jamini and Bina: creative labour",
    "ids": [
      "jamini",
      "bina"
    ],
    "description": "Compare abilities and social expectations."
  }
]

export default function CharacterComparison({ showSpoilers = false, onOpenProfile }) {
  const [count, setCount] = useState(3)
  const [ids, setIds] = useState(DEFAULT_IDS)
  const people = getVisibleCharacters(showSpoilers).filter(person => entries.has(person.id))
  const visiblePresets = PRESETS.filter(preset => preset.ids.every(id => people.some(person => person.id === id)))
  const selected = []
  for (let i = 0; i < count; i++) {
    const person = people.find(p => p.id === ids[i] && !selected.includes(p)) || people.find(p => !selected.includes(p))
    if (person) selected.push(person)
  }
  const rows = comparison.dimensions.filter(dimension => selected.some(person => {
    const value = entries.get(person.id).values[dimension.id]
    return value && (showSpoilers || value.spoiler === false)
  }))
  function changePerson(index, id) {
    setIds(selected.map((person, i) => i === index ? id : person.id))
  }
  function reset() {
    setCount(3)
    setIds(DEFAULT_IDS)
  }
  return (
    <section className="cc-root" aria-label="Character comparison">
      <section className="cc-presets ce-paper" aria-label="Suggested comparisons">
        <h2>Suggested comparisons</h2>
        <div className="cc-presets-grid">
          {visiblePresets.map(preset => (
            <button type="button" key={preset.title}
              className="cc-preset"
              aria-pressed={selected.length === preset.ids.length && preset.ids.every(id => selected.some(person => person.id === id))}
              onClick={() => { setIds(preset.ids); setCount(preset.ids.length) }}>
              <strong>{preset.title}</strong>
              <span>{preset.description}</span>
            </button>
          ))}
        </div>
      </section>
      <div className="cc-controls ce-paper">
        <FilterDropdown label="Number of characters" value={count} onChange={value => { setIds(selected.map(person => person.id)); setCount(Number(value)) }} options={[{ value: 2, label: 'Two characters' }, { value: 3, label: 'Three characters' }]} />
        {selected.map((person, index) => (
          <FilterDropdown key={index} label={`Character ${index + 1}`} searchable value={person.id} onChange={value => changePerson(index, value)} options={people.filter(p => p.id === person.id || !selected.some(s => s.id === p.id)).map(p => ({ value: p.id, label: p.displayName || p.name }))} />
        ))}
        <button type="button" className="cc-reset" onClick={reset}>Reset comparison</button>
      </div>
      <div className="cc-table-wrap ce-paper" tabIndex={0} role="region" aria-label="Comparative analysis table; scroll horizontally if needed">
        <table className="cc-table">
          <caption>Comparative literary analysis</caption>
          <thead><tr><th scope="col">Dimension</th>{selected.map(person => {
            const overview = entries.get(person.id).overview
            return <th scope="col" key={person.id}><button type="button" onClick={() => onOpenProfile(person.id)}>{person.displayName || person.name}</button>{overview && (showSpoilers || overview.spoiler === false) && <span className="cc-overview">{overview.text}</span>}</th>
          })}</tr></thead>
          <tbody>{rows.map(dimension => <tr key={dimension.id}>
            <th scope="row">{dimension.label}</th>
            {selected.map(person => {
              const value = entries.get(person.id).values[dimension.id]
              return <td key={person.id}>{value && (showSpoilers || value.spoiler === false) ? value.text : <span className="cc-unavailable">Not available</span>}</td>
            })}
          </tr>)}</tbody>
        </table>
        {!rows.length && <p className="cc-note">No comparative entries available under the current settings.</p>}
      </div>
      <p className="cc-note">Comparative entries are literary interpretations. Not available indicates that an entry is absent or hidden by the current spoiler settings.</p>
    </section>
  )
}
