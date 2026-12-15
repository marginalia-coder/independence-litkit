// M5-B: strictly browser-local, bounded, section-level companion memory.
import { mascotDialogue, getDialogueRoute } from './mascotDialogue.js'
export const MEMORY_KEY = 'litkit:companion-memory:v1'
export const freshMemory = () => ({ visits: {}, shown: {}, last: {}, greetings: 0 })
const validCount = n => Number.isSafeInteger(n) && n > 0 ? Math.min(n, 1000000) : 0
const bump = n => Math.min(1000000, validCount(n) + 1)
export function readMemory(storage) {
  const clean = freshMemory()
  try {
    const raw = JSON.parse((storage ?? globalThis.localStorage).getItem(MEMORY_KEY))
    if (!raw || typeof raw !== 'object') return clean
    for (const [route, entries] of Object.entries(mascotDialogue)) {
      const count = validCount(raw.visits?.[route]); if (count) clean.visits[route] = count
      for (let i = 0; i < entries.length; i++) {
        const key = `${route}:${i}`; const seen = validCount(raw.shown?.[key]); if (seen) clean.shown[key] = seen
      }
      if (Number.isInteger(raw.last?.[route]) && raw.last[route] >= 0 && raw.last[route] < entries.length) clean.last[route] = raw.last[route]
    }
    clean.greetings = validCount(raw.greetings)
  } catch { /* blocked storage or invalid data: use in-memory state */ }
  return clean
}
export function saveMemory(memory, storage) {
  try { (storage ?? globalThis.localStorage).setItem(MEMORY_KEY, JSON.stringify(memory)); return true } catch { return false }
}
export function visitSection(memory, route) {
  return { ...memory, visits: { ...memory.visits, [route]: bump(memory.visits[route]) } }
}
export function chooseThought(memory, route) {
  const entries = mascotDialogue[route]
  const options = entries.map((entry, index) => ({ index, seen: memory.shown[`${route}:${index}`] ?? 0, visits: memory.visits[getDialogueRoute('#' + entry.href)] ?? 0 }))
  const candidates = options.filter(item => item.index !== memory.last[route])
  const pool = candidates.length ? candidates : options
  pool.sort((a,b) => a.seen - b.seen || a.visits - b.visits || a.index - b.index)
  const index = pool[0].index, key = `${route}:${index}`
  return { message: entries[index], memory: { ...memory, shown: { ...memory.shown, [key]: bump(memory.shown[key]) }, last: { ...memory.last, [route]: index } } }
}
export function greetingFor(memory, returning) {
  if (!returning) return 'Hello, fellow reader!'
  const greetings = ['Welcome back, fellow reader!', 'Lovely to see you again.', 'Ready for another little literary adventure?']
  return greetings[memory.greetings % greetings.length]
}
export function recordGreeting(memory) { return { ...memory, greetings: bump(memory.greetings) } }
