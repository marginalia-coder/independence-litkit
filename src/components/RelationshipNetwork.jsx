import FilterDropdown from './FilterDropdown'
import { useMemo, useRef, useState } from 'react'
import { getVisibleCharacters, getVisibleRelationships, relationshipTypes } from '../data/characters/index.js'
import { plotEvents } from '../data/plot/index.js'
import './RelationshipNetwork.css'

const WIDTH = 1320
const HEIGHT = 960
const rings = { major: [0, 95], supporting: [1, 235], minor: [2, 355], historical: [3, 465], supplementary: [4, 550] }
const typeById = Object.fromEntries(relationshipTypes.map(type => [type.id, type]))
const nameOf = person => person.displayName || person.name
const normalize = value => String(value ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
const prominenceOptions = [{ id: 'major', label: 'Major' }, { id: 'supporting', label: 'Supporting' }, { id: 'minor', label: 'Minor' }]
const matchesName = (person, query) => normalize([person.name, person.displayName, ...(person.aliases || []).map(alias => typeof alias === 'string' ? alias : alias.name)].join(' ')).includes(normalize(query))

// A stage is a cumulative evidence cutoff, not a relationship lifetime.
const stages = [
  { id: 'all', label: 'Entire novel', cutoff: Infinity },
  { id: 'part1', label: 'Through Part One — Chapters 1–4', cutoff: 4 },
  { id: 'part2', label: 'Through Part Two — Chapters 1–10', cutoff: 10 },
  { id: 'part3', label: 'Through Part Three — Chapters 1–16', cutoff: 16 },
  { id: 'part4', label: 'Through Part Four — Chapters 1–22', cutoff: 22 },
  { id: 'part5', label: 'Through Part Five — Chapters 1–28', cutoff: 28 },
  { id: 'epilogue', label: 'Through the Epilogue — 1954', cutoff: 29 },
]

function attributeStage(attribute) {
  if (Number.isInteger(attribute.fromChapter) && attribute.fromChapter >= 1 && attribute.fromChapter <= 28) return attribute.fromChapter
  // 29 is an internal ordering key only, never a displayed chapter number.
  if ((attribute.evidence || []).some(item => [item.chapter, item.section].some(value => String(value).toLowerCase() === 'epilogue'))) return 29
  return null
}


const plotById = Object.fromEntries(plotEvents.map(event => [event.id, event]))
const basisLabels = { explicit: 'Explicit — directly established in the text', derived: 'Derived — inferred from established facts', interpretive: 'Interpretive — a literary reading of the connection' }
const humanize = value => String(value || '').replaceAll('-', ' ')
const chapterLabel = value => Number.isInteger(value) ? `Chapter ${value}` : String(value).toLowerCase() === 'epilogue' ? 'Epilogue' : null

function EvidenceDetails({ record, showSpoilers, cutoff }) {
  // Never recover evidence from unrestricted relationship data.
  if (!showSpoilers) return null
  const events = [...new Set(record.eventIds || [])].map(id => plotById[id]).filter(event => event && (event.chapter ?? (event.partId === 'epilogue' ? 29 : Infinity)) <= cutoff)
  if (events.length === 0) return null
  return <div className="rn-evidence">
    {events.length > 0 && <details><summary>Supporting Plot events ({events.length})</summary><ul>{events.map(event => <li key={event.id}><strong><a href={`#/plot?event=${encodeURIComponent(event.id)}`} style={{ color: 'inherit', textDecoration: 'underline', textUnderlineOffset: '3px' }}>{event.title} ↗</a></strong><small>{chapterLabel(event.chapter) || (event.partId === 'epilogue' ? 'Epilogue' : event.partTitle)} · {event.id}</small></li>)}</ul></details>}
  </div>
}

function RelationshipDetails({ edge, byId, showSpoilers, cutoff, onOpenProfile }) {
  const developments = (edge.developments || []).filter(item => (showSpoilers || item.spoiler === false) && (cutoff === Infinity || (Number.isInteger(item.chapter) && item.chapter <= cutoff) || (String(item.chapter).toLowerCase() === 'epilogue' && cutoff >= 29)))
  return <>
    <h3>{nameOf(byId[edge.source])} — {nameOf(byId[edge.target])}</h3>
    {edge.attributes.map((attribute, index) => <div className="rn-attribute" key={index}>
      <strong>{typeById[attribute.type]?.label} · {attribute.label}</strong>
      <p>{attribute.description}</p>
      <dl className="rn-metadata">
        <dt>Literary basis</dt><dd>{basisLabels[attribute.basis] || humanize(attribute.basis)}</dd>
        <dt>Connection</dt><dd>{humanize(attribute.connectionMode)}{attribute.interactionType ? ` · ${humanize(attribute.interactionType)}` : ''}</dd>
        <dt>Narrative anchor</dt><dd>{chapterLabel(attribute.fromChapter) || (showSpoilers && attributeStage(attribute) === 29 ? 'Epilogue' : 'Not specified')}</dd>
      </dl>
      <EvidenceDetails record={attribute} showSpoilers={showSpoilers} cutoff={cutoff} />
    </div>)}
    {developments.length > 0 && <section className="rn-developments"><h4>Relationship developments</h4><p className="rn-summary">Developments of this connection, across relationship categories.</p>{[...developments].sort((a,b) => (a.chapter ?? 29) - (b.chapter ?? 29)).map((item,index) => <article key={index}><small>{chapterLabel(item.chapter) || 'Narrative stage unspecified'}</small><h5>{item.label}</h5><p>{item.description}</p><EvidenceDetails record={item} showSpoilers={showSpoilers} cutoff={cutoff} /></article>)}</section>}
    {!showSpoilers && <p className="rn-summary">Plot-event evidence is hidden while spoiler protection is active.</p>}
    <div className="rn-profile-actions"><button type="button" onClick={() => onOpenProfile(edge.source)}>Open {nameOf(byId[edge.source])}</button><button type="button" onClick={() => onOpenProfile(edge.target)}>Open {nameOf(byId[edge.target])}</button></div>
  </>
}

function layout(people) {
  const positions = {}
  for (const [category, [ring, radius]] of Object.entries(rings)) {
    const group = people.filter(person => person.classification === category)
    group.forEach((person, i) => {
      const angle = 2 * Math.PI * i / group.length - Math.PI / 2 + ring * 0.19
      positions[person.id] = { x: WIDTH / 2 + radius * Math.cos(angle), y: HEIGHT / 2 + radius * 0.76 * Math.sin(angle) }
    })
  }
  return positions
}

export default function RelationshipNetwork({ showSpoilers, onOpenProfile }) {
  const [includeHistorical, setHistorical] = useState(false)
  const [includeSupplementary, setSupplementary] = useState(false)
  const [types, setTypes] = useState(() => relationshipTypes.map(item => item.id))
  const [prominence, setProminence] = useState(() => prominenceOptions.map(item => item.id))
  const [stage, setStage] = useState('all')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState('')
  const [edgeId, setEdgeId] = useState('')
  const [camera, setCamera] = useState({ x: 0, y: 0, scale: 1 })
  const [offsets, setOffsets] = useState({})
  const gesture = useRef(null)
  const suppressClick = useRef(false)
  const svgRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [labelMode, setLabelMode] = useState('all')
  const [previousSpoilers, setPreviousSpoilers] = useState(showSpoilers)
  // Clear focus on a spoiler change without remounting or resetting the controls.
  if (previousSpoilers !== showSpoilers) {
    setPreviousSpoilers(showSpoilers)
    setSelectedId('')
    setEdgeId('')
    setQuery('')
  }

  function point(event) {
    const svg = svgRef.current
    const matrix = svg?.getScreenCTM()
    if (!matrix) return null
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
  }
  function zoom(factor) {
    setCamera(old => {
      const scale = Math.max(0.5, Math.min(3, old.scale * factor))
      const ratio = scale / old.scale
      return { scale, x: WIDTH / 2 - (WIDTH / 2 - old.x) * ratio, y: HEIGHT / 2 - (HEIGHT / 2 - old.y) * ratio }
    })
  }
  function startGesture(event, id = null) {
    if (event.button !== 0 || !event.isPrimary || gesture.current) return
    const origin = point(event)
    if (!origin) return
    suppressClick.current = false
    gesture.current = { id, origin, pointer: event.pointerId, camera, offset: offsets[id] || { x: 0, y: 0 }, moved: false }
  }
  function moveGesture(event) {
    const g = gesture.current
    if (!g || g.pointer !== event.pointerId) return
    const current = point(event)
    if (!current) return
    const dx = current.x - g.origin.x, dy = current.y - g.origin.y
    if (!g.moved && Math.hypot(dx, dy) < 5) return
    if (!g.moved) {
      g.moved = true
      svgRef.current.setPointerCapture(event.pointerId)
      setDragging(true)
    }
    if (g.id) setOffsets(old => ({ ...old, [g.id]: { x: g.offset.x + dx / g.camera.scale, y: g.offset.y + dy / g.camera.scale } }))
    else setCamera({ ...g.camera, x: g.camera.x + dx, y: g.camera.y + dy })
  }
  function endGesture(event) {
    const g = gesture.current
    if (!g || g.pointer !== event.pointerId) return
    suppressClick.current = g.moved
    gesture.current = null
    setDragging(false)
    if (svgRef.current.hasPointerCapture(event.pointerId)) svgRef.current.releasePointerCapture(event.pointerId)
  }
  function resetView() {
    setCamera({ x: 0, y: 0, scale: 1 })
    setOffsets({})
  }
  const categoryPeople = useMemo(() => getVisibleCharacters(showSpoilers).filter(person =>
    (includeHistorical || person.classification !== 'historical') &&
    (includeSupplementary || person.classification !== 'supplementary') &&
    (!prominenceOptions.some(item => item.id === person.classification) || prominence.includes(person.classification))
  ), [showSpoilers, includeHistorical, includeSupplementary, prominence])
  const cutoff = stages.find(item => item.id === stage).cutoff
  const chronologicalEdges = getVisibleRelationships({ showSpoilers, includeHistorical, includeSupplementary, includeDerived: true })
    .map(edge => ({ ...edge, attributes: edge.attributes.filter(attribute => {
      const start = attributeStage(attribute)
      return stage === 'all' || (start !== null && start <= cutoff)
    }) }))
    .filter(edge => edge.attributes.length)
  const categoryIds = new Set(categoryPeople.map(person => person.id))
  const stageIds = new Set(chronologicalEdges.filter(edge => categoryIds.has(edge.source) && categoryIds.has(edge.target)).flatMap(edge => [edge.source, edge.target]))
  const people = stage === 'all' ? categoryPeople : categoryPeople.filter(person => stageIds.has(person.id))
  const byId = Object.fromEntries(people.map(person => [person.id, person]))
  // Reserve stable slots so revealing or hiding nodes never shifts the others.
  // Only spoiler-safe people and edges are rendered below.
  const positions = layout(getVisibleCharacters(true))
  for (const id of Object.keys(positions)) {
    if (offsets[id]) {
      positions[id].x += offsets[id].x
      positions[id].y += offsets[id].y
    }
  }
  const edges = chronologicalEdges
    .map(edge => ({ ...edge, attributes: edge.attributes.filter(attribute => types.includes(attribute.type)) }))
    .filter(edge => edge.attributes.length && byId[edge.source] && byId[edge.target])
  const selected = byId[selectedId]
  const incident = selected ? edges.filter(edge => edge.source === selected.id || edge.target === selected.id) : []
  const activeEdge = edges.find(edge => edge.id === edgeId)
  const neighbors = new Set(incident.flatMap(edge => [edge.source, edge.target]))
  const focusNode = id => { setSelectedId(old => old === id ? '' : id); setEdgeId('') }
  const focusEdge = id => { setEdgeId(old => old === id ? '' : id); setSelectedId('') }
  const reset = () => { setSelectedId(''); setEdgeId('') }
  const results = normalize(query) ? people.filter(person => matchesName(person, query)) : []
  function locate(person) {
    const p = positions[person.id]
    if (!p) return
    setSelectedId(person.id)
    setEdgeId('')
    setCamera(old => ({ ...old, x: WIDTH / 2 - p.x * old.scale, y: HEIGHT / 2 - p.y * old.scale }))
    setQuery('')
  }
  function toggleType(id) {
    setTypes(old => old.includes(id) ? old.filter(value => value !== id) : [...old, id])
    reset()
  }
  function toggleProminence(id) {
    setProminence(old => old.includes(id) ? old.filter(value => value !== id) : [...old, id])
    reset()
  }
  function resetFilters() {
    setTypes(relationshipTypes.map(item => item.id))
    setProminence(prominenceOptions.map(item => item.id))
    setHistorical(false)
    setSupplementary(false)
    setQuery('')
    setStage('all')
    setLabelMode('all')
    reset()
    resetView()
  }
  const keyActivate = (event, action) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); action() } }
  return (
    <section className="rn-root" aria-label="Relationship network">
      <div className="rn-controls">
        <div className="rn-search-area">
          <label htmlFor="rn-character-search">Find a character</label>
          <input id="rn-character-search" type="search" value={query} placeholder="Search names and aliases…" onChange={event => setQuery(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && results.length === 1) { event.preventDefault(); locate(results[0]) } }} />
          {normalize(query) && <div className="rn-search-results" aria-label="Matching visible characters">{results.length ? results.map(person => <button key={person.id} type="button" onClick={() => locate(person)}>{nameOf(person)} <small>({person.classification})</small></button>) : <p>No matching characters under the current filters.</p>}</div>}
        </div>
        <fieldset className="rn-filter-group">
          <legend>Relationship types</legend>
          <div className="rn-filter-actions"><button type="button" onClick={() => { setTypes(relationshipTypes.map(item => item.id)); reset() }}>Select all</button><button type="button" onClick={() => { setTypes([]); reset() }}>Clear all</button></div>
          <div className="rn-filter-options">{relationshipTypes.map(item => <label key={item.id}><input type="checkbox" checked={types.includes(item.id)} onChange={() => toggleType(item.id)} /><i style={{ background: item.color }} aria-hidden="true" />{item.label}</label>)}</div>
        </fieldset>
        <fieldset className="rn-filter-group">
          <legend>Character prominence and categories</legend>
          <div className="rn-filter-options">{prominenceOptions.map(item => <label key={item.id}><input type="checkbox" checked={prominence.includes(item.id)} onChange={() => toggleProminence(item.id)} />{item.label}</label>)}
          <label><input type="checkbox" checked={includeHistorical} onChange={event => { setHistorical(event.target.checked); reset() }} /> Historical figures</label>
          <label><input type="checkbox" checked={includeSupplementary} onChange={event => { setSupplementary(event.target.checked); reset() }} /> Supplementary entities</label></div>
        </fieldset>
        <fieldset className="rn-filter-group rn-stage-filter">
          <legend>Narrative stage</legend>
          <FilterDropdown label="Show relationships documented by" value={stage} onChange={value => { setStage(value); setQuery(''); reset(); resetView() }} options={stages.map(item => ({ value: item.id, label: item.label }))} />
          <p>Stages accumulate documented connections; they do not indicate whether a relationship is still active. Undated connections appear only in Entire novel. The spoiler toggle remains independent; descriptions may refer to later events when spoilers are shown.</p>
        </fieldset>
        <div className="rn-filter-actions"><button type="button" onClick={reset}>Clear selection</button><button type="button" onClick={resetFilters}>Reset filters</button></div>
      </div>
      <p className="rn-summary" aria-live="polite">{people.length} nodes · {edges.length} connections · {edges.reduce((sum, edge) => sum + edge.attributes.length, 0)} relationship attributes</p>
      <div className="rn-legend">{relationshipTypes.filter(item => types.includes(item.id)).map(item => <span key={item.id}><i style={{ background: item.color }} />{item.label}</span>)}</div>
      <p className="rn-edge-hint">Parallel coloured curves indicate multiple relationship types. Dashed curves indicate indirect or derived connections.</p>
      <div className="rn-view-controls" aria-label="Network view controls">
        <button type="button" onClick={() => zoom(1 / 1.25)} disabled={camera.scale <= 0.5} aria-label="Zoom out">−</button>
        <span aria-live="polite">{Math.round(camera.scale * 100)}%</span>
        <button type="button" onClick={() => zoom(1.25)} disabled={camera.scale >= 3} aria-label="Zoom in">+</button>
        <button type="button" onClick={resetView}>Reset view</button>
        <FilterDropdown label="Labels" value={labelMode} onChange={setLabelMode} options={[{ value: 'all', label: 'All characters' }, { value: 'focus', label: 'Major and selected connections' }]} />
        <small>Drag the background to pan, or drag a character to reposition it.</small>
      </div>
      {!people.length && <p className="rn-summary">No characters have visible connections under the selected stage and categories.</p>}
      {people.length > 0 && !edges.length && <p className="rn-summary">No connections match the selected stage and relationship types.</p>}
      <div className={`rn-stage${dragging ? ' rn-dragging' : ''}`}>
        <svg ref={svgRef} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-label="Character relationship diagram" role="group"
          onPointerDown={event => { if (!event.target.closest('.rn-node, .rn-edge')) startGesture(event) }}
          onPointerMove={moveGesture} onPointerUp={endGesture} onPointerCancel={endGesture}
          onLostPointerCapture={endGesture}
          onPointerLeave={event => { if (!gesture.current?.moved) endGesture(event) }}
          onClickCapture={event => { if (suppressClick.current) { event.stopPropagation(); suppressClick.current = false } }}
          onClick={event => { if (!event.target.closest('.rn-node, .rn-edge')) reset() }}
          onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); reset() } }}>
          <g transform={`translate(${camera.x} ${camera.y}) scale(${camera.scale})`}>
          {edges.map(edge => {
            const a = positions[edge.source], b = positions[edge.target]
            const muted = selected ? !neighbors.has(edge.source) || !neighbors.has(edge.target) || !incident.includes(edge) : activeEdge && activeEdge.id !== edge.id
            const categories = [...new Set(edge.attributes.map(attribute => attribute.type))]
            const length = Math.hypot(b.x - a.x, b.y - a.y) || 1
            const nx = -(b.y - a.y) / length, ny = (b.x - a.x) / length
            const selectedEdge = activeEdge?.id === edge.id
            return <g key={edge.id} className="rn-edge" opacity={muted ? 0.06 : selectedEdge ? 1 : selected ? 0.9 : 0.62}>
              {categories.map((type, index) => {
                const bend = (index - (categories.length - 1) / 2) * 14
                const path = `M ${a.x} ${a.y} Q ${(a.x + b.x) / 2 + nx * bend} ${(a.y + b.y) / 2 + ny * bend} ${b.x} ${b.y}`
                const attributes = edge.attributes.filter(attribute => attribute.type === type)
                const indirect = attributes.every(attribute => attribute.interactionType === 'indirect' || attribute.basis === 'derived')
                return <path key={type} d={path} fill="none" stroke={typeById[type]?.color || '#806344'} strokeWidth={selectedEdge ? 3.2 : 1.8} strokeDasharray={indirect ? '5 4' : undefined} pointerEvents="none" />
              })}
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="transparent" strokeWidth={Math.max(14, categories.length * 8)} role="button" tabIndex={0} aria-pressed={selectedEdge} aria-label={`${nameOf(byId[edge.source])} and ${nameOf(byId[edge.target])}: ${categories.map(type => typeById[type]?.label || type).join(', ')}`} onClick={() => focusEdge(edge.id)} onKeyDown={event => keyActivate(event, () => focusEdge(edge.id))} />
            </g>
          })}
          {people.map(person => {
            const p = positions[person.id], radius = person.classification === 'major' ? 13 : person.classification === 'supporting' ? 9 : 6
            const muted = selected ? person.id !== selected.id && !neighbors.has(person.id) : activeEdge && ![activeEdge.source, activeEdge.target].includes(person.id)
            const emphasized = person.id === selectedId || (activeEdge && [activeEdge.source, activeEdge.target].includes(person.id))
            const showLabel = labelMode === 'all' || person.classification === 'major' || emphasized || (selected && neighbors.has(person.id))
            return <g className="rn-node" key={person.id} transform={`translate(${p.x} ${p.y})`} opacity={muted ? 0.24 : 1} role="button" tabIndex={0} aria-label={nameOf(person)} aria-pressed={selectedId === person.id} onPointerDown={event => { event.stopPropagation(); startGesture(event, person.id) }} onClick={() => focusNode(person.id)} onKeyDown={event => keyActivate(event, () => focusNode(person.id))}>
              <circle r={radius + 5} fill="transparent" />
              <circle r={radius} fill={emphasized ? '#806344' : person.classification === 'major' ? '#b7986d' : '#e8ddc9'} stroke="#806344" strokeWidth="1.7" />
              <text className={showLabel ? undefined : "rn-label-hidden"} y={radius + 15} textAnchor="middle" fontWeight={person.classification === 'major' || emphasized ? 600 : 400}>{nameOf(person)}</text><title>{nameOf(person)}</title>
            </g>
          })}
          </g>
        </svg>
      </div>
      <div className="rn-details" aria-live="polite">
        {selected ? <><h3>{selected.name}</h3><button type="button" onClick={() => onOpenProfile(selected.id)}>Open character profile</button><h4>Connections ({incident.length})</h4>{incident.length ? incident.map(edge => <button className="rn-connection" type="button" key={edge.id} onClick={() => focusEdge(edge.id)}>{nameOf(byId[edge.source === selected.id ? edge.target : edge.source])} — {edge.attributes.map(attribute => attribute.label).join('; ')}</button>) : <p>No visible connections under the current filters.</p>}</> : activeEdge ? <RelationshipDetails edge={activeEdge} byId={byId} showSpoilers={showSpoilers} cutoff={cutoff} onOpenProfile={onOpenProfile} /> : <p>Select a character or connection to explore its relationships.</p>}
      </div>
    </section>
  )
}
