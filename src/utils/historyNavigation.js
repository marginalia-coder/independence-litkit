import { getAvailablePlotEvents } from './plotNavigation.js'
import { getVisibleCharacters } from '../data/characters/index.js'
import { historyTimeline, historyContext } from '../data/history/index.js'

const entries = [
  ...historyTimeline.map(entry => ({ ...entry, view: 'timeline' })),
  ...historyContext.map(entry => ({ ...entry, view: 'context' })),
]
const fields = { event: 'plotEventIds', character: 'characterIds', theme: 'themeIds' }

// Call with an event or character already visible in its source module.
export function getHistoryLinks(kind, id, showSpoilers = false) {
  const field = fields[kind]
  if (!field || !id) return []
  if (kind === 'event' && !getAvailablePlotEvents(showSpoilers).some(event => event.id === id)) return []
  if (kind === 'character' && !getVisibleCharacters(showSpoilers).some(person => person.id === id)) return []
  return entries.filter(entry => (showSpoilers || !entry.connectionSpoiler) && entry[field]?.includes(id))
}

export function getInitialHistoryNavigation() {
  const params = new URLSearchParams(window.location.hash.split('?').slice(1).join('?'))
  const entry = entries.find(item => item.id === params.get('entry') && item.view === params.get('view'))
  return entry ? { view: entry.view, entryId: entry.id } : { view: 'timeline', entryId: '' }
}
