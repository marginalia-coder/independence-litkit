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
}
try { run() } catch (error) { errors.push(error.message) }
for (const w of warnings) log.warn(`WARNING: ${w}`)
for (const e of errors) log.error(`ERROR: ${e}`)
log.log(`\n${errors.length} errors, ${warnings.length} warnings`)
process.exitCode = errors.length ? 1 : 0
