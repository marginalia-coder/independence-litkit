
import Fuse from 'fuse.js'

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'of', 'in', 'on',
  'at', 'to', 'for', 'by', 'with',
  'and', 'or', 'is', 'was', 'were',
  'are', 'be', 'been', 'being',
  'what', 'when', 'where', 'who',
  'how', 'why', 'does', 'did', 'do',
  'happens', 'happened', 'about'
])

const WORD_GROUPS = {
  death: [
    'death', 'deaths', 'die', 'dies',
    'died', 'dying', 'dead', 'demise',
    'deceased'
  ],

  marriage: [
    'marriage', 'marriages', 'marry',
    'marries', 'married', 'marrying',
    'wedding', 'wed', 'weds'
  ],

  love: [
    'love', 'loves', 'loved', 'loving',
    'romance', 'romantic'
  ],

  migration: [
    'migration', 'migrate', 'migrates',
    'migrated', 'migrating'
  ],

  escape: [
    'escape', 'escapes', 'escaped',
    'escaping', 'flee', 'flees',
    'fled', 'fleeing'
  ],

  departure: [
    'departure', 'depart', 'departs',
    'departed', 'departing', 'leave',
    'leaves', 'leaving', 'left'
  ],

  arrival: [
    'arrival', 'arrive', 'arrives',
    'arrived', 'arriving', 'reach',
    'reaches', 'reached'
  ],

  return: [
    'return', 'returns', 'returned',
    'returning'
  ],

  violence: [
    'violence', 'violent'
  ],

  attack: [
    'attack', 'attacks', 'attacked',
    'attacking', 'assault', 'assaulted'
  ],

  murder: [
    'murder', 'murders', 'murdered',
    'murdering', 'kill', 'kills',
    'killed', 'killing'
  ],

  separation: [
    'separation', 'separate', 'separates',
    'separated', 'separating'
  ],

  reunion: [
    'reunion', 'reunite', 'reunites',
    'reunited', 'reuniting'
  ],

  betrayal: [
    'betrayal', 'betray', 'betrays',
    'betrayed', 'betraying'
  ],

  independence: [
    'independence', 'independent'
  ],

  partition: [
    'partition', 'partitioned',
    'partitioning'
  ],

  pregnancy: [
    'pregnancy', 'pregnant'
  ],

  education: [
    'education', 'educational',
    'study', 'studies', 'studied',
    'studying'
  ],

  grief: [
    'grief', 'grieve', 'grieves',
    'grieving', 'grieved', 'mourning',
    'mourn', 'mourns', 'mourned'
  ]
}

const WORD_MAP = new Map()

Object.entries(WORD_GROUPS).forEach(
  ([canonical, variants]) => {
    variants.forEach(word => {
      WORD_MAP.set(word, canonical)
    })
  }
)

// Normalise punctuation, possessives,
// capitalisation and related word forms.

function tokenise(value) {
  return String(value ?? '')
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/'s\b/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .filter(word => !STOP_WORDS.has(word))
    .map(word => WORD_MAP.get(word) ?? word)
}

// Check whether every query token
// appears in the supplied text.

function containsAll(tokens, queryTokens) {
  const words = new Set(tokens)

  return queryTokens.every(token =>
    words.has(token)
  )
}

// Find the smallest span containing
// every meaningful search term.

function minimumSpan(tokens, queryTokens) {
  const required = new Set(queryTokens)
  const counts = new Map()

  let matched = 0
  let left = 0
  let shortest = Infinity

  for (let right = 0; right < tokens.length; right++) {
    const word = tokens[right]

    if (required.has(word)) {
      const count = counts.get(word) ?? 0

      if (count === 0) matched++

      counts.set(word, count + 1)
    }

    while (matched === required.size) {
      shortest = Math.min(
        shortest,
        right - left + 1
      )

      const first = tokens[left]

      if (required.has(first)) {
        const count = counts.get(first) - 1

        counts.set(first, count)

        if (count === 0) matched--
      }

      left++
    }
  }

  return shortest
}

// Build searchable representations.
// The original dataset remains unchanged.

function buildDocuments(events) {
  return events.map(event => {
    const title = tokenise(event.title)

    const summary = tokenise(event.summary)

    const characters = tokenise(
      (event.characters ?? []).join(' ')
    )

    const threads = tokenise(
      (event.threads ?? []).join(' ')
    )

    const context = tokenise([
      event.period,
      event.location,
      event.perspective,
      event.partTitle,
      event.chapter == null
        ? 'Epilogue'
        : `Chapter ${event.chapter}`
    ].join(' '))

    return {
      event,
      title,
      summary,
      characters,
      threads,
      context,

      combined: [
        ...title,
        ...summary,
        ...characters,
        ...threads,
        ...context
      ]
    }
  })
}

// Strict matching with relevance tiers.

function findExactMatches(documents, queryTokens) {

  // Tier 1: all terms occur in the title.

  const titleMatches = documents.filter(document =>
    containsAll(document.title, queryTokens)
  )

  if (titleMatches.length) {
    return titleMatches
  }

  // Tier 2: all terms occur close together
  // within the summary.

  const contextualMatches = documents
    .map(document => ({
      document,
      span: minimumSpan(
        document.summary,
        queryTokens
      )
    }))
    .filter(result =>
      result.span <= queryTokens.length + 4
    )

  if (contextualMatches.length) {
    const bestSpan = Math.min(
      ...contextualMatches.map(result => result.span)
    )

    return contextualMatches
      .filter(result => result.span <= bestSpan + 1)
      .map(result => result.document)
  }

  // Tier 3: terms occur across the event
  // and its associated metadata.

  return documents.filter(document =>
    containsAll(document.combined, queryTokens)
  )
}

// Correct minor spelling mistakes.
// Exact vocabulary matches are never changed.

function correctQuery(documents, queryTokens) {
  const vocabulary = [...new Set(
    documents.flatMap(document => document.combined)
  )]

  const vocabularySet = new Set(vocabulary)

  const fuse = new Fuse(vocabulary, {
    includeScore: true,
    threshold: 0.25,
    ignoreLocation: true
  })

  return queryTokens.map(token => {
    if (
      vocabularySet.has(token) ||
      token.length < 4
    ) {
      return token
    }

    const candidates = fuse.search(token)

    const best = candidates.find(result =>
      Math.abs(result.item.length - token.length) <= 1
    )

    return best ? best.item : token
  })
}

// Main search function.

export function searchPlotEvents(events, query) {
  const queryTokens = [...new Set(tokenise(query))]

  if (!queryTokens.length) {
    return events
  }

  const documents = buildDocuments(events)

  let matches

  // Single-word searches remain broad.
  // Useful for characters, places and themes.

  if (queryTokens.length === 1) {
    matches = documents.filter(document =>
      containsAll(document.combined, queryTokens)
    )
  } else {
    matches = findExactMatches(
      documents,
      queryTokens
    )
  }

  // Fuzzy matching is used only when
  // the original query returns no results.

  if (!matches.length) {
    const correctedTokens = [...new Set(
      correctQuery(documents, queryTokens)
    )]

    if (correctedTokens.length === 1) {
      matches = documents.filter(document =>
        containsAll(
          document.combined,
          correctedTokens
        )
      )
    } else {
      matches = findExactMatches(
        documents,
        correctedTokens
      )
    }
  }

  // Preserve the original narrative order.

  const matchingIds = new Set(
    matches.map(document => document.event.id)
  )

  return events.filter(event =>
    matchingIds.has(event.id)
  )
}
