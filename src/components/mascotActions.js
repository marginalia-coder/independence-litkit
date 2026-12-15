// M3.5: non-uniform, finite pose sequences. Movement still uses the original walk strip.
export const mascotActions = Object.freeze({
  idle: { file: 'idle.webp', frames: 1, duration: 1, kind: 'rest', weight: 2, cooldown: 0 },
  sit: { file: 'blink.webp', frames: 4, duration: 5.9, kind: 'rest', weight: 4, cooldown: 0, sequence: 'sit-refined' },
  sleep: { file: 'sleep.webp', frames: 1, duration: 1, kind: 'rest', weight: 1, cooldown: 12000, motion: 'breathe' },
  walk: { file: 'walk.webp', frames: 8, duration: 0.9, kind: 'movement' },
  headTilt: { file: 'blink.webp', frames: 4, duration: 2.6, kind: 'rest', weight: 2, cooldown: 18000, sequence: 'tilt-refined', once: true, motion: 'tilt' },
  blink: { file: 'blink.webp', frames: 4, duration: 3.2, kind: 'rest', weight: 2, cooldown: 12000, sequence: 'blink-refined', once: true },
  stretch: { file: 'stretch.webp', frames: 4, duration: 2.8, kind: 'rest', weight: 1.2, cooldown: 18000, sequence: 'stretch-refined', once: true },
  yawn: { file: 'yawn.webp', frames: 4, duration: 3.1, kind: 'rest', weight: 1.2, cooldown: 22000, sequence: 'yawn-refined', once: true },
  groom: { file: 'groom.webp', frames: 4, duration: 4.8, kind: 'rest', weight: 2, cooldown: 18000, sequence: 'groom-refined', once: true, minRestMs: 5100 },
  yarn: { file: 'yarn.webp', frames: 4, duration: 5.6, kind: 'rest', weight: 1.6, cooldown: 28000, sequence: 'yarn-refined', once: true, minRestMs: 5900 },
  readBook: { file: 'read-book.webp', frames: 4, duration: 6.5, kind: 'rest', weight: 1.3, cooldown: 25000, sequence: 'read-book-refined', once: true, minRestMs: 6800 },
  peek: { file: 'peek.webp', frames: 4, duration: 0.45, kind: 'entry', sequence: 'peek-refined', once: true },
  purr: { file: 'blink.webp', frames: 4, duration: 2.2, kind: 'reaction', motion: 'purr', sequence: 'purr-refined', once: true, reactionMs: 2400 },
  happyJump: { file: 'idle.webp', frames: 1, duration: 1, kind: 'reaction', motion: 'jump', reactionMs: 1750 },
  sulk: { file: 'blink.webp', frames: 4, duration: 2.4, kind: 'reaction', motion: 'sulk', sequence: 'sulk-refined', once: true, reactionMs: 2500 },
})

// Avoid cutting off a longer one-shot behaviour, without exceeding the M2.1 rest window.
export function getMascotRestDuration(action, random = Math.random) {
  const base = 4000 + random() * 4000
  const min = action === 'sleep' ? 6200 : (mascotActions[action]?.minRestMs ?? 4000)
  return Math.max(base, min)
}
// All planned M3 poses now have matching artwork.
export const pendingMascotActions = Object.freeze([])

export const MASCOT_REACTION_EVENT = 'litkit:mascot-reaction'
export const quizReactions = Object.freeze({
  correctAnswer: Object.freeze([{ action: 'blink', ms: 3200 }]),
  wrongAnswer: Object.freeze([{ action: 'yawn', ms: 3100 }, { action: 'sleep', ms: 4200 }]),
})
export function isMascotReaction(id) {
  return Object.hasOwn(quizReactions, id) || (Object.hasOwn(mascotActions, id) && mascotActions[id].kind === 'reaction')
}
export function getReactionSteps(id) {
  if (!isMascotReaction(id)) return []
  return quizReactions[id] ?? [{ action: id, ms: mascotActions[id].reactionMs }]
}

// M5 can use this from quiz components without importing the mascot component.
export function requestMascotReaction(action) {
  if (!isMascotReaction(action)) return false
  window.dispatchEvent(new CustomEvent(MASCOT_REACTION_EVENT, { detail: { action } }))
  return true
}

export function getMascotRoute(hash = '') {
  return hash.replace(/^#\/?/, '').split(/[/?]/)[0] || 'home'
}

// Rest choices only: movement retains the tested M2.1 schedule.
export function chooseMascotRest({ route = 'home', inactivityMs = 0,
  previousAction = null, lastPlayed = {}, now = Date.now(), random = Math.random } = {}) {
  const eligible = Object.entries(mascotActions).filter(([id, action]) =>
    action.kind === 'rest' && now - (lastPlayed[id] ?? -Infinity) >= action.cooldown)
  const fresh = eligible.filter(([id]) => id !== previousAction)
  const choices = fresh.length ? fresh : eligible
  const weighted = choices.map(([id, action]) => {
    let weight = action.weight
    if (id === 'sleep') weight *= inactivityMs >= 60000 ? 5 : inactivityMs >= 25000 ? 2 : 1
    if (id === 'idle' && inactivityMs >= 60000) weight *= 0.5
    if (id === 'headTilt' && ['characters', 'themes', 'context'].includes(route)) weight *= 1.8
    if (id === 'readBook' && route === 'themes') weight *= 4
    if (id === 'readBook' && route === 'context') weight *= 2
    if (id === 'yawn' && inactivityMs >= 25000) weight *= 2.5
    if (id === 'yarn' && inactivityMs >= 60000) weight *= 0.4
    return { id, weight }
  })
  let roll = random() * weighted.reduce((sum, item) => sum + item.weight, 0)
  for (const item of weighted) {
    roll -= item.weight
    if (roll < 0) return item.id
  }
  return weighted.at(-1)?.id ?? 'sit'
}
