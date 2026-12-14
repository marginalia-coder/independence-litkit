import { useState } from 'react'
import { UserRound, Feather, LibraryBig, ArrowUpRight } from 'lucide-react'
import { contextTabs, getContextSource } from '../data/context/index.js'
import { getVisibleCharacters } from '../data/characters/index.js'
import { historyTimeline, historyContext } from '../data/history/index.js'
import themes from '../data/themes.json'
import { readShowSpoilers } from '../utils/plotNavigation.js'
import './ContextExplorer.css'


const icons = { author: UserRound, making: Feather, beyond: LibraryBig }

function ExternalLink({ url, children, title }) {
  return <a href={url} target="_blank" rel="noopener noreferrer" title={title}>{children}<ArrowUpRight size={13} aria-hidden="true" /></a>
}

const coverEditions = {
  'last-queen': '9789390351954',
  'before-goddess': '9781471146954',
  'sister-heart': '9780385489515',
  palace: '9781400096206',
  forest: '9789353025984',
  'home-world': '0140449868',
}

function collectSources(content) {
  const ids = [...(content.sections || []).flatMap(section => [
    ...(section.sourceIds || []),
    ...(section.items || []).flatMap(item => item.sourceIds || []),
    ...(section.milestones || []).flatMap(item => item.sourceIds || []),
  ]), ...(content.works || []).flatMap(work => work.sourceIds || []),
  ...(content.resourceIds || []), ...(content.resources || []).map(resource => resource.sourceId)]
  return [...new Set(ids)].map(getContextSource).filter(Boolean)
}

function Citations({ ids = [], sources }) {
  const numbers = [...new Set(ids)].map(id => sources.findIndex(source => source.id === id) + 1).filter(Boolean).sort((a, b) => a - b)
  if (!numbers.length) return null
  return <span className="ctx-citations" aria-label="Source references"> {numbers.map(number => <a key={number} href={sources[number - 1].url} target="_blank" rel="noopener noreferrer" title={sources[number - 1].name}>[{number}]</a>)}</span>
}

function ReferenceList({ sources }) {
  if (!sources.length) return null
  return <section className="ctx-section ctx-bibliography"><h3>References</h3><ol>{sources.map(source => <li key={source.id}><ExternalLink url={source.url}>{source.name}</ExternalLink></li>)}</ol></section>
}

function Cover({ work }) {
  const [failed, setFailed] = useState(false)
  const isbn = coverEditions[work.id]

  const src = work.id === 'last-queen'
    ? 'https://images.squarespace-cdn.com/content/v1/51b81078e4b018d977c2fada/987ceea1-b3cb-480c-8235-876268d969c7/The%2BLast%2BQueen_final%2Bcover.jpg'
    : isbn
      ? `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg?default=false`
      : null

  if (!src || failed) return null

  return (
    <img
      className="ctx-cover"
      src={src}
      alt={`Cover of ${work.title}`}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  )
}

function resolveLink(link, showSpoilers) {
  const id = encodeURIComponent(link.id || '')
  if (link.module === 'characters') {
    const person = getVisibleCharacters(showSpoilers).find(item => item.id === link.id)
    return person && { label: person.displayName || person.name, href: `#/characters?character=${id}` }
  }
  if (link.module === 'themes') {
    const theme = themes.find(item => item.id === link.id)
    return theme && { label: theme.title, href: `#/themes?theme=${id}` }
  }
  if (link.module === 'history') {
    if (!link.id) return { label: 'History', href: '#/history' }
    const timeline = historyTimeline.find(item => item.id === link.id)
    const entry = timeline || historyContext.find(item => item.id === link.id)
    return entry && { label: entry.title, href: `#/history?view=${timeline ? 'timeline' : 'context'}&entry=${id}` }
  }
  return null
}

function RelatedLinks({ links = [], showSpoilers }) {
  const resolved = links.map(link => resolveLink(link, showSpoilers)).filter(Boolean)
  if (!resolved.length) return null
  return <div className="ctx-related">
    <h4>Explore related material</h4>
    <div className="ctx-links">{resolved.map(link => <a key={link.href} href={link.href}>{link.label}<ArrowUpRight size={13} aria-hidden="true" /></a>)}</div>
  </div>
}

function ContentSection({ section, showSpoilers, sources }) {
  return <section className="ctx-section" aria-labelledby={`ctx-${section.id}`}>
    <h3 id={`ctx-${section.id}`}>{section.title}</h3>
    {section.paragraphs.map((paragraph, i) => <p key={i}>{paragraph}{i === section.paragraphs.length - 1 && <Citations ids={section.sourceIds} sources={sources} />}</p>)}
    {!!section.items?.length && <div className="ctx-research-grid">
      {section.items.map(item => <article className="ctx-research-item" key={item.title}>
        <h4>{item.title}</h4><p>{item.description}<Citations ids={item.sourceIds} sources={sources} /></p>
      </article>)}
    </div>}
    {!!section.milestones?.length && <ol className="ctx-milestones">
      {section.milestones.map(item => <li key={`${item.year}-${item.title}`}><span className="ctx-year">{item.year}</span><div><h4>{item.title}</h4><p>{item.description}<Citations ids={item.sourceIds} sources={sources} /></p></div></li>)}
    </ol>}
    <RelatedLinks links={section.relatedLinks} showSpoilers={showSpoilers} />
    {!section.paragraphs.length && <Citations ids={section.sourceIds} sources={sources} />}
  </section>
}

