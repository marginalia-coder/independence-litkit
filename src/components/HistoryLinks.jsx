import { getHistoryLinks } from '../utils/historyNavigation.js'
import './ThemeLinks.css'

export default function HistoryLinks({ kind, id, showSpoilers, className, heading: Heading = 'h3' }) {
  const entries = getHistoryLinks(kind, id, showSpoilers)
  if (!entries.length) return null
  return <section className={className}>
    <Heading>Related history</Heading>
    <div className="litkit-theme-links">
    {entries.map(entry => <a key={`${entry.view}-${entry.id}`} href={`#/history?view=${entry.view}&entry=${encodeURIComponent(entry.id)}`} title={entry.view === 'timeline' ? 'Historical timeline' : 'Historical context'}>{entry.title}</a>)}
    </div>
  </section>
}
