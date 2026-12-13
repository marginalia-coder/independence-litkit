import part1 from './part1.json'
import part2 from './part2.json'
import part3 from './part3.json'
import part4 from './part4.json'
import part5 from './part5.json'
import epilogue from './epilogue.json'

export const plotParts = [
  part1,
  part2,
  part3,
  part4,
  part5,
  epilogue
]

export const plotEvents = plotParts.flatMap(part =>
  part.events.map(event => ({
    ...event,
    partId: part.id,
    partTitle: part.title
  }))
)

export const plotCharacters = [
  ...new Set(
    plotEvents.flatMap(event => event.characters)
  )
].sort()

export const plotThreads = [
  ...new Set(
    plotEvents.flatMap(event => event.threads)
  )
].sort()