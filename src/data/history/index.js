import timeline from './timeline.json'
import context from './context.json'
import geography from './geography.json'
import sources from './sources.json'

export { timeline, context, geography, sources }

export const historyTimeline = timeline
export const historyContext = context
export const historyGeography = geography
export const historySources = sources

export function getHistorySource(id) {
  return sources.find(source => source.id === id)
}
