import { plotEvents } from '../data/plot/index.js'
import { characterProfiles } from '../data/characters/index.js'

const SPOILER_KEY = 'litkit-show-spoilers'
const normalise = value => String(value ?? '').trim().toLowerCase()

// A fresh session always defaults to spoiler protection.
export function readShowSpoilers() {
  try {
    return sessionStorage.getItem(SPOILER_KEY) === 'true'
  } catch {
    return false
  }
}

export function writeShowSpoilers(showSpoilers) {
  try {
    sessionStorage.setItem(SPOILER_KEY, String(showSpoilers))
  } catch {
    // Navigation still works if browser storage is unavailable.
  }
}

// Do not reveal an entirely spoiler-protected character through Plot.
const protectedEventIds = new Set(
  characterProfiles.filter(person => person.spoiler)
    .flatMap(person => person.plotEventIds || [])
)

export function getAvailablePlotEvents(showSpoilers) {
  return showSpoilers
    ? plotEvents
    : plotEvents.filter(event => !event.spoiler && !protectedEventIds.has(event.id))
}

// Resolve a stable profile ID to the existing Plot character label.
// The label must identify exactly the same events as the profile's IDs.
export function getCharacterTrajectory(id, showSpoilers) {
  const person = characterProfiles.find(profile => profile.id === id)
  if (!person || (!showSpoilers && person.spoiler)) return null

  const ids = new Set(person.plotEventIds || [])
  const events = getAvailablePlotEvents(showSpoilers).filter(event => ids.has(event.id))
  if (!events.length) return null

  const names = [person.displayName, person.name, ...(person.aliases || [])
    .filter(alias => showSpoilers || typeof alias === 'string' || alias.spoiler === false)
    .map(alias => typeof alias === 'string' ? alias : alias.name)]
    .filter(Boolean)

  const available = getAvailablePlotEvents(showSpoilers)
  for (const name of names) {
    const matching = available.filter(event => event.characters.some(
      label => normalise(label) === normalise(name)
    ))
    if (matching.length === events.length && matching.every(event => ids.has(event.id))) {
      const label = matching[0].characters.find(value => normalise(value) === normalise(name))
      return { label, count: events.length }
    }
  }
  return null
}

export function getInitialPlotNavigation() {
  const showSpoilers = readShowSpoilers()
  const query = window.location.hash.split('?').slice(1).join('?')
  const params = new URLSearchParams(query)
  const eventId = params.get('event') || ''
  const id = eventId ? null : params.get('character')
  const trajectory = id ? getCharacterTrajectory(id, showSpoilers) : null
  return {
    mode: id ? 'characters' : 'chronology',
    eventId,
    character: trajectory?.label || '',
    hideSpoilers: !showSpoilers,
  }
}

// Resolve only labels and associations actually present in a visible event.
export function getPlotEventProfiles(event, showSpoilers) {
  if (!getAvailablePlotEvents(showSpoilers).some(item => item.id === event.id)) return []
  const links = []
  const seen = new Set()
  for (const label of event.characters || []) {
    const matches = characterProfiles.filter(person => {
      if ((!showSpoilers && person.spoiler) || !person.plotEventIds?.includes(event.id)) return false
      const names = [person.name, person.displayName, ...(person.aliases || [])
        .filter(alias => showSpoilers || typeof alias === 'string' || alias.spoiler === false)
        .map(alias => typeof alias === 'string' ? alias : alias.name)]
      return names.some(name => normalise(name) === normalise(label))
    })
    if (matches.length === 1 && !seen.has(matches[0].id)) {
      seen.add(matches[0].id)
      links.push({ id: matches[0].id, label })
    }
  }
  return links
}

const PROFILE_KEY = 'litkit-last-character-profile'

export function rememberCharacterProfile(id) {
  try { sessionStorage.setItem(PROFILE_KEY, id) } catch { /* optional storage */ }
}

export function getInitialCharacterNavigation() {
  const params = new URLSearchParams(window.location.hash.split('?').slice(1).join('?'))
  const explicit = params.has('character')
  let savedId = ''
  try { savedId = sessionStorage.getItem(PROFILE_KEY) || '' } catch { /* optional storage */ }
  const id = explicit ? params.get('character') : savedId
  const showSpoilers = readShowSpoilers()
  const visible = characterProfiles.some(person => person.id === id && (showSpoilers || !person.spoiler))
  return { explicit, id: visible ? id : 'priya' }
}
