# Independence | LitKit

**An interactive digital humanities companion to Chitra Banerjee Divakaruni’s *Independence*.**

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25218688.svg)](https://doi.org/10.5281/zenodo.25218688)

A project by **Abhigna Shreedhar** · English-language digital literary resource

## Overview

Independence | LitKit is an interactive literary resource dedicated to Chitra Banerjee Divakaruni’s *Independence*, a novel that follows three sisters against the backdrop of Indian independence and Partition. The project brings together literary analysis, historical contextualisation, interactive visualisations and revision activities.

Designed to accompany the reading of the novel, LitKit allows readers to explore different aspects of the narrative, from character relationships and recurring themes to the historical events that shape the story. Cross-references connect related material across sections, while spoiler controls allow readers to explore the resource without revealing key plot developments prematurely.

## Motivation and scope

Reading historical fiction often involves navigating both a fictional narrative and the historical world in which it unfolds. With this in mind, LitKit organises literary and contextual material into interconnected sections. It is intended for individual readers, students, book clubs and literature educators. The goal is to encourage close engagement with the novel and wider discussion of its historical and thematic concerns.

## Modules

### Plot

Explore 189 narrative events through three complementary views, with search, filters and links to related material.

- **Narrative Chronology:** Follow events in the novel’s original narrative order, organised by parts and chapters.
- **Character Trajectories:** Trace individual characters through the events in which they appear.
- **Narrative Threads:** Follow recurring storylines, conflicts and connections across the narrative.

### Characters

Explore the people, relationships and conflicts of the novel through three complementary views.

- **Character Profiles:** Browse 66 profiles of characters, historical figures and supplementary entities, with categorisation, name and alias search, and related narrative material.
- **Relationship Network:** Explore an interactive network of 142 relationship edges, with information about connections and their developments.
- **Character Comparison:** Compare selected characters across 11 interpretive dimensions.

### History

Situate the fictional narrative within the historical and geographical contexts of Indian independence and Partition.

- **Timeline:** Explore 17 historical timeline entries, with contextual explanations, sources and links to related literary material.
- **Geography:** Examine historical maps and interactive present-day geographical views of locations associated with the novel.
- **Context:** Explore 10 historical explainers, relevant terminology and source references.

### Themes

Explore eight interpretive themes through an interactive theme directory. Each theme brings together an overview, associated characters, key narrative moments, relevant historical links where available, symbols and motifs, and discussion questions.

### Context

Explore the author, the making of the novel and its wider literary and cultural contexts.

- **Author:** Chitra Banerjee Divakaruni’s life, literary career and engagement with women’s experiences and storytelling.
- **Making the Novel:** The historical research, inherited memories, literary and cultural influences, and publication background associated with *Independence*.
- **Beyond the Novel:** Related literary works, documented influences and thematic comparisons, interviews, audiovisual materials and further reading.

### Test Yourself

Revisit material across the five content modules through 225 revision exercises, with difficulty filters, category filters where applicable and spoiler controls.

- **Quizzes:** 100 multiple-choice questions covering the novel and its wider contexts.
- **Flashcards:** 80 self-paced recall exercises, with review and mastery tracking.
- **Timeline Challenge:** 15 sequencing exercises involving narrative events and historical milestones.
- **Character Challenge:** 30 exercises identifying characters through clues, relationships and experiences.

A **Progress Dashboard** displays locally saved revision activity and performance; it is not a separate activity tab.

### Content inventory

| Dataset | Entries |
| --- | ---: |
| Plot events | 189 |
| Character profiles | 66 |
| Relationship edges | 142 |
| Themes | 8 |
| Theme discussion questions | 24 |
| Historical timeline entries | 17 |
| Historical context explainers | 10 |
| Context sections | 10 |
| Revision quizzes | 100 |
| Flashcards | 80 |
| Character challenges | 30 |
| Timeline challenges | 15 |

The revision bank contains 225 items, of which 152 are classified as spoiler-safe and 73 as protected. History and Context contain 41 and 18 source records respectively; these are record counts, not necessarily distinct publications.

## Digital humanities approach

LitKit is built around structured literary data. Narrative events, character profiles, relationships, themes and contextual entries are stored as individual records with unique identifiers and cross-references. This structure allows readers to explore the novel from different perspectives and follow connections between literary and historical material.

- **Narrative modelling:** events are organised by narrative part, chapter, perspective, period and location, with character and narrative-thread associations; thematic links are recorded in the theme dataset.
- **Relational modelling:** character profiles and relationship edges provide complementary views of the social world of the novel; selected characters can be compared along interpretive dimensions.
- **Historical contextualisation:** fictional narrative is placed alongside separately identified historical events, maps and contextual sources.
- **Thematic interpretation:** recurring ideas, motifs and discussion questions connect interpretive observations to relevant narrative events and characters.
- **Digital pedagogy:** retrieval and sequencing activities support self-directed revision, while spoiler metadata regulates access to restricted material.

The structured datasets reflect interpretive choices. They are not intended to provide an exhaustive or neutral representation of the novel. Their purpose is to make connections within the literary material more explicit and easier to explore.

## Design and literary companion

The homepage provides six entry points into the resource. Shared typography and restrained visual styling connect the individual modules, while reading pages preserve a central content area.

An optional animated literary companion offers contextual observations and links to related material. It remembers visited sections and previously offered thoughts locally, roams available webpage whitespace, and stays outside the central reading area on desktop reading pages. It also responds to reader performance in scored revision exercises through context-specific animations. Its dialogue is curated. It is not generated by a live language model, so no AI API is required to use it.

## Technical architecture

LitKit is a client-side React application built with Vite. Its literary datasets are stored in JSON and rendered through modular components. Hash-based routes support direct links within a static hosting environment.

| Technology | Role |
| --- | --- |
| React / React DOM | Interface and state management |
| Vite | Development server and production bundling |
| Tailwind CSS and component stylesheets | Visual styling |
| Fuse.js | Search |
| MapLibre GL JS | Interactive geographical views |
| Lucide React | Interface icons |
| Fontsource | Locally bundled typography |
| Browser storage | Revision progress, preferences and companion memory |
| ESLint / Node.js validation scripts | Code and data checks |

```text
src/
  components/        Module interfaces and literary companion
  data/              Literary and historical datasets
    plot/
    characters/
    history/
    context/
    revision/
    themes.json
  utils/             Navigation, search and progress helpers
public/              Static maps, artwork and icons
scripts/             Data validation and regression checks
```

The application does not require an application backend or user account. Some historical images, external references and interactive map services require internet access. Browser storage is device- and browser-specific. It is not synchronised to an account. 
External services may receive ordinary network request information when accessed.

## Local development

Use Node.js and npm compatible with the project's locked dependencies (see `package.json` and `package-lock.json`). From the repository root:

```sh
npm ci
npm run dev
```

Open the local address displayed by Vite. The configured base path is `/independence-litkit/`.

```sh
npm run lint       # ESLint
npm run validate   # Literary dataset validation
npm run build      # Production build in dist/
npm run preview    # Preview the production build locally
```

The repository also includes a GitHub Pages deployment script. Deployment should follow verification of the intended repository and public-release rights.

## Sources and limitations

The primary literary work is Chitra Banerjee Divakaruni's *Independence*. Historical and contextual references are recorded in `src/data/history/sources.json` and `src/data/context/sources.json` and surfaced in the application. The resource draws on sources including Banglapedia, British parliamentary records, institutional author profiles and archival cartographic materials.

LitKit is not a substitute for the novel or for historical scholarship. Interpretive judgements, source availability, map simplifications and spoiler classifications have limitations. The project focuses on a single literary work and has not undergone formal evaluation of its educational effectiveness.

## Authorship and AI assistance

Project conception, direction and development: **Abhigna Shreedhar**.

GitHub Copilot was used to support software development, including code completion, debugging and testing. All project decisions and implementation processes remained under the direction of the project creator.

## Copyright and licensing

LitKit is an independent companion to *Independence*. Rights in the novel, third-party maps, source materials, fonts and software remain with their respective rights holders. Project attribution does not imply ownership of those materials or endorsement by the novelist or publisher.

## Citation

If you reference Independence | LitKit in academic work, please cite:
Shreedhar, A. (2026). *Independence | LitKit* (Version 1.0.0) [Computer software]. Zenodo. https://doi.org/10.5281/zenodo.25218688

Machine-readable citation metadata is available in [CITATION.cff](CITATION.cff).

## Web analytics

LitKit uses Cloudflare Web Analytics to collect aggregate website traffic and performance statistics. The analytics service does not use tracking cookies or fingerprinting to identify individual visitors. Revision progress, preferences and literary companion memory remain stored locally in the reader's browser.

Further information is available in [Cloudflare's Privacy Policy](https://www.cloudflare.com/privacypolicy/).
