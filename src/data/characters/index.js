
import major from './major.json';
import supporting from './supporting.json';
import minor from './minor.json';
import historical from './historical.json';
import supplementary from './supplementary.json';
import relationships from './relationships.json';

// Character categories

export const characterCategories = [
  { id: 'major', label: 'Major Characters', profiles: major },
  { id: 'supporting', label: 'Supporting Characters', profiles: supporting },
  { id: 'minor', label: 'Minor Characters', profiles: minor },
  { id: 'historical', label: 'Historical Figures', profiles: historical },
  { id: 'supplementary', label: 'Supplementary Entities', profiles: supplementary },
];

// Consolidated datasets

export const characterProfiles = [
  ...major,
  ...supporting,
  ...minor,
  ...historical,
  ...supplementary,
];

export const characterRelationships = relationships;

// Character lookup

export const characterById = Object.fromEntries(
  characterProfiles.map(character => [
    character.id,
    character,
  ])
);

export function getCharacterById(id) {
  return characterById[id] ?? null;
}

// Relationship categories

export const relationshipTypes = [
  { id: 'familial', label: 'Familial', color: '#C49A50' },
  { id: 'romantic', label: 'Romantic', color: '#D16A89' },
  { id: 'friendship', label: 'Friendship', color: '#5598C6' },
  { id: 'professional', label: 'Professional', color: '#429E92' },
  { id: 'mentorship', label: 'Mentorship', color: '#9276C8' },
  { id: 'antagonistic', label: 'Antagonistic', color: '#C45C55' },
  { id: 'solidarity', label: 'Solidarity', color: '#80A85B' },
  { id: 'political', label: 'Political & Ideological', color: '#8994A6' },
];

// Spoiler-safe character profiles

export function getVisibleCharacters(showSpoilers = false) {
  return characterProfiles
    .filter(character => showSpoilers || !character.spoiler)
    .map(character => {
      if (showSpoilers) return character;

      const {
        sections,
        aliases,
        ...rest
      } = character;

      return {
        ...rest,
        sections: (sections || []).filter(
          section => section.spoiler === false
        ),
        aliases: (aliases || []).filter(
          alias =>
            typeof alias === 'string' ||
            alias.spoiler === false
        ),
        plotEventIds: [],
        keyChapters: '',
        themes: [],
      };
    });
}

// Retrieve one profile using the same spoiler rules as the directory

export function getVisibleCharacterById(id, showSpoilers = false) {
  return getVisibleCharacters(showSpoilers).find(
    character => character.id === id
  ) ?? null;
}

// Spoiler-safe relationship network

export function getVisibleRelationships({
  showSpoilers = false,
  includeHistorical = true,
  includeSupplementary = false,
  includeDerived = false,
} = {}) {
  const visibleIds = new Set(
    getVisibleCharacters(showSpoilers)
      .filter(character =>
        includeHistorical ||
        character.classification !== 'historical'
      )
      .filter(character =>
        includeSupplementary ||
        character.classification !== 'supplementary'
      )
      .map(character => character.id)
  );

  return characterRelationships
    .filter(relationship =>
      visibleIds.has(relationship.source) &&
      visibleIds.has(relationship.target)
    )
    .map(relationship => {
      const attributes = relationship.attributes.filter(
        attribute =>
          (showSpoilers || attribute.spoiler === false) &&
          (includeDerived || attribute.basis !== 'derived')
      ).map(attribute =>
        showSpoilers
          ? attribute
          : { ...attribute, eventIds: [], evidence: [] }
      );

      const developments = (relationship.developments || [])
        .filter(development =>
          showSpoilers || development.spoiler === false
        )
        .map(development =>
          showSpoilers
            ? development
            : {
              ...development,
              eventIds: [],
              eventTitles: [],
              evidence: [],
            }
        );

      return {
        ...relationship,
        attributes,
        developments,
        eventIds: showSpoilers
          ? relationship.eventIds || []
          : [],
        themes: showSpoilers
          ? relationship.themes || []
          : [],
      };
    })
    .filter(relationship => relationship.attributes.length > 0);
}

// Retrieve relationships involving a particular character

export function getCharacterRelationships(id, options = {}) {
  return getVisibleRelationships(options).filter(
    relationship =>
      relationship.source === id ||
      relationship.target === id
  );
}

// Retrieve the character at the opposite end of a connection

export function getConnectedCharacter(
  relationship,
  characterId,
  showSpoilers = false
) {
  if (
    relationship.source !== characterId &&
    relationship.target !== characterId
  ) {
    return null;
  }

  const connectedId =
    relationship.source === characterId
      ? relationship.target
      : relationship.source;

  return getVisibleCharacterById(connectedId, showSpoilers);
}
