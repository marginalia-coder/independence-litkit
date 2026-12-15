import { mascotActions } from './mascotActions.js'

const clamp = n => Math.max(0, Math.min(100, n))
const traits = ['energy', 'curiosity', 'playfulness', 'sleepiness']
const change = (state, delta) => ({ ...state, ...Object.fromEntries(traits.map(key => [key, clamp(state[key] + (delta[key] ?? 0))])) })
export const createPersonality = () => ({ energy: 72, curiosity: 65, playfulness: 60, sleepiness: 25, route: null, startedAt: null })

// Only completed, visible activities change the long-term mood. No offline decay.
const effects = {
  walk: [-8, 3, 2, 5], sleep: [24, 0, 5, -30], stretch: [3, 2, 2, -6],
  yawn: [-2, 0, -2, 4], groom: [1, -3, -5, 2], yarn: [-12, 3, -18, 8],
  readBook: [-2, -15, -3, 4],
  headTilt: [0, -8, 2, 0], blink: [1, 0, 0, 1], sit: [2, 3, 3, 2], idle: [1, 4, 4, 1],
}
export function completeActivity(state, action) {
  const values = effects[action] ?? [0, 0, 0, 0]
  return change(state, Object.fromEntries(traits.map((key, index) => [key, values[index]])))
}
export function petPersonality(state) {
  return change(state, { curiosity: 8, playfulness: 10, sleepiness: -5 })
}
export function observeContext(state, route, inactivityMs) {
  let next = state
  if (route !== state.route) next = { ...change(next, { curiosity: 14, playfulness: 5, sleepiness: -4 }), route }
  if (inactivityMs >= 60000) next = change(next, { sleepiness: 9, energy: -3, playfulness: -3 })
  else if (inactivityMs >= 25000) next = change(next, { sleepiness: 4 })
  return next
}

const available = (id, lastPlayed, now) => {
  const action = mascotActions[id]
  return action?.kind === 'rest' && now - (lastPlayed[id] ?? -Infinity) >= action.cooldown
}
const step = (action, ms) => ({ action, ms })
export function planRoutine({ state, route = 'home', inactivityMs = 0, previousAction = null, lastPlayed = {}, now = Date.now(), random = Math.random }) {
  const mood = { ...observeContext(state, route, inactivityMs), startedAt: state.startedAt ?? now }
  const { energy, curiosity, playfulness, sleepiness } = mood
  const options = [
    ['sit', 2 + sleepiness / 60, [step('sit', 5000 + random() * 2500)]],
    ['blink', 1.5, [step('blink', 3200), step('sit', 1800)]],
    ['headTilt', 0.6 + curiosity / 25, [step('headTilt', 2600), step('sit', 2000)]],
    ['groom', 1.8, [step('groom', 4800), step('sit', 1200)]],
    ['stretch', 1 + (100 - energy) / 60, [step('stretch', 2800), step('sit', 1800)]],
    ['yawn', 0.4 + sleepiness / 22, [step('yawn', 3100), step('sit', 1800)]],
    ['sleep', 0.35 + sleepiness / 16 + (inactivityMs >= 60000 ? 3 : 0), [step('sleep', 4200), step('stretch', 2800), step('sit', 650)]],
    ['yarn', 0.25 + playfulness * energy / 1800, [step('yarn', 5600), step('sit', 1400)]],
    ['readBook', 1.5 + curiosity / 35 + (route === 'themes' || route === 'context' ? 3 : 0), [step('readBook', 6500), step('sit', 800)]],
  ]
  // Longer, connected routines are occasional, not a replacement for regular walks.
  if (sleepiness >= 55 || inactivityMs >= 60000) options.push(['sleep', 2.5, [step('yawn', 3100), step('sleep', 4200), step('stretch', 2800)]])
  if (playfulness >= 55 && energy >= 45) options.push(['yarn', 1.2, [step('yarn', 5600), step('groom', 4800)]])
  // A missed special activity gets priority at the next safe rest boundary.
  // The initial deadline is measured from startup; subsequent deadlines from completion.
  const deadlines = [
    ['readBook', lastPlayed.readBook === undefined ? 25000 : (['themes', 'context'].includes(route) ? 75000 : 105000)],
  ].map(([id, interval]) => ({ id, due: (lastPlayed[id] ?? mood.startedAt) + interval }))
    .filter(({ id, due }) => now >= due && available(id, lastPlayed, now))
    .sort((a, b) => a.due - b.due)
  if (deadlines.length) {
    const id = deadlines[0].id
    const option = options.find(([key]) => key === id)
    return { state: mood, primary: id, steps: option[2] }
  }
  let choices = options.filter(([id, , sequence]) => id !== previousAction && sequence.every(({ action }) => available(action, lastPlayed, now)))
  if (!choices.length) choices = [['sit', 1, [step('sit', 5000)]]]
  let roll = random() * choices.reduce((sum, [, weight]) => sum + weight, 0)
  let selected = choices.at(-1)
  for (const option of choices) { roll -= option[1]; if (roll < 0) { selected = option; break } }
  return { state: mood, primary: selected[0], steps: selected[2] }
}
