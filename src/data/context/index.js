import author from './author.json'
import making from './making.json'
import beyond from './beyond.json'
import sources from './sources.json'

export const contextTabs = [
  { id: 'author', label: 'Author', content: author },
  { id: 'making', label: 'Making the Novel', content: making },
  { id: 'beyond', label: 'Beyond the Novel', content: beyond },
]

export const contextSources = sources
const sourceById = new Map(sources.map(source => [source.id, source]))
export const getContextSource = id => sourceById.get(id)
