import themes from '../data/themes.json'

// Call only with characters and events visible under the current spoiler settings.
export function getThemesForCharacter(id) {
  return themes.filter(theme => theme.characterIds.includes(id))
}

export function getThemesForEvent(id) {
  return themes.filter(theme => theme.plotEventIds.includes(id))
}