function ReadingView({ content, showSpoilers, isAuthor }) {
  const sources = collectSources(content)
  return <article className="ctx-paper" aria-labelledby="ctx-view-title">
    <header className={`ctx-heading${isAuthor ? ' ctx-author-heading' : ''}`}>
      {isAuthor && (
        <figure className="ctx-portrait">
          <img
            src="https://images.squarespace-cdn.com/content/v1/51b81078e4b018d977c2fada/4f8ccc27-b81a-4771-9a38-82c8d4b43456/chitra%2Bblue%2Bclose.jpg"
            alt="Portrait of Chitra Banerjee Divakaruni"
          />
          <figcaption>
            <ExternalLink url="https://www.chitradivakaruni.com/author-photo">
              Official author website
            </ExternalLink>
          </figcaption>
        </figure>
      )}
      <div><h2 id="ctx-view-title">{content.title}</h2>{content.subtitle && <p>{content.subtitle}</p>}</div>
    </header>
    {content.sections.map(section => <ContentSection key={section.id} section={section} showSpoilers={showSpoilers} sources={sources} />)}
    {!!content.resourceIds?.length && <section className="ctx-section"><h3>Further exploration</h3><div className="ctx-links">{content.resourceIds.map(getContextSource).filter(Boolean).map(source => <ExternalLink key={source.id} url={source.url}>{source.name}</ExternalLink>)}</div></section>}
    <ReferenceList sources={sources} />
  </article>
}

function BeyondView({ content }) {
  const sources = collectSources(content)
  const groups = [
    { title: 'Related literary works', works: content.works.filter(work => work.author === 'Chitra Banerjee Divakaruni') },
    { title: 'Literary influences', works: content.works.filter(work => work.author !== 'Chitra Banerjee Divakaruni') },
  ]
  const interviews = content.resources.filter(resource => getContextSource(resource.sourceId)?.type === 'interview')
  const videos = content.resources.filter(resource => getContextSource(resource.sourceId)?.type === 'video')
  const further = content.resources.filter(resource => !['interview', 'video'].includes(getContextSource(resource.sourceId)?.type))
  const resources = [{ title: 'In the author’s words', items: interviews }, { title: 'Watch and listen', items: videos }, { title: 'Further exploration', items: further }]
  return <article className="ctx-paper" aria-labelledby="ctx-view-title">
    <header className="ctx-heading"><h2 id="ctx-view-title">{content.title}</h2></header>
    <p className="ctx-warning">{content.externalWarning}</p>
    {groups.map(group => <section key={group.title} className="ctx-section">
      <h3>{group.title}</h3>
      <div className="ctx-works">{group.works.map(work => <article key={work.id} className="ctx-work">
        <p className="ctx-kicker">{work.relationshipType === 'documented-influence' ? 'Documented connection' : 'Thematic comparison'}</p>
        <div className="ctx-work-heading"><Cover work={work} /><div><h4>{work.title}</h4><p className="ctx-muted">{work.author}</p></div></div>
        <p>{work.description}</p><p><strong>Connection:</strong> {work.connection}<Citations ids={work.sourceIds} sources={sources} /></p>
        {work.url && <div className="ctx-links"><ExternalLink url={work.url}>Official book page</ExternalLink></div>}

      </article>)}</div>
    </section>)}
    <p className="ctx-muted">
      {content.comparisonNote} Cover thumbnails via{' '}
      <ExternalLink url="https://openlibrary.org/dev/docs/api/covers">
        Open Library
      </ExternalLink>
      {' '}and the{' '}
      <ExternalLink url="https://www.chitradivakaruni.com/">
        official author website
      </ExternalLink>.
    </p>
    {resources.filter(group => group.items.length).map(group => <section className="ctx-section" key={group.title}>
      <h3>{group.title}</h3>
      <ul className="ctx-resources">{group.items.map(resource => {
        const source = getContextSource(resource.sourceId)
        if (!source) return null
        return <li key={source.id}><ExternalLink url={source.url}>{source.name}</ExternalLink><p>{resource.description}<Citations ids={[resource.sourceId]} sources={sources} /></p>{resource.mayContainSpoilers && <small className="ctx-muted">May contain spoilers</small>}</li>
      })}</ul>
    </section>)}
    <ReferenceList sources={sources} />
  </article>
}

export default function ContextExplorer() {
  const [activeId, setActiveId] = useState(() => {
    const params = new URLSearchParams(
      window.location.hash.split('?')[1] ?? ''
    );

    const requestedTab = params.get('tab');

    return contextTabs.some(
      (tab) => tab.id === requestedTab
    )
      ? requestedTab
      : 'author';
  });
  const [showSpoilers] = useState(readShowSpoilers)
  const active = contextTabs.find(tab => tab.id === activeId) || contextTabs[0]
  return <div className="context-explorer">
    <nav className="ctx-modes" aria-label="Context views">{contextTabs.map(tab => {
      const Icon = icons[tab.id]
      return <button key={tab.id} type="button" aria-pressed={active.id === tab.id} onClick={() => setActiveId(tab.id)}><Icon size={20} aria-hidden="true" /><span>{tab.label}</span></button>
    })}</nav>
    <p className="ctx-intro">External sources may contain spoilers.</p>
    {active.id === 'beyond' ? <BeyondView content={active.content} /> : <ReadingView key={active.id} content={active.content} showSpoilers={showSpoilers} isAuthor={active.id === 'author'} />}
  </div>
}
