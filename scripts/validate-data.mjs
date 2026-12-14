import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import process from 'node:process'
import { Console } from 'node:console'

const log = new Console(process.stdout, process.stderr)
const root = resolve(process.argv[2] || '.')
const errors = [], warnings = []
const check = (condition, message) => { if (!condition) errors.push(message) }
const warn = (condition, message) => { if (!condition) warnings.push(message) }
const text = v => typeof v === 'string' && v.trim().length > 0
const normalise = v => String(v ?? '').trim().toLowerCase()
const array = (v, label) => { check(Array.isArray(v), `${label}: expected array`); return Array.isArray(v) ? v : [] }
function load(path) {
  try { return JSON.parse(readFileSync(resolve(root, 'src/data', path), 'utf8')) }
  catch (error) { throw new Error(`${path}: ${error.message}`) }
}
function unique(items, label) {
  const seen = new Set()
  for (const id of items) { check(text(id), `${label}: missing ID`); check(!seen.has(id), `${label}: duplicate ${id}`); seen.add(id) }
  return seen
}
function spoiler(record, label) { check(typeof record.spoiler === 'boolean', `${label}: missing/invalid spoiler flag`) }
function run() {
  const categories = {major:3, supporting:18, minor:21, historical:12, supplementary:12}
  const parts = ['part1','part2','part3','part4','part5','epilogue'].map(id => { const p = load(`plot/${id}.json`); check(p.id === id, `Wrong part ID: ${id}`); return p })
  const events = parts.flatMap(p => array(p.events, p.id))
  const eventIds = unique(events.map(e => e.id), 'Plot events')
  for (const e of events) {
    spoiler(e,e.id)
    check(text(e.title) && text(e.summary), `${e.id}: missing title/summary`)
    array(e.characters, `${e.id} characters`); array(e.threads, `${e.id} threads`)
  }
  const references = (ids, label) => { for (const id of array(ids,label)) check(eventIds.has(id), `${label}: unknown event ${id}`) }
  const people = Object.entries(categories).flatMap(([category,expected]) => {
    const records = array(load(`characters/${category}.json`),category)
    warn(records.length === expected, `${category}: ${records.length}, baseline ${expected}`)
    for (const p of records) check(p.classification === category, `${p.id}: wrong classification`)
    return records
  })
  const personIds = unique(people.map(p => p.id),'Character profiles')
  for (const p of people) {
    spoiler(p,p.id); check(text(p.name), `${p.id}: missing name`)
    references(p.plotEventIds, `${p.id} plotEventIds`)
    unique(p.plotEventIds || [], `${p.id} plotEventIds`)
    const sections = array(p.sections, `${p.id} sections`)
    unique(sections.map(s => s.id), `${p.id} sections`)
    for (const s of sections) { spoiler(s,`${p.id}/${s.id}`); array(s.paragraphs,`${p.id}/${s.id} paragraphs`) }
    for (const a of array(p.aliases,`${p.id} aliases`)) if (typeof a !== 'string') spoiler(a,`${p.id} alias ${a.name}`)
  }
  const protectedIds = new Set(people.filter(p=>p.spoiler).flatMap(p=>p.plotEventIds || []))
  for (const e of events) {
    for (const label of e.characters || []) {
      const matches = people.filter(p => p.plotEventIds?.includes(e.id) && [p.name,p.displayName,...(p.aliases || []).map(a=>typeof a==='string'?a:a.name)].some(n=>normalise(n)===normalise(label)))
      check(matches.length === 1, `${e.id}: ${label} resolves to ${matches.length} profiles`)
    }
    warn(e.spoiler || !protectedIds.has(e.id), `${e.id}: raw spoiler flag false; protected by shared Plot navigation`)
  }
  const edges = array(load('characters/relationships.json'),'Relationships')
  unique(edges.map(e=>e.id),'Relationship IDs')
  unique(edges.map(e=>[e.source,e.target].sort().join('--')),'Relationship pairs')
  const types = new Set(['familial','romantic','friendship','professional','mentorship','antagonistic','solidarity','political'])
  let attributes=0, developments=0
  for (const e of edges) {
    check(personIds.has(e.source) && personIds.has(e.target) && e.source!==e.target, `${e.id}: invalid endpoints`)
    references(e.eventIds,`${e.id} eventIds`)
    const attrs = array(e.attributes,`${e.id} attributes`); check(attrs.length>0,`${e.id}: empty attributes`)
    attributes+=attrs.length
    for (const a of attrs) { check(types.has(a.type),`${e.id}: invalid type ${a.type}`); spoiler(a,`${e.id}/${a.label}`); references(a.eventIds,`${e.id}/${a.label}`) }
    const devs = array(e.developments,`${e.id} developments`); developments+=devs.length
    for (const d of devs) { spoiler(d,`${e.id}/${d.label}`); references(d.eventIds,`${e.id}/${d.label}`) }
  }
  const comparison = load('characters/comparison.json')
  const dimensions = array(comparison.dimensions,'Comparison dimensions')
  const dimensionIds = unique(dimensions.map(d=>d.id),'Comparison dimensions')
  const rows = array(comparison.characters,'Comparison characters')
  unique(rows.map(r=>r.characterId),'Comparison characters')
  let entries=0
  for (const r of rows) {
    check(personIds.has(r.characterId),`Comparison: unknown profile ${r.characterId}`)
    if (r.overview) spoiler(r.overview,`${r.characterId} overview`)
    for (const [id,v] of Object.entries(r.values || {})) { entries++; check(dimensionIds.has(id),`${r.characterId}: unknown dimension ${id}`); spoiler(v,`${r.characterId}/${id}`); check(text(v.text),`${r.characterId}/${id}: empty text`) }
  }
  const themes = array(load('themes.json'), 'Themes')
  unique(themes.map(t => t.id), 'Theme IDs')
  let themeCharacters = 0, themeEvents = 0, motifs = 0, questions = 0
  for (const t of themes) {
    const label = `Theme ${t.id}`
    check(text(t.title) && text(t.overview), `${label}: missing title/overview`)
    const chars = array(t.characterIds, `${label} characterIds`)
    unique(chars, `${label} characterIds`)
    for (const id of chars) check(personIds.has(id), `${label}: unknown character ${id}`)
    const links = array(t.plotEventIds, `${label} plotEventIds`)
    unique(links, `${label} plotEventIds`)
    references(links, `${label} plotEventIds`)
    const motifList = array(t.motifs, `${label} motifs`)
    const questionList = array(t.discussionQuestions, `${label} discussionQuestions`)
    for (const [name, values] of [['motifs', motifList], ['discussion questions', questionList]]) {
      check(values.length > 0, `${label}: empty ${name}`)
      for (const value of values) check(text(value), `${label}: invalid ${name} text`)
      check(new Set(values.map(normalise)).size === values.length, `${label}: duplicate ${name}`)
    }
    themeCharacters += chars.length; themeEvents += links.length
    motifs += motifList.length; questions += questionList.length
  }
  for (const [label, actual, expected] of [['Themes', themes.length, 8], ['Theme character associations', themeCharacters, 49], ['Theme Plot associations', themeEvents, 40], ['Theme motifs', motifs, 32], ['Theme discussion questions', questions, 24]]) {
    log.log(`${label}: ${actual} (baseline ${expected})`)
    warn(actual === expected, `${label}: baseline changed`)
  }
  const counts = [['Plot events',events.length,189],['Character profiles',people.length,66],['Relationship edges',edges.length,142],['Relationship attributes',attributes,164],['Relationship developments',developments,13],['Comparison characters',rows.length,21],['Comparison entries',entries,111],['Comparison dimensions',dimensions.length,11]]
  for (const [label,actual,expected] of counts) { log.log(`${label}: ${actual} (baseline ${expected})`); warn(actual===expected,`${label}: baseline changed`) }
  // History: validate the canonical datasets and reciprocal association targets.
  const historyTimeline = array(load('history/timeline.json'), 'History timeline')
  const historyContext = array(load('history/context.json'), 'History context')
  const historySources = array(load('history/sources.json'), 'History sources')
  const geography = load('history/geography.json')
  const historyViews = array(geography.views, 'History geography views')
  const historyMaps = array(geography.maps, 'History maps')
  const historyLocations = array(geography.locations, 'History locations')
  const historyTerms = array(geography.terminology, 'History terminology')
  const sourceIds = unique(historySources.map(s => s.id), 'History source IDs')
  const mapIds = unique(historyMaps.map(m => m.id), 'History map IDs')
  const historyThemeIds = new Set(themes.map(t => t.id))
  unique([...historyTimeline, ...historyContext].map(e => e.id), 'History entry IDs')
  unique(historyViews.map(v => v.id), 'History view IDs')
  unique(historyLocations.map(l => l.id), 'History location IDs')
  unique(historyTerms.map(t => t.historical), 'History terminology labels')
  function historyRefs(values, targets, label) {
    const ids = array(values, label)
    unique(ids, label)
    for (const id of ids) check(targets.has(id), `${label}: unknown reference ${id}`)
    return ids.length
  }
  for (const s of historySources) {
    check(text(s.name), `${s.id}: missing source name`)
    let validUrl = false
    try { validUrl = text(s.url) && ['https:', 'http:'].includes(new URL(s.url).protocol) } catch { /* Invalid URL */ }
    check(validUrl, `${s.id}: invalid source URL`)
  }
  unique(historySources.map(s => s.url), 'History source URLs')
  const periodCounts = new Map([
    ['The historical background', 5], ['The road to Partition', 5],
    ['Independence and Partition', 4], ['Living with Partition', 3]
  ])
  for (const e of historyTimeline) {
    check(text(e.period), `${e.id}: missing period`)
    check(periodCounts.has(e.group), `${e.id}: unknown timeline group ${e.group}`)
  }
  for (const [group, expected] of periodCounts) {
    check(historyTimeline.filter(e => e.group === group).length === expected, `History group ${group}: expected ${expected} entries`)
  }
  for (const e of historyContext) check(text(e.subtitle), `${e.id}: missing subtitle`)
  let historyPlotLinks = 0, historyCharacterLinks = 0, historyThemeLinks = 0, historySourceLinks = 0
  for (const e of [...historyTimeline, ...historyContext]) {
    const label = `History ${e.id}`
    check(text(e.title) && text(e.description) && text(e.connection), `${label}: missing content`)
    check(typeof e.connectionSpoiler === 'boolean', `${label}: invalid connectionSpoiler`)
    check(['direct', 'context', 'background', 'mixed'].includes(e.relationshipType), `${label}: invalid relationshipType`)
    const n = historyRefs(e.sourceIds, sourceIds, `${label} sourceIds`)
    check(n > 0, `${label}: no sources`)
    historySourceLinks += n
    historyPlotLinks += historyRefs(e.plotEventIds, eventIds, `${label} plotEventIds`)
    historyCharacterLinks += historyRefs(e.characterIds, personIds, `${label} characterIds`)
    historyThemeLinks += historyRefs(e.themeIds, historyThemeIds, `${label} themeIds`)
  }
  for (const v of historyViews) {
    check(text(v.title) && text(v.description), `${v.id}: missing view content`)
    historyRefs(v.mapIds, mapIds, `${v.id} mapIds`)
  }
  for (const m of historyMaps) {
    check(text(m.title) && text(m.rights) && text(m.note), `${m.id}: missing map metadata`)
    check(sourceIds.has(m.sourceId), `${m.id}: unknown source ${m.sourceId}`)
    check(['external-only', 'licensed-candidate'].includes(m.usage), `${m.id}: invalid map usage`)
  }
  for (const l of historyLocations) {
    check(text(l.name) && text(l.description), `${l.id}: missing location content`)
    check(['real', 'fictional', 'unverified'].includes(l.type), `${l.id}: invalid location type`)
    historyRefs(l.plotEventIds, eventIds, `${l.id} plotEventIds`)
    if (l.type !== 'real') check(!['lat', 'lng', 'lon', 'long', 'latitude', 'longitude', 'coordinates'].some(k => l[k] != null), `${l.id}: unverified location must not have coordinates`)
  }
  for (const t of historyTerms) check(text(t.modern), `${t.historical}: missing modern terminology`)
  for (const id of ['p5-07', 'p5-24']) check(events.find(e => e.id === id)?.spoiler === true, `${id}: expected central spoiler protection`)
  for (const [label, actual, expected] of [
    ['History timeline entries', historyTimeline.length, 17], ['History context explainers', historyContext.length, 10],
    ['History geographical views', historyViews.length, 3], ['History map resources', historyMaps.length, 4],
    ['History locations', historyLocations.length, 6], ['History terminology', historyTerms.length, 6],
    ['History sources', historySources.length, 41], ['History Plot associations', historyPlotLinks, 51],
    ['History character associations', historyCharacterLinks, 50], ['History theme associations', historyThemeLinks, 35],
    ['History entry source references', historySourceLinks, 48]
  ]) {
    log.log(`${label}: ${actual} (baseline ${expected})`)
    warn(actual === expected, `${label}: baseline changed`)
  }
  // Context module: validate content, references and navigation targets.
  const contextSourceList = array(load('context/sources.json'), 'Context sources')
  const contextSourceIds = unique(contextSourceList.map(s => s.id), 'Context source IDs')
  unique(contextSourceList.map(s => s.url), 'Context source URLs')
  function contextUrl(value, label) {
    let valid = false
    try { valid = text(value) && ['https:', 'http:'].includes(new URL(value).protocol) } catch { /* Invalid URL */ }
    check(valid, `${label}: invalid URL`)
  }
  const allowedSourceTypes = new Set(['official', 'institutional', 'interview', 'video', 'publisher', 'article'])
  for (const s of contextSourceList) {
    check(text(s.name), `Context source ${s.id}: missing name`)
    check(allowedSourceTypes.has(s.type), `Context source ${s.id}: invalid type ${s.type}`)
    contextUrl(s.url, `Context source ${s.id}`)
  }
  let contextReferences = 0, contextLinks = 0, contextSections = 0, researchItems = 0, milestones = 0
  function contextRefs(values, label, required = true) {
    const n = historyRefs(values, contextSourceIds, label)
    if (required) check(n > 0, `${label}: no sources`)
    contextReferences += n
  }
  const contextHistoryIds = new Set([...historyTimeline, ...historyContext].map(e => e.id))
  const contextSectionIds = []
  for (const tab of ['author', 'making']) {
    const content = load(`context/${tab}.json`)
    const label = `Context ${tab}`
    check(text(content.title), `${label}: missing title`)
    if (tab === 'author') check(text(content.subtitle), `${label}: missing subtitle`)
    const sections = array(content.sections, `${label} sections`)
    check(sections.length > 0, `${label}: empty sections`)
    contextSections += sections.length
    for (const section of sections) {
      const name = `${label}/${section.id}`
      contextSectionIds.push(section.id)
      check(text(section.title), `${name}: missing title`)
      const paragraphs = array(section.paragraphs, `${name} paragraphs`)
      check(paragraphs.every(text), `${name}: invalid paragraph`)
      contextRefs(section.sourceIds, `${name} sourceIds`)
      const items = array(section.items ?? [], `${name} items`)
      const dates = array(section.milestones ?? [], `${name} milestones`)
      check(paragraphs.length + items.length + dates.length > 0, `${name}: empty content`)
      unique(items.map(item => item.title), `${name} item titles`)
      unique(dates.map(item => `${item.year}-${item.title}`), `${name} milestone keys`)
      researchItems += items.length
      milestones += dates.length
      for (const item of [...items, ...dates]) {
        check(text(item.title) && text(item.description), `${name}: missing item content`)
        contextRefs(item.sourceIds, `${name}/${item.title} sourceIds`)
      }
      for (const item of dates) check(Number.isInteger(item.year) && item.year > 0, `${name}: invalid milestone year`)
      const links = array(section.relatedLinks ?? [], `${name} relatedLinks`)
      unique(links.map(link => `${link.module}:${link.id ?? ''}`), `${name} related links`)
      for (const link of links) {
        const valid = link.module === 'characters' ? personIds.has(link.id)
          : link.module === 'themes' ? historyThemeIds.has(link.id)
          : link.module === 'history' ? (link.id == null || link.id === '' || contextHistoryIds.has(link.id))
          : false
        check(valid, `${name}: invalid navigation target ${link.module}/${link.id ?? ''}`)
      }
      contextLinks += links.length
    }
    if (content.resourceIds !== undefined) contextRefs(content.resourceIds, `${label} resourceIds`, false)
  }
  unique(contextSectionIds, 'Context section IDs')
  const beyond = load('context/beyond.json')
  check(text(beyond.title) && text(beyond.externalWarning) && text(beyond.comparisonNote), 'Context beyond: missing title or explanatory notes')
  const works = array(beyond.works, 'Context literary works')
  unique(works.map(work => work.id), 'Context work IDs')
  for (const work of works) {
    const label = `Context work ${work.id}`
    check([work.title, work.author, work.description, work.connection].every(text), `${label}: missing content`)
    check(['documented-influence', 'thematic-comparison'].includes(work.relationshipType), `${label}: invalid relationship type`)
    contextRefs(work.sourceIds, `${label} sourceIds`)
    if (work.url !== undefined) contextUrl(work.url, label)
  }
  const resources = array(beyond.resources, 'Context external resources')
  unique(resources.map(r => r.sourceId), 'Context resource source IDs')
  for (const resource of resources) {
    check(text(resource.description), `Context resource ${resource.sourceId}: missing description`)
    check(typeof resource.mayContainSpoilers === 'boolean', `Context resource ${resource.sourceId}: invalid spoiler warning flag`)
    contextRefs([resource.sourceId], 'Context external resource')
  }
  for (const [label, actual, expected] of [
    ['Context sections', contextSections, 10],
    ['Context research items', researchItems, 4], ['Context publication milestones', milestones, 3],
    ['Context literary works', works.length, 6], ['Context external resources', resources.length, 8],
    ['Context sources', contextSourceList.length, 18], ['Context source references', contextReferences, 60],
    ['Context internal links', contextLinks, 10]
  ]) {
    log.log(`${label}: ${actual} (baseline ${expected})`)
    warn(actual === expected, `${label}: baseline changed`)
  }
  // Revision: validate all activity datasets and internal navigation targets.
  const revisionFiles = [
    ['plot-quizzes', 'quiz', 'plot', 30],
    ['plot-flashcards', 'flashcard', 'plot', 20],
    ['character-quizzes', 'quiz', 'characters', 25],
    ['character-flashcards', 'flashcard', 'characters', 20],
    ['character-challenges', 'character', 'characters', 30],
    ['history-quizzes', 'quiz', 'history', 20],
    ['history-flashcards', 'flashcard', 'history', 20],
    ['theme-quizzes', 'quiz', 'themes', 15],
    ['theme-flashcards', 'flashcard', 'themes', 12],
    ['context-quizzes', 'quiz', 'context', 10],
    ['context-flashcards', 'flashcard', 'context', 8],
    ['timeline-challenges', 'timeline', null, 15]
  ]
  const revisionTargets = {
    plot: eventIds, characters: personIds, history: contextHistoryIds,
    themes: historyThemeIds, context: new Set(['author', 'making', 'beyond'])
  }
  const revisionIds = []
  const revisionTotals = { quiz: 0, flashcard: 0, character: 0, timeline: 0 }
  let revisionSafe = 0, revisionProtected = 0, timelinePlot = 0, timelineHistory = 0
  for (const [file, kind, category, expected] of revisionFiles) {
    const records = array(load(`revision/${file}.json`), file)
    check(records.length === expected, `${file}: expected ${expected}, found ${records.length}`)
    revisionTotals[kind] += records.length
    for (const e of records) {
      const label = `${file}/${e.id}`
      revisionIds.push(e.id)
      spoiler(e, label)
      if (e.spoiler === false) revisionSafe++
      if (e.spoiler === true) revisionProtected++
      check(category ? e.category === category : ['plot', 'history'].includes(e.category), `${label}: invalid category`)
      check(['easy', 'medium', 'hard'].includes(e.difficulty), `${label}: invalid difficulty`)
      check(text(e.question) && text(e.explanation), `${label}: missing question or explanation`)
      const links = array(e.relatedLinks, `${label} relatedLinks`)
      check(links.length > 0, `${label}: no related links`)
      unique(links.map(l => `${l.module}:${l.id}`), `${label} related links`)
      for (const l of links) {
        check(Object.hasOwn(revisionTargets, l.module) && revisionTargets[l.module].has(l.id), `${label}: invalid link ${l.module}/${l.id}`)
      }
      if (kind === 'quiz' || kind === 'character') {
        const options = array(e.options, `${label} options`)
        check(options.length === 4 && options.every(text), `${label}: expected four non-empty options`)
        unique(options.map(normalise), `${label} options`)
        check(text(e.correctAnswer) && options.filter(o => o === e.correctAnswer).length === 1, `${label}: invalid correct answer`)
      } else if (kind === 'flashcard') {
        check(text(e.answer), `${label}: missing answer`)
      } else {
        if (e.category === 'plot') timelinePlot++
        if (e.category === 'history') timelineHistory++
        check(text(e.title), `${label}: missing title`)
        check(e.orderType === (e.category === 'plot' ? 'narrative' : 'chronological'), `${label}: invalid order type`)
        const items = array(e.items, `${label} items`)
        const order = array(e.correctOrder, `${label} correctOrder`)
        const ids = unique(items.map(item => item.id), `${label} items`)
        unique(order, `${label} correctOrder`)
        check(items.length >= 4 && items.length <= 6, `${label}: expected 4–6 items`)
        check(order.length === items.length && order.every(id => ids.has(id)), `${label}: order must be a permutation of items`)
        const targets = e.category === 'plot' ? eventIds : new Set(historyTimeline.map(h => h.id))
        for (const item of items) {
          check(text(item.label) && targets.has(item.id), `${label}: invalid timeline item ${item.id}`)
          check(links.some(l => l.module === e.category && l.id === item.id), `${label}: missing timeline item link ${item.id}`)
        }
      }
    }
  }
  unique(revisionIds, 'Revision exercise IDs')
  for (const [kind, expected] of Object.entries({ quiz: 100, flashcard: 80, character: 30, timeline: 15 })) {
    check(revisionTotals[kind] === expected, `Revision ${kind}: expected ${expected}`)
    log.log(`Revision ${kind}: ${revisionTotals[kind]} (expected ${expected})`)
  }
  check(timelinePlot === 8 && timelineHistory === 7, 'Revision timeline: expected 8 Plot and 7 History challenges')
  check(revisionIds.length === 225, 'Revision: expected 225 exercises')
  log.log(`Revision total: ${revisionIds.length} (expected 225)`)
  log.log(`Revision spoilers: ${revisionSafe} safe, ${revisionProtected} protected`)
}
try { run() } catch (error) { errors.push(error.message) }
for (const w of warnings) log.warn(`WARNING: ${w}`)
for (const e of errors) log.error(`ERROR: ${e}`)
log.log(`\n${errors.length} errors, ${warnings.length} warnings`)
process.exitCode = errors.length ? 1 : 0
